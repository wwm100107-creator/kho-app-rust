// Vẽ ảnh hiện ra khi chia sẻ link (Zalo, Facebook, Messenger…): mỗi trang một ảnh trong site/the/.
//   PLAYWRIGHT=… SHARP=… CHROME=… node scripts/anh-chia-se.mjs            chỉ vẽ ảnh mới hoặc đã đổi nội dung
//   … node scripts/anh-chia-se.mjs --thu zed,anki --ra <thư mục>          vẽ thử vài ảnh ra chỗ khác
// Chạy sau scripts/pages.mjs (lấy danh sách từ content/the-chia-se.json), rồi chạy lại pages.mjs để trang trỏ tới ảnh mới.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
const load = async (env, name) => { const m = await import(process.env[env] ? pathToFileURL(process.env[env]).href : name); return m.default ?? m; };
const { chromium } = await load('PLAYWRIGHT', 'playwright'), sharp = await load('SHARP', 'sharp');
const at = p => fileURLToPath(new URL('../' + p, import.meta.url)), arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const DESIGN = 2;   // đổi kiểu vẽ thì tăng số này để vẽ lại tất cả
const list = f => JSON.parse(fs.readFileSync(at(f), 'utf8')), cards = { ...list('content/the-chia-se.json'), ...Object.fromEntries(Object.entries(list('content/en/the-chia-se.json')).map(([k, c]) => ['en/' + k, c])) }, book = at('content/the-da-ve.json');
const done = fs.existsSync(book) ? JSON.parse(fs.readFileSync(book, 'utf8')) : {}, only = arg('--thu')?.split(','), out = arg('--ra') ?? at('site/the');
fs.mkdirSync(out + '/en', { recursive: true });
const data = (f, type) => `data:${type};base64,${fs.readFileSync(at(f)).toString('base64')}`, esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FACE = [['br', 'Bricolage Grotesque', '600 800'], ['be-400', 'Be Vietnam Pro', '400'], ['be-500', 'Be Vietnam Pro', '500'], ['be-600', 'Be Vietnam Pro', '600'], ['jb', 'JetBrains Mono', '400']];
const files = fs.readdirSync(at('site/chu')), css = fs.readFileSync(at('site/app.css'), 'utf8').split('/*END-FONT*/')[0];
const font = css.replace(/url\(\/chu\/([\w-]+\.woff2)\)/g, (_, f) => `url(${data('site/chu/' + f, 'font/woff2')})`);
const STYLE = `${font}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0F2B21;color:#F3F7EF;font:400 33px/1.42 "Be Vietnam Pro";position:relative}
.k{position:absolute;left:0;top:0;width:1200px;height:630px;display:block}
.m{position:absolute;left:72px;top:60px;bottom:56px;width:740px;display:flex;flex-direction:column}
.i{display:flex;gap:18px;height:152px;margin-bottom:30px}.i>*{width:152px;height:152px;border-radius:23%;display:grid;place-items:center;overflow:hidden;box-shadow:0 0 0 1.5px #ffffff1c}
.i.n>*{width:112px;height:112px}.i.n{height:112px;margin-bottom:40px}
.l{background:oklch(.33 .05 var(--h));color:oklch(.88 .09 var(--h));font:800 62px/1 "Bricolage Grotesque";letter-spacing:-.02em}.l.m1{font:400 58px/1 "JetBrains Mono";letter-spacing:-.05em}.i.n .l{font-size:40px}
h1{font:800 88px/1.08 "Bricolage Grotesque";letter-spacing:-.025em;margin-bottom:16px;text-wrap:balance}
p{color:#B4CDBE;max-width:690px;text-wrap:pretty}
.b{margin-top:auto;display:flex;align-items:center;gap:16px;font:600 26px/1 "Be Vietnam Pro";color:#F3F7EF}.b svg{width:44px;height:44px;border-radius:22.5%;display:block;box-shadow:0 0 0 1.5px #ffffff30}.b span{color:#8FB09E;font-weight:400}`;
// Con kiến trong logo, phóng lớn ở bên phải.
const K = '<svg class="k" viewBox="0 0 1200 630"><g transform="translate(786 112) scale(.8)"><g fill="none" stroke="#F1F6E8" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M236 348l-44 34-14 52M264 354l-4 80M290 346l40 36 12 52M372 246c4-40 24-62 58-66M392 262c18-28 40-38 66-32"/></g><g fill="#F1F6E8"><ellipse cx="142" cy="326" rx="88" ry="64" transform="rotate(-14 142 326)"/><circle cx="264" cy="322" r="44"/><circle cx="360" cy="296" r="60"/></g><circle cx="380" cy="286" r="12" fill="#0F2B21"/><g transform="rotate(-9 226 176)"><rect x="146" y="96" width="160" height="160" rx="22" fill="#CDF23A"/><path fill="#4C8A5C" d="M210 96h32v62h-32z"/></g></g></svg>';
const LOGO = fs.readFileSync(at('site/icon.svg'), 'utf8');
const mark = i => i.img ? `<img src="${i.big}">` : `<span class="l${i.cli ? ' m1' : ''}" style="--h:${i.hue}">${esc(i.text)}</span>`;
const page = (c, en) => `<!doctype html><meta charset="utf-8"><style>${STYLE}</style>${K}<div class="m"><div class="i${c.icons.length > 1 ? ' n' : ''}">${c.icons.map(mark).join('')}</div><h1>${esc(c.title)}</h1><p>${esc(c.text)}</p><div class="b">${LOGO}${en ? 'Kien Tha' : 'Kiến Tha'}<span>kho-app-rust.vercel.app</span></div></div>`;

