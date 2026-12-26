// Tìm lệnh cài một dòng (winget cho Windows, Homebrew cho macOS) và ghi ra content/cai.json.
// Chỉ nhận gói nào tải file từ đúng GitHub hoặc đúng tên miền trang chủ của dự án. Chạy lại vài tháng một lần:
//   node scripts/cai.mjs
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';
const root = new URL('../', import.meta.url);
const all = JSON.parse(await fs.readFile(new URL('site/data.json', root), 'utf8')).apps;
const apps = all.filter(a => a.kind !== 'lib' && a.kind !== 'os' && !a.archived && a.url.includes('github.com'));
const get = async (u, as = 'text', ms = 90000) => {
  for (let k = 0; ; k++) try {
    const r = await fetch(u, { signal: AbortSignal.timeout(ms) }); if (r.status === 404) return null; if (!r.ok) throw new Error(r.status + ' ' + u);
    return as === 'buf' ? Buffer.from(await r.arrayBuffer()) : await r[as]();
  } catch (e) { if (k === 3) throw e; await new Promise(r => setTimeout(r, 1500 * (k + 1))); }
};
// Danh mục winget là một file zip, bên trong có cơ sở dữ liệu SQLite.
function unzip(buf, want) {
  let end = buf.length - 22; while (buf.readUInt32LE(end) !== 0x06054b50) end--;
  let at = buf.readUInt32LE(end + 16); const count = buf.readUInt16LE(end + 10);
  if (at === 0xffffffff) { const z = Number(buf.readBigUInt64LE(end - 20 + 8)); at = Number(buf.readBigUInt64LE(z + 48)); }
  for (let i = 0; i < count; i++) {
    const n = buf.readUInt16LE(at + 28), x = buf.readUInt16LE(at + 30), c = buf.readUInt16LE(at + 32), name = buf.toString('utf8', at + 46, at + 46 + n);
    if (name === want) {
      let size = buf.readUInt32LE(at + 20), full = buf.readUInt32LE(at + 24), off = buf.readUInt32LE(at + 42), e = at + 46 + n;
      if (size === 0xffffffff || off === 0xffffffff || full === 0xffffffff) { let p = e + 4; if (full === 0xffffffff) p += 8; if (size === 0xffffffff) { size = Number(buf.readBigUInt64LE(p)); p += 8; } if (off === 0xffffffff) off = Number(buf.readBigUInt64LE(p)); }
      const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28), data = buf.subarray(start, start + size);
      return buf.readUInt16LE(at + 10) ? zlib.inflateRawSync(data) : data;
    }
    at += 46 + n + x + c;
  }
  throw new Error('Không thấy ' + want);
}
const [msix, formulas, casks] = await Promise.all([get('https://cdn.winget.microsoft.com/cache/source2.msix', 'buf'), get('https://formulae.brew.sh/api/formula.json', 'json'), get('https://formulae.brew.sh/api/cask.json', 'json')]);
const tmp = path.join(await fs.mkdtemp(path.join(os.tmpdir(), 'winget-')), 'index.db'); await fs.writeFile(tmp, unzip(msix, 'Public/index.db'));
const db = new DatabaseSync(tmp), packs = db.prepare('select id, name, moniker, latest_version v from packages').all(); db.close(); await fs.rm(path.dirname(tmp), { recursive: true });

