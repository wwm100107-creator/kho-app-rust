// Tạo mọi trang của web, kèm sitemap.xml. Chạy trước khi đăng web. Lượt đầu dựng tiếng Việt, rồi tự gọi lại chính nó với NGON=en để dựng tiếng Anh vào site/en/.
// Khung trang viết bằng tiếng Việt. Bản tiếng Anh lấy nội dung từ content/en/, còn chữ trong khung thì đổi theo content/en/giao-dien.txt; sót chữ Việt nào là dừng.
import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import dichTay, { read as docDich } from './dich-tay.mjs';
import { NGUON, NHOM } from '../site/api/_nguon.mjs';
const SITE = 'https://kientha.vercel.app', RAW = 'https://raw.githubusercontent.com/wwm100107-creator/kho-app-rust/main/site/data.json';
const EN = process.env.NGON === 'en', LOC = EN ? 'en-US' : 'vi-VN';
const pub = new URL('../site/', import.meta.url), root = EN ? new URL('en/', pub) : pub, dir = new URL('app/', root);
if (EN) { await fs.rm(root, { recursive: true, force: true }); await fs.mkdir(root, { recursive: true }); }
const { generated, apps } = JSON.parse(await fs.readFile(new URL('data.json', pub), 'utf8'));
if (!EN) await dichTay(apps);   // câu dịch tay cho phần giới thiệu của từng app → site/api/_tay.mjs
const html = await fs.readFile(new URL('index.html', pub), 'utf8'), code = await fs.readFile(new URL('kho.js', pub), 'utf8');
const CATS = new Map([...code.match(/const CATS = \[([\s\S]*?)\n\];/)[1].matchAll(/\["(\w+)", "([^"]+)"/g)].map(m => [m[1], m[2]]));
const KIND = { gui: 'App có giao diện', cli: 'Công cụ dòng lệnh', server: 'Phần mềm máy chủ', lib: 'Thư viện, framework', os: 'Hệ điều hành, firmware' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = s => !s ? '' : EN ? new Date(s + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : s.split('-').reverse().join('/');
const full = n => n.toLocaleString(LOC);
const okUrl = u => /^https:\/\/[^\s"'<>]+$/.test(u ?? '');
const okFile = d => d && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\//.test(d.url);
const okDl = a => okFile(a.dl);
const SYS = [['dl', 'Windows'], ['mac', 'macOS'], ['linux', 'Linux']];
const files = a => SYS.filter(([k]) => okFile(a[k])).map(([k, name]) => ({ k, name: name + (a[k].chip ? ` (${a[k].chip})` : ''), d: a[k] }));
// ---- Nội dung viết tay trong content/ ----
// Bản tiếng Anh: dấu nháy trong "don't" đổi thành dấu ’ cho đúng kiểu chữ, và để không làm hỏng chuỗi trong mã.
const text = async f => { const s = await fs.readFile(new URL('../content/' + f, import.meta.url), 'utf8'); return (f.startsWith('en/') && f !== 'en/tim.txt' ? s.replace(/([A-Za-z])'([a-z])/g, '$1’$2') : s).split(/\r?\n/).filter(l => l && l[0] !== '#'); };
const enText = async f => EN ? await text('en/' + f) : [];
const byName = new Map(apps.map(a => [a.name.toLowerCase(), a]));
const app = n => byName.get(n.trim().toLowerCase()) ?? (() => { throw new Error('Không có app tên ' + n); })();
const SHOTS = JSON.parse(await fs.readFile(new URL('../content/anh.json', import.meta.url), 'utf8')), MAU = JSON.parse(await fs.readFile(new URL('../content/mau-icon.json', import.meta.url), 'utf8'));
const REVIEW = new Map(); { let r; for (const l of await text(EN ? 'en/bai-viet.txt' : 'bai-viet.txt')) { if (l[0] === '@') { if (REVIEW.has(l.slice(1))) throw new Error('Hai bài cho ' + l); REVIEW.set(l.slice(1), r = { good: [], note: [] }); } else if (l[0] === '!') r.warn = l.slice(2); else if (l[0] === '+') r.good.push(l.slice(2)); else if (l[0] === '-') r.note.push(l.slice(2)); else r[{ h: 'who', s: 'versus', d: 'desc' }[l[0]]] = l.slice(3); } }
if (EN) for (const a of apps) if (a.nameEn) a.name = a.nameEn;   // tên có dấu tiếng Việt thì dùng tên không dấu của dự án
if (EN) for (const a of apps) a.desc = REVIEW.get(a.page)?.desc ?? (a.about || a.name);   // app chưa dịch thì dùng câu giới thiệu gốc của dự án
const CAI = JSON.parse(await fs.readFile(new URL('../content/cai.json', import.meta.url), 'utf8'));      // lệnh cài, do scripts/cai.mjs tìm
const TAI = JSON.parse(await fs.readFile(new URL('../content/tai-ve.json', import.meta.url), 'utf8'));   // trang tải chính thức, cho app không để file trên GitHub
const WEB = JSON.parse(await fs.readFile(new URL('../content/trang-chu.json', import.meta.url), 'utf8')), web = a => WEB[a.page] ?? a.home;   // trang chủ đã hỏng hoặc sai, do scripts/trang-chu.mjs kiểm
for (const k of [...REVIEW.keys(), ...Object.keys(CAI), ...Object.keys(TAI)]) if (!apps.some(a => a.page === k)) throw new Error('Không có trang app ' + k);
const SWAP_GROUPS = [
  ['Máy tính hằng ngày', 'teamviewer ccleaner idm winrar airdrop file-explorer task-manager logitech-options mouse-without-borders duet-display bitwarden discord-slack flash-player'],
  ['Văn phòng và học tập', 'notion word excel powerpoint acrobat latex chatgpt grammarly otter-ai quizlet textexpander'],
  ['Ảnh, video và thiết kế', 'photoshop lightroom illustrator figma premiere-capcut after-effects indesign autocad-solidworks arcgis loom pro-tools'],
  ['Lập trình', 'vs-code putty-termius dbeaver postman pip-pyenv nodejs-npm electron tmux ngrok elasticsearch amazon-s3 firebase']
];
const SWAPS = []; for (const l of await text('thay-the.txt')) { if (l[0] === '@') { const [k, name, what] = l.slice(1).split('|').map(x => x.trim()); SWAPS.push({ k, name, what, list: [], extra: [], all: [], group: SWAP_GROUPS.find(g => g[1].split(' ').includes(k))?.[0] ?? (() => { throw new Error('Chưa xếp nhóm cho ' + k); })() }); } else if (l[0] === '!') SWAPS.at(-1).note = l.slice(2); else { const plus = l.startsWith('+ '), t = plus ? l.slice(2) : l, i = t.indexOf(': '), x = SWAPS.at(-1), y = { a: app(t.slice(0, i)), why: t.slice(i + 2) }; x.all.push(y); (plus ? x.extra : x.list).push(y); } }
{ let x, i; for (const l of await enText('thay-the.txt')) { if (l[0] === '@') { const [k, name, what] = l.slice(1).split('|').map(s => s.trim()); x = SWAPS.find(y => y.k === k); if (!x) throw new Error('en/thay-the.txt: ' + k); Object.assign(x, { name, what }); i = 0; } else if (l[0] === '!') x.note = l.slice(2); else { const [n, why] = l.replace(/^\+ /, '').split(/: (.*)/s); if (x.all[i]?.a !== app(n) || l.startsWith('+ ') !== x.extra.includes(x.all[i])) throw new Error(`en/thay-the.txt, ${x.k}: ${n}`); x.all[i++].why = why; } } }
const NEEDS = []; for (const l of await text('nhu-cau.txt')) { if (l[0] === '@') { const [k, name, intro] = l.slice(1).split('|').map(x => x.trim()); NEEDS.push({ k, name, intro, list: [] }); } else NEEDS.at(-1).list.push(...l.split(', ').map(app)); }
// Cài nhiều app một lượt: mỗi app một mã winget, cask, brew. Mã lạ thì dừng, vì người xem sẽ dán nó vào terminal.
const canCai = a => CAI[a.page] && !a.archived && a.kind !== 'lib' && a.kind !== 'os';
const FRONT = ['rustdesk', 'zed', 'anki', 'handy', 'sniffnet'].map(k => apps.find(a => a.page === k)).filter(Boolean);
const LENH = Object.fromEntries(apps.filter(canCai).map(a => { const c = CAI[a.page]; for (const v of [c.winget, c.cask, c.brew]) if (v && !/^[\w.+@-]+$/.test(v)) throw new Error('Mã cài lạ: ' + v); return [a.page, { r: a.repo, ...(c.winget ? { w: c.winget } : {}), ...(c.cask ? { c: c.cask } : {}), ...(c.brew ? { b: c.brew } : {}) }]; }));
const BO = []; for (const l of await text('bo-cai.txt')) { if (l[0] === '@') { const [k, name] = l.slice(1).split('|').map(x => x.trim()); BO.push({ k, name, list: [] }); } else BO.at(-1).list.push(...l.split(',').map(app)); }
for (const l of await enText('bo-cai.txt')) { const [k, name] = l.split('|').map(s => s.trim()); BO.find(b => b.k === k).name = name; }
for (const b of BO) for (const a of b.list) if (!LENH[a.page]?.w || REVIEW.get(a.page)?.warn) throw new Error(`Bộ "${b.name}": ${a.name} chưa có lệnh winget hoặc đang có cảnh báo`);
const NEED_EN = new Map((await text('en/nhu-cau.txt')).map(l => { const [vi, en, name, intro] = l.slice(1).split('|').map(s => s.trim()); return [vi, { en, name, intro }]; }));
for (const n of NEEDS) { const e = NEED_EN.get(n.k); if (!e) throw new Error('en/nhu-cau.txt thiếu ' + n.k); if (EN) Object.assign(n, { name: e.name, intro: e.intro }); }
// ---- Hai ngôn ngữ ----
const EN_PATH = { '/': '/en/', '/app/': '/en/app/', '/cai-nhieu/': '/en/install/', '/co-gi-moi/': '/en/new/', '/tin-tuc/': '/en/news/', '/so-sanh/': '/en/compare/', '/thay-the/': '/en/alternatives/', '/nhu-cau/': '/en/needs/', '/y-tuong/': '/en/ideas/', '/rieng-tu/': '/en/privacy/', '/gioi-thieu/': '/en/about/', '/repo/': '/en/repo/', '/404.html': '/en/' };
const enPath = p => EN_PATH[p] ?? (/^\/app\/[^/]+\/$/.test(p) ? '/en' + p : /^\/thay-the\/[a-z0-9-]+\/$/.test(p) ? p.replace('/thay-the/', '/en/alternatives/') : /^\/nhu-cau\/[a-z0-9-]+\/$/.test(p) ? `/en/needs/${NEED_EN.get(p.split('/')[2])?.en ?? (() => { throw new Error('Không có nhu cầu ' + p); })()}/` : /^\/repo\/.+\/$/.test(p) ? '/en' + p : null);
const EN_JS = ['kho', 'app', 'goi', 'mau', 'tim', 'y-tuong', 'cai-nhieu', 'co-gi-moi', 'tin-tuc', 'ban-doc', 'so-sanh', 'nhan', 'goc', 'repo'];
const DICT = (await enText('giao-dien.txt')).map(l => { const cut = l.includes(' ==> ') ? ' ==> ' : ' => ', i = l.indexOf(cut); if (i < 0) throw new Error('giao-dien.txt: ' + l); const a = l.slice(0, i), b = l.slice(i + cut.length), r = a.match(/^\/(.+)\/([gimsu]*)$/s); return r ? [new RegExp(r[1], r[2] + 'g'), b] : [a, b]; }).sort((a, b) => (b[0].source ?? b[0]).length - (a[0].source ?? a[0]).length);
const USED = new Set(), LEFT = new Map(), VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèẻẽẹềếểễệìỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const enLinks = s => s.replace(/((?:href|content)="|"(?:url|item)":")(https:\/\/kientha\.vercel\.app)?(\/[^"#?]*)([#?][^"]*)?"/g, (m, pre, site = '', p, rest = '') => { if (pre.startsWith('content') && !site) return m; const to = enPath(p); return to ? `${pre}${site}${to}${rest}"` : m; }).replace(/src="\/([a-z-]+)\.js"/g, (m, k) => EN_JS.includes(k) ? `src="/en/${k}.js"` : m).replace(/<script src="\/en\/(kho|co-gi-moi|so-sanh)\.js" defer>/, m => '<script src="/en/desc.js" defer></script>\n' + m);
function english(s, where) {
  const keep = []; s = s.replace(/\r\n/g, '\n'); s = s.replace(/<!--giu-->[\s\S]*?<!--\/giu-->/g, m => `\u0001${keep.push(m) - 1}\u0001`); s = enLinks(s);
  for (const [a, b] of DICT) { const t = typeof a === 'string' ? s.split(a).join(b) : s.replace(a, b); if (t !== s) USED.add(a); s = t; }
  for (const m of s.replaceAll('/đ/g', '').matchAll(/[^<>"\n`{}]*/g)) if (VIET.test(m[0])) LEFT.set(m[0].trim(), where);
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => keep[i]);
}
// Ngày sửa của từng trang, cho sitemap.xml. Google chỉ tin ngày này khi nó đúng, nên ngày chỉ đổi khi phần đọc được của trang đổi: bài viết, mô tả, phiên bản.
// Số sao, biểu đồ, thứ tự xếp theo sao thì không tính. content/ngay-sua.json giữ dấu của nội dung lần trước để so.
const NGAY = generated.slice(0, 10), SUA = JSON.parse(await fs.readFile(new URL('../content/ngay-sua.json', import.meta.url), 'utf8').catch(() => '{}'));
const core = s => [s.match(/<title>[\s\S]*?<meta name="description"[^>]*>/)?.[0], s.match(/<span id="version">[^<]*/)?.[0], ...s.slice(s.indexOf('<h1'), s.indexOf('<footer>')).replace(/<dl[\s\S]*?<\/dl>|<div class="go">[\s\S]*?<\/div>|<h2>[^<]*<\/h2>\s*<p>[^<]*<\/p>\s*<figure class="bd">[\s\S]*?<\/figure>| <span class="new">[^<]*<\/span>/g, '').split('<li').sort()].join('\n');
const dated = (path, s) => { const h = createHash('sha1').update(core(s)).digest('base64url').slice(0, 8); if (SUA[path]?.[0] !== h) SUA[path] = [h, NGAY]; };
// Trang chính là file nguồn nên giữ dấu <!--giu-->, trang khác thì bỏ.
const save = (url, s) => { if (EN) s = english(s.replace(/<!--viet-->[\s\S]*?<!--\/viet-->/g, ''), url.pathname.split('/site/')[1]); dated(url.pathname.split('/site')[1].replace(/index\.html$/, ''), s); return fs.writeFile(url, url.pathname.endsWith('/site/index.html') ? s : s.replace(/<!--\/?(giu|viet)-->/g, '')); };
const saveJs = (name, s) => { s = s.replace(/\r\n/g, '\n'); if (EN) { s = s.replace(/^\s*\/\/.*\n/gm, '').replace(/[ \t]+\/\/ [^\n"`]*$/gm, '').replace(/\/\* (?!END|ICONS)[^*]*\*\//g, ''); if (name === 'tim') s = enSearch(s); s = english(s, name + '.js'); new vm.Script(s, { filename: 'site/en/' + name + '.js' }); } return fs.writeFile(new URL(name + '.js', root), s); };
// Vốn từ của ô tìm: giữ từ khóa tiếng Anh, thay tên ý và cách nói bằng bản trong content/en/tim.txt.
function enSearch(s) {
  const [all, body] = s.match(/const TEXT = `\n([\s\S]*?)`;/), old = body.trim().split('\n'); if (old.length !== TIM.length) throw new Error(`tim.js có ${old.length} ý, en/tim.txt có ${TIM.length}`);
  // Tiếng Anh không có dấu nên luôn so đúng chữ đã gõ, kể cả từ 3 chữ như pdf, vpn. Nhận thêm dạng số nhiều.
  for (const [a, b] of [['marked = typed !== strip(typed);', 'marked = true;'], ['...e.split(",")], v:', '...e.split(",")].flatMap(p => /s$/.test(p) ? [p] : [p, p + "s"]), v:']]) { if (!s.includes(a)) throw new Error('tim.js đã đổi: ' + a); s = s.replace(a, () => b); }
  s = s.replace(/new Set\(\("[^"]*[đ][^"]*"/, () => 'new Set(("how do does did from at by be am are was were your you their our so have has had get got use using make makes when where without into out up not no all something someone one very just also good best better way would could should there here what who why every share sharing much many more lot thing things stuff them they its it\'s i\'m always keep keeps know see show "');
  return s.replace(all, () => 'const TEXT = `\n' + TIM.map((l, i) => l + '|' + old[i].split('|').slice(2).join('|')).join('\n') + '`;');
}
const TIM = await enText('tim.txt');
let here = '/';   // đường dẫn tiếng Việt của trang đang dựng, để nối hai bản với nhau
const pair = path => `<!--giu--><link rel="alternate" hreflang="vi" href="${SITE}${path}">\n<link rel="alternate" hreflang="en" href="${SITE}${enPath(path)}">\n<link rel="alternate" hreflang="x-default" href="${SITE}${enPath(path)}"><!--/giu-->`;
const isNew = a => a.created && Date.now() - Date.parse(a.created) < 180 * 864e5;
const STOP = new Set(EN ? 'the and for with that from your you into of in on to by an is are its written rust using any many very'.split(' ') : 'và cho của bằng trong là có không một các viết rust cùng với từ được như trên máy thay để dùng nhiều ra tới khi'.split(' '));
const words = a => new Set(a.desc.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1 && !STOP.has(w)));

// App làm cùng một việc: chung trang thay thế, hoặc chung dòng trong so-sanh.txt.
const SETS = [...SWAPS.map(x => x.list.map(y => y.a)), ...(await text('so-sanh.txt')).map(l => l.split(', ').map(app))];
const peers = a => { const n = new Map(); for (const s of SETS) if (s.includes(a)) s.forEach((b, i) => { if (b !== a && !b.archived) n.set(b, (n.get(b) ?? 0) + 1 - i / 100); }); return [...n].sort((x, y) => y[1] + (y[0].kind === a.kind) - x[1] - (x[0].kind === a.kind)).map(x => x[0]); };
function similar(a) {
  const mine = words(a), first = peers(a);
  if (first.length) return first.slice(0, 6);   // có app làm cùng việc thì chỉ hiện những app đó, không độn thêm
  return apps.filter(b => b !== a && b.cat === a.cat && !b.archived)
    .map(b => ({ b, s: [...words(b)].filter(w => mine.has(w)).length * 3 + (b.kind === a.kind ? 2 : 0) + Math.log10((b.stars ?? 0) + 1) / 2 }))
    .sort((x, y) => y.s - x.s).slice(0, 6).map(x => x.b);
}

// App đem ra so sánh cùng. Không có app nào làm cùng việc thì trả về rỗng, trang app sẽ ẩn phần so sánh.
const rivals = a => { const l = peers(a); return l.length ? [a, ...l.slice(0, 2)] : []; };
const likeName = a => peers(a).length ? 'App tương tự' : 'App cùng nhóm';

// Cách cài từng máy: có từ hai máy trở lên thì gom thành nút chọn. Trình duyệt tắt JavaScript vẫn thấy đủ các phần, có tiêu đề riêng.
const perOs = (H, l) => { const one = ([k, t, h]) => `<section data-k="${k}"><${H}>Trên ${t}</${H}>${h}</section>`;
  return l.length < 2 ? l.map(([, t, h]) => `<${H}>Trên ${t}</${H}>${h}`).join('') : `<div class="may"><div class="seg" role="group" aria-label="Chọn máy bạn dùng">${l.map(([k, t], i) => `<button type="button" data-may="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
      ${l.map(one).join('\n      ')}</div>`; };
function installOther(a) {
  const out = [];
  if (okFile(a.mac)) { const n = a.mac.name.toLowerCase();
    out.push(['mac', 'macOS', `<p>${/\.dmg$/.test(n) ? `Mở file <code>.dmg</code> rồi kéo ${esc(a.name)} vào thư mục Applications.` : /\.pkg$/.test(n) ? 'Mở file <code>.pkg</code> và làm theo các bước.' : a.kind === 'gui' ? 'Giải nén rồi mở app bên trong.' : 'Giải nén rồi chạy file bên trong bằng Terminal.'}${a.mac.chip === 'Apple Silicon' ? ' Bản này dành cho máy Mac chip Apple (M1 trở lên).' : a.mac.chip === 'Intel' ? ' Bản này dành cho máy Mac chip Intel.' : ''} Nếu macOS chặn app, vào System Settings, mục Privacy &amp; Security để cho phép, khi bạn tin nguồn tải.</p>`]); }
  if (okFile(a.linux)) { const n = a.linux.name.toLowerCase();
    out.push(['linux', 'Linux', `<p>${/\.appimage$/.test(n) ? 'Cho phép file chạy bằng <code>chmod +x tên-file.AppImage</code> rồi mở nó.' : /\.deb$/.test(n) ? 'Trên Ubuntu, Debian: chạy <code>sudo apt install ./tên-file.deb</code> trong thư mục vừa tải.' : 'Giải nén rồi chạy file bên trong bằng terminal.'} File ở đây dành cho máy 64-bit (x86_64).</p>`]); }
  return out;
}

// Lệnh cài một dòng: winget và Homebrew tự tải đúng bản, tự kiểm tra mã băm của file.
function quick(a) {
  const c = CAI[a.page]; if (!c || a.kind === 'lib' || a.kind === 'os') return '';
  const rows = [c.winget && ['Windows', `winget install --id ${c.winget} -e`], c.cask && ['macOS', `brew install --cask ${c.cask}`], c.brew && ['macOS, Linux', `brew install ${c.brew}`]].filter(Boolean);
  return `<h3>Cài bằng một lệnh</h3>
      <ul class="cmds">${rows.map(([os, cmd]) => `<li><span>${os}</span><code>${esc(cmd)}</code><button class="btn" type="button" data-copy="${esc(cmd)}" aria-label="Chép lệnh cho ${os}">Chép</button></li>`).join('')}</ul>
      <p class="note">${c.winget ? 'Trên Windows: bấm phím Windows, gõ <b>terminal</b>, mở lên, dán lệnh rồi bấm Enter. ' : ''}${c.brew || c.cask ? `Lệnh <code>brew</code> cần cài <a href="https://brew.sh" rel="noopener">Homebrew</a> trước. ` : ''}Cách này tự tải đúng bản và kiểm tra file có bị sửa hay không.${LENH[a.page] ? ` <a href="/cai-nhieu/#them=${a.page}">Cài chung với app khác một lượt</a>.` : ''}</p>\n      `;
}

function install(a) { return quick(a) + (quick(a) && files(a).length ? '<h3>Hoặc tải file về cài</h3>\n      ' : '') + manual(a) + check(a); }
// So file vừa tải với mã SHA-256 mà GitHub ghi cho từng file. Mã nằm trong site/ma.json, tính ngay trên máy người xem.
function check(a) {
  if (!files(a).length) return '';
  return `
      <details class="kiem" id="kiem"><summary>Kiểm tra file tải về có đúng bản gốc không</summary>
      <p>Chọn file bạn vừa tải. Trình duyệt tính mã của file rồi so với mã GitHub ghi cho file gốc. File ở nguyên trên máy bạn, không gửi đi đâu.</p>
      <p><label class="btn" for="kiem-file">Chọn file để kiểm tra</label><input id="kiem-file" type="file"></p>
      <div id="kiem-kq" role="status"></div>
      <ul class="cmds" id="kiem-ma"></ul>
      <p class="note">Khớp nghĩa là file đúng bản dự án đã đăng, không bị sửa trên đường tải, chứ không chứng minh app vô hại. Muốn biết thêm thì xem kết quả quét của nhiều phần mềm diệt virus trên VirusTotal.</p></details>`;
}
function manual(a) {
  const H = quick(a) ? 'h4' : 'h3';   // giữ đúng bậc tiêu đề
  const rel = `<a href="${esc(a.url)}/releases" rel="noopener">trang phát hành trên GitHub</a>`, read = `<a href="${esc(a.url)}#readme" rel="noopener">hướng dẫn trên GitHub</a>`;
  if (a.kind === 'lib') return `<p>Đây là thư viện dành cho lập trình viên, không phải app để cài. Xem cách thêm vào dự án ở ${read}.</p>`;
  if (a.kind === 'os') return `<p>Phần này không cài như app thông thường. Xem yêu cầu phần cứng và cách cài ở ${read}.</p>`;
  if (TAI[a.page] && !files(a).length) return `<p>Tải ở <a href="${esc(TAI[a.page][0])}" rel="noopener">trang chính thức của ${esc(a.name)}</a>. Dự án không để file cài trên GitHub.</p>`;
  if (!okDl(a) && !files(a).length && CAI[a.page]) return `<p>Cách khác: xem ${read}.</p>`;
  if (!okDl(a) && files(a).length) return `<p>Trang này chưa có link tải trực tiếp cho Windows, xem thêm ở ${read}.</p>\n      ${perOs(H, installOther(a))}`;
  if (!okDl(a)) return `<p>Trang này chưa có link tải trực tiếp. Xem cách cài ở ${read}${a.url.includes('github.com') ? ` hoặc tìm file ở ${rel}` : ''}.</p>`;
  const n = a.dl.name.toLowerCase(), steps = ['Bấm nút <b>Tải cho Windows</b> ở đầu trang.'];
  if (/\.(zip|tar\.gz)$/.test(n)) {
    steps.push('Bấm chuột phải vào file vừa tải, chọn <b>Extract All</b> (Giải nén tất cả).');
    steps.push(a.kind === 'gui' ? 'Mở thư mục vừa giải nén rồi chạy file <code>.exe</code> bên trong.' : 'Mở terminal trong thư mục vừa giải nén, gõ tên file <code>.exe</code> bên trong kèm <code>--help</code> để xem cách dùng.');
  } else if (/\.msi$|setup|install/.test(n)) {
    steps.push('Mở file vừa tải và làm theo các bước cài đặt.');
    steps.push(a.kind === 'gui' ? `Mở ${esc(a.name)} từ menu Start.` : 'Mở một cửa sổ terminal mới rồi gõ tên lệnh để dùng.');
  } else steps.push(a.kind === 'gui' ? 'Mở file vừa tải để cài hoặc chạy app.' : 'Đặt file vào một thư mục, mở terminal ở đó rồi chạy file kèm <code>--help</code> để xem cách dùng.');
  return `${perOs(H, [['dl', 'Windows', `<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <p class="note">Nếu Windows hiện cảnh báo SmartScreen, chỉ chạy tiếp khi bạn tin nguồn tải. Trang này không tự quét virus, nhưng có link tra trên VirusTotal ở đầu trang.</p>`], ...installOther(a)])}
      <p>Cần bản khác? Xem ${rel}.${a.os?.length ? ` Bản mới nhất có file cho ${a.os.join(', ')}.` : ''}</p>`;
}

// Ảnh hiện ra khi chia sẻ link, do scripts/anh-chia-se.mjs vẽ. Trang chưa có ảnh riêng thì dùng ảnh chung.
const cardKey = path => path.slice(1, -1).replace(/^app\/(?=.)/, '').replaceAll('/', '-'), CARDS = new Set((await fs.readdir(new URL(EN ? 'the/en/' : 'the/', pub)).catch(() => [])).map(f => f.replace('.jpg', '')));
const DRAWN = JSON.parse(await fs.readFile(new URL('../content/the-da-ve.json', import.meta.url), 'utf8').catch(() => '{}'));
const og = path => { const k = cardKey(path), d = DRAWN[(EN ? 'en/' : '') + k]; return CARDS.has(k) && d ? `/the/${EN ? 'en/' : ''}${k}.jpg?v=${d.slice(0, 6)}` : '/og.png?v=6'; };
const head = (title, desc, path) => `${here = path, ''}<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
${path === '/404.html' ? '' : pair(path)}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kiến Tha">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${og(path)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta property="og:locale" content="vi_VN">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico?v=4" sizes="32x32">
<link rel="icon" href="/icon.svg?v=4" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=4">
<link rel="manifest" href="/manifest.webmanifest?v=4">
<link rel="preload" href="/chu/be-400-la.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/chu/be-400-vi.woff2" as="font" type="font/woff2" crossorigin>
<style>@view-transition { navigation: auto; }</style>
<script src="/mau.js"></script>
<link rel="stylesheet" href="/app.css">`;

// Dữ liệu cho Google. Đường dẫn ghi đúng như dòng chỉ đường trên đầu trang, thêm chính trang đang xem.
const ldJson = x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`;
const trail = list => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })) });

// Bảng ý tưởng chưa đủ 10 ý thì chưa dẫn link tới, khỏi đưa người xem vào trang trống. Bot Telegram sẽ nhắn khi đủ, lúc đó đổi thành true.
const Y_TUONG_MO = false;
const LIC = 'https://spdx.org/licenses/';
// Mã SHA-256 của file tải, để dẫn thẳng tới kết quả quét trên VirusTotal. app.js đổi lại khi dự án ra bản mới hơn trang này.
const MA = JSON.parse(await fs.readFile(new URL('ma.json', pub), 'utf8')).ma, sum = (a, x) => { const [name, hex] = MA[a.page]?.[x.k] ?? []; return name === x.d.name && /^[0-9a-f]{64}$/.test(hex) ? hex : ''; };
const SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.500 2.800v5.700c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V5.800z"/><path d="m8.800 12 2.300 2.300 4.300-4.600"/></svg>';
// ---- Phần dùng chung ----
const ICONS = new Set(Object.keys(JSON.parse(await fs.readFile(new URL('../content/bieu-tuong.json', import.meta.url), 'utf8'))));
// Chưa có biểu tượng thì hiện tên lệnh hoặc chữ đầu. Đoạn này được chép sang trang chính.
const TILE = `const HUES = [25, 70, 150, 195, 250, 310], CMD = { ripgrep: "rg", "ripgrep-all": "rga" };
const mark = n => { const w = n.split(/[\\s_-]+/).filter(Boolean), caps = n.match(/[A-Z]/g) ?? []; return CMD[n] ?? (n.length <= 4 ? n : w.length > 1 ? (w[0][0] + w[1][0]).toUpperCase() : caps.length > 1 ? caps[0] + caps[1] : n.slice(0, 2)); };
const icon = (a, cls = "") => {
  if (ICONS.has(a.page)) return \`<img class="ic \${cls}" src="/bieu-tuong/\${a.page}.webp" width="48" height="48"\${cls === "big" ? "" : ' loading="lazy"'} alt="">\`;
  const t = mark(a.name), h = [...a.name].reduce((x, c) => (x * 31 + c.charCodeAt(0)) % 9973, 7);
  return \`<span class="ic l n\${t.length} \${a.kind === "cli" ? "m " : ""}\${cls}" style="--h:\${HUES[h % 6]}" aria-hidden="true">\${esc(t)}</span>\`;
};`;
const icon = new Function('ICONS', 'esc', TILE + '; return icon;')(ICONS, esc);
const MARK = new Function(TILE + '; return { mark, hue: a => HUES[[...a.name].reduce((x, c) => (x * 31 + c.charCodeAt(0)) % 9973, 7) % 6] };')();
const DOWN = code.match(/const DOWN = '(.*?)';/)[1];
const badge = a => isNew(a) ? ' <span class="new">Mới ra</span>' : '';
const mb = n => n >= 1e6 ? `${Math.round(n / 1e6)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`;
const menu = on => `<header class="site"><div class="wrap">
  <a class="brand" href="/"><img src="/icon.svg?v=4" width="32" height="32" alt="">Kiến Tha</a>
  <nav class="menu" aria-label="Menu chính">${[['/#kho', 'Kho app', 'kho'], ['/tin-tuc/', '<span class="w">Tin tức</span><span class="s">Tin</span>', 'tin'], ['/nhu-cau/', '<span class="w">Theo nhu cầu</span><span class="s">Nhu cầu</span>', 'nhu-cau'], ['/thay-the/', '<span class="w">Thay thế phần mềm</span><span class="s">Thay thế</span>', 'thay-the'], ['/cai-nhieu/', '<span class="w">Cài nhiều app</span><span class="s">Cài nhiều</span>', 'cai'], ['/co-gi-moi/', '<span class="w">Có gì mới</span><span class="s">Mới</span>', 'moi'], ['/#xep-hang', '<span class="w">Bảng xếp hạng</span><span class="s">Xếp hạng</span>', 'rank']].map(([h, t, k]) => `<a href="${on === 'home' ? h.replace(/^\/#/, '#') : h}"${on === 'home' && h.startsWith('/#') ? ` id="v-${k}"` : ''}${k === 'cai' ? ' class="may-tinh"' : ''}${k === on ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<i class="vien" aria-hidden="true"></i></nav>
  <!--giu-->${EN ? `<a class="ngon" href="${here === '/404.html' ? '/' : here}" hreflang="vi" lang="vi" aria-label="Xem bản tiếng Việt">VI</a>` : `<a class="ngon" href="${enPath(here)}" hreflang="en" lang="en" aria-label="View in English">EN</a>`}<!--/giu-->
  <button class="mau" type="button" aria-label="Đổi ngày đêm"><svg class="troi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg><svg class="trang" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/></svg></button>
</div></header>`;
// Chân trang: tên web xếp bằng icon app, kiến tha icon về thả vào (kien.js vẽ). Máy tắt JavaScript thì chỉ có phần chữ.
const foot = (extra, home) => `<footer><div class="canh" data-ten="${EN ? 'Kien Tha' : 'Kiến Tha'}"><canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas><a class="noi" href="/app/" tabindex="-1" aria-hidden="true" hidden></a><span class="ten-app" aria-hidden="true" hidden></span></div>
<div class="wrap fcols">
  <div><h2>Kiến tha lâu cũng đầy tổ</h2>
    <p>${extra || 'Danh sách và mô tả do người chọn, có AI hỗ trợ, lấy từ những dự án nhiều sao trên GitHub. Nên xem trang GitHub của từng app trước khi cài.'}</p>${home ? `
    <p id="meta"></p>
    <details><summary>Cách chọn app và lấy số liệu</summary>
      <p>Danh sách bỏ bớt thư viện nhỏ, tài liệu học và dự án đã dừng nên không phải là toàn bộ. Số sao và ngày cập nhật lấy tự động từ GitHub và GitLab.</p>
      <p>Bộ lọc Windows, macOS, Linux dựa vào file trong bản phát hành mới nhất, hoặc theo hiểu biết chung nên có thể sai.<!--viet--> App <b>Có tiếng Việt</b> là app có bản dịch trong mã nguồn, dịch đủ hoặc một phần, soát tháng 12/2026.<!--/viet--> Biểu tượng là của từng dự án, dùng để nhận ra app. App chưa có biểu tượng thì hiện tên lệnh hoặc chữ đầu.</p>
      <p>Nút <b>Tải về</b> chọn theo máy bạn đang dùng (Windows, macOS, Linux), lấy file 64-bit từ trang phát hành mới nhất của chính dự án trên GitHub, do script tự chọn. Trang này không lưu và không tự quét virus các file đó. Trang từng app có link tra file trên VirusTotal.</p>
      <p>Nhãn <b>Mới ra</b> là dự án tạo chưa tới 6 tháng. Loại này còn thay đổi nhiều và chưa được kiểm chứng lâu, nên cân nhắc trước khi cài.</p>
    </details>` : ''}
  </div>
  <div><h2>Khám phá</h2><ul class="hai-cot"><li><a href="/">Kho app</a></li><li><a href="/tin-tuc/">Tin tức</a></li><li><a href="/cai-nhieu/">Cài nhiều app một lượt</a></li><li><a href="/co-gi-moi/">Có gì mới</a></li><li><a href="/so-sanh/">So sánh app</a></li><li><a href="/nhu-cau/">Chọn theo nhu cầu</a></li><li><a href="/thay-the/">Thay thế phần mềm</a></li><li><a href="/#xep-hang">Bảng xếp hạng</a></li><li><a href="/#tat-ca">Tất cả repo</a></li>${Y_TUONG_MO ? '<li><a href="/y-tuong/">Ý tưởng app</a></li>' : ''}<li><a href="/app/">Tất cả ${apps.length} app</a></li></ul></div>
  <div><h2>Về Kiến Tha</h2><ul><li><a href="/gioi-thieu/">Giới thiệu và liên hệ</a></li><li><a href="/rieng-tu/">Quyền riêng tư</a></li></ul><h2>Nguồn khác</h2><ul><li><a href="https://github.com/rust-unofficial/awesome-rust" target="_blank" rel="noopener">awesome-rust</a></li><li><a href="https://lib.rs" target="_blank" rel="noopener">lib.rs</a></li><li><a href="https://crates.io" target="_blank" rel="noopener">crates.io</a></li></ul></div>
</div></footer>
<script src="/kien.js" defer></script><script src="/muot.js" defer></script>`;
const SYS_NAMES = a => files(a).map(x => x.name.replace(/ \(.*/, '')).join(', ') + viet(a);
const viet = a => a.viet && !EN ? `<br>Có tiếng Việt${a.viet === 1 ? ' (một phần)' : ''}` : '';
// App không có cửa sổ thì ghi rõ loại, và nút dẫn tới cách cài thay vì tải thẳng: tải về rồi bấm đúp cũng không mở được.
const TAG = { cli: 'Dòng lệnh', server: 'Phần mềm máy chủ', lib: 'Thư viện cho lập trình viên', os: 'Hệ điều hành, firmware' }, typed = a => a.kind === 'cli' || a.kind === 'server';
const tag = a => TAG[a.kind] ? ` <span class="new">${TAG[a.kind]}</span>` : '';
const tile = (a, why, H = 'h2') => { const p = files(a)[0], pic = SHOTS[a.page];
  return `<li${pic ? ' class="has-pic"' : ''}>${icon(a, 'mid')}<div class="t"><${H}><a href="/app/${a.page}/">${esc(a.name)}</a>${tag(a)}${badge(a)}</${H}><p>${esc(why ?? a.desc)}</p></div>${pic ? `<img class="pic" src="/anh/${a.page}-nho.webp" width="480" height="300" loading="lazy" alt="">` : ''}<div class="go">${typed(a) ? `<a class="get xem" href="/app/${a.page}/#cach-cai" aria-label="Xem cách cài ${esc(a.name)}">Xem cách cài</a>${p ? `<span class="os">${SYS_NAMES(a)}</span>` : ''}` : p ? `<a class="get" data-get="${esc(a.repo)}" href="${esc(p.d.url)}" rel="noopener">${DOWN}<span>${p.k === 'dl' ? 'Tải về' : 'Bản ' + SYS.find(x => x[0] === p.k)[1]}</span></a><span class="size">${mb(p.d.size)}</span><span class="os">${SYS_NAMES(a)}</span>` : `<span class="os">Xem cách cài${viet(a)}</span>`}</div></li>`; };
const entry = b => `<li class="line">${icon(b, 'sm')}<div><a class="t" href="/app/${b.page}/">${esc(b.name)}</a>${badge(b)}<p>${esc(b.desc)}</p></div></li>`;
const group = (h, name, list, H = 'h3') => `<li class="swap"><${H}><a href="${h}">${esc(name)}</a></${H}><div class="with">${list.map(a => `<span>${icon(a, 'xs')}${esc(a.name)}</span>`).join('')}</div></li>`;
const pills = l => `<ul class="see">${l.map(([h, t]) => `<li><a class="pill" href="${h}">${esc(t)}</a></li>`).join('')}</ul>`;
const RATED = new Set(['gui', 'cli', 'server']);
// Dữ liệu cho app.js đặt trong thẻ JSON, không phải mã chạy, để trang cấm được mọi mã nội tuyến.
const script = (app = null, more = {}) => `<script type="application/json" id="cau-hinh">${JSON.stringify({ raw: RAW, app, ...more }).replace(/</g, '\\u003c')}</script>\n<script src="/goi.js" defer></script>\n<script src="/app.js" defer></script>`;

const REASONS = [['kho', 'Khó cài'], ['loi', 'Hay lỗi'], ['nang', 'Nặng máy'], ['sai', 'Không như mô tả'], ['viet', 'Thiếu tiếng Việt']];
function review(a) {
  const r = REVIEW.get(a.page); if (!r) return '';
  return `<h2>Có nên dùng ${esc(a.name)}?</h2>
      <p><b>Hợp với:</b> ${esc(r.who)}</p>
      <h3>Điểm tốt</h3><ul>${r.good.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h3>Cần lưu ý</h3><ul>${r.note.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h3>So với lựa chọn khác</h3><p>${esc(r.versus)}</p>
      <p class="note">Nhận xét tổng hợp từ tài liệu của dự án và thông tin công khai, có AI hỗ trợ, không phải kết quả dùng thử.</p>`;
}
// ---- Trang gốc của dự án, tải và dịch lúc xem (goc.js). Không ghi sẵn vào trang, để Google không tính là nội dung chép lại ----
const readme = (repo, inner, thu = '', shot = '') => `<section class="goc" id="goc" data-repo="${esc(repo)}"${shot ? ` data-anh="${esc(shot)}"` : ''}><div class="goc-dau"><h2>${thu ? 'Giới thiệu đầy đủ' : 'Trang giới thiệu'}</h2><div class="seg" id="goc-ng" role="group" aria-label="Ngôn ngữ của phần giới thiệu" hidden><button type="button" data-ng="vi" aria-pressed="true">Tiếng Việt</button><button type="button" data-ng="goc" aria-pressed="false">Bản gốc</button></div></div>
        <p class="note" id="goc-bao" role="status">Đang lấy trang gốc của dự án…</p>
        <div class="goc-chu${thu}" id="goc-chu">${inner}</div>
        <button class="btn" id="goc-mo" type="button" aria-expanded="false" hidden>Đọc tiếp toàn bộ</button></section>`;
const quote = a => a.about && !(EN && VIET.test(a.about)) ? `<blockquote${VIET.test(a.about) ? '' : ' lang="en"'}>${esc(a.about)}</blockquote>` : '';
const onHub = a => /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(a.url);
// ---- Biểu đồ số sao ----
// Số trước 10/2025 lấy từ GH Archive (scripts/lich-su-sao.mjs), số từ 26/12/2026 do scripts/update.mjs ghi. Khoảng giữa không có số nên nối nét đứt.
const SAO = JSON.parse(await fs.readFile(new URL('../content/sao.json', import.meta.url), 'utf8')), MONTH = 30.44 * 864e5, CUT = Date.UTC(2025, 9, 1);
const pace = a => { const v = SAO[a.page]?.v?.at(-1), from = v == null ? Date.parse(a.created) : CUT, m = (Date.parse(generated) - from) / MONTH; return a.stars == null || !(m >= 1) || (v == null && from < CUT) ? null : Math.max(0, Math.round((a.stars - (v ?? 0)) / m)); };
const about = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return full(Math.round(n / p) * p); };   // số ước tính chỉ giữ hai chữ số đầu
const short = n => n >= 1000 ? (n / 1000).toLocaleString(LOC, { maximumFractionDigits: 1 }) + 'k' : String(n);
function starPoints(a) {
  const x = SAO[a.page] ?? {}, [y, m] = (x.s ?? '0-0').split('-').map(Number), past = x.v ? [[Date.UTC(y, m - 1), 0], ...x.v.map((v, k) => [Date.UTC(y, m + k), v])] : [];
  const own = (x.n ?? []).map(([d, v]) => [Date.parse(d), v]); if (a.stars != null) { while (own.length && Date.parse(generated) - own.at(-1)[0] < 864e5) own.pop(); own.push([Date.parse(generated), a.stars]); }
  if (past.length < 7 && (own.length < 2 || own.at(-1)[0] - own[0][0] < 90 * 864e5)) return null;
  return { past, own };
}
function starChart(a) {
  const p = starPoints(a); if (!p) return '';
  const all = [...p.past, ...p.own], t0 = all[0][0], t1 = all.at(-1)[0], top = Math.max(...all.map(q => q[1])), raw = top / 4, unit = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(k => k * unit).find(s => s >= raw), max = step * Math.ceil(top / step);
  const X = t => Math.round((t - t0) / (t1 - t0) * 10000) / 10, Y = v => Math.round((1 - v / max) * 10000) / 10, path = l => l.map(([t, v], i) => (i ? 'L' : 'M') + X(t) + ' ' + Y(v)).join('');
  const grid = []; for (let v = step; v <= max + 1; v += step) grid.push(v);
  const y0 = new Date(t0).getUTCFullYear() + 1, y1 = new Date(t1).getUTCFullYear(), every = Math.ceil((y1 - y0 + 1) / 6), years = []; for (let y = y1; y >= y0; y -= every) years.unshift(y);
  const last = p.past.at(-1), before = p.past.length > 13 ? last[1] - p.past.at(-13)[1] : null, since = last ? a.stars - last[1] : null;
  const say = `Hiện có ${full(a.stars)} sao.${before > 0 ? ` Trong 12 tháng tới hết 9/2025 tăng khoảng ${about(before)}${since > 0 ? `, từ đó tới nay thêm khoảng ${about(since)}` : ''}.` : ''}`;
  // Bảng số: cuối mỗi năm, thêm mốc hết 9/2025 và hôm nay
  const rows = []; for (const [t, v] of p.past.slice(1)) { const d = new Date(t - 864e5); if (d.getUTCMonth() === 11) rows.push(['Cuối ' + d.getUTCFullYear(), v]); } if (last) rows.push(['Hết 9/2025', last[1]]); rows.push([day(generated.slice(0, 10)), a.stars]);
  const near = X(last?.[0] ?? t0) > 60;
  return `<h2>Số sao theo thời gian</h2>
      <p>${say}</p>
      <figure class="bd"><div class="bd-khung" id="bd" tabindex="0" role="img" aria-label="Biểu đồ số sao của ${esc(a.name)}. ${say} Bảng số ở ngay dưới.">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path class="luoi" d="${[0, ...grid].map(v => `M0 ${Y(v)}H1000`).join('')}"/>${p.past.length ? `<path class="nen" d="${path(p.past)}V1000H0Z"/><path class="duong" d="${path(p.past)}"/><path class="duong dut" d="${path([last, p.own[0]])}"/>` : ''}${p.own.length > 1 ? `<path class="duong" d="${path(p.own)}"/>` : ''}</svg>
        ${grid.map(v => `<span class="bd-y" style="top:${Y(v) / 10}%">${short(v)}</span>`).join('')}
        <span class="bd-cham" style="left:100%;top:${Y(a.stars) / 10}%"></span><b class="bd-cuoi" style="top:${Y(a.stars) / 10}%">${full(a.stars)}</b>
        <span class="bd-ke" hidden></span><span class="bd-cham bd-xem" hidden></span><span class="bd-chu" hidden><b></b><span></span></span>
      </div><div class="bd-x" aria-hidden="true">${years.map(y => [y, X(Date.UTC(y, 0, 1)) / 10]).filter(([, x]) => x > 2 && x < 97).map(([y, x]) => `<span style="left:${x}%">${y}</span>`).join('')}</div>
      ${last ? `<figcaption>Nét đứt: từ 10/2025 tới 12/2026 không có số từng tháng nên chỉ nối hai đầu. Số trước đó là ước tính từ <a href="https://www.gharchive.org/" rel="noopener">GH Archive</a>.</figcaption>` : ''}
      <details><summary>Xem bảng số</summary><table class="bang"><thead><tr><th scope="col">Thời điểm</th><th scope="col">Số sao</th><th scope="col">Tăng thêm</th></tr></thead><tbody>${rows.map(([k, v], i) => `<tr><th scope="row">${k}</th><td>${full(v)}</td><td>${i ? (v >= rows[i - 1][1] ? '+' : '') + full(v - rows[i - 1][1]) : ''}</td></tr>`).join('')}</tbody></table></details></figure>`;
}
const starData = a => { const p = starPoints(a); return p ? [...p.past, ...p.own].map(([t, v]) => [Math.round(t / 864e5), v]) : null; };

// Người xem báo chỗ sai, tin về Telegram của chủ web. Chỉ hiện khi máy chủ đã bật.
function wrongBox(a) {
  const kinds = [(files(a).length || TAI[a.page]) && ['link', 'Link tải hỏng'], quick(a) && ['lenh', 'Lệnh cài không chạy'], ['mota', 'Mô tả sai'], ['ngung', 'App đã ngừng'], ['nghi', 'Nghi trang giả'], ['khac', 'Lỗi khác']].filter(Boolean);
  return `<details class="sai" id="sai" data-trang="${a.page}" hidden><summary>Thấy chỗ nào sai? Báo giúp mình</summary><form>
      <div class="chips" role="group" aria-label="Sai ở chỗ nào">${kinds.map(([k, t]) => `<button class="chip" type="button" data-loai="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
      <label>Ghi thêm, không bắt buộc<input name="ghi" type="text" maxlength="200" autocomplete="off"></label><input class="web" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn dark" type="submit">Gửi</button></form><p class="note" id="sai-bao" role="status"></p></details>`;
}
// Màu nổi nhất của biểu tượng, để pha nền đầu trang. Biểu tượng chữ thì theo màu ô chữ, biểu tượng đen trắng thì để nền trung tính.
const sac = a => { const m = ICONS.has(a.page) ? MAU[a.page] : `oklch(.64 .1 ${MARK.hue(a)})`; return m ? ` class="sac" style="--sac:${m}"` : ''; };
// Ảnh ngang đủ lớn thì chạy hết bề rộng trang. Ảnh cao hoặc nhỏ thì đặt giữa một khung nền, để mép phải trang nào cũng thẳng.
function shot(a) {
  const p = SHOTS[a.page]; if (!p) return '';
  const full = p.w >= 1000 && 1120 * p.h / p.w <= 720, img = `<img src="/anh/${a.page}.webp" width="${p.w}" height="${p.h}"${full ? '' : ` style="max-width:min(100%, ${Math.min(p.w, Math.round(560 * p.w / p.h))}px)"`} alt="Giao diện của ${esc(a.name)}">`;
  return `<figure${full ? '' : ' class="san"'}>${full ? img : `<div>${img}</div>`}<figcaption>Ảnh của dự án ${esc(a.name)}, <a href="${esc(p.src)}" rel="noopener">xem file gốc</a>, giấy phép <a href="${LIC}${esc(p.license)}.html" rel="noopener">${esc(p.license)}</a>. Đã thu nhỏ.</figcaption></figure>`;
}
function links(a) {
  const s = SWAPS.filter(x => x.list.some(y => y.a === a)), n = NEEDS.filter(x => x.list.includes(a));
  if (!s.length && !n.length) return '';
  return `<section class="block"><h2>Xem thêm</h2>${pills([...s.map(x => [`/thay-the/${x.k}/`, `App thay thế ${x.name}`]), ...n.map(x => [`/nhu-cau/${x.k}/`, x.name])])}</section>`;
}

function page(a) {
  const side = REVIEW.has(a.page);   // bài dài thì đưa app tương tự sang cột phải cho đỡ trống
  const cat = CATS.get(a.cat), path = `/app/${a.page}/`, short = a.desc.replace(/\.$/, '');
  const title = `${a.name}: ${short.length > 62 ? short.slice(0, 62).replace(/\s+\S*$/, '') + '…' : short}`;
  // Mô tả hiện trên Google, chỗ đó chứa khoảng 160 chữ cái: còn chỗ thì thêm app hợp với ai, dài quá thì bỏ câu cuối. Chữ khung bản tiếng Anh dài hơn chút nên chừa thêm.
  const who = REVIEW.get(a.page)?.who && 'Hợp với: ' + REVIEW.get(a.page).who, tail = files(a).length ? `Link tải cho ${files(a).map(x => x.name.replace(/ \(.*/, '')).join(', ')}, cách cài và các app tương tự.` : 'Cách cài và các app tương tự.';
  const desc = [who && [a.desc, who, tail], who && !files(a).length && [a.desc, who], [a.desc, tail], [a.desc]].filter(Boolean).map(l => l.join(' ')).find((s, i, l) => s.length <= (EN ? 157 : 165) || i === l.length - 1);
  const ld = { '@context': 'https://schema.org', '@type': a.kind === 'lib' ? 'SoftwareSourceCode' : 'SoftwareApplication', name: a.name, description: a.desc, url: SITE + path, inLanguage: 'vi', image: SITE + og(path), sameAs: a.url,
    ...(a.kind === 'lib' ? { codeRepository: a.url, programmingLanguage: 'Rust' } : { applicationCategory: cat, ...(a.os?.length ? { operatingSystem: a.os.join(', ') } : {}), ...(a.version ? { softwareVersion: a.version } : {}), ...(okDl(a) ? { downloadUrl: a.dl.url } : {}) }) };
  const facts = [['Loại', KIND[a.kind]], ['Giao diện tiếng Việt', EN || a.kind !== 'gui' ? '' : a.viet === 2 ? 'Có' : a.viet ? 'Có, chưa dịch hết' : 'Chưa thấy'], ['Nhóm', cat], ['Sao trên GitHub', a.stars == null ? '' : `<span id="stars">${full(a.stars)}</span>`], ['Cập nhật gần nhất', `<span id="updated">${day(a.updated)}</span>`],
    ['Phiên bản', a.version ? `<span id="version">${esc(a.version)}</span>` : ''], ['Bắt đầu từ', day(a.created)], ['Giấy phép', esc(a.license)], ['Trang chủ', okUrl(web(a)) ? `<a href="${esc(web(a))}" rel="noopener nofollow">${esc(web(a).replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : '']].filter(f => f[1]);
  return `${head(title, desc, path)}
${ldJson(ld)}
${ldJson(trail([['Tất cả app', '/app/'], [cat, '/app/#' + a.cat], [a.name, path]]))}
</head>
<body${sac(a)}>
${menu('kho')}
<div class="wrap page">
  <nav class="crumb" aria-label="Đường dẫn"><a href="/app/">Tất cả app</a> <span aria-hidden="true">›</span> <a href="/app/#${a.cat}">${esc(cat)}</a></nav>
  <div class="app-head">${icon(a, 'big')}<div>
    <h1>${esc(a.name)}</h1>
    <p class="lede">${esc(a.desc)}${tag(a)}${badge(a)}</p>${typed(a) ? `
    <p class="note">${a.kind === 'cli' ? 'App dòng lệnh: mở Terminal rồi gõ lệnh để dùng, không có cửa sổ riêng.' : 'Phần mềm máy chủ: chạy nền và chỉnh bằng lệnh hoặc file cấu hình, hợp với người rành máy.'}</p>` : ''}
    ${REVIEW.get(a.page)?.warn ? `<p class="alert risk"><b>Cảnh báo:</b> ${esc(REVIEW.get(a.page).warn)}</p>` : ''}${a.archived ? '<p class="alert">Dự án này đã ngừng phát triển. Nên chọn app khác ở phần tương tự bên dưới.</p>' : ''}
    <div class="acts">
      ${typed(a) ? '<a class="btn main" href="#cach-cai">Xem cách cài</a>\n      ' : ''}${files(a).length ? `<a class="btn${typed(a) ? '' : ' main'}" id="get" href="${esc(files(a)[0].d.url)}" rel="noopener">${DOWN}<span>Tải cho ${esc(files(a)[0].name)}</span><small>${mb(files(a)[0].d.size)}</small></a>` : TAI[a.page] ? `<a class="btn${typed(a) ? '' : ' main'}" href="${esc(TAI[a.page][0])}" rel="noopener">${esc(TAI[a.page][1])}</a>` : ''}
      <a class="btn" href="${esc(a.url)}" rel="noopener">${a.url.includes('github.com') ? 'GitHub' : 'GitLab'}</a>
      <button class="btn" id="save" type="button" data-repo="${esc(a.repo)}" aria-pressed="false">Lưu app</button>
      <button class="btn" id="chia-se" type="button">Chia sẻ</button>
    </div>
    ${files(a).length > 1 ? `<p class="also" id="also">Bản khác: ${files(a).slice(1).map(x => `<a href="${esc(x.d.url)}" rel="noopener">${esc(x.name)}</a>`).join(', ')}</p>` : ''}${files(a).length ? `
    <p class="tra" id="tra"${sum(a, files(a)[0]) ? '' : ' hidden'}>${SHIELD}<span><a href="https://www.virustotal.com/gui/file/${sum(a, files(a)[0])}" target="_blank" rel="noopener">Tra virus file này</a> trên VirusTotal, nơi hơn 70 phần mềm diệt virus cùng quét.</span></p>` : ''}
  </div></div>
  ${shot(a)}
  <div class="cols">
    <main>
      ${review(a)}
      ${onHub(a) ? readme(a.repo, quote(a), ' thu cho', SHOTS[a.page]?.src?.split('/').pop()) : ''}
      <h2 id="cach-cai">Cách cài ${esc(a.name)}</h2>
      ${install(a)}
      ${starChart(a)}
      ${!onHub(a) && quote(a) ? `<h2>Giới thiệu gốc của dự án</h2>\n      ${quote(a)}` : ''}
    </main>
    <aside><section class="side"><h2>Thông tin</h2><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${wrongBox(a)}</section>${RATED.has(a.kind) ? `<section class="side rate" id="dg" data-trang="${a.page}" hidden><h2>Bạn đã dùng thử chưa?</h2><p class="note" id="dg-so"></p><div class="acts"><button class="btn" type="button" data-tot="1" aria-pressed="false">Dùng tốt</button><button class="btn" type="button" data-tot="0" aria-pressed="false">Không ổn</button></div><div id="dg-vi" hidden><p>Vướng ở đâu? Chọn một hoặc nhiều.</p><div class="chips">${REASONS.map(([k, t]) => `<button class="chip" type="button" data-vi="${k}" aria-pressed="false">${t}</button>`).join('')}</div><button class="btn dark" type="button" data-gui>Gửi</button></div><p class="note" id="dg-bao" role="status"></p></section>` : ''}${side ? `<section class="side"><h2>${likeName(a)}</h2><ul class="plain">${similar(a).slice(0, 5).map(entry).join('')}</ul>${rivals(a).length ? `<p class="so"><a href="/so-sanh/#${rivals(a).map(b => b.page).join(',')}">So sánh ${rivals(a).map(b => esc(b.name)).join(', ')}</a></p>` : ''}</section>` : ''}</aside>
  </div>
  ${links(a)}
  ${side ? '' : `<section class="block"><h2>${likeName(a)}</h2><ul class="like">${similar(a).map(entry).join('')}</ul></section>`}
</div>
${foot(`Số liệu lấy tự động từ GitHub, bản lưu ngày ${day(generated.slice(0, 10))}. Kiến Tha không phải trang chính thức của ${esc(a.name)}. Biểu tượng thuộc về dự án.`)}
${script({ repo: a.repo, page: a.page, generated, sao: starData(a), dl: files(a).map(x => ({ k: x.k, name: x.name, url: x.d.url, size: x.d.size, h: sum(a, x) })) })}${onHub(a) ? '\n<script src="/goc.js" defer></script>' : ''}
</body>
</html>
`;
}

const seen = new Map();
for (const a of apps) { if (!a.page || seen.has(a.page)) throw new Error(`Trùng địa chỉ trang: ${a.name} và ${seen.get(a.page)}`); seen.set(a.page, a.name); }
await fs.rm(dir, { recursive: true, force: true });
for (const a of apps) { const d = new URL(a.page + '/', dir); await fs.mkdir(d, { recursive: true }); await save(new URL('index.html', d), page(a)); }
const groups = [...CATS].map(([k, label]) => [k, label, apps.filter(a => a.cat === k).sort((a, b) => a.name.localeCompare(b.name))]);
await save(new URL('index.html', dir), `${head('Danh sách tất cả app Rust', `${apps.length} ứng dụng và công cụ viết bằng Rust, xếp theo nhóm, có mô tả tiếng Việt.`, '/app/')}
</head>
<body>
${menu('kho')}
<div class="wrap page">
  <div class="head"><h1>Tất cả app</h1><p class="lede">${apps.length} ứng dụng và công cụ viết bằng Rust, xếp theo nhóm.</p></div>
  ${pills(groups.map(([k, label]) => ['#' + k, label]))}
  ${groups.map(([k, label, list]) => `<section class="block" id="${k}"><h2>${esc(label)}</h2><ul class="like">${list.map(entry).join('')}</ul></section>`).join('\n  ')}
</div>
${foot()}
<script src="/goi.js" defer></script>
</body>
</html>
`);
// ---- Trang theo nhu cầu và trang thay thế ----
const simple = (title, desc, path, h1, lede, body, crumb, on = 'kho', more = '', after = '', conf = {}) => `${head(title, desc, path)}${crumb && path !== '/repo/' ? '\n' + ldJson(trail([...[...crumb.matchAll(/<a href="([^"]+)">(?:<span[^>]*>[^<]*<\/span>)?\s*([^<]+)<\/a>/g)].map(m => [m[2], m[1]]), [EN ? english(`>${h1}<`, path).slice(1, -1) : h1, path]])) : ''}
</head>
<body>
${menu(on)}
<div class="wrap page">
  ${crumb ? `<nav class="crumb" aria-label="Đường dẫn">${crumb}</nav>` : ''}
  <div class="head"><h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p></div>
  ${body}
</div>
${after}${foot()}
${script(null, conf)}${more}
</body>
</html>
`;
const put = async (path, html) => { const d = new URL('.' + (EN ? enPath(path) : path), pub); await fs.mkdir(d, { recursive: true }); await save(new URL('index.html', d), html); };
if (!EN) for (const d of ['nhu-cau/', 'thay-the/', 'y-tuong/', 'rieng-tu/', 'gioi-thieu/', 'repo/', 'cai-nhieu/', 'co-gi-moi/', 'tin-tuc/', 'so-sanh/']) await fs.rm(new URL(d, root), { recursive: true, force: true });
const needCard = (n, H) => group(`/nhu-cau/${n.k}/`, n.name, n.list.slice(0, 4), H), swapCard = x => group(`/thay-the/${x.k}/`, x.name, x.list.map(y => y.a));
const around = (list, x, n) => { const i = list.indexOf(x); return [...list.slice(i + 1), ...list.slice(0, i)].slice(0, n); };
for (const n of NEEDS) await put(`/nhu-cau/${n.k}/`, simple(`${n.name}: ${n.list.length} app nên thử`, [4, 3, 2].map(k => `${n.intro} Gồm ${n.list.slice(0, k).map(a => a.name).join(', ')}.`).find((s, i) => s.length <= 165 || i === 2), `/nhu-cau/${n.k}/`, n.name, n.intro,
  `<section><ul class="tiles">${n.list.map(a => tile(a)).join('')}</ul></section>
  <section class="block"><h2>Nhu cầu khác</h2><ul class="swaps">${around(NEEDS, n, 6).map(x => needCard(x)).join('')}</ul><p><a href="/nhu-cau/">Xem cả ${NEEDS.length} nhu cầu</a></p></section>`, '<a href="/nhu-cau/"><span aria-hidden="true">‹</span> Chọn theo nhu cầu</a>', 'nhu-cau'));
await put('/nhu-cau/', simple('Chọn app theo nhu cầu', 'Dọn máy, chỉnh ảnh, gửi file, học tập, ghi chú và nhiều việc khác: chọn việc cần làm để xem app phù hợp.', '/nhu-cau/', 'Bạn cần làm gì?', 'Chọn việc cần làm để xem các app phù hợp.',
  `<section><ul class="swaps">${NEEDS.map(n => needCard(n, 'h2')).join('')}</ul></section>`, '', 'nhu-cau'));
for (const x of SWAPS) { const names = x.list.map(y => y.a.name), more = around(SWAPS.filter(y => y.group === x.group), x, 6);
  // Mô tả cho Google: còn chỗ thì thêm lý do chọn app đầu tiên
  const what = `${names.length > 1 ? `${names.length} app` : names[0]} viết bằng Rust có thể thay ${x.name} để ${x.what}${names.length > 1 ? ': ' + names.join(', ') : ''}.`, why = `${names.length > 1 ? names[0] + ': ' : ''}${x.list[0].why}`;
  await put(`/thay-the/${x.k}/`, simple(`App thay thế ${x.name}: ${names.slice(0, 2).join(', ')}`, what.length + why.length < 165 ? `${what} ${why}` : what, `/thay-the/${x.k}/`, `Thay thế ${x.name}`,
    `${names.length > 1 ? 'Các app' : 'App'} viết bằng Rust bạn có thể thử khi cần ${x.what} mà không dùng ${x.name}.`,
    `<section><ul class="tiles">${x.list.map(y => tile(y.a, y.why)).join('')}</ul>${x.note ? `<p class="tip"><b>Lưu ý:</b> ${esc(x.note)}</p>` : ''}${x.list.length > 1 ? `<p class="so"><a class="btn" href="/so-sanh/#${x.list.slice(0, 3).map(y => y.a.page).join(',')}">So sánh ${x.list.length > 3 ? '3 app đầu' : x.list.length + ' app này'}</a></p>` : ''}</section>${x.extra.length ? `
  <section class="block"><h2>Công cụ bổ trợ</h2><p class="note">Không thay được ${esc(x.name)}, nhưng làm tốt một việc đi kèm.</p><ul class="tiles">${x.extra.map(y => tile(y.a, y.why, 'h3')).join('')}</ul></section>` : ''}
  <section class="block"><h2>Thay thế phần mềm khác</h2><ul class="swaps">${more.map(swapCard).join('')}</ul><p><a href="/thay-the/">Xem cả ${SWAPS.length} phần mềm</a></p></section>
  <p class="note block">Tên các phần mềm thuộc về chủ sở hữu của chúng. Kiến Tha không liên kết với các công ty này.</p>`, '<a href="/thay-the/"><span aria-hidden="true">‹</span> Thay thế phần mềm</a>', 'thay-the')); }
await put('/thay-the/', simple('Thay thế phần mềm quen thuộc bằng app Rust', `Tìm app thay cho ${SWAPS.slice(0, 5).map(x => x.name).join(', ')} và ${SWAPS.length - 5} phần mềm khác.`, '/thay-the/', 'Thay thế phần mềm quen thuộc', 'Chọn phần mềm bạn đang dùng để xem app Rust có thể thay thế.',
  SWAP_GROUPS.map(([g], i) => `<section${i ? ' class="block"' : ''}><h2>${g}</h2><ul class="swaps">${SWAPS.filter(x => x.group === g).map(swapCard).join('')}</ul></section>`).join('\n  '), '', 'thay-the'));
// ---- Cài nhiều app một lượt ----
const TICK = '<span class="box"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m2.5 6 2.5 2.5 4.5-5"/></svg></span>';
const pick = (a, thay) => `<li${thay}><label class="pick"><input type="checkbox" value="${a.page}">${TICK}${icon(a, 'sm')}<span class="pt"><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></span></label><a href="/app/${a.page}/" aria-label="Xem trang ${esc(a.name)}">${REVIEW.get(a.page)?.warn ? 'Có lưu ý' : 'Xem'}</a></li>`;
const canList = apps.filter(a => LENH[a.page]).sort((a, b) => b.pick - a.pick || (b.stars ?? 0) - (a.stars ?? 0)), winCount = canList.filter(a => LENH[a.page].w).length;
// Mỗi nhóm hiện sẵn 9 app cài được trên Windows, đúng như cai-nhieu.js sẽ vẽ, để máy yếu không phải dựng cả danh sách rồi mới ẩn bớt.
// Mac (m), Linux (l) cài được app khác với Windows (w): data-o ghi thứ gì hiện sẵn trên hai máy đó, app.css đọc dấu này để đúng ngay từ lần vẽ đầu.
const MAY = { w: c => c.w, m: c => c.c || c.b, l: c => c.b }, cua = (l, k) => l.filter(a => MAY[k](LENH[a.page] ?? {}));
const sanTren = (l, du) => { const k = Object.keys(MAY).filter(k => du(cua(l, k))).join(''), o = k.replace('w', ''); return (k === o ? ' hidden' : '') + (o && ` data-o="${o}"`); };
const steps = (os, l) => `<ol data-huong-dan="${os}"${os === 'win' ? '' : ' hidden'}>${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
await put('/cai-nhieu/', simple('Cài nhiều app một lượt trên Windows, macOS', `Chọn trong ${winCount} app Windows, chép một lệnh winget rồi dán vào Terminal, máy tự tải và cài hết. Có bộ chọn sẵn cho máy mới, văn phòng, học tập, lập trình.`, '/cai-nhieu/', 'Cài nhiều app một lượt', 'Tích vào app bạn muốn, chép một lệnh rồi dán vào Terminal. Máy tự tải và cài lần lượt từng app.',
  `<section><h2>Chọn nhanh một bộ</h2><div class="needs bo">${BO.map(b => `<button class="need" type="button"${sanTren(b.list, l => l.length > 1)} data-bo="${b.list.map(a => a.page).join(' ')}" aria-pressed="false" title="${esc(b.list.map(a => a.name).join(', '))}">${esc(b.name)}<span class="icons">${b.list.slice(0, 5).map(a => icon(a, 'xs').replace(' loading="lazy"', '')).join('')}</span></button>`).join('')}</div></section>
  <section class="tu-chon"><h2>Hoặc tự chọn</h2><div class="tools"><div class="seg" id="may" role="group" aria-label="Máy bạn sẽ cài">${[['win', 'Windows'], ['mac', 'macOS'], ['linux', 'Linux']].map(([k, t]) => `<button type="button" data-may="${k}" aria-pressed="${k === 'win'}">${t}</button>`).join('')}</div>
    <label class="search" for="tim"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="tim" type="search" placeholder="Lọc theo tên hoặc việc cần làm" autocomplete="off" aria-label="Lọc danh sách app"></label>
    <button class="linkbtn" id="da-luu" type="button" hidden></button></div>
  ${[...CATS].map(([k, label]) => [k, label, canList.filter(a => a.cat === k)]).filter(x => x[2].length).map(([k, label, l]) => { const con = ['w', 'm', 'l'].map(k => cua(l, k).length - 9).find(n => n > 0); return `<section class="nhom" id="n-${k}"${sanTren(l, x => x.length)}><h3>${esc(label)}</h3><ul class="picks">${l.map(a => pick(a, sanTren(l, x => x.slice(0, 9).includes(a)))).join('')}</ul><button class="linkbtn more" type="button"${sanTren(l, x => x.length > 9)}>Xem thêm ${con ?? 0} app</button></section>`; }).join('\n  ')}
  <div class="empty" id="trong" hidden><p>Không có app nào khớp. Thử từ khác, hoặc đổi sang máy khác ở trên.</p></div></section>
  <section class="block cols"><main><h2>Dán lệnh vào đâu?</h2>
    ${steps('win', ['Bấm phím <b>Windows</b> trên bàn phím, gõ <b>terminal</b> rồi bấm Enter. Máy Windows 10 không có thì gõ <b>powershell</b>.', 'Bấm <b>Ctrl+V</b> để dán lệnh, rồi bấm <b>Enter</b>.', 'Chờ từng app tải và cài. Windows có thể hỏi quyền vài lần, bấm <b>Yes</b> khi đúng tên app bạn đã chọn.'])}
    ${steps('mac', ['Cài <a href="https://brew.sh" rel="noopener">Homebrew</a> trước nếu máy chưa có.', 'Mở app <b>Terminal</b>, bấm <b>Cmd+V</b> để dán lệnh, rồi bấm <b>Enter</b>.', 'Chờ từng app tải và cài.'])}
    ${steps('linux', ['Cài <a href="https://brew.sh" rel="noopener">Homebrew</a> trước nếu máy chưa có.', 'Mở terminal, dán lệnh rồi bấm <b>Enter</b>.', 'Chờ từng app tải và cài.'])}
    <h3>Lệnh này có an toàn không?</h3><p>Lệnh chỉ gọi <code>winget</code> (công cụ cài app của Microsoft, có sẵn trong Windows 10 và 11) hoặc <code>brew</code> kèm tên app, bạn đọc được hết trên thanh dưới cùng trước khi chép. Hai công cụ này tải file từ chính dự án và kiểm tra file có bị sửa hay không. Kiến Tha không giữ file nào.</p>
    <p>Đừng dán vào Terminal lệnh từ trang lạ, hoặc lệnh bạn không đọc được. Đó là một kiểu lừa đảo hay gặp.</p></main></section>`, '', 'cai', '\n<script src="/cai-nhieu.js" defer></script>',
  `<div class="gio" id="gio" role="region" aria-label="App đã chọn" hidden><div class="wrap">
  <div class="gio-tren"><b id="gio-so" aria-live="polite"></b><span class="icons" id="gio-anh" aria-hidden="true"></span><button class="linkbtn" id="gio-bo" type="button">Bỏ chọn hết</button><span class="gio-nut"><button class="btn" id="gio-link" type="button">Chép link bộ này</button><button class="btn main" id="gio-lenh" type="button">Chép lệnh cài</button></span></div>
  <code id="gio-ma" tabindex="0" aria-label="Lệnh cài"></code>
  <p class="note" id="gio-bao" role="status"></p>
</div></div>
`, { cai: LENH }));
// ---- So sánh app ----
const DUEL = ['vs-code', 'photoshop', 'chatgpt', 'notion', 'tmux', 'airdrop', 'ccleaner', 'illustrator'].map(k => SWAPS.find(x => x.k === k)).filter(x => x?.list.length > 1);
await fs.writeFile(new URL('bai.json', root), '{' + apps.map(a => { const r = REVIEW.get(a.page) ?? {}; return `\n${JSON.stringify(a.page)}:${JSON.stringify({ h: r.who, g: r.good, n: r.note, t: pace(a), s: peers(a).slice(0, 4).map(b => b.page) })}`; }).join(',') + '\n}\n');
await put('/so-sanh/', simple('So sánh app: đặt 2, 3 app cạnh nhau', 'So sánh app viết bằng Rust: điểm tốt, điểm cần lưu ý, dung lượng, hệ máy, giấy phép, số sao và lần cập nhật gần nhất.', '/so-sanh/', 'So sánh app', 'Chọn 2 hoặc 3 app để xem khác nhau ở đâu, trước khi quyết định cài.',
  `<section class="ss-chon"><label class="search" for="ss-tim"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="ss-tim" type="search" placeholder="Gõ tên app, ví dụ Zed" autocomplete="off" aria-label="Tìm app để so sánh"></label><div class="see" id="ss-ra" aria-live="polite"></div></section>
  <section id="ss-mau"><h2>Hay được đem ra so sánh</h2><div class="needs bo">${DUEL.map(x => `<a class="need" href="#${x.list.slice(0, 3).map(y => y.a.page).join(',')}"><span>${x.list.slice(0, 3).map(y => esc(y.a.name)).join(', ')}<small>Thay ${esc(x.name)}</small></span><span class="icons">${x.list.slice(0, 3).map(y => icon(y.a, 'xs').replace(' loading="lazy"', '')).join('')}</span></a>`).join('')}</div></section>
  <section id="ss-bang"></section>
  <div class="cho cho-tai"><div class="empty">Đang tải bảng so sánh…</div></div>`, '', 'kho', '\n<script src="/so-sanh.js" defer></script>'));
// ---- Có gì mới ----
// Danh sách dựng sẵn bằng đúng đoạn mã của co-gi-moi.js. JavaScript tải xong thì vẽ lại bằng số liệu mới nhất và theo giờ máy người xem.
const dung = (await fs.readFile(new URL('co-gi-moi.js', pub), 'utf8')).replace(/\r\n/g, '\n').match(/\/\*DUNG\*\/([\s\S]*?)\/\*END-DUNG\*\//)[1].replace(/^\s*\/\/.*\n/gm, ''), live = apps.filter(a => !a.archived);
const moi = new Function('icon', 'esc', (EN ? english(dung, 'co-gi-moi.js') : dung) + '; return lam;')(icon, esc)(Date.parse(generated), { timeZone: EN ? 'UTC' : 'Asia/Ho_Chi_Minh' });
await put('/co-gi-moi/', simple('Có gì mới: app Rust vừa ra bản mới', 'App viết bằng Rust vừa ra bản mới hôm nay, hôm qua và trong tháng, app mới vào kho, dự án vừa ra đời.', '/co-gi-moi/', 'Có gì mới', 'App vừa ra bản mới, app mới vào kho, và những app bạn đã lưu.',
  `<section id="cua-toi" class="cua-toi">${moi.tip}</section>
  <div class="tools"><div class="seg" id="loc" role="group" aria-label="Loại app">${[['gui', 'Có giao diện'], ['cli', 'Dòng lệnh'], ['all', 'Tất cả']].map(([k, t]) => `<button type="button" data-loc="${k}" aria-pressed="${k === 'gui'}">${t}</button>`).join('')}</div></div>
  <div class="cols"><main id="ban-moi">${moi.byDay(moi.newest(live).filter(a => a.kind === 'gui'), 40)}</main><aside id="ben">${moi.side(live)}</aside></div>
  <p class="note block" id="luc">${moi.stamp(generated)}</p>`, '', 'moi', '\n<script src="/co-gi-moi.js" defer></script>'));
// ---- Tin tức ----
// Tin chỉ có lúc xem (tin-tuc.js hỏi máy chủ), nên trang dựng sẵn khung chờ đúng cỡ, danh sách nguồn và năm repo đang nóng.
const inject = s => s.replace(/\/\*ICONS\*\/[\s\S]*?\/\*END\*\//, () => `/*ICONS*/const ICONS = new Set("${[...ICONS].join(' ')}".split(" "));/*END*/`).replace(/\/\*TILE\*\/[\s\S]*?\/\*END-TILE\*\//, () => `/*TILE*/\n${TILE}\n/*END-TILE*/`)
  .replace(/\/\*NGUON\*\/[\s\S]*?\/\*END-NGUON\*\//, () => `/*NGUON*/const NGUON = ${JSON.stringify(Object.fromEntries(NGUON.map(x => [x.id, [x.ten, x.chu, x.mau]])))};/*END-NGUON*/`);
const nongMa = (await fs.readFile(new URL('tin-tuc.js', pub), 'utf8')).replace(/\r\n/g, '\n').match(/\/\*NONG\*\/([\s\S]*?)\/\*END-NONG\*\//)[1].replace(/^\s*\/\/.*\n/gm, '');
const nong = new Function('esc', 'full', (EN ? english(nongMa, 'tin-tuc.js') : nongMa) + '; return nong;')(esc, full), BXH = JSON.parse(await fs.readFile(new URL('ranking.json', pub), 'utf8')).all.day ?? [];
const moTa = EN ? {} : Object.fromEntries((await docDich()).docs.find(d => d.page === '_mota').pairs), moTaVi = EN ? {} : { ...Object.fromEntries(BXH.filter(r => moTa[r.desc]).map(r => [r.repo.toLowerCase(), moTa[r.desc]])), ...JSON.parse(await fs.readFile(new URL('vi.json', pub), 'utf8')) };
const choTin = (n, cls) => Array.from({ length: n }, () => `<li class="${cls} tin-cho" aria-hidden="true"><i></i><div><i></i><i></i></div></li>`).join(''), nhip = NGUON.map(x => x.moi);
const trangTin = simple('Tin tức AI, lập trình, app và bảo mật', 'Mỗi ngày chọn ra tin công nghệ đáng đọc nhất thế giới về AI, lập trình, app và bảo mật, kể lại bằng tiếng Việt: chuyện gì xảy ra, bối cảnh, người ta bàn gì.', '/tin-tuc/', 'Tin tức', 'Mỗi ngày chọn ra tin công nghệ đáng đọc nhất thế giới, kể lại bằng tiếng Việt.',
  `<main id="tin-trang"><div class="tin-dau"><div class="chon"><div class="seg loc" id="tin-loc" role="group" aria-label="Lọc tin theo nhóm">${[['', 'Tất cả'], ...Object.entries(NHOM)].map(([k, t]) => `<button type="button" data-l="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div><select id="tin-ngay" aria-label="Xem lại tin đáng đọc của ngày khác" hidden></select></div><p class="tin-song" id="tin-song" data-song="cho"><i></i><span>Đang kết nối…</span></p></div>
  <noscript><div class="empty"><p>Phần tin tức cần bật JavaScript để tải tin mới.</p></div></noscript>
  <section id="tin-hay" aria-labelledby="tin-hay-h"><h2 class="an" id="tin-hay-h">Đáng đọc hôm nay</h2>
  <div id="tin-chon" class="cho"><div class="ban tin-doi" aria-hidden="true"><div class="muc-luc">${'<i><b></b><span></span></i>'.repeat(9)}</div><div class="mat-ban"></div></div></div></section>
  <section id="tin-vua" aria-labelledby="tin-vua-h"><div class="vua-dau"><h2 id="tin-vua-h">Vừa ra</h2><div class="tin-co" id="tin-co" role="status"></div></div>
  <div id="tin-ds" class="cho khung" aria-busy="true"><div class="dong" aria-hidden="true"></div><div class="bang-gio" aria-hidden="true"><ol class="tin-gio">${'<li class="tin-cho"><i></i><i></i><i></i></li>'.repeat(12)}</ol></div></div></section>
  <section class="nong" aria-labelledby="tin-nong-h"><div class="nong-dau"><h2 id="tin-nong-h">Đang nóng trên GitHub</h2><p>Số sao mỗi dự án có thêm trong ngày</p></div><ol id="tin-nong"><canvas class="kien-thap" aria-hidden="true"></canvas><!--giu-->${nong(BXH, moTaVi, Object.fromEntries(apps.map(a => [a.repo?.toLowerCase(), a.page])))}<!--/giu--></ol></section>
  <section class="nguon-tin"><h2>Nguồn đang nghe</h2><div><p>${NGUON.map(x => `<span data-nguon="${x.id}">${esc(x.ten)}</span>`).join(', ')} và bản mới của các app trong kho.</p><p class="note">Khi có người xem, mỗi nguồn được đọc lại sau ${Math.min(...nhip)} đến ${Math.max(...nhip)} phút. Bản mới của app trong kho cập nhật khoảng mỗi giờ.</p><p class="note">Điểm, phần kể lại và tranh do AI viết, chọn từ bài gốc nên có thể sai, hãy mở bài gốc trước khi tin hoặc trích lại. Bài viết thuộc về nơi đăng.</p></div></section></main>`, '', 'tin', '\n<script src="/tranh.js" defer></script>\n<script src="/ban-doc.js" defer></script>\n<script src="/tin-tuc.js" defer></script>');
await put('/tin-tuc/', trangTin.replace('<link rel="stylesheet" href="/app.css">', m => m + '\n<link rel="stylesheet" href="/tin-tuc.css">').replace('</p></div>', m => '</p><p class="lede" id="tin-phu">Đang tải…</p></div>').replace('<div class="wrap page">', '<div class="wrap page trang-tin">'));
// ---- Bảng ý tưởng, quyền riêng tư, danh sách tên trang cho máy chủ ----
const START = ['rustlings', 'tauri', 'egui'].map(k => apps.find(a => a.page === k)).filter(Boolean);
await put('/y-tuong/', simple('Ý tưởng app đang chờ người làm', 'Những app người dùng cần mà chưa có, kèm số người cũng cần. Dành cho ai đang tìm ý tưởng để làm sản phẩm.', '/y-tuong/', 'Ý tưởng app đang chờ người làm', 'Những thứ người dùng tìm mà chưa có app nào làm được. Bạn cũng cần thì bấm vào, càng nhiều người cần càng đáng làm.',
  `<section id="bang" aria-live="polite"><div class="empty"><p>Đang tải bảng ý tưởng…</p></div></section>
  <section class="block"><h2>Muốn làm mà chưa biết bắt đầu từ đâu?</h2><p>Chọn một ý, đọc kỹ phần “còn thiếu”, rồi làm bản nhỏ nhất giải quyết đúng chỗ đó. Ba thứ dưới đây đủ để bắt đầu với Rust.</p><ul class="like">${START.map(entry).join('')}</ul></section>
  <p class="note block">Số người cần là số thật, mỗi trình duyệt tính một lượt. Ý có nhãn “Chủ web đề cử” do chủ web chọn đưa lên đầu, không phải vì nhiều người bấm.</p>`, '', '', '\n<script src="/y-tuong.js" defer></script>'));
await put('/rieng-tu/', simple('Quyền riêng tư', 'Web không cần tài khoản, không quảng cáo, không gắn công cụ theo dõi của bên khác. Trang này ghi rõ Kiến Tha giữ những gì và gửi gì đi đâu.', '/rieng-tu/', 'Quyền riêng tư', 'Trang này không có tài khoản, không gắn quảng cáo hay công cụ theo dõi của bên khác.',
  `<div class="cols"><main>
  <h2>Khi bạn tìm kiếm</h2><p>Gõ vào ô tìm thì mọi thứ xử lý ngay trên máy bạn. Khi bấm “Tìm kỹ hơn” hoặc Enter với cả một câu, câu đó có thể được gửi tới Google Gemini để hiểu ý. Google có thể đọc và dùng nội dung này để cải thiện dịch vụ, nên đừng ghi chuyện riêng tư. Khách ở châu Âu và Anh thì không gửi. Máy chủ của trang giữ các ý Gemini tách ra trong 30 ngày để khỏi hỏi lại, và đếm xem nhu cầu nào chưa app nào làm được, chỉ ghi tên ý như “nhắc uống thuốc”, không kèm câu bạn gõ hay thông tin về bạn. Ở mục “Tất cả repo”, từ khóa bạn tìm trực tiếp được gửi tới GitHub.</p>
  <h2>Khi bạn gửi ý tưởng, báo sai, bấm “Tôi cũng cần” hoặc đánh giá</h2><p>Máy chủ lưu nội dung bạn gửi và một mã đã băm từ trình duyệt của bạn, để mỗi máy chỉ tính một lượt. Địa chỉ mạng được băm và chỉ dùng để chặn gửi hàng loạt, giữ tối đa 7 ngày. Ý tưởng được kiểm duyệt bằng máy rồi tới người thật trước khi hiện lên.</p>
  <h2>Khi bạn nhắn cho người làm web</h2><p>Tin nhắn và cách liên hệ bạn ghi được chuyển tới Telegram của người làm web. Máy chủ giữ thêm một bản, xóa khi tin được đánh dấu đã đọc hoặc sau 90 ngày. Địa chỉ mạng được băm và chỉ dùng để chặn gửi hàng loạt.</p>
  <h2>Khi bạn đọc phần giới thiệu của dự án</h2><p>Phần này lấy từ trang GitHub của dự án và do Google Gemini dịch, không kèm thông tin nào về bạn. Ảnh trong đó tải thẳng từ GitHub, nên GitHub thấy địa chỉ mạng của bạn như khi bạn mở GitHub. Trang chi tiết repo cũng hỏi GitHub số liệu mới nhất. Địa chỉ mạng được băm và chỉ dùng để chặn gọi hàng loạt.</p>
  <h2>Khi bạn đọc tin tức</h2><p>Máy chủ của Kiến Tha đọc các nguồn tin rồi gửi kết quả cho bạn, nên những nơi đó không biết bạn đang xem. Chỉ khi bấm vào một tin, bạn mới sang trang của nơi đăng. Google Gemini xếp nhóm, chấm điểm, dịch tiêu đề và tóm tắt các tin này. Gemini chỉ nhận nội dung tin, không nhận thông tin nào về bạn.</p>
  <h2>Khi bạn xem web</h2><p>Trang tự đếm số lượt xem để biết app nào được quan tâm. Lúc bạn rời web, trình duyệt gửi về: những trang vừa mở, hôm nay bạn vào lần đầu hay chưa, từng ghé trước đây chưa, và đến từ đâu (chỉ ghi loại như Google, Facebook, vào thẳng). Máy chủ chỉ cộng vào các con số chung, không lưu mã máy hay địa chỉ mạng, nên không biết ai đã xem gì.</p>
  <h2>Trên máy bạn</h2><p>Danh sách app đã lưu và phiên bản bạn đã thấy, bộ app đang chọn cài, ngày bạn vào gần nhất, chế độ ngày đêm bạn chọn, mã trình duyệt và các ý bạn đã bấm nằm trong trình duyệt này. Xóa dữ liệu trang web là mất.</p>
  </main></div>`, '', ''));
// ---- Chi tiết một repo ngoài kho. Một trang dùng chung cho mọi repo nên không cho Google lập chỉ mục ----
await put('/repo/', simple('Chi tiết repo', 'Đọc phần giới thiệu của một repo GitHub bằng tiếng Việt, ngay trong web.', '/repo/', 'Đang mở…', '', '', '<a href="/#xep-hang">Bảng xếp hạng</a> <span aria-hidden="true">›</span> <a href="/#tat-ca">Tất cả repo</a>', 'xep', '\n<script src="/repo.js" defer></script>\n<script src="/goc.js" defer></script>')
  .replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"')
  .replace(/<div class="head">[\s\S]*?<\/div>\n/, () => `<div class="app-head"><img class="ic big" id="hinh" width="88" height="88" alt=""><div><h1 id="ten">Đang mở…</h1><p class="note" id="duong"></p><p class="lede" id="mo-ta"></p>
    <p class="alert" id="ngung" hidden>Dự án này đã ngừng phát triển.</p><p class="alert" id="canh-bao">Repo này lấy tự động từ GitHub, chưa ai trong Kiến Tha kiểm tra. Nội dung bên dưới là lời của tác giả, nên xem kỹ trước khi tải hay chạy lệnh.</p>
    <div class="acts" id="nut"><a class="btn" id="hub" href="https://github.com" target="_blank" rel="noopener">GitHub</a><a class="btn" id="tai" href="https://github.com" target="_blank" rel="noopener">Các bản phát hành</a><a class="btn" id="nha" href="https://github.com" target="_blank" rel="noopener nofollow" hidden>Trang chủ</a><button class="btn" type="button" id="chia-se">Chia sẻ</button></div></div></div>
  <div class="cols"><main>${readme('', '').replace('class="goc-chu"', 'class="goc-chu cho"')}</main><aside><section class="side" id="ben-so" hidden><h2>Thông tin</h2><dl id="so-lieu"></dl></section></aside></div>\n`));
// ---- Giới thiệu: ai làm, chọn app thế nào, liên hệ ra sao. Lý do làm web là lời của chủ web, đừng thêm bớt khi chưa hỏi ----
await put('/gioi-thieu/', simple('Giới thiệu và liên hệ', 'Ai làm Kiến Tha, app được chọn thế nào, số liệu lấy từ đâu và cách nhắn cho người làm web.', '/gioi-thieu/', 'Giới thiệu Kiến Tha', `${apps.length} app mã nguồn mở viết bằng Rust, kèm hướng dẫn tiếng Việt, do Uy Pham làm.`,
  `<div class="cols"><main>
  <h2>Vì sao có trang này</h2><p>Mình là Uy Pham. Ban đầu mình tìm app viết bằng Rust để tự dùng, thấy danh sách gom được có ích nên chia sẻ.</p><p>Nhiều app hay chỉ có tài liệu tiếng Anh. Trang này gom chúng về một chỗ, kèm hướng dẫn tiếng Việt, để người Việt dễ tìm hơn. Đây là dự án cá nhân, không thuộc Rust Foundation hay dự án nào trong danh sách.</p>
  <h2>App được chọn thế nào</h2><p>App lấy từ những dự án nhiều sao trên GitHub, bỏ bớt thư viện nhỏ, tài liệu học và dự án đã dừng, nên đây không phải là toàn bộ. Dự án có dấu hiệu bơm sao bị ẩn khỏi bảng xếp hạng.</p><p>Trên trang chủ, app nên thử đứng trước, rồi tới số sao. Dự án chưa tới 6 tháng có nhãn <b>Mới ra</b> và xếp sau. Không có chỗ trả tiền để lên đầu.</p>
  <h2>Số liệu và bài viết từ đâu ra</h2><p>Số sao, phiên bản và link tải lấy tự động từ GitHub và GitLab, khoảng một giờ một lần.</p><p>Bài viết và mô tả được soạn với sự hỗ trợ của AI, dựa trên trang của từng dự án. Không phải app nào cũng đã được cài thử, nên có thể có chỗ sai. Gặp chỗ sai, bấm “Thấy chỗ nào sai?” ở trang của app đó.</p>
  <h2>Tải app có an toàn không</h2><p>Nút tải lấy file từ chính dự án, trang này không giữ bản sao nào. Trang không tự quét virus, nhưng nhiều trang app có link xem kết quả quét trên VirusTotal. Bạn vẫn nên xem trang GitHub của dự án trước khi cài.</p>
  <h2>Quảng cáo và dữ liệu của bạn</h2><p>Trang không nhận quảng cáo, không gắn link tiếp thị của mình và không cần tài khoản. Phần giới thiệu dịch từ trang gốc có thể nhắc tới nhà tài trợ của dự án đó. Những mục ấy được thu gọn, Kiến Tha không nhận gì từ họ.</p><p>Trang tự đếm lượt xem mà không biết ai đã xem gì. Chi tiết ở trang <a href="/rieng-tu/">Quyền riêng tư</a>.</p>
  </main><aside><form class="wish nhan" id="nhan"><h2>Nhắn cho mình</h2><p class="note huong-dan">Góp ý, hỏi về một app hay đề xuất app mới đều được. Tin tới thẳng Telegram của mình, không hiện lên web.</p>
    <label>Bạn muốn nói gì?<textarea name="tin" rows="5" minlength="5" maxlength="1000" required></textarea></label>
    <label>Cách liên hệ lại (không bắt buộc)<input name="lh" maxlength="120" autocomplete="off" placeholder="Email, Telegram, Facebook"></label>
    <input name="web" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
    <div class="acts"><button class="btn dark" type="submit">Gửi tin nhắn</button><span class="note" id="nhan-bao" role="status">Muốn được trả lời thì ghi cách liên hệ.</span></div></form></aside></div>`, '', '', '\n<script src="/nhan.js" defer></script>'));
const extra = ['/so-sanh/', '/cai-nhieu/', '/co-gi-moi/', '/tin-tuc/', '/y-tuong/', '/gioi-thieu/', '/repo/', '/rieng-tu/', '/nhu-cau/', ...NEEDS.map(n => `/nhu-cau/${n.k}/`), '/thay-the/', ...SWAPS.map(x => `/thay-the/${x.k}/`)];
if (!EN) await fs.writeFile(new URL('trang.json', root), JSON.stringify([...apps.map(a => a.page), ...['/', '/app/', ...extra].flatMap(p => [p, enPath(p)])]));   // app chỉ ghi tên, trang khác ghi cả đường dẫn
// ---- Nội dung ảnh chia sẻ: tên, một câu, biểu tượng ----
const sign = a => a.chu ? { text: a.chu, hue: a.mau } : ICONS.has(a.page) ? { img: `/bieu-tuong/${a.page}.webp` } : { text: MARK.mark(a.name), hue: MARK.hue(a), ...(a.kind === 'cli' ? { cli: 1 } : {}) };
const card = (path, title, text, list) => [cardKey(path), { title: EN ? english(title, 'the-chia-se.json') : title, text: EN ? english(text, 'the-chia-se.json') : text, icons: list.slice(0, 5).map(sign) }];
await fs.writeFile(new URL(`../content/${EN ? 'en/' : ''}the-chia-se.json`, import.meta.url), JSON.stringify(Object.fromEntries([
  ...apps.map(a => card(`/app/${a.page}/`, a.name, a.desc, [a])), ...NEEDS.map(n => card(`/nhu-cau/${n.k}/`, n.name, n.intro, n.list)),
  ...SWAPS.map(x => card(`/thay-the/${x.k}/`, EN ? x.name + ' alternatives' : 'Thay thế ' + x.name, EN ? `${x.list.length > 1 ? x.list.length + ' apps for ' : 'An app for '}${x.what}: ${x.list.slice(0, 3).map(y => y.a.name).join(', ')}${x.list.length > 3 ? '…' : '.'}` : x.list.length > 1 ? `${x.list.length} app để ${x.what}: ${x.list.slice(0, 3).map(y => y.a.name).join(', ')}${x.list.length > 3 ? '…' : '.'}` : `Dùng ${x.list[0].a.name} để ${x.what}.`, x.list.map(y => y.a))),
  card('/cai-nhieu/', 'Cài nhiều app một lượt', 'Tích app bạn muốn, chép một lệnh, máy tự tải và cài hết.', BO[0].list), card('/so-sanh/', 'So sánh app', 'Đặt 2, 3 app cạnh nhau: điểm tốt, dung lượng, hệ máy, số sao.', FRONT), card('/co-gi-moi/', 'Có gì mới', 'App vừa ra bản mới hôm nay, app mới vào kho.', FRONT),
  card('/tin-tuc/', 'Tin tức', 'Tin AI, lập trình, app và bảo mật trên thế giới, cập nhật liên tục.', ['openai', 'anthropic', 'github', 'hn', 'apple'].map(k => NGUON.find(x => x.id === k))),
  card('/nhu-cau/', 'Bạn cần làm gì?', 'Chọn việc cần làm để xem app phù hợp.', FRONT), card('/thay-the/', 'Thay thế phần mềm quen thuộc', 'Tìm app thay cho phần mềm bạn đang dùng.', FRONT)
]), null, 0).replace(/},"/g, '},\n"') + '\n');
// ---- Trang không tìm thấy ----
// Vercel dùng chung một trang này cho cả hai thứ tiếng.
if (!EN) await save(new URL('404.html', root), `${head('Không tìm thấy trang', 'Trang này không có trong kho.', '/404.html').replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">')}
</head>
<body>
${menu('')}
<div class="wrap lost">
  <svg viewBox="44 72 436 372" fill="none" aria-hidden="true"><g stroke="var(--ink)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M236 348l-44 34-14 52M264 354l-4 80M290 346l40 36 12 52M372 246c4-40 24-62 58-66M392 262c18-28 40-38 66-32"/></g><g fill="var(--ink)"><ellipse cx="142" cy="326" rx="88" ry="64" transform="rotate(-14 142 326)"/><circle cx="264" cy="322" r="44"/><circle cx="360" cy="296" r="60"/></g><circle cx="380" cy="286" r="12" fill="var(--bg)"/><rect x="150" y="90" width="152" height="152" rx="22" transform="rotate(-9 226 166)" stroke="var(--muted)" stroke-width="10" stroke-dasharray="26 20" stroke-linecap="round"/></svg>
  <h1>Kiến chưa tha trang này về</h1>
  <p class="lede">Trang bạn tìm không có hoặc đã đổi địa chỉ. Thử tìm lại trong kho nhé.</p>
  <p class="muted" lang="en">Page not found. <a href="/en/">Go to the English version</a>.</p>
  <div class="acts"><a class="btn dark" href="/">Về kho app</a><a class="btn" href="/nhu-cau/">Chọn theo nhu cầu</a><a class="btn" href="/app/">Xem tất cả app</a></div>
</div>
${foot()}
</body>
</html>
`);
// ---- Phần đầu trang chính: nhu cầu và app nổi bật ----
const FEAT = [['gyroflow', 'Chống rung video bằng dữ liệu của máy quay'], ['sniffnet', 'Xem máy kết nối tới đâu'], ['espanso', 'Gõ tắt cả đoạn văn'], ['arnis', 'Thành phố thật trong Minecraft'], ['vibe', 'Chép lời ghi âm']];
const byPage = new Map(apps.map(a => [a.page, a]));
here = '/';
const home = `<section class="wrap home" id="home">
  <div class="group-head"><h2>Bạn cần làm gì?</h2><a class="linkbtn" href="/nhu-cau/" aria-label="Xem cả ${NEEDS.length} nhu cầu">Xem cả ${NEEDS.length}</a></div>
  <div class="needs">${NEEDS.slice(0, 8).map(n => `<a class="need" href="/nhu-cau/${n.k}/">${esc(n.name)}<span class="icons">${n.list.filter(a => ICONS.has(a.page)).slice(0, 4).map(a => icon(a, 'xs').replace(' loading="lazy"', '')).join('')}</span></a>`).join('')}</div>
  <a class="dai" href="/cai-nhieu/"><span class="icons">${BO[0].list.map(a => icon(a, 'sm').replace(' loading="lazy"', '')).join('')}</span><span class="dai-chu"><b>Cài nhiều app một lượt</b><span>Tích app cần dùng, chép một lệnh, máy tự cài hết. Hợp khi vừa mua hoặc cài lại máy.</span></span><span class="btn">Chọn app</span></a>
  <section class="tin-khung"><div class="group-head"><h2>Tin mới nhất</h2><a class="linkbtn" href="/tin-tuc/">Xem tất cả tin tức</a></div>
  <ul class="tin-nha" id="tin-nha">${choTin(4, 'tin-o')}</ul></section>
  <div class="group-head"><h2>Nổi bật</h2></div>
  <div class="feat">${FEAT.map(([k, t], i) => `<a${i ? '' : ' class="one"'} href="/app/${k}/"><img src="/anh/${k}${i ? '-nho' : ''}.webp" width="${i ? 480 : SHOTS[k].w}" height="${i ? 300 : SHOTS[k].h}" alt=""${i > 1 ? ' loading="lazy"' : ''}><span class="chu"><b>${esc(byPage.get(k).name)}</b><span>${esc(t)}</span></span></a>`).join('')}</div>
</section>`;
// Danh sách app dựng sẵn bằng đúng đoạn mã của kho.js, coi như người xem dùng Windows. JavaScript tải xong thì vẽ lại theo máy thật.
const homeList = new Function('CATS', 'esc', 'icon', 'favs', 'hot', 'MY_OS', code.match(/\/\*THE\*\/([\s\S]*?)\/\*END-THE\*\//)[1].replace(EN ? '.replace(".", ",")' : '', '') + '; return list => homeHtml(grouped(list, l => l.sort(byPick)), "win");')(new Function('return ' + code.match(/const CATS = (\[[\s\S]*?\n\]);/)[1])(), esc, icon, new Set(), new Set(), 'dl')(apps.map(a => ({ ...a, win: a.win || a.winFile })));
// Menu và danh sách biểu tượng trong trang chính
await save(new URL('index.html', root), html.replace(/Đã có \d+ app mã nguồn mở/, `Đã có ${apps.length} app mã nguồn mở`).replace(/<!--MENU-->[\s\S]*?<!--\/MENU-->/, () => `<!--MENU-->${menu('home')}<!--/MENU-->`)
  .replace(/<!--KHO-->[\s\S]*?<!--\/KHO-->/, () => `<!--KHO-->${homeList}<!--/KHO-->`)
  .replace(/<!--HOME-->[\s\S]*?<!--\/HOME-->/, () => `<!--HOME-->${home}<!--/HOME-->`).replace(/<!--FOOT-->[\s\S]*?<!--\/FOOT-->/, () => `<!--FOOT-->${foot('', true)}<!--/FOOT-->`));
{ const top = (await fs.readFile(new URL('kho.js', pub), 'utf8')).match(/const TOP = \{([^}]+)\}/)[1]; for (const [, c, k] of top.matchAll(/(\w+): "([a-z0-9-]+)"/g)) if (!SHOTS[k] || byPage.get(k)?.cat !== c) throw new Error(`App lớn của nhóm ${c} trong kho.js không có ảnh hoặc sai nhóm: ${k}`);
  // Chỗ nổi bật trên trang chủ chỉ dành cho dự án đã trên 6 tháng và còn hoạt động.
  for (const k of [...FEAT.map(f => f[0]), ...[...top.matchAll(/\w+: "([a-z0-9-]+)"/g)].map(m => m[1])]) if (isNew(byPage.get(k)) || byPage.get(k).archived) throw new Error(`${k} chưa đủ 6 tháng hoặc đã dừng, không đưa lên chỗ nổi bật`); }
for (const k of ['kho', 'so-sanh', 'co-gi-moi', 'tin-tuc']) await saveJs(k, inject(await fs.readFile(new URL(k + '.js', pub), 'utf8')));
if (EN) {
  for (const k of EN_JS) if (!['kho', 'so-sanh', 'co-gi-moi', 'tin-tuc'].includes(k)) await saveJs(k, await fs.readFile(new URL(k + '.js', pub), 'utf8'));
  await fs.writeFile(new URL('desc.js', root), 'window.DESC=' + JSON.stringify(Object.fromEntries(apps.map(a => [a.page, a.desc]))) + ';\n');
}
const listed = ['/', '/app/', ...extra.filter(p => p !== '/repo/' && (Y_TUONG_MO || p !== '/y-tuong/')), ...apps.map(a => `/app/${a.page}/`)].flatMap(p => [p, enPath(p)]);
await fs.writeFile(new URL('../content/ngay-sua.json', import.meta.url), '{' + listed.filter(p => SUA[p]).map(p => `\n${JSON.stringify(p)}:${JSON.stringify(SUA[p])}`).join(',') + '\n}\n');
if (EN) await fs.writeFile(new URL('sitemap.xml', pub), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map(p => `<url><loc>${SITE}${p}</loc><lastmod>${SUA[p][1]}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`Đã tạo ${apps.length} trang app, ${NEEDS.length} trang nhu cầu, ${SWAPS.length} trang thay thế, ${REVIEW.size} bài viết kỹ, ${Object.keys(SHOTS).length} ảnh`);
if (!EN) try { execFileSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, NGON: 'en' }, stdio: 'inherit' }); } catch { process.exit(1); }   // lượt tiếng Anh đã tự in lỗi
else {
  const idle = DICT.filter(([a]) => !USED.has(a)).map(([a]) => String(a.source ?? a)); if (idle.length) console.log(`giao-dien.txt có ${idle.length} dòng không còn dùng: ${idle.slice(0, 5).join(' | ')}`);
  if (LEFT.size) { console.error(`CÒN ${LEFT.size} CHỖ CHƯA DỊCH sang tiếng Anh, thêm vào content/en/giao-dien.txt:`); for (const [t, w] of [...LEFT].slice(0, Number(process.env.HIEN) || 40)) console.error(`  [${w}] ${t.slice(0, 260)}`); process.exit(1); }
}
