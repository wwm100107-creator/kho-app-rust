// Lấy số liệu mới từ GitHub/GitLab cho các app trong apps.json, ghi ra site/data.json.
// App mới tìm thấy chỉ ghi vào candidates.md để người duyệt, không tự lên trang.
import fs from 'node:fs/promises';
import { pickWindows, pickOther } from './download.mjs';
import { slugOf } from './slug.mjs';

const token = process.env.GITHUB_TOKEN;
if (!token) { console.error('Thiếu GITHUB_TOKEN'); process.exit(1); }
const root = new URL('../', import.meta.url);
const readJson = async (p, d) => { try { return JSON.parse(await fs.readFile(new URL(p, root), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

// Đọc luôn nội dung trong vòng thử lại, vì kết nối có thể treo giữa chừng.
async function request(url, opts = {}, as = 'json') {
  let err;
  for (let k = 0; k < 5; k++) {
    if (k) await new Promise(r => setTimeout(r, 2000 * k));
    try {
      const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(10000) });
      if (r.ok) return await r[as]();
      err = new Error(`${r.status} ${url}`);
      if (r.status < 500 && r.status !== 429 && r.status !== 403) break;
    } catch (e) { err = e; }
  }
  throw err;
}
const auth = { authorization: `Bearer ${token}`, 'user-agent': 'kho-app-rust' };

async function github(repos, fields) {
  const found = new Map();
  const parts = chunk(repos, 25);
  for (const group of chunk(parts, 4)) await Promise.all(group.map(async part => {
    const query = '{' + part.map((r, i) => {
      const [owner, name] = r.split('/');
      return `r${i}: repository(owner:${JSON.stringify(owner)}, name:${JSON.stringify(name)}) { ${fields} }`;
    }).join('\n') + '}';
    const body = await request('https://api.github.com/graphql', { method: 'POST', headers: auth, body: JSON.stringify({ query }) });
    if (!body.data) throw new Error(JSON.stringify(body.errors));
    part.forEach((r, i) => body.data[`r${i}`] && found.set(r, body.data[`r${i}`]));
  }));
  return found;
}

const apps = await readJson('apps.json');
const old = new Map((await readJson('site/data.json', { apps: [] })).apps.map(a => [a.repo, a]));
const isWin = n => /windows|win(32|64)|\.msi$|\.exe$/i.test(n) && !/darwin/i.test(n);

const gh = await github(apps.filter(a => !a.repo.startsWith('http')).map(a => a.repo),
  'nameWithOwner description homepageUrl licenseInfo { spdxId } stargazerCount createdAt pushedAt isArchived repositoryTopics(first: 15) { nodes { topic { name } } } latestRelease { tagName publishedAt releaseAssets(first: 100) { totalCount nodes { name downloadUrl size digest } } }');
const gl = new Map(await Promise.all(apps.filter(a => a.repo.startsWith('http')).map(async a => {
  const u = new URL(a.repo);
  try { return [a.repo, await request(`${u.origin}/api/v4/projects/${encodeURIComponent(u.pathname.slice(1))}`)]; }
  catch (e) { console.warn(`Bỏ qua ${a.name}: ${e.message}`); return [a.repo, null]; }
})));

// Bản phát hành có hơn 100 file: đọc đủ danh sách rồi mới chọn file tải.
const long = apps.filter(a => a.kind !== 'lib' && gh.get(a.repo)?.latestRelease?.releaseAssets.totalCount > 100);
await Promise.all(long.map(async a => {
  try {
    const rel = await request(`https://api.github.com/repos/${gh.get(a.repo).nameWithOwner}/releases/latest`, { headers: auth });
    const pages = await Promise.all([1, 2, 3, 4, 5].map(p => request(`https://api.github.com/repos/${gh.get(a.repo).nameWithOwner}/releases/${rel.id}/assets?per_page=100&page=${p}`, { headers: auth })));
    gh.get(a.repo).latestRelease.releaseAssets.nodes = pages.flat().map(x => ({ name: x.name, downloadUrl: x.browser_download_url, size: x.size, digest: x.digest }));
  } catch (e) { console.warn(`Chưa đọc đủ file của ${a.name}: ${e.message}`); }
}));

const OS = [['Windows', isWin], ['macOS', n => /darwin|macos|osx|apple|\.dmg$/i.test(n)], ['Linux', n => /linux|\.(deb|rpm|appimage|flatpak)$/i.test(n)], ['Android', n => /android|\.apk$/i.test(n)]];
const systems = rel => OS.filter(([, ok]) => rel?.releaseAssets.nodes.some(n => ok(n.name))).map(([k]) => k);

// Cho trang "Có gì mới": ngày ra bản, bản trước đó, ngày app vào kho (app có từ đầu thì không ghi).
const today = new Date().toISOString().slice(0, 10);
const story = (a, version, at) => {
  const o = old.get(a.repo), before = o?.version && version && o.version !== version ? o.version : o?.prev, added = o ? o.added : old.size ? today : null;
  return { ...(at ? { released: at.slice(0, 16) + 'Z' } : {}), ...(before && before !== version ? { prev: before } : {}), ...(added ? { added } : {}) };
};
const missing = [];
const out = apps.map(a => {
  const base = { ...a, page: slugOf(a.name), url: a.repo.startsWith('http') ? a.repo : `https://github.com/${a.repo}` };
  const g = gh.get(a.repo), l = gl.get(a.repo);
  if (g) {
    if (g.nameWithOwner.toLowerCase() !== a.repo.toLowerCase()) console.warn(`Đổi địa chỉ: ${a.repo} -> ${g.nameWithOwner}`);
    const rel = g.latestRelease;
    return { ...base, url: `https://github.com/${g.nameWithOwner}`, stars: g.stargazerCount, created: g.createdAt.slice(0, 10), updated: g.pushedAt.slice(0, 10), archived: g.isArchived,
      version: rel?.tagName ?? null, ...story(a, rel?.tagName, rel?.publishedAt), winFile: !!rel?.releaseAssets.nodes.some(n => isWin(n.name)), dl: rel ? pickWindows(a, rel.releaseAssets.nodes) : null,
      mac: rel ? pickOther(a, rel.releaseAssets.nodes, 'mac') : null, linux: rel ? pickOther(a, rel.releaseAssets.nodes, 'linux') : null,
      os: systems(rel), topics: g.repositoryTopics.nodes.map(t => t.topic.name).filter(t => t !== 'rust').join(' '), about: (g.description ?? '').replace(/\s+/g, ' ').slice(0, 300), home: /^https:\/\//.test(g.homepageUrl ?? '') ? g.homepageUrl : null,
      license: g.licenseInfo?.spdxId && g.licenseInfo.spdxId !== 'NOASSERTION' ? g.licenseInfo.spdxId : null };
  }
  if (l) return { ...base, stars: l.star_count, created: l.created_at.slice(0, 10), updated: l.last_activity_at.slice(0, 10), archived: !!l.archived, version: null, ...story(a), winFile: false };
  missing.push(a.name);
  const o = old.get(a.repo);   // lỗi tạm thời: giữ số liệu lần trước
  return o ? { ...o, ...base, url: o.url } : base;
});
if (missing.length) console.warn('Không lấy được:', missing.join(', '));
if (missing.length > apps.length * 0.1) { console.error('Lỗi quá nhiều, giữ nguyên dữ liệu cũ.'); process.exit(1); }

await fs.writeFile(new URL('site/data.json', root),
  '{"generated":' + JSON.stringify(new Date().toISOString()) + ',"apps":[\n' + out.map(a => JSON.stringify(a)).join(',\n') + '\n]}\n');
console.log(`Đã cập nhật ${out.length - missing.length}/${out.length} app`);

// Mã SHA-256 của từng file tải, do GitHub tính lúc dự án đăng file. Trang app dùng để kiểm tra file tải về.
const oldSums = (await readJson('site/ma.json', {})).ma ?? {}, sums = {};
for (const a of out) {
  const nodes = gh.get(a.repo)?.latestRelease?.releaseAssets.nodes, one = {};
  for (const k of ['dl', 'mac', 'linux']) { const d = a[k]; if (!d) continue; const hex = nodes ? /^sha256:([0-9a-f]{64})$/.exec(nodes.find(n => n.downloadUrl === d.url)?.digest ?? '')?.[1] : oldSums[a.page]?.[k]?.[1]; if (hex) one[k] = [d.name, hex]; }
  if (Object.keys(one).length) sums[a.page] = one;
}
await fs.writeFile(new URL('site/ma.json', root), '{"ma":{' + Object.entries(sums).map(([k, v]) => `\n${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',') + '\n}}\n');

// Số sao mỗi tuần cho biểu đồ: nửa năm gần nhất giữ từng tuần, cũ hơn thì mỗi tháng một số.
const sao = await readJson('content/sao.json', {}), week = 6.5 * 864e5, half = new Date(Date.now() - 182 * 864e5).toISOString().slice(0, 10);
let grew = 0;
for (const a of out) {
  if (a.stars == null) continue; const x = sao[a.page] ??= {}, last = x.n?.at(-1)?.[0]; if (last && Date.now() - Date.parse(last) < week) continue;
  x.n = [...(x.n ?? []), [today, a.stars]].filter(([d], i, l) => d >= half || d.slice(0, 7) !== l[i + 1]?.[0].slice(0, 7)); grew++;
}
if (grew) await fs.writeFile(new URL('content/sao.json', root), '{' + Object.entries(sao).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `\n${JSON.stringify(k)}:${JSON.stringify(x)}`).join(',') + '\n}\n');

// Lượt mỗi giờ chỉ cần số liệu, danh sách chờ duyệt đi cùng lượt quét lớn.
if (process.env.CANDIDATES === 'false') process.exit(0);

// ---- Tìm repo nhiều sao, để tìm ứng viên ----
const find = (q, page = 1) => request(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&per_page=100&page=${page}`, { headers: auth });
let popular;
try {
  const RUST_TOP = 'language:rust archived:false stars:>=5000';
  const first = await find(RUST_TOP);
  const pages = Math.min(10, Math.ceil(first.total_count / 100));
  popular = [first, ...await Promise.all(Array.from({ length: pages - 1 }, (_, i) => find(RUST_TOP, i + 2)))].flatMap(p => p.items);
} catch (e) { console.warn('Không lấy được repo nhiều sao:', e.message); }

// ---- Ứng viên mới ----
try {
  if (!popular) throw new Error('thiếu danh sách repo nhiều sao');
  const ignore = await readJson('ignore.json', []);
  const known = new Set([...apps.map(a => a.repo), ...out.map(a => a.url.replace('https://github.com/', '')), ...ignore].map(s => s.toLowerCase()));
  const since = new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10);
  const [search, md] = await Promise.all([
    find(`language:rust created:>${since} stars:>1000`),
    request('https://raw.githubusercontent.com/rust-unofficial/awesome-rust/main/README.md', {}, 'text')
  ]);
  const section = md.split(/^## Applications/m)[1]?.split(/^## /m)[0] ?? '';
  const listed = [...new Set([...section.matchAll(/\]\(https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?\)/g)].map(m => m[1]))].filter(r => !known.has(r.toLowerCase()));
  const info = await github(listed, 'nameWithOwner stargazerCount description isArchived');
  const clean = s => (s ?? '').replace(/[|\r\n<>`\[\]]/g, ' ').replace(/@/g, '@\u200b').slice(0, 160);
  const row = (r, s, d) => `| [${r}](https://github.com/${r}) | ${s} | ${clean(d)} |`;
  const head = '| Repo | Sao | Mô tả gốc |\n|---|---|---|\n';
  const big = popular.filter(r => !known.has(r.full_name.toLowerCase())).map(r => row(r.full_name, r.stargazers_count, r.description));
  const fresh = search.items.filter(r => r.stargazers_count < 5000 && !known.has(r.full_name.toLowerCase())).map(r => row(r.full_name, r.stargazers_count, r.description));
  const awesome = [...info.values()].filter(r => !r.isArchived && r.stargazerCount >= 3000 && !known.has(r.nameWithOwner.toLowerCase()))
    .sort((a, b) => b.stargazerCount - a.stargazerCount).map(r => row(r.nameWithOwner, r.stargazerCount, r.description));
  await fs.writeFile(new URL('candidates.md', root),
    `# App chờ duyệt\n\nMuốn đưa lên trang: thêm vào \`apps.json\`. Không muốn thấy nữa: thêm tên repo vào \`ignore.json\`.\n\n` +
    `## Từ 5000 sao mà chưa có trên trang\n\n${head}${big.join('\n')}\n\n` +
    `## Dự án mới trong 6 tháng, trên 1000 sao\n\n${head}${fresh.join('\n')}\n\n## Có trong awesome-rust, từ 3000 sao\n\n${head}${awesome.join('\n')}\n`);
  console.log(`Ứng viên: ${big.length} từ 5000 sao, ${fresh.length} dự án mới, ${awesome.length} từ awesome-rust`);
} catch (e) { console.warn('Không cập nhật được danh sách chờ duyệt:', e.message); }
