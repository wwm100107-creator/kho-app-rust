// Chế độ ngày đêm. File này chạy ngay trong <head>, trước khi trang được vẽ, để người chọn ban đêm không bị lóe nền trắng.
// Chưa bấm gì thì theo máy. Chỉ ghi nhớ khi chọn khác với máy, nên bấm về đúng màu của máy là trang lại theo máy.
(() => {
  const KEY = "kho-mau", root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const system = () => dark.matches ? "dem" : "ngay";
  const read = () => { try { const v = localStorage.getItem(KEY); return v === "ngay" || v === "dem" ? v : ""; } catch { return ""; } };
  const save = v => { try { v === system() ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch { /* chỉ giữ trong lần mở này */ } };
  const bar = document.createElement("meta"); bar.name = "theme-color"; document.head.append(bar);

  const paint = v => {
    root.dataset.mau = v; bar.content = v === "dem" ? "#191E22" : "#FFFFFF";
    const b = document.querySelector(".mau"), t = v === "dem" ? "Chuyển sang ban ngày" : "Chuyển sang ban đêm"; if (b) { b.title = t; b.setAttribute("aria-label", t); }
  };
  const sync = () => paint(read() || system());

  // Như bật tắt đèn trong kho: sang ngày thì ánh sáng tỏa ra từ nút, sang đêm thì ánh sáng rút về nút.
  let now, light;
  const flip = b => {
    const next = root.dataset.mau === "dem" ? "ngay" : "dem", done = t => { if (now === t) { delete root.dataset.doi; light?.cancel(); b.style.removeProperty("--tre"); } };
    save(next); light?.cancel(); // vòng sáng lần trước còn giữ hình cuối, để lại là che sai lần này
    if (!document.startViewTransition) { const t = now = {}; root.dataset.doi = "mo"; paint(next); setTimeout(done, 400, t); return; }
    const k = b.getBoundingClientRect(), x = k.left + k.width / 2, y = k.top + k.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const time = Math.min(760, 420 + far * .22); root.dataset.doi = calm.matches ? "diu" : next; b.style.setProperty("--tre", (calm.matches ? 220 : next === "dem" ? time * .8 : 30) + "ms");
    const t = now = document.startViewTransition(() => paint(next));
    t.ready.then(() => {
      if (root.dataset.doi === "diu") return;
      const ring = [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`], day = next === "ngay";
      light = root.animate({ clipPath: day ? ring : ring.reverse() }, { duration: time, easing: "cubic-bezier(.6, 0, .25, 1)", fill: "both", pseudoElement: `::view-transition-${day ? "new" : "old"}(root)` });
    }).catch(() => { /* trình duyệt bỏ qua chuyển động thì màu vẫn đổi */ });
    t.finished.finally(() => done(t));
  };

  sync();
  document.addEventListener("DOMContentLoaded", sync);
  document.addEventListener("click", e => { const b = e.target.closest?.(".mau"); if (b) flip(b); });
  dark.addEventListener("change", sync);
  addEventListener("storage", e => { if (e.key === KEY || e.key === null) sync(); }); // đổi ở tab khác
  addEventListener("pageshow", e => { if (e.persisted) sync(); }); // bấm nút quay lại
})();
