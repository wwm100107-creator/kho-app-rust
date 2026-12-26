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
  // App đã lưu vừa ra bản mới: so với bản đã thấy lần trước, nhớ ngay trong trình duyệt này. done: coi như đã xem.
  const box = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const favs = () => { const v = box("kho-fav", []); return new Set(Array.isArray(v) ? v : []); };
  function fresh(d, done = false) {
    const mine = favs(), old = box("kho-ban", {}), seen = old.v ?? {}, next = {}, out = [];
    if (old.luc > d.generated) return out;   // số liệu cũ hơn lần trước thì bỏ qua, khỏi báo nhầm
    for (const a of d.apps) if (mine.has(a.repo) && a.version) {
      const isNew = a.repo in seen && seen[a.repo] !== a.version; if (isNew) out.push(a);
      next[a.repo] = isNew && !done ? seen[a.repo] : a.version;
    }
    try { localStorage.setItem("kho-ban", JSON.stringify({ luc: d.generated, v: next })); } catch { /* trình duyệt chặn lưu thì không báo được */ }
    return out;
  }
  window.Goi = { get, send, favs, fresh, state: () => (state ??= get("trangthai").then(x => x ?? { ai: false, kho: false })) };
})();

// Đếm lượt xem: gom các trang đã mở, rời web thì gửi một lần. Không kèm mã máy hay thông tin nào về người xem.
(() => {
  if (navigator.webdriver && !window.khoThuDem) return;
  const BAG = "kho-xem", box = { get: (s, k) => { try { return s().getItem(k); } catch { return null; } }, set: (s, k, v) => { try { s().setItem(k, v); } catch { /* bị chặn thì thôi */ } } };
  // Khách ở châu Âu (đoán theo múi giờ): không lưu gì trên máy họ để đếm, mỗi trang tự gửi và không nói là khách mới hay cũ.
  let zone = ""; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ""; } catch { /* không rõ thì thôi */ }
  const eu = /^(Europe\/|Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)|Arctic\/|Asia\/Nicosia)/.test(zone), tab = () => sessionStorage, here = () => localStorage;
  const from = () => {
    const ua = navigator.userAgent; if (/Zalo/i.test(ua)) return "zalo"; if (/FBAN|FBAV|Messenger/.test(ua)) return "facebook"; if (/TikTok|musical_ly/i.test(ua)) return "tiktok";
    let h = ""; try { h = new URL(document.referrer).hostname; } catch { return "thang"; }
    if (h === location.hostname) return "";
    return [["google", /(^|\.)google\./], ["bing", /(^|\.)bing\.com$/], ["coccoc", /coccoc/], ["facebook", /facebook\.com$|messenger\.com$/], ["zalo", /zalo/], ["tiktok", /tiktok/], ["youtube", /youtube\.com$|youtu\.be$/], ["github", /github\.com$/], ["ai", /chatgpt|openai|gemini|perplexity|claude\.ai|copilot/]].find(([, r]) => r.test(h))?.[0] ?? "khac";
  };
  let bag; try { bag = JSON.parse(box.get(tab, BAG)); } catch { /* hỏng thì làm lại */ }
  if (!Array.isArray(bag?.x)) bag = { x: [], tu: from() };
  const keep = () => { if (!eu) box.set(tab, BAG, JSON.stringify(bag)); };
  const seen = () => { bag.x = [...bag.x, location.pathname].slice(-30); keep(); };
  if (document.visibilityState === "visible") seen(); else document.addEventListener("visibilitychange", seen, { once: true });   // trang mở ngầm thì chờ tới khi được nhìn
  // Bấm sang trang khác trong web thì chưa gửi, để cả lượt ghé chỉ tốn một lần gửi.
  let going = 0;
  document.addEventListener("click", e => { const a = e.target.closest?.("a[href]"); if (a && a.origin === location.origin && a.pathname !== location.pathname && !a.target && !e.ctrlKey && !e.metaKey && !e.shiftKey) going = Date.now(); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden" || (!eu && Date.now() - going < 4000) || !bag.x.length) return;
    if (eu) { navigator.sendBeacon("/api/kho/?v=xem", JSON.stringify({ x: bag.x, moi: false, lai: false, tu: "" })); bag = { x: [], tu: "" }; return; }
    const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }), last = box.get(here, "kho-ngay"), first = last !== day;
    if (navigator.sendBeacon("/api/kho/?v=xem", JSON.stringify({ x: bag.x, moi: first, lai: first && !!last, tu: bag.tu }))) { bag = { x: [], tu: "" }; keep(); box.set(here, "kho-ngay", day); }
  });
})();
