// Gom các câu dịch tay trong content/dich/ thành site/api/_tay.mjs cho máy chủ dùng. pages.mjs gọi mỗi lần dựng trang.
//   content/dich/<trang>.txt   câu của một app. "E: câu gốc" rồi "V: câu Việt", thẻ đánh số phải đủ như câu gốc. V giống hệt E là giữ nguyên.
//   content/dich/_mota.txt     câu mô tả một dòng của các repo trong bảng xếp hạng, cùng kiểu E và V.
//   content/dich/_chung.txt    từ điển chung cho tiêu đề, nút, nhãn bảng: "chữ gốc = chữ Việt", không phân biệt hoa thường.
// Câu gốc đổi một chữ là câu dịch tay hết hiệu lực, máy dịch câu mới. Câu dài dùng chung cho mọi trang, câu ngắn chỉ dùng cho đúng app đó.
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';

const dir = new URL('../content/dich/', import.meta.url), TAG = /<\/?\d+\/?>/g, LONG = 25;
const key = s => createHash('sha256').update(s.trim()).digest('base64url').slice(0, 10);
const tags = s => (s.match(TAG) ?? []).sort().join();

export async function read() {
  const words = new Map(), docs = [];
  for (const f of (await fs.readdir(dir)).filter(f => f.endsWith('.txt')).sort()) {
    const lines = (await fs.readFile(new URL(f, dir), 'utf8')).split(/\r?\n/);
    if (f === '_chung.txt') { for (const l of lines) { const i = l.indexOf(' = '); if (i > 0 && l[0] !== '#') words.set(l.slice(0, i).trim().toLowerCase(), l.slice(i + 3).trim()); } continue; }
    const d = { page: f.slice(0, -4), repo: lines[0].split(' | ')[1]?.trim().toLowerCase() ?? '', pairs: [] }; let e = null;
    for (const [n, l] of lines.entries()) {
      if (l.startsWith('E: ')) { if (e != null) throw new Error(`${f} dòng ${n}: câu gốc chưa có câu Việt`); e = l.slice(3); }
      else if (l.startsWith('V: ')) { const v = l.slice(3); if (e == null || !v.trim() || tags(e) !== tags(v)) throw new Error(`${f} dòng ${n + 1}: câu Việt thiếu thẻ hoặc không có câu gốc`); d.pairs.push([e, v]); e = null; }
    }
    if (e != null) throw new Error(`${f}: câu cuối chưa có câu Việt`); docs.push(d);
  }
  return { words, docs };
}

export default async function build(apps) {
  const { words, docs } = await read(), now = new Map(apps.map(a => [a.page, a.repo?.toLowerCase()])), all = {}, own = {}; let n = 0;
  for (const d of docs) for (const [e, v] of d.pairs) {
    const k = key(e), t = v === e ? '' : v; n++;
    if ((d.page === '_mota' || e.replace(TAG, '').trim().length >= LONG) && (all[k] ??= t) === t) continue;
    const repo = now.get(d.page) ?? d.repo; if (repo) (own[repo] ??= {})[k] = t;
  }
  const put = o => '{\n' + Object.entries(o).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}';
  await fs.writeFile(new URL('../site/api/_tay.mjs', import.meta.url), `// Máy ghi từ content/dich/ (scripts/dich-tay.mjs). Muốn sửa câu nào thì sửa trong content/dich/, đừng sửa ở đây.
import { createHash } from 'node:crypto';
export const key = s => createHash('sha256').update(s.trim()).digest('base64url').slice(0, 10);
export const WORDS = new Map(Object.entries(${put(Object.fromEntries(words))}));
export const ALL = ${put(all)};
export const OWN = ${put(own)};
`);
  return { words: words.size, n, all: Object.keys(all).length, own: Object.values(own).reduce((s, o) => s + Object.keys(o).length, 0) };
}
