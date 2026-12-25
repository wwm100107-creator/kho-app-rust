// Nhận ra repo có dấu hiệu bơm sao: tài khoản vừa lập, đăng repo ngay, nhiều sao mà gần như không ai fork.
// Tháng 12/2026 có hơn 1.900 repo Rust kiểu này, phần lớn mạo danh phần mềm thương mại.
// Mỗi mục cần: repo, created, ownerCreated (chuỗi ngày giờ), stars, forks.
// Ẩn oan dự án nào thì ghi tên vào đây, dạng 'chủ/tên', để luôn hiện lại.
const KEEP = new Set([]);
const DAY = 864e5, NEW_DAYS = 30, MIN_STARS = 150, BURST = 20;

export function findFake(list) {
  const young = list.filter(r => r.ownerCreated && !KEEP.has(r.repo) && Date.parse(r.created) - Date.parse(r.ownerCreated) <= NEW_DAYS * DAY);
  const perDay = new Map();
  for (const r of young) if (r.forks === 0) { const d = r.created.slice(0, 10); perDay.set(d, (perDay.get(d) ?? 0) + 1); }
  return new Set(young.filter(r =>
    (r.stars >= MIN_STARS && r.forks <= Math.max(1, r.stars * 0.005)) ||       // nhiều sao mà không ai fork
    (r.forks === 0 && perDay.get(r.created.slice(0, 10)) >= BURST)             // cùng ngày có cả loạt như vậy
  ));
}
