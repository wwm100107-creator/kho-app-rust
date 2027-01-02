// Đàn kiến của Kiến Tha: đoàn kiến ở đầu trang chủ và chân trang "chữ đầy tổ" ở mọi trang.
// Con kiến vẽ lại từ logo nên đi được bằng sáu chân; pha bước tính theo quãng đường, chân không trượt trên đất.
// Ảnh và tên icon ở chân trang do scripts/ghep-icon.mjs ghép. kien-dau.webp ghép tay từ 7 icon 192px xếp một hàng, đổi thì tăng ?v=. Chỉ vẽ khi đang nhìn thấy. Máy giảm chuyển động vẫn thấy kiến đi nhưng chậm, icon có sẵn trong chữ chứ không đổ xuống.
(() => {
  const DAT = 444, GIUA = 264, A = 26, DAP = .62, BUOC = 2 * A / DAP, PI = Math.PI, root = document.documentElement;   // số đo theo khung 512 của logo
  const nhe = matchMedia("(prefers-reduced-motion: reduce)"), toi = matchMedia("(prefers-color-scheme: dark)");
  const CHAN = [[236, 346, 172, 64, 1, 0], [264, 352, 258, 47, 1, .5], [290, 344, 348, 64, -1, 0]];   // hông x, y; chỗ đặt chân; dài mỗi đốt; gối bẻ về đâu; lệch pha

  function chan(g, [hx, hy, rx, L, be, lech], p, xa) {
    p = (p + lech + (xa ? .5 : 0)) % 1; let x, y = 434;
    if (p < DAP) x = rx + A - 2 * A * p / DAP;
    else { const q = (p - DAP) / (1 - DAP), e = q * q * (3 - 2 * q); x = rx - A + 2 * A * e; y -= Math.sin(q * PI) * 30; }
    if (xa) { hx += 16; x += 20; hy -= 4; }
    const dx = x - hx, dy = y - hy, n = Math.hypot(dx, dy) || 1, d = Math.min(n, 2 * L - 1), h = Math.sqrt(L * L - d * d / 4);
    g.moveTo(hx, hy); g.lineTo(hx + dx / 2 - dy / n * h * be, hy + dy / 2 + dx / n * h * be); g.lineTo(x, y);
  }
  // Gốc tọa độ là điểm chạm đất dưới ngực. k: cỡ; pha: 0 tới 1; hinh: ảnh vuông đặt đúng chỗ cái hộp trong logo
  function kien(g, x, y, { k, pha, than, xa, mat, hinh, lac = 0 }) {
    const nhip = Math.sin(pha * PI * 4) * 3, s = Math.sin(pha * PI * 2), r = s * 7 + lac;
    g.save(); g.translate(x, y); g.scale(k, k); g.translate(-GIUA, -DAT); g.lineCap = g.lineJoin = "round";
    g.lineWidth = 19; g.strokeStyle = xa; g.beginPath(); for (const c of CHAN) chan(g, c, pha, 1); g.stroke();
    g.strokeStyle = g.fillStyle = than; g.save(); g.translate(0, nhip);
    g.lineWidth = 17; g.beginPath(); g.moveTo(372, 246); g.quadraticCurveTo(376 + r * .4, 204, 430 + r, 180 - r * .6); g.moveTo(392, 262); g.quadraticCurveTo(412, 232, 458 + r * .8, 230 + r * .5); g.stroke();
    g.beginPath(); g.ellipse(142, 326 - nhip * .5, 88, 64, -14 * PI / 180 + s * .018, 0, 7); g.fill();
    g.beginPath(); g.arc(264, 322, 44, 0, 7); g.fill(); g.beginPath(); g.arc(360, 296 + s * 2, 60, 0, 7); g.fill();
    g.fillStyle = mat; g.beginPath(); g.arc(381, 286 + s * 2, 12, 0, 7); g.fill(); g.restore();
    g.strokeStyle = than; g.lineWidth = 20; g.beginPath(); for (const c of CHAN) chan(g, [c[0], c[1] + nhip, ...c.slice(2)], pha); g.stroke();
    if (hinh) { g.save(); g.translate(226, 180 + nhip * 1.6); g.rotate((-9 + s * 2.2) * PI / 180); g.drawImage(hinh, -82, -82, 164, 164); g.restore(); }
    g.restore();
  }
  const to = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // Cắt một ô trong ảnh ghép, bo góc sẵn một lần để lúc vẽ chỉ việc dán
  function bo(anh, i, cot, s, px) { const c = to(px, px), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.beginPath(); g.roundRect ? g.roundRect(0, 0, px, px, px * .225) : g.rect(0, 0, px, px); g.clip(); g.fillStyle = "#fff"; g.fillRect(0, 0, px, px); g.drawImage(anh, i % cot * s, Math.floor(i / cot) * s, s, s, 0, 0, px, px); return c; }
  const tai = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  let mau; const doiMau = () => { const c = getComputedStyle(root), d = n => c.getPropertyValue(n).trim(); mau = { than: d("--kien"), xa: d("--kien-xa"), mat: d("--bg") }; }; doiMau();

  // Chạy theo nhịp hình khi khung đang ở trong màn hình và tab đang mở, không thì nghỉ hẳn
  const veLai = [];
  function nhip(khung, ve, doi) {
    let hien = false, id = 0, cu = 0, W = 0;
    const vong = t => { id = 0; if (!hien || document.hidden) { cu = 0; return; } const dt = Math.min(.05, cu ? (t - cu) / 1000 : .016); cu = t; ve(dt); id = requestAnimationFrame(vong); }, thuc = () => { if (!id && hien && W) id = requestAnimationFrame(vong); };
    const do1 = () => { const w = khung.clientWidth; if (!w || w === W) return; W = w; doi(w, khung.clientHeight, Math.min(w > 1500 ? 1.5 : 2, devicePixelRatio || 1)); if (hien) ve(0); thuc(); };
    new ResizeObserver(do1).observe(khung); new IntersectionObserver(l => { hien = l.at(-1).isIntersecting; thuc(); }, { rootMargin: "60px" }).observe(khung);
    document.addEventListener("visibilitychange", thuc); do1(); veLai.push(() => { if (hien && W) ve(0); });
  }
  const sang = () => { doiMau(); for (const f of veLai) f(); };
  new MutationObserver(sang).observe(root, { attributes: true, attributeFilter: ["data-mau"] }); toi.addEventListener("change", sang);
  const dat = (c, W, H, D) => { c.width = Math.round(W * D); c.height = Math.round(H * D); const g = c.getContext("2d"); return g; };

  // ---- Đầu trang chủ: cả đoàn đi cùng một tốc độ nên không con nào giẫm lên con nào ----
  const doan = document.getElementById("doan");
  if (doan) tai("/anh/kien-dau.webp?v=1").then(anh => {
    const c = doan.querySelector("canvas"), S = anh.height, n = Math.round(anh.width / S), hinh = Array.from({ length: n }, (_, i) => bo(anh, i, n, S, S)), CO = [.66, .5, 1, .58, .72, .52, .62]; let g, W, H, D, KC, so, di = 0;
    nhip(doan, dt => {
      di += (nhe.matches ? 15 : 46) * dt; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const K = (H - 10) / 376, vong = so * KC;
      for (let i = 0; i < so; i++) { const x = ((i * KC + W / 2 - 2 * KC + di) % vong + vong) % vong - KC, j = i % 7, k = K * CO[j]; kien(g, x, H - 1, { k, pha: (di + i * 61) / (BUOC * k) % 1, ...mau, hinh: hinh[j % n] }); }
    }, (w, h, d) => { W = w; H = h; D = d; g = dat(c, W, H, D); KC = Math.max(190, Math.min(330, W * .24)); so = Math.max(7, Math.ceil((W + KC * 2) / KC)); });
  }).catch(() => { doan.hidden = true; });   // không tải được ảnh thì đầu trang chỉ có chữ, không để khoảng trống

  // ---- Chân trang: tên khoét trong lòng đất, xếp bằng icon app thật theo dải màu ----
  const canh = document.querySelector(".canh"); if (!canh) return;
  const gan = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { gan.disconnect(); chanTrang().catch(() => canh.parentElement.classList.add("gon")); } }, { rootMargin: "700px" }); gan.observe(canh);
  async function chanTrang() {
    const [anh, ds] = await Promise.all([tai("/anh/kien.webp?v=1"), fetch("/kien.json?v=1").then(r => r.json()), document.fonts.load("800 100px 'Bricolage Grotesque'", canh.dataset.ten)]);
    const [cDat, cDan] = canh.querySelectorAll("canvas"), noi = canh.querySelector(".noi"), nhan = canh.querySelector(".ten-app"), EN = root.lang === "en" ? "/en" : "", HANG = "#07160f", NEN = "#0f2b21", mot = ds.length;
    let W, H, D, g, k2, O, GAP, GY, fs, hep, CAO, o = [], cot = [], chu, rong, lop, vao = 0, ban = true, dan = [], roi = [], cho = 99, luot = 0, chuot = null, kl = 0, cx = 0, cy = 0, dang = null, dangI = -1;
    const ic = new Map(), lay = i => { let c = ic.get(i); if (!c) ic.set(i, c = bo(anh, i, 20, 64, Math.round(Math.min(64, O * 2.1 * Math.min(D, 1.4))))); return c; }, em = s => { let n = 0; for (const c of s) n = (n * 33 + c.charCodeAt(0)) >>> 0; return n; };

    function doi(w, h, d) {
      W = w; H = h; D = d; ic.clear(); hep = W < 700; GY = hep ? 92 : 112; const dong = hep ? canh.dataset.ten.split(" ") : [canh.dataset.ten], le = hep ? 18 : Math.max(24, (W - 1240) / 2); fs = (W - le * 2) / (hep ? 2.016 : 3.9); const cap = fs * .672;
      O = cap / Math.round(cap / Math.max(hep ? 20 : 22, fs / (hep ? 8 : 9.6))); GAP = O > 24 ? 2.5 : 1.5;   // ô vừa khít chiều cao chữ hoa nên hàng đầu và hàng cuối không bị cắt
      const y0 = GY + O * .8 + fs * .875, chan1 = dong.map((_, i) => y0 + i * Math.round(fs * .93 / O) * O), tren = y0 - Math.ceil(fs * .875 / O) * O;
      g = dat(cDat, W, H, D); CAO = Math.ceil(y0 - cap + O * 2); cDan.style.height = CAO + "px"; k2 = dat(cDan, W, CAO, D);
      chu = to(W * D, H * D); const t = chu.getContext("2d", { willReadFrequently: true }); t.scale(D, D); t.font = `800 ${fs}px 'Bricolage Grotesque'`; t.letterSpacing = fs * .015 + "px"; dong.forEach((s, i) => t.fillText(s, hep ? le : (W - fs * 3.9) / 2, chan1[i]));
      rong = to(W * D, H * D); { const r = rong.getContext("2d"); r.drawImage(chu, 0, 0); r.globalCompositeOperation = "source-in"; r.fillStyle = HANG; r.fillRect(0, 0, rong.width, rong.height); } lop = to(W * D, H * D);
      // Ô nào có nét chữ đi qua thì đặt một icon
      const px = t.getImageData(0, 0, chu.width, chu.height).data, C = Math.ceil(W / O), R = Math.ceil((H - tren) / O), x0 = (W - C * O) / 2; o = [];
      for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) { let n = 0; for (let a = .1; a < 1; a += .2) for (let b = .1; b < 1; b += .2) { const X = Math.round((x0 + (c + a) * O) * D), Y = Math.round((tren + (r + b) * O) * D); if (X >= 0 && X < chu.width && Y >= 0 && Y < chu.height && px[(Y * chu.width + X) * 4 + 3] > 120) n++; } if (n > 2) o.push({ c, r, x: x0 + (c + .5) * O, y: tren + (r + .5) * O, day: n / 25 }); }
      // Màu chạy từ trái sang phải, icon giống nhau không nằm cạnh nhau
      const dung = Array(mot).fill(0), n = o.length; o.forEach((e, i) => { const giua = i / (n - 1) * (mot - 1); let hay = 0, tot = 1e9; for (let j = Math.max(0, Math.floor(giua) - 14); j <= Math.min(mot - 1, giua + 14); j++) { const d = dung[j] * 40 + Math.abs(j - giua) + em(j + "." + i) % 50 / 9; if (d < tot) { tot = d; hay = j; } } dung[hay]++; e.i = hay; e.tre = (R - e.r) / R * .15 + em("t" + i) % 100 / 200 - e.r / R * .35 + .35; });
      // Miệng hang: cột thẳng đứng liền mạch từ đỉnh chữ của dòng đầu
      const theo = new Map(); for (const e of o) if (e.y < y0) { if (!theo.has(e.c)) theo.set(e.c, []); theo.get(e.c).push(e); }
      cot = []; for (const l of [...theo.values()].map(l => l.filter((e, i) => e.r === l[0].r + i && e.day > .6)).filter(l => l.length >= 4 && l[0].y < y0 - cap * .55).sort((a, b) => b.length - a.length)) if (l[0].x > 50 && !cot.some(u => Math.abs(u.x - l[0].x) < W * (hep ? .2 : .14))) cot.push({ x: l[0].x, dau: l[0].y - O / 2, o: l, lui: 0 });
      cot = cot.sort((a, b) => a.x - b.x).slice(0, hep ? 2 : 5); dan = []; roi = []; cho = 99; luot = 0; if (vao < 1) vao = 0; ban = true;
    }
    // Dán icon rồi cắt theo nét chữ. vao: đã đổ được bao nhiêu, 1 là đầy
    function xep() {
      const t = lop.getContext("2d"), s = O - GAP, lui = new Map(); for (const c of cot) if (c.lui > 0) for (const e of c.o) lui.set(e, c);
      t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = "source-over"; t.clearRect(0, 0, lop.width, lop.height); t.setTransform(D, 0, 0, D, 0, 0);
      for (const e of o) { let y = e.y - (lui.get(e)?.lui ?? 0) * O; if (vao < 1) { const p = Math.min(1, Math.max(0, (vao * 1.55 - e.tre) / .55)); if (!p) continue; y -= (1 - p) ** 2 * H * .8; } t.drawImage(lay(e.i), e.x - s / 2, y - s / 2, s, s); }
      t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = "destination-in"; t.drawImage(chu, 0, 0);
    }
    function veDat() {
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = NEN; g.fillRect(0, GY, W, H - GY); g.fillStyle = HANG; const w = O / 2 + 2;
      for (const c of cot) { g.beginPath(); g.moveTo(c.x - w - 7, GY - .5); g.quadraticCurveTo(c.x - w, GY, c.x - w, GY + 8); g.lineTo(c.x - w, c.dau + O * .7); g.lineTo(c.x + w, c.dau + O * .7); g.lineTo(c.x + w, GY + 8); g.quadraticCurveTo(c.x + w, GY, c.x + w + 7, GY - .5); g.fill(); }
      g.drawImage(rong, 0, 0, W, H); xep(); g.drawImage(lop, 0, 0, W, H);
    }
    // Kính lúp kiểu Dock: icon gần chuột thì to lên, hiện tên app và bấm được
    function kinh() {
      let q = null, gd = 1e9; const R = O * 3.1, s = O - GAP, l = [];
      for (const e of o) { const d = Math.hypot(e.x - cx, e.y - cy); if (d < R) { l.push([e, .5 + .5 * Math.cos(d / R * PI)]); if (d < gd) { gd = d; q = e; } } }
      for (const [e, p] of l.sort((a, b) => a[1] - b[1])) { const z = s * (1 + p * 1.25 * kl), x = e.x + (e.x - cx) * p * .42 * kl, y = e.y + (e.y - cy) * p * .42 * kl; if (p < .04) continue; g.save(); g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12 * p * kl; g.shadowOffsetY = 4 * p * kl; g.drawImage(lay(e.i), x - z / 2, y - z / 2, z, z); g.restore(); if (e === q) Object.assign(e, { gx: x, gy: y, gz: z }); }
      if (!q || !chuot || gd > O * .9) return an();
      if (dang !== q || dangI !== q.i) { dang = q; dangI = q.i; nhan.textContent = ds[q.i][1]; noi.href = `${EN}/app/${ds[q.i][0]}/`; }
      nhan.hidden = noi.hidden = false; nhan.style.transform = `translate(${Math.min(W - 70, Math.max(70, q.gx))}px,${q.gy - q.gz / 2 - 12}px) translate(-50%,-100%)`; noi.style.cssText = `left:${q.gx - q.gz / 2}px;top:${q.gy - q.gz / 2}px;width:${q.gz}px;height:${q.gz}px`;
    }
    const an = () => { if (!nhan.hidden) { nhan.hidden = noi.hidden = true; dang = null; } };
    function raQuan() { if (!cot.length) return; const c = cot[luot++ % cot.length], m = c.o[0].i; dan.push({ x: -50, c, i: Math.max(0, Math.min(mot - 1, m + Math.round((Math.random() - .5) * 24))), d: Math.random(), nghi: 0 }); return dan.at(-1); }

    function ve(dt) {
      const cham = nhe.matches ? .4 : 1, s = O - GAP, k = hep ? .17 : .2, v = 62 * cham * dt; dt *= cham;
      if (vao < 1 && (vao || canh.getBoundingClientRect().top < innerHeight * .74)) { vao = nhe.matches ? 1 : Math.min(1, vao + dt / 1.9); ban = true; }
      for (const c of cot) if (c.lui > 0) { c.lui = Math.max(0, c.lui - dt * 4.5); ban = true; }
      const cu = kl, x0 = cx, y0 = cy; kl += ((chuot ? 1 : 0) - kl) * Math.min(1, dt * 12 / cham); if (kl < .02 && !chuot) kl = 0; if (kl > .995 && chuot) kl = 1;
      if (chuot) { cx += (chuot.x - cx) * Math.min(1, dt * 18 / cham); cy += (chuot.y - cy) * Math.min(1, dt * 18 / cham); }
      if (ban || kl !== cu || Math.abs(cx - x0) + Math.abs(cy - y0) > .05) { veDat();   // chuột nằm yên thì không vẽ lại
        ban = false; if (kl && vao >= 1) kinh(); else an(); }
      k2.setTransform(D, 0, 0, D, 0, 0); k2.clearRect(0, 0, W, CAO);
      // Icon đang rơi: vòng qua đầu kiến rồi xuống hang, tới nơi thì cả cột lùi một nấc
      for (const r of roi) {
        r.t += dt; const a = Math.min(1, r.t / .42);
        if (a < 1) { r.x = r.x0 + (r.c.x - r.x0) * a; r.y = r.y0 + (GY - 4 - r.y0) * a - Math.sin(a * PI) * 34; } else { r.v = (r.v ?? 60) + 1500 * dt; r.y += r.v * dt; r.x = r.c.x; }
        if (r.y >= r.c.o[0].y) { r.het = 1; const l = r.c.o; for (let j = l.length - 1; j > 0; j--) l[j].i = l[j - 1].i; l[0].i = r.i; r.c.lui = 1; ban = true; continue; }
        k2.save(); k2.translate(r.x, r.y); k2.rotate(a < 1 ? a * .16 - .16 : 0); k2.drawImage(lay(r.i), -s / 2, -s / 2, s, s); k2.restore();
      }
      roi = roi.filter(r => !r.het);
      if (vao >= 1) { if (cho > 9) { cho = 1.2; let x = 1e9; for (let i = cot.length - 1; i >= 0; i--) { x = Math.min(cot[i].x * .8, x - 130); if (x < 20) break; luot = i; raQuan().x = x; } luot = 0; } if ((cho -= dt) <= 0) { raQuan(); cho = hep ? 3.4 : 2.1; } }   // chữ vừa đầy thì đã có sẵn vài con trên đường
      for (const a of dan.sort((a, b) => !!b.ve - !!a.ve)) {   // con đi về vẽ trước, nhỏ và nhạt hơn, như đi ở phía sau
        if (a.nghi > 0) { a.nghi -= dt; if (a.nghi <= 0) a.ve = 1; }
        else { const b = a.ve ? v * 1.35 : v; a.x += a.ve ? -b : b; a.d += b / (BUOC * k); if (!a.ve && a.x >= a.c.x - 118 * k - O * .5) { a.nghi = .7; a.tha = 1; roi.push({ c: a.c, i: a.i, t: 0, x0: a.x - 38 * k, y0: GY - 264 * k }); } }
        k2.save(); k2.translate(a.x, GY + 1); if (a.ve) k2.scale(-.82, .82); kien(k2, 0, 0, { k, pha: a.d % 1, ...mau, than: a.ve ? mau.xa : mau.than, lac: a.nghi > 0 ? Math.sin(a.nghi * 22) * 14 : 0, hinh: a.tha ? null : lay(a.i) }); k2.restore();
      }
      dan = dan.filter(a => !(a.ve && a.x < -70));
    }
    canh.addEventListener("pointermove", e => { const r = canh.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top }; if (p.y < GY - 10) { chuot = null; return; } if (!chuot && kl < .05) { cx = p.x; cy = p.y; } chuot = p; });
    canh.addEventListener("pointerleave", () => { chuot = null; }); canh.addEventListener("pointercancel", () => { chuot = null; });
    nhip(canh, ve, doi); canh.dataset.xong = "";
  }
})();
