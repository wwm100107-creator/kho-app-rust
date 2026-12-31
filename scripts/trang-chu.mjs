// Kiểm link "Trang chủ" của mọi app. Link lấy từ GitHub của dự án nên có khi đã hỏng. Kết quả ghi vào content/trang-chu.json:
//   "app": ""        link hỏng, trang app ẩn dòng Trang chủ
//   "app": "https…"  địa chỉ đúng do người tìm, dùng thay link của dự án
// Chỉ tự ẩn khi chắc chắn mất (404, 410, tên miền không còn). Trang chậm hay lỗi tạm thì chỉ in ra để người xem lại, vì mạng ở đây cũng có lúc chập chờn.
// Chạy trước khi đăng, chưa tới một phút: node scripts/trang-chu.mjs
import fs from 'node:fs/promises';
import http from 'node:http';
import https from 'node:https';
const file = new URL('../content/trang-chu.json', import.meta.url), out = JSON.parse(await fs.readFile(file, 'utf8').catch(() => '{}'));
const { apps } = JSON.parse(await fs.readFile(new URL('../site/data.json', import.meta.url), 'utf8')), link = a => out[a.page] || a.home || '';
const headers = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', accept: 'text/html,*/*' };
// Mỗi lần hỏi một kết nối riêng: dùng fetch thì các link chung kết nối, một link treo là kéo theo link khác bị báo oan.
const look = (url, ms, hop = 0) => new Promise(done => {
  const q = (url.startsWith('http:') ? http : https).get(url, { headers, agent: false, timeout: ms }, r => {
    const n = r.statusCode, to = r.headers.location; r.destroy();
    if (n > 299 && n < 400 && to) return done(hop > 5 ? '' : look(new URL(to, url).href, ms, hop + 1));
    done([404, 410].includes(n) ? 'mất ' + n : n >= 500 ? 'nghi ' + n : '');
  });
  q.on('timeout', () => q.destroy(new Error('quá chậm'))); q.on('error', e => done((e.code === 'ENOTFOUND' ? 'mất ' : 'nghi ') + (e.code ?? e.message)));
});
const pass = async (list, n, ms) => { const bad = new Map(); await Promise.all(Array.from({ length: n }, async () => { for (let a; (a = list.shift());) { const why = await look(link(a), ms); if (why) bad.set(a, why); } })); return bad; };
const all = apps.filter(a => /^https:\/\//.test(link(a))), bad = await pass([...(await pass([...all], 24, 8000)).keys()], 6, 12000), say = [];   // lần hai hỏi thưa hơn, chờ lâu hơn
for (const a of all) {
  const why = bad.get(a);
  if (why?.startsWith('mất') && out[a.page] !== '') { out[a.page] = ''; say.push(`đã ẩn       ${a.page}  ${a.home}  (${why})`); }
  else if (why && out[a.page] !== '') say.push(`xem lại     ${a.page}  ${link(a)}  (${why})`);
  else if (!why && out[a.page] === '') { delete out[a.page]; say.push(`mở lại được ${a.page}  ${a.home}`); }
}
await fs.writeFile(file, '{' + Object.keys(out).sort().map(k => `\n${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',') + '\n}\n');
console.log(`Đã kiểm ${all.length} link.\n` + say.sort().join('\n')); process.exit(0);
