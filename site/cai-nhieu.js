// Cài nhiều app một lượt: chọn app, ghép thành một lệnh winget hoặc brew. Mọi thứ chạy trên máy người xem.
(() => {
  const $ = id => document.getElementById(id), { cai } = JSON.parse($("cau-hinh").textContent), KEY = "kho-cai", dau = document.documentElement.dataset;
  const phone = /Android|iPhone|iPad/.test(navigator.userAgent), OS = { win: "Windows", mac: "macOS", linux: "Linux" };
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const rows = [...document.querySelectorAll(".picks li")].map(li => ({ li, box: li.querySelector("input"), k: li.querySelector("input").value, text: norm(li.querySelector("label").textContent) }));
  const name = Object.fromEntries(rows.map(r => [r.k, r.li.querySelector("b").textContent])), icons = Object.fromEntries(rows.map(r => [r.k, r.li.querySelector(".ic")]));
  let os = dau.he || "win", query = ""; const open = new Set();   // mau.js đã nhận ra máy Mac, Linux
  const has = k => os === "win" ? cai[k]?.w : os === "mac" ? cai[k]?.c || cai[k]?.b : cai[k]?.b;

  const store = v => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch { return v ?? []; } };
  // Link chia sẻ dạng #zed,uv thì mở đúng bộ đó. Link từ trang app dạng #them=zed thì cộng thêm vào bộ đang chọn.
  const wanted = () => { const h = location.hash.slice(1).replace(/%2C/gi, ","), add = h.startsWith("them="), l = (add ? h.slice(5) : h).split(",").filter(k => Object.hasOwn(cai, k)); return !l.length ? store() : add ? [...store(), ...l] : l; };
  const pick = () => new Set(wanted().filter(k => Object.hasOwn(cai, k)));
  let chosen = pick();

  function command() {
    const l = [...chosen].filter(has); if (!l.length) return "";
    if (os === "win") return l.map(k => `winget install -e --id ${cai[k].w} -s winget`).join("; ");
    const cask = os === "mac" ? l.filter(k => cai[k].c) : [], brew = l.filter(k => !cask.includes(k));
    return [cask.length && "brew install --cask " + cask.map(k => cai[k].c).join(" "), brew.length && "brew install " + brew.map(k => cai[k].b).join(" ")].filter(Boolean).join(" && ");
  }
  function paint() {
    delete dau.he; store([...chosen]); history.replaceState(null, "", chosen.size ? "#" + [...chosen].join(",") : location.pathname);
    document.querySelectorAll("#may button").forEach(b => b.setAttribute("aria-pressed", b.dataset.may === os));
    for (const b of document.querySelectorAll("[data-bo]")) { const l = b.dataset.bo.split(" ").filter(has); b.hidden = l.length < 2; b.setAttribute("aria-pressed", l.length > 0 && l.every(k => chosen.has(k))); }
    let any = 0;
    for (const g of document.querySelectorAll(".nhom")) {
      const mine = rows.filter(r => g.contains(r.li)), fit = mine.filter(r => has(r.k) && (!query || query.split(/\s+/).every(w => r.text.includes(w)))), all = query || open.has(g.id), show = new Set(all ? fit : fit.filter((r, i) => i < 9 || chosen.has(r.k)));
      mine.forEach(r => { r.li.hidden = !show.has(r); r.box.checked = chosen.has(r.k); });
      const more = g.querySelector(".more"); more.hidden = show.size === fit.length; more.textContent = `Xem thêm ${fit.length - show.size} app`; g.hidden = !fit.length; any += fit.length;
    }
    $("trong").hidden = any > 0;
    const l = [...chosen].filter(has), lost = [...chosen].filter(k => !has(k));
    $("gio").hidden = !chosen.size; $("gio-so").textContent = l.length ? `Đã chọn ${l.length} app` : "Chưa có app nào cài được";
    $("gio-anh").replaceChildren(...l.slice(0, 9).map(k => { const i = icons[k].cloneNode(true); i.classList.remove("sm"); i.classList.add("xs"); i.title = name[k]; return i; }));
    $("gio-ma").textContent = command(); $("gio-ma").hidden = !l.length || phone; $("gio-lenh").disabled = !l.length;
    $("gio-bao").textContent = lost.length ? `Chưa có lệnh cài cho ${OS[os]}: ${lost.map(k => name[k]).join(", ")}.` : "";
    document.querySelectorAll("[data-huong-dan]").forEach(x => { x.hidden = x.dataset.huongDan !== os; });
    const fav = saved().filter(k => !chosen.has(k)); $("da-luu").hidden = !fav.length; $("da-luu").textContent = `Thêm ${fav.length} app bạn đã lưu`;
  }
  function saved() { try { const f = new Set(JSON.parse(localStorage.getItem("kho-fav")) ?? []); return Object.keys(cai).filter(k => f.has(cai[k].r) && has(k)); } catch { return []; } }

  async function copy(text, say) {
    try { await navigator.clipboard.writeText(text); $("gio-bao").textContent = say; }
    catch { if (text !== $("gio-ma").textContent) { $("gio-bao").textContent = "Chép link trên thanh địa chỉ nhé: " + text; return; } const r = document.createRange(); r.selectNodeContents($("gio-ma")); getSelection().removeAllRanges(); getSelection().addRange(r); $("gio-bao").textContent = "Lệnh đã được bôi đen, bấm Ctrl+C để chép."; }
  }
  const PASTE = { win: "Đã chép. Bấm phím Windows, gõ terminal, mở lên, bấm Ctrl+V rồi Enter.", mac: "Đã chép. Mở Terminal, bấm Cmd+V rồi Enter.", linux: "Đã chép. Mở terminal, dán vào rồi bấm Enter." };
  $("gio-lenh").addEventListener("click", () => copy(command(), PASTE[os]));
  $("gio-link").addEventListener("click", () => { if (phone && navigator.share) return navigator.share({ title: "Bộ app cài một lượt", url: location.href }).catch(() => {}); copy(location.href, "Đã chép link. Mở link này trên máy khác là hiện đúng bộ app vừa chọn."); });
  if (phone) { $("gio-link").textContent = "Gửi sang máy tính"; $("gio-link").classList.add("main"); $("gio-lenh").classList.remove("main"); }
  $("gio-bo").addEventListener("click", () => { chosen.clear(); paint(); document.querySelector("#may button").focus({ preventScroll: true }); });
  $("da-luu").addEventListener("click", () => { saved().forEach(k => chosen.add(k)); paint(); });
  $("may").addEventListener("click", e => { const b = e.target.closest("[data-may]"); if (b) { os = b.dataset.may; paint(); } });
  $("tim").addEventListener("input", e => { query = norm(e.target.value.trim()); paint(); });
  document.addEventListener("change", e => { const b = e.target.closest?.(".picks input"); if (b) { b.checked ? chosen.add(b.value) : chosen.delete(b.value); paint(); } });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-bo]"), m = e.target.closest(".nhom .more");
    if (b) { const l = b.dataset.bo.split(" ").filter(has), on = l.every(k => chosen.has(k)); l.forEach(k => on ? chosen.delete(k) : chosen.add(k)); paint(); }
    if (m) { const g = m.closest(".nhom"), n = [...g.querySelectorAll("li")].filter(x => !x.hidden).length; open.add(g.id); paint(); [...g.querySelectorAll("li")].filter(x => !x.hidden)[n]?.querySelector("input").focus({ preventScroll: true }); }
  });
  addEventListener("hashchange", () => { chosen = pick(); paint(); });
  paint();
})();
