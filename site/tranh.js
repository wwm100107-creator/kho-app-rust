// Bộ tranh minh họa của trang Tin tức: mỗi tranh là một hàm vẽ theo thời gian t (giây), trả về ruột SVG khung 400 x 300. Con kiến dựng theo đúng số đo trong kien.js.
// Máy chủ chọn tên tranh cho từng tin (CANH trong api/_ke.mjs, hai bên phải đủ tên như nhau). Tin chưa được chọn thì đoán theo chữ trong tiêu đề, xem chia() ở cuối.
// Không dùng ảnh của nơi đăng: đỡ vướng bản quyền, trang nhẹ, và trang nào cũng ra dáng Kiến Tha.
(() => {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = n => Math.round(n * 10) / 10;
  const M = { xanh: "#0F2B21", la: "#17663D", nao: "#CDF23A", kem: "#F1F6E8", tim: "#D9D0F7", timd: "#8E77E6", cam: "#FF7A59", vang: "#FFCF5C", troi: "#A9DCF2", den: "#07160F" };
  const SCENE = {};
  let so = 0; const nhan = () => "tr" + ++so % 9999;
  // ---- Con kiến: gốc tọa độ là điểm chạm đất dưới ngực. k cỡ, pha bước chân, lat quay mặt sang trái, hop thứ nó chở (tâm 0,0, cạnh 164), tay chỗ đặt chân trước ----
  const A = 26, DAP = .62, CHAN = [[236, 346, 172, 64, 1, 0], [264, 352, 258, 47, 1, .5], [290, 344, 348, 64, -1, 0]];
  function chan([hx, hy, rx, L, be, lech], p, xa, dat) {
    p = (p + lech + (xa ? .5 : 0)) % 1; let x, y = 434; if (p < DAP) x = rx + A - 2 * A * p / DAP; else { const q = (p - DAP) / (1 - DAP), e = q * q * (3 - 2 * q); x = rx - A + 2 * A * e; y -= sin(q * PI) * 30; }
    if (xa) { hx += 16; x += 20; hy -= 4; } if (dat) [x, y] = dat; const dx = x - hx, dy = y - hy, n = Math.hypot(dx, dy) || 1, d = Math.min(n, 2 * L - 1), h = Math.sqrt(L * L - d * d / 4); if (n > d) { x = hx + dx / n * d; y = hy + dy / n * d; }
    return `M${R(hx)} ${R(hy)}L${R((hx + x) / 2 - dy / n * h * be)} ${R((hy + y) / 2 + dx / n * h * be)}L${R(x)} ${R(y)}`;
  }
  function kien(x, y, { k = .3, pha = 0, than = M.xanh, xa = "#4B6B5C", mat = M.kem, hop = "", lat = 0, xoay = 0, tay, nhin = 0 } = {}) {
    pha = (pha % 1 + 1) % 1; const nh = sin(pha * PI * 4) * 3, s = sin(pha * PI * 2), r = s * 7, hy = R(296 + s * 2 + nh);
    return `<g transform="translate(${R(x)} ${R(y)}) rotate(${R(xoay)}) scale(${lat ? -k : k} ${k}) translate(-264 -444)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="${xa}" stroke-width="19" d="${CHAN.map(c => chan(c, pha, 1)).join("")}"/><path stroke="${than}" stroke-width="17" d="M372 ${R(246 + nh)}Q${R(376 + r * .4)} ${R(204 + nh)} ${R(430 + r)} ${R(180 - r * .6 + nh)}M392 ${R(262 + nh)}Q412 ${R(232 + nh)} ${R(458 + r * .8)} ${R(230 + r * .5 + nh)}"/><g fill="${than}"><ellipse cx="142" cy="${R(326 + nh * .5)}" rx="88" ry="64" transform="rotate(${R(-14 + s)} 142 326)"/><circle cx="264" cy="${R(322 + nh)}" r="44"/><circle cx="360" cy="${hy}" r="60"/></g><circle cx="${381 + nhin * 6}" cy="${hy - 10 + nhin * -10}" r="12" fill="${mat}"/><path stroke="${than}" stroke-width="20" d="${CHAN.map((c, i) => chan([c[0], c[1] + nh, ...c.slice(2)], pha, 0, i === 2 && tay)).join("")}"/>${hop && `<g transform="translate(226 ${R(180 + nh * 1.6)}) rotate(${R(-9 + s * 2.2)})" stroke="none">${hop}</g>`}</g>`;
  }
  const o = (x, y, w, h, r, f, them = "") => `<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}" rx="${r}" fill="${f}" ${them}/>`, tron = (x, y, r, f, them = "") => `<circle cx="${R(x)}" cy="${R(y)}" r="${R(r)}" fill="${f}" ${them}/>`, net = (d, m, w, them = "") => `<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${them}/>`, g = (tr, c) => `<g transform="${tr}">${c}</g>`;
  const dat = (m, y = 262) => `<rect x="-1200" y="${y}" width="2800" height="400" fill="${m}"/>`;

  // ---- Màu nền từng tranh. TOI: nền tối, chữ nằm trên phải màu kem ----
  const NEN = { khoa: M.cam, khoi: M.tim, dongcua: M.vang, vonglap: M.nao, phim: M.xanh, maykhoa: M.troi, vetinh: "#34256F", doc: "#FFD0BF", traidat: M.den };
  // Lộ khóa: thẻ khách hàng bay ra từ lỗ khóa, kiến vác chìa đi mất
  SCENE.khoa = t => {
    const the = i => { const q = (t * .16 + i / 7) % 1, x = 118 + q * 300, y = 118 - sin(q * PI * .92) * 74 + q * 30, s = Math.min(1, q * 5); return `<g transform="translate(${R(x)} ${R(y)}) rotate(${R(-18 + q * 60 + i * 9)}) scale(${R(s * 10) / 10})">${o(-25, -17, 50, 34, 7, M.kem)}${tron(-12, -2, 7, i % 3 ? M.la : M.tim)}${net("M2 -6H16M2 3H12", M.xanh, 4)}</g>`; };
    const chia = `<g transform="rotate(4) translate(18 -30)"><path fill-rule="evenodd" fill="${M.nao}" d="M-170 -62a84 84 0 1 0 .1 0zM-170 -8a30 30 0 1 1 -.1 0z" transform="translate(0 -22)"/><path fill="${M.nao}" d="M-92 -26H196a10 10 0 0 1 10 10V52H170V20H142V44H106V20H-92z"/></g>`;
    return dat(M.xanh, 258) + o(28, 50, 146, 208, 26, "#D9492B") + o(40, 62, 122, 196, 18, M.xanh) + `<path fill="${M.cam}" d="M101 104a25 25 0 0 1 13 46l9 44H79l9-44a25 25 0 0 1 13-46z"/>` + [0, 1, 2, 3, 4, 5, 6].map(the).join("") + kien(262 + sin(t * .5) * 10, 262, { k: .4, pha: t * .55, than: "#1B4737", xa: M.xanh, hop: chia });
  };
  // Khối ba chiều: kiến xếp nốt viên cuối
  const S = 47, iso = (x, y, z) => [200 - 46 + (x - y) * S * .866, 168 + (x + y) * S * .5 - z * S], P = l => l.map(p => p.map(R).join(" ")).join("L");
  const vien = (x, y, z, [a, b, c] = [M.nao, "#1B7A49", M.xanh]) => `<path fill="${a}" d="M${P([iso(x, y, z + 1), iso(x + 1, y, z + 1), iso(x + 1, y + 1, z + 1), iso(x, y + 1, z + 1)])}z"/><path fill="${b}" d="M${P([iso(x, y + 1, z + 1), iso(x + 1, y + 1, z + 1), iso(x + 1, y + 1, z), iso(x, y + 1, z)])}z"/><path fill="${c}" d="M${P([iso(x + 1, y, z + 1), iso(x + 1, y + 1, z + 1), iso(x + 1, y + 1, z), iso(x + 1, y, z)])}z"/>`;
  SCENE.khoi = t => {
    let c = ""; for (let z = 0; z < 3; z++) for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { if (z === 2 && x + y > 0) continue; if (z === 1 && x && y) continue; const n = Math.max(0, sin(t * 1.4 - z * .9 - x * .5 - y * .8)) * 5 * z; c += `<g transform="translate(0 ${R(-n)})">${vien(x, y, z, (x + y + z) % 3 === 2 ? [M.kem, M.timd, "#5C45B0"] : undefined)}</g>`; }
    const v = [iso(1, 1, 2), iso(2, 1, 2), iso(2, 2, 2), iso(1, 2, 2)], d = [iso(2, 2, 1), iso(1, 2, 1), iso(2, 1, 1)];
    const hop = g("scale(3.1) translate(0 4)", (() => { const a = 26, h = a * .5, w = a * .866; return `<path fill="${M.kem}" d="M0 ${-a}L${w} ${-h}L0 0L${-w} ${-h}z"/><path fill="${M.cam}" d="M${-w} ${-h}L0 0V${a}L${-w} ${h}z"/><path fill="#C94526" d="M${w} ${-h}L0 0V${a}L${w} ${h}z"/>`; })());
    return dat("#C4B7F0", 250) + `<ellipse cx="154" cy="252" rx="118" ry="22" fill="#AE9DE6"/>` + c + net(`M${P([...v, v[0]])}M${P([v[2], d[0]])}M${P([v[3], d[1]])}M${P([v[1], d[2]])}`, M.xanh, 2.5, 'stroke-dasharray="1 7"') + kien(318 - sin(t * .6) * 8, 272, { k: .33, pha: t * .6, lat: 1, hop, mat: M.tim });
  };
  // Đóng cửa: cửa cuốn kéo xuống, kiến dọn đồ ra về
  SCENE.dongcua = t => {
    const y = 196 + sin(t * .8) * 7, soc = [0, 1, 2, 3, 4, 5].map(i => `<path fill="${i % 2 ? M.kem : M.cam}" d="M${58 + i * 33} 52h33v44a16.5 16.5 0 0 1-33 0z"/>`).join("");
    return dat("#F0B53A", 262) + o(66, 60, 182, 204, 6, M.xanh) + o(80, 104, 154, 158, 4, M.nao) + `<path fill="#DDF27A" d="M80 262L110 212H204L234 262z"/>` + o(80, 92, 154, y - 92, 2, "#DDE5D3") + [0, 1, 2, 3, 4, 5, 6, 7].map(i => 104 + i * 14).filter(v => v < y - 3).map(v => net(`M84 ${v}H230`, "#B5C2AC", 3)).join("") + o(76, y - 4, 162, 11, 5, "#8FA398") + soc +
      `<g transform="rotate(${R(sin(t * 1.3) * 5)} 157 96)">${net("M128 100L157 126L186 100", M.xanh, 3)}${o(104, 124, 106, 42, 10, M.kem)}<text x="157" y="152" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="21" letter-spacing="-.5" fill="${M.xanh}">${document.documentElement.lang === "en" ? "Closed" : "Đóng cửa"}</text></g>` +
      kien(318 + sin(t * .5) * 6, 270, { k: .33, pha: t * .5, hop: o(-88, -70, 176, 140, 12, "#C98A3C") + o(-88, -70, 176, 30, 10, "#E0A458") + o(-16, -70, 32, 140, 0, "#F4D19B") + net("M30 -74C26 -130 60 -150 84 -158M60 -74C70 -110 100 -118 122 -112", M.la, 15), mat: M.vang });
  };
  // Vòng lặp: kiến chạy trong bánh xe, quanh vành là các công cụ
  SCENE.vonglap = t => {
    const q = t * 52, cu = [["M-9 9L5 -5M2 -12a10 10 0 0 0 11 11", M.cam, M.kem], ["M-4 -9L-12 0L-4 9M4 -9L12 0L4 9", M.tim, M.xanh], ["M-3 -3m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M4 4L11 11", M.kem, M.xanh], ["M-11 -7L-4 0L-11 7M0 8H11", M.xanh, M.nao]];
    return dat("#B9DE2B", 284) + net("M200 150L132 300M200 150L268 300", M.la, 14) + tron(200, 150, 118, M.kem) + `<g transform="rotate(${R(-q)} 200 150)">${[...Array(18)].map((_, i) => g(`rotate(${i * 20} 200 150)`, net("M200 42V58", "#9DB08F", 6))).join("")}${tron(200, 150, 118, "none", `stroke="${M.xanh}" stroke-width="16"`)}${cu.map(([d, n, m], i) => g(`rotate(${i * 90 + 45} 200 150) translate(200 32) rotate(${R(q - i * 90 - 45)})`, o(-22, -22, 44, 44, 12, n, `stroke="${M.xanh}" stroke-width="4"`) + net(d, m, 4.5))).join("")}</g>` + kien(196, 248, { k: .42, pha: t * 1.15, xa: "#7E9A8A" }) + tron(200, 150, 9, M.la);
  };
  // Video: máy chiếu trên lưng kiến, trên màn là khủng long được khoanh vùng
  SCENE.phim = t => {
    const n = sin(t * 2) * 2, cuon = (x, r) => g(`translate(${x} -92) rotate(${R(t * 90)})`, tron(0, 0, r, M.kem) + [0, 120, 240].map(a => g(`rotate(${a})`, tron(0, -r * .52, r * .24, M.timd))).join("") + tron(0, 0, r * .16, M.xanh));
    const khung = `<path fill="${M.nao}" opacity="${R(8 + sin(t * 9) * 1.2) / 40}" d="M150 176L214 42V206z"/>`;
    return dat(M.den, 262) + khung + net("M262 214L240 262M332 214L354 262", "#2F5A48", 7) + o(206, 34, 172, 182, 16, "#2F5A48") + o(214, 42, 156, 166, 10, M.kem) +
      `<g transform="translate(0 ${R(n)})">${net(`M268 156C244 150 236 138 228 ${R(122 + n * 2)}`, M.la, 13)}<ellipse cx="290" cy="146" rx="35" ry="24" fill="${M.la}"/>${net(`M312 136C330 120 322 92 ${R(338 + n)} 84`, M.la, 15)}<ellipse cx="${R(344 + n)}" cy="82" rx="14" ry="9" fill="${M.la}"/>${tron(347 + n, 79, 2.6, M.kem)}</g>${net("M272 160V182M288 164V182M300 164V182M312 158V182", M.la, 10)}` +
      net("M222 78V62H238M350 62H364V78M364 176V192H350M238 192H222V176", M.cam, 5) + o(222, 196, 140, 5, 2.5, "#CBD6C2") + o(222, 196, 20 + (t * 14) % 120, 5, 2.5, M.cam) +
      kien(104, 266, { k: .38, pha: t * .0 + .12 + sin(t) * .02, than: M.kem, xa: "#6F8576", mat: M.xanh, nhin: .6, hop: g("rotate(9) translate(-6 26)", o(-86, -56, 158, 102, 18, M.timd) + `<path fill="${M.tim}" d="M72 -34L112 -50V40L72 24z"/>` + tron(-14, -4, 22, "#5C45B0") + cuon(-54, 46) + cuon(38, 36)) });
  };
  // Mây bị khóa: các cửa hàng bên dưới mất điện, dây cắm đứt
  SCENE.maykhoa = t => {
    const l = R(sin(t * 1.1) * 4), may = (dx, dy, m) => g(`translate(${dx} ${dy})`, `<path fill="${m}" d="M104 168a44 44 0 0 1 2-88a62 62 0 0 1 114-26a54 54 0 0 1 84 38a39 39 0 0 1-4 76z"/>`), tiem = (x, m) => o(x, 222, 52, 46, 4, "#23483B") + o(x + 8, 240, 15, 28, 2, M.den) + o(x + 29, 240, 15, 13, 2, M.den) + [0, 1, 2, 3].map(i => `<path fill="${i % 2 ? "#B9C7BB" : m}" d="M${x - 2 + i * 14} 214h14v11a7 7 0 0 1-14 0z"/>`).join("");
    const day = (x, y, i) => net(`M${x} 150C${x} 176 ${R(x + sin(t * 1.5 + i) * 7)} 172 ${R(x + sin(t * 1.5 + i) * 9)} ${y}`, M.xanh, 4) + g(`translate(${R(x + sin(t * 1.5 + i) * 9)} ${y}) rotate(${R(-sin(t * 1.5 + i) * 14)})`, o(-8, 0, 16, 13, 4, M.xanh) + net("M-4 14V20M4 14V20", M.xanh, 3));
    return dat(M.la, 266) + tiem(200, "#8FA398") + tiem(260, "#7B9184") + tiem(320, "#8FA398") + day(228, 184, 0) + day(276, 190, 1.4) + may(R(sin(t * .5) * 4) + 7, 9, "#83C2DE") + may(R(sin(t * .5) * 4), 0, M.kem) + `<g transform="rotate(${l} 204 80)">${net("M180 104V84a24 24 0 0 1 48 0V104", M.xanh, 13)}${o(160, 100, 88, 68, 16, M.cam)}<path fill="${M.xanh}" d="M204 118a10 10 0 0 1 5 18l3 16h-16l3-16a10 10 0 0 1 5-18z"/></g>` + kien(92, 270, { k: .36, pha: .1 + sin(t * .9) * .03, nhin: 1, mat: M.troi });
  };
  // Chảo vệ tinh: kiến ngồi dưới đất gõ máy, sóng đỏ len vào chảo
  SCENE.vetinh = t => {
    const sao = [[40, 40], [92, 84], [150, 34], [66, 140], [356, 40], [372, 128], [310, 24], [180, 96]].map(([x, y], i) => tron(x, y, 2.2 + sin(t * 2 + i * 2) * .9, M.kem)).join(""), q = (t * .09) % 1, song = [0, 1, 2].map(i => { const a = (t * .5 + i / 3) % 1; return `<path d="M${R(168 + a * 22)} ${R(196 - a * 62)}q${R(18 + a * 8)} ${R(4 + a * 6)} ${R(30 + a * 16)} ${R(22 + a * 14)}" fill="none" stroke="${M.cam}" stroke-width="7" stroke-linecap="round" opacity="${R(Math.min(1, (1 - a) * 2.5) * 10) / 10}"/>`; }).join("");
    return sao + g(`translate(${R(-30 + q * 460)} ${R(66 - sin(q * PI) * 44)}) rotate(18)`, o(-34, -7, 24, 14, 2, M.timd) + o(10, -7, 24, 14, 2, M.timd) + o(-9, -9, 18, 18, 4, M.kem)) + dat("#241852", 262) + net("M296 262V196M262 262L296 204L330 262", "#8FA398", 11) + g(`rotate(${R(-38 + sin(t * .4) * 3)} 292 150)`, `<path fill="${M.kem}" d="M196 132h192a96 78 0 0 1-192 0z"/><path fill="#CBD6C2" d="M196 132h192a96 20 0 0 1-192 0z"/>` + net("M292 146V84", "#8FA398", 7) + tron(292, 80, 11, M.nao)) + song +
      kien(106, 268, { k: .36, pha: .12 + sin(t * 3) * .015, than: M.kem, xa: "#6F8576", mat: M.xanh, tay: [392, 384 + sin(t * 14) * 7] }) + g("translate(146 262)", net("M6 0H44", "#B9C7BB", 7) + `<path fill="${M.nao}" d="M42 -2L56 -36H20L8 -2z" transform="translate(4 0)"/>`);
  };
  // Đọc ngôn ngữ lạ: kiến đi trên mép sách, từng ký hiệu lạ sáng lên
  const KY = ["M-8 -8H8L-8 8H8", "M0 -9V9M-9 0a9 9 0 0 1 18 0", "M-8 8V-8L8 8V-8", "M-9 0H9M0 -9L-6 9M0 -9L6 9", "M-8 -6Q0 -14 8 -6T-8 8H8", "M-9 -8H9M-9 8H9M0 -8V8", "M-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M0 -8V8", "M-9 9L0 -9L9 9M-4 2H4"];
  SCENE.doc = t => {
    const buoc = Math.floor(t * 1.1) % 18, o1 = i => { const tr = i % 6 < 3 ? 0 : 1, c = i % 3, h = Math.floor(i / 6), x = (tr ? 238 : 92) + c * 36, y = 164 + h * 33, xong = i < buoc, d = i === buoc; return (d ? o(x - 15, y - 14, 30, 28, 7, M.nao) : "") + net(KY[(i * 5 + 3) % 8], xong ? M.la : d ? M.xanh : "#9B8AD6", 4, `transform="translate(${x} ${y}) scale(.86)"`); };
    const c = buoc % 6, kx = (c < 3 ? 92 : 238 - 108) + c * 36;
    return dat("#F5B49D", 264) + `<path fill="${M.timd}" d="M44 132Q120 112 200 136Q280 112 356 132V274Q280 254 200 278Q120 254 44 274z"/><path fill="${M.kem}" d="M54 126Q124 106 200 130V266Q124 244 54 262z"/><path fill="#FFFFFF" d="M346 126Q276 106 200 130V266Q276 244 346 262z"/>` + net("M200 130V266", M.tim, 3) + [...Array(18)].map((_, i) => o1(i)).join("") +
      kien(188 + sin(t * .45) * 74, 124, { k: .33, pha: t * .5, lat: cos(t * .45) < 0, hop: g("rotate(-20) translate(6 -10)", tron(-20, 0, 66, M.nao) + tron(-20, 0, 46, "#FFFFFF") + net("M34 34L104 92", M.cam, 32)), mat: M.kem });
  };
  // Trái Đất nhìn từ xa: tranh lặng, cho tin buồn
  SCENE.traidat = t => {
    const i = nhan(), x = -(t * 5) % 260, dat1 = dx => g(`translate(${R(dx)} 0)`, `<path fill="#CDE08A" d="M118 84q26-22 58-10q20 10 6 26q-20 4-22 24q-6 24-22 12q-4-16-20-22q-16-14 0-30zM186 148q20-6 28 12q2 26-14 46q-14-8-14-28q-12-20 0-30zM236 78q30-18 66-4q26 18 4 34q-24 0-30 20q-16 12-24-6q-26-22-16-44zM290 156q22-8 32 8q-8 18-26 12z"/>`);
    return [[36, 52], [82, 28], [64, 128], [118, 190], [338, 44], [372, 96], [316, 190], [290, 22], [20, 200], [384, 214]].map(([x, y], n) => tron(x, y, 1.9 + sin(t * 1.2 + n) * .6, M.kem, 'opacity=".8"')).join("") + `<clipPath id="${i}"><circle cx="200" cy="128" r="88"/></clipPath>` + tron(200, 128, 100, "#12324A") + tron(200, 128, 88, "#4FA3CF") + `<g clip-path="url(#${i})">${dat1(x + 40)}${dat1(x + 300)}<path fill="${M.kem}" opacity=".85" d="M110 108q40-16 84 0q30 8 60-4q20 0 30 8q-40 14-88 6q-40 0-86-10zM130 176q34-10 62 2q40 6 74-8q-10 22-60 22q-50 2-76-16z"/><path fill="#07160F" opacity=".32" d="M200 40a88 88 0 0 1 0 176a120 120 0 0 0 0-176z"/></g>` + `<ellipse cx="200" cy="1260" rx="1700" ry="1000" fill="#123626"/>` + kien(198, 264, { k: .17, pha: .1, than: M.kem, xa: "#6F8576", mat: "#123626", nhin: 1 });
  };

  // ---- Chín cảnh: lỗ hổng, lừa đảo, mô hình AI, chip, robot, lập trình, gói hàng, điện thoại, trình duyệt ----
  {
  const TD = "#5C45B0", CD = "#C94526", XAM = "#CBD6C2";
  // Con kiến với một tay tới điểm X, Y trên tranh: chân trước giấu vào bụng, vẽ cánh tay dài hơn đè lên
  const voi = (X, Y, x, y, p) => { const { k, lat = 0, xoay = 0, than = M.xanh } = p, a = xoay * PI / 180, b = lat ? -1 : 1, hx = x + b * 26 * k * cos(a) + 100 * k * sin(a), hy = y + b * 26 * k * sin(a) - 100 * k * cos(a), L = (p.dai || 88) * k, dx = X - hx, dy = Y - hy, n = Math.hypot(dx, dy), d = Math.min(n, 2 * L - 1), h = Math.sqrt(L * L - d * d / 4) * b; return kien(x, y, { ...p, tay: [165, 328] }) + net(`M${R(hx)} ${R(hy)}L${R(hx + dx / n * d / 2 - dy / n * h)} ${R(hy + dy / n * d / 2 + dx / n * h)}L${R(hx + dx / n * d)} ${R(hy + dy / n * d)}`, than, R(20 * k)); };
  const ngoac = (m, w) => net("M24 -62C-4 -62 12 -9 -16 0C12 9 -4 62 24 62", m, w), elip = (x, y, a, b, f) => `<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(a)}" ry="${R(b)}" fill="${f}"/>`, hinh = (d, f) => `<path fill="${f}" d="${d}"/>`;

  // Lỗ hổng: con bọ gai chui ra từ cái khiên nứt, kiến vác miếng băng cá nhân tới dán
  NEN.bo = "#FFD0BF"; SCENE.bo = t => {
    const n = sin(t * 1.5) * 4, w = i => sin(t * 4 + i * 2) * 3, chan = [[-1, -26, -74, -48], [-1, 2, -84, -4], [-1, 26, -70, 42], [1, -26, 74, -52], [1, 2, 86, -6], [1, 26, 72, 44]].map(([b, y, X, Y], i) => `M${b * 30} ${y}L${R(b * 58 + w(i))} ${R(y * 1.3 - 20)}L${X} ${Y}`).join("");
    const gai = [-80, -48, -16, 16, 48, 80].map(a => g(`rotate(${a})`, hinh("M-11 -36L0 -64L11 -36z", CD))).join(""), mat = b => tron(b * 17, -8, 13, M.kem) + tron(b * 17 + 5, -6 + n * .4, 6, M.den) + net(`M${b * 32} -26L${b * 8} -17`, M.den, 6);
    const bang = (r, d) => o(-r, -d, r * 2, d * 2, d, "#E0A458") + o(-d * 1.1, -d, d * 2.2, d * 2, 0, "#F4D19B");
    return dat("#F5B49D", 258) + elip(128, 262, 96, 12, "#E89C82") + `<path fill="${M.timd}" stroke="${TD}" stroke-width="12" stroke-linejoin="round" d="M128 40C158 62 192 68 214 68V146C214 208 172 242 128 262C84 242 42 208 42 146V68C64 68 98 62 128 40z"/>` + net("M84 108L66 92L70 78M178 176L190 196L180 212M96 186L88 204", TD, 6) +
      hinh("M84 104L106 104L116 84L134 96L158 80L164 102L188 112L176 136L192 160L168 170L160 194L138 184L112 198L104 176L78 170L90 144L70 126z", M.den) + g("translate(112 226) rotate(-28)", bang(25, 9)) +
      g(`translate(${R(133 + n)} ${R(142 - n * .5)}) scale(1.08)`, net(chan, CD, 9) + gai + tron(0, 0, 43, M.cam) + mat(-1) + mat(1) + hinh("M-16 15Q0 9 16 15L10 27L5 16L-5 16L-10 27z", M.den)) +
      kien(302 - sin(t * .7) * 7, 268, { k: .36, pha: t * .6, lat: 1, mat: M.vang, hop: bang(172, 62) + net("M-136 -22H-88M-136 22H-88M88 -22H136M88 22H136", "#B97B2E", 13, 'stroke-dasharray="0 24"') });
  };
  // Lừa đảo: cần câu thò ra từ mép phải, lá thư móc trên lưỡi câu, kiến lấy que chọc thử. Đừng cho dây chạy lên trên khung: chỗ đó là tiêu đề
  NEN.cancau = M.troi; SCENE.cancau = t => {
    const a = sin(t * 1.4) * 4.5, r = a * PI / 180, X = 264 - 54 * cos(r) - 156 * sin(r), Y = 30 - 54 * sin(r) + 156 * cos(r), x = 110, y = 268, k = .38;
    return dat("#83C2DE", 262) + net("M262 30L1000 2", CD, 9) + elip(264 - a * 2, 274, 74, 9, "#6DB0CF") + g(`translate(14 0) rotate(${R(a * 10) / 10} 250 30)`, net("M250 30V54", M.xanh, 3.5) + tron(250, 64, 9, "none", `stroke="${M.xanh}" stroke-width="7"`) + net("M250 74V196a31 31 0 0 0 62 0", M.xanh, 13) +
      g("translate(258 138) rotate(-5)", o(-72, -48, 144, 98, 12, M.kem) + hinh("M-66 46L-14 -2H14L66 46z", "#DDE5D3") + hinh("M-66 -46H66L10 10Q0 19 -10 10z", XAM) + hinh("M0 24C-34 2 -20 -18 0 -5C20 -18 34 2 0 24z", M.cam)) + net("M312 197V160", M.xanh, 13) + `<path fill="${M.xanh}" stroke="${M.xanh}" stroke-width="4" stroke-linejoin="round" d="M316.5 172V134L286 170L307 167z"/>`) +
      net(`M${R(X)} ${R(Y)}L${R(X - 48)} ${R(Y + 74)}`, CD, 8) + voi(X - 28, Y + 43, x, y, { k, pha: .1 + sin(t * 1.4) * .02, xoay: -4, nhin: .6, hop: g("translate(141 126) rotate(24)", o(-17, -26, 34, 20, 0, M.xanh)) });
  };
  // Mô hình AI: bộ não bằng các nút nối nhau, kiến lấy sào lắp nút cuối, lắp vào là cả bộ não sáng dần
  NEN.mohinh = "#34256F"; SCENE.mohinh = t => {
    const N = [[186, 74], [228, 96], [192, 124], [188, 176], [122, 74], [80, 96], [116, 124], [72, 148], [120, 176]], Z = [236, 156], L = [[0, 1], [0, 2], [1, 2], [2, 3], [4, 5], [4, 6], [5, 6], [5, 7], [6, 7], [6, 8], [7, 8], [0, 4], [2, 6], [3, 8]], y = Z[1] + (1 - cos(t * 1.3)) * 11;
    const nao = hinh("M158 54a25 25 0 0 1 44-12a30 30 0 0 1 40 32a33 33 0 0 1 15 52a33 33 0 0 1-17 50a30 30 0 0 1-44 26a24 24 0 0 1-38-9z", TD), sang = ([x, y]) => .5 + .5 * cos(t * 1.3 - Math.hypot(x - Z[0], y - Z[1]) / 90);
    return dat("#241852", 262) + elip(154, 266, 92, 9, "#1B1140") + o(136, 190, 36, 70, 0, "#46338F") + hinh("M102 266L118 244H190L206 266z", M.timd) + nao + g("translate(308 0) scale(-1 1)", nao) + net(L.map(([a, b]) => `M${N[a]}L${N[b]}`).join("") + `M${N[1]}L${Z}M${N[2]}L${Z}M${N[3]}L${Z}`, M.timd, 5) + N.map(p => tron(...p, 12, M.timd) + tron(...p, 5 + 10 * sang(p), M.nao)).join("") + tron(...Z, 20, "#241852") +
      net(`M236 ${R(y)}V${R(y + 84)}`, M.cam, 8) + tron(236, y, 15, M.nao) + tron(232, y - 5, 4, M.kem) + voi(238, y + 68, 300, 270, { k: .35, pha: .1, lat: 1, than: M.kem, xa: "#8E86B8", mat: M.xanh });
  };
  // Chip: tòa nhà chip, chân chip xếp thành cầu thang, kiến vác tia điện leo lên
  NEN.chip = M.xanh; SCENE.chip = t => {
    const B = [0, 1, 2, 3, 4, 5], bac = B.map(i => `M196 ${154 + i * 19}H${222 + i * 29}`).join(""), d = sin(t * .6) * 9;
    return dat(M.den, 262) + net("M-1200 278H1600M-1200 290H1600", "#1B4737", 4) + net("M1600 278H-1200M1540 290H-1200", M.nao, 4, `stroke-dasharray="22 150" stroke-dashoffset="${R(-(t * 60) % 172)}"`) +
      net("M70 44V60M102 44V60M134 44V60M166 44V60M38 92H54M38 126H54M38 160H54M38 194H54M38 228H54", XAM, 11) + net(bac, XAM, 12) + net(B.map(i => `M${222 + i * 29} ${154 + i * 19}H196`).join(""), M.nao, 12, `stroke-dasharray="1 219" stroke-dashoffset="${R(-(t * 70) % 220)}"`) +
      o(46, 52, 150, 214, 16, M.la) + o(64, 72, 114, 114, 12, M.den) + B.concat(6, 7, 8).map(i => o(74 + i % 3 * 33, 82 + Math.floor(i / 3) * 33, 28, 28, 6, M.nao, `opacity="${R((0.7 + .3 * sin(t * 1.8 - i % 3 * .9 - Math.floor(i / 3) * 1.3 + 1)) * 100) / 100}"`)).join("") + `<path fill="${M.den}" d="M104 266V222a17 17 0 0 1 34 0V266z"/>` +
      kien(288 - d, 197 - d * .65, { k: .36, pha: t * .6, lat: 1, xoay: 29, than: M.kem, xa: "#6F8576", mat: M.xanh, hop: g("rotate(30) translate(30 -24) scale(1.15)", hinh("M24 -110L-62 14H-8L-26 104L64 -28H8z", M.cam)) });
  };
  // Robot: người máy đồ chơi to đùng, kiến lên dây cót sau lưng
  NEN.robot = M.vang; SCENE.robot = t => {
    const c = cos(t * 2.4), b = sin(t * 2.4), nh = (1 + sin(t * 4.8)) * 1.5, chan = (x, v) => g(`translate(0 ${R(-(1 + v) * 5)})`, o(x + 9, 208, 24, 46, 4, "#8FA398") + o(x - 2, 246, 46, 20, 10, M.xanh)), x = 302, y = 270, k = .33;
    const vuot = net("M-13 20V8a13 13 0 0 1 26 0V20", M.xanh, 9), canh = s => `<ellipse cy="${R(s * 21 * c)}" rx="13" ry="${R(15 * Math.abs(c) + 1)}" fill="none" stroke="${s > 0 ? M.timd : TD}" stroke-width="9"/>`;
    return dat("#F0B53A", 262) + elip(132, 266, 92, 10, "#DDA02B") + net("M186 194H226", "#8FA398", 10) + g("translate(226 194)", canh(1) + canh(-1)) + g("translate(-10 0)", chan(92, b) + chan(146, -b) +
      g(`translate(0 ${R(-nh)}) rotate(${R(b * 15) / 10} 142 220)`, net(`M92 146Q58 ${R(150 + b * 6)} 56 ${R(118 + b * 14)}`, CD, 15) + g(`translate(56 ${R(104 + b * 14)}) rotate(${R(180 + b * 8)})`, vuot) + net("M141 54V40", M.xanh, 6) + tron(141, 37, 8, M.cam) + o(126, 104, 32, 20, 4, "#8FA398") + o(86, 118, 112, 100, 20, M.cam) + o(88, 52, 106, 60, 20, M.kem) + o(96, 62, 82, 38, 19, M.xanh) + tron(118, 81, 9, M.nao) + tron(154, 81, 9, M.nao) + o(102, 134, 52, 34, 8, M.kem) + net(`M128 160L${R(128 + b * 12)} 144`, CD, 5) + tron(110, 190, 7, M.vang) + tron(132, 190, 7, M.nao) + net(`M178 142Q${R(186 + b * 3)} 168 176 186`, CD, 15) + g(`translate(176 196) rotate(${R(b * 6)})`, vuot))) +
      voi(241, 210 + c * 6, x, y, { k, dai: 112, pha: .1 + b * .02, lat: 1, xoay: 3, mat: M.vang });
  };
  // Lập trình: cửa sổ mã còn thiếu dấu ngoặc đóng, kiến vác tới lắp
  NEN.ma = M.nao; SCENE.ma = t => {
    const d = [[0, 62, M.timd], [70, 40, M.la], [16, 46, M.vang], [70, 62, M.timd], [16, 30, M.la], [54, 52, M.cam], [0, 84, M.la]], h = [0, 0, 1, 1, 2, 2, 3], w = (1 - cos(t * 1.1)) / 2;
    return dat("#B9DE2B", 262) + o(36, 40, 276, 224, 18, M.kem) + `<path fill="${M.xanh}" d="M54 40H294a18 18 0 0 1 18 18V76H36V58a18 18 0 0 1 18-18z"/>` + tron(58, 58, 6, M.cam) + tron(78, 58, 6, M.vang) + tron(98, 58, 6, M.nao) +
      g("translate(74 154)", ngoac(M.cam, 19)) + d.map(([x, l, m], i) => o(112 + x, 102 + h[i] * 28, l, 14, 7, m)).join("") + o(112, 214, 18 + w * 44, 14, 7, M.timd) + o(138 + w * 44, 209, 5, 24, 2, M.xanh, `opacity="${R(Math.max(.1, Math.min(1, .8 + sin(t * 5) * 1.6)))}"`) +
      kien(286 + sin(t * .7) * 9, 270, { k: .4, pha: t * .6, lat: 1, mat: M.nao, hop: g("rotate(6) translate(-4 -84) scale(2.5)", ngoac(M.cam, 19)) });
  };
  // Phát hành: kiến đẩy chồng kiện hàng dán nhãn trên băng chuyền
  NEN.goihang = M.cam; SCENE.goihang = t => {
    const v = (t * 46) % 44, l = sin(t * 2.2), thung = (x, y, w, h, m, b, d) => o(x, y, w, h, 9, m) + o(x + w / 2 - w * .09, y, w * .18, h * .3, 0, b) + o(x + w * .2, y + h * .38, w * .6, h * .46, 7, M.kem) + g(`translate(${x + w / 2} ${y + h * .61}) scale(${w / 130})`, net(d, M.xanh, 9)), x = 112 + l * 1.5, y = 230, k = .4, A = [187 + l * 1.5, 192];
    return dat("#D9492B", 262) + o(-1200, 230, 2800, 34, 0, M.xanh) + net("M-1200 247H1600", "#2F5A48", 20, `stroke-dasharray="0 44" stroke-dashoffset="${R(-v)}"`) + net("M-1200 232H1600", M.nao, 5, `stroke-dasharray="22 22" stroke-dashoffset="${R(v)}"`) +
      g(`translate(${R(l * 1.5)} ${R(-Math.abs(sin(t * 4.4)) * 1.5)})`, thung(186, 108, 130, 121, M.timd, M.tim, "M-14 -18L-32 0L-14 18M14 -18L32 0L14 18M5 -22L-5 22") + g(`rotate(${R(l * 2.4)} 250 108)`, thung(212, 36, 80, 72, M.nao, M.la, "M0 24V-22M-20 -4L0 -24L20 -4")) + thung(322, 167, 50, 62, M.vang, "#F0B53A", "M-20 2L-6 18L22 -18")) +
      voi(...A, x, y, { k, pha: t * .8, xoay: 4, mat: M.cam });
  };
  // Điện thoại: các ô app rung rinh chờ xếp, kiến kê nốt ô cuối vào màn hình
  NEN.dienthoai = M.tim; SCENE.dienthoai = t => {
    const H = ["M-7 -8L8 0L-7 8z", "M-9 6L-2 -6L3 2L6 -2L10 6z", "M-8 0H8M0 -8V8", "M-9 -6H9V5H-1L-6 10V5H-9z"], m = [M.cam, M.timd, M.xanh, M.vang, M.la, M.kem], x = 296, y = 272, k = .35, q = sin(t * 1.2), T = [200 + q * 5, 203 - q * 3];
    const app = (X, Y, i, s = 1) => g(`translate(${R(X)} ${R(Y)}) rotate(${R(sin(t * 7 + i * 2.3) * 2.6)}) scale(${s})`, o(-19, -19, 38, 38, 11, m[i % 6]) + net(H[i % 4], i % 6 > 2 && i % 6 !== 4 ? M.xanh : M.kem, 4.5));
    return dat("#C4B7F0", 262) + elip(126, 266, 96, 10, "#AE9DE6") + g("translate(-14 0) rotate(-3 140 262)", o(62, 32, 160, 234, 28, M.xanh) + o(72, 42, 140, 214, 19, M.nao) + o(118, 48, 48, 11, 5.5, M.xanh) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => app(97 + i % 3 * 45, 136 + Math.floor(i / 3) * 45, i)).join("") + o(168, 207, 38, 38, 11, "#9FC41C") + o(78, 70, 128, 38, 13, M.kem) + tron(98, 89, 10, M.vang) + net("M120 83H186M120 96H160", "#8FA398", 6)) +
      voi(T[0] + 25, T[1] + 14, x, y, { k, pha: .1 + q * .015, lat: 1, xoay: 5, mat: M.nao }) + g(`translate(${R(T[0])} ${R(T[1])}) rotate(${R(9 + q * 5)}) scale(1.3)`, o(-19, -19, 38, 38, 11, M.cam) + hinh("M0 13C-22 -2 -12 -15 0 -6C12 -15 22 -2 0 13z", M.kem));
  };
  // Trình duyệt: trong cửa sổ là cả một phong cảnh, kiến tha lá bước ra ngoài khung
  NEN.trinhduyet = M.kem; SCENE.trinhduyet = t => {
    const i = nhan(), may = g(`translate(${R(-10 + (t * .03 + .27) % 1 * 370)} 104)`, hinh("M-30 12a13 13 0 0 1 0-26a20 20 0 0 1 38-3a18 18 0 1 1 14 29z", M.kem));
    return dat("#D5E0C2", 262) + elip(174, 264, 150, 9, "#BFCDA9") + o(34, 34, 276, 224, 20, M.xanh) + tron(56, 53, 6, M.cam) + tron(75, 53, 6, M.vang) + tron(94, 53, 6, M.nao) + o(114, 43, 180, 20, 10, "#2F5A48") + tron(127, 52, 4, "none", `stroke="${M.kem}" stroke-width="2.5"`) + net("M130 55L133 58", M.kem, 2.5) + o(142, 50, 62 + sin(t * .9) * 16, 6, 3, "#8FA398") +
      `<clipPath id="${i}"><rect x="44" y="72" width="256" height="176" rx="10"/></clipPath><g clip-path="url(#${i})">${o(44, 72, 256, 176, 0, M.timd)}${tron(168, 132 + sin(t * .5) * 5, 32, M.vang)}${may}${elip(90, 262, 130, 84, M.la)}${net("M88 206V160", M.xanh, 8)}${tron(88, 150, 25, M.cam)}${elip(250, 270, 150, 74, M.nao)}</g>` +
      kien(268 + sin(t * .6) * 7, 256, { k: .43, pha: t * .55, xoay: 7, mat: M.kem, hop: g("rotate(-14) translate(-10 -40)", hinh("M-130 40C-120 -80 20 -130 140 -70C120 50 -20 110 -130 40z", M.cam) + net("M-170 62C-90 20 0 -20 90 -46", CD, 13)) }) + o(56, 248, 180, 10, 0, M.xanh);
  };
  }
  // ---- Chín cảnh: dữ liệu, tiền, luật, tốc độ, theo dõi, âm thanh, thư, máy chủ, tranh luận ----
  {
  const TIMS = "#5C45B0", CAMS = "#D9492B", XAT = "#6F8576", bau = (x, y, rx, ry, f) => `<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(rx)}" ry="${R(ry)}" fill="${f}"/>`, hinh = (d, f, them = "") => `<path fill="${f}" d="${d}" ${them}/>`;

  // Dữ liệu: kiến húc một tầng của kho trụ tròn vào chỗ thì tầng trên lại thòi ra phía bên kia
  NEN.dulieu = M.troi; SCENE.dulieu = t => {
    const a = (1 + sin(t * 1.1 - .7)) / 2, X = 136, d = 30 * (1 - a);
    const tang = (x, y, rx, h, m, nap, den) => { const f = u => y + h / 2 + 22 * Math.sqrt(1 - u * u / rx / rx), c = [-54, -37].map((u, i) => tron(x + u, f(u), 5.5, sin(t * 3 + i * 2 + y) > -.3 ? den : M.xanh)).join("") + net(`M${R(x - 6)} ${R(f(-6))}Q${R(x + 28)} ${R(f(20) + 1)} ${R(x + 52)} ${R(f(52))}`, den, 6);
      return [bau(x, y, rx, 22, nap), hinh(`M${R(x - rx)} ${y}V${y + h}A${rx} 22 0 0 0 ${R(x + rx)} ${y + h}V${y}A${rx} 22 0 0 1 ${R(x - rx)} ${y}z`, m) + (den ? c : "")]; };
    const roi = [0, 1, 2].map(i => { const q = (t * .32 + i / 3 + .12) % 1; return g(`translate(${X + [-36, 34, 0][i]} ${R(40 + q * q * 104)}) rotate(${R(q * 160 + i * 40)}) scale(${R(Math.min(1, q * 7) * 10) / 10})`, i ? o(-12, -12, 24, 24, 6, i > 1 ? M.cam : M.la) : tron(0, 0, 12, M.timd)); }).join("");
    const [nap, than] = tang(X, 104, 82, 44, M.kem, M.xanh, M.la);
    return dat("#83C2DE", 252) + tang(X, 236, 92, 24, M.xanh, "#1B4737").join("") + tang(X + d, 192, 82, 44, M.timd, "#B9A9EE", M.nao).join("") + tang(X - 30 * a, 148, 82, 44, M.cam, "#FFB59F", M.kem).join("") + nap + roi + than + kien(X + 82 + d + 53, 264, { k: .34, pha: -d / 28.5, lat: 1, tay: [414, 372], mat: M.troi });
  };

  // Tiền: mũi tên tăng trưởng làm dốc, kiến đẩy đồng xu to lên, hụt hơi lại bị đẩy lùi
  NEN.tien = M.tim; SCENE.tien = t => {
    const s = 92 + sin(t * .9) * 23, D = -23, tg = Math.tan(23 * PI / 180), y = x => R(250 - (x - 40) * tg), r = 62;
    const xu = g(`translate(${R(s + 119)} ${-7 - r}) rotate(${R((s - 92) / r * 180 / PI + 23)})`, tron(0, 0, r, "#E39B22") + tron(0, 0, r - 9, M.vang) + net("M17 -15Q11 -28 -2 -28Q-19 -28 -19 -14Q-19 -3 0 0Q19 3 19 15Q19 29 0 29Q-15 29 -20 16M0 -39V39", M.xanh, 9));
    return dat("#C4B7F0", 262) + [[92, "#B9A9EE"], [154, M.timd], [216, TIMS], [278, M.la]].map(([x, m]) => hinh(`M${x} 262V${y(x)}L${x + 46} ${y(x + 46)}V262z`, m)).join("") + g(`translate(40 250) rotate(${D})`, net("M0 0H330M304 -28L334 0L304 28", M.xanh, 14) + kien(s, -6, { k: .38, pha: s / 32, tay: [420, 350], mat: M.nao }) + xu);
  };

  // Luật: cán cân lệch hẳn, kiến nhảy bình bịch mong kéo đĩa của mình xuống
  NEN.luat = M.vang; SCENE.luat = t => {
    const q = (t + .32) % 1.9, h = q < .7 ? 26 * sin(q / .7 * PI) : 0, p = q < .7 ? q + 1.2 : q - .7, a = (10 - 7 * sin(p * 5.2) * Math.exp(-p * 2.6)) * PI / 180, L = 106, y0 = 56;
    const dia = (b, m) => { const x = 200 + b * L * cos(a), y = y0 + b * L * sin(a); return [x, y + 118, net(`M${R(x - 60)} ${R(y + 118)}L${R(x)} ${R(y)}L${R(x + 60)} ${R(y + 118)}`, M.xanh, 4), hinh(`M${R(x - 65)} ${R(y + 116)}h130a65 32 0 0 1 -130 0z`, m)]; };
    const [tx, ty, td, tp] = dia(-1, M.la), [px, py, pd, pp] = dia(1, M.la);
    const bua = g(`translate(${R(px + 2)} ${R(py - 30)}) rotate(-36)`, net("M0 -20V-104", CAMS, 15) + o(-46, -28, 92, 54, 8, M.cam) + o(-54, -32, 20, 62, 7, CAMS) + o(34, -32, 20, 62, 7, CAMS));
    return dat("#F0B53A", 258) + hinh("M140 266a60 30 0 0 1 120 0z", M.xanh) + net(`M200 ${y0}V250`, M.xanh, 14) + td + pd + net(`M${R(200 - L * cos(a))} ${R(y0 - L * sin(a))}L${R(200 + L * cos(a))} ${R(y0 + L * sin(a))}`, M.xanh, 12) + tron(200, y0, 15, M.timd) + bua + pp + kien(tx - 2, ty - h, { k: .29, pha: .06 + h * .006, mat: M.vang, nhin: .3 }) + tp;
  };

  // Tốc độ: kiến chạy hộc tốc trên vành đồng hồ, húc cây kim sang mức cao nhất
  NEN.tocdo = M.cam; SCENE.tocdo = t => {
    const v = 10 + sin(t * 1.2 + .4) * 15 + sin(t * 21) * .5, r = 132, di = (r, a) => `${R(200 + r * sin(a * PI / 180))} ${R(258 - r * cos(a * PI / 180))}`, cung = (r, a, b) => `M${di(r, a)}A${r} ${r} 0 0 1 ${di(r, b)}`;
    const vanh = [[90, M.nao], [28, M.vang], [-32, M.kem]].map(([b, m]) => `<path d="${cung(119, -90, b)}" fill="none" stroke="${m}" stroke-width="26"/>`).join("");
    const gio = [[150, 0], [172, 2], [194, 4]].map(([r, i]) => net(cung(r, v - 54 - 6 * sin(t * 6 + i), v - 33 + i * 3 + 3 * sin(t * 8 + i)), M.kem, 7)).join("");
    return dat(CAMS, 258) + hinh("M80 258a120 120 0 0 1 240 0z", M.xanh) + vanh + [-72, -48, -24, 0, 24, 48, 72].map(a => net(`M${di(94, a)}L${di(82, a)}`, "#8FA398", 6)).join("") + gio + g(`rotate(${R(v + 18.5)} 200 258)`, hinh("M190 258L196 64a4 4 0 0 1 8 0L210 258z", M.kem)) + hinh("M178 258a22 22 0 0 1 44 0z", M.timd) + o(52, 254, 296, 16, 8, M.xanh) + kien(...di(r, v).split(" ").map(Number), { k: .34, pha: t * 1.9, xoay: v, xa: "#8A3A26", mat: M.vang });
  };

  // Theo dõi: con mắt khổng lồ rọi theo từng bước, kiến che ô rón rén đi qua
  NEN.theodoi = "#34256F"; SCENE.theodoi = t => {
    const i = nhan(), x = 206 + sin(t * .55) * 62, c = t * .23 % 1, nh = c > .92 ? 1 - sin((c - .92) / .08 * PI) * .94 : 1, H = R(84 * nh), ex = 200 + (x - 200) * .5, ey = 104, mat = `M58 98Q200 ${98 - H} 342 98Q200 ${98 + H} 58 98z`;
    const tia = (u, y) => `${R(ex + (x + u - ex) * (y - ey) / (200 - ey))} ${y}`;
    return dat("#241852", 262) + hinh(`M${R(ex)} ${ey}L${tia(-112, 262)}L${tia(-66, 262)}L${tia(-66, 192)}L${tia(66, 192)}L${tia(66, 262)}L${tia(112, 262)}z`, M.timd, `opacity="${R(nh * 6) / 10}"`) + net("M118 56L106 41M200 44V28M282 56L294 41", M.timd, 9) + `<clipPath id="${i}"><path d="${mat}"/></clipPath>` + hinh(mat, M.kem) + `<g clip-path="url(#${i})">${tron(ex, ey - 4, 38, M.cam) + tron(ex + (x - 200) * .08, ey, 19, M.den) + tron(ex - 12, ey - 15, 8, M.kem)}</g>` + net(mat, M.timd, 7) +
      net(`M${R(x - 2)} 222V160`, M.troi, 5) + g(`translate(${R(x - 2)} 200) rotate(${R((ex - x) * .1)})`, hinh("M-68 0A68 48 0 0 1 68 0Q51 -12 34 0Q17 -12 0 0Q-17 -12 -34 0Q-51 -12 -68 0z", M.nao) + hinh("M-34 0Q-30 -40 0 -48Q30 -40 34 0Q17 -12 0 0Q-17 -12 -34 0z", "#9CBF1E")) + kien(x, 268, { k: .3, pha: x / 25, than: M.kem, xa: "#8F82C4", mat: "#34256F", nhin: 1 });
  };

  // Âm thanh: cột sóng nhấp nhô theo nhịp, kiến đeo tai nghe nhún nhảy trên đỉnh
  NEN.amthanh = M.nao; SCENE.amthanh = t => {
    const f = t * 2.6 + .7, b = Math.abs(sin(f)), yy = 168 - b * 8, mau = [M.la, M.xanh, M.timd, M.cam, M.cam, M.cam, M.timd, M.xanh, M.la], cao = [84, 142, 62, 0, 0, 0, 74, 168, 108];
    const cot = cao.map((h, i) => { const y = h ? 262 - h - 22 * sin(t * (2.3 + i % 3 * .5) + i * 1.7) : yy; return o(33 + i * 38, y, 30, 262 - y, 10, mau[i]); }).join("");
    const not = [0, 1].map(i => { const q = (t * .22 + i / 2 + .3) % 1; return `<g opacity="${R(Math.min(1, (1 - q) * 3) * 10) / 10}" transform="translate(${R((i ? 342 : 46) + sin(q * 7 + i) * 9)} ${R(128 - q * 80)}) scale(${R(Math.min(1, q * 5) * 10) / 10})">${bau(-5, 10, 11, 8, M.xanh) + net(i ? "M4 9V-20L20 -14" : "M4 9V-20Q6 -10 18 -6", M.xanh, 6)}</g>`; }).join("");
    const tai = g("rotate(9) translate(122 116)", net("M-24 0C-34 -62 -6 -84 26 -72", M.timd, 20) + o(-50, -30, 46, 72, 22, M.timd) + o(-38, -14, 20, 40, 10, M.tim));
    return dat("#B9DE2B", 258) + cot + not + kien(197, yy - b * 14, { k: .38, pha: .02, xoay: sin(f) * 7, hop: tai, xa: XAT });
  };

  // Thư: kiến thò ra khỏi phong bì mở, bong bóng thoại đang gõ dở
  NEN.thu = "#FFD0BF"; SCENE.thu = t => {
    const i = nhan(), n = 4 * sin(t * 1.5) - 2, bong = (x, y, m, c, l) => g(`translate(${x} ${R(y)})`, hinh(l ? "M-30 14L-36 44L0 20z" : "M30 14L36 44L0 20z", m) + o(-46, -30, 92, 56, 22, m) + c), cham = [0, 1, 2].map(j => tron(-22 + j * 22, -2 - Math.max(0, sin(t * 4 - j * .9)) * 7, 6.5, M.kem)).join("");
    return dat("#F5B49D", 258) + hinh("M74 146L190 52a16 16 0 0 1 20 0L326 146V240H74z", M.timd) + hinh("M98 146L190 72a16 16 0 0 1 20 0L302 146L200 216z", "#B9A9EE") + `<clipPath id="${i}"><path d="M74 -99H326V146L200 226L74 146z"/></clipPath><g clip-path="url(#${i})">${kien(176, 240 + n, { k: .5, xoay: -22 + n * .6, pha: .1, mat: M.nao, xa: M.xanh })}${bau(206, 208 + n, 42, 30, M.xanh)}</g>` + hinh("M72 144L184 212a30 30 0 0 0 32 0L328 144V256a12 12 0 0 1 -12 12H84a12 12 0 0 1 -12 -12z", M.kem) + net("M86 260L150 212M314 260L250 212", "#CBD6C2", 6) + net(`M170 ${R(190 + n * .5)}L150 190L146 212M${R(214)} ${R(194 + n * .5)}L242 184L250 206`, M.xanh, 10) + bong(324, 74 + sin(t * 1.2) * 4, M.la, cham, 1) + bong(76, 86 + sin(t * 1.2 + 2) * 4, M.cam, hinh("M0 16C-26 -2 -18 -20 -8 -20Q-2 -20 0 -13Q2 -20 8 -20C18 -20 26 -2 0 16z", M.kem), 0);
  };

  // Máy chủ: kiến cắm phích vào dãy tủ, cắm trúng thì đèn sáng dần từng tầng
  NEN.maychu = M.xanh; SCENE.maychu = t => {
    const u = (1 - cos(t * 1.05)) / 2, d = 13 * u * u, x = 196 + d, tia = Math.max(0, 1 - Math.abs(d - 4) / 3.9);
    let khe = "", tu = ""; const den = [0, 1, 2].map(i => { const X = 30 + i * 54, c = i === 1 ? 32 : 48; tu += o(X, c, 50, 240, 8, i === 1 ? TIMS : M.timd); return [0, 1, 2, 3, 4].map(j => { const sang = u < .32 + i * .09 + j * .05, y = c + 14 + j * 38, m = [M.nao, M.cam, M.troi][(i * 2 + j) % 3]; khe += `M${X + 8} ${y + 2}h34v24h-34z`; return tron(X + 16, y + 14, 5, sang && sin(t * 5 + i * 3 + j * 2) > -.6 ? m : "#2F5A48") + o(X + 26, y + 11, 13, 6, 3, sang ? M.nao : "#2F5A48"); }).join(""); }).join("");
    const set = (1 - Math.min(1, d / 6)) * (1 + sin(t * 4) * .04); return tu + hinh(khe, M.den, `stroke="${M.den}" stroke-width="5" stroke-linejoin="round"`) + den + dat(M.den, 262) + g(`translate(300 102) rotate(8) scale(${R(set * 100) / 100})`, hinh("M12 -56L-34 10H-4L-14 56L34 -12H4z", M.vang, `stroke="${M.vang}" stroke-width="8" stroke-linejoin="round"`)) + o(190, 184, 11, 52, 4, M.kem) + net(`M${R(x + 46)} 210C${R(x + 66)} 226 ${R(x + 42)} 278 ${R(x + 90)} 278H1600`, M.nao, 10) + net("M210 176L220 160M222 184L238 174M210 244L220 258", M.vang, 6, `opacity="${R(tia)}"`) + kien(x + 101, 268, { k: .36, lat: 1, pha: -d / 30, than: M.kem, xa: XAT, mat: M.xanh, tay: [404, 372] }) + net(`M${R(x + 1)} 200H${R(x + 14)}M${R(x + 1)} 220H${R(x + 14)}`, "#B9C7BB", 6) + o(x + 11, 188, 36, 44, 10, M.cam) + o(x + 19, 188, 6, 44, 0, CAMS);
  };

  // Tranh luận: hai phe kéo co, bên nào thắng thế thì bong bóng bên đó phình lên
  NEN.tranhluan = M.troi; SCENE.tranhluan = t => {
    const m = sin(t * .9 - .6) * 15 + sin(t * 2.3) * 3, k = .33, y = 266, mx = 148 * k, my = y - 128 * k, bien = 200 - m * 1.9;
    const bong = (b, mau, d) => { const w = (b < 0 ? bien - 34 : 366 - bien) - 5, h = 84 + (w - 161) * .5, x = b < 0 ? 34 : bien + 5, e = b < 0 ? x + 70 : x + w - 70; return hinh(`M${R(e - 20)} 108h40L${R(e - b * 34)} 158z`, mau) + o(x, 120 - h, w, h, 32, mau) + net(d, M.kem, 13, `transform="translate(${R(x + w / 2)} ${R(120 - h / 2)}) scale(${R(h / 84 * 100) / 100})"`); };
    return dat("#83C2DE", 254) + bau(200, 272, 30, 7, "#B9C7A6") + bong(-1, M.cam, "M-28 2L-9 20L28 -20") + bong(1, M.timd, "M-20 -20L20 20M20 -20L-20 20") + net(`M${R(102 + m + mx)} ${R(my)}Q${R(200 + m)} ${R(my + 5)} ${R(298 + m - mx)} ${R(my)}`, M.xanh, 7) + hinh(`M${R(190 + m)} ${R(my + 2)}h20l2 27l-12 -8l-12 8z`, M.vang) + kien(102 + m, y, { k, pha: m / 28, xoay: -5, than: CAMS, xa: "#FFB59F", mat: M.kem, tay: [412, 360] }) + kien(298 + m, y, { k, pha: -m / 28, xoay: 5, lat: 1, than: TIMS, xa: "#B9A9EE", mat: M.kem, tay: [412, 360] });
  };
  }
  const TOI = new Set(["phim", "vetinh", "traidat", "mohinh", "chip", "theodoi", "maychu"]);
  const ve = (ten, t = 0) => SCENE[ten](t);
  const khung = (ten, cls = "") => `<svg class="tranh ${cls}" data-tranh="${ten}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:${NEN[ten]}">${ve(ten, 0)}</svg>`;
  // Chạy tranh: chay(svg) bắt đầu, dung(svg) dừng êm tại chỗ. Máy giảm chuyển động thì chạy chậm còn một phần ba. Điện thoại chỉ vẽ 30 khung hình mỗi giây cho đỡ tốn pin.
  const dang = new Map(), nhe = matchMedia("(prefers-reduced-motion: reduce)"), tho = matchMedia("(pointer: coarse)"); let id = 0, cu = 0;
  const vong = n => { if (cu && (tho.matches || nhe.matches) && n - cu < 30) { id = requestAnimationFrame(vong); return; } const dt = Math.min(.05, cu ? (n - cu) / 1000 : .016) * (nhe.matches ? .35 : 1); cu = n; for (const [s, o] of dang) { if (!s.isConnected) { dang.delete(s); continue; } o.v += ((o.tat ? 0 : 1) - o.v) * .08; o.t += dt * o.v; s.innerHTML = ve(s.dataset.tranh, o.t); s._t = o.t; if (o.tat && o.v < .03) dang.delete(s); } id = dang.size ? requestAnimationFrame(vong) : 0; if (!id) cu = 0; };
  const chay = s => { const o = dang.get(s); if (o) o.tat = 0; else dang.set(s, { t: s._t ?? 0, v: .2, tat: 0 }); if (!id) id = requestAnimationFrame(vong); }, dung = s => { const o = dang.get(s); if (o) o.tat = 1; };
  // ---- Chia tranh cho các tin trong ngày ----
  // Đoán theo chữ trong tiêu đề gốc, hàng trên được ưu tiên. Không đoán ra thì lấy theo nhóm của tin.
  const TU = [
    ["traidat", /\b(?:(?:has |have )?died|dies|dead at|passe[sd] away|obituary|in memoriam|RIP)\b/i],
    ["cancau", /phish|scam|fraud|impersonat|spoof|fake (?:app|site|shop|invoice|email)|social engineering/i],
    ["khoa", /\b(?:leak(?:s|ed)?|data breach|breach(?:es|ed)?|expos(?:e|es|ed|ing)|passwords?|credentials?|passkeys?|API keys?|secrets?|stolen data|encrypt\w*|secure ?boot|bypass(?:es|ed|ing)?|authenticat\w*|2FA)\b/i],
    ["dongcua", /shut(?:s|ting)? down|shutdown|discontinu|sunset|end of life|deprecat|closing down|is dead\b|goodbye|retir(?:e|es|ing)\b/i],
    ["maykhoa", /\b(?:outage|goes down|went down|offline|suspend(?:s|ed)?|banned?|blocks?|blocked|took down|takedown|locked out)\b/i],
    ["bo", /\b(?:CVE-|vulnerabilit|exploit|zero-?day|malware|ransomware|backdoor|botnet|trojan|patch(?:es|ed)?\b|hack(?:s|ed|ers?|ing)?\b|attack)/i],
    ["theodoi", /\b(?:track(?:s|ing|ers?)|privacy|surveillance|spy(?:ing|ware)?|telemetry|analytics|facial recognition|wiretap)\b/i],
    ["luat", /\b(?:law(?:s|suit)?|sue[sd]?|court|judge|antitrust|regulat\w*|legal|copyright|fine[sd]|EU AI Act|FTC|FCC|license[sd]?|terms of (?:use|service))\b/i],
    ["tien", /\b(?:rais(?:es|ed)|funding|valuation|acqui(?:re|res|red|sition)|IPO|SPACs?|unicorns?|revenue|investors?|pricing|price|billion|\$\d)/i],
    ["vetinh", /\b(?:satellites?|Starlink|SpaceX|NASA|space(?:craft|flight)?|rockets?|orbit\w*|moon|Mars|telescope|Wi-?Fi|5G|radio)\b/i],
    ["robot", /\b(?:robots?|robotics?|humanoids?|drones?|Optimus|self-driving|autonomous vehicles?|robotaxis?)\b/i],
    ["chip", /\b(?:chips?|GPUs?|CPUs?|TPUs?|processors?|semiconductors?|NVIDIA|AMD|Intel|RISC-V|silicon|hardware|monitors?|RAM)\b/i],
    ["khoi", /\b(?:3D|render(?:er|ing)?|game engine|voxel|mesh|CAD|Blender|geometry|TRELLIS)\b/i],
    ["amthanh", /\b(?:audio|speech|voices?|music|podcasts?|sound|text-to-speech|TTS|Spotify)\b/i],
    ["phim", /\b(?:video|films?|movies?|YouTube|streaming|vision|images?|photos?|camera|H\.26\d|FFmpeg)\b/i],
    ["vonglap", /\b(?:agents?|agentic|loops?|automat\w*|workflows?|tool use|MCP)\b/i],
    ["mohinh", /\b(?:models?|LLMs?|GPT[\w.-]*|Claude|Gemini|Llama|Mistral|Qwen\S*|DeepSeek|open[- ]weights?|fine-?tun\w*|neural|transformers?)\b/i],
    ["dulieu", /\b(?:databases?|Postgres(?:QL)?|SQLite|SQL|MySQL|Redis|storage|hash ?(?:map|table)s?|datasets?|backups?)\b/i],
    ["tocdo", /\b(?:faster|fastest|speed(?:s|ing)?|performance|benchmarks?|optimi[sz]\w*|latency|outperform\w*)\b/i],
    ["trinhduyet", /\b(?:browsers?|Chrome|Firefox|Safari|Ladybird|web(?:site|page)?s?|CSS|HTML|search engine|domains?)\b/i],
    ["dienthoai", /\b(?:iPhones?|iPad\w*|Android|iOS|smartphones?|mobile|App Store|Play Store|WhatsApp|Telegram)\b/i],
    ["thu", /\b(?:e-?mails?|Gmail|Outlook|inbox|chat|messag(?:e|es|ing)|Slack|Discord)\b/i],
    ["maychu", /\b(?:servers?|data ?cent(?:er|re)s?|cloud|AWS|Azure|Kubernetes|Docker|CI\/?CD|power grid|energy|nuclear|batter(?:y|ies))\b/i],
    ["goihang", /\b(?:releas(?:e|es|ed)|announc\w+|launch\w*|introduc\w+|now available|v?\d+\.\d+|open[- ]sourc\w+|ships?)\b/i],
    ["ma", /\b(?:Rust|Python|JavaScript|TypeScript|Go|Zig|C\+\+|compilers?|programming|code|coding|kernel|Linux|Git|GitHub|libraries|library|framework|API|SDK|language|debugg\w*)\b/i],
    ["tranhluan", /\b(?:debate|controvers\w+|backlash|criti(?:c|cism|cized)|versus|vs\.?|opinion|why I|considered harmful|partner(?:s|ship)|deal)\b/i],
    ["doc", /\b(?:paper|research\w*|study|studies|guide|introduction|how (?:to|I|we)|explained|lessons|notes on|essay|history)\b/i]
  ];
  const NHOM = { ai: ["mohinh", "vonglap", "doc", "robot", "tranhluan", "chip"], ma: ["ma", "goihang", "doc", "dulieu", "tocdo", "vonglap"], app: ["dienthoai", "trinhduyet", "goihang", "thu", "khoi", "amthanh"], bm: ["bo", "khoa", "theodoi", "cancau", "maykhoa"], cn: ["chip", "robot", "vetinh", "maychu", "tranhluan", "tien"] };
  const so1 = s => [...String(s)].reduce((n, c) => (n * 33 + c.charCodeAt(0)) >>> 0, 7);
  // Trong một ngày không lặp tranh nếu còn tranh hợp khác. Xếp theo giờ đăng chứ không theo hạng: thứ hạng đổi thì tin cũ vẫn giữ tranh cũ.
  function chia(l) {
    const dung = new Set(), ra = new Map();
    for (const x of [...l].sort((a, b) => a.h - b.h || (a.i < b.i ? -1 : 1))) {
      const nhom = NHOM[x.l] ?? NHOM.cn, q = so1(x.i) % nhom.length, ung = [x.tr, ...TU.filter(z => z[1].test(x.g ?? "")).map(z => z[0]), ...nhom.slice(q), ...nhom.slice(0, q)].filter(n => Object.hasOwn(SCENE, n ?? ""));
      const c = ung[0] === "traidat" ? "traidat" : ung.find(n => !dung.has(n)) ?? ung[0]; dung.add(c); ra.set(x.i, c);
    }
    return ra;
  }
  window.Tranh = { ve, khung, chay, dung, chia, nen: ten => NEN[ten], toi: ten => TOI.has(ten), TEN: Object.keys(SCENE) };
})();
