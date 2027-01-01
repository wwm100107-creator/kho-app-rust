// Chạy thử máy chủ api/kho.mjs trên máy, với kho dữ liệu, Gemini và Telegram giả lập.
//   node scripts/thu.mjs          chạy các bài kiểm tra
//   node scripts/thu.mjs 4180     mở trang kèm máy chủ giả lập để xem thử
//   PGLITE=<đường dẫn gói @electric-sql/pglite> node scripts/thu.mjs   thử với Postgres thật chạy trong bộ nhớ
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { read as handmade } from './dich-tay.mjs';

const listen = (fn, port = 0) => new Promise(ok => { const s = http.createServer(async (q, r) => { let b = ''; for await (const c of q) b += c; try { await fn(q, r, b); } catch (e) { r.writeHead(500); r.end(String(e)); } }).listen(port, '127.0.0.1', () => ok({ s, url: `http://127.0.0.1:${s.address().port}` })); });
const send = (r, x, code = 200) => { r.writeHead(code, { 'content-type': 'application/json' }); r.end(JSON.stringify(x)); };

// Câu dịch tay thật trong content/dich/: một câu lấy từ trang app, một câu mô tả trong bảng xếp hạng.
const TAY = (await handmade()).docs, CAU = TAY.filter(d => d.repo).flatMap(d => d.pairs).find(([e, v]) => e !== v && /^[A-Z][a-z]+(?: [a-z]+){14,}\.$/.test(e)), MOTA = TAY.find(d => d.page === '_mota').pairs.find(([e]) => /^[A-Z][a-zA-Z ]{40,}$/.test(e));
// Redis tối giản, chỉ những lệnh máy chủ dùng.
export const db = new Map();
const run = ([c, k, ...a]) => {
  const get = d => { if (!db.has(k)) db.set(k, d()); return db.get(k); }, M = () => new Map(), S = () => new Set();
  switch (c) {
    case 'INCR': db.set(k, (db.get(k) ?? 0) + 1); return db.get(k);
    case 'EXPIRE': return 1;
    case 'GET': return db.has(k) ? String(db.get(k)) : null;
    case 'SET': if (a.includes('NX') && db.has(k)) return null; db.set(k, a[0]); return 'OK';
    case 'DEL': return db.delete(k) ? 1 : 0;
    case 'HSET': for (let i = 0; i < a.length; i += 2) get(M).set(a[i], String(a[i + 1])); return a.length / 2;
    case 'HGET': return db.get(k)?.get(a[0]) ?? null;
    case 'HGETALL': return [...(db.get(k) ?? new Map())].flat();
    case 'HVALS': return [...(db.get(k)?.values() ?? [])];
    case 'ZADD': get(M).set(String(a[1]), a[0]); return 1;
    case 'ZINCRBY': { const m = get(M); m.set(String(a[1]), (Number(m.get(String(a[1]))) || 0) + Number(a[0])); return 1; }
    case 'ZREVRANGE': return [...(db.get(k) ?? [])].sort((x, y) => y[1] - x[1]).slice(a[0], a[1] + 1).flatMap(([f, s]) => [f, String(s)]);
    case 'ZREM': return db.get(k)?.delete(String(a[0])) ? 1 : 0;
    case 'ZSCORE': return db.get(k)?.get(String(a[0])) ?? null;
    case 'ZRANGE': { const v = [...(db.get(k) ?? [])].sort((x, y) => x[1] - y[1]).map(x => x[0]); return v.slice(a[0], a[1] < 0 ? undefined : a[1] + 1); }
    case 'SADD': { const s = get(S), n = s.size; s.add(a[0]); return s.size - n; }
    case 'SREM': return db.get(k)?.delete(a[0]) ? 1 : 0;
    case 'SCARD': return db.get(k)?.size ?? 0;
  }
  throw new Error('lệnh lạ ' + c);
};
const redis = await listen((q, r, b) => send(r, JSON.parse(b).map(c => ({ result: run(c) }))));
export const sent = [];
const tele = await listen((q, r, b) => { sent.push({ m: q.url.split('/').pop(), ...(b[0] === '{' ? JSON.parse(b) : { file: b }) }); send(r, { ok: true, result: { message_id: sent.length } }); });
export const ai = { calls: 0, down: false };
const gem = await listen((q, r, b) => {
  ai.calls++; const d = JSON.parse(b); ai.last = d.systemInstruction.parts[0].text.slice(0, 200); const text = d.contents[0].parts[0].text;
  if (ai.down) return send(r, { error: 'het luot' }, 429);
  // Dịch trang gốc: trả lại câu có gắn "VI", giữ nguyên thẻ. Câu "Broken" thì làm hỏng thẻ để thử phần kiểm tra.
  if (/viết lại trang giới thiệu/.test(d.systemInstruction.parts[0].text)) {
    ai.docs = (ai.docs ?? 0) + 1; const model = q.url.match(/models\/([^:]+)/)[1]; (ai.used ??= []).push(model);
    if (ai.dayOut?.includes(model)) return send(r, { error: { message: 'Quota exceeded, limit: 20', details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }] } }, 429);
    // Câu từ năm chữ trở lên thì thêm chữ "ạ" ở cuối, vì máy chủ coi câu dài không có dấu tiếng Việt nào là câu chưa dịch.
    const viet = s => 'VI ' + s.split(/(?<=[.!?:;])\s+/).map(x => (x.split(' ').length < 5 ? x : x.replace(/[.!?:;]*$/, ' ạ$&'))).join(' ');
    const ask = JSON.parse(text); (ai.asks ??= []).push(ask); const out = ask.doan.map(x => ({ i: x.i, t: /Stubborn/.test(x.t) && !x.nhac ? x.t : /keeps/.test(x.t) ? 'VI mất thẻ <9>' : /shortens itself/.test(x.t) && !x.nhac ? 'VI danh sách màu gồm đỏ, cam, vàng và nhiều màu khác nữa đều được hỗ trợ' : viet(x.t) }));
    return setTimeout(() => send(r, { candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }), ai.slow ?? 0);
  }
  if (q.url.includes('3.5')) return send(r, { error: 'khong co mo hinh' }, 404);
  const judge = /kiểm duyệt/.test(d.systemInstruction.parts[0].text);
  const out = judge ? { xau: /bóng gió/.test(text), vi: 'nói bóng gió về cờ bạc' } : { y: [{ t: 'Quản lý chi tiêu', v: ['chi tiêu', 'tài chính <b>'], e: ['expense tracker', 'personal finance', 'DROP;TABLE'], side: false }, { t: 'không cần mạng', v: ['không cần mạng'], e: ['offline', 'local-first'], side: true }] };
  send(r, { candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] });
});
// Số liệu trên GitHub, đổi được độ cũ để thử cảnh báo.
export const data = { age: 1 };
const raw = await listen((q, r) => { const at = new Date(Date.now() - data.age * 36e5).toISOString(); const [, , file] = q.url.split('/');
  if (q.url === '/data/index.json') return send(r, { generated: at, rust: { files: ['rust-1.json'] }, all: { files: ['all-1.json'] } });
  if (q.url.endsWith('/ranking.json')) return send(r, { rust: { stars: [{ repo: 'ai-do/hay-ho', stars: 900, desc: 'A tool that sorts photos by color' }, { repo: 'zed-industries/zed', stars: 9, desc: 'Editor' }], day: [{ repo: 'ai-do/moi-ra', stars: 80, desc: 'Fresh tool for cleaning folders' }] }, all: { stars: [] } }); if (q.url.endsWith('/vi.json')) return send(r, {});
  if (q.url === '/data/rust-1.json') return send(r, [['ai-do/hay-ho', 900, 'A tool that sorts photos by color', 'Rust', '2026-12-20', '2025-01-01', 0, ''], ['ai-do/bang', 810, 'A table one', 'Rust', '2026-12-20', '2025-01-01', 0, ''], ['ai-do/dai', 800, 'A long one', 'Rust', '2026-12-20', '2025-01-01', 0, ''], ['ai-do/khong-phep', 700, 'No license here', 'Rust', '2026-12-20', '2025-01-01', 0, ''], ['ai-do/tay', 600, MOTA[0] + ' ', 'Rust', '2026-12-20', '2025-01-01', 0, ''], ['ai-do/cung-dau', 500, 'Stubborn line that stays in English for the first time', 'Rust', '2026-12-20', '2025-01-01', 0, '']]); if (q.url === '/data/all-1.json') return send(r, []);
  if (q.url.endsWith('.md')) { r.writeHead(200); return r.end('| Repo | Sao | Mô tả gốc |\n|---|---|---|\n| [ai-do/app-moi](https://github.com/ai-do/app-moi) | 9100 | thử |\n'); } const gh = f => ({ url: 'https://github.com/a/b/releases/download/v1/' + f }); send(r, { generated: at, apps: [{ page: 'zed', name: 'Zed', repo: 'zed-industries/zed', kind: 'gui', pick: true, stars: 9, dl: gh('con.exe'), mac: gh('mat.dmg') }, 2, 3] }); });
