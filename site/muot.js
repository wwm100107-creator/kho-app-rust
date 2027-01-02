// Con chuột như ngọn đèn: rê tới thẻ nào thì thẻ đó sáng theo tay, nghiêng nhẹ theo hướng chuột; dưới thanh menu có chú kiến nhỏ chạy theo mục đang rê.
// Phần nhìn nằm ở cuối app.css, file này chỉ báo vị trí chuột cho CSS biết. Chỉ chạy trên máy có chuột. Điện thoại không nạp gì thêm ngoài vài dòng này.
// Máy đặt giảm chuyển động: vẫn có đèn, ô trượt và chú kiến (nhỏ, chỉ nhúc nhích theo tay), bỏ nghiêng thẻ.
(() => {
  const chuot = matchMedia("(hover: hover) and (pointer: fine)"), nhe = matchMedia("(prefers-reduced-motion: reduce)"); if (!chuot.matches) return;
  const DEN = ".site .wrap, .need, .card, .swap, .tiles li, .podium li, .dai, .tin-o, .feat a, .panel, .get, .btn.main, .btn.dark", NGHIENG = ".need, .feat .one, .podium li, .tin-o", kep = (x, a, b) => Math.max(a, Math.min(b, x));
  let cho = 0, cu = null, e0;
  // Mỗi khung hình chỉ ghi một lần, chỉ cho những khung đang nằm dưới chuột
  const soi = () => {
    cho = 0; const e = e0; let t = e.target.closest?.(DEN), ngh = e.target.closest?.(NGHIENG) ?? null; if (cu && cu !== ngh) { for (const k of ["--nx", "--ny"]) cu.style.removeProperty(k); } cu = ngh;
    while (t) { const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; t.style.setProperty("--x", x.toFixed(1) + "px"); t.style.setProperty("--y", y.toFixed(1) + "px"); if (t === ngh && !nhe.matches) { t.style.setProperty("--nx", kep(x / r.width * 2 - 1, -1, 1).toFixed(3)); t.style.setProperty("--ny", kep(y / r.height * 2 - 1, -1, 1).toFixed(3)); } t = t.parentElement?.closest(DEN); }
  };
  // Chuột vừa vào bảng xếp hạng hay vào menu: đánh dấu hai khung hình để ô sáng hiện ngay tại chỗ, không trượt từ đầu kia tới
  document.addEventListener("pointerover", e => { const b = e.target.closest?.(".ranks, .menu"); if (!b || b.contains(e.relatedTarget)) return; b.classList.add("moi"); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove("moi"))); });
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; e0 = e; if (!cho) cho = requestAnimationFrame(soi); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { if (cu) { cu.style.removeProperty("--nx"); cu.style.removeProperty("--ny"); cu = null; } });

  // ---- Chú kiến dưới thanh menu: bám ngược, chạy tới mục đang rê, không rê gì thì về đứng dưới mục của trang đang mở ----
  const thanh = document.querySelector(".site .wrap"), menu = thanh?.querySelector(".menu"), X = window.KIEN; if (!menu || !X) return;
  const c = document.createElement("canvas"), CAO = 38, k = .094; c.className = "chu-kien"; c.setAttribute("aria-hidden", "true"); thanh.append(c);
  const giua = a => { const r = a.getBoundingClientRect(), t = thanh.getBoundingClientRect(); return r.left + r.width / 2 - t.left; }, nha = () => menu.querySelector("[aria-current]"), choNha = () => nha() ?? thanh.querySelector(".brand");
  const nho = (() => { try { const v = sessionStorage.getItem("kien-menu"); return v === null ? null : +v; } catch { return null; } })();
  let g, W = 0, D = 1, x, dich, dang = null, pha = 0, huong = 1, f = 1, id = 0, t0 = 0, vui = 0;
  const hop = (() => { const o = document.createElement("canvas"); o.width = o.height = 96; const h = o.getContext("2d"); h.beginPath(); h.roundRect ? h.roundRect(0, 0, 96, 96, 20) : h.rect(0, 0, 96, 96); h.fillStyle = "#CDF23A"; h.fill(); h.fillStyle = "#0F2B21"; h.fillRect(38, 0, 20, 40); return o; })();   // cái hộp nó chở, như trong logo
  function ve() { if (!g || !(x > -99)) return; const m = X.mau(); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, CAO); g.save(); g.translate(x, 0); g.scale(f, -1); X.kien(g, 0, 0, { k, pha, ...m, hinh: hop, lac: Math.sin(vui * 22) * 16 * vui }); g.restore(); }
  function buoc(t) {
    id = 0; const dt = Math.min(.04, t0 ? (t - t0) / 1000 : .016); t0 = t; const d = dich - x, toc = Math.min(Math.abs(d) * 7 + 40, nhe.matches ? 700 : 1000), m = kep(d, -toc * dt, toc * dt); x += m; pha = (pha + Math.abs(m) / (84 * k)) % 1; if (Math.abs(d) > 1) huong = Math.sign(d);
    f += kep(huong - f, -dt * 11, dt * 11); if (Math.abs(f) < .35 && f !== huong) f = .35 * huong; vui = Math.max(0, vui - dt * 1.6); ve(); if (Math.abs(dich - x) > .3 || f !== huong || vui) id = requestAnimationFrame(buoc); else { t0 = 0; }
  }
  addEventListener("pagehide", () => { try { sessionStorage.setItem("kien-menu", Math.round(x)); } catch { /* không nhớ được thì thôi */ } });   // sang trang khác thì kiến đi tiếp từ chỗ đang đứng
  // Các trang con có thanh menu dính mép trên: cuộn xuống rồi thì kiến rút lên, khỏi đứng đè lên chữ trong bài. Rê vào menu thì nó lại thò ra
  const cuon = () => thanh.classList.toggle("da-cuon", scrollY > 24); addEventListener("scroll", cuon, { passive: true }); cuon();
  const chay = () => { if (!id) id = requestAnimationFrame(buoc); }, toi = a => { dang = a; const n = giua(a); if (Math.abs(n - dich) < 1) return; dich = n; chay(); };
  const do1 = () => { const w = thanh.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (w !== W || d !== D || !g) { W = w; D = d; g = X.dat(c, W, CAO, D); } dich = giua(dang ?? choNha()); if (x === undefined) x = nho === null ? dich : kep(nho, 20, W - 20); ve(); if (Math.abs(dich - x) > .3) chay(); };
  do1(); new ResizeObserver(do1).observe(thanh); addEventListener("resize", do1); document.fonts?.ready.then(do1); new MutationObserver(() => toi(choNha())).observe(menu, { attributes: true, attributeFilter: ["aria-current"], subtree: true }); new MutationObserver(() => g && ve()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-mau"] });
  // Ô chọn trượt theo (CSS lo), ở đây chỉ bóp nó dài ra rồi co lại như giọt nước, mục càng xa thì kéo càng dài
  const vien = menu.querySelector(".vien"), thu = a => [...menu.children].indexOf(a); let truoc = thu(nha());
  const re = a => { const n = thu(a), xa = Math.min(4, Math.abs(n - truoc)); if (n < 0 || !xa) return; truoc = n; vien?.animate?.([{ scale: "1 1" }, { scale: `${1 + .09 * xa} ${1 - .05 * xa}`, offset: .3, easing: "ease-in-out" }, { scale: ".97 1.05", offset: .72 }, { scale: "1 1" }], { duration: 480, easing: "ease-out" }); };
  thanh.addEventListener("pointerover", e => { const a = e.target.closest("a, button"); if (!a || !thanh.contains(a)) return; if (menu.contains(a)) re(a); toi(a); }); thanh.addEventListener("focusin", e => { const a = e.target.closest("a, button"); if (a) { if (menu.contains(a)) re(a); toi(a); } });
  thanh.addEventListener("pointerleave", () => { const a = choNha(); re(a); toi(a); dang = null; }); thanh.addEventListener("click", e => { if (e.target.closest("a, button")) { vui = 1; chay(); } });
})();
