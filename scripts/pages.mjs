// Tạo trang riêng cho từng app vào site/app/, kèm sitemap.xml. Chạy trước khi đăng lên Netlify.
import fs from 'node:fs/promises';
const SITE = 'https://kho-app-rust.netlify.app', RAW = 'https://raw.githubusercontent.com/wwm100107-creator/kho-app-rust/main/site/data.json';
const root = new URL('../site/', import.meta.url), dir = new URL('app/', root);
const { generated, apps } = JSON.parse(await fs.readFile(new URL('data.json', root), 'utf8'));
const html = await fs.readFile(new URL('index.html', root), 'utf8');
const CATS = new Map([...html.match(/const CATS = \[([\s\S]*?)\n\];/)[1].matchAll(/\["(\w+)", "([^"]+)"/g)].map(m => [m[1], m[2]]));
const KIND = { gui: 'App có giao diện', cli: 'Công cụ dòng lệnh', server: 'Phần mềm máy chủ', lib: 'Thư viện, framework', os: 'Hệ điều hành, firmware' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = s => s ? s.split('-').reverse().join('/') : '';
const full = n => n.toLocaleString('vi-VN');
const okUrl = u => /^https:\/\/[^\s"'<>]+$/.test(u ?? '');
const okDl = a => a.dl && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\//.test(a.dl.url);
const STOP = new Set('và cho của bằng trong là có không một các viết rust cùng với từ được như trên máy thay để dùng nhiều ra tới khi'.split(' '));
const words = a => new Set(a.desc.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1 && !STOP.has(w)));

function similar(a) {
  const mine = words(a);
  return apps.filter(b => b !== a && b.cat === a.cat && !b.archived)
    .map(b => ({ b, s: [...words(b)].filter(w => mine.has(w)).length * 3 + (b.kind === a.kind ? 2 : 0) + Math.log10((b.stars ?? 0) + 1) / 2 }))
    .sort((x, y) => y.s - x.s).slice(0, 6).map(x => x.b);
}

function install(a) {
  const rel = `<a href="${esc(a.url)}/releases" rel="noopener">trang phát hành trên GitHub</a>`, read = `<a href="${esc(a.url)}#readme" rel="noopener">hướng dẫn trên GitHub</a>`;
  if (a.kind === 'lib') return `<p>Đây là thư viện dành cho lập trình viên, không phải app để cài. Xem cách thêm vào dự án ở ${read}.</p>`;
  if (a.kind === 'os') return `<p>Phần này không cài như app thông thường. Xem yêu cầu phần cứng và cách cài ở ${read}.</p>`;
  if (!okDl(a)) return `<p>Trang này chưa có link tải trực tiếp cho Windows. Xem cách cài ở ${read}${a.url.includes('github.com') ? ` hoặc tìm file ở ${rel}` : ''}.</p>`;
  const n = a.dl.name.toLowerCase(), steps = ['Bấm nút <b>Tải cho Windows</b> ở trên.'];
  if (/\.(zip|tar\.gz)$/.test(n)) {
    steps.push('Bấm chuột phải vào file vừa tải, chọn <b>Extract All</b> (Giải nén tất cả).');
    steps.push(a.kind === 'gui' ? 'Mở thư mục vừa giải nén rồi chạy file <code>.exe</code> bên trong.' : 'Mở terminal trong thư mục vừa giải nén, gõ tên file <code>.exe</code> bên trong kèm <code>--help</code> để xem cách dùng.');
  } else if (/\.msi$|setup|install/.test(n)) {
    steps.push('Mở file vừa tải và làm theo các bước cài đặt.');
    steps.push(a.kind === 'gui' ? `Mở ${esc(a.name)} từ menu Start.` : 'Mở một cửa sổ terminal mới rồi gõ tên lệnh để dùng.');
  } else steps.push(a.kind === 'gui' ? 'Mở file vừa tải để cài hoặc chạy app.' : 'Đặt file vào một thư mục, mở terminal ở đó rồi chạy file kèm <code>--help</code> để xem cách dùng.');
  return `<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <p class="note">Nếu Windows hiện cảnh báo SmartScreen, chỉ chạy tiếp khi bạn tin nguồn tải. Trang này không quét virus các file.</p>
      <p>Cần bản khác? Xem ${rel}.${a.os?.length ? ` Bản mới nhất có file cho ${a.os.join(', ')}.` : ''}</p>`;
}

const head = (title, desc, path) => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kho App Rust">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Be+Vietnam+Pro:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/app.css">`;

function page(a) {
  const cat = CATS.get(a.cat), path = `/app/${a.page}/`, short = a.desc.replace(/\.$/, '');
  const title = `${a.name}: ${short.length > 62 ? short.slice(0, 62).replace(/\s+\S*$/, '') + '…' : short}`;
  const desc = `${a.desc} ${okDl(a) ? 'Link tải cho Windows, cách cài' : 'Thông tin'} và các app tương tự.`;
  const ld = { '@context': 'https://schema.org', '@type': a.kind === 'lib' ? 'SoftwareSourceCode' : 'SoftwareApplication', name: a.name, description: a.desc, url: SITE + path, inLanguage: 'vi',
    ...(a.kind === 'lib' ? { codeRepository: a.url, programmingLanguage: 'Rust' } : { applicationCategory: cat, ...(a.os?.length ? { operatingSystem: a.os.join(', ') } : {}), ...(a.version ? { softwareVersion: a.version } : {}), ...(okDl(a) ? { downloadUrl: a.dl.url } : {}) }) };
  const facts = [['Loại', KIND[a.kind]], ['Nhóm', cat], ['Sao trên GitHub', a.stars == null ? '' : `<span id="stars">${full(a.stars)}</span>`], ['Cập nhật gần nhất', `<span id="updated">${day(a.updated)}</span>`],
    ['Phiên bản', a.version ? `<span id="version">${esc(a.version)}</span>` : ''], ['Bắt đầu từ', day(a.created)], ['Giấy phép', esc(a.license)], ['Trang chủ', okUrl(a.home) ? `<a href="${esc(a.home)}" rel="noopener nofollow">${esc(a.home.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : '']].filter(f => f[1]);
  return `${head(title, desc, path)}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<div class="wrap">
  <nav class="crumb" aria-label="Đường dẫn"><a href="/">Kho App Rust</a> <span>/</span> <a href="/app/#${a.cat}">${esc(cat)}</a></nav>
  <header>
    <h1>${esc(a.name)}</h1>
    <p class="lede">${esc(a.desc)}</p>
    ${a.archived ? '<p class="alert">Dự án này đã ngừng phát triển. Nên chọn app khác ở phần tương tự bên dưới.</p>' : ''}
    <div class="acts">
      ${okDl(a) ? `<a class="main" id="dl" href="${esc(a.dl.url)}" rel="noopener">Tải cho Windows</a>` : ''}
      <a class="alt" href="${esc(a.url)}" rel="noopener">Xem trên ${a.url.includes('github.com') ? 'GitHub' : 'GitLab'}</a>
      <button class="alt" id="save" type="button" data-repo="${esc(a.repo)}" aria-pressed="false">Lưu app</button>
    </div>
    ${okDl(a) ? `<p class="file" id="file">${esc(a.dl.name)} · ${Math.max(1, Math.round(a.dl.size / 1e6))} MB</p>` : ''}
  </header>
  <div class="cols">
    <main>
      <h2>Cách cài ${esc(a.name)}</h2>
      ${install(a)}
      ${a.about ? `<h2>Giới thiệu gốc của dự án</h2>\n      <blockquote lang="en">${esc(a.about)}</blockquote>` : ''}
    </main>
    <aside><h2>Thông tin</h2><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></aside>
  </div>
  <section><h2>App tương tự</h2><ul class="like">${similar(a).map(b => `<li><a href="/app/${b.page}/">${esc(b.name)}</a><p>${esc(b.desc)}</p></li>`).join('')}</ul></section>
  <footer><p>Số liệu lấy tự động từ GitHub, bản lưu ngày ${day(generated.slice(0, 10))}. Kho App Rust không phải trang chính thức của ${esc(a.name)}.</p><p><a href="/">Về trang chính</a> · <a href="/app/">Danh sách tất cả app</a></p></footer>
</div>
<script>window.APP = ${JSON.stringify({ repo: a.repo, raw: RAW, generated }).replace(/</g, '\\u003c')};</script>
<script src="/app.js" defer></script>
</body>
</html>
`;
}

const seen = new Map();
for (const a of apps) { if (!a.page || seen.has(a.page)) throw new Error(`Trùng địa chỉ trang: ${a.name} và ${seen.get(a.page)}`); seen.set(a.page, a.name); }
await fs.rm(dir, { recursive: true, force: true });
for (const a of apps) { const d = new URL(a.page + '/', dir); await fs.mkdir(d, { recursive: true }); await fs.writeFile(new URL('index.html', d), page(a)); }
const groups = [...CATS].map(([k, label]) => [k, label, apps.filter(a => a.cat === k).sort((a, b) => a.name.localeCompare(b.name))]);
await fs.writeFile(new URL('index.html', dir), `${head('Danh sách tất cả app Rust', `${apps.length} ứng dụng và công cụ viết bằng Rust, xếp theo nhóm, có mô tả tiếng Việt.`, '/app/')}
</head>
<body>
<div class="wrap">
  <nav class="crumb" aria-label="Đường dẫn"><a href="/">Kho App Rust</a></nav>
  <header><h1>Tất cả app</h1><p class="lede">${apps.length} ứng dụng và công cụ viết bằng Rust, xếp theo nhóm.</p></header>
  ${groups.map(([k, label, list]) => `<section id="${k}"><h2>${esc(label)}</h2><ul class="like">${list.map(b => `<li><a href="/app/${b.page}/">${esc(b.name)}</a><p>${esc(b.desc)}</p></li>`).join('')}</ul></section>`).join('\n  ')}
  <footer><p><a href="/">Về trang chính</a></p></footer>
</div>
</body>
</html>
`);
const today = generated.slice(0, 10);
await fs.writeFile(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/app/', ...apps.map(a => `/app/${a.page}/`)].map(p => `<url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`Đã tạo ${apps.length} trang app`);
