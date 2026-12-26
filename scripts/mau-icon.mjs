// Tìm màu nổi nhất của từng biểu tượng để pha nền đầu trang app. Chạy lại khi thêm biểu tượng mới:
//   SHARP=<đường dẫn tới sharp/lib/index.js> node scripts/mau-icon.mjs
// Không trộn đều các màu, vì trộn cam với xanh ra màu đục. Chia vòng màu thành 24 phần, lấy phần đậm và nhiều nhất.
// Biểu tượng chỉ có đen, trắng, xám thì không ghi, trang giữ nền trung tính.
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { default: sharp } = await import(process.env.SHARP ? pathToFileURL(process.env.SHARP).href : 'sharp');
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => Math.round(255 * Math.min(1, Math.max(0, v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)));
const lab = (r, g, b) => { [r, g, b] = [lin(r), lin(g), lin(b)]; const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const hex = (L, C, h) => { const a = C * Math.cos(h), b = C * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => gam(v).toString(16).padStart(2, '0')).join('').toUpperCase(); };

const dir = new URL('../site/bieu-tuong/', import.meta.url), out = {}, plain = [];
for (const f of (await fs.readdir(dir)).filter(f => f.endsWith('.webp')).sort()) {
  const { data } = await sharp(await fs.readFile(new URL(f, dir))).ensureAlpha().resize(48, 48, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true }), N = 24, bins = Array.from({ length: N }, () => [0, 0, 0]); let seen = 0, color = 0;
  for (let i = 0; i < data.length; i += 4) {
    const o = data[i + 3] / 255; if (o < .5) continue; seen++;
    const [, a, b] = lab(data[i], data[i + 1], data[i + 2]), C = Math.hypot(a, b); if (C < .045) continue; color++;
    const k = Math.floor((Math.atan2(b, a) / (2 * Math.PI) + 1) % 1 * N); bins[k][0] += C; bins[k][1] += a; bins[k][2] += b;
  }
  const page = f.slice(0, -5); if (color < seen * .05) { plain.push(page); continue; }
  const sum = k => [0, 1, 2].map(j => bins[(k + N - 1) % N][j] * .6 + bins[k][j] + bins[(k + 1) % N][j] * .6), best = bins.map((_, k) => sum(k)).sort((x, y) => y[0] - x[0])[0];
  out[page] = hex(.64, .14, Math.atan2(best[2], best[1]));
}
await fs.writeFile(new URL('../content/mau-icon.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length} biểu tượng có màu, ${plain.length} biểu tượng đen trắng`);
