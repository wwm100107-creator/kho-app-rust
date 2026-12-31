// Khôi phục ý tưởng, phiếu, đánh giá và số lượt xem từ file sao lưu mà bot gửi vào Telegram mỗi thứ Hai, hoặc khi nhắn bot /saoluu.
//   node scripts/khoi-phuc.mjs <file.json>              chỉ xem file có gì, kho dữ liệu đang thiếu gì. Không ghi
//   node scripts/khoi-phuc.mjs <file.json> --ghi        thêm những dòng đang thiếu, dòng đã có thì giữ nguyên
//   node scripts/khoi-phuc.mjs <file.json> --ghi --de   dòng đã có cũng thay bằng bản sao lưu
// Cần biến DATABASE_URL, giống máy chủ. Script không in khóa ra màn hình.
import fs from 'node:fs';
const args = process.argv.slice(2), file = args.find(a => !a.startsWith('--')), write = args.includes('--ghi'), over = args.includes('--de'), PG = process.env.DATABASE_URL, stop = why => { console.error('DỪNG: ' + why); process.exit(1); };
if (!file) stop('chưa ghi tên file sao lưu'); if (!PG) stop('chưa có biến DATABASE_URL');
const NAME = { y: 'ý tưởng', phieu: 'phiếu', dg: 'đánh giá', can: 'nhu cầu', dem: 'số đếm', xem: 'lượt xem' }, kind = k => k.split(':')[0];
let data; try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { stop('không đọc được file: ' + e.message); }
// Chỉ nhận đúng những loại dòng mà máy chủ sao lưu, để file lạ không chèn được gì khác vào kho.
const text = x => x === null || typeof x === 'string', rows = data?.rows; if (!Array.isArray(rows) || !rows.length) stop('file này không có dòng nào');
const odd = rows.find(r => !/^(y:|phieu:[0-9]+$|dg:|can:|dem:|xem:)/.test(r?.k ?? '') || typeof r.f !== 'string' || !text(r.v ?? null) || !(r.s == null || Number.isFinite(Number(r.s)))); if (odd) stop('file có dòng lạ: ' + JSON.stringify(odd).slice(0, 120));
async function sql(...queries) {
  const host = process.env.TEST_PG_HOST || 'https://' + new URL(PG).hostname.replace(/^[^.]+\./, 'api.');
  const r = await fetch(host + '/sql', { method: 'POST', headers: { 'content-type': 'application/json', 'neon-connection-string': PG, 'neon-raw-text-output': 'true', 'neon-array-mode': 'false' }, body: JSON.stringify({ queries: queries.map(([query, ...params]) => ({ query, params })) }), signal: AbortSignal.timeout(30000) });
  const d = await r.json().catch(() => ({})); if (!r.ok) stop('kho dữ liệu trả lời ' + r.status + ' ' + String(d.message ?? '').slice(0, 160)); return d.results.map(x => x.rows);
}
const FROM = 'json_to_recordset($1::json) as x(k text, f text, v text, s float8)', parts = []; for (let i = 0; i < rows.length; i += 400) parts.push(JSON.stringify(rows.slice(i, i + 400).map(({ k, f, v, s }) => ({ k, f, v: v ?? null, s: s ?? null }))));
await sql(["create table if not exists kho (k text not null, f text not null default '', v text, s float8, het timestamptz, primary key (k, f))"]);
const have = async () => { const n = { co: 0, khac: 0 }; for (const p of parts) { const [[r]] = await sql([`select count(*)::text as co, (count(*) filter (where t.v is distinct from x.v or t.s is distinct from x.s))::text as khac from ${FROM} join kho t on t.k = x.k and t.f = x.f`, p]); n.co += Number(r.co); n.khac += Number(r.khac); } return n; };
const count = new Map(); for (const r of rows) count.set(kind(r.k), (count.get(kind(r.k)) ?? 0) + 1);
const before = await have(); console.log(`File sao lưu lúc ${data.luc ?? 'không rõ'}: ${rows.length} dòng (${[...count].map(([k, n]) => `${n} ${NAME[k]}`).join(', ')}).\nKho dữ liệu đang có ${before.co} dòng trong số đó, ${before.khac} dòng có nội dung khác, thiếu ${rows.length - before.co} dòng.`);
if (!write) { console.log('Mới xem thôi, chưa ghi gì. Thêm --ghi để khôi phục những dòng thiếu.'); process.exit(0); }
for (const p of parts) await sql([`insert into kho as t (k, f, v, s) select k, f, v, s from ${FROM} on conflict (k, f) do ${over ? 'update set v = excluded.v, s = excluded.s, het = null' : 'nothing'}`, p]);
const after = await have(); if (after.co !== rows.length || (over && after.khac)) stop(`ghi chưa đủ: có ${after.co}/${rows.length} dòng`);
console.log(`Đã khôi phục: thêm ${rows.length - before.co} dòng${over ? `, thay ${before.khac} dòng` : ''}. Kho giờ có đủ ${after.co} dòng của file.`);
