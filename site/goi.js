// Gọi máy chủ /api/kho/. Dùng chung cho trang chính, trang app và bảng ý tưởng.
(() => {
  const API = "/api/kho/?v=";
  const get = v => fetch(API + v).then(r => (r.ok ? r.json() : null)).catch(() => null);
  let state;
  // Mã ngẫu nhiên của trình duyệt này, để mỗi máy chỉ tính một phiếu. Máy chủ không lưu nguyên mã.
  const device = () => { try { let m = localStorage.getItem("kho-may"); if (!m) localStorage.setItem("kho-may", m = crypto.randomUUID()); return m; } catch { return window.khoMay ??= crypto.randomUUID(); } };
  // Phép tính nhỏ (dưới 2 giây) khiến việc gửi hàng loạt bằng bot trở nên tốn kém.
  async function work() {
    const t = await get("ve"); if (!t) throw new Error("Không kết nối được máy chủ, thử lại sau.");
    const enc = new TextEncoder();
    for (let from = 0; ; from += 256) {
      const got = await Promise.all(Array.from({ length: 256 }, (_, i) => crypto.subtle.digest("SHA-256", enc.encode(t.ve + ":" + (from + i)))));
      const k = got.findIndex(b => new DataView(b).getUint32(0) >>> (32 - t.bit) === 0);
      if (k >= 0) return { ve: t.ve, so: from + k };
    }
  }
  async function send(v, body, ticket = true) {
    try {
      const r = await fetch(API + v, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, ...(ticket ? { may: device(), ...await work() } : {}) }) });
      const d = await r.json(); return r.ok ? d : { loi: d.loi || "Không gửi được, thử lại sau." };
    } catch (e) { return { loi: e instanceof TypeError ? "Không kết nối được, kiểm tra mạng rồi thử lại." : e.message }; }
  }
  window.Goi = { get, send, state: () => (state ??= get("trangthai").then(x => x ?? { ai: false, kho: false })) };
})();
