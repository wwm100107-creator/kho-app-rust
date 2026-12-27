// Đăng web: dựng trang, chạy mọi bài thử, đăng, rồi gọi thử web thật. Có bước nào sai thì dừng; đăng rồi mà web hỏng thì quay về bản trước.
//   node scripts/dang.mjs          cần các biến PLAYWRIGHT, CHROME, PGLITE như khi chạy bài thử
//   node scripts/dang.mjs --thu    chỉ thử, không đăng
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), SITE = 'https://kho-app-rust.vercel.app', t0 = Date.now();
const run = (cmd, args, { cwd = root, env = {}, shell = false } = {}) => new Promise(ok => { let out = ''; const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, shell, stdio: ['ignore', 'pipe', 'pipe'] }); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', code => ok({ code, out })); p.on('error', e => ok({ code: 1, out: e.message })); });
const node = (args, env) => run(process.execPath, args, { env }), stop = (why, out = '') => { console.error('DỪNG: ' + why + '\n' + out.split('\n').filter(l => /^SAI|CÒN|Error|error/.test(l)).slice(0, 15).join('\n')); process.exit(1); };
const say = s => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${s}`);

for (const d of ['site', 'site/api', 'scripts']) for (const f of fs.readdirSync(root + d)) if (/\.m?js$/.test(f)) { const r = await node(['--check', `${root}${d}/${f}`]); if (r.code) stop('sai cú pháp ' + f, r.out); }
let r = await node(['scripts/pages.mjs']); if (r.code) stop('dựng trang', r.out); say('đã dựng trang');
const { PGLITE, ...rest } = process.env, tests = [['máy chủ', ['scripts/thu.mjs']], ['máy chủ, Redis', ['scripts/thu.mjs'], { PGLITE: '' }], ['giao diện', ['scripts/thu-web.mjs']], ['ô tìm', ['scripts/thu-tim.mjs']], ['ô tìm tiếng Anh', ['scripts/thu-tim.mjs'], { NGON: 'en' }]];
for (const [i, x] of (await Promise.all(tests.map(t => node(t[1], t[2])))).entries()) if (x.code) { say('chạy lại riêng: ' + tests[i][0]); const y = await node(tests[i][1], tests[i][2]); if (y.code) stop('bài thử ' + tests[i][0], y.out); }   // có bài đo theo thời gian, dễ trượt khi máy đang bận nhiều việc
say('mọi bài thử đạt');
if (process.argv.includes('--thu')) process.exit(0);
if (fs.readdirSync(root + 'site').some(f => f.startsWith('.env'))) stop('có file .env trong site/');
const vercel = args => run('npx', ['--yes', 'vercel@latest', ...args, '--scope', 'uypham'], { cwd: root + 'site', shell: true });
const alive = async () => { const bad = []; for (const [p, want] of [['/', /Kho App Rust/], ['/app/zed/', /Zed/], ['/en/', /Kho App Rust/], ['/repo/ollama/ollama/', /ollama/], ['/api/kho/?v=trangthai&k=' + Date.now(), /"kho":true/], ['/api/kho/?v=ve', /"ve"/]]) { let fine = false; for (let i = 0; i < 4 && !fine; i++) { if (i) await new Promise(ok => setTimeout(ok, 2500)); fine = await fetch(SITE + p, { signal: AbortSignal.timeout(15000) }).then(async r => r.ok && want.test(await r.text())).catch(() => false); } if (!fine) bad.push(p); } return bad; };
r = await vercel(['deploy', '--prod', '--yes', '--archive=tgz']); if (r.code || !/"readyState": "READY"|ready/i.test(r.out)) stop('Vercel không nhận', r.out); say('đã đăng');
const bad = await alive(); if (bad.length) { const b = await vercel(['rollback', '--yes']); stop(`web hỏng ở ${bad.join(', ')}. ${b.code ? 'CHƯA quay về được bản trước, cần sửa tay ngay' : 'Đã quay về bản trước'}`, b.out); }
say('web thật chạy tốt');
