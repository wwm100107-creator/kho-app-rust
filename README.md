# Kiến Tha

Tên cũ là Kho App Rust, đổi ngày 31/12/2026. Tên repo vẫn giữ `kho-app-rust`. Địa chỉ cũ `kho-app-rust.vercel.app` tự chuyển sang địa chỉ mới (mục `redirects` trong `site/vercel.json`), trừ `/api/` và file xác minh của Google. Bản tiếng Anh viết "Kien Tha".

Trang: https://kientha.vercel.app

- `apps.json`: danh sách app do người chọn (`win`: có bản Windows, `pick`: nên thử; `asset`: mẫu tên file tải nếu script chọn sai, hoặc `false` để ẩn nút tải; `assetLinux`: như vậy cho Linux; `nameEn`: tên không dấu cho bản tiếng Anh; `viet`: có giao diện tiếng Việt, 2 là dịch từ 80% trở lên, 1 là một phần, tính bằng cách so file dịch với file tiếng Anh trong mã nguồn, soát 27/12/2026).
- `scripts/update.mjs`: lấy số sao, ngày cập nhật, phiên bản, ghi ra `site/data.json`.
- `scripts/download.mjs`: chọn file tải cho Windows 64-bit trong bản phát hành mới nhất.
- `scripts/pages.mjs`: tạo trang riêng cho từng app vào `site/app/` và `site/sitemap.xml`. Chạy trước khi đăng web; hai phần này không lưu trong repo.
- `content/`: nội dung viết tay. `bai-viet.txt` là bài cho từng app (dòng `!` là cảnh báo trang giả hoặc dự án sắp dừng), `cai.json` là lệnh cài winget và Homebrew do `scripts/cai.mjs` tìm (chạy lại vài tháng một lần), `tai-ve.json` là trang tải chính thức của app không để file trên GitHub, `thay-the.txt` là trang thay thế phần mềm, `nhu-cau.txt` là trang theo nhu cầu, `so-sanh.txt` là các nhóm app đem ra so sánh với nhau, `anh.json` ghi nguồn và giấy phép của ảnh trong `site/anh/`.
- `site/app.css`: kiểu dùng chung cho mọi trang. `site/bieu-tuong/`: biểu tượng app, nguồn ghi trong `content/bieu-tuong.json`; app không có biểu tượng thì hiện tên lệnh hoặc chữ viết tắt.
- Trong `site/index.html` và `site/kho.js` (mã của trang chính), các đoạn giữa `<!--MENU-->`, `<!--WALL-->`, `<!--HOME-->`, `<!--KHO-->` (danh sách dựng sẵn, chạy bằng đoạn `/*THE*/` trong kho.js), `<!--FOOT-->`, `/*ICONS*/`, `/*TILE*/` do `scripts/pages.mjs` chèn vào, đừng sửa tay. `site/404.html` cũng do script tạo.
- `site/vi.json`: mô tả tiếng Việt cho repo top không nằm trong kho app.
- `scripts/crawl.mjs`: quét mọi repo Rust từ 50 sao và mọi repo GitHub từ 3000 sao, ghi vào nhánh `data`. Nhánh này chỉ giữ một bản mới nhất, kèm số sao 9 ngày gần nhất trong `hist/`.
- `scripts/fake.mjs`: nhận ra repo có dấu hiệu bơm sao (tài khoản mới lập, nhiều sao mà không ai fork) để ẩn khỏi danh sách và bảng xếp hạng.
- `site/tim.js`: tìm theo nhu cầu, tách câu thành từng ý rồi đếm app nào khớp nhiều ý. Sửa bộ từ ở đầu file khi có câu tìm sai.
- `site/api/kho.mjs`: máy chủ nhỏ trên Vercel (Gemini, wishlist, phiếu, đánh giá, bot Telegram). Kho dữ liệu là Neon Postgres (`kho-app-rust-db`, gói Free, Singapore). Khóa đặt trong Vercel, không ghi vào mã. Thử bằng `node scripts/thu.mjs`. Vercel gọi `?v=hangngay` mỗi sáng để kiểm tra web, có sự cố thì nhắn Telegram, thứ Hai gửi báo cáo kèm file sao lưu. Tin nhắn gửi từ trang giới thiệu cũng tới bot, xem lại bằng `/tinnhan`, xóa khỏi kho dữ liệu khi bấm đã đọc hoặc sau 90 ngày. Bot có `/baocao`, `/saoluu`, `/tatbao`.
- `site/api/_goc.mjs`: đọc README của dự án, lọc sạch HTML theo danh sách cho phép, nhận ra giấy phép (không rõ hoặc cấm thì không đăng lại), tách từng đoạn chữ để dịch. `site/api/_thu-vien.mjs` là marked và parse5 gộp sẵn. Bản dịch cất ở `goc:<repo>` trong Neon: app thì giữ mãi và xem lại sau 14 ngày, repo khác giữ 45 ngày. `?v=goc` trả trang gốc, `?v=dich` dịch khi có người mở, `?v=dichnen` dịch dần app trong kho (GitHub gọi mỗi giờ, trong `update.yml`). Phần hiển thị ở `site/goc.js`, trang chi tiết repo ở `/repo/?r=chủ/tên` (`site/repo.js`).
- `.github/workflows/kiem-tra.yml`: mỗi lần sửa mã thì tự chạy `thu-tim.mjs` (chấm ô tìm), `thu.mjs` (máy chủ), `thu-web.mjs` (giao diện). Đỏ thì đừng đăng.
- `site/vercel.json` cấm mọi mã nội tuyến và máy chủ lạ (Content-Security-Policy). Thêm nguồn ngoài mới thì phải khai ở đó.
- `scripts/ranking.mjs`: tính bảng xếp hạng từ kết quả quét, ghi ra `site/ranking.json`.
- `candidates.md`: app mới chờ duyệt, script tự tạo. `ignore.json`: repo không muốn thấy nữa.
- `.github/workflows/update.yml`: cập nhật kho app khoảng mỗi giờ, quét toàn bộ repo khoảng 6 tiếng một lần. `scripts/due.mjs` xem số liệu nào đã cũ để chạy đúng phần đó.
- `.github/workflows/hen-gio.yml`: hẹn giờ dự phòng vì lịch của GitHub hay bỏ lượt. Chờ 60 phút, gọi `update.yml`, rồi tự đặt lượt kế tiếp.
- Trang đọc `data.json` thẳng từ GitHub nên không cần đăng lại khi chỉ có dữ liệu đổi.
- Đăng web: `node scripts/dang.mjs`. Lệnh này dựng trang, chạy hết bài thử, đăng lên Vercel rồi gọi thử web thật; hỏng thì tự quay về bản trước. Đừng gọi `vercel deploy` trực tiếp. Gom các sửa đổi lại, thử trên máy rồi mới đăng.