const github = await listen((q, r) => { r.writeHead(/mat/.test(q.url) ? 404 : 302); r.end(); });
// Trang gốc của dự án. Bình thường trả về scripts/mau-doc/README.md; đặt README_THAT=<thư mục> để xem thử bằng trang gốc thật.
export const readme = { extra: '', calls: 0 };
const docs = await listen((q, r) => {
  const [, chu, ten, , ...f] = decodeURIComponent(q.url).split('/'), file = f.join('/'); readme.calls++;
  const give = t => { r.writeHead(t == null ? 404 : 200, { 'content-type': 'text/plain; charset=utf-8' }); r.end(t ?? ''); };
  if (file === 'LICENSE') return give(ten === 'khong-phep' ? null : 'MIT License\n\nPermission is hereby granted, free of charge, to any person obtaining a copy'); if (file !== 'README.md') return give(null);
  const real = process.env.README_THAT && fs.readdirSync(process.env.README_THAT).find(x => x === ten.toLowerCase() + '.md');
  give(real ? fs.readFileSync(process.env.README_THAT + '/' + real, 'utf8') : fs.readFileSync(new URL('./mau-doc/README.md', import.meta.url), 'utf8') + (ten === 'tay' ? '\n' + CAU[0] + '\n' : '') + readme.extra);
});
const anhs = await listen((q, r) => { if (/chuyen/.test(q.url)) { r.writeHead(302, { location: 'https://127.0.0.1/x.png' }); return r.end(); } r.writeHead(200, { 'content-type': /trang/.test(q.url) ? 'text/html' : 'image/png' }); r.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')); });
let pg; if (process.env.PGLITE) { const { PGlite } = await import(pathToFileURL(process.env.PGLITE).href); pg = new PGlite(); }
const text = v => (v == null ? null : v instanceof Date ? v.toISOString() : String(v));
const neon = pg && await listen(async (q, r, b) => { const results = []; for (const { query, params } of JSON.parse(b).queries) { const d = await pg.query(query, params); results.push({ rows: d.rows.map(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, text(v)]))) }); } send(r, { results }); });
Object.assign(process.env, pg ? { DATABASE_URL: 'postgres://thu:thu@ep-thu.khu-vuc.neon.tech/thu', TEST_PG_HOST: neon.url } : { KV_REST_API_URL: redis.url, KV_REST_API_TOKEN: 'thu' }, { GEMINI_API_KEY: 'thu', TELEGRAM_BOT_TOKEN: 'thu', TEST_GEMINI_HOST: gem.url, TEST_TELEGRAM_HOST: tele.url, TEST_RAW_HOST: raw.url, TEST_README_HOST: docs.url, TEST_ANH_HOST: anhs.url, TEST_GITHUB_HOST: github.url });

const DICH = await import('../site/api/_goc.mjs');
const root = fileURLToPath(new URL('../site', import.meta.url));
const { GET, POST } = await import('../site/api/kho.mjs');
const HEADERS = Object.fromEntries(JSON.parse(fs.readFileSync(root + '/vercel.json', 'utf8')).headers.find(h => h.source === '/(.*)').headers.map(h => [h.key, h.value]));   // thử đúng tiêu đề bảo mật như web thật
const TYPE = { woff2: 'font/woff2', webmanifest: 'application/manifest+json', ico: 'image/x-icon', html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png' };
const site = await listen(async (q, r, b) => {
  const [path] = q.url.split('?');
  if (path.startsWith('/api/kho') || /^\/(?:en\/)?repo\/[^/]+\/[^/]+\/?$/.test(path)) {
    const res = await (q.method === 'POST' ? POST : GET)(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, ...(q.method === 'POST' ? { body: b } : {}) }));
    r.writeHead(res.status, { ...(path.startsWith('/api') ? {} : HEADERS), ...Object.fromEntries(res.headers) }); return r.end(Buffer.from(await res.arrayBuffer()));
  }
  let p = decodeURIComponent(path); if (p.endsWith('/')) p += 'index.html';
  const file = root + p, there = fs.existsSync(file) && !p.includes('..');
  r.writeHead(there ? 200 : 404, { ...HEADERS, 'content-type': TYPE[p.split('.').pop()] ?? 'application/octet-stream' }); r.end(fs.readFileSync(there ? file : root + '/404.html'));
}, Number(process.argv[2]) || 0);
export const url = site.url; process.env.TEST_SITE = url;

// Nhìn thẳng vào kho để kiểm tra, dù là Redis giả hay Postgres.
const peek = async (k, f = '') => pg ? (await pg.query('select v, s from kho where k = $1 and f = $2', [k, f])).rows[0] : db.get(k) instanceof Map ? (db.get(k).has(f) ? { v: db.get(k).get(f) } : undefined) : db.has(k) ? { v: String(db.get(k)) } : undefined;
const dump = async () => JSON.stringify(pg ? (await pg.query('select * from kho')).rows : [...db].map(([k, v]) => [k, v instanceof Map ? [...v] : v instanceof Set ? [...v] : v]));
const post = async (v, body, h = {}) => { const r = await fetch(`${url}/api/kho/?v=${v}`, { method: 'POST', headers: { origin: url, 'content-type': 'application/json', 'x-forwarded-for': '1.2.3.4', ...h }, body: JSON.stringify(body) }); return { s: r.status, ...(await r.json()) }; };
const get = async (v, h = {}) => { const r = await fetch(`${url}/api/kho/?v=${v}`, { headers: h }); return { s: r.status, ...(await r.json()) }; };
const work = async () => { const { ve, bit } = await get('ve'); for (let so = 0; ; so++) if (parseInt(createHash('sha256').update(ve + ':' + so).digest('hex').slice(0, 8), 16) >>> (32 - bit) === 0) return { ve, so }; };

