// Chọn file tải cho Windows 64-bit trong bản phát hành mới nhất.
const EXT = /\.(exe|msi|msixbundle|msix|zip|tar\.gz)$/i;
const SKIP = /arm64|aarch64|armv|i[3-6]86|ia32|win32(?![-_]?(x64|amd64))|x86(?![-_]?x?64)|32-?bit|darwin|macos|osx|apple|linux|android|ios|freebsd|musl|wasm(?!er|time)|debug|symbols?|pdb|dsym|\bsrc\b|source|checksum|update(r)?[-_.]|-delta\.|nupkg|vsix/i;
const words = s => s.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 1);
const squash = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function pickWindows(app, assets) {
  if (app.kind === 'lib' || app.kind === 'os' || app.asset === false) return null;
  const only = app.asset ? new RegExp(app.asset, 'i') : null;
  const repo = app.repo.split('/').pop(), names = [squash(repo), squash(app.name)];
  const ranked = assets.filter(a => EXT.test(a.name) && a.downloadUrl.startsWith('https://github.com/') && (only ? only.test(a.name) : !SKIP.test(a.name))).map(a => {
    const n = a.name.toLowerCase(), flat = squash(n);
    const windows = /(^|[^a-z])win|windows|msvc|\.(exe|msi|msix|msixbundle)$/.test(n);
    let score = 0;
    if (/x86[-_]?64|x64|amd64|win64/.test(n)) score += 20;
    if (names.some(x => flat.startsWith(x))) score += 40; else if (names.some(x => flat.includes(x))) score += 15;
    if (/setup|install/.test(n)) score += app.kind === 'gui' ? 30 : 12;
    if (/\.msi$/.test(n)) score += app.kind === 'gui' ? 22 : 10;
    if (/\.exe$/.test(n)) score += app.kind === 'gui' ? 18 : 9;
    if (/\.msix/.test(n)) score -= 5;
    if (/\.tar\.gz$/.test(n)) score -= 8;
    if (/msvc/.test(n)) score += 4;
    if (/gnu|portable|baseline|server|helper|sandbox|runner|plugin|cuda|full|nightly|-dev\b/.test(n)) score -= 12;
    // tên càng có nhiều từ lạ càng dễ là gói phụ
    score -= words(n).filter(w => !names.some(x => x.includes(w)) && !/^(v?\d+|x86|x64|64|amd64|pc|win|win64|windows|msvc|gnu|setup|install(er)?|exe|msi|zip|tar|gz|en|us|release|stable|latest|bit)$/.test(w) && !/\d/.test(w)).length * 5;
    return { a, windows, score };
  }).filter(x => x.windows).sort((x, y) => y.score - x.score || x.a.name.length - y.a.name.length);
  const best = ranked[0];
  return best ? { url: best.a.downloadUrl, name: best.a.name, size: best.a.size } : null;
}

// macOS và Linux: cùng cách chấm điểm theo tên, khác đuôi file và loại máy.
const ARM = /arm64|aarch64|silicon|(^|[^a-z])arm([^a-z]|$)|apple(?!-darwin|_darwin)/;
const OTHER = {
  mac: { ext: /\.(dmg|pkg|zip|tar\.gz|tgz)$/i, need: /mac|darwin|osx|apple|\.dmg$|\.pkg$/i, skip: /win(dows|32|64)|linux|android|ios|iphone|debug|symbols?|dsym|\bsrc\b|source|checksum|\.app\.tar\.gz$|update(r)?[-_.]|blockmap/i },
  linux: { ext: /\.(appimage|deb|tar\.gz|tgz|zip)$/i, need: /linux|\.appimage$|\.deb$/i, skip: /win(dows|32|64)|darwin|mac|android|arm|aarch64|riscv|ppc|powerpc|s390|loong|mips|i[3-6]86|32-?bit|debug|symbols?|\bsrc\b|source|checksum|update(r)?[-_.]|-dev[-_]|freebsd|\bbsd/i }
};
export function pickOther(app, assets, os) {
  if ((app.kind !== 'gui' && app.kind !== 'cli') || app.asset === false) return null;
  const rule = OTHER[os], repo = app.repo.split('/').pop(), names = [squash(repo), squash(app.name)], gui = app.kind === 'gui';
  const only = os === 'linux' && app.assetLinux ? new RegExp(app.assetLinux, 'i') : null;   // khi bản Linux có nhiều gói ngang nhau
  const ranked = assets.filter(a => rule.ext.test(a.name) && rule.need.test(a.name) && !rule.skip.test(a.name) && (!only || only.test(a.name)) && a.downloadUrl.startsWith('https://github.com/')).map(a => {
    const n = a.name.toLowerCase(), flat = squash(n);
    let score = 0;
    if (names.some(x => flat.startsWith(x))) score += 40; else if (names.some(x => flat.includes(x))) score += 15;
    if (os === 'mac') {
      if (/universal/.test(n)) score += 26; else if (ARM.test(n)) score += 24; else if (/x86|x64|amd64|intel/.test(n)) score += 6;
      if (/\.dmg$/.test(n)) score += gui ? 30 : 6; if (/\.pkg$/.test(n)) score += gui ? 16 : 8;
    } else {
      if (/x86[-_]?64|x64|amd64/.test(n)) score += 14;
      if (/\.appimage$/.test(n)) score += gui ? 30 : 4; if (/\.deb$/.test(n)) score += gui ? 20 : 8;
      if (/musl/.test(n)) score += 2;
    }
    if (/server|helper|sandbox|runner|plugin|cuda|full|nightly|baseline|headless|cli/.test(n.replace(names[0], ''))) score -= gui ? 14 : 8;
    score -= words(n).filter(w => !names.some(x => x.includes(w)) && !/^(v?\d+|x86|x64|64|amd64|arm64|aarch64|universal|apple|darwin|mac|macos|osx|silicon|linux|unknown|gnu|musl|dmg|pkg|deb|appimage|zip|tar|gz|tgz|release|stable|latest|bit)$/.test(w) && !/\d/.test(w)).length * 5;
    return { a, score, own: names.some(x => flat.includes(x)) };
  }).sort((x, y) => y.score - x.score || x.a.name.length - y.a.name.length);
  const best = ranked[0];
  if (!best || (!best.own && best.score < 10)) return null;
  const n = best.a.name.toLowerCase();
  const chip = os !== 'mac' ? '' : /universal/.test(n) ? '' : ARM.test(n) ? 'Apple Silicon' : /x86|x64|amd64|intel/.test(n) ? 'Intel' : '';
  return { url: best.a.downloadUrl, name: best.a.name, size: best.a.size, ...(chip ? { chip } : {}) };
}
