// Đọc trang gốc (README) của dự án ngay trong web. Dùng ở trang app và trang chi tiết repo.
// Máy chủ đã lọc sạch HTML và chỉ trả về thẻ trong danh sách cho phép; CSP chặn mọi mã nội tuyến.
(() => {
  const box = document.getElementById("goc"); if (!box) return;
  const $ = id => document.getElementById(id), body = $("goc-chu"), say = $("goc-bao"), more = $("goc-mo"), pick = $("goc-ng"), repo = box.dataset.repo, short = body.classList.contains("thu");
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return;
  const EN = document.documentElement.lang === "en", hub = "https://github.com/" + repo, first = body.innerHTML, kept = {}; let now = EN ? "goc" : "vi", open = !short;
  const el = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text, ...more }), out = text => el("a", text, { href: hub, target: "_blank", rel: "noopener" });
  const ask = goc => Goi.get("goc&r=" + encodeURIComponent(repo) + (goc ? "&ng=goc" : ""));
  const fit = () => { if (!short) return; const tall = body.scrollHeight > 620; body.classList.toggle("thu", tall && !open); more.hidden = !tall; more.textContent = open ? "Thu gọn" : "Đọc tiếp toàn bộ"; more.setAttribute("aria-expanded", open); };
  const grow = () => { if (short && !open) { open = true; fit(); } };
  const NO = { "giay-phep": "Dự án này không ghi rõ giấy phép cho đăng lại, nên mời bạn đọc ở ", "khong-co": "Chưa đọc được trang giới thiệu của dự án này. Bạn xem thử ở ", ngoai: "Repo này không có trong danh sách của Kho App Rust nên không mở ở đây. Bạn xem ở " };
  function stop(why) { body.innerHTML = first; body.classList.remove("thu", "cho"); more.hidden = true; say.replaceChildren(why ?? NO["khong-co"], out("trang GitHub của dự án"), "."); document.dispatchEvent(new CustomEvent("goc", { detail: null })); }
  function draw(d, extra) {
    body.classList.remove("cho"); body.innerHTML = d.html; body.lang = d.vi ? "vi" : "";
    if (d.cut) { const p = el("p", "Trang gốc còn dài. ", { className: "note" }); p.append(out("Đọc tiếp trên GitHub")); body.append(p); }
    const src = [d.may ? "Bản dịch máy từ " : "Lấy nguyên từ ", out("trang gốc của dự án"), `, theo giấy phép ${d.lic}.`, d.may ? " Có thể có chỗ dịch chưa chuẩn." : ""];
    say.replaceChildren(...(extra ? [extra] : src)); fit(); document.dispatchEvent(new CustomEvent("goc", { detail: d }));
  }
  async function start() {
    const d = await ask(EN); if (!d) return stop("Chưa lấy được trang gốc lúc này. Bạn xem tạm ở "); if (d.khong) return stop(NO[d.khong]);
    kept[now] = d; if (!EN && (d.may || d.can)) pick.hidden = false;
    if (!d.can || EN) return draw(d);
    draw(d, "Đang dịch sang tiếng Việt, thường mất chưa tới một phút. Bạn đọc tạm bản gốc nhé.");
    let v = await Goi.send("dich", { r: repo });
    for (let i = 0; v.cho && i < 7; i++) { await new Promise(ok => setTimeout(ok, 15000)); const x = await ask(); if (x && !x.can) v = x; }
    for (let i = 0; v.khong === "ban" && i < 3; i++) { say.textContent = "Máy dịch đang đông người, tự thử lại sau ít giây. Bạn đọc tạm bản gốc nhé."; await new Promise(ok => setTimeout(ok, 25000)); v = await Goi.send("dich", { r: repo }); }
    if (v.html) { kept.vi = v; if (now === "vi") draw(v); return; }
    if (now === "vi" || !d.may) say.replaceChildren(v.khong === "het" ? "Hôm nay đã dùng hết lượt dịch miễn phí, mai bạn quay lại nhé. Dưới đây là bản gốc của " : "Chưa dịch được lúc này, bạn thử lại sau ít phút. Dưới đây là bản gốc của ", out("dự án"), `, theo giấy phép ${d.lic}.`);
    if (!d.may) pick.hidden = true;
  }
  pick?.addEventListener("click", async e => {
    const b = e.target.closest("[data-ng]"); if (!b || b.dataset.ng === now) return; now = b.dataset.ng; for (const x of pick.children) x.setAttribute("aria-pressed", x === b);
    const d = kept[now] ??= await ask(now === "goc"); if (d?.html && b.dataset.ng === now) draw(d); else if (!d) say.textContent = "Chưa lấy được bản này, thử lại sau.";
  });
  more.addEventListener("click", () => { open = !open; fit(); if (!open) box.scrollIntoView({ block: "start" }); });
  // Bấm mục lục hoặc dùng phím Tab đi vào phần đang ẩn thì mở hết ra.
  body.addEventListener("click", e => { if (e.target.closest('a[href^="#"]')) grow(); }); body.addEventListener("focusin", e => { if (e.target.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom - 60) grow(); });
  body.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.remove(); }, true); body.addEventListener("load", fit, true);
  // Trang app: gần kéo tới nơi mới tải. Trang repo: tải ngay.
  if (!short) return start();
  const eye = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { eye.disconnect(); start(); } }, { rootMargin: "900px 0px" }); eye.observe(box);
})();
