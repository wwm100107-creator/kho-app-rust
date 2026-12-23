// Trang riêng của app: lấy số liệu mới và nút lưu.
(async () => {
  const KEY = "kho-fav", btn = document.getElementById("save"), $ = id => document.getElementById(id);
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const show = () => { const on = read().includes(btn.dataset.repo); btn.setAttribute("aria-pressed", on); btn.textContent = on ? "Đã lưu" : "Lưu app"; };
  btn.addEventListener("click", () => {
    const list = read(), i = list.indexOf(btn.dataset.repo);
    i < 0 ? list.push(btn.dataset.repo) : list.splice(i, 1);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { btn.textContent = "Trình duyệt không cho lưu"; return; }
    show();
  });
  show();
  try {
    const r = await fetch(APP.raw, { cache: "no-cache" }); if (!r.ok) return;
    const d = await r.json(), a = d.apps.find(x => x.repo === APP.repo);
    if (!a || !(d.generated > APP.generated)) return;
    if ($("stars") && a.stars != null) $("stars").textContent = a.stars.toLocaleString("vi-VN");
    if ($("updated") && a.updated) $("updated").textContent = a.updated.split("-").reverse().join("/");
    if ($("version") && a.version) $("version").textContent = a.version;
    if ($("dl") && a.dl && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\//.test(a.dl.url)) {
      $("dl").href = a.dl.url; $("file").textContent = `${a.dl.name} · ${Math.max(1, Math.round(a.dl.size / 1e6))} MB`;
    }
  } catch { /* giữ số liệu có sẵn trong trang */ }
})();
