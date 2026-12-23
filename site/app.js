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
  const OK = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\//, size = d => `${d.name} · ${Math.max(1, Math.round(d.size / 1e6))} MB`;
  const links = [...document.querySelectorAll("[data-os]")], ua = navigator.userAgent;
  const mine = /Android|iPhone|iPad/.test(ua) ? "" : /Mac OS X/.test(ua) ? "mac" : /Linux|X11/.test(ua) ? "linux" : "dl";
  const top = links.find(l => l.dataset.os === mine) ?? links[0];
  if (top) {
    links.forEach(l => { l.className = l === top ? "main" : "alt"; }); top.parentNode.prepend(top);
    if (top !== links[0]) $("file").textContent = decodeURIComponent(top.href.split("/").pop());
  }
  try {
    const r = await fetch(APP.raw, { cache: "no-cache" }); if (!r.ok) return;
    const d = await r.json(), a = d.apps.find(x => x.repo === APP.repo);
    if (!a || !(d.generated > APP.generated)) return;
    if ($("stars") && a.stars != null) $("stars").textContent = a.stars.toLocaleString("vi-VN");
    if ($("updated") && a.updated) $("updated").textContent = a.updated.split("-").reverse().join("/");
    if ($("version") && a.version) $("version").textContent = a.version;
    for (const l of links) { const f = a[l.dataset.os]; if (f && OK.test(f.url)) { l.href = f.url; if (l === top) $("file").textContent = size(f); } }
  } catch { /* giữ số liệu có sẵn trong trang */ }
})();
