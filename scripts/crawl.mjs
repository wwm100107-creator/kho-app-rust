// Quét mọi repo từ một mức sao trở lên. GitHub chỉ trả tối đa 1000 kết quả mỗi lần tìm,
// nên chia theo khoảng sao rồi đi dần từ cao xuống thấp.
import fs from 'node:fs/promises';
import { ranking } from './ranking.mjs';
import { findFake } from './fake.mjs';

const token = process.env.GITHUB_TOKEN;
if (!token) { console.error('Thiếu GITHUB_TOKEN'); process.exit(1); }
const root = new URL('../', import.meta.url), out = new URL('all/', root);
const CHUNK = 5000, started = Date.now();
const sleep = ms => new Promise(r => setTimeout(r, ms));
let calls = 0, pauseUntil = 0;

async function search(q, after) {
  const query = 'query($q:String!,$after:String,$first:Int!){search(type:REPOSITORY,query:$q,first:$first,after:$after){repositoryCount pageInfo{hasNextPage endCursor} nodes{... on Repository{databaseId nameWithOwner stargazerCount description pushedAt createdAt isArchived forkCount primaryLanguage{name} owner{... on User{createdAt} ... on Organization{createdAt}}}}}}';
  let err;
  for (let k = 0; k < 10; k++) {
    if (Date.now() < pauseUntil) await sleep(pauseUntil - Date.now());
    try {
      calls++;
      const r = await fetch('https://api.github.com/graphql', { method: 'POST', signal: AbortSignal.timeout(k < 2 ? 25000 : 50000),
        headers: { authorization: `Bearer ${token}`, 'user-agent': 'kho-app-rust' }, body: JSON.stringify({ query, variables: { q, after, first: k < 2 ? 100 : 40 } }) });
      const body = await r.json();
      if (r.ok && body.data?.search) return body.data.search;
      err = new Error(`${r.status} ${JSON.stringify(body.errors ?? body.message).slice(0, 160)}`);
      if (r.status === 403 || r.status === 429 || /rate limit/i.test(err.message)) pauseUntil = Date.now() + Math.min(90, Number(r.headers.get('retry-after')) || 30) * 1000;
    } catch (e) { err = e; }
    await sleep(1500 * (k + 1));
  }
  throw err;
}

async function band(base, lo, hi, into) {
  for (;;) {
    let after = null, last = null, seen = 0;
    do {
      const s = await search(`${base} stars:${lo}..${hi} sort:stars-desc`, after);
      for (const n of s.nodes) if (n?.databaseId) { into.set(n.databaseId, n); last = n.stargazerCount; seen++; }
      after = s.pageInfo.hasNextPage ? s.pageInfo.endCursor : null;
    } while (after);
    if (seen < 990 || hi === lo) return;
    hi = last === hi ? last - 1 : last;   // tiếp tục từ mức sao thấp nhất vừa gặp
  }
}

async function crawl(base, min, cuts) {
  const into = new Map(), edges = [min, ...cuts, 10_000_000];
  const jobs = edges.slice(0, -1).map((lo, i) => [lo, edges[i + 1] - (i < edges.length - 2 ? 1 : 0)]);
  const total = (await search(`${base} stars:>=${min}`)).repositoryCount;
  await Promise.all(Array.from({ length: 8 }, async () => { while (jobs.length) { const [lo, hi] = jobs.shift(); await band(base, lo, hi, into); } }));
  const cover = into.size / total;
  console.log(`${base || 'GitHub'} từ ${min} sao: ${into.size}/${total} (${(cover * 100).toFixed(1)}%), ${calls} lượt gọi, ${Math.round((Date.now() - started) / 1000)} giây`);
  if (cover < 0.95) throw new Error('quét thiếu quá nhiều, giữ dữ liệu cũ');
  const { repos, hidden } = clean(into);
  console.log(`  ẩn ${hidden} repo có dấu hiệu bơm sao`);
  return { min, total, hidden, repos: repos.sort((a, b) => b.stars - a.stars) };
}
// Bỏ repo có dấu hiệu bơm sao trước khi xếp hạng và ghi file.
function clean(into) {
  const bad = findFake([...into.values()].map(n => ({ id: n.databaseId, repo: n.nameWithOwner, created: n.createdAt, ownerCreated: n.owner?.createdAt, stars: n.stargazerCount, forks: n.forkCount })));
  const ids = new Set([...bad].map(r => r.id));
  return { hidden: ids.size, repos: [...into.values()].filter(n => !ids.has(n.databaseId)).map(slim) };
}
const slim = n => ({ id: n.databaseId, repo: n.nameWithOwner, stars: n.stargazerCount, lang: n.primaryLanguage?.name ?? '', created: n.createdAt.slice(0, 10),
  pushed: (n.pushedAt ?? n.createdAt).slice(0, 10), archived: n.isArchived, desc: [...(n.description ?? '').replace(/\s+/g, ' ')].slice(0, 140).join('') });

