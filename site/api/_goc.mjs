// Đọc trang gốc (README) của một dự án, lọc sạch, rồi tách thành khung HTML và từng đoạn chữ để dịch.
// Mọi thẻ và thuộc tính đều viết lại từ danh sách cho phép, nên mã lạ trong README không lọt vào trang.
import { createHash } from 'node:crypto';
import { marked, parseFragment } from './_thu-vien.mjs';

const RAWGIT = process.env.TEST_README_HOST || 'https://raw.githubusercontent.com';
const NAMES = ['README.md', 'readme.md', 'Readme.md', 'README.MD', '.github/README.md', 'docs/README.md', 'README.markdown', 'ReadMe.md'];
const LICENSES = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENSE-MIT', 'LICENSE-APACHE', 'COPYING', 'license', 'License', 'LICENCE', 'LICENSE_MIT', 'LICENSE.MIT', 'LICENSE-MIT.txt', 'LICENSE-APACHE-2.0', 'COPYING.md', 'LICENSES/MIT.txt', 'LICENSE.rst', 'LICENSE-GPL', 'LICENSE-AGPL', 'UNLICENSE', 'license.txt', 'License.txt', 'COPYRIGHT', 'LICENSE-CODE', 'LICENCE-MIT', 'license-mit', 'LICENSE-MIT.md', 'LICENSE-APACHE.md', 'LICENSES/Apache-2.0.txt', 'LICENSE_MIT_EVERYTHING_OUTSIDE_ANY_CARGO_APP_LIBRARY', 'LICENSE.TXT'];
export const LIMIT = 45000;   // trang quá dài thì cắt, còn lại đọc ở trang gốc

const get = async (repo, file) => { const r = await fetch(`${RAWGIT}/${repo}/HEAD/${file}`, { signal: AbortSignal.timeout(12000) }); if (r.status === 404) return null; if (!r.ok) throw new Error('GitHub ' + r.status); return r.text(); };
const first = async (repo, list) => { for (let i = 0; i < list.length; i += 4) { const got = await Promise.all(list.slice(i, i + 4).map(f => get(repo, f))), k = got.findIndex(x => x?.trim()); if (k >= 0) return { file: list[i + k], text: got[k], all: got }; } return null; };