if (process.argv[2]) console.log('Mở', url); else {
  let bad = 0; const ok = (c, t, x) => { if (!c) bad++; console.log(c ? 'OK  ' : 'SAI ', t, c ? '' : JSON.stringify(x)?.slice(0, 200) ?? ''); };
  const May = 'may-thu-nghiem-0001'; let x;
  x = await get('trangthai'); ok(x.ai && x.kho, 'trạng thái', x);
  x = await get('trangthai', { 'x-vercel-ip-country': 'DE' }); ok(!x.ai, 'khách ở Đức không dùng Gemini miễn phí', x);
  x = await post('hieu', { q: 'quản lý chi tiêu không cần mạng' }); ok(x.y?.length === 2 && x.y[0].e.join() === 'expense tracker,personal finance' && x.y[0].v.join() === 'chi tiêu,tài chính b', 'Gemini tách ý, đổi mô hình khi cái đầu không có, bỏ ký tự lạ', x);
  const before = ai.calls; await post('hieu', { q: 'Quản lý chi tiêu  không cần mạng' }); ok(ai.calls === before, 'câu đã hỏi thì lấy lại, không tốn lượt');
  ai.down = true; x = await post('hieu', { q: 'câu khác khi hết lượt' }); ok(x.s === 200 && x.y === null, 'Gemini hết lượt thì trả về rỗng để dùng dự phòng', x); ai.down = false;
  let last; for (let i = 0; i < 32; i++) last = await post('hieu', { q: 'câu số ' + i }, { 'x-forwarded-for': '9.9.9.9' }); ok(last.het, 'một mạng hỏi quá 30 câu mỗi giờ thì dừng', last);
  x = await post('hieu', { q: 'abc' }, { origin: 'https://trang-khac.com' }); ok(x.s === 403, 'trang khác không gọi ké được', x);
  const wish = async (b, ip) => post('uoc', { can: 'App nhắc uống nước theo thời tiết', thieu: 'Chưa có bản Rust', gan: '', may: May, ...(await work()), ...b }, ip ? { 'x-forwarded-for': ip } : {});
  x = await wish({ can: 'ngắn' }); ok(x.s === 400, 'từ chối câu quá ngắn');
  for (const t of ['Trang cá cược bóng đá uy tín', 'app c.a.s.i.n.o online', 'tìm gái gọi quanh đây', 'xem tại http://abc.com nhé', 'liên hệ 0901 234 567 nhé bạn', 'N0 hũ đổi thưởng nhanh']) { x = await wish({ can: t }); ok(x.s === 400, 'chặn: ' + t, x); }
  x = await post('uoc', { can: 'App nhắc uống nước theo thời tiết', thieu: 'Chưa có', may: May, ve: 'gia.mao.123', so: 1 }); ok(x.s === 409, 'vé giả bị từ chối', x);
  x = await wish({}); ok(x.xong, 'gửi ý hợp lệ', x);
  const t1 = await work(); await post('uoc', { can: 'App xem lịch âm trên máy tính', thieu: 'xấu', may: May, ...t1 }); x = await post('uoc', { can: 'App xem lịch âm trên máy tính', thieu: 'xấu', may: May, ...t1 }); ok(x.s === 409, 'một vé chỉ dùng một lần', x);
  x = await wish({ can: 'Game bắn súng chạy trong terminal' }); ok(x.xong && (await peek('y:3', 'nghi'))?.v.includes('sung'), 'game bắn súng: nhận nhưng gắn cờ', x);
  x = await wish({ can: 'Ý thứ tư trong ngày của cùng một người' }); ok(x.s === 429, 'quá 3 ý mỗi ngày thì dừng', x);
  x = await wish({ can: 'App nói bóng gió chuyện đỏ đen' }, '5.5.5.5'); ok((await peek('y:4', 'nghi'))?.v.includes('cờ bạc'), 'Gemini gắn cờ câu nói bóng gió', x);
  x = await get('ytuong'); ok(!x.mo && x.co === 0 && !x.y.length, 'chưa duyệt thì chưa hiện', x);
  // Telegram
  x = await post('telegram', { message: { text: '/start', from: { id: 77 } } }); ok(x.s === 403, 'Telegram giả không vào được', x);
  x = await get('noi'); const hook = sent.find(z => z.m === 'setWebhook'); ok(x.noi && hook.url.endsWith('/api/kho/?v=telegram'), 'nối bot', x);
  const T = b => post('telegram', b, { 'x-telegram-bot-api-secret-token': hook.secret_token }), last1 = () => sent.at(-1);
  await T({ message: { text: '/start', from: { id: 77 } } }); ok(/người duyệt/.test(last1().text), 'người bấm Start đầu tiên là người duyệt');
  await T({ message: { text: '/start', from: { id: 88 } } }); ok(/đã có/.test(last1().text), 'người thứ hai bị từ chối');
  await T({ message: { text: '/cho', from: { id: 77 } } }); ok(last1().reply_markup?.inline_keyboard[0].length === 2, 'xem ý đang chờ kèm nút');
  const n0 = sent.length; await T({ callback_query: { id: 'c', from: { id: 88 }, data: 'ok:1' } }); ok(sent.length === n0 && !(await peek('y:duyet', '1')), 'người lạ bấm duyệt không có tác dụng');
  await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'ok:1', message: { message_id: 5, text: 'x' } } }); ok(await peek('y:duyet', '1'), 'duyệt được');
  await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'no:4' } }); ok(!(await peek('y:4', 'can')), 'bỏ được');
  x = await get('ytuong'); ok(!x.mo && x.co === 1 && !x.y.length, 'chưa đủ 10 ý thì bảng chưa mở, chỉ báo số', x);
  x = await wish({ can: 'App nhắc uống nước theo thời tiết nắng nóng' }, '6.6.6.6'); ok(last1().reply_markup?.inline_keyboard[1]?.[0].callback_data === 'gop:5:1', 'ý trùng thì gợi ý gộp', last1());
  await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'gop:5:1' } }); ok(!(await peek('y:5', 'can')), 'gộp được');
  for (let i = 0; i < 10; i++) { await wish({ can: `Ý tưởng số ${'abcdefghij'[i].repeat(5)} hoàn toàn khác nhau`, may: 'may-khac-so-000' + i }, '7.7.7.' + i); await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'ok:' + (await peek('y:so')).v } }); }
  x = await get('ytuong'); ok(x.mo && x.co === 11 && x.y.length === 11, 'đủ 10 ý thì mở bảng', x);
  const n1 = x.y.find(w => w.id === 1).phieu;
  const V = async (may, ip, more = {}) => post('phieu', { id: 1, may, ...(await work()), ...more }, { 'x-forwarded-for': ip });
  x = await V('mot-may-khac-00001', '8.8.8.1'); ok(x.phieu === n1 + 1, 'bấm Tôi cũng cần', x);
  x = await V('mot-may-khac-00001', '8.8.8.1'); ok(x.phieu === n1 + 1, 'cùng máy bấm lại không tăng', x);
  x = await V('mot-may-khac-00001', '8.8.8.1', { bo: true }); ok(x.phieu === n1, 'rút phiếu', x);
  let r9; for (let i = 0; i < 10; i++) r9 = await V('may-gian-lan-000' + i, '8.8.8.9'); ok(r9.s === 429, 'một mạng dồn phiếu cho một ý thì bị chặn', r9);
  await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'cu:2' } }); await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'ok:2' } }); x = await get('ytuong'); ok(x.y[0].id === 2 && x.y[0].cu, 'đề cử công khai thì đứng đầu và có nhãn', x.y?.[0]);
  ok(!(await dump()).match(/1\.2\.3\.4|8\.8\.8\.|mot-may-khac/), 'không lưu IP hay mã máy ở dạng đọc được');
  // Đánh giá
  const D = async (b, may = May) => post('danhgia', { trang: 'rustdesk', may, ...(await work()), ...b });
  x = await D({ tot: true }); ok(x.tot === 1 && x.khong === 0, 'đánh giá tốt', x);
  x = await D({ tot: false, vi: ['kho', 'loi', 'bay-ba'] }, 'may-danh-gia-00002'); ok(x.khong === 1 && x.vi.kho === 1 && !x.vi['bay-ba'], 'đánh giá không ổn kèm lý do', x);
  x = await D({ tot: false, vi: [] }); ok(x.tot === 0 && x.khong === 2, 'đổi ý thì thay phiếu cũ', x);
  x = await post('danhgia', { trang: '../../x', may: May, tot: true, ...(await work()) }); ok(x.s === 400, 'tên app lạ bị từ chối', x);
  // Nhu cầu chưa có app
  await post('thieu', { y: ['Nhắc uống thuốc', 'Nhắc uống thuốc', 'cá cược bóng đá'] }); await post('thieu', { y: ['nhắc uống thuốc', 'http://abc.com'] }); await post('thieu', { y: ['nhắc uống thuốc'] }); await post('thieu', { y: ['xem lịch âm'] });
  const thang = 'can:' + new Date().toISOString().slice(0, 7), so = async f => { const v = await peek(thang, f); return Number(v?.s ?? v?.v ?? 0); };
  ok(await so('nhắc uống thuốc') === 2 && await so('xem lịch âm') === 1, 'đếm nhu cầu thiếu app, bỏ link và bỏ cả lượt nếu có từ cấm', [await so('nhắc uống thuốc')]);
  // Bản tiếng Anh
  x = await post('uoc&l=en', { can: 'ngắn' }); ok(x.s === 400 && /at least 10 letters/.test(x.loi), 'báo lỗi bằng tiếng Anh', x); x = await post('uoc&l=en', { can: 'an app that is at https://abc.com now', thieu: 'none' }); ok(/leave out links/.test(x.loi), 'chặn link, báo bằng tiếng Anh', x);
  { const c0 = ai.calls; await post('hieu&l=en', { q: 'Quản lý chi tiêu không cần mạng', l: 'en' }); ok(ai.calls > c0 && /English/.test(ai.last ?? ''), 'câu tiếng Anh hỏi Gemini bằng lời dặn tiếng Anh, nhớ riêng với tiếng Việt', ai.last); }
  // Báo sai
  const bao = async (b, ip = '30.0.0.1') => post('baosai', { trang: 'zed', loai: 'link', ghi: '', ...(await work()), ...b }, { 'x-forwarded-for': ip });
  x = await bao({ loai: 'bay-ba' }); ok(x.s === 400, 'báo sai: loại lạ bị từ chối', x); x = await bao({ trang: 'khong-co-app-nay' }); ok(x.s === 400, 'báo sai: app không có thật bị từ chối', x);
  x = await bao({ loai: 'khac' }); ok(x.s === 400, 'báo lỗi khác thì phải ghi rõ', x); x = await bao({ loai: 'khac', ghi: 'xem tại http://abc.com' }); ok(x.s === 400 && /ở đây/.test(x.loi), 'báo sai: chặn đường link', x); x = await bao({ ve: 'gia.mao.1' }); ok(x.s === 409, 'báo sai: cần vé hợp lệ', x);
  let m0 = sent.length; x = await bao({ ghi: 'Bấm tải thì báo lỗi' }); ok(x.xong && sent.length === m0 + 1 && /Zed\nLink tải hỏng/.test(last1().text) && /Windows vẫn tải được, macOS hỏng \(lỗi 404\)/.test(last1().text) && /Bấm tải thì/.test(last1().text) && last1().reply_markup.inline_keyboard[0][0].callback_data === 'sx:zed:link', 'báo link hỏng thì thử lại link và nhắn Telegram', last1());
  m0 = sent.length; await bao({}); await bao({}, '30.0.0.2'); ok(sent.length === m0, 'cùng người báo lại, hoặc người thứ hai, thì không nhắn thêm'); await bao({ ghi: 'Mình cũng bị' }, '30.0.0.3'); ok(sent.length === m0 + 1 && /3 người báo/.test(last1().text) && /Mình cũng bị/.test(last1().text), 'đủ 3 người báo thì nhắc lại', last1());
  await bao({ loai: 'mota', ghi: 'App này không có bản Mac' }, '30.0.0.4'); m0 = sent.length; await T({ message: { text: '/baosai', from: { id: 77 } } }); ok(sent.length === m0 + 2, 'xem các chỗ đang bị báo sai', sent.length - m0);
  await T({ callback_query: { id: 'c', from: { id: 88 }, data: 'sx:zed:link' } }); ok(await peek('sai:cho', 'zed:link'), 'người lạ không đánh dấu xử lý được'); await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'sx:zed:link' } }); ok(!(await peek('sai:cho', 'zed:link')) && !(await peek('s:zed:link', 'loai')), 'đánh dấu đã xử lý thì hết trong danh sách');
  for (let i = 0; i < 9; i++) x = await bao({ trang: ['uv', 'bun', 'bat', 'fd', 'anki', 'vibe', 'just', 'zola', 'helix'][i], loai: 'mota' }, '30.0.0.8'); ok(x.s === 429, 'một mạng báo quá 8 lần mỗi ngày thì dừng', x);
  // Tin nhắn từ trang giới thiệu
  const nhan = async (b, ip = '40.0.0.1', v = 'nhan') => post(v, { tin: 'Chào bạn, thêm app Helix giúp mình.\nXem ở https://helix-editor.com', lh: 'ban@vidu.vn', ...(await work()), ...b }, { 'x-forwarded-for': ip });
  x = await nhan({ tin: ' ok ' }); ok(x.s === 400, 'tin nhắn: quá ngắn thì nhắc viết thêm', x); x = await nhan({ ve: 'gia.mao.1' }); ok(x.s === 409, 'tin nhắn: cần vé hợp lệ', x); m0 = sent.length; x = await nhan({ web: 'bot' }); ok(x.xong && sent.length === m0, 'tin nhắn: bot điền ô ẩn thì bỏ qua', x);
  x = await nhan({}); { const m = last1(), id = m.reply_markup?.inline_keyboard[0][0].callback_data?.slice(3);
    ok(x.xong && sent.length === m0 + 1 && m.chat_id === '77' && /Helix giúp mình\.\nXem ở https/.test(m.text) && /Trả lời qua: ban@vidu\.vn/.test(m.text) && m.link_preview_options?.is_disabled && !/⚠️/.test(m.text), 'tin nhắn tới Telegram, giữ xuống dòng, kèm cách liên hệ', m);
    ok(await peek('n:' + id), 'máy chủ giữ một bản tin'); if (pg) ok((await pg.query("select extract(epoch from het - now()) / 86400 as d from kho where k = $1", ['n:' + id])).rows[0].d > 89, 'tin tự hết hạn sau 90 ngày');
    m0 = sent.length; await T({ message: { text: '/tinnhan', from: { id: 77 } } }); ok(sent.length === m0 + 1 && /Helix/.test(last1().text), 'xem lại tin chưa đọc'); await T({ message: { text: '/baocao', from: { id: 77 } } }); ok(/Tin nhắn: 1 tin/.test(last1().text), 'báo cáo có số tin chưa đọc');
    m0 = sent.length; await T({ message: { text: '/tinnhan', from: { id: 88 } } }); await T({ callback_query: { id: 'c', from: { id: 88 }, data: 'dx:' + id } }); ok(sent.length === m0 && await peek('n:' + id), 'người lạ không đọc hay xóa tin được');
    await T({ message: { text: '/saoluu', from: { id: 77 } } }); ok(!JSON.stringify(sent.at(-1)).includes('ban@vidu.vn'), 'file sao lưu không kèm tin nhắn');
    await T({ callback_query: { id: 'c', from: { id: 77 }, data: 'dx:' + id, message: { message_id: 5, text: 'x' } } }); ok(!(await peek('n:' + id)) && !(await peek('nhan:cho', id)) && /đã xóa khỏi máy chủ/.test(last1().text), 'bấm đã đọc thì xóa khỏi máy chủ', last1()); }
  await nhan({ tin: 'Nhà cái uy tín, casino online', lh: '' }); ok(/⚠️ Có thể là quảng cáo/.test(last1().text) && /không để lại cách liên hệ/.test(last1().text), 'tin quảng cáo bị gắn cờ', last1().text);
  x = await nhan({}); ok(x.xong, 'tin thứ ba trong ngày vẫn nhận', x); x = await nhan({}, '40.0.0.1', 'nhan&l=en'); ok(x.s === 429 && /3 messages/.test(x.loi), 'quá 3 tin một ngày thì dừng, báo bằng tiếng Anh', x); ok(!(await dump()).includes('40.0.0.'), 'tin nhắn không lưu địa chỉ mạng');
  // Trang gốc của dự án: quy tắc câu chữ và phép kiểm bản dịch
  for (const [a, b] of [['Được viết bởi <1>@wez</1> bằng Rust', 'Do <1>@wez</1> viết bằng Rust'], ['dự án được duy trì bởi một nhóm nhỏ. Cảm ơn', 'dự án được một nhóm nhỏ duy trì. Cảm ơn'], ['được hỗ trợ bởi OpenAI, Anthropic và Google', 'được hỗ trợ bởi OpenAI, Anthropic và Google'], ['được cung cấp bởi SignPath.io, miễn phí', 'được cung cấp bởi SignPath.io, miễn phí'], ['Được tạo bởi đội ngũ và cộng đồng ArtCraft.', 'Do đội ngũ và cộng đồng ArtCraft tạo.'], ['Tải xuống tệp và chọn model AI', 'Tải về file và chọn mô hình AI'], ['hãng và model điện thoại', 'hãng và model điện thoại'], ['công cụ tìm kiếm mờ (fuzzy finder) fzf', 'công cụ tìm gần đúng fzf'], ['báo lỗi một cách riêng tư để kịp sửa', 'báo lỗi một cách riêng tư để kịp sửa'], ['Chạy mô hình nội bộ (Ollama)', 'Chạy mô hình ngay trên máy (Ollama)'], ['dữ liệu được lưu cục bộ; an toàn', 'dữ liệu được lưu trên máy; an toàn'], ['chạy cục bộ trên máy của bạn', 'chạy cục bộ trên máy của bạn'], ['Nếu bạn thích dùng terminal? Script sẽ tự chọn', 'Bạn thích dùng terminal? Script sẽ tự chọn'], ['Phần còn lại được cấp phép theo AGPL v3.', 'Phần còn lại dùng giấy phép AGPL v3.'], ['UI được cấp phép theo giấy phép MIT.', 'UI dùng giấy phép MIT.'], ['tiếng Bồ Đa-la (Brazil)', 'tiếng Bồ Đào Nha (Brazil)'], ['tiếng Bồ Đào Nha', 'tiếng Bồ Đào Nha'], ['Download model files', 'Download model files'], ['mô hình thế giới (world model) mới', 'mô hình thế giới (world model) mới'], ['mời bạn gửi yêu cầu kéo (pull request) cho repo', 'mời bạn gửi pull request cho repo'], ['Ảnh Docker đã build sẵn', 'Image Docker đã build sẵn']]) ok(DICH.soft(a) === b, 'câu chữ: ' + a.slice(0, 50), DICH.soft(a));
  for (const [e, a, b] of [['The key lives in the secret store', 'Khóa nằm trong kho lưu trữ bí mật', 'Khóa nằm trong kho lưu trữ bí mật'], ['Clone the repository first', 'Trước hết hãy clone kho lưu trữ', 'Trước hết hãy clone repo'], ['Any secret store works', 'Repo bí mật nào cũng dùng được', 'Kho lưu trữ bí mật nào cũng dùng được'], ['The ingress controller', 'Trình điều khiển ingress', 'Trình điều khiển ingress'], ['Needs the latest driver', 'Cần trình điều khiển mới nhất', 'Cần driver mới nhất'], ['Open a new tab', 'Mở thẻ mới', 'Mở tab mới'], ['Add a tag to the tab', 'Gắn thẻ cho tab', 'Gắn thẻ cho tab'], ['Download the prebuilt binary', 'Tải file nhị phân đã build sẵn', 'Tải file chạy đã build sẵn'], ['Unlike local binaries', 'Khác với các file nhị phân chạy trên máy', 'Khác với các file chạy trên máy'], ['No content locked in a binary blob', 'Không có gì bị khóa trong file nhị phân', 'Không có gì bị khóa trong file nhị phân'], ['Skips hidden and binary files', 'Bỏ qua file ẩn và file nhị phân', 'Bỏ qua file ẩn và file nhị phân'], ['The portable zip', 'Bản zip di động', 'Bản zip portable'], ['Portable mode', 'Chế độ di động (Portable mode)', 'Chế độ portable'], ['A portable player for your phone', 'Máy nghe nhạc di động cho điện thoại', 'Máy nghe nhạc di động cho điện thoại'], ['The pill shows the music', 'Viên thuốc hiện bài đang phát', 'Viên nhỏ hiện bài đang phát'], ['See this issue for more', 'Xem vấn đề này để biết thêm', 'Xem issue này để biết thêm'], ['Issues and PRs are welcome', 'Mọi vấn đề và pull request đều được chào đón', 'Báo lỗi và pull request đều được chào đón'], ['Report security issues', 'Báo các vấn đề bảo mật', 'Báo các vấn đề bảo mật'], ['A USB stack', 'Ngăn xếp USB', 'Stack USB'], ['To prevent stack overflow', 'Để tránh tràn ngăn xếp', 'Để tránh tràn ngăn xếp'], ['Unix pipelines', 'Các đường ống (pipeline) Unix', 'Các pipeline Unix'], ['Redesigned color wheels', 'Thiết kế lại bánh xe chỉnh màu', 'Thiết kế lại vòng chỉnh màu'], ['Denoise in shadows and highlights', 'Khử nhiễu trong bóng tối và vùng sáng', 'Khử nhiễu trong vùng tối và vùng sáng'], ['<1>2026-11-20:</1> New export', '<1>20-11-2026:</1> Xuất file kiểu mới', '<1>20/11/2026:</1> Xuất file kiểu mới'], ['<1>2026-10-12:</1> New export', '<1>2026-10-12:</1> Xuất file kiểu mới', '<1>12/10/2026:</1> Xuất file kiểu mới'], ['Measured on 2026-10-10.', 'Đo ngày 2026-10-10.', 'Đo ngày 10/10/2026.'], ['Speaks MCP 2025-06-18', 'Dùng giao thức MCP 2025-06-18', 'Dùng giao thức MCP 2025-06-18'], ['Runs nightly-2026-01-02 since 2023-09-12 09:15', 'Chạy nightly-2026-01-02 từ 2023-09-12 09:15', 'Chạy nightly-2026-01-02 từ 2023-09-12 09:15'], ['Uses the MIT license', '<1>Sử dụng giấy phép MIT</1>', '<1>Dùng giấy phép MIT</1>'], ['GPU usage, see the user guide', 'Mức sử dụng GPU, xem Hướng dẫn sử dụng', 'Mức sử dụng GPU, xem Hướng dẫn sử dụng'], ['Easy to use and reuse', 'Dễ sử dụng và tái sử dụng', 'Dễ dùng và tái sử dụng'], ['A desktop application', 'Ứng dụng desktop', 'App desktop'], ['The application layer of your app', 'Tầng ứng dụng của app', 'Tầng ứng dụng của app'], ['High-performance UI', 'Giao diện người dùng hiệu suất cao', 'Giao diện hiệu năng cao'], ['Portfolio performance', 'Hiệu suất danh mục', 'Hiệu suất danh mục'], ['Multi-agent workflows', 'Quy trình đa tác nhân', 'Quy trình đa agent']]) ok(DICH.soft(a, e) === b, 'câu chữ theo câu gốc: ' + b, DICH.soft(a, e));
  { const d = { repo: 'ai-do/nhan', k: '<p>\u00020\u0002</p>', u: ['状态：<1/> 和 <2/>'], t: [[['<code>💻 写代码</code>'], ['<code>npm run 构建</code>']]], d: ['Trạng thái: <1/> và <2/>'] }, vi = DICH.render(d, true), goc = DICH.render(d, false);
    ok(vi.includes('<code>💻 viết code</code>') && vi.includes('<code>npm run 构建</code>') && goc.includes('写代码'), 'nhãn chữ Trung viết kiểu mã thì hiện chữ Việt, lệnh thật thì để nguyên', vi); }
  { const sai = TAY.flatMap(d => d.pairs.filter(([e, v]) => v !== e && (!DICH.valid(e, v) || DICH.byHand(d.repo, e) !== v)).map(([e]) => d.page + ': ' + e.slice(0, 60))); ok(!sai.length, 'mọi câu dịch tay đủ thẻ và được dùng đúng chỗ', sai.slice(0, 5)); }
  for (const [want, a, b] of [['han', '一个快速又好用的编辑器，适合所有人', 'Trình soạn 快速又好用的编辑器 nhanh gọn cho mọi người'], ['anh', 'It is fast and it works on all of your devices.', 'It is fast and it works on all of your devices.'], ['anh', 'Quick start. It runs on the web and in the terminal.', 'Bắt đầu nhanh. It runs on the web and in the terminal.'], ['', 'See "The art of the command line" for more', 'Xem thêm trong "The art of the command line"'], ['tieng', 'Chinese and Japanese input', 'Gõ tiếng Trung và tiếng Hàn'], ['lap', 'Runs on the web', 'Chạy trên trên web'], ['dau', 'Fast (really)', 'Nhanh (thật'], ['', 'Trusted by 30K users', 'Được 30.000 người tin dùng'], ['', 'A context of 128K tokens', 'Ngữ cảnh 128 nghìn token'], ['so', 'Trusted by 30K users', 'Được 3.000 người tin dùng'], ['Lần trước dịch sai nghĩa', 'The app is signed and notarized', 'App đã ký và được công chứng'], ['Lần trước dịch sai nghĩa', 'A native app for the Mac', 'App bản địa cho máy Mac'], ['', 'Checked by native speakers', 'Do người bản xứ kiểm tra'], ['la', 'Encore covers the core parts', 'Encore baoغط các phần cốt lõi'], ['la', 'This tool is also supported', 'Cũng hỗ trợ côngมือ này'], ['la', 'If you want to run a beta release, install it', 'Jeśli chcesz przetestować wersję beta, zainstaluj ją'], ['la', 'The quick tool scans your files and shows the result in a table', 'Alat cepat ini memindai berkas dan menampilkan hasilnya dalam sebuah tabel'], ['la', 'A fast editor', 'Một trình soạn 快 gọn'], ['', 'Made by Kıvanç in Türkiye', 'Do Kıvanç làm ở Türkiye'], ['vo', 'Cleans it up at the privacy boundary', 'Làm sạch theo ranh giới quyềnriêng tư'], ['vo', 'Dynamic in-context learning', 'Học động theoữ cảnh'], ['vo', 'The full list of maintainers', 'Danh sách đầy đủ cácmaintainer'], ['', 'Bezier curves, tables and a cafe theme on any OS', 'Đường cong Bézier, bảng và theme quán café, chạy trên mọi HĐH'], ['', 'Curly corners and rounded tubes, country by country', 'Góc ngoằn ngoèo, ống tuýp khuỷu tròn, quốc gia nào cũng giữ nguyên'], ['', 'Opens a café menu in 5 μs', 'Mở thực đơn quán café trong 5 μs']]) { const w = DICH.flaw(a, b); ok(want ? w.startsWith(want) : !w, (want ? 'bắt được lỗi: ' : 'không bắt oan: ') + b.slice(0, 50), w); }
  for (const [a, b, want] of [['Open Settings › Advanced and turn it on', 'Mở Settings › Advanced rồi bật lên', true], ['Open Settings › Advanced and turn it on', 'Mở Cài đặt › Nâng cao rồi bật lên', false], ['the Chinese interface font', 'phông chữ giao diện tiếng Nhật', false], ['the Chinese interface font', 'phông chữ giao diện tiếng Trung', true], ['in Portuguese and Italian', 'bằng tiếng Bồ Đào Nha và tiếng Ý', true], ['Docs →', 'Tài liệu →', true], ['Runs on 1,234 devices', 'Chạy trên 1.234 thiết bị', true], ['Runs on 1,234 devices', 'Chạy trên nhiều thiết bị', false], ['+47 languages: 87 instead of 40', 'Hỗ trợ 47 ngôn ngữ: 87 so với 40', false], ['+47 languages: 87 instead of 40', 'Nhiều hơn 47 ngôn ngữ: 87 so với 40', true], ['Click "MCP" in the sidebar → Add servers via templates', 'Nhấn "MCP" ở thanh bên → Thêm server từ mẫu', true]]) ok(DICH.careful(a, b) === want, (want ? 'đạt: ' : 'phải trượt: ') + b.slice(0, 50), DICH.menus(a));
  // Trang gốc của dự án: lọc, dịch, cất
  const goc = (r, more = '', h = {}) => get('goc&r=' + encodeURIComponent(r) + more, h), dich = async (r, ip = '50.0.0.1', h = {}) => post('dich', { r, ...(await work()) }, { 'x-forwarded-for': ip, ...h });
  x = await goc('zed-industries/zed'); const H = x.html ?? ''; ok(x.can && !x.vi && x.app === 'zed' && x.lic === 'MIT' && /<strong>fast<\/strong>/.test(H), 'trang gốc: lấy được bản gốc trước khi dịch', x);
  ok(!/<script|onerror|onclick|javascript:|<iframe|evil\.example|alert\(/i.test(H), 'trang gốc: bỏ mã lạ, link lạ, ảnh theo dõi', H.match(/.{40}(?:<script|onerror|javascript:|evil).{40}/)?.[0]);
  ok(!/shields\.io|badge\.svg|README\.zh|ghi chú ẩn|Sponsors|avatars/.test(H) && !/<h\d[^>]*>[^<]*Zed<\/h/.test(H), 'trang gốc: bỏ huy hiệu, dòng chọn ngôn ngữ, mục trống, tên app lặp lại', H.slice(0, 300));
  ok(H.includes('href="https://github.com/zed-industries/zed/blob/HEAD/docs/guide.md"') && H.includes('src="https://raw.githubusercontent.com/zed-industries/zed/HEAD/docs/logo.png"') && /class="nen-ngay"[^>]*>.*dark\.png[^>]*class="nen-dem"/.test(H) && /dau-trang\.png[^>]*class="nen-dem"/.test(H) && /logo-den\.png[^>]*class="nen-ngay"/.test(H) && /logo-trang\.png[^>]*class="nen-dem"/.test(H) && /sang\.png[^>]*class="nen-ngay"[^>]*><img[^>]*toi\.png[^>]*class="nen-dem"/.test(H), 'trang gốc: link và ảnh trỏ đúng chỗ, có ảnh cho nền tối', H.slice(0, 500));
  ok(H.includes('id="g-installing-the-app"') && H.includes('<i class="cm"># &lt;b&gt;do not translate&lt;/b&gt;</i>') && /class="luu-y warning"/.test(H), 'trang gốc: mục lục, đoạn mã, khung cảnh báo', H.slice(-900));
  x = await goc('ai-do/khong-phep'); ok(x.khong === 'giay-phep' && !x.html, 'không rõ giấy phép thì không đăng lại', x); x = await goc('la-hoac/khong-co'); ok(x.khong === 'ngoai', 'repo ngoài danh sách thì không mở', x); x = await goc('../../etc'); ok(x.s === 400, 'tên repo lạ bị từ chối', x);
  x = await dich('zed-industries/zed', '50.0.0.1', { 'x-vercel-ip-country': 'DE' }); ok(x.khong === 'vung', 'khách ở Đức không gọi dịch bằng bản miễn phí', x); x = await post('dich', { r: 'zed-industries/zed', ve: 'gia.mao.1' }); ok(x.s === 409, 'dịch cần vé hợp lệ', x);
  ai.dayOut = ['gemini-3.1-flash-lite']; x = await dich('zed-industries/zed'); ok(x.vi && x.may && !x.can && /VI Zed is a <strong>fast<\/strong> editor with <code>zed --wait<\/code>/.test(x.html) && ai.used.includes('gemini-3.5-flash-lite'), 'dịch xong, giữ thẻ; mô hình hết lượt ngày thì sang mô hình khác', x.html?.slice(0, 400));
  ok(!/Contents</.test(x.html) && !/Installing the app<\/a><\/li>/.test(x.html) && /<div class="cuon"/.test(x.html), 'trang gốc: bỏ mục lục viết tay, giữ bảng');
  ok(/This sentence keeps <strong>one tag<\/strong> only/.test(x.html) && !x.html.includes('mất thẻ'), 'câu dịch hỏng thẻ thì giữ bản gốc'); ok(/line\.<\/strong><\/p><p>VI Available/.test(x.html), 'hai khung liền nhau không dính chữ'); ok(/VI This list shortens itself[^<]*violet and 1234 more/.test(x.html) && !/đỏ, cam, vàng/.test(x.html), 'câu dịch bị rút gọn thì được dịch lại cho đủ'); ok(/<b>Cảnh báo<\/b>/.test(x.html) && /cargo install zed   <i class="cm">#/.test(x.html), 'nhãn cảnh báo tiếng Việt, lệnh giữ nguyên');
  { const n = ai.docs, u = ai.used.length; x = await goc('zed-industries/zed'); ok(x.vi && !x.can && ai.docs === n, 'người sau mở là có bản dịch, không tốn lượt', x.vi); x = await goc('zed-industries/zed', '&ng=goc'); ok(!x.vi && /Zed is a <strong>fast/.test(x.html) && !/VI /.test(x.html), 'xem lại bản gốc được');
    x = await goc('ai-do/hay-ho'); ok(x.ta === 'A tool that sorts photos by color' && !x.app, 'repo ngoài kho: có câu mô tả', x.ta); ai.slow = 400; const [a, b] = await Promise.all([dich('ai-do/hay-ho', '50.0.0.2'), dich('ai-do/hay-ho', '50.0.0.3')]); ai.slow = 0; ok([a, b].some(z => z.cho) && [a, b].some(z => z.ta === 'VI A tool that sorts photos by color ạ'), 'hai người mở cùng lúc thì chỉ dịch một lần', [a.cho, b.cho]); ok(!ai.used.slice(u).includes('gemini-3.1-flash-lite'), 'mô hình đã hết lượt thì không gọi lại'); }
  { const h = (await goc('zed-industries/zed')).html; ok(/<div class="luoi-anh"><p><img[^>]*a\.png[^>]*><\/p><p><img[^>]*b\.png/.test(h) && /<video src="https:\/\/github\.com\/user-attachments\/assets\/12345678[^>]*controls/.test(h), 'trang gốc: ảnh liền nhau thành lưới, video xem tại chỗ', h.slice(-1500, -800));
    ok(/<pre><code>cargo run --release -- open<\/code><\/pre>/.test(h) && /card<sup>\[1\]<\/sup>/.test(h) && /<summary>Sơ đồ, dạng mã<\/summary>/.test(h), 'trang gốc: lệnh đứng riêng, chú thích cuối trang, sơ đồ', h.slice(-1200));
    ok(/<details class="phu"><summary><h3 id="g-contributing">Đóng góp<\/h3><\/summary><p>VI Please read[^]*VI Use the formatter\.<\/p><\/details><details class="phu"><summary><h3 id="g-cheap-plans">VI Cheap plans<\/h3><\/summary><p class="tai-tro">Nhà tài trợ của dự án[^]*<details class="phu"><summary><h3 id="g-license">Giấy phép<\/h3>/.test(h), 'trang gốc: phần đóng góp, quảng cáo, giấy phép thu gọn, quảng cáo có ghi rõ', h.slice(-700));
    const src = h.match(/src="(\/api\/kho\/\?v=anh[^"]+)"/)?.[1]?.replace(/&amp;/g, '&'), r = await fetch(url + src); ok(r.status === 200 && r.headers.get('content-type') === 'image/png' && /sandbox/.test(r.headers.get('content-security-policy')), 'ảnh ở trang ngoài đi qua máy chủ của web', [src, r.status]); ok((await fetch(url + src.replace(/k=.{4}/, 'k=0000'))).status === 403, 'ảnh sai chữ ký thì không tải hộ'); }
  { const w = readme.extra; readme.extra = '\n<table>\n  <tr>\n\n    <td><b>Nested cell</b></td>\n\n  </tr>\n</table>\n'; x = await goc('ai-do/bang'); ok(/<td><strong>Nested cell<\/strong><\/td>/.test(x.html) && !/&lt;td/.test(x.html), 'trang gốc: HTML thụt lề không bị hiện thành mã', x.html?.slice(-400)); readme.extra = w; }
  readme.extra = '\n![x](https://chuyen.example/a.png)\n\n![y](https://trang.example/b.png)\n\n' + 'A long paragraph that keeps going so the page is big enough to split. '.repeat(3) + '\n\n' + Array.from({ length: 60 }, (_, i) => `Paragraph number ${i} explains one more part of the program in a few words, enough to be long, really.`).join('\n\n');
  { x = await goc('ai-do/dai'); const l = [...x.html.matchAll(/src="(\/api\/kho\/\?v=anh[^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&')).slice(-2), s = await Promise.all(l.map(u => fetch(url + u).then(r => r.status))); ok(s.join() === '404,404', 'không theo ảnh chuyển hướng vào máy nội bộ, không trả về thứ không phải ảnh', s);
    x = await dich('ai-do/dai', '50.0.0.5'); ok(x.may && x.can && /VI Zed is/.test(x.html) && /<p>Paragraph number 59/.test(x.html), 'bài dài: dịch phần đầu trước cho người đang chờ', [x.may, x.can]); x = await post('dich', { r: 'ai-do/dai', tiep: true, ...(await work()) }, { 'x-forwarded-for': '50.0.0.5' }); ok(x.may && !x.can && /VI Paragraph number 59/.test(x.html), 'gọi tiếp thì dịch nốt', [x.may, x.can]); readme.extra = ''; }
  // Câu dịch tay: có ngay, không nhờ máy dịch, và gửi kèm làm mẫu
  { await goc('ai-do/tay'); ai.asks = []; x = await dich('ai-do/tay', '50.0.0.6'); const hoi = ai.asks.flatMap(q => q.doan.map(y => y.t)); ok(x.html.includes('<p>' + CAU[1] + '</p>') && !hoi.includes(CAU[0]) && ai.asks.every(q => q.mau?.[0].goc === CAU[0] && q.mau[0].viet === CAU[1]), 'câu dịch tay được dùng thẳng, máy không phải dịch, chỉ nhận làm mẫu', [CAU, ai.asks.length]); ok(!hoi.some(t => /^(?:License|Contributing)$/.test(t)) && hoi.includes('Cheap plans') && x.ta === MOTA[1], 'tiêu đề quen thuộc tra từ điển, không nhờ máy', hoi); }
  x = await get('mota'); ok(Object.keys(x).filter(k => k !== 's').join() === 'ai-do/tay' && x['ai-do/tay'] === MOTA[1], 'mô tả bảng xếp hạng: câu dịch tay có ngay, câu chưa dịch thì trống', x);
  x = await get('dichnen'); ok(x.con === 0 && x.dich === 0 && x.hay === 1 && x.mota === 6, 'dịch nền: app đã dịch thì cho mô hình hay dịch lại, kèm mô tả bảng xếp hạng', x); x = await get('dichnen'); ok(x.hay === 0 && x.mota === 0, 'lượt sau không làm lại việc đã xong', x);
  x = await get('mota'); ok(x['ai-do/moi-ra'] === 'VI Fresh tool for cleaning folders ạ' && !x['zed-industries/zed'], 'mô tả bảng xếp hạng bằng tiếng Việt', x); ok(x['ai-do/cung-dau'] === 'VI Stubborn line that stays in English for the first time ạ', 'mô tả còn nguyên tiếng Anh thì được nhắc dịch lại', x['ai-do/cung-dau']);
  { const r = await fetch(url + '/repo/ai-do/hay-ho/'), t = await r.text(); ok(r.status === 200 && t.includes('<title>hay-ho | Kiến Tha</title>') && t.includes('og:description" content="VI A tool that sorts photos by color ạ"') && t.includes('opengraph.githubassets.com/1/ai-do/hay-ho') && t.includes('noindex'), 'trang repo: chia sẻ có tên, mô tả, ảnh riêng', t.slice(0, 900)); ok(['id="duong">ai-do/hay-ho<', 'id="hub" href="https://github.com/ai-do/hay-ho"', 'href="https://github.com/ai-do/hay-ho/releases"', 'src="https://github.com/ai-do.png?size=176"', 'data-repo="ai-do/hay-ho"', 'og:image:alt" content="hay-ho"'].every(s => t.includes(s)), 'trang repo: máy chủ điền sẵn tên, link, ảnh để trang không nhảy', t.match(/<div class="app-head">[\s\S]{0,600}/)?.[0]); const k = await fetch(url + '/repo/ai-do/khong-phep/').then(r => r.text()); ok(k.includes('id="mo-ta">No license here</p>') && k.includes('id="ngung" hidden'), 'trang repo: chưa có bài dịch thì điền câu mô tả trong danh sách', k.match(/id="mo-ta">[^<]*/)?.[0]); const z = await fetch(url + '/repo/zed-industries/zed/', { redirect: 'manual' }); ok(z.status === 308 && z.headers.get('location') === '/app/zed/', 'repo đã có trong kho thì chuyển sang trang app', z.status); }
  { const k = 'goc:zed-industries/zed', cu = (await peek(k)).v, o = JSON.parse(brotliDecompressSync(Buffer.from(cu, 'base64'))), n = ai.docs; o.v = DICH.CHECKED - 1; o.d = o.d.map((x, i) => (/shortens itself/.test(o.u[i]) ? 'VI danh sách gồm đỏ, cam và nhiều màu khác nữa đều được hỗ trợ đầy đủ' : x ?? 'VI ' + o.u[i])); o.k = o.k.replaceAll('luoi-anh', 'ten-cu'); const v = brotliCompressSync(JSON.stringify(o)).toString('base64'); if (pg) await pg.query("update kho set v = $2 where k = $1", [k, v]); else db.set(k, v); x = await goc('zed-industries/zed'); ok(!x.html.includes('ten-cu') && /luoi-anh/.test(x.html) && x.vi && !x.can && ai.docs === n && /đỏ, cam và nhiều màu/.test(x.html), 'đổi cách đọc trang thì người mở thấy ngay bản mới, câu yếu tạm giữ', [x.vi, x.can, ai.docs - n]); if (pg) await pg.query("delete from kho where k like 'goc-xong:%'"); else for (const z of db.keys()) if (z.startsWith('goc-xong:')) db.delete(z); x = await get('dichnen'); const y = await goc('zed-industries/zed'); ok(x.dich === 1 && ai.docs - n <= 2 && /violet and 1234 more/.test(y.html) && !/đỏ, cam/.test(y.html), 'dịch nền chỉ dịch lại câu yếu', [x, ai.docs - n]); }
  if (pg) { await pg.query("update kho set s = 1 where k like 'goc-xong:%'"); readme.extra = '\n## New part\n\nA brand new paragraph here.\n'; const n = ai.docs; x = await get('dichnen'); ok(x.xem === 1 && ai.docs - n <= 3, 'trang gốc sửa thì chỉ dịch thêm phần mới', [x, ai.docs - n]); x = await goc('zed-industries/zed'); ok(/VI A brand new paragraph here/.test(x.html) && /VI Zed is a/.test(x.html), 'bản dịch cũ vẫn giữ'); readme.extra = '';
    const old = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), stale = () => pg.query("update kho set s = 1 where k like 'goc-xong:%'"), open1 = async k => JSON.parse(brotliDecompressSync(Buffer.from((await peek(k)).v, 'base64'))), put = async (k, more) => pg.query('update kho set v = $2 where k = $1', [k, brotliCompressSync(JSON.stringify({ ...(await open1(k)), ...more })).toString('base64')]), Z = 'goc:zed-industries/zed';
    await stale(); x = await get('dichnen'); ok(x.moi === 1, 'báo số trang vừa cập nhật theo trang gốc', x); await put(Z, { at: old(5) }); await stale(); { const cu = (await peek(Z)).v, n = readme.calls, m = ai.docs; x = await get('dichnen'); const y = await goc('zed-industries/zed'); ok(x.xem === 1 && !x.moi && readme.calls - n === 1 && ai.docs === m && (await peek(Z)).v === cu && y.luc === old(0), 'trang gốc không đổi: chỉ tải một lần, không dịch lại, ngày hiện cho người đọc là hôm nay', [x, readme.calls - n, ai.docs - m, y.luc]); }
    await put(Z, { at: old(40) }); await stale(); x = await get('dichnen'); ok(x.xem === 1 && (await open1(Z)).at === old(0), 'bản cất đã lâu thì cất lại với ngày mới', x);
    { const k = 'goc:ai-do/hay-ho', n = ai.docs; await put(k, { at: old(3) }); readme.extra = '\n## New part\n\nA brand new paragraph here.\n'; x = await goc('ai-do/hay-ho'); ok(!x.can && !/brand new/.test(x.html) && x.luc === old(3), 'repo ngoài kho mới đọc ba ngày trước thì dùng bản cất', x.luc); await put(k, { at: old(8) }); x = await goc('ai-do/hay-ho'); ok(x.can && /<p>A brand new paragraph here/.test(x.html) && /VI Zed is a/.test(x.html) && ai.docs === n, 'quá một tuần thì đọc lại trang gốc, câu đã dịch vẫn giữ', [x.can, x.luc]); readme.extra = ''; }
    readme.extra = '\n' + CAU[0] + '\n'; await pg.query('delete from kho where k = $1', [Z]); x = await goc('zed-industries/zed'); ok(x.vi && x.can && x.html.includes(CAU[1]) && /Zed is a <strong>fast/.test(x.html), 'app mới vào kho: câu dịch tay hiện ngay, phần còn lại chờ máy', [x.vi, x.can]); readme.extra = ''; }
  ok(!(await dump()).includes('50.0.0.'), 'đọc trang gốc không lưu địa chỉ mạng');
  // Đếm lượt xem
  const xem = (b, ip = '20.0.0.1', ua = 'Mozilla/5.0 Chrome/143') => post('xem', b, { 'x-forwarded-for': ip, 'user-agent': ua }), ngay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), dem = async (f, k = 'xem:') => { const v = await peek(k + ngay, f); return Number(v?.s ?? v?.v ?? 0); };
  await xem({ x: ['/', '/app/zed/', '/app/zed/'], moi: true, lai: false, tu: 'google' }); await xem({ x: ['/cai-nhieu/', '/app/khong-co-that/', '/../../etc'], moi: true, lai: true, tu: 'trang-la-hoac' }, '20.0.0.2'); await xem({ x: ['/en/app/rustdesk/'], moi: false });
  ok(await dem('nguoi') === 2 && await dem('xem') === 5 && await dem('lai') === 1 && await dem('tu:google') === 1 && await dem('tu:khac') === 1, 'đếm khách, lượt xem, khách quay lại, nguồn', [await dem('nguoi'), await dem('xem')]);
  ok(await dem('zed', 'xemt:') === 2 && await dem('/cai-nhieu/', 'xemt:') === 1 && !(await dump()).includes('khong-co-that'), 'đếm từng trang, bỏ trang không có thật'); ok(await dem('rustdesk', 'xemt:') === 1 && await dem('en') === 1, 'trang app tiếng Anh tính chung cho app, có đếm riêng lượt tiếng Anh');
  await xem({ x: ['/'], moi: true, tu: 'google' }, '20.0.0.3', 'Googlebot/2.1'); await xem({ x: 'hỏng', moi: true }, '20.0.0.4'); ok(await dem('nguoi') === 2, 'bot và dữ liệu hỏng không được tính');
  x = await post('xem', { x: ['/'], moi: true }, { origin: 'https://trang-khac.com' }); ok(x.s === 403 && await dem('nguoi') === 2, 'trang khác không bơm số được', x);
  for (let i = 0; i < 60; i++) await xem({ x: ['/'], moi: true, tu: 'zalo' }, '20.0.0.9'); ok(await dem('nguoi') === 42, 'một mạng gửi dồn dập thì chỉ tính 40 lần trong 10 phút', await dem('nguoi'));
  for (let i = 0; i < 60; i++) await xem({ x: ['/app/zed/'], moi: true, tu: 'thang' }, '21.0.0.' + i); const giu = await dem('nguoi'); ok(giu === 79, 'đông khách thì gom lại, không ghi kho dữ liệu từng lượt', giu);
  ok(!(await dump()).match(/20\.0\.0\.|21\.0\.0\./), 'đếm lượt xem không lưu địa chỉ mạng');
  // Báo cáo, cảnh báo, sao lưu
  const say = async t => { await T({ message: { text: t, from: { id: 77 } } }); return sent.at(-1); };
  x = await say('/baocao'); ok(/chạy bình thường/.test(x.text) && /xem lịch âm: 1 lần/.test(x.text) && /ai-do\/app-moi \(9\.100 sao\)/.test(x.text), 'báo cáo đủ phần', x.text);
  ok(/7 ngày qua: 79 khách/.test(x.text) && /Đến từ: /.test(x.text), 'báo cáo có lượt xem', x.text);
  ok(/Báo sai: 9 chỗ đang chờ/.test(x.text), 'báo cáo có số chỗ báo sai', x.text);
  x = await say('/luotxem'); ok(/Từng ngày:/.test(x.text) && /1\. Trang chủ: 41/.test(x.text) && /Zalo 40/.test(x.text) && x.text.length < 3500, 'xem riêng lượt xem', x.text);
  data.age = 30; x = await say('/baocao'); ok(/đã 30 giờ chưa cập nhật/.test(x.text), 'số liệu cũ thì cảnh báo', x.text);
  ai.down = true; x = await say('/baocao'); ok(/Gemini không trả lời/.test(x.text), 'Gemini hỏng thì cảnh báo', x.text); ai.down = false;
  const n2 = sent.length; x = await get('hangngay'); ok(x.xong && /Cần xem/.test(sent[n2]?.text), 'kiểm tra hằng ngày: có sự cố thì nhắn', sent[n2]);
  const n3 = sent.length; x = await get('hangngay'); ok(!x.xong && sent.length === n3, 'gọi lại trong ngày thì không nhắn nữa', x); data.age = 1;
  x = await say('/saoluu'); ok(pg ? /kho-app-rust-.*json/.test(x.file) && /xem lịch âm/.test(x.file) && !/"chu"|"ve:/.test(x.file) : /Chưa sao lưu/.test(x.text), 'sao lưu gửi vào Telegram, không kèm mã người duyệt', x);
  if (pg) { // Khôi phục bằng chính file bot vừa gửi, chạy đúng lệnh mà người dùng sẽ chạy
    const f = `${os.tmpdir()}/sao-luu-${process.pid}.json`, all = async () => JSON.stringify((await pg.query("select k, f, v, s from kho where k ~ '^(y:|phieu:[0-9]+$|dg:|can:|dem:|xem:)' order by k, f")).rows), cu = await all(), noi = [];
    const chay = (...a) => new Promise(ok => execFile(process.execPath, [fileURLToPath(new URL('khoi-phuc.mjs', import.meta.url)), f, ...a], { env: process.env }, (e, out, err) => { noi.push(out + err); ok({ ma: e ? 1 : 0, out: out + err }); }));
    fs.writeFileSync(f, x.file.match(/\{"luc"[\s\S]*\]\}/)[0]); await pg.query("delete from kho where k ~ '^(y:|phieu:|dg:)'");
    let r = await chay(); ok(!r.ma && /thiếu [1-9]/.test(r.out) && await all() !== cu, 'khôi phục: chưa thêm --ghi thì chỉ xem', r.out); r = await chay('--ghi'); ok(!r.ma && await all() === cu, 'khôi phục: mất ý tưởng, phiếu, đánh giá thì lấy lại đủ', r.out);
    await pg.query("update kho set v = '999' where k like 'dem:%'"); const moi = await all(); await chay('--ghi'); ok(await all() === moi, 'khôi phục: dòng đang có thì giữ nguyên'); r = await chay('--ghi', '--de'); ok(!r.ma && await all() === cu, 'khôi phục: thêm --de thì thay bằng bản sao lưu', r.out);
    fs.writeFileSync(f, '{"rows":[{"k":"chu","f":"","v":"666","s":null}]}'); r = await chay('--ghi', '--de'); ok(r.ma && /dòng lạ/.test(r.out) && (await peek('chu')).v !== '666', 'khôi phục: file lạ thì từ chối', r.out); ok(!/thu:thu@/.test(noi.join()), 'khôi phục: không in khóa ra màn hình'); fs.rmSync(f); }
  x = await say('/tatbao'); ok(/Đã tắt/.test(x.text) && (await peek('tatbao')), 'tắt báo cáo'); x = await say('/batbao'); ok(/Đã bật/.test(x.text) && !(await peek('tatbao')), 'bật lại báo cáo');
  const n4 = sent.length; await T({ message: { text: '/baocao', from: { id: 88 } } }); ok(sent.length === n4, 'người lạ không xem được báo cáo');
  x = await get('khong-co'); ok(x.s === 404, 'mục không có');
  console.log(bad ? `CÒN ${bad} LỖI` : 'TẤT CẢ ĐẠT'); process.exit(bad ? 1 : 0);
}
