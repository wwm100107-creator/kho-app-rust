// Chế độ ngày đêm. File này chạy ngay trong <head>, trước khi trang được vẽ, để người chọn ban đêm không bị lóe nền trắng.
// Chưa bấm gì thì theo máy. Chỉ ghi nhớ khi chọn khác với máy, nên bấm về đúng màu của máy là trang lại theo máy.
(() => {
  const KEY = "kho-mau", root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const system = () => dark.matches ? "dem" : "ngay";
  const read = () => { try { const v = localStorage.getItem(KEY); return v === "ngay" || v === "dem" ? v : ""; } catch { return ""; } };
  const save = v => { try { v === system() ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch { /* chỉ giữ trong lần mở này */ } };
  const bar = document.createElement("meta"); bar.name = "theme-color"; document.head.append(bar);

  const paint = v => {
    root.dataset.mau = v; bar.content = v === "dem" ? "#0B0E0C" : "#F3F5F0";
    const b = document.querySelector(".mau"), t = v === "dem" ? "Chuyển sang ban ngày" : "Chuyển sang ban đêm"; if (b) { b.title = t; b.setAttribute("aria-label", t); }
  };
  const sync = () => paint(read() || system());

  // Như bật tắt đèn trong kho: sang ngày thì ánh sáng tỏa ra từ nút, sang đêm thì ánh sáng rút về nút.
  let now, light, want; // want: màu đang đổi tới. Trình duyệt vẽ màu mới trễ một nhịp, đọc màu đang hiện thì bấm nhanh hai lần sẽ mất một lần
  const flip = b => {
    const next = want = (root.dataset.doi ? want : root.dataset.mau) === "dem" ? "ngay" : "dem", done = t => { if (now === t) { delete root.dataset.doi; light?.cancel(); b.style.removeProperty("--tre"); } };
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

  // Sang trang khác: biểu tượng app bay từ thẻ vừa bấm tới đầu trang app, bấm quay lại thì bay về thẻ cũ.
  // Trình duyệt chưa có chuyển trang kiểu này, hoặc máy đặt giảm chuyển động, thì trang chỉ mờ dần hoặc mở như thường.
  let clicked, held; const APP = /^\/(en\/)?app\/[a-z0-9-]+\/$/, head = () => document.querySelector(".app-head .ic");
  const seen = e => { const k = e?.getBoundingClientRect(); return k?.width && k.bottom > 0 && k.top < innerHeight && k.right > 0 && k.left < innerWidth ? e : null; };
  const iconOf = a => seen(a.querySelector(".ic") ?? a.closest(".card, .line, li")?.querySelector(".ic"));
  const linkTo = path => { for (const a of document.querySelectorAll(`a[href="${path}"]`)) { const i = iconOf(a); if (i) return i; } return null; };
  const hold = (e, t) => { held?.style.removeProperty("view-transition-name"); held = e; if (!e) return; e.style.viewTransitionName = "bieu-tuong"; t.finished.catch(() => {}).then(() => { if (held === e) hold(null); }); };
  const quiet = t => { for (const p of [t?.ready, t?.finished]) p?.catch(() => { /* trình duyệt bỏ qua chuyển động thì trang vẫn mở */ }); };
  // Đã cuộn qua thanh menu thì đừng bắt nó bay cả quãng dài từ trên xuống trang mới, cứ hiện ra tại chỗ
  const khuat = () => { const w = document.querySelector(".site .wrap"); root.toggleAttribute("data-khuat", !!w && w.getBoundingClientRect().bottom < 0); };
  document.addEventListener("click", e => { clicked = e.target.closest?.("a[href]"); }, true);
  addEventListener("pageswap", e => {
    quiet(e.viewTransition); khuat();
    if (!e.viewTransition || calm.matches || !e.activation?.entry?.url) return; const to = new URL(e.activation.entry.url).pathname;
    hold(clicked?.pathname === to && APP.test(to) ? iconOf(clicked) : e.activation.navigationType === "traverse" && APP.test(location.pathname) ? seen(head()) : null, e.viewTransition); clicked = null;
  });
  addEventListener("pagereveal", e => {
    quiet(e.viewTransition); khuat(); const bo = () => root.removeAttribute("data-khuat"); e.viewTransition ? e.viewTransition.finished.then(bo, bo) : bo();
    if (!e.viewTransition || calm.matches) return hold(null); const act = window.navigation?.activation, from = act?.from?.url ? new URL(act.from.url).pathname : "";
    hold(act?.navigationType === "traverse" && APP.test(from) ? linkTo(from) : APP.test(location.pathname) ? seen(head()) : null, e.viewTransition);
  });

  // Trang mở thẳng một mục bằng link có dấu #, hoặc người xem đã lưu app: ghi dấu để app.css chừa đúng chỗ ngay lần vẽ đầu, khỏi lóe mục khác rồi nhảy.
  // Script của trang xóa dấu khi đã tự vẽ xong.
  if (location.hash.length > 1) root.dataset.neo = location.hash.slice(1);
  try { const n = JSON.parse(localStorage.getItem("kho-fav")).length; if (n) { root.dataset.luu = n; root.style.setProperty("--luu", Math.min(12, n)); } } catch { /* chưa lưu app nào */ }
  // Máy Mac, Linux cũng ghi dấu: trang Cài nhiều dựng sẵn cho Windows, nhờ dấu này mà app của máy đó hiện ngay. Không có dấu là Windows hoặc điện thoại.
  const ua = navigator.userAgent, he = /Android|iPhone|iPad/.test(ua) ? "" : /Mac OS X/.test(ua) ? "mac" : /Linux|X11/.test(ua) ? "linux" : ""; if (he) root.dataset.he = he;

  sync();
  document.addEventListener("DOMContentLoaded", sync);
  document.addEventListener("click", e => { const b = e.target.closest?.(".mau"); if (b) flip(b); });
  dark.addEventListener("change", sync);
  addEventListener("storage", e => { if (e.key === KEY || e.key === null) sync(); }); // đổi ở tab khác
  addEventListener("pageshow", e => { if (e.persisted) sync(); }); // bấm nút quay lại
})();
