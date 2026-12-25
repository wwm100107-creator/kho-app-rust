// Thử giao diện bằng trình duyệt thật, với máy chủ giả lập của thu.mjs. Chạy sau scripts/pages.mjs.
//   npm i --no-save playwright && npx playwright install chromium && node scripts/thu-web.mjs
// Biến môi trường: PLAYWRIGHT (đường dẫn gói), CHROME (đường dẫn trình duyệt), ANH (thư mục lưu ảnh chụp).
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright').then(m => m.default ?? m);
const root = fileURLToPath(new URL('../site', import.meta.url)), PORT = 4190, U = 'http://127.0.0.1:' + PORT, ANH = process.env.ANH;
let bad = 0, good = 0; const ok = (c, t, x = '') => { c ? good++ : bad++; console.log(c ? 'OK  ' : 'SAI ', t, c ? '' : String(x).slice(0, 400)); };

// 1. Mọi link và ảnh nội bộ trong file phải có thật
const pages = []; const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(d + '/' + f.name) : f.name.endsWith('.html') && !f.name.startsWith('google') && pages.push(d + '/' + f.name); }; walk(root);
const missing = new Set(); let inline = 0, order = [];
for (const f of pages) {
  const h = fs.readFileSync(f, 'utf8');
  for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) if (!fs.existsSync(root + decodeURIComponent(u) + (u.endsWith('/') ? 'index.html' : ''))) missing.add(u);
  if (/<script(?![^>]*(?:src=|type="application\/(?:ld\+)?json"))/.test(h) || /\son\w+="/.test(h)) inline++;
  let last = 0; for (const [, n] of h.matchAll(/<h([1-6])/g)) { if (n - last > 1) { order.push(f.slice(root.length)); break; } last = +n; }
}
ok(pages.length > 590 && !missing.size, `${pages.length} trang, link và ảnh nội bộ đều có thật`, [...missing].slice(0, 5));
ok(!inline, 'không trang nào có mã nội tuyến (bị tiêu đề bảo mật chặn)', inline);
ok(!order.length, 'tiêu đề không nhảy bậc', order.slice(0, 5));

