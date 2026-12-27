// Đổi trang gốc viết bằng reStructuredText hoặc AsciiDoc sang Markdown. Chỉ lo những kiểu hay gặp trong README.
const fence = (lang, l) => ['', '```' + lang, ...l, '```', ''];
const dedent = l => { const n = Math.min(...l.filter(x => x.trim()).map(x => x.match(/^\s*/)[0].length)); return l.map(x => x.slice(Number.isFinite(n) ? n : 0)); };

export function fromRst(src) {
  const L = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/(?<!`)`[^`\n<]*(?:\n[^`\n]+){1,2}`_{1,2}/g, m => (m.includes('<') ? m.replace(/\n\s*/g, ' ') : m)).split('\n'), out = [], subs = new Map(), refs = new Map(), levels = [];
  const body = i => { const b = []; let k = i; for (; k < L.length && (!L[k].trim() || /^\s/.test(L[k])); k++) b.push(L[k]); while (b.length && !b.at(-1).trim()) { b.pop(); k--; } return [b, k]; };
  const opts = b => { const o = {}; let k = 0; while (k < b.length && /^\s*:[\w-]+:/.test(b[k])) { const m = b[k++].match(/^\s*:([\w-]+):\s*(.*)$/); o[m[1]] = m[2].trim(); } return [o, b.slice(k)]; };
  const pic = (u, o) => { const i = `<img src="${u}" alt="${(o.alt ?? '').replace(/"/g, '')}"${/^\d+(?:px)?$/.test(o.width ?? '') ? ` width="${parseInt(o.width, 10)}"` : ''}>`; return o.target ? `<a href="${o.target}">${i}</a>` : i; };
  const LINE = /^([=\-~^"'`#*+.:_<>])\1{2,}\s*$/;
  // Lượt đầu: gom định nghĩa thay thế và đích của link.
  for (let i = 0; i < L.length; i++) {
    let m = L[i].match(/^\.\. \|([^|]+)\| image:: (\S+)/); if (m) { const [b] = body(i + 1); subs.set(m[1], pic(m[2], opts(b)[0])); continue; }
    m = L[i].match(/^\.\. \|([^|]+)\| replace:: (.*)/); if (m) { subs.set(m[1], m[2]); continue; }
    m = L[i].match(/^\.\. _`?([^:`]+)`?:\s+(\S+)\s*$/); if (m) refs.set(m[1].toLowerCase(), m[2]);
  }
  const line = s => s.replace(/\|([^|\s][^|]*)\|_{0,2}/g, (m, k) => subs.get(k) ?? m).replace(/``([^`]+)``/g, (m, c) => '\u0010' + Buffer.from(c).toString('hex') + '\u0010')
    .replace(/`([^`<]+?)\s*<([^>`]+)>`_{1,2}/g, (m, t, u) => `[${t.trim()}](${refs.get(u.replace(/_$/, '').toLowerCase()) ?? u})`).replace(/`<([^>`]+)>`_{1,2}/g, '<$1>')
    .replace(/`([^`]+)`_{1,2}/g, (m, t) => (refs.has(t.toLowerCase()) ? `[${t}](${refs.get(t.toLowerCase())})` : t)).replace(/:[\w:+-]+:`([^`<]+?)(?:\s*<[^>`]*>)?`/g, '`$1`')
    .replace(/(^|[\s(])([A-Za-z][\w-]*)_(?=[\s.,;:!?)]|$)/g, (m, a, t) => (refs.has(t.toLowerCase()) ? `${a}[${t}](${refs.get(t.toLowerCase())})` : m)).replace(/\u0010([0-9a-f]+)\u0010/g, (m, h) => '`' + Buffer.from(h, 'hex').toString() + '`').replace(/^(\s*)#\.\s/, '$11. ');
  const level = c => { let k = levels.indexOf(c); if (k < 0) k = levels.push(c) - 1; return '#'.repeat(Math.min(6, k + 1)) + ' '; };
  for (let i = 0; i < L.length; i++) {
    const s = L[i], next = L[i + 1] ?? '';
    if (LINE.test(s) && next.trim() && LINE.test(L[i + 2] ?? '') && s[0] === L[i + 2][0]) { out.push('', level(s[0] + s[0]) + line(next.trim()), ''); i += 2; continue; }
    if (s.trim() && !/^\s/.test(s) && LINE.test(next) && next.trim().length >= Math.min(3, s.trim().length) && !/^[-*+] /.test(s)) { out.push('', level(next[0]) + line(s.trim()), ''); i++; continue; }
    // Bảng vẽ bằng ký tự thì giữ nguyên hình.
    if (/^\s*\+[-=+]{4,}\+\s*$/.test(s) || /^={2,}(?:\s+={2,})+\s*$/.test(s)) { const b = []; while (i < L.length && L[i].trim()) b.push(L[i++]); out.push(...fence('', b)); continue; }
    const d = s.match(/^(\s*)\.\. (?:([\w:-]+)::)?\s*(.*)$/);
    if (d) {
      const [b, k] = body(i + 1), [o, rest] = opts(b); i = k - 1;
      if (d[2] === 'image' || d[2] === 'figure') out.push('', d[1] + pic(d[3], o), '', ...rest.map(x => line(x.trim())));
      else if (/^(?:code|code-block|sourcecode|highlight)$/.test(d[2] ?? '')) out.push(...fence(d[3], dedent(rest.filter((x, n) => n || x.trim()))));
      else if (/^(?:note|tip|important|warning|caution|attention|danger|hint)$/.test(d[2] ?? '')) out.push('', `> [!${{ attention: 'WARNING', danger: 'CAUTION', hint: 'TIP' }[d[2]] ?? d[2].toUpperCase()}]`, ...[d[3], ...dedent(rest)].filter(x => x.trim()).map(x => '> ' + line(x)), '');
      continue;
    }
    if (/::\s*$/.test(s) && !next.trim() && /^\s+\S/.test(L[i + 2] ?? '')) {
      const pad = s.match(/^\s*/)[0].length, b = []; let k = i + 1; for (; k < L.length && (!L[k].trim() || L[k].match(/^\s*/)[0].length > pad); k++) b.push(L[k]); while (b.length && !b.at(-1).trim()) b.pop();
      out.push(line(s.replace(/\s*::\s*$/, s.trim() === '::' ? '' : ':')), ...fence('', dedent(b.filter((x, n) => n || x.trim())))); i = k - 1; continue;
    }
    out.push(line(s));
  }
  return out.join('\n');
}

export function fromAdoc(src) {
  const L = src.replace(/\r\n?/g, '\n').split('\n'), out = [], attrs = new Map();
  const a = s => s.replace(/\{([\w-]+)\}/g, (m, k) => attrs.get(k.toLowerCase()) ?? m);
  const line = s => a(s).replace(/image::?([^\s[]+)\[([^\]]*)\]/g, (m, u, p) => { const alt = p.split(',')[0].replace(/^"|"$/g, ''), link = p.match(/link="?([^",\]]+)/)?.[1], w = p.match(/width="?(\d+)/)?.[1], i = `<img src="${/^https?:/.test(u) ? u : (attrs.get('imagesdir') ? attrs.get('imagesdir').replace(/\/$/, '') + '/' : '') + u}" alt="${/=/.test(alt) ? '' : alt}"${w ? ` width="${w}"` : ''}>`; return link ? `<a href="${link}">${i}</a>` : i; })
    .replace(/(?:link:|xref:)([^\s[]+)\[([^\]]*)\]/g, (m, u, t) => `[${t.replace(/\^$|,.*window.*$/, '') || u}](${u})`).replace(/(https?:\/\/[^\s[\]<>]+)\[([^\]]*)\]/g, (m, u, t) => `[${t.replace(/\^$|,.*window.*$/, '') || u}](${u})`)
    .replace(/<<([^,>]+)(?:,([^>]+))?>>/g, (m, i, t) => t ?? i.replace(/^_/, '').replace(/[_-]/g, ' ')).replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s.,;:!?)]|$)/g, '$1**$2**').replace(/`\+?([^`]+?)\+?`/g, '`$1`').replace(/ \+$/, '  ');
  for (let i = 0; i < L.length; i++) {
    const s = L[i]; let m;
    if ((m = s.match(/^:([\w-]+):\s*(.*)$/))) { attrs.set(m[1].toLowerCase(), a(m[2])); continue; }
    if (/^\/\//.test(s) || /^(?:include|ifdef|ifndef|endif|ifeval|toc)::/.test(s) || /^\[\[.*\]\]$/.test(s) || /^\[#/.test(s)) { if (/^\/{4,}$/.test(s)) while (++i < L.length && !/^\/{4,}$/.test(L[i])); continue; }
    if ((m = s.match(/^(={1,6})\s+(.*)$/))) { out.push('', '#'.repeat(m[1].length) + ' ' + line(m[2]), ''); continue; }
    if ((m = s.match(/^\[(?:source|,)\s*,?\s*([\w+-]*)/)) && /^-{4,}$/.test(L[i + 1] ?? '')) { const b = []; i++; while (++i < L.length && !/^-{4,}$/.test(L[i])) b.push(L[i]); out.push(...fence(m[1], b)); continue; }
    if (/^(-{4,}|\.{4,})$/.test(s)) { const b = []; while (++i < L.length && L[i] !== s) b.push(L[i]); out.push(...fence('', b)); continue; }
    if (/^\|===/.test(s)) {
      const cells = [], rows = []; let cols = 0; while (++i < L.length && !/^\|===/.test(L[i])) { const c = L[i].split(/(?:^|\s)[\w.^<>+*]*\|/).slice(1).map(x => line(x.trim())); if (c.length) { if (!cols) cols = c.length; cells.push(...c); } }
      if (cols > 1) { for (let k = 0; k < cells.length; k += cols) rows.push('| ' + cells.slice(k, k + cols).join(' | ') + ' |'); out.push('', rows[0], '|' + '---|'.repeat(cols), ...rows.slice(1), ''); } else out.push(...cells.map(c => '- ' + c)); continue;
    }
    if ((m = s.match(/^(NOTE|TIP|IMPORTANT|WARNING|CAUTION):\s+(.*)$/))) { out.push('', `> [!${m[1]}]`, '> ' + line(m[2])); while (L[i + 1]?.trim()) out.push('> ' + line(L[++i])); out.push(''); continue; }
    if (/^\[[^\]]*\]$/.test(s) || /^(?:={4,}|\*{4,}|_{4,}|--|\+)$/.test(s)) continue;
    if ((m = s.match(/^\.([^\s.].*)$/))) { out.push('', `**${line(m[1])}**`, ''); continue; }
    if ((m = s.match(/^\s*(\*{1,5}|-|\.{1,5})\s+(.*)$/))) { out.push('   '.repeat(m[1] === '-' ? 0 : m[1].length - 1) + (m[1][0] === '.' ? '1. ' : '- ') + line(m[2])); continue; }
    if ((m = s.match(/^(\S.*?)::\s*(.*)$/)) && !/:\/\//.test(m[1])) { out.push('', `**${line(m[1])}**  `, line(m[2])); continue; }
    out.push(line(s));
  }
  return out.join('\n');
}