const hash = c => createHash('sha256').update(DESIGN + JSON.stringify(c) + c.icons.map(i => i.img ? createHash('sha256').update(fs.readFileSync(at('site' + i.img))).digest('hex') : '').join()).digest('hex').slice(0, 12);
const todo = Object.entries(cards).filter(([k, c]) => only ? only.includes(k) : done[k] !== hash(c) || !fs.existsSync(`${out}/${k}.jpg`));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let n = 0, size = 0;
await Promise.all(Array.from({ length: Math.min(5, todo.length) }, async () => {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  while (n < todo.length) {
    const [k, c] = todo[n++], full = { ...c, icons: await Promise.all(c.icons.map(async i => i.img ? { ...i, big: 'data:image/png;base64,' + (await sharp(at('site' + i.img)).resize(264, 264, { kernel: 'lanczos3' }).sharpen({ sigma: .8 }).png().toBuffer()).toString('base64') } : i)) };
    await p.setContent(page(full, k.startsWith('en/'))); await p.evaluate(async () => { await document.fonts.ready; const h = document.querySelector('h1'); let s = 88; while (s > 44 && (h.scrollWidth > h.clientWidth || h.offsetHeight > s * 2.3 || document.querySelector('p').getBoundingClientRect().bottom > 492)) h.style.fontSize = (s -= 4) + 'px'; });
    const jpg = await sharp(await p.screenshot()).jpeg({ quality: 76, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer(); size += jpg.length; fs.writeFileSync(`${out}/${k}.jpg`, jpg); if (!only) done[k] = hash(c);
  }
}));
await b.close();
if (!only) {
  for (const d of ['', 'en/']) for (const f of fs.readdirSync(out + '/' + d)) if (f.endsWith('.jpg') && !cards[d + f.replace('.jpg', '')]) fs.rmSync(`${out}/${d}${f}`);   // trang không còn thì bỏ ảnh
  fs.writeFileSync(book, JSON.stringify(Object.fromEntries(Object.keys(cards).sort().map(k => [k, done[k]])), null, 0).replace(/,"/g, ',\n"') + '\n');
}
console.log(`Đã vẽ ${todo.length} ảnh${todo.length ? `, trung bình ${Math.round(size / todo.length / 1024)} KB` : ''}`);
