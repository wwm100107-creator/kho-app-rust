(() => {
  const box = document.getElementById("goc"); if (!box) return;
  const $ = id => document.getElementById(id), body = $("goc-chu"), say = $("goc-bao"), more = $("goc-mo"), pick = $("goc-ng"), repo = box.dataset.repo, short = body.classList.contains("thu");
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return;
  const EN = document.documentElement.lang === "en", hub = "https://github.com/" + repo, first = body.innerHTML, kept = {}; let now = EN ? "goc" : "vi", open = !short;
  const el = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text, ...more }), out = text => el("a", text, { href: hub, target: "_blank", rel: "noopener" });
  const ask = goc => Goi.get("goc&r=" + encodeURIComponent(repo) + (goc ? "&ng=goc" : ""));
  const fit = () => { if (!short) return; const tall = body.scrollHeight > 620; body.classList.toggle("thu", tall && !open); more.hidden = !tall; more.textContent = open ? "Show less" : "Read the rest"; more.setAttribute("aria-expanded", open); };
  const grow = () => { if (short && !open) { open = true; fit(); } };
  const NO = { "giay-phep": "This project doesn’t state a license that allows republishing, so please read it on ", "khong-co": "This project’s introduction couldn’t be read here. Try ", ngoai: "This repo isn’t on Kho App Rust’s list, so it doesn’t open here. See " };
  function stop(why) { body.innerHTML = first; body.classList.remove("thu", "cho"); more.hidden = true; say.replaceChildren(why ?? NO["khong-co"], out("the project’s GitHub page"), "."); document.dispatchEvent(new CustomEvent("goc", { detail: null })); }
  function draw(d, extra) {
    body.classList.remove("cho"); body.innerHTML = d.html; body.lang = d.vi ? "vi" : "";
    if (d.cut) { const p = el("p", "The original is longer. ", { className: "note" }); p.append(out("Continue on GitHub")); body.append(p); }
    const src = [d.may ? "Machine translated from " : "Taken from ", out("the project’s own page"), `, license: ${d.lic}.`, d.may ? " Some of the translation may be off." : ""];
    say.replaceChildren(...(extra ? [extra] : src)); fit(); document.dispatchEvent(new CustomEvent("goc", { detail: d }));
  }
  async function start() {
    const d = await ask(EN); if (!d) return stop("The introduction couldn’t be loaded right now. In the meantime, see "); if (d.khong) return stop(NO[d.khong]);
    kept[now] = d; if (!EN && (d.may || d.can)) pick.hidden = false;
    if (!d.can || EN) return draw(d);
    draw(d, "Translating into Vietnamese. Here is the original meanwhile.");
    let v = await Goi.send("dich", { r: repo });
    for (let i = 0; v.cho && i < 7; i++) { await new Promise(ok => setTimeout(ok, 15000)); const x = await ask(); if (x && !x.can) v = x; }
    for (let i = 0; v.khong === "ban" && i < 3; i++) { say.textContent = "The translator is busy and will retry shortly. Here is the original meanwhile."; await new Promise(ok => setTimeout(ok, 25000)); v = await Goi.send("dich", { r: repo }); }
    if (v.html) { kept.vi = v; if (now === "vi") draw(v); return; }
    if (now === "vi" || !d.may) say.replaceChildren(v.khong === "het" ? "Today’s translations are used up. Below is the original from " : "Translation isn’t available right now. Below is the original from ", out("the project"), `, license: ${d.lic}.`);
    if (!d.may) pick.hidden = true;
  }
  pick?.addEventListener("click", async e => {
    const b = e.target.closest("[data-ng]"); if (!b || b.dataset.ng === now) return; now = b.dataset.ng; for (const x of pick.children) x.setAttribute("aria-pressed", x === b);
    const d = kept[now] ??= await ask(now === "goc"); if (d?.html && b.dataset.ng === now) draw(d); else if (!d) say.textContent = "This version couldn’t be loaded. Try again later.";
  });
  more.addEventListener("click", () => { open = !open; fit(); if (!open) box.scrollIntoView({ block: "start" }); });
  body.addEventListener("click", e => { if (e.target.closest('a[href^="#"]')) grow(); }); body.addEventListener("focusin", e => { if (e.target.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom - 60) grow(); });
  body.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.remove(); }, true); body.addEventListener("load", fit, true);
  if (!short) return start();
  const eye = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { eye.disconnect(); start(); } }, { rootMargin: "900px 0px" }); eye.observe(box);
})();
