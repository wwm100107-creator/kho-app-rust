// Đọc trang gốc (README) của một dự án, lọc sạch, rồi tách thành khung HTML và từng đoạn chữ để dịch.
// Mọi thẻ và thuộc tính đều viết lại từ danh sách cho phép, nên mã lạ trong README không lọt vào trang.
import { createHash } from 'node:crypto';
import { marked, parseFragment } from './_thu-vien.mjs';
import { fromAdoc, fromRst } from './_dinh-dang.mjs';
import EMOJI from './_emoji.mjs';
import FIX from './_sua.mjs';
import { ALL, OWN, WORDS as KNOWN, key } from './_tay.mjs';

export const VERSION = 13;     // đổi cách đọc trang gốc thì tăng số này, máy đọc lại dần, đoạn nào đã dịch thì dùng lại
export const STYLE = 2;       // đổi cách dịch thì đặt bằng VERSION mới: bản dịch từ trước số này bị bỏ, dịch lại từ đầu

const RAWGIT = process.env.TEST_README_HOST || 'https://raw.githubusercontent.com';
const NAMES = ['README.md', 'readme.md', 'Readme.md', 'README.MD', '.github/README.md', 'docs/README.md', 'README.markdown', 'ReadMe.md', 'README.rst', 'README.adoc', 'README.asciidoc', 'README', 'README.txt', 'readme.txt', 'readme.rst', 'README.mkd'];
const IN_ENGLISH = ['README.en.md', 'README_EN.md', 'README_en.md', 'README-en.md', 'README-EN.md', 'docs/README_en.md', 'docs/README.en.md', 'README.en-US.md', 'README_en-US.md', 'docs/README_EN.md'];
const LICENSES = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENSE-MIT', 'LICENSE-APACHE', 'COPYING', 'license', 'License', 'LICENCE', 'LICENSE_MIT', 'LICENSE.MIT', 'LICENSE-MIT.txt', 'LICENSE-APACHE-2.0', 'COPYING.md', 'LICENSES/MIT.txt', 'LICENSE.rst', 'LICENSE-GPL', 'LICENSE-AGPL', 'UNLICENSE', 'license.txt', 'License.txt', 'COPYRIGHT', 'LICENSE-CODE', 'LICENCE-MIT', 'license-mit', 'LICENSE-MIT.md', 'LICENSE-APACHE.md', 'LICENSES/Apache-2.0.txt', 'LICENSE_MIT_EVERYTHING_OUTSIDE_ANY_CARGO_APP_LIBRARY', 'LICENSE.TXT'];
export const LIMIT = 90000;   // trang quá dài thì cắt, còn lại đọc ở trang gốc