const flat = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const SHARED = /(^|\.)(github\.(com|io)|gitlab\.com|crates\.io|docs\.rs|twitter\.com|x\.com|npmjs\.com|readthedocs\.io|aws\.amazon\.com|microsoft\.com|google\.com|nvidia\.com|discord\.gg|vercel\.app|netlify\.app|notion\.site)$/;
const site = u => { try { const h = new URL(u).hostname.replace(/^www\./, ''); return SHARED.test(h) ? '' : h.split('.').slice(-2).join('.'); } catch { return ''; } };
const reposIn = s => [...String(s ?? '').matchAll(/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?(?=[/#"'?\s]|$)/gi)].map(m => m[1].toLowerCase());
const owns = (a, url) => { const r = reposIn(url); return r.includes(a.repo.toLowerCase()) || r.includes(a.url.split('github.com/')[1].toLowerCase()) || (!r.length && !!site(a.home) && site(url) === site(a.home)); };
const index = new Map(), put = (k, p) => { if (k.length > 1) (index.get(k) ?? index.set(k, new Set()).get(k)).add(p); };
for (const p of packs) { const w = p.id.split('.'); for (const k of [flat(p.id), flat(w.slice(1).join('')), flat(w.at(-1)), flat(w[1]), flat(p.name), flat(p.moniker)]) put(k, p); }
const brews = [...formulas.filter(f => !f.deprecated && !f.disabled && !f.name.includes('@')).map(f => ({ t: 'brew', id: f.name, urls: [f.homepage, f.urls?.stable?.url, f.urls?.head?.url] })), ...casks.filter(c => !c.deprecated && !c.disabled && !c.token.includes('@')).map(c => ({ t: 'cask', id: c.token, urls: [c.homepage, c.url] }))];
const byKey = new Map(); for (const b of brews) for (const k of new Set(b.urls.flatMap(u => [...reposIn(u), ...(u && !reposIn(u).length && site(u) ? ['@' + site(u)] : [])]))) (byKey.get(k) ?? byKey.set(k, []).get(k)).push(b);
// Gói winget chọn tay khi một repo có nhiều gói: czkawka.gui là giao diện cũ, không còn ra bản mới.
const FIXED = { czkawka: { winget: 'qarmin.krokiet' } };
const SKIP = /nightly|beta|preview|canary|insider|alpha|\.dev$/i, out = {};
let at = 0;
await Promise.all(Array.from({ length: 10 }, async () => {
  while (at < apps.length) {
    const a = apps[at++], [owner, repo] = a.repo.split('/'), gui = a.kind === 'gui', x = {};
    const near = new Set([flat(owner + repo), flat(repo), flat(a.name)].flatMap(k => [...index.get(k) ?? []]));
    const rank = p => (flat(p.id).startsWith(flat(owner)) ? 0 : 1) + (gui && /\.gui$/i.test(p.id) ? -2 : 0) + p.id.length / 100;
    for (const p of [...near].filter(p => !SKIP.test(p.id) && !(gui && /\.cli$/i.test(p.id))).sort((p, q) => rank(p) - rank(q)).slice(0, 12)) {
      const y = await get(`https://raw.githubusercontent.com/microsoft/winget-pkgs/master/manifests/${p.id[0].toLowerCase()}/${p.id.split('.').join('/')}/${p.v}/${p.id}.installer.yaml`, 'text', 10000);
      const files = [...(y ?? '').matchAll(/InstallerUrl:\s*(\S+)/g)].map(m => m[1]);
      if (files.length && files.every(u => owns(a, u))) { x.winget = p.id; break; }
    }
    const names = [flat(a.name), flat(repo)], mine = [...new Set([a.repo.toLowerCase(), a.url.split('github.com/')[1].toLowerCase(), '@' + (site(a.home) || '-')].flatMap(k => byKey.get(k) ?? []))];
    const good = mine.filter(b => names.includes(flat(b.id)) || (mine.length === 1 && b.urls.some(u => reposIn(u).includes(a.repo.toLowerCase()))));
    const b = good.find(b => b.t === (gui ? 'cask' : 'brew')) ?? good[0]; if (b) x[b.t] = b.id;
    Object.assign(x, FIXED[a.page]);
    if (Object.keys(x).length) out[a.page] = x;
  }
}));
await fs.writeFile(new URL('content/cai.json', root), '{\n' + Object.keys(out).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n') + '\n}\n');
const n = k => Object.values(out).filter(x => x[k]).length;
console.log(`winget ${n('winget')}, brew ${n('brew')}, cask ${n('cask')}, tổng ${Object.keys(out).length}/${apps.length} app`);
