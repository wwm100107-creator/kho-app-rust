(() => {
  const box = document.getElementById("goc"); if (!box) return;
  const $ = id => document.getElementById(id), body = $("goc-chu"), say = $("goc-bao"), more = $("goc-mo"), pick = $("goc-ng"), repo = box.dataset.repo, short = body.classList.contains("thu");
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return;
  const EN = document.documentElement.lang === "en", hub = "https://github.com/" + repo, first = body.innerHTML, kept = {}; let now = EN ? "goc" : "vi", open = !short;
  const el = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text, ...more }), out = text => el("a", text, { href: hub, target: "_blank", rel: "noopener" }), wait = ms => new Promise(ok => setTimeout(ok, ms));
  const ask = goc => Goi.get("goc&r=" + encodeURIComponent(repo) + (goc ? "&ng=goc" : ""));
  const fit = () => { if (!short) return; const tall = body.scrollHeight > 620; body.classList.toggle("thu", tall && !open); more.hidden = !tall; more.textContent = open ? "Show less" : "Read the rest"; more.setAttribute("aria-expanded", open); };
  const grow = () => { if (short && !open) { open = true; fit(); } };
  const NO = { "giay-phep": "This project doesn’t state a license that allows republishing, so please read its introduction on ", "khong-co": "This project’s introduction couldn’t be read here. Try ", ngoai: "This repo isn’t on Kien Tha’s list, so it doesn’t open here. See " };
  function stop(why) { body.innerHTML = first; body.classList.remove("thu", "cho"); more.hidden = true; for (const m of [side, top]) m.hidden = true; say.replaceChildren(why ?? NO["khong-co"], out("the project’s GitHub page"), "."); document.dispatchEvent(new CustomEvent("goc", { detail: null })); }
  const side = el("nav", "", { className: "side muc", hidden: true }), top = el("details", "", { className: "muc-hep", hidden: true }); side.setAttribute("aria-label", "Contents of the introduction");
  box.closest(".cols")?.querySelector("aside")?.append(side); body.before(top); let spy;
  const go = id => { grow(); const h = document.getElementById(id); if (!h) return; for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; h.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); h.tabIndex = -1; h.focus({ preventScroll: true }); };
  function contents() {
    const hs = [...body.querySelectorAll("h3")].filter(h => !h.closest("table, blockquote, li") && h.querySelectorAll("a").length < 3 && h.textContent.trim() && !h.classList.contains("ten-du-an") && !h.closest(".phu")?.querySelector(":scope > .tai-tro")), show = hs.length >= 3; for (const m of [side, top]) m.hidden = !show; spy?.disconnect(); if (!show) return;
    const list = () => { const o = el("ol", ""); for (const h of hs) { const li = el("li", ""), a = el("a", h.textContent.trim(), { href: "#" + h.id }); li.append(a); o.append(li); } return o; };
    side.replaceChildren(el("h2", "In this introduction"), list()); top.replaceChildren(el("summary", `Contents, ${hs.length} parts`), list());
    const links = new Map([...side.querySelectorAll("a")].map((a, i) => [hs[i], a])), seen = new Set();
    spy = new IntersectionObserver(l => { for (const x of l) x.isIntersecting ? seen.add(x.target) : seen.delete(x.target); const cur = hs.find(h => seen.has(h)) ?? hs.filter(h => h.getBoundingClientRect().top < 120).at(-1); for (const [h, a] of links) a.toggleAttribute("aria-current", h === cur); const a = links.get(cur); if (a && side.scrollHeight > side.clientHeight) side.scrollTop = a.offsetTop - side.clientHeight / 2; }, { rootMargin: "0px 0px -60% 0px" }); hs.forEach(h => spy.observe(h));
  }
  for (const m of [side, top, body]) m.addEventListener("click", e => { const a = e.target.closest('a[href^="#g-"]'); if (!a) return; e.preventDefault(); go(decodeURIComponent(a.getAttribute("href").slice(1))); });
  function copies() {
    for (const pre of body.querySelectorAll("pre")) {
      const wrap = el("div", "", { className: "khung-ma" }), b = el("button", "Copy", { type: "button", className: "chep" }); pre.replaceWith(wrap); wrap.append(pre, b); pre.tabIndex = 0;
      b.addEventListener("click", async () => { const t = pre.textContent, cmd = t.split("\n").filter(l => /^\s*[$❯] /.test(l)); try { await navigator.clipboard.writeText(cmd.length ? cmd.map(l => l.replace(/^\s*[$❯] /, "")).join("\n") : t); b.textContent = "Copied"; } catch { b.textContent = "Copy failed"; } setTimeout(() => b.textContent = "Copy", 1600); });
    }
  }
  let room;
  function zoom(img) {
    if (!room) { room = el("dialog", "", { className: "phong" }); room.append(el("img", "", { alt: "" }), el("button", "Close", { type: "button", className: "btn" })); document.body.append(room); room.addEventListener("click", () => room.close()); }
    const big = room.firstChild; big.src = img.currentSrc || img.src; big.alt = img.alt; room.showModal();
  }
  const canZoom = img => img.naturalWidth > img.clientWidth * 1.2 && img.clientWidth > 120, pic = /\.(?:png|jpe?g|gif|webp|avif|svg)(?:\?.*)?$/i;
  function plate(img) {
    if (!img.crossOrigin || !img.naturalWidth || img.naturalWidth > 2400) return;
    try {
      const c = document.createElement("canvas"), n = 28; c.width = c.height = n; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; let solid = 0, dark = 0, light = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 90) { solid++; const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (l < 75) dark++; else if (l > 205) light++; }
      if (!solid || solid > n * n * .55) return; if (dark > solid * .55) img.classList.add("lot-sang"); else if (light > solid * .75) img.classList.add("lot-toi");
    } catch {  }
  }
  body.addEventListener("load", e => { if (e.target.tagName !== "IMG") return; e.target.classList.add("da-tai"); plate(e.target); const a = e.target.closest("a"); if (canZoom(e.target) && (!a || pic.test(a.href))) { e.target.classList.add("phong-to"); if (!a) { e.target.tabIndex = 0; e.target.setAttribute("role", "button"); } } fit(); }, true);
  body.addEventListener("click", e => { const i = e.target.closest("img.phong-to"); if (!i) return; e.preventDefault(); grow(); zoom(i); });
  body.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("img.phong-to")) { e.preventDefault(); zoom(e.target); } });
  body.addEventListener("error", e => { if (/^(?:IMG|VIDEO)$/.test(e.target.tagName)) { prune(e.target); contents(); } }, true);
  function prune(x) {
    let p = x.parentElement; x.remove();
    while (p && p !== body && !/^T[DH]$/.test(p.tagName) && !p.textContent.trim() && !p.querySelector("img, video")) {
      const up = p.parentElement, h = p.previousElementSibling, n = p.nextElementSibling; p.remove();
      if (/^H\d$/.test(h?.tagName) && (!n || (/^H\d$/.test(n.tagName) && n.tagName <= h.tagName) || n.matches(".phu"))) h.remove(); p = up;
    }
  }
  function draw(d, extra) {
    body.classList.remove("cho"); body.innerHTML = d.html; body.lang = d.vi ? "vi" : "";
    const shown = box.dataset.anh; if (shown) for (const i of body.querySelectorAll("img")) if (decodeURIComponent(i.getAttribute("src")).split("/").pop() === shown) { prune(i); break; }
    if (d.cut) { const p = el("p", "The original is longer. ", { className: "note" }); p.append(out("Continue on GitHub")); body.append(p); }
    copies(); contents();
    const day = d.luc?.replace(/^(\d+)-(\d+)-(\d+)$/, (m) => new Date(m + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })), src = [d.may ? "Machine translated from " : "Taken from ", out("the project’s own page"), `, license: ${d.lic}.`, day ? ` Last compared with the original on ${day}.` : "", d.may ? " Some of the translation may be off." : ""];
    say.replaceChildren(...(extra ? [extra] : src)); fit(); document.dispatchEvent(new CustomEvent("goc", { detail: d }));
  }
  async function start() {
    const d = await ask(EN); if (!d) return stop("The introduction couldn’t be loaded right now. In the meantime, see "); if (d.khong) return stop(NO[d.khong]);
    kept[now] = d; if (!EN && (d.may || d.can)) pick.hidden = false;
    if (!d.can || EN) return draw(d);
    draw(d, d.may ? "Translating the rest…" : "Translating into Vietnamese. Here is the original meanwhile.");
    let v = await Goi.send("dich", { r: repo, tiep: d.may });
    for (let i = 0; i < 9; i++) {
      if (v.html && v.can) { kept.vi = v; if (now === "vi") draw(v, "Translating the rest…"); v = await Goi.send("dich", { r: repo, tiep: true }); }
      else if (v.cho) { await wait(12000); const x = await ask(); if (x && !x.can) v = x; }
      else if (v.khong === "ban" && i < 4) { if (now === "vi") say.textContent = "The translator is busy and will retry shortly."; await wait(25000); v = await Goi.send("dich", { r: repo, tiep: !!kept.vi?.may }); }
      else break;
    }
    if (v.html) { kept.vi = v; if (now === "vi") draw(v); return; }
    if (kept.vi?.may) { if (now === "vi") say.replaceChildren("Only part of this is translated so far. Source: ", out("the project’s own page"), `, license: ${d.lic}.`); return; }
    say.replaceChildren(v.khong === "het" ? "Today’s translations are used up. Below is the original from " : "Translation isn’t available right now. Below is the original from ", out("the project"), `, license: ${d.lic}.`); pick.hidden = true;
  }
  pick?.addEventListener("click", async e => {
    const b = e.target.closest("[data-ng]"); if (!b || b.dataset.ng === now) return; now = b.dataset.ng; for (const x of pick.children) x.setAttribute("aria-pressed", x === b);
    const d = kept[now] ??= await ask(now === "goc"); if (d?.html && b.dataset.ng === now) draw(d); else if (!d) say.textContent = "This version couldn’t be loaded. Try again later.";
  });
  more.addEventListener("click", () => { open = !open; fit(); if (!open) box.scrollIntoView({ block: "start" }); });
  body.addEventListener("focusin", e => { if (e.target.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom - 60) grow(); });
  if (!short) return start();
  const eye = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { eye.disconnect(); start(); } }, { rootMargin: "900px 0px" }); eye.observe(box);
})();
