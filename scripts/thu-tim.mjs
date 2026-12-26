// Chấm ô tìm theo nhu cầu bằng các câu đã biết đáp án trong cau-thu.json. "-" là chưa có app nào làm được.
//   node scripts/thu-tim.mjs        chỉ in câu sai và điểm. Thêm "het" để in mọi câu.
//   NGON=en node scripts/thu-tim.mjs   chấm ô tìm của bản tiếng Anh
// Phần "gemini" là câu trả lời thật của Gemini đã lưu lại, nên chạy không tốn lượt.
import fs from 'node:fs';
const EN = process.env.NGON === 'en';
await import(EN ? '../site/en/tim.js' : '../site/tim.js');
const T = globalThis.Tim, read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const { tuKho, gemini, tiengAnh, oTim, ngangNhau } = read('cau-thu.json'), DESC = EN ? JSON.parse(fs.readFileSync(new URL('../site/en/desc.js', import.meta.url), 'utf8').replace(/^window\.DESC=|;\s*$/g, '')) : null, all = process.argv[2] === 'het';
// Người xem giả định dùng Windows. Cách xếp nằm trong site/tim.js, trang chủ dùng đúng phần đó.
const items = read('../site/data.json').apps.filter(a => !a.archived).map(a => T.prep({ ...a, name: EN && a.nameEn || a.name, desc: DESC ? DESC[a.page] : a.desc })), OPT = { mine: 'win' };
const rank = (ideas, own) => ({ main: T.mains(ideas), list: T.rank(ideas, items, { ...OPT, own }) });
let fail = 0;
function grade(name, list, least) {
  let first = 0, three = 0, known = 0, none = 0, noneOk = 0;
  for (const [q, want, y] of list) {
    const { main, list: r } = y ? rank(T.merge(y, q), T.understand(q)) : rank(T.understand(q)), top = r.slice(0, 3).map(x => x.a.name.replace(/ /g, '_')), need = want.split(' ');
    let ok; if (want === '-') { none++; ok = !r[0] || r[0].m.main < main; noneOk += ok; } else { known++; first += need.includes(top[0]); ok = need.includes('-') || top.some(n => need.includes(n)); three += ok; }
    if (!ok || all) console.log(ok ? 'ok  ' : 'SAI ', q, '=>', top.join(', ') || '(không có)', '| cần:', want);
  }
  console.log(`${name}: đứng đầu ${first}/${known}, trong 3 đầu ${three}/${known}, báo đúng chưa có app ${noneOk}/${none}`);
  if (three < least * known) { fail++; console.log(`SAI  cần ít nhất ${Math.round(least * 100)}% câu có đáp án trong 3 kết quả đầu`); }
}
if (EN) grade('Tiếng Anh, bộ từ có sẵn', tiengAnh, .9);
else {
  grade('Bộ từ có sẵn', tuKho, .93); grade('Có Gemini', gemini, .9);
  // Ô tìm ở trang chủ, đúng như người xem gõ: tên app, gõ sai, không dấu, tên phần mềm quen thuộc
  const o = q => { const p = T.plan(q, items, OPT); return p.need ? p.like.length ? p.like : T.rank(p.ideas, items, OPT).map(x => x.a) : p.list; }, name = a => a.name.replace(/ /g, '_');
  let right = 0; for (const [q, want] of oTim) { const top = o(q).slice(0, 3).map(name), ok = want === '-' ? !top.length : top.some(n => want.split(' ').includes(n)); right += ok; if (!ok || all) console.log(ok ? 'ok  ' : 'SAI ', q, '=>', top.join(', ') || '(không có)', '| cần:', want); }
  console.log(`Ô tìm trang chủ: ${right}/${oTim.length} câu có app đúng trong 3 kết quả đầu`); if (right < .93 * oTim.length) { fail++; console.log('SAI  cần ít nhất 93%'); }
  // Các cách nói cùng một việc phải ra cùng ba app đầu
  for (const l of ngangNhau) { const got = l.map(q => o(q).slice(0, 3).map(name).join(', ')), odd = l.filter((_, i) => got[i] !== got[0]); if (odd.length) { fail++; console.log('SAI  không giống nhau:', l.map((q, i) => q + ' => ' + got[i]).join(' | ')); } else if (all) console.log('ok  ', l.join(' = '), '=>', got[0]); }
}
process.exit(fail ? 1 : 0);