// Nhận ra giấy phép qua lời văn. Không nhận ra, hoặc giấy phép không cho dịch và đăng lại, thì trả về rỗng.
export function licenseOf(t) {
  const s = t.replace(/[\s#*_>`-]+/g, ' ').trim(), top = s.slice(0, 700);
  // Lời văn GPL, MPL có nhắc tới giấy phép khác ở phía dưới, nên xét phần đầu trước.
  if (/PolyForm|NonCommercial|NoDerivatives|Source Available License|All rights reserved except/i.test(top)) return '';
  const h = top.match(/GNU AFFERO GENERAL|GNU LESSER GENERAL|GNU LIBRARY GENERAL|GNU GENERAL PUBLIC LICENSE Version 2|GNU GENERAL PUBLIC LICENSE|Mozilla Public License|European Union Public Licence/i)?.[0].toLowerCase();
  if (h) return h.includes('affero') ? 'AGPL-3.0' : /lesser|library/.test(h) ? 'LGPL' : h.endsWith('version 2') ? 'GPL-2.0' : h.startsWith('gnu') ? 'GPL-3.0' : h[0] === 'm' ? 'MPL-2.0' : 'EUPL-1.2';
  if (/Business Source License 1\.1/i.test(s)) return 'BUSL-1.1';
  if (/Elastic License/i.test(s) && /derivative works/i.test(s)) return 'Elastic-2.0';
  if (/Functional Source License/i.test(s)) return 'FSL';
  if (/GNU AFFERO GENERAL PUBLIC LICENSE/i.test(s)) return 'AGPL-3.0';
  if (/GNU LESSER GENERAL PUBLIC LICENSE/i.test(s) && !/GNU GENERAL PUBLIC LICENSE Version/i.test(s)) return 'LGPL';
  if (/GNU GENERAL PUBLIC LICENSE Version 2/i.test(s)) return 'GPL-2.0';
  if (/GNU GENERAL PUBLIC LICENSE/i.test(s)) return 'GPL-3.0';
  if (/Apache License,? (?:Version )?2\.0|Apache License Version 2\.0|www\.apache\.org\/licenses\/LICENSE-2\.0/i.test(s)) return 'Apache-2.0';
  if (/Permission is hereby granted, free of charge, to any person/i.test(s)) return /The name of the|Boost Software/i.test(s) && /Boost/i.test(s) ? 'BSL-1.0' : 'MIT';
  if (/Permission to use, copy, modify, and(?:\/or)? distribute this software/i.test(s)) return 'ISC';
  if (/Redistribution and use in source and binary forms/i.test(s)) return 'BSD';
  if (/Mozilla Public License/i.test(s)) return 'MPL-2.0';
  if (/This is free and unencumbered software released into the public domain/i.test(s)) return 'Unlicense';
  if (/CC0 1\.0 Universal/i.test(s)) return 'CC0-1.0';
  if (/European Union Public Licence/i.test(s)) return 'EUPL-1.2';
  if (/Open Software License/i.test(s)) return 'OSL-3.0';
  if (/This software is provided .as.is., without any express or implied warranty/i.test(s)) return 'Zlib';
  if (/Attribution(?: ShareAlike)? 4\.0 International/i.test(s) && !/NonCommercial|NoDerivatives/i.test(s)) return 'CC-BY-4.0';
  if (/\bMIT license\b/i.test(s) && s.length < 4000 || /itself is MIT licensed/i.test(top)) return 'MIT';
  if (/\bMIT\b/.test(s) && /\bApache/i.test(s) && s.length < 4000) return 'MIT hoặc Apache-2.0';
  return '';
}

// ---- Lọc ----
const NOISE = /shields\.io|badgen?\b|badge|codecov|contrib\.rocks|star-history|repobeats|trendshift|producthunt|opencollective|ko-fi|buymeacoffee|travis-ci|circleci|snyk\.io|coveralls|deps\.rs|isitmaintained|img\.crates|docs\.rs\/.*\.svg|komarev|visitor|hits\.|api\.netlify|discordapp\.com\/api|discord\.com\/api|weblate|gitpod|sonarcloud|tokei\.rs|repology|bestpractices|octicons|camo\.|avatars\d*\.githubusercontent|contributors-img|sponsors?\.(?:svg|png)|patreon/i;
// Ảnh chỉ tải từ GitHub, để không lộ địa chỉ của người đọc cho trang lạ. Khớp với img-src trong vercel.json.
const IMG_OK = /^https:\/\/(?:(?:raw|user-images|media|private-user-images|cloud)\.githubusercontent\.com|github\.com\/user-attachments\/assets|github\.com\/[\w.-]+\/[\w.-]+\/assets)\//;
const INLINE = new Set('a strong b em i code del s sub sup kbd br img span u small mark q abbr var samp tt input font picture ins cite'.split(' '));
const AS = { b: 'strong', i: 'em', del: 's', s: 's', strike: 's', tt: 'code', samp: 'code', var: 'code', strong: 'strong', em: 'em', sub: 'sub', sup: 'sup', kbd: 'kbd', mark: 'mark', u: 'u', small: 'small' };
const BLOCK = new Set('p ul ol li blockquote table thead tbody tr th td details summary dl dt dd figure figcaption'.split(' '));
const DROP = new Set('script style iframe object embed svg math form button select textarea video audio canvas template noscript link meta title base head map area'.split(' '));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const attr = (n, k) => n.attrs?.find(a => a.name === k)?.value;
const textOf = n => n.nodeName === '#text' ? n.value : (n.childNodes ?? []).map(textOf).join('');
const EMO = { warning: '⚠️', rocket: '🚀', star: '⭐', sparkles: '✨', zap: '⚡', fire: '🔥', bug: '🐛', bulb: '💡', book: '📖', books: '📚', memo: '📝', tada: '🎉', heart: '❤️', white_check_mark: '✅', heavy_check_mark: '✔️', x: '❌', construction: '🚧', package: '📦', gear: '⚙️', wrench: '🔧', hammer: '🔨', lock: '🔒', key: '🔑', computer: '💻', globe_with_meridians: '🌐', crab: '🦀', art: '🎨', information_source: 'ℹ️', question: '❓', point_right: '👉', thumbsup: '👍', '+1': '👍', mag: '🔍', link: '🔗', movie_camera: '🎥', camera: '📷', speech_balloon: '💬', handshake: '🤝', pray: '🙏', wave: '👋', eyes: '👀', shield: '🛡️', checkered_flag: '🏁', trophy: '🏆', octocat: '', wink: '😉', smile: '😄', smiley: '😃', grin: '😁', sunglasses: '😎', muscle: '💪', ok_hand: '👌', clap: '👏', penguin: '🐧', apple: '🍎', iphone: '📱', desktop_computer: '🖥️', floppy_disk: '💾', file_folder: '📁', open_file_folder: '📂', page_facing_up: '📄', clipboard: '📋', calendar: '📅', pushpin: '📌', email: '📧', envelope: '✉️', coffee: '☕', gift: '🎁', dart: '🎯', video_game: '🎮', musical_note: '🎵', headphones: '🎧', microphone: '🎤', loudspeaker: '📢', mega: '📣', boom: '💥', snowflake: '❄️', sunny: '☀️', cloud: '☁️', rainbow: '🌈', seedling: '🌱', whale: '🐳', test_tube: '🧪', brain: '🧠', robot: '🤖', keyboard: '⌨️', mag_right: '🔎', recycle: '♻️', stopwatch: '⏱️', electric_plug: '🔌', toolbox: '🧰', jigsaw: '🧩', world_map: '🗺️', no_entry: '⛔', heavy_plus_sign: '➕', arrow_right: '➡️', arrow_down: '⬇️', point_down: '👇', raised_hands: '🙌', heart_eyes: '😍', thinking: '🤔', blue_heart: '💙', green_heart: '💚', yellow_heart: '💛', purple_heart: '💜', hourglass: '⏳', bell: '🔔', chart_with_upwards_trend: '📈', triangular_flag_on_post: '🚩' };
const slug = s => s.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/\s/g, '-');
const LANGLINK = /(?:readme|docs?)[^\s"]*[._/-](?:[a-z]{2}(?:[-_][a-z]{2,4})?)(?:\.md|\/|$)|readme[._-][\w-]+\.md/i;
const ALERT = { NOTE: 'Ghi chú', TIP: 'Mẹo', IMPORTANT: 'Quan trọng', WARNING: 'Cảnh báo', CAUTION: 'Cẩn thận' };
const LETTERS = /\p{L}{2,}/u;

// Biến README thành { k: khung có chỗ trống, u: [đoạn chữ kèm thẻ số], t: [thẻ thật của từng đoạn] }.
export function parse(md, repo, file = 'README.md', name = '') {
  let named = false; const same = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const dir = file.includes('/') ? file.replace(/[^/]*$/, '') : '', u = [], t = []; let size = 0, cut = false;
  md = md.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/^\ufeff/, '').replace(/^---\n[\s\S]*?\n---\n/, '').replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .replace(/(^|[\s>(|])(:([a-z0-9_+]+):)(?=[\s<.,!|)]|$)/gm, (m, a, b, c) => (Object.hasOwn(EMO, c) ? a + EMO[c] : m));
  const root = parseFragment(marked.parse(md, { gfm: true, async: false }));
  const url = (h, img) => {
    h = String(h ?? '').trim().replace(/[\u0000-\u0020]/g, ''); if (!h) return '';
    if (/^\/\//.test(h)) h = 'https:' + h;
    if (/^[a-z][a-z0-9+.-]*:/i.test(h)) {
      if (!/^https?:/i.test(h)) return !img && /^mailto:[^\s"<>]+$/i.test(h) ? h : '';
      if (img) h = h.replace(/^http:/, 'https:').replace(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/(?:blob|raw)\//, 'https://raw.githubusercontent.com/$1/').replace(/^(https:\/\/raw\.githubusercontent\.com\/[^?]*)\?.*$/, '$1');
    } else {
      const p = []; for (const x of (h.startsWith('/') ? h : dir + h).replace(/[?].*$/, m => (img ? '' : m)).split('/')) if (x === '..') p.pop(); else if (x && x !== '.') p.push(x);
      h = (img ? `https://raw.githubusercontent.com/${repo}/HEAD/` : `https://github.com/${repo}/blob/HEAD/`) + p.join('/');
    }
    try { return new URL(h).href; } catch { return ''; }
  };
  const image = (n, cls = '') => {
    const src = url(attr(n, 'src'), true), alt = (attr(n, 'alt') ?? '').replace(/\s+/g, ' ').trim().slice(0, 160);
    if (!src || NOISE.test(attr(n, 'src')) || !IMG_OK.test(src)) return '';
    if (/#gh-dark-mode-only$/i.test(src)) cls = 'dem'; if (/#gh-light-mode-only$/i.test(src)) cls = 'ngay';
    const w = parseInt(attr(n, 'width') ?? '', 10), wide = !/%/.test(attr(n, 'width') ?? '') && w > 0 && w < 2000 ? ` width="${w}"` : '', h = parseInt(attr(n, 'height') ?? '', 10), tall = !wide && h > 0 && h < 1200 ? ` style="max-height:${h}px"` : '';
    return `<img src="${esc(src)}" alt="${esc(alt)}"${wide}${tall}${cls ? ` class="${cls}"` : ''} loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
  };
  // Ảnh để ở trang ngoài GitHub thì không tải thẳng, chỉ đưa link để người đọc tự mở.
  const outside = n => { const src = url(attr(n, 'src'), true); return src && !NOISE.test(src) && !IMG_OK.test(src) && /^https:/.test(src) && !(parseInt(attr(n, 'width') ?? attr(n, 'height') ?? '999', 10) < 60) ? `<a href="${esc(src)}" target="_blank" rel="noopener nofollow ugc">\u0004ANH\u0004</a>` : ''; };
  const picture = n => {
    const img = (n.childNodes ?? []).find(c => c.tagName === 'img'); if (!img) return '';
    const dark = (n.childNodes ?? []).find(c => c.tagName === 'source' && /dark/.test(attr(c, 'media') ?? '')), src = dark && (attr(dark, 'srcset') ?? '').split(/[\s,]/)[0];
    if (!src || src === attr(img, 'src')) return image(img);
    const b = image({ ...img, attrs: [...img.attrs.filter(a => a.name !== 'src'), { name: 'src', value: src }] }, 'dem'); return b ? image(img, 'ngay') + b : image(img);
  };
  // Một dãy chữ và thẻ nằm trong dòng thành một đoạn: <1>chữ đậm</1>, <2/> là thứ giữ nguyên như mã lệnh hay ảnh.
  const run = nodes => {
    const tags = []; let s = '', real = '';
    const put = html => { tags.push([html]); return `<${tags.length}/>`; };
    const walk = (l, link) => { let o = ''; for (const n of l) {
      if (n.nodeName === '#text') { o += n.value.replace(/\s+/g, ' ').replace(/<(\/?\d+\/?)>/g, '‹$1›'); real += n.value; continue; }
      const g = n.tagName; if (!g || DROP.has(g)) continue;
      if (g === 'br') { o += put('<br>'); continue; }
      if (g === 'img') { const h = image(n) || (link ? '' : outside(n)); if (h) o += put(h); continue; }
      if (g === 'picture') { const h = picture(n); if (h) o += put(h); continue; }
      if (g === 'input') { o += attr(n, 'type') === 'checkbox' ? (attr(n, 'checked') != null ? '☑ ' : '☐ ') : ''; continue; }
      if (g === 'code' || g === 'tt' || g === 'samp' || g === 'kbd') { const x = textOf(n); if (x.trim()) { o += put(`<${AS[g] ?? g}>${esc(x)}</${AS[g] ?? g}>`); } continue; }
      if (g === 'a') {
        const h = attr(n, 'href') ?? '', to = h.startsWith('#') ? '#g-' + esc(slug(decode(h.slice(1)))) : esc(url(h)), x = textOf(n).trim();
        if (/^https:\/\/github\.com\/(?:user-attachments\/assets|[\w.-]+\/[\w.-]+\/assets)\//.test(x)) { o += put(`<a href="${to}" target="_blank" rel="noopener nofollow ugc">▶ Video</a>`); continue; }
        if (link || !to || to === '#g-') { o += walk(n.childNodes, link); continue; }
        const k = tags.push(null), inner = walk(n.childNodes, true); if (!inner.trim()) { if (k === tags.length) tags.pop(); else tags[k - 1] = ['']; continue; }
        if (/^https?:\/\/\S+$/.test(inner)) { tags[k - 1] = [`<a href="${to}" target="_blank" rel="noopener nofollow ugc">${esc(inner)}</a>`]; o += `<${k}/>`; continue; }
        tags[k - 1] = [h.startsWith('#') ? `<a href="${to}">` : `<a href="${to}" target="_blank" rel="noopener nofollow ugc">`, '</a>']; o += `<${k}>${inner}</${k}>`; continue;
      }
      const w = AS[g]; if (!w) { o += walk(n.childNodes, link); continue; }
      const k = tags.push(null), inner = walk(n.childNodes, link); if (!inner.trim()) { if (k === tags.length) tags.pop(); else tags[k - 1] = ['']; continue; }
      tags[k - 1] = [`<${w}>`, `</${w}>`]; o += `<${k}>${inner}</${k}>`;
    } return o; };
    s = walk(nodes, false).replace(/\s+/g, ' ').trim();
    // Bỏ <br> thừa ở hai đầu, thường còn lại sau khi gỡ huy hiệu.
    for (let m; (m = s.match(/^<(\d+)\/>\s*|\s*<(\d+)\/>$/)) && tags[(m[1] ?? m[2]) - 1][0] === '<br>';) s = s.replace(m[0], '').trim();
    if (!s || !s.replace(/<\/?\d+\/?>|[\s|·•,\-–—/&]+/g, '') && !/<\d+\/>/.test(s)) return '';
    if (/^(?:[\s|·•-]|<\/?\d+\/?>)*$/.test(s) && !tags.some(x => x?.length === 1 && x[0] && x[0] !== '<br>')) return '';
    size += s.length; u.push(s); t.push(tags); return `\u0002${u.length - 1}\u0002`;
  };
  const decode = s => { try { return decodeURIComponent(s); } catch { return s; } };
  // Dòng chỉ toàn link sang README tiếng khác thì bỏ.
  const langs = n => { const a = []; (function f(x) { for (const c of x.childNodes ?? []) { if (c.tagName === 'a') a.push(c); f(c); } })(n); return a.length > 1 && a.filter(x => LANGLINK.test(attr(x, 'href') ?? '')).length >= a.length * .6 && textOf(n).length < 600; };
  const ids = new Map(), levels = []; (function f(n) { for (const c of n.childNodes ?? []) { if (/^h[1-6]$/.test(c.tagName ?? '')) levels.push(+c.tagName[1]); f(c); } })(root);
  const heads = [...new Set(levels)].sort(); if (levels.filter(x => x === heads[0]).length === 1 && heads.length > 1) heads.shift();
  const kids = (n, top) => {
    let out = '', line = []; const flush = () => { if (line.length) { const h = run(line); if (h) out += top ? `<p>${h}</p>` : h; line = []; } };
    for (const c of n.childNodes ?? []) {
      if (top && size > LIMIT) { cut = true; break; }
      if (c.nodeName === '#text' || INLINE.has(c.tagName)) {
        // Trình đọc HTML có thể bọc cả khối trong thẻ a hay span; gặp vậy thì đọc như khối.
        if (c.tagName && !/^(?:code|kbd|img|br|picture|input)$/.test(c.tagName) && hasBlock(c)) { flush(); out += kids(c, top); } else line.push(c); continue;
      }
      if (c.nodeName === '#comment' || DROP.has(c.tagName) || !c.tagName) continue;
      flush(); out += block(c, top);
    }
    flush(); return out;
  };
  const hasBlock = n => (n.childNodes ?? []).some(c => c.tagName && !DROP.has(c.tagName) && (!INLINE.has(c.tagName) || hasBlock(c)));
  const block = (n, top) => {
    const g = n.tagName;
    if (/^h[1-6]$/.test(g)) {
      const x = textOf(n).replace(/\s+/g, ' ').trim(), id = slug(x), k = ids.get(id) ?? 0; ids.set(id, k + 1);
      if (!named && /^h[12]$/.test(g)) { named = true; if (!x || [name, repo.split('/')[1]].some(y => same(y) === same(x))) return kidsImages(n); }   // tên dự án đã có ở đầu trang rồi
      const h = run(n.childNodes); if (!h) return ''; const lv = Math.min(5, 3 + Math.max(0, heads.indexOf(+g[1])));
      return `\u0003${lv}\u0003<h${lv} id="g-${esc(id + (k ? '-' + k : ''))}">${h}</h${lv}>`;
    }
    if (g === 'hr') return '';
    if (g === 'pre') { const x = textOf(n).replace(/\n+$/, ''); if (!x.trim()) return ''; size += x.length / 4; return `<pre><code>${esc(x.length > 6000 ? x.slice(0, 6000) + '\n…' : x)}</code></pre>`; }
    if ((g === 'p' || g === 'div' || g === 'center' || g === 'ul') && langs(n)) return '';
    if (g === 'blockquote') {
      const m = textOf(n).trim().match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);
      if (m) { (function f(x) { for (const c of x.childNodes ?? []) { if (c.nodeName === '#text' && /\[!\w+\]/.test(c.value)) { c.value = c.value.replace(/\[!\w+\]\s*/, ''); return true; } if (f(c)) return true; } })(n); const h = kids(n); return h ? `<blockquote class="luu-y ${m[1].toLowerCase()}"><p><b>\u0004${m[1].toUpperCase()}\u0004</b></p>${wrapP(h)}</blockquote>` : ''; }
      const h = kids(n); return h ? `<blockquote>${wrapP(h)}</blockquote>` : '';
    }
    if (g === 'table') { const h = kids(n); return h.replace(/<\/?\w+>/g, '').trim() ? `<div class="cuon" tabindex="0"><table>${h}</table></div>` : ''; }
    if (g === 'td' || g === 'th') { const h = kids(n), s = Math.min(20, parseInt(attr(n, 'colspan') ?? '1', 10) || 1); return `<${g}${s > 1 ? ` colspan="${s}"` : ''}>${h}</${g}>`; }
    if (g === 'tr') { const h = kids(n); return h.replace(/<\/?t[dh][^>]*>/g, '').trim() ? `<tr>${h}</tr>` : ''; }
    if (g === 'details') { const h = kids(n); return h ? `<details>${/<summary>/.test(h) ? h : '<summary>…</summary>' + h}</details>` : ''; }
    if (g === 'ol') { const h = kids(n), s = parseInt(attr(n, 'start') ?? '1', 10); return h ? `<ol${s > 1 && s < 1e4 ? ` start="${s}"` : ''}>${h}</ol>` : ''; }
    if (BLOCK.has(g)) { const h = kids(n); return h ? `<${g}>${h}</${g}>` : ''; }
    return kids(n, top);      // div, center, section… thì chỉ lấy ruột
  };
  const wrapP = h => (/^\u0002/.test(h) ? `<p>${h}</p>`.replace(/(\u0002\d+\u0002)(<(?:p|ul|ol|pre|div|blockquote))/, '$1</p>$2').replace(/<\/(ul|ol|pre|div|blockquote|p)><\/p>$/, '</$1>') : h);
  const kidsImages = n => { let o = ''; (function f(x) { for (const c of x.childNodes ?? []) { if (c.tagName === 'img') o += image(c); else if (c.tagName === 'picture') o += picture(c); else f(c); } })(n); return o ? `<p>${o}</p>` : ''; };
  let k = kids(root, true);
  // Tiêu đề không còn gì bên dưới (mục chỉ có huy hiệu, ảnh nhà tài trợ) thì bỏ, làm lại cho tới khi hết.
  for (let old; old !== k;) { old = k; k = k.replace(/\u0003(\d)\u0003<h\1[^>]*>\u0002\d+\u0002<\/h\1>(?=\u0003(\d)\u0003|$)/g, (m, a, b) => (b && +b > +a ? m : '')); }
  k = k.replace(/\u0003\d\u0003/g, '');
  const live = new Set([...k.matchAll(/\u0002(\d+)\u0002/g)].map(m => +m[1])), map = new Map([...live].map((x, i) => [x, i]));
  return { k: k.replace(/\u0002(\d+)\u0002/g, (m, i) => `\u0002${map.get(+i)}\u0002`), u: [...live].map(i => u[i]), t: [...live].map(i => t[i]), cut };
}

// ---- Dịch: kiểm tra và ghép lại ----
const TAG = /<(\/?)(\d+)(\/?)>/g, VIET = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi;
const bare = s => s.replace(TAG, ' ').replace(/https?:\S+/g, ' ');
export const isViet = s => (bare(s).match(VIET) ?? []).length > bare(s).length * .06;
// Đoạn chỉ có mã, số, tên riêng một chữ hay đã là tiếng Việt thì khỏi dịch.
export const needs = s => { const b = bare(s).trim(); return LETTERS.test(b) && !isViet(s) && !/^v?\d[\w.+-]*$/.test(b) && !(/^[\w.+#/-]+$/.test(b) && /[A-Z_.\d/]/.test(b.slice(1))); };
export function valid(src, out) {
  if (typeof out !== 'string' || !out.trim()) return false;
  const want = [...src.matchAll(TAG)].map(m => m[0]).sort().join(), got = [...out.matchAll(TAG)], open = [];
  if (got.map(m => m[0]).sort().join() !== want) return false;
  for (const [, c, n, s] of got) if (s) continue; else if (!c) open.push(n); else if (open.pop() !== n) return false;
  const a = bare(src).trim().length, b = bare(out).trim().length; return !open.length && (a < 25 ? b < 160 : b > a * .35 && b < a * 3.2);
}
const fill = (s, tags) => { let o = '', at = 0; for (const m of s.matchAll(TAG)) { o += esc(s.slice(at, m.index)); const x = tags[m[2] - 1]; if (x) o += m[1] ? x[1] ?? '' : x[0]; at = m.index + m[0].length; } return o + esc(s.slice(at)); };
export const render = (d, vi) => d.k.replace(/\u0002(\d+)\u0002/g, (m, i) => fill((vi && d.d?.[i]) || d.u[i], d.t[i])).replace(/\u0004(\w+)\u0004/g, (m, x) => (x === 'ANH' ? (vi ? 'Xem ảnh' : 'View image') : vi ? ALERT[x] : x[0] + x.slice(1).toLowerCase()));

export async function fetchDoc(repo, name) {
  const [me, lic] = await Promise.all([first(repo, NAMES), first(repo, LICENSES)]);
  if (!me) return { loi: 'khong-co' };
  // README là lối tắt: nội dung chỉ có đường dẫn tới tệp thật.
  if (/^[\w@./-]+\.(?:md|markdown)$/i.test(me.text.trim())) { const p = []; for (const x of (me.file.replace(/[^/]*$/, '') + me.text.trim()).split('/')) if (x === '..') p.pop(); else if (x && x !== '.') p.push(x); const t = await get(repo, p.join('/')); if (!t) return { loi: 'khong-co' }; me.text = t; me.file = p.join('/'); }
  let l = ''; for (const x of lic?.all ?? []) if (x && (l = licenseOf(x))) break;
  if (!l) for (const f of LICENSES) { if (l) break; if (lic && LICENSES.indexOf(f) <= LICENSES.indexOf(lic.file)) continue; const x = await get(repo, f).catch(() => null); if (x) l = licenseOf(x); }
  if (!l) return { loi: 'giay-phep' };
  const p = parse(me.text, repo, me.file, name ?? repo.split('/')[1]); if (!p.u.length) return { loi: 'khong-co' };
  return { v: 1, sha: createHash('sha256').update(me.text).digest('hex').slice(0, 16), lic: l, file: me.file, ...p };
}
