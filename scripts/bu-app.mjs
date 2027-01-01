// App mới có trong apps.json mà site/data.json chưa có số liệu (bot của GitHub mỗi giờ mới chạy một lần): hỏi GitHub rồi ghi thêm, để dựng được trang ngay.
//   node scripts/bu-app.mjs
// Không cần khóa. Không có app nào thiếu thì không làm gì. Cách ghi giống scripts/update.mjs, lượt chạy kế tiếp của bot sẽ thay bằng số mới.
import fs from 'node:fs/promises';
import { pickWindows, pickOther } from './download.mjs';
import { slugOf } from './slug.mjs';
const root = new URL('../', import.meta.url), at = p => new URL(p, root), read = async p => JSON.parse(await fs.readFile(at(p), 'utf8'));
const api = async (p, none) => {
  for (let k = 0; ; k++) try {
    const r = await fetch('https://api.github.com/repos/' + p, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'kientha' }, signal: AbortSignal.timeout(20000) });
    if (r.status === 404 && none) return null; if (!r.ok) throw new Error(`${r.status} ${p}`); return await r.json();
  } catch (e) { if (k === 3) throw e; await new Promise(ok => setTimeout(ok, 2000 * (k + 1))); }
};
const isWin = n => /windows|win(32|64)|\.msi$|\.exe$/i.test(n) && !/darwin/i.test(n);
const OS = [['Windows', isWin], ['macOS', n => /darwin|macos|osx|apple|\.dmg$/i.test(n)], ['Linux', n => /linux|\.(deb|rpm|appimage|flatpak)$/i.test(n)], ['Android', n => /android|\.apk$/i.test(n)]];

const apps = await read('apps.json'), data = await read('site/data.json'), ma = (await read('site/ma.json')).ma, sao = await read('content/sao.json');
const old = new Map(data.apps.map(a => [a.repo, a])), today = new Date().toISOString().slice(0, 10), them = apps.filter(a => !old.has(a.repo) && !a.repo.startsWith('http'));
if (!them.length) { console.log('Không có app nào thiếu số liệu'); process.exit(0); }
for (const a of them) {
  const g = await api(a.repo), rel = await api(a.repo + '/releases/latest', true), page = slugOf(a.name);
  const files = (rel?.assets ?? []).map(x => ({ name: x.name, downloadUrl: x.browser_download_url, size: x.size, digest: x.digest }));
  const o = { ...a, page, url: g.html_url, stars: g.stargazers_count, created: g.created_at.slice(0, 10), updated: g.pushed_at.slice(0, 10), archived: g.archived,
    version: rel?.tag_name ?? null, ...(rel ? { released: rel.published_at.slice(0, 16) + 'Z' } : {}), added: today, winFile: files.some(n => isWin(n.name)), dl: rel ? pickWindows(a, files) : null,
    mac: rel ? pickOther(a, files, 'mac') : null, linux: rel ? pickOther(a, files, 'linux') : null,
    os: OS.filter(([, ok]) => files.some(n => ok(n.name))).map(([k]) => k), topics: (g.topics ?? []).filter(t => t !== 'rust').join(' '), about: (g.description ?? '').replace(/\s+/g, ' ').slice(0, 300), home: /^https:\/\//.test(g.homepage ?? '') ? g.homepage : null,
    license: g.license?.spdx_id && g.license.spdx_id !== 'NOASSERTION' ? g.license.spdx_id : null };
  old.set(a.repo, o);
  const one = {}; for (const k of ['dl', 'mac', 'linux']) { const d = o[k], hex = d && /^sha256:([0-9a-f]{64})$/.exec(files.find(n => n.downloadUrl === d.url)?.digest ?? '')?.[1]; if (hex) one[k] = [d.name, hex]; }
  if (Object.keys(one).length) ma[page] = one;
  const x = sao[page] ??= {}; x.n ??= [[today, o.stars]];
}
const out = apps.map(a => old.get(a.repo)).filter(Boolean), line = o => '{' + Object.entries(o).map(([k, v]) => `\n${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',') + '\n}';
await fs.writeFile(at('site/data.json'), '{"generated":' + JSON.stringify(data.generated) + ',"apps":[\n' + out.map(a => JSON.stringify(a)).join(',\n') + '\n]}\n');
await fs.writeFile(at('site/ma.json'), '{"ma":' + line(Object.fromEntries(out.filter(a => ma[a.page]).map(a => [a.page, ma[a.page]]))) + '}\n');
await fs.writeFile(at('content/sao.json'), line(Object.fromEntries(Object.entries(sao).sort(([a], [b]) => (a < b ? -1 : 1)))) + '\n');
console.log('Đã thêm số liệu cho ' + them.map(a => a.name).join(', '));
