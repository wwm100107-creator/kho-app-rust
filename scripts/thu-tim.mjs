// Chấm ô tìm theo nhu cầu bằng các câu đã biết đáp án trong cau-thu.json. "-" là chưa có app nào làm được.
//   node scripts/thu-tim.mjs        chỉ in câu sai và điểm. Thêm "het" để in mọi câu.
//   NGON=en node scripts/thu-tim.mjs   chấm ô tìm của bản tiếng Anh
// Phần "gemini" là câu trả lời thật của Gemini đã lưu lại, nên chạy không tốn lượt.
import fs from 'node:fs';
const EN = process.env.NGON === 'en';
await import(EN ? '../site/en/tim.js' : '../site/tim.js');
const T = globalThis.Tim, read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const { tuKho, gemini, tiengAnh } = read('cau-thu.json'), DESC = EN ? JSON.parse(fs.readFileSync(new URL('../site/en/desc.js', import.meta.url), 'utf8').replace(/^window\.DESC=|;\s*$/g, '')) : null, all = process.argv[2] === 'het';
const apps = read('../site/data.json').apps.filter(a => !a.archived).map(a => ({ ...a, d: T.doc(a.name + ' ' + (a.topics ?? ''), DESC ? DESC[a.page] : a.desc, a.about), f: { win: a.win, mac: !!a.mac || a.os?.includes('macOS'), linux: !!a.linux || a.os?.includes('Linux') } }));
// Cách xếp phải giống rankApps trong site/kho.js.
function rank(ideas, own) {
  const main = ideas.filter(i => !i.side && !i.odd).length || ideas.filter(i => !i.side).length;
  return { main, list: apps.map(a => ({ a, ...T.score(ideas, a.d, a.f) })).filter(x => x.n && (!main || x.main))
    .map(x => ({ ...x, s: x.w + (own?.length ? T.score(own, x.a.d, x.a.f).w * .5 : 0) + (x.a.kind === 'gui' ? 1 : x.a.kind === 'lib' ? -1.2 : 0) + (x.a.pick ? .4 : 0) + Math.log10((x.a.stars ?? 0) + 1) * .25 }))
    .sort((x, y) => y.main - x.main || y.n - x.n || y.s - x.s) };
}
let fail = 0;
function grade(name, list, least) {
  let first = 0, three = 0, known = 0, none = 0, noneOk = 0;
  for (const [q, want, y] of list) {
    const { main, list: r } = y ? rank(T.merge(y, q), T.understand(q)) : rank(T.understand(q)), top = r.slice(0, 3).map(x => x.a.name.replace(/ /g, '_')), need = want.split(' ');
    let ok; if (want === '-') { none++; ok = !r[0] || r[0].main < main; noneOk += ok; } else { known++; first += need.includes(top[0]); ok = need.includes('-') || top.some(n => need.includes(n)); three += ok; }
    if (!ok || all) console.log(ok ? 'ok  ' : 'SAI ', q, '=>', top.join(', ') || '(không có)', '| cần:', want);
  }
  console.log(`${name}: đứng đầu ${first}/${known}, trong 3 đầu ${three}/${known}, báo đúng chưa có app ${noneOk}/${none}`);
  if (three < least * known) { fail++; console.log(`SAI  cần ít nhất ${Math.round(least * 100)}% câu có đáp án trong 3 kết quả đầu`); }
}
if (EN) grade('Tiếng Anh, bộ từ có sẵn', tiengAnh, .9);
else { grade('Bộ từ có sẵn', tuKho, .93); grade('Có Gemini', gemini, .9); }
process.exit(fail ? 1 : 0);