// Nhãn chủ đề để tìm theo nhu cầu. Hỏi kèm lúc quét thì GitHub quá tải, nên hỏi riêng: cái có rồi dùng lại, mỗi lượt lấy thêm một ít.
const TOPICS_PER_RUN = Number(process.env.TOPICS_PER_RUN) || 3000;
async function addTopics(repos) {
  const old = new Map();
  for (const f of await fs.readdir(out).catch(() => [])) if (/^rust-\d+\.json$/.test(f)) for (const r of JSON.parse(await fs.readFile(new URL(f, out), 'utf8'))) if (r.length > 7) old.set(r[0], r[7]);
  for (const r of repos) r.topics = old.get(r.repo);
  const todo = [...repos.filter(r => r.topics == null).slice(0, TOPICS_PER_RUN), ...repos.filter(r => r.topics != null && Math.random() < .02)], parts = [];
  for (let i = 0; i < todo.length; i += 50) parts.push(todo.slice(i, i + 50));
  let got = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (parts.length) {
    const part = parts.shift(), query = '{' + part.map((r, i) => { const [o, n] = r.repo.split('/'); return `r${i}:repository(owner:${JSON.stringify(o)},name:${JSON.stringify(n)}){repositoryTopics(first:12){nodes{topic{name}}}}`; }).join(' ') + '}';
    try {
      const r = await fetch('https://api.github.com/graphql', { method: 'POST', signal: AbortSignal.timeout(30000), headers: { authorization: `Bearer ${token}`, 'user-agent': 'kho-app-rust' }, body: JSON.stringify({ query }) });
      const { data } = await r.json();
      part.forEach((x, i) => { if (data?.['r' + i]) { x.topics = data['r' + i].repositoryTopics.nodes.map(t => t.topic.name).filter(t => t !== 'rust').join(' '); got++; } });
    } catch { /* thiếu thì lượt sau lấy tiếp */ }
  } }));
  console.log(`  nhãn chủ đề: lấy mới ${got}, có sẵn ${repos.filter(r => r.topics != null).length}/${repos.length}`);
}

const RUST_MIN = Number(process.env.RUST_MIN) || 50, ALL_MIN = Number(process.env.ALL_MIN) || 3000;
const above = (min, cuts) => cuts.filter(c => c > min);
const rust = await crawl('language:rust', RUST_MIN, above(RUST_MIN, [53, 57, 62, 68, 75, 84, 95, 110, 130, 160, 200, 270, 400, 700, 1500, 4000]));
await addTopics(rust.repos);
const all = await crawl('', ALL_MIN, above(ALL_MIN, [3150, 3320, 3520, 3750, 4000, 4350, 4750, 5300, 6000, 7000, 8500, 11000, 16000, 28000]));
const month = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
const young = new Map(); await band(`created:>${month}`, 200, 10_000_000, young);
const [everything, everyRust] = [(await search('is:public')).repositoryCount, (await search('language:rust')).repositoryCount];

await fs.mkdir(new URL('hist/', out), { recursive: true });
const files = (await fs.readdir(new URL('hist/', out))).filter(f => f.endsWith('.json'));
const history = await Promise.all(files.map(async f => JSON.parse(await fs.readFile(new URL('hist/' + f, out), 'utf8'))));

const r = ranking({ rust: [rust.repos, rust.repos.filter(x => x.created > month)], all: [all.repos, clean(young).repos], history });
const meta = { generated: r.board.generated, totals: { all: everything, rust: everyRust } };
for (const [key, set] of [['rust', rust], ['all', all]]) {
  const n = Math.ceil(set.repos.length / CHUNK);
  const langs = {}; for (const x of set.repos) if (x.lang) langs[x.lang] = (langs[x.lang] ?? 0) + 1;
  meta[key] = { min: set.min, count: set.repos.length, hidden: set.hidden, langs: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 40), files: Array.from({ length: n }, (_, i) => `${key}-${i + 1}.json`) };
  for (let i = 0; i < n; i++) await fs.writeFile(new URL(meta[key].files[i], out),
    '[\n' + set.repos.slice(i * CHUNK, (i + 1) * CHUNK).map(x => JSON.stringify([x.repo, x.stars, x.desc, x.lang, x.pushed, x.created, x.archived ? 1 : 0, ...(x.topics == null ? [] : [x.topics])])).join(',\n') + '\n]\n');
}
await fs.writeFile(new URL('index.json', out), JSON.stringify(meta) + '\n');
await fs.writeFile(new URL('site/ranking.json', root), JSON.stringify(r.board) + '\n');
const name = t => t.replace(/[:.]/g, '-') + '.json', keep = new Set(r.history.map(h => name(h.t)));
for (const f of files) if (!keep.has(f)) await fs.rm(new URL('hist/' + f, out));
for (const h of r.history) await fs.writeFile(new URL('hist/' + name(h.t), out), JSON.stringify(h) + '\n');
console.log(`Xong: ${rust.repos.length} repo Rust, ${all.repos.length} repo GitHub, ${calls} lượt gọi, ${Math.round((Date.now() - started) / 1000)} giây, mốc ngày: ${r.board.since.day ?? 'chưa có'}`);
