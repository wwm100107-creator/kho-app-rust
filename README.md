# Kho App Rust

Trang: https://kho-app-rust.netlify.app

- `apps.json`: danh sách app do người chọn (`win`: có bản Windows, `pick`: nên thử).
- `scripts/update.mjs`: lấy số sao, ngày cập nhật, phiên bản, ghi ra `site/data.json`.
- `scripts/ranking.mjs`: bảng xếp hạng repo, ghi ra `site/ranking.json`. `history.json` lưu số sao 9 ngày gần nhất để tính mức tăng.
- `candidates.md`: app mới chờ duyệt, script tự tạo. `ignore.json`: repo không muốn thấy nữa.
- `.github/workflows/update.yml`: chạy script mỗi ngày. Trang đọc `data.json` thẳng từ GitHub nên không cần đăng lại Netlify khi chỉ có dữ liệu đổi.
