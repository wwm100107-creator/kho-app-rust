// Tên trong địa chỉ trang riêng của app, ví dụ "Jujutsu (jj)" -> "jujutsu-jj".
export const slugOf = name => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
