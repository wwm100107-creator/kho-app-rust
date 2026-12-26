// Ba hàng biểu tượng ở đầu trang chủ. Hàng 1 và 3 trôi chậm sang phải, hàng 2 sang trái, mỗi hàng một tốc độ.
// Chuột vào khung: cả ba hãm lại rồi chờ. Chuột ngả về bên nào thì cả ba trôi về bên đó, càng gần mép càng nhanh, ở giữa thì đứng yên.
// Chuột ra khỏi khung: hãm lại trước, nghỉ một nhịp, rồi mới về hướng riêng của từng hàng.
(() => {
  const box = document.querySelector(".tuong"), wall = box?.querySelector(".wall"), btn = box?.querySelector(".chay"); if (!wall || !btn) return;
  const KEY = "kho-tuong", calm = matchMedia("(prefers-reduced-motion: reduce)");
  // Điểm ảnh mỗi giây, số dương là sang phải. own: tự trôi, pull: lúc chuột ở sát mép
  const SPEED = [{ own: 18, pull: 50 }, { own: -25, pull: 68 }, { own: 13, pull: 38 }];
  const rows = [...wall.children].map((el, i) => ({ el, ...SPEED[i], set: [...el.children], x: 0, v: 0, w: 0 }));
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

  let on = false, mode = "di", inside = false, side = 0, rest = 0, seen = false, last = 0, frame = 0;

  // Chép thêm cho đủ dài để nối vòng không hở, và đo lại khi khung đổi cỡ
  const measure = () => {
    const width = wall.clientWidth;
    for (const r of rows) {
      const a = r.set[0].getBoundingClientRect(), z = r.set.at(-1).getBoundingClientRect(); if (!a.width) { r.w = 0; continue; }
      for (const i of r.el.querySelectorAll('img[loading="lazy"]')) i.loading = "eager";
      const w = z.right - a.left + parseFloat(getComputedStyle(r.el).columnGap), lead = Math.abs(parseFloat(getComputedStyle(r.el).marginLeft)) || 0;
      const need = r.set.length * (Math.ceil((width + lead) / w) + 1);
      while (r.el.children.length < need) r.el.append(...r.set.map(n => n.cloneNode(true)));
      r.x = r.w ? r.x * w / r.w : 0; r.w = w; place(r);
    }
  };
  const place = r => { r.x = r.x % r.w; if (r.x > 0) r.x -= r.w; r.el.style.transform = `translate3d(${r.x}px, 0, 0)`; };

  const goal = r => !on || mode === "ham" ? 0 : mode === "lai" ? side * r.pull : r.own;
  const tick = now => {
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; frame = 0;
    const live = rows.filter(r => r.w), ease = 1 - Math.exp(-dt / (!on || mode === "ham" ? .36 : mode === "lai" ? .4 : .9)); let busy = false;
    for (const r of live) {
      const to = goal(r); r.v += (to - r.v) * ease;
      if (!to && Math.abs(r.v) < .8) { r.v = 0; const px = Math.round(r.x * devicePixelRatio) / devicePixelRatio, off = px - r.x; r.x = Math.abs(off) < .02 ? px : r.x + off * ease; if (r.x !== px) busy = true; } // đứng yên thì nằm đúng điểm ảnh cho nét
      else { r.x += r.v * dt; busy = true; }
      place(r);
    }
    if (mode === "ham" && live.every(r => !r.v)) { rest += dt; if (inside) mode = "lai"; else if (rest > .25) mode = "di"; busy = true; }
    if (busy || (on && mode === "di")) wake();
  };
  const wake = () => { if (!frame && seen) { if (performance.now() - last > 100) last = performance.now(); frame = requestAnimationFrame(tick); } };
  const brake = v => { inside = v; mode = "ham"; rest = 0; wake(); };

  // Đoạn giữa khung là vùng đứng yên, để bấm vào biểu tượng cho dễ
  const aim = e => { const k = wall.getBoundingClientRect(), p = Math.max(-1, Math.min(1, (e.clientX - k.left) / k.width * 2 - 1)), t = Math.max(0, (Math.abs(p) - .25) / .75); side = Math.sign(p) * t * t * (3 - 2 * t); };
  box.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { aim(e); brake(true); } });
  box.addEventListener("pointermove", e => { if (e.pointerType !== "touch" && inside) { aim(e); wake(); } });
  box.addEventListener("pointerleave", () => { if (inside) brake(false); });
  wall.addEventListener("dragstart", e => e.preventDefault());

  // Nút dừng. Máy đã tắt hiệu ứng chuyển động thì để yên, bấm nút mới chạy.
  const show = v => { on = v; box.dataset.chay = v ? 1 : 0; btn.title = v ? btn.dataset.dung : btn.dataset.chay; btn.setAttribute("aria-label", btn.title); wake(); };
  const sync = () => { const v = read(); show(v ? v === "chay" : !calm.matches); };
  btn.addEventListener("click", () => { try { localStorage.setItem(KEY, on ? "dung" : "chay"); } catch { /* chỉ giữ trong lần mở này */ } show(!on); });
  calm.addEventListener("change", sync);

  new ResizeObserver(measure).observe(wall);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(wall);
  btn.hidden = false; sync();
})();
