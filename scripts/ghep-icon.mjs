// Ghép icon app cho đàn kiến (site/kien.js): chạy lại khi thêm icon mới muốn cho vào chữ "Kiến Tha" ở chân trang.
//   SHARP=<đường dẫn tới sharp/lib/index.js> node scripts/ghep-icon.mjs
// Ra site/anh/kien.webp (20 icon một hàng, mỗi ô 64px, xếp theo màu từ đỏ tới hồng) và site/kien.json ([[trang, tên], …] đúng thứ tự trong ảnh).
// Bỏ icon xám, icon quá tối và icon nhiều màu lẫn lộn vì chúng làm mất nét chữ.
import fs from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { default: sharp } = await import(process.env.SHARP ? pathToFileURL(process.env.SHARP).href : 'sharp');
const goc = p => new URL('../site/' + p, import.meta.url), { apps } = JSON.parse(await fs.readFile(goc('data.json'), 'utf8')), co = new Set(await fs.readdir(goc('bieu-tuong/'))), ds = [];
for (const a of apps) {
  const f = a.page + '.webp'; if (!a.page || a.archived || !co.has(f)) continue;
  const anh = await fs.readFile(goc('bieu-tuong/' + f)), { data } = await sharp(anh).ensureAlpha().resize(24, 24, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true }); let hx = 0, hy = 0, w = 0, so = 0, sang = 0, dam = 0;
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, al] = data.subarray(i, i + 4); if (al < 40) continue; so++; sang += .3 * r + .59 * g + .11 * b; const M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m; if (!c) continue;
    const h = (M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4) / 6 * 2 * Math.PI, k = c / 255 * al / 255; if (k > .25) dam++; hx += Math.cos(h) * k; hy += Math.sin(h) * k; w += k;
  }
  if (so > 288 && dam / 576 > .2 && Math.hypot(hx, hy) / w > .45 && sang / so > 82) ds.push({ a, anh, mau: (Math.atan2(hy, hx) / (2 * Math.PI) + 1.05) % 1 });
}
ds.sort((x, y) => x.mau - y.mau); const COT = 20, HANG = Math.ceil(ds.length / COT);
const o = await Promise.all(ds.map(async (x, i) => ({ input: await sharp(x.anh).resize(64, 64).png().toBuffer(), left: i % COT * 64, top: Math.floor(i / COT) * 64 })));
await sharp({ create: { width: COT * 64, height: HANG * 64, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 0 } } }).composite(o).webp({ quality: 80, effort: 6 }).toFile(fileURLToPath(goc('anh/kien.webp')));
await fs.writeFile(goc('kien.json'), JSON.stringify(ds.map(x => [x.a.page, x.a.name])) + '\n'); // Đổi số ?v= để trình duyệt không ghép ảnh cũ với tên mới
const js = await fs.readFile(goc('kien.js'), 'utf8'); await fs.writeFile(goc('kien.js'), js.replace(/(\/(?:anh\/kien\.webp|kien\.json)\?v=)(\d+)/g, (_, a, n) => a + (Number(n) + 1)));
console.log(`Đã ghép ${ds.length} icon, ${HANG} hàng`);
