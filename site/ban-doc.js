// Bàn đọc của trang Tin tức. tin-tuc.js lo nghe tin và giữ dữ liệu, file này lo phần nhìn: bàn đọc, dòng thời gian "Vừa ra" kèm đồng hồ, và các tháp sao GitHub.
// Máy tính: bên trái là tên các tin, rê hay bấm phím tới tin nào thì tờ tin bên phải đổi theo. Màn hình hẹp: chồng thẻ vuốt ngang. Tranh của từng tin lấy từ tranh.js.
window.BanDoc = T => {
  const { esc, full, khi, gio, ngay, noi, them: cungCo, ke, EN, $ } = T, NHOM = { ai: "AI", ma: "Lập trình", app: "App", bm: "Bảo mật", cn: "Công nghệ" };
  const nhe = matchMedia("(prefers-reduced-motion: reduce)"), rong = matchMedia("(min-width: 900px)"), PHAN = [["n", "Bối cảnh"], ["v", "Tác động"], ["b", "Bàn luận"]];
  const EM = "linear(0, .071, .226, .402, .567, .704, .81, .888, .941, .974, .995, 1.005, 1.01, 1.011, 1.008, 1.005, 1.002, 1)", EO = "cubic-bezier(.2, .8, .2, 1)";
  const cho = $("tin-chon"), khung = $("tin-ds"), ngoai = 'target="_blank" rel="noopener noreferrer"', luc = (x, kieu = "khi") => `<time datetime="${new Date(x.h).toISOString()}" data-${kieu}="${x.h}"${x.y ? ' data-y="1"' : ""} title="${esc(T.ro(x))}">`;

  // ---- Các mảnh của một tin. v: { x tin, r hạng, k phần kể lại theo thứ tiếng của trang, ten tiêu đề, tr tên tranh } ----
  const mau = v => `--nen:${Tranh.nen(v.tr)};--chu:${Tranh.toi(v.tr) ? "#F1F6E8" : "#0F2B21"}`, chuAnh = v => (v.anh ? ' lang="en"' : "");
  // Cắt khung tranh sát hình chính, phần nền thừa tự tràn ra ngoài
  const hinh = v => `<div class="hinh">${Tranh.khung(v.tr).replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, 'viewBox="12 20 376 280" preserveAspectRatio="xMidYMax meet"')}</div>`;
  const diem = v => { const d = Math.round(v.x.d); return d >= 8 && d <= 10 ? `<b class="diem" title="Điểm đáng đọc: ${d} trên 10">${v.nhat ? (v.cu ? `${d}/10, cao nhất ngày đó` : `${d}/10, cao nhất hôm nay`) : `${d}/10`}</b>` : ""; };
  const dau = v => `<p class="nhan-tin"><b>${NHOM[v.x.l] ?? NHOM.cn}</b>${luc(v.x)}${khi(v.x)}</time>${diem(v)}</p><h3 class="${v.ten.length <= 30 ? "c1" : v.ten.length <= 60 ? "c2" : "c3"}"${chuAnh(v)}>${esc(v.ten)}</h3>`;
  const di = v => { const x = v.x, hn = /^\d{1,12}$/.test(x.c ?? "") && "https://news.ycombinator.com/item?id=" + x.c, la = hn && /^https:\/\/news\.ycombinator\.com\//.test(x.u);   // bài gốc chính là trang bàn luận thì chỉ cần một nút
    return `${la ? "" : `<p><a class="btn main" href="${esc(x.u)}" ${ngoai}>Đọc bài gốc</a><span>${noi(x)}</span></p>`}${hn ? `<a class="${la ? "btn main" : "linkbtn"}" href="${hn}" ${ngoai}>Xem bàn luận trên Hacker News</a>` : ""}`; };
  const co = v => PHAN.filter(([k]) => v.k?.[k]), phanMo = (v, mo) => { const c = co(v); return c.some(([k]) => k === mo) ? mo : mo ? c[0]?.[0] ?? "" : ""; };
  function giua(v, mo) {
    const c = co(v), m = phanMo(v, mo), ph = !c.length ? "" : c.length === 1 ? `<div class="phan"><h4>${c[0][1]}</h4><p>${esc(v.k[c[0][0]])}</p></div>` : `<div class="phan"><div class="seg" role="group" aria-label="Đọc thêm về tin này">${c.map(([k, t]) => `<button type="button" data-p="${k}" aria-pressed="${k === m}">${t}</button>`).join("")}</div><div class="o-doc">${m ? `<p>${esc(v.k[m])}</p>` : ""}</div></div>`;
    return (v.k ? `<p class="tom">${esc(v.k.t)}</p>${ph}` : '<p class="thieu">Tin này chưa có phần kể lại, mời bạn đọc thẳng bài gốc.</p>') + (cungCo(v.x) ? `<p class="cung">${cungCo(v.x)}</p>` : "");
  }
  // Thay chữ tại chỗ: chỉ đụng tới mảnh vừa đổi, không làm mất chỗ đang đứng bằng bàn phím hay chỗ đang cuộn
  const thay = (e, s) => { if (!e || e._s === s) return; const l = [...e.querySelectorAll("a, button")], f = l.indexOf(document.activeElement), y = e.scrollTop; e.innerHTML = e._s = s; if (f >= 0) e.querySelectorAll("a, button")[f]?.focus({ preventScroll: true }); e.scrollTop = y; };

  // Tranh chỉ cử động khi bàn đọc đang nằm trong màn hình
  let thay1 = true, tranh = null; const chay = s => { if (tranh && tranh !== s) Tranh.dung(tranh); tranh = s; if (s && thay1) Tranh.chay(s); };
  new IntersectionObserver(l => { thay1 = l.at(-1).isIntersecting; if (tranh) thay1 ? Tranh.chay(tranh) : Tranh.dung(tranh); }, { threshold: .1 }).observe(cho);
  const dungYen = (c, w, h, kieu, x = w / 2, y = h - 3) => { if (!window.KIEN) return; c.width = w * 2; c.height = h * 2; const g = c.getContext("2d"); g.scale(2, 2); KIEN.kien(g, x, y, kieu); };   // chú kiến đứng yên, vẽ bằng kien.js

  let ds = [], n = 0, mo = "n", moHep = "", dungLai = () => {}, cap = () => {}, khiDoc = () => {};
  // Bấm chọn Bối cảnh, Tác động, Bàn luận. Phần đang đọc được giữ nguyên khi sang tin khác
  const doiPhan = (to, v, k, cu) => {
    for (const b of to.querySelectorAll(".phan .seg button")) b.setAttribute("aria-pressed", b.dataset.p === k); const o = to.querySelector(".o-doc"); if (!o) return;
    o.innerHTML = k ? `<p>${esc(v.k[k])}</p>` : ""; const th = t => PHAN.findIndex(p => p[0] === t), h = cu ? Math.sign(th(k) - th(cu)) : 0;
    o.firstChild?.animate({ opacity: [0, 1], translate: [h ? `${h * (nhe.matches ? 8 : 22)}px 0` : "0 -8px", "0 0"] }, { duration: nhe.matches ? 200 : 320, easing: EO });
  };
  const than = (v, kieu, m) => `<div class="giay"><div class="trang-giay">${giua(v, m)}</div><div class="di">${di(v)}</div></div>`;

  // ================= Máy tính: bàn đọc =================
  function ban() {
    const muc = v => `<b class="h"><span class="an">Hạng </span>${v.r}</b><span><span class="t"${chuAnh(v)}>${esc(v.ten)}</span><small>${NHOM[v.x.l] ?? NHOM.cn}</small></span>`;
    cho.innerHTML = `<div class="ban ${ds.length < 2 ? "mot" : ds.length < 6 ? "it" : ds.length > 9 ? "day" : ""}"><div class="muc-luc" role="tablist" aria-orientation="vertical" aria-label="Chọn tin để đọc"><i class="o" aria-hidden="true"></i>${ds.map((v, i) => `<button type="button" role="tab" id="tin-t${i}" data-c="${esc(v.x.i)}" aria-controls="tin-san" aria-selected="false" tabindex="-1" style="${mau(v)}">${muc(v)}</button>`).join("")}</div><div class="mat-ban" id="tin-san" role="tabpanel"></div></div>`;
    const b0 = cho.firstChild, hop = b0.querySelector(".muc-luc"), o = hop.querySelector(".o"), san = b0.querySelector(".mat-ban"), nut = [...hop.querySelectorAll("button")]; let dang = -1; nut.forEach((b, i) => { b._s = muc(ds[i]); });
    const to = v => `<article class="to ${v.k ? "" : "trong"}" data-c="${esc(v.x.i)}" style="${mau(v)}"><header>${dau(v)}</header>${hinh(v)}${v.k ? than(v, "", mo) : `<div class="loi">${giua(v)}<div class="di">${di(v)}</div></div>`}</article>`;
    const ghi = (e, v) => { e.querySelector("header")._s = dau(v); const t = e.querySelector(".trang-giay"); if (t) t._s = giua(v, mo); e.querySelector(".di")._s = di(v); };
    const dat = () => { const b = nut[dang]; if (!b) return; o.style.setProperty("--y", b.offsetTop + "px"); o.style.setProperty("--h", b.offsetHeight + "px"); };
    function chon(i, im) {
      if ((i === dang && !im) || !nut[i]) return; const v = ds[i], huong = i > dang ? 1 : -1, cu = san.lastElementChild; n = i; dang = i;
      nut.forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; }); san.setAttribute("aria-labelledby", "tin-t" + i); b0.style.setProperty("--nen", Tranh.nen(v.tr)); b0.style.setProperty("--chu", Tranh.toi(v.tr) ? "#F1F6E8" : "#0F2B21"); dat();
      if (im) san.replaceChildren(); san.insertAdjacentHTML("beforeend", to(v)); const moi = san.lastElementChild; ghi(moi, v); chay(moi.querySelector(".tranh")); while (san.children.length > 3) san.firstChild.remove(); if (im || !cu) return;
      cu.inert = true; cu.setAttribute("aria-hidden", "true"); khiDoc();
      // Tờ mới mở ra từ đúng chỗ cái thẻ kẹp của tin vừa chọn, chữ và giấy vào sau một nhịp
      const nh = nhe.matches, y = nut[i].offsetTop, W = san.clientWidth, H = san.clientHeight, duoi = Math.max(0, H - y - nut[i].offsetHeight), chuyen = (s, k, d, t = 0, e = EO) => (typeof s === "string" ? moi.querySelector(s) : s)?.animate(k, { duration: d, delay: t, easing: e, fill: "backwards" });
      const mo1 = nh ? chuyen(moi, { opacity: [0, 1] }, 130, 0, "linear") : chuyen(moi, { clipPath: [`inset(${y}px ${W}px ${duoi}px 0px round 18px)`, "inset(0px 0px 0px 0px round 0px)"] }, 680, 0, "cubic-bezier(.3, .85, .15, 1)");
      chuyen("header h3", { opacity: [0, 1], translate: [`0 ${huong * (nh ? 8 : 40)}px`, "0 0"] }, nh ? 260 : 520, nh ? 60 : 150); chuyen("header .nhan-tin", { opacity: [0, 1] }, 260, nh ? 60 : 220);
      chuyen(".hinh", nh ? { opacity: [0, 1], scale: [.96, 1] } : { scale: [.84, 1], translate: ["0 70px", "0 0"] }, nh ? 300 : 760, 60, nh ? EO : EM);
      chuyen(".giay, .loi", nh ? { opacity: [0, 1], translate: [`0 ${huong * 12}px`, "0 0"] } : { translate: [`60px ${huong * 160}px`, "0 0"], rotate: [`${huong * 4}deg`, "0deg"] }, nh ? 280 : 720, nh ? 50 : 90, nh ? EO : EM);
      if (!nh) cu.querySelector(".giay, .loi")?.animate({ translate: ["0 0", `0 ${-huong * 90}px`] }, { duration: 420, easing: "ease-in", fill: "forwards" });
      mo1.finished.then(() => { while (moi.previousElementSibling) moi.previousElementSibling.remove(); }, () => {});   // tờ cũ chỉ bỏ đi khi tờ mới đã che kín
    }
    // Rê chuột: đứng lại một chút mới đổi. Đang đi chéo sang tờ tin thì chờ lâu hơn để khỏi đổi nhầm
    let hen = 0, muon = null; const thoi = () => { clearTimeout(hen); muon = null; };
    hop.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const b = e.target.closest("button"); if (!b || nut[dang] === b) return thoi(); const cheo = e.movementX > 2 && e.movementX > Math.abs(e.movementY) * .8; if (b !== muon || cheo) { clearTimeout(hen); muon = b; hen = setTimeout(() => chon(nut.indexOf(b)), cheo ? 240 : 90); } });
    hop.addEventListener("pointerleave", thoi);
    hop.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { thoi(); chon(nut.indexOf(b)); } });
    hop.addEventListener("keydown", e => { const j = { ArrowDown: dang + 1, ArrowUp: dang - 1, Home: 0, End: nut.length - 1 }[e.key]; if (j === undefined) return; e.preventDefault(); thoi(); const k = Math.max(0, Math.min(nut.length - 1, j)); chon(k); nut[k].focus(); });
    san.addEventListener("click", e => { const b = e.target.closest("[data-p]"); if (!b) return; const k = b.dataset.p, v = ds[dang], cu = phanMo(v, mo); if (k === cu) return; mo = k; khiDoc(); doiPhan(b.closest(".to"), v, k, cu); ghi(b.closest(".to"), v); });
    const do1 = () => { o.classList.add("yen"); dat(); requestAnimationFrame(() => o.classList.remove("yen")); }, ro = new ResizeObserver(do1); ro.observe(hop); chon(n, true); do1(); document.fonts?.ready.then(do1); dungLai = () => { ro.disconnect(); thoi(); };
    cap = () => { nut.forEach((b, i) => { const v = ds[i]; thay(b, muc(v)); b.style.cssText = mau(v); }); const v = ds[dang], e = san.lastElementChild; if (e.classList.contains("trong") === !!v.k) return chon(dang, true); thay(e.querySelector("header"), dau(v)); thay(e.querySelector(".trang-giay"), giua(v, mo)); thay(e.querySelector(".di"), di(v)); dat(); };
    return b0;
  }

  // ================= Màn hình hẹp: chồng thẻ vuốt ngang =================
  function chong() {
    const ruot = v => `${v.k ? "" : `<header>${dau(v)}</header>`}${hinh(v).replace("YMax meet", v.k ? "YMid meet" : "YMax slice")}<div class="giay">${v.k ? `<header>${dau(v)}</header>` : ""}<div class="trang-giay">${giua(v, moHep)}</div><div class="di">${di(v)}</div></div>`;
    cho.innerHTML = `<div class="vach">${ds.map((v, i) => `<button type="button" aria-label="Tin ${i + 1} trên ${ds.length}: ${esc(v.ten)}"><i></i></button>`).join("")}</div><ul class="chong">${ds.map(v => `<li class="${v.k ? "" : "trong"}" data-c="${esc(v.x.i)}" style="${mau(v)}">${ruot(v)}</li>`).join("")}</ul>`;
    const vach = [...cho.querySelectorAll(".vach button")], day = cho.querySelector(".chong"), the = [...day.children], ghi = (e, v) => { e.querySelector("header")._s = dau(v); e.querySelector(".trang-giay")._s = giua(v, moHep); e.querySelector(".di")._s = di(v); }; let khungHinh = 0, dang = -1; the.forEach((e, i) => ghi(e, ds[i]));
    const cho1 = i => the[i].offsetLeft + the[i].offsetWidth / 2 - day.clientWidth / 2, toi = (i, ngay) => day.scrollTo({ left: cho1(i), behavior: ngay || nhe.matches ? "instant" : "smooth" });
    const doc = () => { khungHinh = 0; const cuoi = day.scrollWidth - day.clientWidth, moc = the.map((_, i) => Math.max(0, Math.min(cuoi, cho1(i)))), s = day.scrollLeft, j = moc.findLastIndex(m => m <= s + 1), v = Math.max(0, j) + (j >= 0 && moc[j + 1] > moc[j] ? Math.max(0, (s - moc[j]) / (moc[j + 1] - moc[j])) : 0);
      vach.forEach((b, i) => b.style.setProperty("--k", Math.max(0, 1 - Math.abs(i - v)).toFixed(3))); const i = Math.min(the.length - 1, Math.round(v)); if (i === dang) return; if (dang >= 0) khiDoc(); vach[dang]?.removeAttribute("aria-current"); dang = n = i; vach[i].setAttribute("aria-current", "true"); chay(the[i].querySelector(".tranh")); };
    day.addEventListener("scroll", () => { khungHinh ||= requestAnimationFrame(doc); }, { passive: true });
    cho.querySelector(".vach").addEventListener("click", e => { const i = vach.indexOf(e.target.closest("button")); if (i >= 0) toi(i); });
    // Mở một phần thì thẻ nào cũng mở phần đó, vuốt sang tin khác đọc tiếp luôn
    day.addEventListener("click", e => { const i = the.indexOf(e.target.closest("li")); if (i < 0) return; if (i !== dang) toi(i); const b = e.target.closest("[data-p]"); if (!b) return; khiDoc(); const cu = moHep; moHep = b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.p; the.forEach((t, j) => { doiPhan(t, ds[j], phanMo(ds[j], moHep), cu && phanMo(ds[j], cu)); ghi(t, ds[j]); }); });
    if (n) toi(n, true); doc(); dungLai = () => {};
    cap = () => the.forEach((e, i) => { const v = ds[i]; if (e.classList.contains("trong") === !!v.k) { e.classList.toggle("trong", !v.k); e.style.cssText = mau(v); e.innerHTML = ruot(v); ghi(e, v); if (i === dang) chay(e.querySelector(".tranh")); return; } thay(e.querySelector("header"), dau(v)); thay(e.querySelector(".trang-giay"), giua(v, moHep)); thay(e.querySelector(".di"), di(v)); });
    return cho.lastChild;
  }

  // l: [tin, hạng] theo thứ tự hiện, tat: mọi tin của ngày đó để chia tranh. Trả về danh sách đã dựng
  function dung(l, tat, cu) {
    const tr = Tranh.chia(tat), cao = Math.max(...tat.map(x => x.d ?? 0)), nhieu = tat.filter(x => x.d === cao).length;
    return l.map(([x, r]) => { const k = ke(x), anh = !EN && !x.t; return { x, r, k, anh, ten: EN ? k?.h || x.g : x.t || x.g, tr: tr.get(x.i), nhat: nhieu === 1 && x.d === cao, cu }; });
  }
  const bang = {
    // Vẽ lại cả bàn. Đang xem tin nào thì vẫn đứng ở tin đó
    ve(l, tat, { cu, vao, dau: veDau } = {}) {
      const dangXem = veDau ? "" : ds[n]?.x.i, dung1 = document.activeElement?.closest?.("#tin-chon [data-c]")?.dataset.c; dungLai(); chay(null); ds = dung(l, tat, cu); n = Math.max(0, ds.findIndex(v => v.x.i === dangXem)); cho.className = ""; const k = rong.matches ? ban() : chong();
      if (vao) k.animate({ opacity: [0, 1], translate: [`0 ${nhe.matches ? 6 : 24}px`, "0 0"] }, { duration: nhe.matches ? 220 : 480, easing: EO }); if (dung1) cho.querySelector(`[role="tab"][data-c="${CSS.escape(dung1)}"]`)?.focus({ preventScroll: true });
    },
    // Chữ mới thay tại chỗ, thứ tự giữ nguyên
    cap(co, tat) { if (!ds.length) return; const m = dung(ds.map(v => [co.get(v.x.i) ?? v.x, v.r]), [...new Map([...ds.map(v => v.x), ...tat].map(x => [x.i, x])).values()], ds[0].cu); ds = m.map((v, i) => ({ ...v, tr: ds[i].tr })); cap(); },
    trong(html, nhom, so) {
      dungLai(); chay(null); ds = []; n = 0; dungLai = () => {}; cap = () => {}; cho.className = ""; if (!nhom) { cho.innerHTML = html; return; }
      cho.innerHTML = `<div class="rong"><h3>Chưa có tin ${NHOM[nhom]} nào đáng đọc riêng</h3><p>${so ? `Có ${so} tin ${NHOM[nhom]} vừa ra ở ngay bên dưới.` : "Bạn thử xem nhóm khác nhé."}</p><canvas aria-hidden="true"></canvas></div>`; dungYen(cho.querySelector("canvas"), 330, 190, { k: .62, pha: .12, than: "#0F2B21", xa: "#6B5BB0", mat: "#F1F6E8" }, 150, 188);
    },
    hien: () => ds.map(v => v.x.i), khiDoc: f => { khiDoc = f; }
  };
  rong.addEventListener("change", () => { if (!ds.length) return; dungLai(); chay(null); rong.matches ? ban() : chong(); });

  // ================= Vừa ra: dòng thời gian, kèm đồng hồ quay theo tin đang trỏ =================
  let gocPhut = null, phutCu = 0, lv = new Map(), dauV = "";
  function dongHo(x) {
    const h = khung.querySelector(".dong"); if (!h || !x) return; const d0 = new Date(x.h), p = d0.getHours() * 60 + d0.getMinutes(), q = Math.round(x.h / 6e4);
    if (!x.y) { if (gocPhut === null) gocPhut = { p: p % 60 * 6, h: p / 2 }; else { let d = ((p % 60) * 6 - gocPhut.p) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; if (!nhe.matches && Math.abs(q - phutCu) >= 60) d += q < phutCu ? -360 : 360; gocPhut.p += d; let e = (p / 2 - gocPhut.h) % 360; if (e > 180) e -= 360; if (e < -180) e += 360; gocPhut.h += e; } h.style.setProperty("--p", gocPhut.p + "deg"); h.style.setProperty("--g", gocPhut.h + "deg"); }
    phutCu = q; h.querySelector("em").textContent = x.i === dauV ? "Tin mới nhất ra lúc" : "Tin này ra lúc"; h.querySelector("b").textContent = x.y ? ngay(x, 1) : gio(x); h.querySelector("p span").innerHTML = `${luc(x)}${khi(x)}</time>`;
  }
  const ruotTin = x => { const a = x.n === "kho", ten = a ? `${x.s} ra bản ${x.r}` : !EN && x.t ? x.t : x.g;
    return `<a class="t" ${a ? `href="/app/${x.a}/"` : `href="${esc(x.u)}" ${ngoai}`}><span class="gio-dang">${a ? T.icon({ page: x.a, name: x.s }, "xs") : ""}${luc(x, "gio")}${T.nhan(x)}</time></span><span class="ten"${a || EN || x.t ? "" : ' lang="en"'}>${esc(ten)}</span><small>${noi(x)}${x.p >= 200 ? `<b>${full(x.p)} điểm</b>` : ""}</small></a>`; };
  const dongTin = x => `<li data-i="${esc(x.i)}">${ruotTin(x)}</li>`, MAT = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#0F2B21"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 ${i % 3 ? 17 : 15}V${i % 3 ? 24 : 32}" stroke="${i % 3 ? "#6F8576" : "#F1F6E8"}" stroke-width="${i % 3 ? 4 : 7}" stroke-linecap="round" transform="rotate(${i * 30} 100 100)"/>`).join("")}<g class="kim-g"><path d="M100 110V56" stroke="#F1F6E8" stroke-width="12" stroke-linecap="round"/></g><g class="kim-p"><path d="M100 114V34" stroke="#CDF23A" stroke-width="7" stroke-linecap="round"/></g><circle cx="100" cy="100" r="8" fill="#FF7A59"/></svg>`;
  function gan() {
    const dai = khung.querySelector(".bang-gio"), o = dai.querySelector(".o"), lay = e => e.target.closest?.("li");
    const tro = li => { const la = o.classList.contains("hien"); if (!la) o.classList.add("yen"); o.style.cssText = `--x:${li.offsetLeft}px;--y:${li.offsetTop}px;--w:${li.offsetWidth}px;--h:${li.offsetHeight}px`; if (!la) { o.offsetWidth; o.classList.remove("yen"); } o.classList.add("hien"); dongHo(lv.get(li.dataset.i)); };
    dai.addEventListener("pointerover", e => { if (e.pointerType === "mouse" && lay(e)) tro(lay(e)); }); dai.addEventListener("pointerleave", () => { o.classList.remove("hien"); if (rong.matches) dongHo(lv.get(dauV)); });
    dai.addEventListener("focusin", e => { if (lay(e) && e.target.matches(":focus-visible")) dongHo(lv.get(lay(e).dataset.i)); });
    // Điện thoại: vuốt tới cột nào thì đồng hồ quay về giờ của cột đó
    let c = 0; dai.addEventListener("scroll", () => { c ||= requestAnimationFrame(() => { c = 0; if (rong.matches) return; const g = [...dai.querySelectorAll("li")].find(e => e.offsetLeft + e.offsetWidth * .5 > dai.scrollLeft), x = g && lv.get(g.dataset.i); if (x && Math.round(x.h / 6e4) !== phutCu) dongHo(x); }); }, { passive: true });
  }
  const vua = {
    // l: tin của nhóm đang lọc, so: hiện bao nhiêu, cu: vừa bấm "Xem thêm" thì trước đó đang hiện bao nhiêu
    ve(l, so, cu = 0) {
      lv = new Map(l.map(x => [x.i, x])); dauV = l[0]?.i; khung.className = "khung" + (so > 12 ? " nhieu" : ""); if (!l.length) { khung.innerHTML = '<div class="empty"><p>Chưa có tin nào thuộc nhóm này trong mấy ngày qua.</p></div>'; return; }
      if (cu) khung.querySelector(".tin-gio").insertAdjacentHTML("beforeend", l.slice(cu, so).map(dongTin).join(""));
      else { khung.innerHTML = `<div class="dong" aria-hidden="true"><em></em>${MAT}<p><b></b><span></span></p></div><div class="bang-gio"><ol class="tin-gio">${l.slice(0, so).map(dongTin).join("")}</ol><i class="o" aria-hidden="true"></i></div><button type="button" class="btn them" data-them></button>`; gocPhut = null; gan(); dongHo(l[0]); }
      const b = khung.querySelector(".them"), con = l.length - so; b.hidden = con <= 0; b.textContent = `Xem thêm ${Math.min(T.MOI, con)} tin`; if (!cu) return;
      const moi = [...khung.querySelectorAll(".tin-gio li")].slice(cu); moi.forEach((e, i) => e.animate({ opacity: [0, 1], translate: [`0 ${nhe.matches ? 6 : 26}px`, "0 0"] }, { duration: nhe.matches ? 200 : 420, delay: Math.min(i, 8) * (nhe.matches ? 10 : 35), easing: EO, fill: "backwards" })); moi[0]?.querySelector("a").focus({ preventScroll: true });
      if (!rong.matches) { const g = khung.querySelector(".bang-gio"); g.scrollTo({ left: moi[0].offsetLeft - 16, behavior: nhe.matches ? "instant" : "smooth" }); }
    },
    thay(x) { lv.set(x.i, x); const e = khung.querySelector(`[data-i="${CSS.escape(x.i)}"]`); if (!e) return; const f = e.contains(document.activeElement); e.innerHTML = ruotTin(x); if (f) e.querySelector("a").focus({ preventScroll: true }); }
  };

  // ================= Tháp sao GitHub: chú kiến ôm ngôi sao đứng trên tháp cao nhất, trỏ vào tháp nào thì nhảy sang tháp đó =================
  const ol = $("tin-nong"), cv = ol.querySelector("canvas"); let dungO = 0, truoc = [0, 0]; const thap = () => [...ol.querySelectorAll("li")];
  const noi1 = i => { const l = thap()[i], t = l.querySelector(".thap"), v = +l.style.getPropertyValue("--v"); return [t.offsetLeft + t.offsetWidth / 2 - 48, l.offsetTop + 320 - 250 * v - 66 - (i === dungO && l.matches(":hover") ? 16 : 0)]; };
  const nhay = i => {
    if (!rong.matches || i < 0) return; const [x0, y0] = truoc; dungO = i; const [x, y] = truoc = noi1(i), xa = Math.abs(x - x0); cv.style.translate = `${x}px ${y}px`; if (!xa && y === y0) return; if (xa) cv.style.scale = x < x0 ? "-1 1" : "1 1"; const cao = Math.min(70, 24 + xa * .12);
    cv.animate(nhe.matches || !xa ? { translate: [`${x0}px ${y0}px`, `${x}px ${y}px`] } : { translate: Array.from({ length: 15 }, (_, j) => { const q = j / 14; return `${x0 + (x - x0) * q}px ${y0 + (y - y0) * q - Math.sin(q * Math.PI) * cao}px`; }) }, { duration: xa ? nhe.matches ? 260 : Math.min(640, 380 + xa * .3) : 300, easing: nhe.matches || !xa ? EO : "cubic-bezier(.35, .1, .4, 1)" });
  };
  const dungThap = () => { if (!rong.matches || !thap().length) return; dungO = Math.min(dungO, thap().length - 1); truoc = noi1(dungO); cv.style.translate = `${truoc[0]}px ${truoc[1]}px`; };
  { const s = document.createElement("canvas"); s.width = s.height = 164; const q = s.getContext("2d"); q.translate(82, 86); q.beginPath(); for (let j = 0; j < 10; j++) q.lineTo(Math.sin(j * Math.PI / 5) * (j % 2 ? 36 : 78), -Math.cos(j * Math.PI / 5) * (j % 2 ? 36 : 78)); q.closePath(); q.lineJoin = "round"; q.lineWidth = 14; q.fillStyle = q.strokeStyle = "#FFCF5C"; q.fill(); q.stroke(); dungYen(cv, 96, 70, { k: .17, pha: .12, than: "#F1F6E8", xa: "#8FA398", mat: "#0F2B21", hinh: s }, 45, 67); }
  new ResizeObserver(dungThap).observe(ol); const laThap = e => thap().indexOf(e.target.closest?.("li")); ol.addEventListener("pointerover", e => { if (e.pointerType === "mouse") nhay(laThap(e)); }); ol.addEventListener("pointerleave", () => nhay(dungO)); ol.addEventListener("focusin", e => nhay(laThap(e)));

  return { bang, vua, dungThap };
};
