// Những nơi phát tin mà trang Tin tức đọc thẳng. Cả máy chủ (_tin.mjs) và lúc dựng trang (scripts/pages.mjs) dùng chung danh sách này.
//   id    mã ngắn, không đổi sau khi đã đăng     ten   tên hiện trên trang
//   chu   chữ tắt trong ô màu                     mau   màu của ô (độ, 0 đến 360)
//   l     nhóm mặc định: ai, ma (lập trình), app, bm (bảo mật), cn (công nghệ nói chung)
//   u     địa chỉ luồng                           moi   số phút giữa hai lần đọc
//   goc   1: chính nơi phát ra tin, hiện ngay     loc   1: có tin ngoài lề, phải xếp nhóm xong mới hiện
//   ngay  giữ tin mấy ngày (không ghi: 3)           toi   nhiều nhất bao nhiêu tin cùng lúc trong danh sách
// Chỉ lấy nguồn gốc ở nước ngoài, không lấy báo Việt Nam.
export const NGUON = [
  { id: 'openai', ten: 'OpenAI', chu: 'OA', mau: 165, l: 'ai', goc: 1, ngay: 7, moi: 1, u: 'https://openai.com/news/rss.xml' },
  { id: 'anthropic', ten: 'Anthropic', chu: 'An', mau: 25, l: 'ai', goc: 1, ngay: 7, moi: 1, u: 'https://www.anthropic.com/sitemap.xml' },
  { id: 'deepmind', ten: 'Google DeepMind', chu: 'GD', mau: 225, l: 'ai', goc: 1, ngay: 7, moi: 2, u: 'https://deepmind.google/blog/rss.xml' },
  { id: 'google-ai', ten: 'Google AI', chu: 'G', mau: 240, l: 'ai', goc: 1, ngay: 7, moi: 2, u: 'https://blog.google/innovation-and-ai/technology/ai/rss/' },
  { id: 'nvidia', ten: 'NVIDIA', chu: 'NV', mau: 95, l: 'ai', goc: 1, loc: 1, ngay: 7, moi: 3, u: 'https://blogs.nvidia.com/feed/' },
  { id: 'hf', ten: 'Hugging Face', chu: 'HF', mau: 48, l: 'ai', goc: 1, ngay: 5, moi: 3, u: 'https://huggingface.co/blog/feed.xml' },
  { id: 'github', ten: 'GitHub', chu: 'GH', mau: 260, l: 'ma', goc: 1, ngay: 7, moi: 2, u: 'https://blog.github.com/feed/' },
  { id: 'github-moi', ten: 'GitHub Changelog', chu: 'GH', mau: 290, l: 'ma', goc: 1, ngay: 5, moi: 1, u: 'https://blog.github.com/changelog/feed/' },
  { id: 'rust', ten: 'Rust', chu: 'Rs', mau: 14, l: 'ma', goc: 1, ngay: 10, moi: 5, u: 'https://blog.rust-lang.org/feed.xml' },
  { id: 'cloudflare', ten: 'Cloudflare', chu: 'CF', mau: 32, l: 'ma', goc: 1, ngay: 7, moi: 3, u: 'https://blog.cloudflare.com/rss/' },
  { id: 'windows', ten: 'Windows', chu: 'Wi', mau: 205, l: 'app', goc: 1, ngay: 7, moi: 3, u: 'https://blogs.windows.com/feed/' },
  { id: 'apple', ten: 'Apple', chu: 'Ap', mau: 320, l: 'app', goc: 1, loc: 1, ngay: 7, moi: 2, u: 'https://www.apple.com/newsroom/rss-feed.rss' },
  { id: 'hn', toi: 34, ten: 'Hacker News', chu: 'HN', mau: 40, loc: 1, moi: 1, u: 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=50' },
  { id: 'lobsters', toi: 12, ten: 'Lobsters', chu: 'Lo', mau: 5, l: 'ma', loc: 1, moi: 5, u: 'https://lobste.rs/rss' },
  { id: 'ph', toi: 6, ten: 'Product Hunt', chu: 'PH', mau: 18, l: 'app', loc: 1, moi: 5, u: 'https://www.producthunt.com/feed' },
  { id: 'techcrunch', toi: 24, ten: 'TechCrunch', chu: 'TC', mau: 145, loc: 1, moi: 1, u: 'https://techcrunch.com/feed/' },
  { id: 'bleeping', toi: 16, ten: 'BleepingComputer', chu: 'BC', mau: 215, l: 'bm', loc: 1, moi: 2, u: 'https://www.bleepingcomputer.com/feed/' },
  { id: 'simon', ten: 'Simon Willison', chu: 'SW', mau: 275, l: 'ai', ngay: 5, moi: 5, u: 'https://simonwillison.net/atom/entries/' }
];
// Nhóm trên thanh lọc. Tin nhóm cn chỉ nằm trong "Tất cả".
export const NHOM = { ai: 'AI', ma: 'Lập trình', app: 'App', bm: 'Bảo mật' };