const digest = s => createHash('sha256').update(s).digest('hex').slice(0, 16);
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
const NOISE = /shields\.io|badgen?\b|badge|codecov|contrib\.rocks|star-history|repobeats|trendshift|producthunt|opencollective|ko-fi|buymeacoffee|travis-ci|circleci|snyk\.io|coveralls|deps\.rs|isitmaintained|img\.crates|docs\.rs\/.*\.svg|komarev|visitor|hellogithub|liberapay|donat|hits\.|api\.netlify|discordapp\.com\/api|discord\.com\/api|weblate|gitpod|sonarcloud|tokei\.rs|repology|bestpractices|octicons|camo\.|avatars\d*\.githubusercontent|contributors-img|sponsors?\.(?:svg|png)|patreon/i;
// Ảnh ở GitHub thì tải thẳng (khớp với img-src trong vercel.json). Ảnh ở trang khác đi qua máy chủ của web (?v=anh), để trang lạ không biết ai đang đọc.
const IMG_OK = /^https:\/\/(?:(?:raw|user-images|media|private-user-images|cloud)\.githubusercontent\.com|github\.com\/user-attachments\/assets|github\.com\/[\w.-]+\/[\w.-]+\/assets)\//;
const VIDEO = /^https:\/\/(?:github\.com\/(?:user-attachments\/assets|[\w.-]+\/[\w.-]+\/assets)\/[\w/-]+|(?:raw|user-images|media)\.githubusercontent\.com\/\S+\.(?:mp4|mov|webm))$/;
// Mục dành cho người muốn tự build hay đóng góp: vẫn giữ đủ nhưng thu gọn, để người dùng thường đọc phần chính trước.
const DEV = /^[^\p{L}\p{N}]*(?:(?:how to |raw steps to |steps to )?(?:build|compil)(?:e|ing)?(?: (?:it|the app|yourself|locally|manually|instructions?|requirements?|guide|steps|prerequisites|and .*|from .*|on (?:linux|windows|mac ?os|unix|\w*bsd|ubuntu|debian|arch|fedora|nixos).*|for (?:linux|windows|mac ?os|android|ios|web|release|develop).*|with (?:docker|nix|cargo|cmake).*|release.*))*|develop(?:ment|ing)?(?: (?:setup|guide|environment|status|locally.*|and .*|instructions?|workflow|requirements?|prerequisites))*|(?:how to )?contribut.*|hacking.*|(?:running |run )?(?:the )?tests?(?:ing)?|(?:dual[- ])?licen[sc].*|sponsor.*|backers.*|donat.*|support (?:us|the project|this project|me|my work|development)|fund(?:ing|ers).*|acknowledge?ments?.*|credits?(?: .*)?|(?:special )?thanks.*|(?:our )?contributors.*|star(?:gazers)?(?: history| growth| us)|stargazers.*|code of conduct|security polic(?:y|ies)|reporting security.*|citation|cit(?:e|ing) .*|legal.*|trademarks?.*|(?:project|file|repo(?:sitory)?|code|directory) (?:structure|layout)|dependencies|releasing|release process|versioning.*|msrv.*|minimum (?:supported )?rust.*|changelog|translations?|translating.*|(?:package )?maintainers?|构建.*|开发.*|编译.*|贡献.*|许可.*|赞助.*|致谢|感谢.*|ライセンス)[^\p{L}\p{N}]*$/iu;
const SPONSOR = /sponsor|\bbackers?\b|promotion|advertis|paid partner|赞助|推广|广告|スポンサー/i, REFER = /[?&](?:aff|ref|referral|invite|inviter|via|promo|coupon|utm_[a-z]+)=|\/(?:aff|invite|referral|register)\b/i;
const SELL = /referral|commission|coupon|promo(?:tional|tion)? code|discount|\d+% off|free credits?|top[- ]?up|exclusive (?:offer|deal|discount)|sign up (?:via|through|using)|per month|annual billing|优惠|折扣|返利|佣金|注册|充值/gi;
const TOCNAME = /^[^\p{L}\p{N}]*(?:table of contents?|contents?|toc|on this page|目录|目次|index)$/iu;
const INLINE = new Set('a strong b em i code del s sub sup kbd br img span u small mark q abbr var samp tt input font picture ins cite'.split(' '));
const AS = { b: 'strong', i: 'em', del: 's', s: 's', strike: 's', tt: 'code', samp: 'code', var: 'code', strong: 'strong', em: 'em', sub: 'sub', sup: 'sup', kbd: 'kbd', mark: 'mark', u: 'u', small: 'small' };
const COMMENT = { '#': /(^|\s)#.*$/, '//': /(^|[^:])\/\/.*$/ }, HASH = /^(?:sh|bash|zsh|shell|console|fish|powershell|ps1|pwsh|toml|ya?ml|ini|conf|py(?:thon)?|rb|ruby|dockerfile|makefile|nix|r|perl|elixir)$/i, SLASH = /^(?:js|jsx|ts|tsx|javascript|typescript|rs|rust|go|c|cpp|c\+\+|cs|csharp|java|kt|kotlin|swift|php|scss|dart|zig|jsonc|proto)$/i;
// Tô mờ chú thích, tô màu chuỗi. Chỉ hai kiểu đó, làm nhiều dễ sai.
const paint = (code, lang) => { const mark = HASH.test(lang) ? '#' : SLASH.test(lang) ? '//' : ''; if (!mark) return esc(code); return code.split('\n').map(l => { let at = l.length; const inside = l.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, m => '\u0011'.repeat(m.length)), c = inside.match(COMMENT[mark]); if (c) at = c.index + c[1].length; let o = '', k = 0; for (const m of l.slice(0, at).matchAll(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g)) { o += esc(l.slice(k, m.index)) + '<i class="st">' + esc(m[0]) + '</i>'; k = m.index + m[0].length; } return o + esc(l.slice(k, at)) + (at < l.length ? '<i class="cm">' + esc(l.slice(at)) + '</i>' : ''); }).join('\n'); };
const BLOCK = new Set('p ul ol li blockquote table thead tbody tr th td details summary dl dt dd figure figcaption'.split(' '));
const DROP = new Set('script style iframe object embed svg math form button select textarea audio canvas template noscript link meta title base head map area'.split(' '));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const attr = (n, k) => n.attrs?.find(a => a.name === k)?.value;
const textOf = n => n.nodeName === '#text' ? n.value : (n.childNodes ?? []).map(textOf).join('');
const slug = s => s.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/\s/g, '-');
const LANGLINK = /(?:readme|docs?)[^\s"]*[._/-](?:[a-z]{2}(?:[-_][a-z]{2,4})?)(?:\.md|\/|$)|readme[._-][\w-]+\.md/i;
const ALERT = { NOTE: 'Ghi chú', TIP: 'Mẹo', IMPORTANT: 'Quan trọng', WARNING: 'Cảnh báo', CAUTION: 'Cẩn thận' };
const LETTERS = /\p{L}{2,}/u;

// Biến README thành { k: khung có chỗ trống, u: [đoạn chữ kèm thẻ số], t: [thẻ thật của từng đoạn] }.
export function parse(md, repo, file = 'README.md', name = '') {
  if (/\.(?:rst)$/i.test(file) || (/^readme$/i.test(file) && /\n[=\-~]{4,}\s*\n/.test(md) && /^\.\. |`_/m.test(md))) md = fromRst(md); else if (/\.(?:adoc|asciidoc)$/i.test(file)) md = fromAdoc(md); else if (/\.txt$|^readme$/i.test(file)) md = md.split(/\n{2,}/).map(x => (/^\s{2,}\S/.test(x) ? '```\n' + x + '\n```' : x)).join('\n\n');
  let named = false; const same = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const notes = [], dir = file.includes('/') ? file.replace(/[^/]*$/, '') : '', u = [], t = []; let size = 0, cut = false;
  md = md.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/^\ufeff/, '').replace(/^---\n[\s\S]*?\n---\n/, '').replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .replace(/^\[\^([\w-]+)\]:[ \t]*(.+(?:\n(?:[ \t]{2,}).+)*)/gm, (m, i, x) => { notes.push([i, x.replace(/\s+/g, ' ')]); return ''; })
    .replace(/(^|[\s>(|])(:([a-z0-9_+-]+):)(?=[\s<.,!|)\]:]|$)/gm, (m, a, b, c) => (EMOJI.has(c) ? a + EMOJI.get(c) : c === 'octocat' ? a : m));
  // HTML thụt lề sau dòng trống bị Markdown hiểu nhầm là đoạn mã: kéo sát lề lại. Chỉ làm ngoài khung mã và khi dòng trước cũng là HTML.
  { let fence = '', last = ''; md = md.split('\n').map((l, i, all) => { const f = l.match(/^\s*(`{3,}|~{3,})/)?.[1]; if (f && (!fence || (f[0] === fence[0] && f.length >= fence.length))) fence = fence ? '' : f; let o = l; if (!fence && /^(?: {4,}|\t+)<\/?(?:table|thead|tbody|tr|td|th|a|img|p|div|br|h[1-6]|picture|source|b|strong|i|em|sub|sup|span|details|summary|center|kbd|ul|ol|li|video)\b/i.test(l) && !all[i - 1]?.trim() && /(?:^\s*<|>\s*$)/.test(last)) o = l.trimStart(); if (l.trim()) last = l; return o; }).join('\n'); }
  if (notes.length) { const no = i => notes.findIndex(n => n[0] === i) + 1; md = md.replace(/\[\^([\w-]+)\]/g, (m, i) => (no(i) ? `<sup>[${no(i)}]</sup>` : m)) + '\n\n---\n\n' + notes.map(([, x], i) => `${i + 1}. ${x}`).join('\n'); }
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
  let mode = '';   // có dự án đánh dấu ảnh sáng, tối trên đường link bọc ngoài ảnh
  const image = (n, cls = mode) => {
    const src = url(attr(n, 'src'), true), alt = (attr(n, 'alt') ?? '').replace(/\s+/g, ' ').trim().slice(0, 160);
    if (!src || NOISE.test(attr(n, 'src')) || !/^https:/.test(src)) return '';
    const own = IMG_OK.test(src), cors = !own || /^https:\/\/raw\.githubusercontent\.com/.test(src) ? ' crossorigin="anonymous"' : '', pct = (attr(n, 'width') ?? '').match(/^(\d{1,3}(?:\.\d+)?)%$/)?.[1];
    if (/#gh-dark-mode-only$/i.test(src)) cls = 'nen-dem'; if (/#gh-light-mode-only$/i.test(src)) cls = 'nen-ngay';
    const w = parseInt(attr(n, 'width') ?? '', 10), wide = pct && pct < 100 ? ` style="width:${pct}%"` : !/%/.test(attr(n, 'width') ?? '') && w > 0 && w < 2000 ? ` width="${w}"` : '', h = parseInt(attr(n, 'height') ?? '', 10), tall = !wide && h > 0 && h < 1200 ? ` style="max-height:${h}px"` : '';
    return `<img src="${own ? esc(src) : `\u0005${Buffer.from(src).toString('base64url')}\u0005`}" alt="${esc(alt)}"${cors}${wide}${tall}${cls ? ` class="${cls}"` : ''} loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
  };
  const film = u => `<video src="${esc(u)}" controls preload="metadata" playsinline></video>`;
  const picture = n => {
    const img = (n.childNodes ?? []).find(c => c.tagName === 'img'); if (!img) return '';
    // Có dự án để ảnh nền tối làm mặc định và khai báo riêng ảnh nền sáng, có dự án làm ngược lại.
    const from = re => { const c = (n.childNodes ?? []).find(c => c.tagName === 'source' && re.test(attr(c, 'media') ?? '')); return c && (attr(c, 'srcset') ?? '').trim().split(/[\s,]/)[0]; }, own = attr(img, 'src'), night = from(/dark/) || own, noon = from(/light/) || own;
    if (night === noon) return image({ ...img, attrs: [...img.attrs.filter(a => a.name !== 'src'), { name: 'src', value: noon }] });
    const as = (src, cls) => image({ ...img, attrs: [...img.attrs.filter(a => a.name !== 'src'), { name: 'src', value: src }] }, cls), a = as(noon, 'nen-ngay'), b = as(night, 'nen-dem'); return a && b ? a + b : image(img);
  };
  // Một dãy chữ và thẻ nằm trong dòng thành một đoạn: <1>chữ đậm</1>, <2/> là thứ giữ nguyên như mã lệnh hay ảnh.
  const run = all => {
    // Dòng chỉ toàn link sang README tiếng khác, hoặc toàn link mục lục, thì bỏ riêng dòng đó.
    const rows = [[]]; for (const n of all) { rows.at(-1).push(n); if (n.tagName === 'br') rows.push([]); }
    const nodes = rows.length > 1 || all.length > 3 ? rows.filter(r => { const w = { childNodes: r }; return !langs(w) && !anchors(w); }).flat() : all;
    const tags = []; let s = '', real = '';
    const put = html => { tags.push([html]); return `<${tags.length}/>`; };
    const walk = (l, link) => { let o = ''; for (const n of l) {
      if (n.nodeName === '#text') { o += n.value.replace(/\s+/g, ' ').replace(/<(\/?\d+\/?)>/g, '‹$1›'); real += n.value; continue; }
      const g = n.tagName; if (!g || DROP.has(g)) continue;
      if (g === 'br') { o += put('<br>'); continue; }
      if (g === 'img') { const h = image(n); if (h) o += put(h); continue; }
      if (g === 'picture') { const h = picture(n); if (h) o += put(h); continue; }
      if (g === 'input') { o += attr(n, 'type') === 'checkbox' ? (attr(n, 'checked') != null ? '☑ ' : '☐ ') : ''; continue; }
      if (g === 'code' || g === 'tt' || g === 'samp' || g === 'kbd') { const x = textOf(n); if (x.trim()) { o += put(`<${AS[g] ?? g}>${esc(x)}</${AS[g] ?? g}>`); } continue; }
      if (g === 'a') {
        const h = attr(n, 'href') ?? '', to = h.startsWith('#') ? '#g-' + esc(slug(decode(h.slice(1)))) : esc(url(h)), x = textOf(n).trim();
        if (VIDEO.test(x) && VIDEO.test(url(h))) { o += put(film(url(h))); continue; }
        if (link || !to || to === '#g-') { o += walk(n.childNodes, link); continue; }
        mode = /#gh-dark-mode-only$/i.test(h) ? 'nen-dem' : /#gh-light-mode-only$/i.test(h) ? 'nen-ngay' : ''; const k = tags.push(null), body = walk(n.childNodes, true); mode = ''; const inner = body.replace(/^(?:\s*(<\d+\/>)\s*)$/, '$1'); if (!inner.trim()) { if (k === tags.length) tags.pop(); else tags[k - 1] = ['']; continue; }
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
  const TONGUE = /^[^\p{L}]*(?:english|chinese|简体中文|繁[體体]中文|中文|日本語|한국어|русский|español|français|deutsch|português|italiano|tiếng việt|türkçe|українська|polski|العربية|हिन्दी|bahasa indonesia|简体|繁體)[^\p{L}]*(?:\([^)]*\))?[^\p{L}]*$/iu;
  const langs = n => { const a = []; (function f(x) { for (const c of x.childNodes ?? []) { if (c.tagName === 'a') a.push(c); f(c); } })(n); return a.length > 0 && textOf(n).length < 600 && (a.every(x => TONGUE.test(textOf(x))) || (a.length > 1 && a.filter(x => LANGLINK.test(attr(x, 'href') ?? '')).length >= a.length * .6)); };
  const anchors = n => { let a = 0, h = 0, t = 0; (function f(x, inA) { for (const c of x.childNodes ?? []) { if (c.tagName === 'a') { a++; const y = attr(c, 'href') ?? ''; if (y.startsWith('#')) h++; f(c, true); } else if (c.nodeName === '#text') { if (!inA) t += c.value.replace(/[\s|·•,\-–—/&\d.()]+/g, '').length; } else f(c, inA); } })(n); return h >= 3 && h >= a * .85 && t < 12 + h * 4; };
  const ids = new Map(), levels = []; (function f(n) { for (const c of n.childNodes ?? []) { if (/^h[1-6]$/.test(c.tagName ?? '')) levels.push(+c.tagName[1]); f(c); } })(root);
  const heads = [...new Set(levels)].sort(); if (levels.filter(x => x === heads[0]).length === 1 && heads.length > 1) heads.shift();
  const kids = (n, top, para = top) => {   // para: bọc chữ rời thành đoạn, để hai khung div liền nhau không bị dính chữ
    let out = '', line = []; const flush = () => { if (line.length) { const h = run(line); if (h) out += para ? `<p>${h}</p>` : h; line = []; } };
    for (const c of n.childNodes ?? []) {
      if (top && size > LIMIT) { cut = true; break; }
      if (c.nodeName === '#text' || INLINE.has(c.tagName)) {
        // Trình đọc HTML có thể bọc cả khối trong thẻ a hay span; gặp vậy thì đọc như khối.
        if (c.tagName && !/^(?:code|kbd|img|br|picture|input)$/.test(c.tagName) && hasBlock(c)) { flush(); out += kids(c, top, true); } else line.push(c); continue;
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
      const h = run(n.childNodes); if (!h) return ''; const dev = DEV.test(x) ? 'd' : TOCNAME.test(x) ? 't' : 'n', lv = Math.min(5, 3 + Math.max(0, heads.indexOf(+g[1])));
      return `\u0003${lv}${dev}\u0003<h${lv}${g === 'h1' && levels.filter(z => z === 1).length === 1 ? ' class="ten-du-an"' : ''} id="g-${esc(id + (k ? '-' + k : ''))}">${h}</h${lv}>`;
    }
    if (g === 'hr') return '';
    if (g === 'pre') { const x = textOf(n).replace(/\n+$/, '').replace(/^\n+/, ''), lang = (attr((n.childNodes ?? []).find(c => c.tagName === 'code') ?? n, 'class') ?? '').match(/language-([\w+#-]+)/)?.[1] ?? ''; if (!x.trim()) return ''; size += x.length / 4; const code = `<pre><code>${paint(x.length > 9000 ? x.slice(0, 9000) + '\n…' : x, lang)}</code></pre>`; return lang === 'mermaid' ? `<details><summary>\u0004SODO\u0004</summary>${code}</details>` : code; }
    if (g === 'video') { const s = url(attr(n, 'src') ?? attr((n.childNodes ?? []).find(c => c.tagName === 'source') ?? n, 'src'), true); return VIDEO.test(s) ? `<p>${film(s)}</p>` : ''; }
    // Cả đoạn chỉ có một lệnh thì hiện như khung lệnh, để dễ chép và không bị ngắt dòng.
    if (g === 'p') { const real = (n.childNodes ?? []).filter(c => c.nodeName !== '#text' || c.value.trim()); if (real.length === 1 && real[0].tagName === 'code' && /\s/.test(textOf(real[0]).trim())) { const x = textOf(real[0]).trim(); return `<pre><code>${esc(x)}</code></pre>`; } }
    // Mục lục viết tay toàn link trong trang thì bỏ, web đã có mục lục riêng.
    if ((g === 'ul' || g === 'ol' || g === 'p') && anchors(n)) return '';
    if ((g === 'p' || g === 'div' || g === 'center' || g === 'ul') && langs(n)) return '';
    if (g === 'blockquote') {
      const m = textOf(n).trim().match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);
      if (m) { (function f(x) { for (const c of x.childNodes ?? []) { if (c.nodeName === '#text' && /\[!\w+\]/.test(c.value)) { c.value = c.value.replace(/\[!\w+\]\s*/, ''); return true; } if (f(c)) return true; } })(n); const h = kids(n); return h ? `<blockquote class="luu-y ${m[1].toLowerCase()}"><p><b>\u0004${m[1].toUpperCase()}\u0004</b></p>${wrapP(h)}</blockquote>` : ''; }
      const h = kids(n); return h ? `<blockquote>${wrapP(h)}</blockquote>` : '';
    }
    if (g === 'table') { const h = kids(n); if (!h.replace(/<\/?\w+>/g, '').trim()) return ''; const lay = /<(?:h\d|ul|ol|p|pre|blockquote)\b/.test(h); return `<div class="cuon${lay ? ' xep' : ''}"${lay ? '' : ' tabindex="0"'}><table>${h}</table></div>`; }   // bảng dùng để dàn trang thì trên điện thoại xếp thành một cột
    if (g === 'td' || g === 'th') { const h = kids(n), s = Math.min(20, parseInt(attr(n, 'colspan') ?? '1', 10) || 1); return `<${g}${s > 1 ? ` colspan="${s}"` : ''}>${h}</${g}>`; }
    if (g === 'tr') { const h = kids(n); return h.replace(/<\/?t[dh][^>]*>/g, '').trim() ? `<tr>${h}</tr>` : ''; }
    if (g === 'details') { const h = kids(n); return h ? `<details>${/<summary>/.test(h) ? h : '<summary>…</summary>' + h}</details>` : ''; }
    if (g === 'ol') { const h = kids(n), s = parseInt(attr(n, 'start') ?? '1', 10); return h ? `<ol${s > 1 && s < 1e4 ? ` start="${s}"` : ''}>${h}</ol>` : ''; }
    if (BLOCK.has(g)) { const h = kids(n); return h ? `<${g}>${h}</${g}>` : ''; }
    return kids(n, top, true);      // div, center, section… thì chỉ lấy ruột
  };
  const wrapP = h => (/^\u0002/.test(h) ? `<p>${h}</p>`.replace(/(\u0002\d+\u0002)(<(?:p|ul|ol|pre|div|blockquote))/, '$1</p>$2').replace(/<\/(ul|ol|pre|div|blockquote|p)><\/p>$/, '</$1>') : h);
  const kidsImages = n => { let o = ''; (function f(x) { for (const c of x.childNodes ?? []) { if (c.tagName === 'img') o += image(c); else if (c.tagName === 'picture') o += picture(c); else { const h = c.tagName === 'a' ? attr(c, 'href') ?? '' : ''; if (h) mode = /#gh-dark-mode-only$/i.test(h) ? 'nen-dem' : /#gh-light-mode-only$/i.test(h) ? 'nen-ngay' : ''; f(c); if (h) mode = ''; } } })(n); return o ? `<p>${o}</p>` : ''; };
  let k = kids(root, true);
  // Tiêu đề không còn gì bên dưới (mục chỉ có huy hiệu, ảnh nhà tài trợ) thì bỏ, làm lại cho tới khi hết.
  k = k.replace(/<details><summary>(?:(?!<\/summary>).)*<\/summary>\s*<\/details>/g, '');
  for (let old; old !== k;) { old = k; k = k.replace(/\u0003(\d)[ndt]\u0003<h\1[^>]*>\u0002\d+\u0002<\/h\1>(?=\u0003(\d)[ndt]\u0003|$)/g, (m, a, b) => (b && +b > +a ? m : '')); }
  // Chia theo tiêu đề ngoài cùng, mục dành cho lập trình viên thì gói vào khung bấm để mở.
  const parts = k.split(/(?=\u0003\d[ndt]\u0003)/).map(s => { const m = s.match(/^\u0003(\d)([ndt])\u0003(<h\d[^>]*>\u0002\d+\u0002<\/h\d>)([\s\S]*)$/); return m ? { lv: +m[1], dev: m[2] === 'd', h: m[3], b: m[4] } : { lv: 0, b: s }; });
  // Mục mời mua, mã giảm giá, link hoa hồng: thu gọn và ghi rõ là của dự án, vì Kiến Tha không quảng cáo.
  const deep = x => { let n = 0, low = 0; for (const m of x.matchAll(/<(\/?)(?:details|div|table|ul|ol|li|blockquote|tr|td|th|p|tbody|thead)\b[^>]*>/g)) { n += m[1] ? -1 : 1; if (n < low) low = n; } return [n, low]; };
  const words = x => [...x.matchAll(/\u0002(\d+)\u0002/g)].map(m => u[+m[1]]).join(' \n '), links = x => [...x.matchAll(/\u0002(\d+)\u0002/g)].flatMap(m => t[+m[1]].map(z => z?.[0]?.match(/^<a href="([^"]+)"/)?.[1]).filter(Boolean));
  const ad = p => { if (SPONSOR.test(words(p.h))) return true; const long = words(p.b).length; if (/ten-du-an/.test(p.h) || p.nth < 2 || long > 4000) return false; const w = new Set((words(p.b).match(SELL) ?? []).map(z => z.toLowerCase())).size; return w >= 3 || (w >= 1 && long < 1500 && links(p.b).some(z => REFER.test(z) && !/^https:\/\/github\.com/.test(z))); };
  k = ''; let depth = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]; if (!p.h) { k += p.b; depth += deep(p.b)[0]; continue; }
    let b = p.b, j = i + 1; for (; j < parts.length && parts[j].lv > p.lv; j++) b += parts[j].h + parts[j].b;
    const [end, low] = deep(b), whole = !depth && !end && !low, sell = whole && ad({ h: p.h, b, nth: parts.slice(0, i).filter(z => z.h && !/ten-du-an/.test(z.h)).length });
    if (!whole || !(p.dev || sell)) { k += p.h + p.b; depth += deep(p.b)[0]; continue; }
    k += `<details class="phu"><summary>${p.h}</summary>${sell ? '<p class="tai-tro">\u0004TAITRO\u0004</p>' : ''}${b}</details>`; i = j - 1;
  }
  // Từ hai ảnh lớn đứng liền nhau thì xếp thành lưới.
  const big = i => { const m = t[i], bare = u[i].replace(/<\/?\d+\/?>|\s/g, ''); if (bare) return 0; return m.filter(x => x?.length === 1 && /^<img/.test(x[0]) && !/ width="(?:\d|\d\d|1\d\d|2[0-4]\d)"|max-height:(?:\d|\d\d|1\d\d)px|width:[1-2]?\d(?:\.\d+)?%/.test(x[0]) && !/class="nen-dem"/.test(x[0])).length; };
  k = k.replace(/(?:<p>\u0002\d+\u0002<\/p>)+/g, m => { const l = [...m.matchAll(/\u0002(\d+)\u0002/g)].map(x => +x[1]); let o = '', g = []; const end = () => { if (g.reduce((a, i) => a + big(i), 0) >= 2) o += `<div class="luoi-anh">${g.map(i => `<p>\u0002${i}\u0002</p>`).join('')}</div>`; else o += g.map(i => `<p>\u0002${i}\u0002</p>`).join(''); g = []; }; for (const i of l) if (big(i)) g.push(i); else { end(); o += `<p>\u0002${i}\u0002</p>`; } end(); return o; });
  // Link tới mục trong trang: tên mục viết hơi khác (emoji, dấu câu) thì dò gần đúng, không có mục đó thì bỏ link, giữ chữ.
  { const have = [...k.matchAll(/ id="g-([^"]*)"/g)].map(m => m[1]), bare = x => x.replace(/[^\p{L}\p{N}]/gu, ''), find = x => { if (have.includes(x)) return x; const b = bare(x); return b.length > 2 ? have.find(h => bare(h) === b) ?? have.find(h => bare(h).length > 3 && (b.endsWith(bare(h)) || bare(h).endsWith(b))) : undefined; };
    for (const list of t) for (const [n, x] of list.entries()) { const m = x?.[0]?.match(/^<a href="#g-([^"]*)">$/); if (!m) continue; const to = find(m[1]); list[n] = to == null ? ['', ''] : [`<a href="#g-${to}">`, '</a>']; } }
  const live = new Set([...k.matchAll(/\u0002(\d+)\u0002/g)].map(m => +m[1])), map = new Map([...live].map((x, i) => [x, i]));
  return { k: k.replace(/\u0002(\d+)\u0002/g, (m, i) => `\u0002${map.get(+i)}\u0002`), u: [...live].map(i => u[i]), t: [...live].map(i => t[i]), cut };
}

// ---- Dịch: kiểm tra và ghép lại ----
const TAG = /<(\/?)(\d+)(\/?)>/g, VIET = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi;
const bare = s => s.replace(TAG, ' ').replace(/https?:\S+/g, ' ');
export const isViet = s => (bare(s).match(VIET) ?? []).length > bare(s).length * .06;
// Đoạn chỉ có mã, số, tên riêng một chữ hay đã là tiếng Việt thì khỏi dịch.
export const needs = s => { const b = bare(s).trim(); return LETTERS.test(b) && !isViet(s) && !/^v?\d[\w.+-]*$/.test(b) && !(/^[\w.+#/-]+$/.test(b) && /[A-Z_.\d/]/.test(b.slice(1))); };
// Chữ Trung, Nhật, Hàn dồn nhiều nghĩa vào một ký tự: đổi ra độ dài tương đương rồi mới so, không thì câu dịch đúng cũng bị coi là quá dài.
const span = s => { const b = bare(s).trim(), n = r => (b.match(r) ?? []).length; return b.length + n(/[\u3400-\u9fff]/g) * 2 + n(/[\u3040-\u30ff\uac00-\ud7af]/g) * .8; };
export function valid(src, out) {
  if (typeof out !== 'string' || !out.trim()) return false;
  const want = [...src.matchAll(TAG)].map(m => m[0]).sort().join(), got = [...out.matchAll(TAG)], open = [];
  if (got.map(m => m[0]).sort().join() !== want) return false;
  for (const [, c, n, s] of got) if (s) continue; else if (!c) open.push(n); else if (open.pop() !== n) return false;
  const a = span(src), b = span(out); return !open.length && (a < 25 ? b < 160 : b > a * .35 && b < a * 3.2);
}
// Bỏ thẻ chữ đậm, nghiêng, gạch: đoạn nhiều thẻ quá thì mô hình hay làm rơi thẻ.
export const plainer = (s, tags) => s.replace(TAG, (m, c, n, x) => (x || /^<a /.test(tags[n - 1]?.[0] ?? '') ? m : ''));
// Câu đã dịch tay (content/dich/) thì luôn dùng câu đó. Tiêu đề, nút, nhãn bảng hay gặp thì tra từ điển chung, để mọi trang gọi giống nhau.
const SHELL = /^((?:<\d+\/?>|[^\p{L}\p{N}<`"“])*)([\s\S]*?)((?:<\/\d+>|<\d+\/>|[\s:：.!…→↗»])*)$/u;
const lookup = s => {
  if (s.length > 160) return; const m = s.match(SHELL), v = m?.[2] && KNOWN.get(m[2].toLowerCase().replace(/’/g, "'")); if (!v) return;
  return m[1] + (/[A-Z]{4}/.test(m[2]) && m[2] === m[2].toUpperCase() ? v.toUpperCase() : /^\p{Ll}/u.test(m[2]) && /^\p{Lu}\p{Ll}/u.test(v) ? v[0].toLowerCase() + v.slice(1) : v) + m[3];
};
export const byHand = (repo, s) => { const k = key(s), v = OWN[repo]?.[k] ?? ALL[k]; return v === '' ? s : v; };
export const ready = (repo, s) => byHand(repo, s) ?? lookup(s);
// Thống nhất từ ngữ với phần còn lại của web.
const NB = '(?<![\\p{L}\\p{N}_-])', NA = '(?![\\p{L}\\p{N}_-])', w = (a, b, f = 'gu') => [new RegExp(NB + '(?:' + a + ')' + NA, f), b];
// "Sử dụng" nói gọn là "dùng", trừ những cụm đã quen: hướng dẫn sử dụng, điều khoản sử dụng, mức sử dụng…
const KEEP = 'tái|lịch sử|hướng dẫn|điều khoản|điều kiện|chính sách|quyền|mức|mức độ|tỷ lệ|tỉ lệ|lượng|hạn mức|giới hạn|thống kê|phân tích|số liệu|dữ liệu|báo cáo|thông tin|tình trạng|tình hình|tần suất|thời gian|thời lượng|công suất|hiệu suất|nhu cầu|mục đích|phạm vi|chi phí|trường hợp|kịch bản|thói quen|rào cản|đồng bộ|đồng bộ hóa|theo dõi|đưa vào|qua|và|hoặc', USE = '(?<!(?:' + KEEP.split('|').map(x => '[' + x[0] + x[0].toUpperCase() + ']' + x.slice(1)).join('|') + ') )';
const WORDS = [w('(Người|người|Cách|cách|Việc|việc) sử dụng', '$1 dùng'), w(USE + 'sử dụng(?! (?:thương mại|cá nhân|hợp lý))', 'dùng'), [/^((?:<\d+>|\*\*)*)Sử dụng(?= \p{L})/u, '$1Dùng'], [/(?<=[.!?:] )Sử dụng(?= \p{L})/gu, 'Dùng'], w('giao diện người dùng', 'giao diện'), w('Giao diện người dùng', 'Giao diện'), w('Điều kiện tiên quyết', 'Cần chuẩn bị'), w('điều kiện tiên quyết', 'thứ cần chuẩn bị'), w('Tải xuống', 'Tải về'), w('tải xuống', 'tải về'), w('tệp(?: tin)?', 'file'), w('Tệp(?: tin)?', 'File'), [...w('kho lưu trữ(?! (?:đối tượng|dữ liệu|khóa|đám mây|file))', 'repo'), 'repo'], [...w('Kho lưu trữ(?! (?:đối tượng|dữ liệu|khóa|đám mây|file))', 'Repo'), 'repo'], [/(bức )?tường phí/g, 'khoản phí'], w('phiên bản sản xuất', 'bản chính thức'), [/(?<=các |những )phụ thuộc(?! vào)/g, 'gói phụ thuộc'],
  [/ một cách (dễ dàng|nhanh chóng|an toàn|tự động|hiệu quả|đơn giản|trực quan|tương tác|chính xác|linh hoạt|thông minh|rõ ràng|liền mạch|mượt mà|độc lập|trực tiếp|hoàn hảo|đáng tin cậy)/g, ' $1'], [/Vui lòng (\p{L})/gu, (m, c) => 'Hãy ' + c], [/ vui lòng /g, ' hãy '], [/hãy hãy/g, 'hãy'],
  w('(?:phần mềm|ứng dụng) khách(?! hàng)', 'app'), [...w('máy khách', 'client'), 'client'], [...w('(?<!quy |Quy )trình điều khiển(?! (?:từ xa|game|trò chơi|cuộc))', 'driver'), 'driver'], [...w('Trình điều khiển(?! (?:từ xa|game|trò chơi|cuộc))', 'Driver'), 'driver'], w('trình bao bọc', 'lớp bọc'), w('tìm kiếm mờ(?: \\(fuzzy(?: finder| search)?\\))?', 'tìm gần đúng'), w('Tìm kiếm mờ', 'Tìm gần đúng'), w('tất-cả-trong-một', 'tất cả trong một'), w('hộp cát', 'sandbox'), w('chìa khóa API', 'khóa API'), w('(?:các )?yêu cầu kéo(?: \\((?:pull request|PR)s?\\))?', 'pull request'), w('Hình ảnh (container|Docker)', 'Image $1'), w('hình ảnh (container|Docker)', 'image $1'), w('Ảnh (container|Docker)(?! Desktop)', 'Image $1'), w('ảnh (container|Docker)(?! Desktop)', 'image $1'), [/(^|[.!] )Nếu bạn (thích|muốn|cần) ([^.,?!]{3,45})\?/g, '$1Bạn $2 $3?'], [/được cấp phép theo (?:giấy phép )?/g, 'dùng giấy phép '], [/ và nhiều hơn (?:thế )?nữa/g, ' và nhiều thứ khác'], w('tác nhân AI', 'AI agent'), [/Bồ Đa(?:-la|\s?la)?(?!\p{L}| Nha|o)/gu, 'Bồ Đào Nha'],
  w('(?<!Chạy |chạy )mô hình (AI )?(?:cục bộ|nội bộ)(?! trên (?:máy|thiết bị))', 'mô hình $1chạy trên máy'), w('mô hình (AI )?(?:cục bộ|nội bộ)(?! trên (?:máy|thiết bị))', 'mô hình $1ngay trên máy'), w('chạy (?:hoàn toàn )?(?:cục bộ|nội bộ)(?! trên (?:máy|thiết bị))', 'chạy ngay trên máy'), w('lưu(?: trữ)? cục bộ(?! trên (?:máy|thiết bị))', 'lưu trên máy'), w('(dữ liệu|file|ảnh|thư viện nhạc|file nhạc) (?:cục bộ|nội bộ)(?! trên (?:máy|thiết bị))', '$1 trên máy')];
const DEVICE = /điện thoại|máy ảnh|camera|phần cứng|laptop|card đồ họa|GPU|bàn phím|chuột|tai nghe|receiver/i, MODEL = new RegExp(NB + 'models?' + NA, 'gu');   // model máy móc thì để nguyên, model AI thì là mô hình
const named = s => s.split(/(\([^()]*\))/).map((x, i) => (i % 2 && x.search(VIET) < 0 ? x : x.replace(MODEL, 'mô hình'))).join('');   // chữ tiếng Anh ghi trong ngoặc, như "(world model)", thì để nguyên
// "được viết bởi X" là văn dịch, người Việt nói "được X viết". Chỉ đổi khi X gọn và thẻ trong X còn đủ cặp.
const BY = /(?<!\p{L})(được) ((?:<\d+>)?(?:tạo ra|tạo|viết|xây dựng|phát triển|duy trì|thiết kế|tài trợ|hỗ trợ|làm|build|quản lý|vận hành|kiểm tra|xác nhận|cung cấp|dùng|sử dụng|tin dùng|truyền cảm hứng)(?:<\/\d+>)?) bởi ((?:<\/?\d+\/?>|[^.,;:()<>!?\n—–]){2,60}?)(?=\s*(?:\.(?:\s|$)|[;:()!?—–]|$)| (?:bằng|để|từ|trong|trên|nhằm|khi|nên|vì) )/giu;
const active = s => s.replace(BY, (m, d, v, x) => { const open = [], ok = [...(v + x).matchAll(TAG)].every(([, c, n, z]) => z || (!c ? open.push(n) : open.pop() === n)); if (!ok || open.length) return m; return /^Đ/.test(d) ? 'Do ' + x.trim() + ' ' + v : d + ' ' + x.trim() + ' ' + v; });
// Ba chữ dưới đây chỉ đổi khi câu gốc đúng là nói tới thứ đó: "secret store" là kho lưu trữ, không phải repo; "controller" là trình điều khiển, không phải driver.
const SAYS = { repo: /repo|\bgit|fork|\bclon(?:e|ing)|checkout|checked out|committed|仓库|源码|リポジトリ|저장소/i, driver: /driver|驱动|ドライバ/i, client: /client|客户端|クライアント/i };
// Bản dịch cất từ trước đã bị đổi nhầm thì trả lại chữ cũ.
const BACK = [[/\bstor(?:e|es|age)\b|\bvaults?\b/i, 'repo', w('repo', 'kho lưu trữ'), w('Repo', 'Kho lưu trữ')], [/control|operat|driven/i, 'driver', w('(?<=[Qq]uy )driver', 'trình điều khiển'), w('driver', 'trình điều khiển'), w('Driver', 'Trình điều khiển')]];
// Chữ phải nhìn câu gốc mới biết là sai: [câu gốc có, câu gốc không có, đổi chữ gì thành chữ gì].
const NONE = /^$/, DAY = /(?:19|20)\d\d-[01]\d-[0-3]\d/;
// Ngày ghi kiểu 2026-11-20 thì đổi hết về 20/11/2026, để một danh sách không lúc thế này lúc thế kia. Ngày nằm trong tên bản, tên file hoặc kèm giờ thì để nguyên.
const DAYS = /(?<![\p{L}\p{N}_./-]|(?:phiên bản|bản|giao thức|đặc tả|spec|version|MCP|API) )(?:((?:19|20)\d\d)-([01]\d)-([0-3]\d)|([0-3]\d)-([01]\d)-((?:19|20)\d\d))(?![\p{L}\p{N}_/-]|\.\w| \d\d:\d\d)/gu;
const TURN = [
  [/\btabs?\b/i, /\b(?:tags?|cards?|tokens?|badges?)\b/i, w('thẻ', 'tab'), w('Thẻ', 'Tab')],
  [/\bportable\b/i, /mobile|phone|tablet|handheld/i, w('(?<![Tt]ính )di động(?: \\([Pp]ortable[^)]*\\))?', 'portable')],   // bản không cần cài, không phải bản cho điện thoại
  [/\bbinar(?:y|ies)\b/i, /\bbinary(?:[/,]| (?:data|formats?|files?|streams?|messages?|protocol|spec|parser|records?|wheels?|packages?|distributions?|prefix|threshold|grids?|modes?|content|or|and|search|tree|diff|blobs?|\.deb|websocket))/i, w('file nhị phân(?= chạy)', 'file'), w('File nhị phân(?= chạy)', 'File'), w('file nhị phân', 'file chạy'), w('File nhị phân', 'File chạy')],
  [/\bpills?\b/i, /pill[- ](?:shaped|like)/i, w('viên thuốc', 'viên nhỏ'), w('Viên thuốc', 'Viên nhỏ')],
  [/\bissues?\b/i, NONE, [/(?<!\p{L})([Xx]em|[Tt]ìm(?: kiếm)?|[Kk]iểm tra) (các )?vấn đề (?=(?:này|đã có|hiện có|mở|đang mở|đã đóng|liên quan)(?!\p{L}))/gu, '$1 $2issue '], [/(?<!\p{L})(?:(?:Mọi|Các) vấn đề|Vấn đề)(?= (?:và|hoặc|hay) (?:các )?(?:pull request|PR)(?!\p{L}))/gu, 'Báo lỗi']],
  [/\bstacks?\b/i, /call stack|stack (?:trace|overflow|frame|pointer|size)|\bpush|\bpop\b|folded|collapsed/i, w('ngăn xếp(?: \\(stack\\))?', 'stack'), w('Ngăn xếp', 'Stack')],
  [/(?:up|down)stream/i, NONE, w('thượng nguồn(?: \\(upstream\\))?', 'upstream'), w('hạ nguồn(?: \\(downstream\\))?', 'downstream')],
  [/benchmark/i, NONE, w('(?:bảng )?điểm chuẩn', 'benchmark'), w('Điểm chuẩn', 'Benchmark')],
  [/pipeline/i, NONE, w('đường ống(?: \\(pipelines?\\))?', 'pipeline'), w('Đường ống', 'Pipeline')],
  [/toolchain/i, NONE, w('chuỗi công cụ', 'bộ công cụ'), w('Chuỗi công cụ', 'Bộ công cụ')],
  [/lazy[- ]load/i, NONE, w('tải lười(?: \\(lazy loading\\))?', 'tải khi cần (lazy loading)')],
  [/hot[- ]reload/i, NONE, w('tải lại nóng(?: \\(hot[- ]reload(?:ing)?\\))?', 'hot reload'), w('Tải lại nóng(?: \\(hot[- ]reload(?:ing)?\\))?', 'Hot reload')],
  [/wheels?\b/i, NONE, [/bánh xe(?= (?:chỉnh |cân )?màu)/g, 'vòng']],
  [/\b(?:apps?|applications?)\b/i, /(?:different|practical|real-world|industrial|many|other) applications|application layer/i, w('(?<!(?:tầng|lớp|cấp|mức|tính|khả năng|phạm vi) )ứng dụng(?! (?:thực tế|của \\p{Lu}))', 'app'), w('Ứng dụng(?! (?:thực tế|của \\p{Lu}))', 'App')],
  [/performan/i, /portfolio|invest|trading|trader|\breturns\b|stock/i, w('hiệu suất', 'hiệu năng'), w('Hiệu suất', 'Hiệu năng')],
  [/\bagent/i, /user[- ]agent/i, w('tác nhân', 'agent'), w('Tác nhân', 'Agent')],
  [/sources? of truth/i, NONE, w('nguồn sự thật(?: duy nhất)?', 'nguồn dữ liệu gốc'), w('Nguồn sự thật(?: duy nhất)?', 'Nguồn dữ liệu gốc')],
  [/\bshadows?\b.*\b(?:highlights?|midtones?|nois\w*|tint|exposure|tones?)\b|\b(?:highlights?|midtones?|nois\w*|tint|exposure|tones?|lift\w*)\b.*\bshadows?\b/i, NONE, w('bóng tối', 'vùng tối'), w('Bóng tối', 'Vùng tối')]   // vùng tối và vùng sáng của ảnh
];
export const soft = (s, src) => {
  s = s.normalize('NFC').replace(/\s+/g, ' ').trim(); if (s.search(VIET) < 0) return s;
  s = active(WORDS.reduce((x, [a, b, only]) => (only && src && !SAYS[only].test(src) ? x : x.replace(a, b)), DEVICE.test(s) ? s : named(s)));
  if (!src) return s;
  for (const [when, what, ...to] of BACK) if (when.test(src) && !SAYS[what].test(src)) s = to.reduce((x, [a, b]) => x.replace(a, b), s);
  for (const [when, not, ...to] of TURN) if (when.test(src) && !not.test(src)) s = to.reduce((x, [a, b]) => x.replace(a, b), s);
  if (DAY.test(src)) s = s.replace(DAYS, (m, y, mo, d, d2, mo2, y2) => (y ? `${d}/${mo}/${y}` : src.includes(`${y2}-${mo2}-${d2}`) ? `${d2}/${mo2}/${y2}` : m));
  return /["“”]/.test(src) ? s : s.replace(/[”"]+$/, '');
};
// Dịch đủ chưa: không rút gọn đoạn dài, không cắt danh sách, còn đủ con số, giữ nguyên tên mục trong menu. Trượt thì cho dịch lại một lần.
const clear = s => s.replace(TAG, ' ').replace(/\x60[^\x60]*\x60/g, ' ').replace(/https?:\S+/g, ' ').replace(/\s+/g, ' ').trim();
const SEP = /\s*[›▸➔→»]\s*|\s+>\s+/, HEAD = /^(?:[A-Z][\w'’&/+-]*\s?)+/, TAIL = /(?:[A-Z][\w'’&/+-]*\s?)+$/, DO = /^(?:Add|Toggle|Click|Select|Open|Choose|Press|Go|Run|Enter|Set|Save|Download|Install|Use|Turn|Enable|Drag|Type|Pick|Create|Start|Copy|Then|The|A|In|On|If|This|See|Right-click|While|When)$/;
export const menus = s => {
  const p = clear(s).split(SEP).map(x => x.trim()), o = []; if (p.length < 2) return o; const put = t => { t = (t ?? '').replace(/^.*['’]s\s+/, '').trim(); if (t.length > 2 && !DO.test(t.split(' ')[0])) o.push(t); };
  for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; if (!a || !b) continue; const x = a.match(TAIL)?.[0], y = b.match(HEAD)?.[0]; if (x && y) { put(x); put(y); } }
  return [...new Set(o)];
};
// Tên ngôn ngữ là chỗ dịch nhầm mà đọc lướt không thấy (từng bị: Chinese → tiếng Nhật).
const TONGUES = Object.entries({ Chinese: 'trung|phồn thể|giản thể|hoa', Japanese: 'nhật', Korean: 'hàn', Vietnamese: 'việt', Portuguese: 'bồ đào nha', Spanish: 'tây ban nha', German: 'đức', French: 'pháp', Italian: '(?<!\\p{L})ý(?!\\p{L})', Russian: 'nga', Turkish: 'thổ nhĩ kỳ', Polish: 'ba lan', Dutch: 'hà lan', Greek: 'hy lạp', Arabic: 'ả rập', Czech: 'séc', Ukrainian: 'ukrain', Swedish: 'thụy điển', Hungarian: 'hung', Finnish: 'phần lan', Danish: 'đan mạch', Norwegian: 'na uy' }).map(([k, v]) => [new RegExp('\\b' + k + '\\b'), new RegExp(v + '|' + k, 'iu')]);
const figures = s => (clear(s).replace(/(\d+(?:\.\d+)?) ?([万萬亿億])/g, (m, n, x) => Math.round(n * (/[万萬]/.test(x) ? 1e4 : 1e8))).replace(/(\d+(?:[.,]\d+)?) ?(?:[kK](?![\p{L}\p{N}])|nghìn|ngàn)/gu, (m, n) => Math.round(parseFloat(n.replace(',', '.')) * 1e3)).match(/\d+(?:[.,]\d+)*/g) ?? []).map(x => x.replace(/[.,]/g, '')).filter(x => x.length > 1);
export const CHECKED = 13;     // bản dịch cất trước số này chưa qua phép kiểm dưới đây
const HAN = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, count = (s, r) => (s.match(r) ?? []).length;
// Chữ nối hay gặp của tiếng Anh: câu có từ hai chữ này trở lên mà không có dấu tiếng Việt nào là câu còn bỏ nguyên.
const GLUE = /(?<![\w'’-])(?:the|and|with|for|your|from|that|this|are|you|when|which|have|will|into|its|their|they|has|was|were|been|not|but|also|than|then|only|more|most|can|is|to|of|in|on|or|by|as|it|be|an|if)(?![\w'’-])/gi;
const loose = s => s.replace(/"[^"]*"|“[^”]*”|「[^」]*」|'[^']*'|\([^)]*\)|<(\d+)>(?:(?!<\/\1>).)*<\/\1>/g, ' ');   // bỏ tên bài, tên riêng nằm trong ngoặc, link, chữ đậm
const CITE = /\b(?:19|20)\d\d\b.*(?:Proceedings|Symposium|\bACM\b|IEEE|arXiv|Journal|\bpp?\.)/;
const english = s => s.split(/(?<=[.!?:;])\s+/).some(x => count(x, VIET) === 0 && (x.match(/[A-Za-z][\w'’-]*/g) ?? []).length >= 5 && count(x, GLUE) >= 2);
const TWICE = /(?<!\p{L})(của|các|những|là|và|để|cho|trong|với|được|không|này|một|bạn|trên|bằng|khi|thì|đã|sẽ|hãy|vào|hoặc|nếu|như|app|file|repo|dùng|chạy) \1(?!\p{L})/iu, solid = s => s.replace(/<\d+\/>/g, '▪').replace(TAG, '');
// Mô hình đôi khi lẫn một chữ Ả Rập, chữ Thái vào giữa câu, có lần viết cả câu bằng tiếng Ba Lan. Chữ cái không có trong tiếng Việt mà câu gốc cũng không có là chữ lạc.
const MARKS = 'àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ', STRAY = new RegExp('[^\\P{L}a-z' + MARKS + ']', 'gu'), MARK = new RegExp('[' + MARKS + ']'), LATIN = /[\p{Script=Latin}\p{Script=Greek}]/u;
const stray = (a, b, cjk) => {
  a = a.toLowerCase().normalize('NFC'); b = b.normalize('NFC'); const low = b.toLowerCase(), l = (low.match(STRAY) ?? []).filter(x => !a.includes(x) && !(cjk && x.search(HAN) >= 0));
  return l.length > 1 || l.some(x => !LATIN.test(x)) || (!MARK.test(low) && (b.match(/(?<![\p{L}\p{N}_/.-])\p{Ll}{2,}(?![\p{L}\p{N}_/-])/gu) ?? []).filter(x => !a.includes(x)).length >= 8);
};
// Có lúc máy viết dính hai chữ ("quyềnriêng tư") hoặc vỡ chữ ("theoữ cảnh", "tiêu direệt"): chữ có dấu tiếng Việt mà không đánh vần được thành một tiếng, câu gốc cũng không có chữ đó.
const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g, SYLLABLE = new RegExp('^(?:ngh?|nh|gh?|gi|kh|ph|t[hr]?|ch?|qu|[bdđhklmnprsvx])?(?:' + ['a(?:ch?|[impotuy]|n[gh]?)?', 'ă(?:[cmpt]|ng?)', 'â(?:[cmptuy]|ng?)', 'e(?:[cmopt]|ng?)?', 'ê(?:ch?|[mptu]|n[h]?)?', 'i(?:ch?|[amptu]|nh?|ê(?:[cmptu]|ng?))?', 'o(?:[cimopt]|ng?|oc|ong|a(?:ch?|[imopty]|n[gh]?)?|ă(?:[cmpt]|ng?)|e[not]?)?', 'ô(?:[cimpt]|ng?)?', 'ơ[imnpt]?', 'u(?:[acimptơ]|ng?|â(?:[ty]|ng?)|ê(?:ch|nh)?|ô(?:[cimt]|ng?)|y(?:[aptu]|ch|nh|ê[nt])?)?', 'ư(?:[aimtuc]|ng?|ơ(?:[cimptu]|ng?))?', 'y(?:[tu]|nh|ê(?:[mtu]|ng?))?'].join('|') + ')$');
const unmark = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), broken = (a, b) => { const from = unmark(a); return (b.normalize('NFC').match(/(?<![\p{L}\p{N}])\p{L}+(?![\p{L}\p{N}])/gu) ?? []).some(w => { const x = w.toLowerCase(); return w !== w.toUpperCase() && MARK.test(x) && !SYLLABLE.test(x.normalize('NFD').replace(TONES, '').normalize('NFC')) && !from.includes(unmark(x)); }); };   // tên riêng như Bézier, café thì câu gốc có sẵn, có dấu hay không đều được
// Chữ hay bị dịch sai nghĩa: [câu gốc nói, câu dịch viết, nghĩa đúng].
const WRONG = [
  [/notari[sz]/i, /công chứng/, 'notarized là đã được Apple kiểm duyệt'], [/\breleases?\b/i, /bản (?:giải phóng|phóng thích)/, 'release là bản phát hành'], [/\bhandles?\b/i, /tay cầm/, 'handle trong app vẽ là điểm kéo'],
  [/\bnative(?!.*speaker)/i, /(?<!người )bản (?:địa|xứ)/, 'native là app gốc, chạy thẳng trên máy'], [/first-class/i, /hạng nhất/, 'first-class là được hỗ trợ đầy đủ'], [/footprint/i, /dấu chân/, 'footprint là phần tài nguyên phải dùng'],
  [/re-?exports?\b(?!.*countr)/i, /xuất khẩu/, 're-export là xuất lại cho module khác dùng'], [/^(?!.*(?:repo|\bgit|fork|clon|checkout|\bapt\b|pkg)).*\barchives?\b/i, /(?<!\p{L})repo(?!\p{L})/iu, 'archive là file nén hoặc kho lưu trữ, không phải repo'], [/transports?\b/i, /vận chuyển/, 'transport là cách truyền dữ liệu'], [/headless/i, /không đầu/, 'headless là chạy không cần giao diện'], [/\bbare[- ]metal/i, /kim loại/, 'bare metal là chạy thẳng trên phần cứng'],
  [/\bcrates?\b/i, /(?:chiếc|cái|những|các) thùng/, 'crate là gói thư viện Rust, để nguyên chữ crate'], [/under the hood/i, /mui xe|nắp capo/, 'under the hood là bên trong'], [/out of the box/i, /(?:khỏi|ngoài) hộp/, 'out of the box là dùng được ngay'], [/\blegacy\b/i, /di sản/, 'legacy là đời cũ'], [/coding agents?/i, /tác nhân/, 'agent để nguyên']
];
// Trả về lý do bản dịch chưa đạt, đạt thì rỗng. Lý do được nói lại cho máy dịch ở lần sau: mã ngắn thì tra HINT, không thì là nguyên câu nhắc.
export function flaw(src, out, menu = true) {
  const a = clear(src), b = clear(out), low = b.toLowerCase(), cjk = a.search(HAN) >= 0, many = count(a, /,/g);
  if (cjk && count(clear(out.replace(/\([^)]*\)|「[^」]*」/g, ' ')), HAN) > Math.max(5, b.length * .15)) return 'han';
  if (!cjk && !isViet(src) && !CITE.test(a) && english(clear(loose(out)))) return 'anh';
  if (stray(a, b, cjk)) return 'la';
  if (broken(a, b)) return 'vo';
  const off = WRONG.find(([x, y]) => x.test(a) && y.test(b)); if (off) return 'Lần trước dịch sai nghĩa: ' + off[2] + '.';
  if (!cjk && a.length > 90 && b.length < a.length * .66) return 'ngan'; if (many >= 6 && count(b, /[,;]| và /g) < many * .55) return 'ngan';
  const got = new Set(figures(out)); if (figures(src.replace(/(?<![\d.,])100 ?%/g, '')).some(x => !got.has(x) && !got.has(x.replace(/^0+/, '')))) return 'so';
  if (TONGUES.some(([k, v]) => k.test(a) && !v.test(b))) return 'tieng';
  if (/(?:^|[\s(·])\+\d+ [a-z]/.test(a) && !/\+\d|thêm|nhiều hơn|hơn/.test(b)) return 'so';
  if (menu && !menus(src).every(x => low.includes(x.toLowerCase()))) return 'menu';
  if (TWICE.test(solid(out)) && !TWICE.test(solid(src))) return 'lap';
  for (const [x, y] of ['()', '“”', '[]']) if (count(b, new RegExp('\\' + x, 'g')) !== count(b, new RegExp('\\' + y, 'g')) && count(a, new RegExp('\\' + x, 'g')) === count(a, new RegExp('\\' + y, 'g'))) return 'dau';
  return '';
}
export const careful = (src, out, menu) => !flaw(src, out, menu);
export const HINT = {
  han: 'Lần trước còn sót chữ Trung, Nhật, Hàn. Dịch hết sang tiếng Việt, tên riêng thì ghi bằng chữ Latin.', anh: 'Lần trước còn câu để nguyên tiếng Anh. Dịch hết sang tiếng Việt, chỉ giữ tên riêng, tên lệnh và tên nút.',
  la: 'Lần trước lẫn chữ của một thứ tiếng khác. Viết hoàn toàn bằng tiếng Việt.',
  vo: 'Lần trước có chữ viết dính vào nhau hoặc vỡ chữ. Viết đúng chính tả, mỗi tiếng cách nhau một dấu cách.',
  ngan: 'Lần trước dịch thiếu. Dịch đủ mọi ý và mọi mục trong danh sách.', so: 'Lần trước sót hoặc sai con số. Giữ đủ mọi con số, số phiên bản.', tieng: 'Lần trước dịch sai tên một ngôn ngữ. Xem lại từng tên.',
  menu: 'Lần trước dịch cả tên menu. Tên mục trong menu, nút bấm và đường dẫn trong app phải để nguyên tiếng Anh.', lap: 'Lần trước có chữ bị lặp hai lần liền nhau.', dau: 'Lần trước thiếu hoặc thừa dấu ngoặc.'
};
// Nhãn viết kiểu mã mà là chữ Trung, như `💻 写代码`: có trong từ điển chung thì hiện chữ Việt.
const label = x => x.replace(/^<code>([^<]*[\u3400-\u9fff][^<]*)<\/code>$/, (m, c) => { const v = KNOWN.get(c.trim().toLowerCase()); return v ? `<code>${esc(v)}</code>` : m; });
const fill = (s, tags, vi) => { let o = '', at = 0; for (const m of s.matchAll(TAG)) { o += esc(s.slice(at, m.index)); const x = tags[m[2] - 1]; if (x) o += m[1] ? x[1] ?? '' : vi ? label(x[0]) : x[0]; at = m.index + m[0].length; } return o + esc(s.slice(at)); };
export const said = (d, i) => { const hand = ready(d.repo, d.u[i]); if (hand != null || !d.d?.[i]) return hand ?? d.u[i]; let s = soft(d.d[i], d.u[i]); for (const [a, b] of FIX[d.repo] ?? []) s = s.replaceAll(a, b); return s; };
export const render = (d, vi, proxy = x => x) => d.k.replace(/\u0002(\d+)\u0002/g, (m, i) => fill(vi ? said(d, i) : d.u[i], d.t[i], vi)).replace(/\u0004(\w+)\u0004/g, (m, x) => (x === 'TAITRO' ? (vi ? 'Nhà tài trợ của dự án, không liên quan tới Kiến Tha.' : "The project's own sponsors, not affiliated with Kien Tha.") : x === 'SODO' ? (vi ? 'Sơ đồ, dạng mã' : 'Diagram source') : vi ? ALERT[x] : x[0] + x.slice(1).toLowerCase())).replace(/ class="(ngay|dem)"/g, ' class="nen-$1"').replace(/\u0005([\w-]+)\u0005/g, (m, x) => esc(proxy(Buffer.from(x, 'base64url').toString())));

// Trang đã đọc bằng cách đọc này rồi thì chỉ tải lại đúng file đó: không đổi chữ nào là xong, khỏi hỏi cả chục tên file và giấy phép. Một tháng vẫn đọc lại đủ một lần.
export const AGED = 30 * 864e5;
export async function fetchDoc(repo, name, old) {
  if (old?.sha && old.file && old.v === VERSION && Date.now() - Date.parse(old.at) < AGED) { const t = await get(repo, old.file); if (t?.trim() && digest(t) === old.sha) return { same: true }; }
  const [me, lic] = await Promise.all([first(repo, NAMES), first(repo, LICENSES)]);
  if (!me) return { loi: 'khong-co' };
  // README là lối tắt: nội dung chỉ có đường dẫn tới tệp thật.
  if (/^[\w@./-]+\.(?:md|markdown)$/i.test(me.text.trim())) { const p = []; for (const x of (me.file.replace(/[^/]*$/, '') + me.text.trim()).split('/')) if (x === '..') p.pop(); else if (x && x !== '.') p.push(x); const t = await get(repo, p.join('/')); if (!t) return { loi: 'khong-co' }; me.text = t; me.file = p.join('/'); }
  // Trang gốc viết bằng tiếng Trung, Nhật, Hàn mà có bản tiếng Anh thì đọc bản tiếng Anh, dịch sát hơn.
  const plain = me.text.replace(/```[\s\S]*?```|\]\([^)]*\)|https?:\S+|<[^>]+>/g, ''); if ((plain.match(/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/g) ?? []).length > plain.length * .15) { const en = await first(repo, IN_ENGLISH).catch(() => null); if (en && en.text.length > me.text.length * .35) { me.text = en.text; me.file = en.file; } }
  let l = ''; for (const x of lic?.all ?? []) if (x && (l = licenseOf(x))) break;
  if (!l) for (const f of LICENSES) { if (l) break; if (lic && LICENSES.indexOf(f) <= LICENSES.indexOf(lic.file)) continue; const x = await get(repo, f).catch(() => null); if (x) l = licenseOf(x); }
  if (!l) return { loi: 'giay-phep' };
  const p = parse(me.text, repo, me.file, name ?? repo.split('/')[1]); if (!p.u.length) return { loi: 'khong-co' };
  return { v: VERSION, sha: digest(me.text), lic: l, file: me.file, ...p };
}
