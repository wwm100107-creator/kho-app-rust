(async () => {
  const box = document.getElementById("bang"), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KEY = "kho-can", mine = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; } })());
  const d = await Goi.get("ytuong");
  if (!d) { box.innerHTML = '<div class="empty"><p>The idea board isn’t open yet. Please come back later.</p></div>'; return; }
  if (!d.mo) { box.innerHTML = `<div class="empty"><p>Collecting ideas: ${d.co} of ${d.can} approved. The board opens at ${d.can}.</p><p>Have an idea? <a href="/en/">Describe the app you need in the search box</a>, and add it to the wishlist if it doesn’t exist.</p></div>`; return; }
  box.innerHTML = `<ul class="plain ideas">${d.y.map(w => `<li class="idea"><div><h2>${esc(w.can)}</h2>${w.cu ? '<span class="new">Site owner’s pick</span>' : ""}
    <p><b>What existing apps lack:</b> ${esc(w.thieu)}</p>${w.gan ? `<p><b>Similar:</b> ${esc(w.gan)}</p>` : ""}</div>
    <button class="btn" type="button" data-id="${Number(w.id)}" aria-pressed="${mine.has(w.id)}"><span>I need this too</span><b class="n">${Number(w.phieu).toLocaleString("en-US")}</b></button></li>`).join("")}</ul><p class="note" id="bao" role="status"></p>`;
  box.addEventListener("click", async e => {
    const b = e.target.closest("[data-id]"); if (!b || b.disabled) return;
    const id = Number(b.dataset.id), off = mine.has(id), say = document.getElementById("bao"); b.disabled = true; say.textContent = "";
    const r = await Goi.send("phieu", { id, bo: off }); b.disabled = false;
    if (r.loi) { say.textContent = r.loi; return; }
    off ? mine.delete(id) : mine.add(id); try { localStorage.setItem(KEY, JSON.stringify([...mine])); } catch {  }
    b.setAttribute("aria-pressed", !off); b.querySelector(".n").textContent = r.phieu.toLocaleString("en-US");
  });
})();
