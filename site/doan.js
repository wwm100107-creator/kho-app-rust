// Đoàn kiến ở đầu trang chủ, chơi được: nhấc app khỏi lưng kiến thì nó bám theo, cuộn người ôm lấy app, bị vẩy thì trượt xuống,
// nằm ngửa, lật dậy; giữ yên thì nó gọi bạn ra xếp kim tự tháp giành lại. Cần kien.js nạp trước (window.KIEN).
// Đơn vị: app và vị trí tính bằng px của khung; thân kiến tính theo khung 512 của logo, gốc ở giữa ngực, nhân với cỡ k của từng con.
// Góc 0 là đứng; f = 1 quay mặt sang phải, -1 sang trái. Nằm ngửa và ôm app đều là góc -180° (theo chiều f).
(() => {
  const doan = document.getElementById("doan"), X = window.KIEN; if (!doan || !X) return;
  const hero = doan.closest(".hero") || doan, c = doan.querySelector("canvas"), PI = Math.PI, NGUC = 122, A = 26, DAP = .62, BUOC = 2 * A / DAP, NANG = 2300;   // NANG: trọng lực, px/s²
  const CO = [.66, .5, 1, .58, .72, .52, .62];                                                                  // cỡ từng con trong đoàn, lặp lại
  const CHAN = [[-28, 24, -92, 64, 1, 0], [0, 30, -6, 47, 1, .5], [26, 22, 84, 64, -1, 0]];                    // hông x, y; chỗ đặt chân; dài mỗi đốt; gối bẻ về đâu; lệch pha
  const THAN = [[-122, 4, 66], [96, -26, 60], [0, 0, 44]];                                                      // ba khối thân, để biết phần nào chạm đất khi lăn
  const kep = (x, a, b) => Math.max(a, Math.min(b, x)), tron = x => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); }, ke = (a, b, t) => a + (b - a) * t, ti = (r, dt) => 1 - Math.exp(-r * dt), rnd = (a, b) => a + Math.random() * (b - a), goc = a => a - 2 * PI * Math.round(a / (2 * PI));

  let g, W = 0, H = 0, D = 1, CAO = 0, TREN = 0, GY = 0, K = 1, KC = 200, hinh, n = 1, trai = 0, song = 0, yen = 0, soKien = 0, kien = [], app = [], bui = [], thap = null, tay = null, re = null;

  // ================= Vẽ =================
  function duong(j, xa, [x, y]) {
    let [hx, hy, , L, be] = CHAN[j]; if (xa) { hx += 16; hy -= 4; }
    let dx = x - hx, dy = y - hy; const d = Math.hypot(dx, dy) || 1, m = 2.3 * L; if (d > m) { dx *= m / d; dy *= m / d; }   // với hết cỡ thì chân giãn thêm được một chút
    const q = Math.min(d, m), h = Math.sqrt(Math.max(0, L * L - q * q / 4)) / q; g.moveTo(hx, hy); g.lineTo(hx + dx / 2 - dy * h * be, hy + dy / 2 + dx * h * be); g.lineTo(hx + dx, hy + dy);
  }
  function veApp(u) {
    g.save(); g.translate(u.x, u.y); g.rotate(u.g); const s = u.s * (1 + .06 * u.nang);
    if (u.nang > .02) { g.shadowColor = `rgba(0,0,0,${.24 * u.nang})`; g.shadowBlur = 28 * D; g.shadowOffsetY = 9 * D; }
    g.drawImage(hinh[u.i], -s / 2, -s / 2, s, s); g.restore();
  }
  // Mỗi con vẽ hai lượt: lượt đầu là viền màu nền, để kiến tách khỏi chữ lớn phía sau và khỏi những con đứng chồng lên nhau
  function veKien(a) {
    const { than, xa, mat } = X.mau(), k = a.k, u = a.app, om = a.tt === "bam", V = Math.min(20, 3.2 / k), bd = () => { g.save(); g.translate(a.x, a.y); g.rotate(a.g); g.scale(a.f * k * (1 + a.bep * .22), k * (1 - a.bep * .45)); g.lineCap = g.lineJoin = "round"; };
    const chan3 = (xa, rong, mau) => { g.lineWidth = rong; g.strokeStyle = mau; g.beginPath(); for (let j = 0; j < 3; j++) duong(j, xa, a.c[j + xa * 3]); g.stroke(); }, r = a.lac;
    const khoi = v => { const t = f => { f(); g.fill(); if (v) g.stroke(); }; g.fillStyle = g.strokeStyle = v ? mat : than; g.lineWidth = v * 2;
      g.save(); g.translate(-42, 2); g.rotate(a.bung); t(() => { g.beginPath(); g.ellipse(-80, 2, 88, 64, -.244, 0, 7); }); g.restore(); t(() => { g.beginPath(); g.arc(0, 0, 44, 0, 7); });
      g.save(); g.translate(44, -8); g.rotate(a.dau); g.translate(-44, 8);
      g.save(); g.translate(112, -62); g.rotate(a.rau); g.translate(-112, 62); g.lineWidth = 17 + v * 2; g.beginPath(); g.moveTo(108, -76); g.quadraticCurveTo(112 + r * .4, -118, 166 + r, -142 - r * .6); g.moveTo(128, -60); g.quadraticCurveTo(148, -90, 194 + r * .8, -92 + r * .5); g.stroke(); g.restore(); g.lineWidth = v * 2; t(() => { g.beginPath(); g.arc(96, -26, 60, 0, 7); });
      if (!v && a.hoa > 0) { g.strokeStyle = mat; g.lineWidth = 7; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(106, -36 - 11 * s); g.lineTo(128, -36 + 11 * s); } g.stroke(); }   // choáng thì mắt thành dấu x
      else if (!v) { g.fillStyle = mat; g.beginPath(); g.arc(117, -36, a.chop > 0 ? 4 : 12, 0, 7); g.fill(); } g.restore(); };
    bd(); if (song) chan3(1, 19 + V * 1.3, mat); chan3(1, 19, xa); if (song && !(u && om)) { khoi(V); chan3(0, 20 + V * 1.3, mat); } g.restore(); if (u && om) veApp(u);
    bd(); if (song && u && om) khoi(V); khoi(0); if (song) chan3(0, 20 + V * 1.3, mat); if (song && !(u && om)) khoi(0); chan3(0, 20, than); g.restore(); if (u && !om && u.tt !== "boc") veApp(u);
  }

  // ================= Khung xương =================
  const buoc = (j, xa, p) => { const q = (p + CHAN[j][5] + (xa ? .5 : 0)) % 1; let x = CHAN[j][2] + (xa ? 20 : 0), y = 112; if (q < DAP) x += A - 2 * A * q / DAP; else { const e = tron((q - DAP) / (1 - DAP)); x += 2 * A * e - A; y -= Math.sin((q - DAP) / (1 - DAP) * PI) * 30; } return [x, y]; };
  const ngoai = (a, x, y) => { x *= a.f * a.k; y *= a.k; const s = Math.sin(a.g), q = Math.cos(a.g); return [a.x + x * q - y * s, a.y + x * s + y * q]; };                       // khung thân ra màn hình
  const trong = (a, x, y) => { x -= a.x; y -= a.y; const s = Math.sin(a.g), q = Math.cos(a.g), f = Math.abs(a.f) < .25 ? (a.F || 1) * .25 : a.f; return [(x * q + y * s) / f / a.k, (y * q - x * s) / a.k]; };   // màn hình vào khung thân
  const tron2 = (p, q, t) => [ke(p[0], q[0], t), ke(p[1], q[1], t)];
  const vay = (a, j, xa, v = 9) => { const w = a.t * v + j * 2.1 + (xa ? 1.4 : 0); return [CHAN[j][2] * .8 + Math.cos(w) * 22, 88 + Math.sin(w) * 22]; };                       // chân quờ quạng trong không khí
  const datDat = (a, j, xa, nen) => { const [x, y] = buoc(j, xa, a.pha); return trong(a, a.x + a.f * a.k * x, nen - (NGUC - y) * a.k); };                                            // chân đặt trên mặt nằm ngang
  // Đưa chân tới chỗ mới: vừa đổi tư thế thì mềm, sau nửa giây thì bám cứng để không trượt trên đất
  function datChan(a, dt, f, mem) { const q = ti(mem || 11 + a.t * a.t * 500, dt); for (let j = 0; j < 3; j++) for (const xa of [0, 1]) { const p = a.c[j + xa * 3], m = f(j, xa); p[0] += (m[0] - p[0]) * q; p[1] += (m[1] - p[1]) * q; } }
  function dang(a, dt, d, r = 14) { const q = ti(r, dt); for (const m in d) a[m] += (d[m] - a[m]) * q; }
  const cham = a => Math.max(...THAN.map(([x, y, r]) => a.f * x * Math.sin(a.g) + y * Math.cos(a.g) + r)) * a.k;   // thân chạm đất ở độ cao nào khi đang nghiêng góc g
  const doi = (a, tt, o) => { a.tt = tt; a.t = 0; return Object.assign(a, o); };
  const quay = (a, dt) => { a.f += kep(a.F - a.f, -dt * 9, dt * 9); if (Math.abs(a.f) < .4 && a.f !== a.F) a.f = .4 * a.F; };   // quay mặt: bóp ngang người rồi lật, không bóp quá mỏng

  function kienMoi(x, k, o) { const a = { so: ++soKien, x, y: GY - NGUC * k, g: 0, k, f: 1, F: 1, bung: 0, dau: 0, rau: 0, lac: 0, bep: 0, hoa: 0, chop: 0, pha: Math.random(), vx: 0, vy: 0, vg: 0, tt: "di", t: 9, app: null, muon: null, ...o }; a.y = GY - NGUC * k; a.c = [0, 1, 2, 3, 4, 5].map(i => buoc(i % 3, i > 2, a.pha)); kien.push(a); return a; }
  const buiDat = (x, y, m, v = 90) => { for (let i = 0; i < m; i++) bui.push({ x, y: y - 2, vx: rnd(-v, v), vy: rnd(-v * .9, -v * .1), r: rnd(1.5, 4.5), t: 0, d: rnd(.3, .6) }); };

  // ================= App =================
  const choNgoi = (a, u) => { const s = Math.sin(a.pha * PI * 2), [x, y] = ngoai(a, -38, -60 - u.s / 2 / a.k); return [x, y, a.g + a.f * (-9 + s * 2.2) * PI / 180]; };   // chỗ app nằm trên lưng
  function roiRa(u, vx, vy, vg) { u.tt = "roi"; u.vx = vx; u.vy = vy; u.vg = vg; u.om = null; u.yen = 0; u.mien = .22; }
  function vatLy(u, dt) {   // khối vuông rơi, nảy, lăn trên đất
    u.vy += NANG * dt; u.x += u.vx * dt; u.y += u.vy * dt; u.g += u.vg * dt; const h = u.s / 2, I = u.s * u.s / 6, s = Math.sin(u.g), q = Math.cos(u.g); let lun = 0, chamDat = 0;
    for (const [a, b] of [[h, h], [-h, h], [h, -h], [-h, -h]]) {
      const x = a * q - b * s, y = a * s + b * q, d = u.y + y - GY; if (d < 0) continue; lun = Math.max(lun, d); chamDat++; const v = u.vy + u.vg * x; if (v <= 0) continue;
      if (v > 260) { buiDat(u.x + x, GY, 3, v * .14); u.keu = 1; }
      const jn = (1 + (v > 130 ? .34 : 0)) * v / (1 + x * x / I), jt = kep((u.vx - u.vg * y) / (1 + y * y / I), -.55 * jn, .55 * jn); u.vy -= jn; u.vx -= jt; u.vg += (y * jt - x * jn) / I;
    }
    u.y -= lun; if (u.x < h && u.vx < 0) { u.x = h; u.vx *= -.5; } if (u.x > W - h && u.vx > 0) { u.x = W - h; u.vx *= -.5; }
    const nga = Math.round(u.g / (PI / 2)) * PI / 2; if (chamDat && Math.abs(u.vx) + Math.abs(u.vy) < 46 && Math.abs(u.vg) < 1.3 && Math.abs(u.g - nga) < .12) { u.g = nga; u.y = GY - h; u.vx = u.vy = u.vg = 0; u.tt = "dat"; u.cho = 0; }
  }

  // ================= Tay người: nhấc, giữ, thả =================
  const diem = e => { const r = doan.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function trung([x, y], le) {
    let hay = null, gan = 1e9; for (const u of app) { const s = Math.sin(u.g), q = Math.cos(u.g), dx = x - u.x, dy = y - u.y, h = u.s / 2 + le; if (u.tt !== "ve" && Math.abs(dx * q + dy * s) < h && Math.abs(dy * q - dx * s) < h) { const d = Math.hypot(dx, dy); if (d < gan) { gan = d; hay = { u }; } } }
    if (!hay) for (const a of kien) if (a.tt !== "bam" && a.tt !== "roi" && a.tt !== "boc") for (const [cx, cy, r] of THAN) { const [X1, Y1] = ngoai(a, cx, cy), d = Math.hypot(x - X1, y - Y1); if (d < r * a.k + le && d < gan) { gan = d; hay = { a }; } }
    return hay;
  }
  function nhac({ u, a }, [x, y], e) {
    tay = { id: e.pointerId, cx: e.clientX, cy: e.clientY, u, a, nhich: e.pointerType === "touch" ? 1 : 0, v: 0, t: 0 }; hero.style.cursor = "grabbing";
    if (u) {
      const o = kien.find(a => a.app === u); if (u.tt !== "roi") { u.vx = u.vy = u.vg = 0; } Object.assign(tay, { dx: u.x - x, dy: u.y - y }); u.tt = "cam"; u.ax = u.ay = 0; u.ux = u.vx; u.uy = u.vy; u.mien = .35; u.keo = 0; u.g = goc(u.g);
      if (o && o.tt !== "bam") batDauBam(o, u); else if (!o) u.om = null;
    } else { tay.dx = a.x - x; tay.dy = a.y - y; if (a.app) { const v = a.app; a.app = null; a.muon = v; v.cua = a; roiRa(v, rnd(-40, 40), -90, rnd(-2, 2)); } if (a.vai) { a.vai.a = null; a.vai = null; if (thap && thap.tt === "keo") doThap(.5); } doi(a, "bc", { vx: 0, vy: 0, chop: 0 }); }
  }
  const batDauBam = (a, u) => { a.app = u; u.om = a; u.cua = a; a.muon = null; doi(a, "bam", { G: 1, cu: 0, treo: 0, tb: 0, phi: 0, vphi: 0, sx: a.x, e: 0, goi: 0, tx: 0, ty: 0, vua: 0 }); };
  function tha() {
    if (!tay) return; const { u, a } = tay; tay = null; hero.style.cursor = "";
    if (a) { const cao = GY - a.y - NGUC * a.k; doi(a, "roi", { dung: cao < 170 && Math.hypot(a.vx, a.vy) < 520, nay: 0 }); huongRoi(a); return; }
    const o = u.om; u.vx = kep(u.vx, -1700, 1700); u.vy = kep(u.vy, -1500, 1200); if (!o) return roiRa(u, u.vx, u.vy, u.vg);
    const nem = Math.hypot(u.vx, u.vy) > 520; if (o.e < .8 && !nem) { veLung(o, u); return; }                                                                     // hạ sát đất: app về lại trên lưng, đi tiếp
    if (o.cu < .5) { const { vx, vy, vg } = u; if (o.e < .8) { o.app = null; o.muon = u; o.g = goc(o.g); doi(o, "nhin"); } else truot(o); roiRa(u, vx, vy, vg); u.cua = o; return; }   // mới bám hai chân: cả hai cùng rơi, mỗi bên một ngả; ném đi lúc nó còn đứng thì nó ngẩn ra rồi chạy theo
    roiRa(u, u.vx, u.vy, kep(u.vg, -3, 3)); u.om = o;                                                            // đang ôm: rơi cùng nhau, kiến nằm dưới
  }
  function veLung(a, u) { u.om = null; u.tt = "cho"; a.app = u; a.g = goc(a.g); doi(a, "di", { bep: 0 }); a.y = Math.min(a.y, GY - NGUC * a.k); const [x, y, q] = choNgoi(a, u); u.dx = u.x - x; u.dy = u.y - y; u.dg = goc(u.g - q); }
  // Tính sẵn để rơi tới đất thì vừa vặn nằm ngửa (hoặc đứng bằng chân), khỏi phải giật lại tư thế lúc chạm đất
  function huongRoi(a) { const cao = Math.max(4, GY - 76 * a.k - a.y), t = (-a.vy + Math.sqrt(Math.max(0, a.vy * a.vy + 2 * NANG * cao))) / NANG; a.g = goc(a.g); let m = a.dung ? 0 : PI * Math.sign(a.g || -a.f); if (!a.dung && Math.abs(m - a.g) > PI * .95 && t < .25) m = -m; a.dich = m; a.vg = (m - a.g) / Math.max(.16, t); }
  function truot(a) { const u = a.app; a.app = null; if (u) { u.om = null; u.cua = a; a.muon = u; } a.vx = kep(u ? u.vx * .55 : 0, -700, 700) + Math.cos(a.phi || 0) * (a.vphi || 0) * 30 * a.k; a.vy = kep(u ? u.vy * .35 : 0, -420, 500); doi(a, "roi", { dung: 0, nay: 0 }); huongRoi(a); }
  function nga(a, vx, vy) { const u = a.app; if (u) { a.app = null; a.muon = u; u.cua = a; roiRa(u, vx * .7 + rnd(-60, 60), vy - 120, rnd(-7, 7)); } if (a.vai) { a.vai.a = null; a.vai = null; } doi(a, "roi", { vx, vy, dung: 0, nay: 0 }); huongRoi(a); }

  // ================= Kiến: từng trạng thái =================
  const VAI = {
    // Đi trong đoàn. Phía trước có con nằm, có tháp hay có hàng đang chờ thì dừng lại, ngước lên hóng
    di(a, dt, v) {
      quay(a, dt); const truoc = chanTruoc(a), q = kep((truoc - 14) / 46, 0, 1), m = truoc < -8 && a.x > -60 ? -Math.min(80, -truoc * 2.5) : v * q * (a.app ? 1 : 1.25) * (a.F > 0 ? 1 : 0);   // có con ngã ngay trước mặt thì lùi lại nhường chỗ
      a.dung1 = ke(a.dung1 || 0, q < .1 ? 1 : 0, ti(4, dt));
      a.x += m * dt; a.pha = (a.pha + m * dt / (BUOC * a.k) + 1) % 1; const s = Math.sin(a.pha * PI * 2), b = Math.sin(a.pha * PI * 4) * 3 * a.k;
      const ngo = a.dung1 * (tay || thap ? 1 : .35); dang(a, dt, { y: GY - NGUC * a.k + b, g: 0, bung: s * .018, dau: s * .035 - ngo * .3, rau: -ngo * .2, lac: s * 7 + ngo * Math.sin(a.t * 7) * 12, bep: 0 }, a.t < .5 ? 12 : 60); datChan(a, dt, (j, xa) => datDat(a, j, xa, GY));
      if (a.vua > 0) { a.vua -= dt; const u = a.muon; if (u && (u.tt === "dat" || u.tt === "roi") && !u.om) { a.vua = 0; doi(a, "toi"); } else if (a.vua <= 0) { if (u && u.cua === a) u.cua = null; a.muon = null; } }
    },
    // Đang bám vào app người ta nhấc lên: đứng với theo, treo bằng hai chân trước, rồi cuộn người ôm hết app, lưng quay xuống đất
    bam(a, dt) {
      const u = a.app, k = a.k, f = a.F, hs = u.s / 2, sg = Math.sin(u.g), cg = Math.cos(u.g), P = (x, y) => [u.x + x * cg - y * sg, u.y + x * sg + y * cg]; quay(a, dt);
      const [bx, by] = P(0, hs), h = (GY - by) / k, e = a.e = tron((h - 192) / 160), ax = kep(u.ax || 0, -42000, 42000), ay = kep(u.ay || 0, -42000, 42000), luc = Math.hypot(ax, ay), cam = tay && tay.u === u, roi = u.tt === "roi";
      if (e >= 1 && cam) { a.treo += dt; a.tb = ke(a.tb || 0, luc, ti(7, dt)); a.G = kep(a.G + (a.tb > 8000 ? -(a.tb - 8000) / 38000 * (thap && thap.cham && thap.u === u ? .45 : 1) : .4) * dt, 0, 1); } else if (!roi) { a.treo = 0; a.G = Math.min(1, a.G + dt); }   // G: còn bám được bao nhiêu. Vẩy càng mạnh càng mất nhanh, ngừng vẩy thì hồi lại, có cả bầy níu bên dưới thì bám dai gấp đôi
      if (a.G <= 0) { buiDat(a.x, a.y, 2, 40); const th = thap && thap.u === u; truot(a); if (th) doThap(luc > 14000 ? 1 : .35); return; }
      const m = roi ? a.cu : h < 365 || a.treo < .5 ? 0 : a.G > .62 ? 1 : a.G > .34 ? .42 : 0; a.cu += kep(m - a.cu, -dt * (u.tt === "ve" ? 2.6 : h < 365 ? 3.4 : 1.5), dt * .56);
      const L = k * (160 + 30 * tron((.36 - a.G) / .36)); for (let i = 0; i < 4; i++) { const t = dt / 4; a.vphi += ((-ax * Math.cos(a.phi) - Math.max(-2500, NANG - ay) * Math.sin(a.phi)) / Math.max(40, L) - a.vphi * 2.6) * t; a.vphi = kep(a.vphi, -22, 22); a.phi = kep(a.phi + a.vphi * t, -2.3, 2.3); }
      a.sx += (bx + f * 38 * k - a.sx) * ti(5 + e * 26, dt); const cuon = a.cu > .02 && a.cu < .98 && m > a.cu ? Math.sin(a.t * 13) : 0, cc = tron(a.cu + cuon * .025), hg = -f * PI / 2 - a.phi;
      a.tx += (kep(-ax * .0007, -16, 16) * k * (1.5 - a.G) - a.tx) * ti(16, dt); a.ty += (kep(-ay * .0006, -12, 16) * k * (1.5 - a.G) - a.ty) * ti(16, dt);
      const run = thap && thap.tt === "keo" && thap.u === u ? Math.sin(a.t * 40) * k * 2 : 0, [ox, oy] = P(a.tx / 1 + run, hs + 72 * k + Math.max(0, a.ty) + (1 - a.G) * 14 * k);
      a.x = ke(ke(a.sx, bx + L * Math.sin(a.phi), e), ox, cc); a.y = Math.min(GY - 50 * k, ke(ke(GY - NGUC * k, by + L * Math.cos(a.phi), e), oy, cc)); const gt = ke(ke(-f * .32 * tron(e * 3) * (1 - e), hg, e), u.g - f * PI, cc); a.g = a.t < .25 ? ke(a.g, gt, ti(20, dt)) : gt; a.y = Math.min(a.y, GY - cham(a) * (1 - .35 * cc));
      const so = e >= 1 && a.cu < .3 ? 1 : 0; dang(a, dt, { bung: -.46 * cc - a.vphi * .03 * (1 - cc), dau: .4 * cc - .25 * (1 - cc) * e, rau: .5 * cc, lac: Math.sin(a.t * (a.goi > 0 ? 26 : 9)) * (a.goi > 0 ? 20 : so ? 14 : 6), bep: 0 }, 12); a.chop = luc > 16000 ? .1 : 0;
      const mot = a.G < .3 ? 1 : 0, giua = tron((cc - .3) / .3), sau = tron((cc - .58) / .34);
      datChan(a, dt, (j, xa) => {
        if (j === 2) { if (mot && !xa) return vay(a, j, xa, 15); const q = tron2(P(f * (xa ? 26 : -2) * k, hs * .84), P(-f * hs * (xa ? .96 : .84), hs * (xa ? .24 : .4)), cc); return trong(a, ...q); }
        const q = j ? P(f * (xa ? 12 : -10) * k, hs * .68) : P(f * hs * (xa ? .96 : .84), hs * (xa ? .24 : .4)), w = j ? giua : sau, tren = e < 1 ? tron2(trong(a, a.sx + f * k * (CHAN[j][2] + (xa ? 20 : 0)), GY - 10 * k), vay(a, j, xa), tron(e * 1.5 - .5)) : vay(a, j, xa, a.treo < 1.2 ? 13 : 9); return tron2(tren, trong(a, ...q), w);
      }, 20);
      if (roi) { if (Math.max(a.y + 74 * k, by + 20 * k) >= GY) deBep(a, u); return; }
      // Ôm chắc mà người ta giữ yên thì rung râu gọi bạn
      if (cam && a.cu > .97 && !thap && tay.yen > .9 && !kien.some(b => b.phu && ["roi", "ngua", "lat", "nhin"].includes(b.tt))) { a.goi += dt; if (a.goi > .5 && !a.keu) { a.keu = 1; bui.push({ goi: a, t: 0, d: .8 }); } if (a.goi > 1.1) { a.keu = 0; goiPhu(a); } } else { a.goi = thap ? .2 : 0; a.keu = 0; }
    },
    // Rơi tự do
    roi(a, dt) {
      a.vy += NANG * dt; a.x = kep(a.x + a.vx * dt, 20, Math.max(20, W - 20)); a.y += a.vy * dt; a.g += a.vg * dt; if ((a.g - a.dich) * a.vg > 0) { a.g = a.dich; a.vg = 0; }
      datChan(a, dt, (j, xa) => a.dung ? buoc(j, xa, 0) : vay(a, j, xa, 18), 18); dang(a, dt, { bung: -.1, dau: -.15, rau: a.dung ? 0 : .8, lac: Math.sin(a.t * 20) * 14, bep: 0 }); const day = a.dung ? NGUC * a.k : 76 * a.k; if (a.y < GY - day) return;
      a.y = GY - day; const v = a.vy; buiDat(a.x, GY, v > 300 ? 7 : 3, kep(v * .16, 30, 150)); a.g = a.dich; a.vg = 0; a.vx *= .45; a.bep = kep(v / 2200, .12, .7);
      if (v > 420 && !a.nay) { a.nay = 1; a.vy = -v * .26; return; } a.g = goc(a.g); if (a.dung) doi(a, a.mungSau ? "mung" : "nhin", { mungSau: 0, hoa: 0 }); else doi(a, "ngua", { han: rnd(1.1, 1.7) + (v > 900 ? .5 : 0), hoa: v > 380 ? 1.1 : 0 });
    },
    // Nằm ngửa, chân quơ quơ
    ngua(a, dt) { a.vx *= Math.exp(-7 * dt); a.x = kep(a.x + a.vx * dt, 20, Math.max(20, W - 20)); a.hoa -= dt; const w = Math.sin(a.t * 7) * .07; dang(a, dt, { g: -a.f * (PI - .1) * 1 + w, y: GY - 76 * a.k, bep: 0, bung: w * .7, dau: -w, rau: 1, lac: Math.sin(a.t * 11) * 9 }, a.t < .1 ? 30 : 9); datChan(a, dt, (j, xa) => vay(a, j, xa, a.hoa > 0 ? 5 : 11), 14); if (a.t > a.han) doi(a, "lat", { hoa: 0 }); },
    // Lật dậy: lắc lấy đà ba nhịp mỗi lúc một mạnh, ngồi dựng lên bằng bụng, rồi đổ người về phía trước, chạm đất bằng chân
    lat(a, dt) {
      const t = a.t, f = a.f > 0 ? 1 : -1, LAC = 1.25, NGOI = .5, DO = .3; let q;
      if (t < LAC) q = PI - .1 - Math.sin(t / LAC * PI * 5) * (.06 + .42 * (t / LAC) ** 1.6); else if (t < LAC + NGOI) q = ke(PI - .1, PI / 2 + .12, tron((t - LAC) / NGOI)); else q = ke(PI / 2 + .12, 0, Math.min(1, (t - LAC - NGOI) / DO) ** 2);
      a.g = -f * q; const e = tron((t - LAC - NGOI) / DO), xa1 = 1 - e; a.y += (GY - ke(cham(a), NGUC * a.k, e) - a.y) * ti(30, dt); a.x += f * (t > LAC + NGOI ? 130 : t > LAC ? 46 : 0) * a.k * dt * (xa1 > .01 ? 1 : 0);
      dang(a, dt, { bung: t < LAC ? Math.sin(t * 12) * .1 : .12, dau: .25, rau: ke(.9, 0, e), lac: Math.sin(t * 13) * 10, bep: 0 }); datChan(a, dt, (j, xa) => tron2(vay(a, j, xa, 13), buoc(j, xa, 0), e), 20); if (t >= LAC + NGOI + DO) { a.g = 0; buiDat(a.x, GY, 2, 40); doi(a, "nhin", { bep: .22 }); }
    },
    // Đứng dậy rồi, lắc đầu cho tỉnh, nhìn quanh, quyết định làm gì tiếp
    nhin(a, dt) {
      dang(a, dt, { y: GY - NGUC * a.k, g: 0, bung: 0, dau: Math.sin(a.t * 21) * .17 * Math.max(0, 1 - a.t * 1.8), rau: 0, lac: Math.sin(a.t * 16) * 15, bep: 0 }); datChan(a, dt, (j, xa) => datDat(a, j, xa, GY)); if (a.t < .75) return; const u = a.muon;
      if (u && !u.om && (u.tt === "dat" || u.tt === "roi")) return doi(a, "toi"); if (a.phu) return doi(a, "hong"); if (!u || u.tt !== "cam") a.muon = null; a.F = 1; doi(a, "di", { vua: a.muon ? 1.3 : 0 });   // app còn trên tay người ta thì thôi, đi tay không
    },
    // Chạy tới app nằm dưới đất
    toi(a, dt) {
      const u = a.muon; if (!u || u.om || u.tt === "cho" || u.tt === "boc" || u.tt === "ve") { a.muon = null; a.F = 1; return doi(a, a.phu ? "tan" : "di"); } if (u.tt === "cam") return doi(a, "ngong");
      const can = u.s / 2 + 128 * a.k, xa = u.x - a.x; let b = Math.sign(xa) || 1; if (u.x - b * can < 24 || u.x - b * can > W - 24) b = -b; const d = u.x - b * can - a.x; a.F = Math.abs(d) > can * 1.2 ? Math.sign(d) : b;   // đứng cách app vừa tầm với, sát quá thì lùi ra, sát mép màn hình thì vòng sang phía kia
      quay(a, dt); const xong = Math.abs(d) < 3, v = xong ? 0 : Math.min(Math.abs(d) / dt, Math.max(190, W * .17) * Math.min(1, a.t * 3)); a.x += Math.sign(d) * v * dt; a.pha = (a.pha + v * dt / (BUOC * a.k) * (Math.sign(d) === a.F ? 1 : -1) + 1) % 1;
      const s = Math.sin(a.pha * PI * 2); dang(a, dt, { y: GY - NGUC * a.k + Math.sin(a.pha * PI * 4) * 4 * a.k, g: 0, bung: s * .03, dau: .1 + s * .04, rau: 0, lac: s * 9, bep: 0 }, 20); datChan(a, dt, (j, xa) => datDat(a, j, xa, GY));
      if (xong && u.tt === "dat" && Math.abs(a.f - a.F) < .05) { u.tt = "boc"; u.px = u.x; u.py = u.y; u.pg = goc(u.g); u.cua = a; a.app = u; a.muon = null; doi(a, "boc"); }
    },
    // Xúc app lên lưng: cúi xuống, hất qua đầu, hứng bằng lưng
    boc(a, dt) {
      const u = a.app, p = Math.min(1, a.t / .85), f = a.F, cui = Math.sin(Math.min(1, p / .35) * PI), rn = tron((p - .25) / .3) * (1 - tron((p - .6) / .35)); dang(a, dt, { y: GY - NGUC * a.k + cui * 10 * a.k - rn * 8 * a.k, g: f * (cui * .13 - rn * .36), bung: rn * .2, dau: cui * .3 - rn * .35, rau: 0, lac: 0, bep: p > .88 ? .14 : 0 }, 18);
      const q = tron((p - .22) / .72), [sx, sy, sg] = choNgoi(a, u), cx = a.x + f * 70 * a.k, cy = GY - 430 * a.k - u.s * .7, m = 1 - q; u.x = m * m * u.px + 2 * m * q * cx + q * q * sx; u.y = m * m * u.py + 2 * m * q * cy + q * q * sy; u.g = ke(u.pg, sg, q);
      datChan(a, dt, (j, xa) => j === 2 && q < .8 ? trong(a, u.x - f * u.s * .42, u.y + u.s * (xa ? .1 : .34)) : datDat(a, j, xa, GY), 24); if (p >= 1) { u.tt = "cho"; u.dx = u.dy = u.dg = 0; a.phu = 0; a.F = 1; doi(a, "di"); }
    },
    // App đang ở trên tay người ta: đứng dưới ngóng, hạ xuống gần là chộp
    ngong(a, dt) {
      const u = a.muon; if (!u || u.om || u.tt !== "cam") return doi(a, u && !u.om && (u.tt === "dat" || u.tt === "roi") ? "toi" : "di", u ? {} : { F: 1 }); const d = u.x - a.x, v = Math.abs(d) > 50 * a.k ? kep(d * 3, -230, 230) : 0; if (Math.abs(d) > 30) a.F = Math.sign(d); quay(a, dt); a.x += v * dt; a.pha = (a.pha + Math.abs(v) * dt / (BUOC * a.k)) % 1;
      const w = Math.sin(a.t * 9), len = v ? .3 : 1; dang(a, dt, { y: GY - NGUC * a.k - 16 * a.k * len, g: -a.F * .42 * len, bung: .25 * len, dau: -.3, rau: -.2, lac: w * 16, bep: 0 }); datChan(a, dt, (j, xa) => j === 2 && !v ? [96 + w * 14 * (xa ? -1 : 1), -60 + w * 20 * (xa ? 1 : -1)] : datDat(a, j, xa, GY));
      if (GY - u.y - u.s / 2 < 300 * a.k && Math.abs(d) < 120 * a.k + u.s * .3 && u.mien <= 0) return batDauBam(a, u); if (a.t > 4.5) { if (u.cua === a) u.cua = null; a.muon = null; a.F = 1; doi(a, a.phu ? "tan" : "di"); }
    },
    // Đang bị người ta cầm
    bc(a, dt) { datChan(a, dt, (j, xa) => vay(a, j, xa, 17), 18); dang(a, dt, { g: kep(a.vx * .0011, -1.1, 1.1) + Math.sin(a.t * 9) * .05, bung: kep(-a.vx * .0005, -.5, .5) + .12, dau: Math.sin(a.t * 6) * .12, rau: 0, lac: Math.sin(a.t * 22) * 17, bep: 0 }, 9); },
    // Kiến ra phụ: chạy tới, leo lên đúng chỗ trong tháp, gồng người giữ
    phu(a, dt) {
      const s = a.vai, T = thap; if (!T || !s) return doi(a, "hong"); const k = a.k, b = a.ben, v = Math.max(330, W * .32); a.F = a.ch > 1 && s.mat ? s.mat : -b; quay(a, dt); let vx = 0;
      const nenY = GY - s.r * T.cao, chan = T.cx + b * (T.R * T.rong / 2 + 46 * k), dx0 = s.r || s.day >= 0 ? chan : T.cx + s.x;
      if (a.ch === 0) { const d = dx0 - a.px; vx = Math.sign(d) * Math.min(v, Math.abs(d) / dt); a.px += vx * dt; a.py = GY; a.nghieng = ke(a.nghieng || 0, 0, ti(14, dt)); if (Math.abs(d) < 3) a.ch = s.r || s.day >= 0 ? 1 : 3; }
      else if (a.ch === 1) { const X1 = T.cx + (s.day >= 0 ? b * 20 * k : s.x), Y1 = s.day >= 0 ? GY - T.R * T.cao + 20 * k : nenY, dx = X1 - a.px, dy = Y1 - a.py, d = Math.hypot(dx, dy), m = Math.min(v * .62 * dt, d); if (d > .5) { a.px += dx / d * m; a.py += dy / d * m; } vx = v * .62; a.nghieng = ke(a.nghieng || 0, a.F * Math.atan2(dy, Math.max(1, Math.abs(dx))), ti(12, dt)); if (d < 4) a.ch = s.day >= 0 ? 2 : 3; }
      if (s.day >= 0 && a.ch >= 2) {   // dây kiến: bám dọc, đầu lên trên, con trên nắm con dưới
        const [X2, Y2] = T.cho(s.day), run = T.tt === "keo" ? T.nhun * 5 * k + Math.sin(a.t * 34 + s.day) * 1.4 * k : 0, lech = -a.f * 34 * k, d = Math.hypot(X2 + lech - a.x, Y2 - a.y); if (a.ch === 2) { const m = Math.min(1, v * .5 * dt / Math.max(1, d)); a.x += (X2 + lech - a.x) * m; a.y += (Y2 - a.y) * m; a.pha = (a.pha + v * .5 * dt / (BUOC * k)) % 1; if (d < 5) { a.ch = 3; a.t = .3; } } else { a.x = X2 + lech + run; a.y = Y2 + run; }
        dang(a, dt, { g: -a.f * PI / 2 + Math.sin(a.t * 3 + s.day) * .05, bung: .1, dau: -.2, rau: .1, lac: Math.sin(a.t * 12) * 9, bep: 0 }, 12); datChan(a, dt, (j, xa) => a.ch === 2 ? buoc(j, xa, a.pha) : j === 2 ? [(xa ? 128 : 142), 52] : j ? [xa ? 22 : 4, 92] : [xa ? -104 : -122, 58], 20); return;
      }
      if (a.ch < 3) { a.pha = (a.pha + Math.abs(vx) * dt / (BUOC * k)) % 1; a.g = a.nghieng; const q = Math.sin(a.g), w = Math.cos(a.g), B = (NGUC + Math.sin(a.pha * PI * 4) * 4) * k; a.x = a.px + B * q; a.y = a.py - B * w; dang(a, dt, { bung: Math.sin(a.pha * PI * 2) * .03, dau: .02, rau: 0, lac: Math.sin(a.pha * PI * 2) * 9, bep: 0 }); datChan(a, dt, (j, xa) => buoc(j, xa, a.pha), 40); return; }
      const dx = T.cx + s.x - a.px, di = kep(dx, -130 * dt, 130 * dt); a.px += di; a.py = nenY; a.pha = (a.pha + Math.abs(di) / (BUOC * k)) % 1; const dinh = s.r === T.R - 1, rg = T.tt === "keo" ? 1 : 0, run = rg * Math.sin(a.t * 36 + s.x) * 1.3 * k + Math.sin(T.t * 10 - s.r * .5) * T.giat * s.r * 5, d = dinh && !T.m && T.cham ? 1 : 0;
      dang(a, dt, { x: a.px + run, y: nenY - (NGUC - 12 - T.nhun * 9 - T.lac * 6 + d * 4) * k, g: d ? -a.f * (.5 + T.nhun * .12) : (T.lac * .1 + T.giat * .16) * Math.sin(T.t * 10 + s.r + s.x), bung: d * .3 - .04, dau: d ? -.25 : dinh ? -.35 : -.12, rau: -.1, lac: Math.sin(a.t * 10 + s.x) * 8, bep: T.nhun * .05 }, 18);
      datChan(a, dt, (j, xa) => j === 2 && dinh && (d || T.m) ? (d ? trong(a, T.o.x + (xa ? 1 : -1) * 16 * T.o.k, T.o.y + 40 * T.o.k) : [70 + (xa ? 16 : 0), -96]) : trong(a, a.px + a.f * k * buoc(j, xa, a.pha)[0], nenY - 10 * k + (buoc(j, xa, a.pha)[1] - 112) * k), 30);
    },
    // Kiến phụ vừa ngã dậy, hoặc chưa có chỗ: đứng ngước lên chờ
    hong(a, dt) { dang(a, dt, { y: GY - NGUC * a.k, g: -a.f * .1, bung: 0, dau: -.34, rau: -.2, lac: Math.sin(a.t * 9) * 13, bep: 0 }); datChan(a, dt, (j, xa) => datDat(a, j, xa, GY)); const con = tay && tay.u && tay.u.om; if (a.t > (con ? 6 : .6)) doi(a, "tan"); },
    // Ăn mừng: nhún nhảy tại chỗ
    mung(a, dt) { const q = Math.abs(Math.sin(a.t * 8.5)); dang(a, dt, { y: GY - NGUC * a.k - q * 30 * a.k, g: -a.f * q * .12, bung: q * .15, dau: -q * .25, rau: -.2, lac: Math.sin(a.t * 24) * 18, bep: q < .2 ? .12 : 0 }, 30); datChan(a, dt, (j, xa) => { const p = datDat(a, j, xa, GY); return j === 2 ? [p[0], p[1] - q * 60] : p; }, 26); if (a.t > 1.1) doi(a, a.phu ? "tan" : "di"); },
    // Xong việc thì về
    tan(a, dt) { if (a.t < .02) a.F = a.x < W / 2 ? -1 : 1; quay(a, dt); const v = Math.max(210, W * .2) * Math.min(1, a.t * 2.5); a.x += a.F * v * dt; a.pha = (a.pha + v * dt / (BUOC * a.k)) % 1; const s = Math.sin(a.pha * PI * 2); dang(a, dt, { y: GY - NGUC * a.k + Math.sin(a.pha * PI * 4) * 4 * a.k, g: 0, bung: s * .03, dau: s * .04, rau: 0, lac: s * 9, bep: 0 }, 20); datChan(a, dt, (j, xa) => datDat(a, j, xa, GY)); },
  };
  // Đang ôm mà bị thả: kiến rơi dưới, app đè lên bụng rồi nảy sang một bên
  function deBep(a, u) { const v = Math.max(200, u.vy), b = Math.random() < .5 ? -1 : 1; a.app = null; a.muon = u; u.cua = a; roiRa(u, u.vx * .35 + b * rnd(110, 190), -v * .4 - 90, b * rnd(2, 5)); buiDat(a.x, GY, 9, 150); a.vx = u.vx * .2; a.y = GY - 76 * a.k; a.g = goc(a.g); doi(a, "ngua", { han: rnd(1.5, 2.1), hoa: 1.3, bep: kep(v / 1700, .3, .9) }); if (thap && thap.u === u) tanThap(); }

  const DUNG = new Set(["ngua", "lat", "nhin", "boc", "bam"]);
  function chanTruoc(a) {   // còn bao nhiêu px trống phía trước mặt
    let d = 1e9; for (const b of kien) if (b !== a && b.x > a.x && (b.tt === "di" || (b.tt === "mung" && !b.phu) || (DUNG.has(b.tt) && (b.tt !== "bam" || b.e < .7)))) d = Math.min(d, b.x - a.x - 205 * a.k - 205 * b.k);
    if (thap) { const m = thap.cx - thap.R * thap.rong / 2 - 120 * thap.k; if (a.x < m + 40) d = Math.min(d, m - a.x - 150 * a.k); } return d;
  }

  // ================= Kim tự tháp =================
  function goiPhu(o) {
    const k = K * (W < 700 ? .5 : .56), cao = 152 * k, rong = 300 * k, h = GY - o.y - 80 * o.k, R = kep(Math.ceil((h - 170 * k) / cao), 2, W < 700 ? 3 : 4);
    thap = { u: o.app, o, k, cao, rong, R, m: 0, cx: kep(o.app.x, R * rong / 2 + 10, Math.max(R * rong / 2 + 10, W - R * rong / 2 - 10)), S: [], t: 0, tt: "xep", nhun: 0, lac: 0, keo: 0, cham: 0, giat: 0, tb: 0, dai: 330 * k,
      cho(i) { const A1 = [this.cx, GY - this.R * this.cao - 20 * k], B = [this.o.x, this.o.y + 74 * this.o.k], q = this.cham ? 1 : 0; this.noi = ke(this.noi || 0, q, .12); const t = (i + .5) / Math.max(1, this.m), y0 = A1[1] - (i + .5) * this.dai, x0 = A1[0] + Math.sin(this.t * 2.4 + i * .5) * 5 * (i + 1); return [ke(x0, ke(A1[0], B[0], t) + Math.sin(this.t * 10 + i) * this.giat * 15 * Math.sin(PI * t), this.noi), ke(y0, ke(A1[1], B[1], t), this.noi)]; } };
    for (let r = 0; r < R; r++) { const m = R - r, l = Array.from({ length: m }, (_, c) => ({ r, c, x: (c - (m - 1) / 2) * rong, day: -1, a: null })); l.sort((a, b) => Math.abs(a.x) - Math.abs(b.x)); thap.S.push(...l); }
  }
  function xepVai(s, i) {   // kiến phụ rảnh gần nhất thì gọi lại, không thì có con mới chạy từ ngoài vào
    const b = s.x ? Math.sign(s.x) : i % 2 ? 1 : -1; let a = kien.filter(a => a.phu && (a.tt === "hong" || a.tt === "tan") && a.x > 0 && a.x < W).sort((p, q) => Math.abs(p.x - thap.cx) - Math.abs(q.x - thap.cx))[0];
    if (a) a.ben = a.x < thap.cx ? -1 : 1; else { const cu = kien.filter(a => a.phu && a.ben === b && a.ch === 0 && (b < 0 ? a.px < 0 : a.px > W)).length; a = kienMoi(0, thap.k, { ben: b, phu: 1 }); a.x = b < 0 ? -210 * a.k - cu * 250 * a.k : W + 210 * a.k + cu * 250 * a.k; a.f = a.F = -b; }
    s.a = a; s.mat = s.day >= 0 ? (s.day % 2 ? 1 : -1) : -Math.sign(s.x);   // con dây thì so le hai bên, con trong tháp thì quay mặt vào giữa
    doi(a, "phu", { vai: s, ch: 0, px: a.x, py: GY, nghieng: 0 });
  }
  function doThap(manh) {   // tháp đổ: mỗi con văng một hướng
    const T = thap; if (!T) return; thap = null; for (const s of T.S) { const a = s.a; if (!a) continue; a.vai = null; s.a = null; if (a.tt !== "phu") continue; const cao = GY - a.y; if (a.ch === 0 || (cao < 130 * a.k && manh < .6)) { doi(a, "hong", { t: rnd(0, .4) }); continue; } doi(a, "roi", { vx: (a.x - T.cx) * rnd(.8, 2.2) * manh + rnd(-130, 130), vy: -rnd(60, 320) * manh, dung: Math.random() > manh, nay: 0 }); huongRoi(a); }
  }
  function tanThap(mung) { const T = thap; if (!T) return; thap = null; for (const s of T.S) { const a = s.a; if (!a) continue; a.vai = null; if (a.tt !== "phu") continue; if (a.ch === 0) doi(a, mung ? "mung" : "hong", { t: 0 }); else { doi(a, "roi", { vx: (a.x - T.cx) * rnd(.5, 1.1) + rnd(-50, 50), vy: -rnd(60, 190), dung: 1, nay: 0, mungSau: mung ? 1 : 0 }); huongRoi(a); } } }
  function chayThap(dt) {
    const T = thap; if (!T) return; const u = T.u, o = T.o; T.t += dt; if (u.om !== o || o.tt !== "bam") return tanThap(); if (u.tt === "ve") return;
    const ap = GY - T.R * T.cao - 20 * T.k, day = o.y + 74 * o.k, ho = ap - day - 60 * T.k, can = Math.max(0, Math.ceil(ho / (T.dai * (T.cham ? 1.32 : 1.04))));   // ho: còn thiếu bao nhiêu px; can: cần mấy con làm dây
    if (can > T.m && can <= 7) { if (T.cham) { T.cham = 0; T.tt = "xep"; T.keo *= .5; } T.S.push({ r: T.R, x: 0, day: T.m, a: null }); T.m++; } else if (can < T.m && !T.cham) { const s = T.S.pop(); T.m--; if (s.a) { s.a.vai = null; doi(s.a, s.a.ch > 0 ? "roi" : "hong", { dung: 1, nay: 0, vx: rnd(-90, 90), vy: -60 }); if (s.a.ch > 0) huongRoi(s.a); } }
    T.S.forEach((s, i) => { if (!s.a && T.t > .1 + i * .13) xepVai(s, i); });
    const xongMong = T.S.filter(s => s.day < 0), du = T.S.every(s => s.a && s.a.ch === 3), lech = u.x - T.cx, toc = tay ? tay.v : 0; T.cx += kep(lech, -95 * dt, 95 * dt); T.cx = kep(T.cx, T.R * T.rong / 2, Math.max(T.R * T.rong / 2, W - T.R * T.rong / 2)); void xongMong;
    T.tb = ke(T.tb, Math.hypot(u.ax || 0, u.ay || 0), ti(7, dt)); T.giat = Math.max(0, T.giat + (T.tb > 9000 ? Math.min(1, (T.tb - 9000) / 20000) : -.5) * dt); T.lac = ke(T.lac, kep(toc / 1400 + Math.abs(lech) / (T.R * T.rong) + T.giat * .9, 0, 1), ti(6, dt));   // giat: cả bầy chao đảo tới đâu, đầy 1 thì đổ
    if (T.S.some(s => s.a && s.a.ch > 0) && (T.giat > 1 || (T.cham && Math.abs(lech) > T.R * T.rong * .5 + 150))) return doThap(1);
    if (du && !T.cham) { T.cham = 1; T.tt = "keo"; T.nhip = 0; }
    if (T.tt !== "keo") { u.keo = ke(u.keo || 0, 0, ti(5, dt)); return; }
    // Hò dô: mỗi nhịp kéo xuống một khúc. Người ta ghì lên hay lắc thì mất đà
    T.nhip += dt / .82; const p = T.nhip % 1; T.nhun = p < .3 ? tron(p / .3) : 1 - tron((p - .3) / .5); T.keo = kep(T.keo + (toc > 480 ? -.22 : p < .34 ? 1.1 : 0) * dt, 0, 1); u.keo = T.keo * kep(ho + (u.keo || 0) + T.cao * .7, 90, 240) + T.nhun * 24; if (p < .3 && Math.random() < dt * 9) { const s = T.S[Math.floor(Math.random() * T.S.length)].a; if (s) bui.push({ x: s.x + s.f * 90 * s.k, y: s.y - 60 * s.k, vx: rnd(-50, 50), vy: -rnd(50, 110), r: 2, t: 0, d: .5, mo: 1 }); }
    if (T.keo >= .98 || ho + (u.keo || 0) < -T.cao * 1.2) {   // hoặc người ta tự hạ app xuống lọt giữa bầy
      u.tt = "ve"; u.keo = 0; u.ve = { t: 0, x: u.x, y: u.y, g: u.g, X: T.cx }; buiDat(u.x, u.y, 3, 60); if (tay && tay.u === u) { tay = null; hero.style.cursor = ""; } tanThap(1); }
  }

  // ================= Mỗi khung hình =================
  function nhipApp(u, dt) {
    u.nang += ((u.tt === "cam" ? 1 : u === re ? .35 : 0) - u.nang) * ti(14, dt); u.mien = Math.max(0, (u.mien || 0) - dt); const a = kien.find(a => a.app === u);
    if (u.tt === "cho") { if (!a) return roiRa(u, 0, 0, 0); const q = Math.exp(-9 * dt), [x, y, r] = choNgoi(a, u); u.dx *= q; u.dy *= q; u.dg *= q; u.x = x + u.dx; u.y = y + u.dy; u.g = r + u.dg; }
    else if (u.tt === "cam") {
      if (!tay || tay.u !== u) { u.tt = "roi"; return; } const r = doan.getBoundingClientRect(), s = u.s / 2, san = u.om ? GY - 183 * u.om.k - s : GY - s; tay.nhich && (tay.len = ke(tay.len || 0, 30, ti(6, dt)));
      const X1 = kep(tay.cx - r.left + tay.dx, s * .7, W - s * .7), Y1 = kep(Math.min(tay.cy - r.top + tay.dy - (tay.len || 0), san) + (u.keo || 0), -TREN + s * .6, san), N = Math.ceil(dt / .004), t = dt / N, x0 = u.vx, y0 = u.vy;
      const nang = thap && thap.cham && thap.u === u ? .5 : 1, c1 = 950 * nang, c2 = 52 * Math.sqrt(nang);   // cả bầy níu thì app nặng tay hẳn
      for (let i = 0; i < N; i++) { u.vx += ((X1 - u.x) * c1 - u.vx * c2) * t; u.vy += ((Y1 - u.y) * c1 - u.vy * c2) * t; u.x += u.vx * t; u.y += u.vy * t; const G1 = kep(u.vx * .00042, -.6, .6); u.vg += ((G1 - u.g) * 260 - u.vg * 17) * t; u.g += u.vg * t; } if (u.y > san) { u.y = san; u.vy = Math.min(0, u.vy); }
      const q = ti(34, dt); u.ax += ((u.vx - x0) / dt - u.ax) * q; u.ay += ((u.vy - y0) / dt - u.ay) * q; const d = tay.X0 === undefined ? 0 : Math.hypot(tay.cx - tay.X0, tay.cy - tay.Y0) / dt; tay.X0 = tay.cx; tay.Y0 = tay.cy; tay.v = ke(tay.v, d, ti(8, dt)); tay.yen = tay.v < 190 ? (tay.yen || 0) + dt : 0;
    } else if (u.tt === "ve") {   // kiến kéo thắng: app về lại trên lưng chủ nó
      const v = u.ve; v.t += dt / .6; const p = Math.min(1, v.t), q = p * p, san = GY - 182 * u.om.k - u.s / 2; u.ax = u.ay = 0; u.x = ke(v.x, v.X, tron(p)); u.y = ke(v.y, san, q); u.g = ke(v.g, 0, tron(p)); if (p >= 1 && u.om.cu < .05) { const o = u.om; veLung(o, u); buiDat(o.x, GY, 6, 90); doi(o, "mung", { bep: .3 }); }
    } else if (u.tt === "roi") {
      if (u.om) { u.vy += NANG * dt; u.x = kep(u.x + u.vx * dt, u.s / 2, W - u.s / 2); u.y += u.vy * dt; u.g += (0 - u.g) * ti(4, dt); u.ax = 0; u.ay = NANG; } else { const N = Math.ceil(dt / .005); for (let i = 0; i < N && u.tt === "roi"; i++) vatLy(u, dt / N); }
    } else if (u.tt === "dat") {   // nằm dưới đất chưa ai nhận: chủ cũ còn đó thì chờ nó, không thì con khác ra
      u.cho += dt; const o = u.cua; if (o && kien.includes(o) && o.muon === u && o.tt !== "di" && o.tt !== "tan") u.cho = Math.min(u.cho, .1); else if (o && o.vua > 0 && o.muon === u) u.cho = 0; else if (u.cho > .55) conKhac(u);
    }
    // Quật trúng con khác thì con đó ngã ngửa, rơi luôn app đang chở
    const v = Math.hypot(u.vx, u.vy); if ((u.tt === "cam" || u.tt === "roi") && v > 640 && u.mien <= 0) for (const b of kien) { if (b === u.om || b === u.cua && b.t < 1 || !["di", "toi", "ngong", "nhin", "hong", "tan", "mung", "phu"].includes(b.tt) || Math.hypot(b.x - u.x, b.y - u.y) > u.s * .55 + 60 * b.k) continue; if (b.tt === "phu" && b.ch > 0) { if (thap) { thap.giat += u.tt === "roi" ? .6 : .1; u.mien = .25; } break; } nga(b, u.vx * .45, -rnd(160, 300)); buiDat(b.x, b.y, 4, 100); }
  }
  function conKhac(u) {
    let a = kien.filter(a => a.phu && ["tan", "hong", "mung"].includes(a.tt) && a.x > 0 && a.x < W).sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x))[0];
    if (!a) { const b = u.x < W / 2 ? -1 : 1, k = u.s / 164; a = kienMoi(b < 0 ? -230 * k : W + 230 * k, k, { f: -b, F: -b }); } a.phu = 0; a.muon = u; u.cua = a; doi(a, "toi");
  }
  function them() {   // thêm kiến mới ở mép trái, giữ đúng khoảng cách của đoàn
    let m = 1e9; for (const a of kien) if (a.tt === "di" && !a.phu) m = Math.min(m, a.x); if (m - KC > -KC * .8) { const q = --trai; conThu(q, Math.min(-KC * .62, m - KC)); }
  }
  function conThu(q, x) { const j = ((q + 2) % 7 + 7) % 7, k = K * CO[j], a = kienMoi(x, k), u = { i: j % n, s: 164 * k, tt: "cho", x, y: 0, g: 0, vx: 0, vy: 0, vg: 0, dx: 0, dy: 0, dg: 0, nang: 0, cua: a }; a.app = u; app.push(u); return a; }

  function ve(dt) {
    const choi = !!(tay || thap || app.some(u => u.tt !== "cho") || kien.some(a => a.tt !== "di")); song = choi ? 1 : 0; yen = ke(yen, choi ? 1 : 0, ti(choi ? 6 : .9, dt));
    const v = 46 * ke(X.nhe.matches ? .33 : 1, 1, yen);   // máy tắt hiệu ứng: đoàn đi chậm, chỉ nhanh lại trong lúc người ta đang chơi
    if (dt) {
      for (const u of [...app]) nhipApp(u, dt); if (tay && tay.a) { const r = doan.getBoundingClientRect(), a = tay.a, X1 = kep(tay.cx - r.left + tay.dx, 10, W - 10), Y1 = kep(tay.cy - r.top + tay.dy, -TREN + 30, GY - NGUC * a.k), N = Math.ceil(dt / .004), t = dt / N; for (let i = 0; i < N; i++) { a.vx += ((X1 - a.x) * 800 - a.vx * 48) * t; a.vy += ((Y1 - a.y) * 800 - a.vy * 48) * t; a.x += a.vx * t; a.y += a.vy * t; } }
      chayThap(dt); for (const a of [...kien]) { a.t += dt; a.chop -= dt; VAI[a.tt](a, dt, v); } them();
      kien = kien.filter(a => { const le = 260 * a.k; if (!(a.x > W + le + 20 || (a.x < -le - 20 && a.tt === "tan")) || (a.tt !== "di" && a.tt !== "tan")) return true; if (a.app) app = app.filter(u => u !== a.app); if (a.muon && a.muon.cua === a) a.muon.cua = null; return false; });
      for (const b of bui) { b.t += dt; if (!b.goi) { b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } } bui = bui.filter(b => b.t < b.d);
    }
    khung(song); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(D, 0, 0, D, 0, (CAO - H) * D);
    const lop = a => a.tt === "bc" ? 9 : a.tt === "bam" ? 8 : a.tt === "roi" || a.tt === "ngua" || a.tt === "lat" ? 6 : a.tt === "phu" ? 3 + a.vai.r * .1 + Math.min(.09, Math.abs(a.x - (thap ? thap.cx : a.x)) / 9e3) : a.tt === "tan" ? 0 : a.tt === "di" ? 1 : 5, ds = kien.map((a, i) => [lop(a), i, a]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let xong = 0;
    const roiRac = () => { xong = 1; for (const u of app) if (u.tt === "boc" || !u.om && ["roi", "dat", "cam"].includes(u.tt)) veApp(u); }; for (const [l, , a] of ds) { if (l > 5 && !xong) roiRac(); veKien(a); } if (!xong) roiRac();
    const { than, xa } = X.mau(); for (const b of bui) { const p = b.t / b.d; if (b.goi) { const [x, y] = ngoai(b.goi, 150, -60); g.strokeStyle = than; g.lineCap = "round"; g.lineWidth = 2.5; g.globalAlpha = 1 - p; for (const r of [1, 1.8, 2.6]) { g.beginPath(); g.arc(x, y, r * 26 * b.goi.k * (.6 + p), b.goi.g + (b.goi.f > 0 ? -1 : PI - .2), b.goi.g + (b.goi.f > 0 ? .2 : PI + 1)); g.stroke(); } } else { g.fillStyle = b.mo ? than : xa; g.globalAlpha = (1 - p) * (b.mo ? .9 : .6); g.beginPath(); g.arc(b.x, b.y, b.r * (1 + p * .6), 0, 7); g.fill(); } g.globalAlpha = 1; }
  }
  // Lúc thường chỉ vẽ một dải thấp. Đang chơi thì khung vẽ cao lên tới mép trên của trang để app và kiến bay khỏi dải đó vẫn thấy
  function khung(cao) { const m = cao ? H + TREN : H; if (m === CAO && g) return; CAO = m; c.style.height = m + "px"; g = X.dat(c, W, m, D); }
  function dung(w, h, d) {
    tay = null; hero.style.cursor = ""; W = w; H = h; GY = H - 1; K = (H - 10) / 376; KC = Math.max(190, Math.min(330, W * .24)); const r = doan.getBoundingClientRect(); TREN = Math.round(r.top + scrollY); D = Math.min(d, Math.sqrt(4e6 / (W * (H + TREN)))); CAO = 0; thap = null; kien = []; app = []; bui = [];
    trai = Math.ceil((-KC * .62 - W / 2) / KC); for (let q = trai; W / 2 + q * KC < W + KC * .6; q++) conThu(q, W / 2 + q * KC); for (const u of app) nhipApp(u, 0);
  }

  hero.addEventListener("pointerdown", e => { if (e.button || tay || !W) return; const p = diem(e), t = trung(p, e.pointerType === "touch" ? 12 : 3); if (!t) return; e.preventDefault(); try { hero.setPointerCapture(e.pointerId); } catch { /* thả chuột ngoài cửa sổ thì đã có blur lo */ } nhac(t, p, e); });
  hero.addEventListener("pointermove", e => { if (tay) { if (e.pointerId === tay.id) { tay.cx = e.clientX; tay.cy = e.clientY; } return; } if (e.pointerType === "touch" || !W) return; const t = trung(diem(e), 3); re = t && t.u || null; hero.style.cursor = t ? "grab" : ""; });
  const buong = e => { if (tay && (!e || e.pointerId === undefined || e.pointerId === tay.id)) tha(); };
  hero.addEventListener("pointerup", buong); hero.addEventListener("pointercancel", buong); hero.addEventListener("pointerleave", () => { if (!tay) { re = null; hero.style.cursor = ""; } }); addEventListener("blur", () => buong()); document.addEventListener("visibilitychange", () => document.hidden && buong());
  for (const k of ["touchstart", "touchmove"]) hero.addEventListener(k, e => { if (tay) e.preventDefault(); }, { passive: false });   // đang cầm app thì trang không cuộn theo ngón tay, chạm chỗ khác vẫn cuộn bình thường
  hero.addEventListener("contextmenu", e => { if (tay) e.preventDefault(); });

  X.tai("/anh/kien-dau.webp?v=1").then(anh => { const S = anh.height; n = Math.round(anh.width / S); hinh = Array.from({ length: n }, (_, i) => X.bo(anh, i, n, S, S)); X.nhip(doan, ve, dung); doan.dataset.xong = ""; }).catch(() => { doan.hidden = true; });   // không tải được ảnh thì đầu trang chỉ có chữ, không để khoảng trống
  doan.xem = () => ({ kien: kien.map(a => ({ so: a.so, tt: a.tt, x: a.x, y: a.y, g: a.g, k: a.k, f: a.F, app: a.app ? a.app.i : -1, cu: a.cu, G: a.G, phu: !!a.phu, ch: a.ch })), app: app.map(u => ({ i: u.i, tt: u.tt, x: u.x, y: u.y, s: u.s, g: u.g, om: !!u.om })), thap: thap && { R: thap.R, m: thap.m, tt: thap.tt, keo: thap.keo, du: thap.S.filter(s => s.a && s.a.ch === 3).length, can: thap.S.length }, tay: !!tay, W, H, GY, cao: CAO });   // cho bài thử
})();
