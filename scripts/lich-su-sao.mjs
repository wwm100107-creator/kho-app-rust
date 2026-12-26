// Lấy lịch sử số sao tới hết 9/2025 cho biểu đồ ở trang app, ghi vào content/sao.json. Chạy khi thêm app mới vào kho, không cần chạy định kỳ.
//   node scripts/lich-su-sao.mjs            lấy số theo tên hiện tại và tên cũ đã biết (content/ten-cu.json)
//   node scripts/lich-su-sao.mjs --ten-cu   tìm thêm tên cũ của dự án từng đổi tên, đổi chủ (cần lệnh gh đã đăng nhập)
// Nguồn: GH Archive (gharchive.org) qua play.clickhouse.com. Từ 10/2025 kho này thiếu nhiều sự kiện, còn GitHub thì đã khóa danh sách người bấm sao,
// nên phần sau đó để trống, và từ 26/12/2026 trở đi scripts/update.mjs ghi số thật mỗi tuần.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
const at = p => new URL('../' + p, import.meta.url), read = (p, d) => fs.existsSync(at(p)) ? JSON.parse(fs.readFileSync(at(p), 'utf8')) : d;
const END = '2025-10', apps = read('site/data.json').apps.filter(a => a.url.startsWith('https://github.com/')), OLD = read('content/ten-cu.json', {}), save = read('content/sao.json', {});
const query = async sql => { for (let k = 0; ; k++) try { const r = await fetch('https://play.clickhouse.com/?user=play', { method: 'POST', body: sql, signal: AbortSignal.timeout(55000) }), t = await r.text(); if (!r.ok) throw new Error(t.slice(0, 200)); return t.trim().split('\n').filter(Boolean).map(l => l.split('\t')); } catch (e) { if (k > 1) throw e; } };
const split = (l, n) => Array.from({ length: n }, (_, i) => l.filter((_, k) => k % n === i)).filter(x => x.length), OKN = /^[\w.-]+\/[\w.-]+$/;
const names = a => [...new Set([a.repo, a.url.replace('https://github.com/', ''), ...(OLD[a.page] ?? [])])].filter(n => OKN.test(n));
const months = async list => { const by = new Map(); await Promise.all(split(list, 5).map(async p => { for (const [r, m, c] of await query(`SELECT repo_name, formatDateTime(created_at, '%Y-%m') m, uniqExact(actor_login) FROM github_events WHERE event_type = 'WatchEvent' AND created_at < '${END}-01' AND repo_name IN (${p.map(n => `'${n}'`).join(',')}) GROUP BY repo_name, m FORMAT TSV`)) { if (!by.has(r)) by.set(r, {}); by.get(r)[m] = Number(c); } })); return by; };
const gap = (a, b) => (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7));
const sum = (a, by) => { const s = {}; for (const n of names(a)) for (const [m, c] of Object.entries(by.get(n) ?? {})) s[m] = (s[m] ?? 0) + c; return s; };
const old = apps.filter(a => a.created.slice(0, 7) < END); let by = await months([...new Set(old.flatMap(names))]);

// Nửa năm cuối gần như không có sao mới dù hiện nay nhiều sao hơn hẳn: dự án đã sang tên khác giữa chừng.
const stalled = (a, s) => { const l = Object.entries(s), t = l.reduce((x, [, c]) => x + c, 0), end = l.filter(([m]) => gap(m, END) <= 6).reduce((x, [, c]) => x + c, 0); return (a.stars - t) / 15 > 20 && end / 6 < (a.stars - t) / 15 * .05; };
if (process.argv.includes('--ten-cu')) {
  const late = old.filter(a => { const s = sum(a, by), f = Object.keys(s).sort()[0] ?? END; return gap(a.created.slice(0, 7), f) > 3 || stalled(a, s); }), now = new Map(late.map(a => [a.url.replace('https://github.com/', '').toLowerCase(), a]));
  const shorts = [...new Set(late.flatMap(names).map(n => n.split('/')[1].toLowerCase()))], mine = new Set(old.flatMap(names));
  const seen = (await Promise.all(split(shorts, 3).map(p => query(`SELECT repo_name, count() c FROM github_events WHERE event_type = 'WatchEvent' AND created_at < '${END}-01' AND lower(substring(repo_name, position(repo_name, '/') + 1)) IN (${p.map(s => `'${s}'`).join(',')}) GROUP BY repo_name HAVING c > 100 FORMAT TSV`)))).flat().map(x => x[0]).filter(n => OKN.test(n) && !mine.has(n));
  // GitHub chuyển hướng tên cũ sang tên mới, nên hỏi tên cũ mà ra đúng dự án trong kho thì chắc chắn là cùng một dự án.
  const where = n => new Promise(ok => execFile('gh', ['api', 'repos/' + n, '-q', '.full_name'], { timeout: 12000 }, (e, o) => ok(e ? null : o.trim().toLowerCase())));
  const more = process.argv.slice(process.argv.indexOf('--ten-cu') + 1).filter(n => OKN.test(n)), todo = [...new Set([...more, ...seen])]; let i = 0, hit = 0;
  await Promise.all(Array.from({ length: 16 }, async () => { while (i < todo.length) { const n = todo[i++], a = now.get(n.toLowerCase()) ?? now.get(await where(n)); if (a && !names(a).includes(n)) { (OLD[a.page] ??= []).push(n); hit++; } } }));
  fs.writeFileSync(at('content/ten-cu.json'), JSON.stringify(Object.fromEntries(Object.entries(OLD).sort()), null, 1) + '\n'); console.log(`Tìm thêm ${hit} tên cũ`); by = await months([...new Set(old.flatMap(names))]);
}

let ok = 0; const unsure = [];
for (const a of old) {
  const s = sum(a, by), l = Object.keys(s).sort(), item = save[a.page] ??= {}; delete item.s; delete item.v; if (l.length < 6) continue;
  const first = l[0], v = []; let t = 0; for (let k = 0; k < gap(first, END); k++) { const m = new Date(Date.UTC(Number(first.slice(0, 4)), Number(first.slice(5, 7)) - 1 + k)).toISOString().slice(0, 7); v.push(t += s[m] ?? 0); }
  // Số liệu bắt đầu trễ hơn ngày tạo mà không tìm ra tên cũ: chỉ tin khi tháng đầu bùng lên như lúc ra mắt, hoặc tăng dần từ số nhỏ, hoặc phần có thể thiếu chưa tới 8%.
  if (gap(a.created.slice(0, 7), first) > 3 && first > '2011-04') { const add = v.map((x, k) => x - (v[k - 1] ?? 0)), later = add.slice(3, 15).sort((x, y) => x - y), mid = later[later.length >> 1] || 1, r = Math.max(add[0], add[1] ?? 0) / mid, miss = gap(a.created.slice(0, 7), first) * mid / t; if (r > .4 && r < 1.8 && miss > .08) { unsure.push(a.page); continue; } }
  if (t < 100) continue;
  if (stalled(a, s)) { unsure.push(a.page); continue; }
  const fix = t > a.stars * .98 ? a.stars * .98 / t : 1;   // có người bỏ sao mà kho lưu không ghi lại, nên tổng có thể cao hơn số thật
  Object.assign(item, { s: first, v: v.map(x => Math.round(x * fix)) }); ok++;
}
fs.writeFileSync(at('content/sao.json'), '{' + Object.entries(save).filter(([, x]) => x.v || x.n).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `\n${JSON.stringify(k)}:${JSON.stringify(x)}`).join(',') + '\n}\n');
console.log(`Có lịch sử cho ${ok}/${apps.length} app. Không chắc nên bỏ: ${unsure.join(', ')}`);
