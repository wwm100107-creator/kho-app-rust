// Bảng ý tưởng: chỉ mở khi có đủ ý đã duyệt.
(async () => {
  const box = document.getElementById("bang"), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KEY = "kho-can", mine = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; } })());
  const d = await Goi.get("ytuong");
  if (!d) { box.innerHTML = '<div class="empty"><p>Bảng ý tưởng chưa mở. Bạn quay lại sau nhé.</p></div>'; return; }
  if (!d.mo) { box.innerHTML = `<div class="empty"><p>Đang gom ý tưởng, đã duyệt ${d.co}/${d.can}. Đủ ${d.can} ý thì bảng này mở.</p><p>Muốn góp ý? <a href="/">Mô tả app bạn cần ở ô tìm kiếm</a>, nếu chưa có thì gửi vào wishlist.</p></div>`; return; }
  box.innerHTML = `<ul class="plain ideas">${d.y.map(w => `<li class="idea"><div><h2>${esc(w.can)}</h2>${w.cu ? '<span class="new">Chủ web đề cử</span>' : ""}
    <p><b>App hiện có còn thiếu:</b> ${esc(w.thieu)}</p>${w.gan ? `<p><b>Gần giống:</b> ${esc(w.gan)}</p>` : ""}</div>
    <button class="btn" type="button" data-id="${Number(w.id)}" aria-pressed="${mine.has(w.id)}"><span>Tôi cũng cần</span><b class="n">${Number(w.phieu).toLocaleString("vi-VN")}</b></button></li>`).join("")}</ul><p class="note" id="bao" role="status"></p>`;
  box.addEventListener("click", async e => {
    const b = e.target.closest("[data-id]"); if (!b || b.disabled) return;
    const id = Number(b.dataset.id), off = mine.has(id), say = document.getElementById("bao"); b.disabled = true; say.textContent = "";
    const r = await Goi.send("phieu", { id, bo: off }); b.disabled = false;
    if (r.loi) { say.textContent = r.loi; return; }
    off ? mine.delete(id) : mine.add(id); try { localStorage.setItem(KEY, JSON.stringify([...mine])); } catch { /* chỉ giữ trong lần mở này */ }
    b.setAttribute("aria-pressed", !off); b.querySelector(".n").textContent = r.phieu.toLocaleString("vi-VN");
  });
})();
