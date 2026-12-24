// Quyết định lượt này làm gì, dựa vào tuổi của số liệu. GitHub hay chạy lịch trễ hoặc bỏ lượt,
// nên lịch gọi 30 phút một lần và ở đây bỏ qua khi số liệu còn mới.
import fs from 'node:fs/promises';

const APP_MINUTES = 50, CRAWL_MINUTES = 330;   // kho app khoảng mỗi giờ, quét toàn bộ khoảng 6 giờ
const { EVENT = 'schedule', FULL } = process.env;
const old = async (file, limit) => {
  try { return !((Date.now() - Date.parse(JSON.parse(await fs.readFile(file, 'utf8')).generated)) / 6e4 < limit); } catch { return true; }
};
const app = EVENT !== 'schedule' || await old('site/data.json', APP_MINUTES);
const crawl = EVENT === 'push' || FULL === 'true' || await old('all/index.json', CRAWL_MINUTES);
console.log(`app=${app}\ncrawl=${crawl}`);