const srv = spawn(process.execPath, [fileURLToPath(new URL('thu.mjs', import.meta.url)), String(PORT)], { stdio: ['ignore', 'pipe', 'ignore'] });
await new Promise(ok => srv.stdout.on('data', d => /Mở/.test(d) && ok()));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const open = async (path, { w = 1440, h = 900, m = false, dark = true } = {}) => {
  const x = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, colorScheme: dark ? 'dark' : 'light', locale: 'vi-VN', permissions: ['clipboard-read', 'clipboard-write'], ...(m ? {} : { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36' }) });
  const p = await x.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', e => e.type() === 'error' && !/status of (400|404|429)|ERR_|net::/.test(e.text()) && p.errs.push(e.text()));
  await p.goto(U + path, { waitUntil: 'load', timeout: 30000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); return p;
};
const shot = async (p, n, o) => { if (ANH) await p.screenshot({ path: `${ANH}/${n}.png`, ...o }); };
const enough = (p, f, a) => p.waitForFunction(f, a, { timeout: 40000 });
const TESTS = [
  async () => { const p = await open('/'), cards = () => p.locator('.card').count(), first = () => p.locator('.card h3').first().innerText();
    ok(await cards() === 30, 'trang chủ 30 thẻ', await cards());
    ok(await p.locator('.card .fit').count() === 0, 'thẻ trang chủ không có dòng "khớp ý" hay số lạ', await p.locator('.card .fit').count());
    ok(await p.locator('.panel').count() === 9 && await p.locator('.need').count() === 8, 'đủ khung nhóm và nhu cầu'); await shot(p, 'w-home');
    await p.fill('#q', 'zed'); await p.waitForTimeout(200); ok(await first() === 'Zed' && !(await p.locator('.ask').count()), 'gõ tên app');
    await p.fill('#q', 'xyzzy'); await p.waitForTimeout(200); ok(await p.locator('.empty').isVisible(), 'không có kết quả thì báo');
    await p.click('#reset'); await p.click('#t-win'); ok(await cards() > 300, 'lọc bản Windows', await cards()); await p.click('#t-win');
    await p.locator('[data-save]').first().click(); await p.click('#t-fav'); ok(await cards() === 1, 'lưu app rồi xem đã lưu', await cards());
    ok(!p.errs.length, 'trang chủ không lỗi mã', p.errs.join(' | '));
    const fonts = await p.evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(n => n.endsWith('.woff2')).map(n => n.split('/').pop())); ok(fonts.length <= 11 && !fonts.some(n => /br-ext|be-\d+-ext/.test(n)), 'không tải thừa phông chữ', fonts); },
  async () => { const p = await open('/'), first = () => p.locator('.card h3').first().innerText();
    await p.fill('#q', 'điều khiển máy tính của mẹ ở quê từ xa'); await p.waitForTimeout(250); ok(await first() === 'RustDesk' && /Khớp 1\/1 ý/.test(await p.locator('.fit').first().innerText()), 'câu dài ra đúng app, ghi khớp mấy ý');
    await p.fill('#q', 'quản lý chi tiêu gia đình'); await p.press('#q', 'Enter'); await enough(p, () => document.querySelector('.near li')); ok(/Gemini đã đọc/.test(await p.innerText('.ask')) && await first() === 'Wealthfolio', 'bấm Enter thì nhờ Gemini, vẫn giữ app đúng đứng đầu', await first());
    const sentNeeds = []; p.on('request', r => /v=thieu/.test(r.url()) && sentNeeds.push(r.postData()));
    await p.route('**/api/kho/?v=hieu', x => x.fulfill({ json: { y: [{ t: 'Nuôi rồng', v: ['nuôi rồng'], e: ['dragon keeper'], side: false }] } }));
    await p.fill('#q', 'nuôi rồng trên sao hỏa mỗi tối'); await p.press('#q', 'Enter'); await p.waitForSelector('#wish', { timeout: 30000 }); ok(true, 'chưa có app thì hiện phiếu wishlist'); await p.waitForTimeout(400);
    ok(sentNeeds.length === 1 && sentNeeds[0] === '{"y":["Nuôi rồng"]}', 'chỉ gửi tên ý còn thiếu, không gửi câu đã gõ', sentNeeds); await shot(p, 'w-wish');
    await p.fill('#wish [name=thieu]', 'Chưa dùng app nào'); await p.click('#wish button'); await enough(p, () => /Đã nhận ý/.test(document.querySelector('#results').innerText)); ok(true, 'gửi wishlist');
    ok(!p.errs.length, 'tìm theo nhu cầu không lỗi mã', p.errs.join(' | ')); },
  async () => { const p = await open('/#xep-hang'); await enough(p, () => document.querySelectorAll('.podium li').length === 3); ok(true, 'bảng xếp hạng'); const q = await open('/#tat-ca'); await q.waitForSelector('#a-list li', { timeout: 30000 }); ok(await q.locator('#a-list li').count() === 50, 'tất cả repo'); ok(!p.errs.length && !q.errs.length, 'hai bảng không lỗi mã', [...p.errs, ...q.errs].join(' | ')); },
  async () => { const p = await open('/app/rustdesk/'); await p.waitForSelector('#dg:not([hidden])'); await p.click('[data-tot="0"]'); await p.click('[data-vi=kho]'); await p.click('[data-gui]'); await enough(p, () => /Đã ghi nhận/.test(document.querySelector('#dg-bao').innerText)); ok(/1 người thấy không ổn/.test(await p.innerText('#dg-so')), 'đánh giá được ghi', await p.innerText('#dg-so'));
    ok(/Tải cho Windows/.test(await p.innerText('#get')), 'nút tải theo máy đang dùng'); ok(!p.errs.length, 'trang app không lỗi mã', p.errs.join(' | ')); },
  async () => { const p = await open('/app/zoxide/'); ok(await p.locator('.cmds li').count() === 2, 'có lệnh cài một dòng'); await p.locator('[data-copy]').first().click(); await p.waitForTimeout(150); const t = await p.evaluate(() => navigator.clipboard.readText()); ok(t === 'winget install --id ajeetdsouza.zoxide -e' && /Đã chép/.test(await p.locator('[data-copy]').first().innerText()), 'nút chép lệnh', t); await shot(p, 'w-app', { fullPage: true });
    const w = await open('/app/warp/'); ok(/warp\.dev\/download/.test(await w.locator('.btn.main').getAttribute('href')), 'app không có file thì dẫn tới trang tải chính thức'); await shot(w, 'w-warp', { fullPage: true });
    const a = await open('/app/arke/', { dark: false }); ok(/trang giả/.test(await a.innerText('.app-head .alert')), 'cảnh báo trang giả'); await shot(a, 'w-arke', { fullPage: true }); },
  async () => { const p = await open('/'), st = q => q.evaluate(() => ({ mau: document.documentElement.dataset.mau, nen: getComputedStyle(document.body).backgroundColor, nho: localStorage.getItem('kho-mau'), nhan: document.querySelector('.mau').getAttribute('aria-label') })), still = q => q.waitForFunction(() => !document.documentElement.dataset.doi);
    let s = await st(p); ok(s.mau === 'dem' && s.nen === 'rgb(17, 20, 23)' && s.nho === null && s.nhan === 'Chuyển sang ban ngày', 'chưa bấm thì màu theo máy', JSON.stringify(s));
    await p.click('.mau'); await still(p); s = await st(p); ok(s.mau === 'ngay' && s.nen === 'rgb(238, 241, 243)' && s.nho === 'ngay' && s.nhan === 'Chuyển sang ban đêm', 'bấm nút thì sang ban ngày', JSON.stringify(s));
    await p.goto(U + '/app/zed/'); s = await st(p); ok(s.mau === 'ngay' && s.nen === 'rgb(238, 241, 243)', 'sang trang khác vẫn giữ chế độ đã chọn', JSON.stringify(s));
    await p.focus('.mau'); await p.keyboard.press('Enter'); await still(p); s = await st(p); ok(s.mau === 'dem' && s.nho === null, 'chọn trùng với máy thì lại theo máy', JSON.stringify(s));
    await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(100); ok((await st(p)).mau === 'ngay', 'máy đổi màu thì trang đổi theo');
    for (let i = 0; i < 3; i++) { await p.click('.mau', { force: true }); await p.waitForTimeout(90); } await still(p); await p.waitForTimeout(500); s = await st(p); ok(s.mau === 'dem' && !(await p.evaluate(() => document.getAnimations().length + document.querySelector('.mau').style.length)), 'bấm liên tục vẫn ra đúng màu, không sót chuyển động', JSON.stringify(s));
    await p.emulateMedia({ reducedMotion: 'reduce' }); await p.click('.mau'); await p.waitForTimeout(150); const calm = await p.evaluate(() => ({ kieu: document.documentElement.dataset.doi, vong: document.getAnimations().some(a => a.effect.getKeyframes().some(k => k.clipPath)), nut: new Set(document.getAnimations().filter(a => a.transitionProperty === 'transform').map(a => a.effect.target)).size })); await still(p); ok((await st(p)).mau === 'ngay' && calm.kieu === 'diu' && !calm.vong && calm.nut === 2, 'máy giảm chuyển động: không có vòng sáng, chỉ mờ dần và nút vẫn động', JSON.stringify(calm));
    await p.evaluate(() => { document.startViewTransition = undefined; }); await p.click('.mau'); await still(p); ok((await st(p)).nen === 'rgb(17, 20, 23)', 'trình duyệt cũ vẫn đổi được');
    await p.waitForTimeout(600); const look = await p.evaluate(() => { const b = document.querySelector('.mau'), c = getComputedStyle(b), v = [...b.querySelectorAll('svg')].filter(x => getComputedStyle(x).opacity === '1'); return { khung: c.borderTopWidth, nen: c.backgroundColor, rong: b.offsetWidth, cao: b.offsetHeight, hien: v.length }; });
    ok(look.khung === '0px' && look.nen === 'rgba(0, 0, 0, 0)' && look.rong === 44 && look.cao === 44 && look.hien === 1, 'nút không khung, vùng bấm đủ 44px, chỉ hiện một biểu tượng', JSON.stringify(look));
    ok(!p.errs.length, 'nút ngày đêm không lỗi mã', p.errs.join(' | '));
    const css = fs.readFileSync(root + '/app.css', 'utf8'), night = [...css.matchAll(/--bg: #111417;[^}]*/g)].map(m => m[0].replace(/\s+/g, ' ').trim()); ok(night.length === 2 && night[0] === night[1], 'hai bảng màu ban đêm giống nhau', night.length);
    const late = pages.filter(f => { const h = fs.readFileSync(f, 'utf8'), i = h.indexOf('<script src="/mau.js"></script>'); return i < 0 || i > h.indexOf('/app.css') || !h.includes('class="mau"'); }); ok(!late.length, 'trang nào cũng có nút và đổi màu trước khi vẽ', late.slice(0, 3)); },
  async () => { const p = await open('/y-tuong/'); await enough(p, () => /0\/10/.test(document.querySelector('#bang').innerText)); ok(true, 'bảng ý tưởng chưa mở thì báo số');
    await p.route('**/api/kho/?v=ytuong', x => x.fulfill({ json: { mo: true, co: 11, can: 10, y: [{ id: 3, can: 'App nhắc uống nước theo thời tiết', thieu: 'Chỉ nhắc theo giờ', gan: 'Stretchly', cu: true, phieu: 4, luc: '2026-12-20' }] } })); await p.reload(); await p.waitForSelector('.idea'); ok(/Chủ web đề cử/.test(await p.innerText('.idea')), 'ý được đề cử có nhãn công khai'); ok(!p.errs.length, 'bảng ý tưởng không lỗi mã', p.errs.join(' | ')); },
  ...[[320, 1], [390, 1], [768, 0], [1440, 0]].map(([w, m]) => async () => { for (const u of ['/', '/app/misterdownloadmanager/', '/app/zoxide/', '/app/arke/', '/thay-the/', '/nhu-cau/van-phong/', '/rieng-tu/']) { const p = await open(u, { w, h: 844, m: !!m }); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0 || p.errs.length) ok(false, `${w}px ${u}`, `tràn ${over}px ${p.errs}`); if (w === 390 && u === '/app/zoxide/') await shot(p, 'w-app-m', { fullPage: true }); await p.context().close(); } ok(true, `${w}px: 7 trang không tràn ngang, không lỗi mã`); })
];
let i = 0; await Promise.all(Array.from({ length: 5 }, async () => { while (i < TESTS.length) { const n = i++; try { await TESTS[n](); } catch (e) { ok(false, 'bài thử số ' + (n + 1), e.message); } } }));
await b.close(); srv.kill(); console.log(bad ? `CÒN ${bad} LỖI` : `TẤT CẢ ĐẠT (${good})`); process.exit(bad ? 1 : 0);
