// Chọn bản tải theo máy đang dùng, lấy số liệu mới và nút lưu.
(async () => {
  const $ = id => document.getElementById(id), ua = navigator.userAgent, page = window.APP;
  const MINE = /Android|iPhone|iPad/.test(ua) ? "dl" : /Mac OS X/.test(ua) ? "mac" : /Linux|X11/.test(ua) ? "linux" : "dl";
  const NAME = { dl: "Windows", mac: "macOS", linux: "Linux" }, OK = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\//;
  const mb = n => n >= 1e6 ? `${Math.round(n / 1e6)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`;
  const link = (el, url, text, size) => {
    el.href = url; (el.querySelector("span") ?? el).textContent = text;
    const s = el.querySelector("small") ?? (el.nextElementSibling?.classList.contains("size") ? el.nextElementSibling : null); if (s && size) s.textContent = mb(size);
  };

  function draw(list) {
    if (!$("get") || !list.length) return;
    const top = list.find(x => x.k === MINE) ?? list[0], rest = list.filter(x => x !== top);
    link($("get"), top.url, "Tải cho " + top.name, top.size);
    if ($("also")) $("also").replaceChildren("Bản khác: ", ...rest.flatMap((x, i) => { const a = document.createElement("a"); a.rel = "noopener"; link(a, x.url, x.name); return i ? [", ", a] : [a]; }));
  }
  const now = document.querySelector(".menu [aria-current]"); if (now) now.parentNode.scrollLeft = now.offsetLeft - 60;
  if (page) draw(page.dl);

  const KEY = "kho-fav", btn = $("save");
  if (btn) {
    const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
    const show = () => { const on = read().includes(btn.dataset.repo); btn.setAttribute("aria-pressed", on); btn.textContent = on ? "Đã lưu" : "Lưu app"; };
    btn.addEventListener("click", () => {
      const list = read(), i = list.indexOf(btn.dataset.repo);
      i < 0 ? list.push(btn.dataset.repo) : list.splice(i, 1);
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { btn.textContent = "Trình duyệt không cho lưu"; return; }
      show();
    });
    show();
  }

  const gets = [...document.querySelectorAll("[data-get]")];
  if (!page && !gets.length) return;
  try {
    const r = await fetch(window.RAW, { cache: "no-cache" }); if (!r.ok) return;
    const d = await r.json(), by = new Map(d.apps.map(a => [a.repo, a]));
    for (const el of gets) {
      const a = by.get(el.dataset.get), k = a && [MINE, "dl", "mac", "linux"].find(k => OK.test(a[k]?.url ?? ""));
      if (k) link(el, a[k].url, k === MINE ? "Tải về" : "Bản " + NAME[k], a[k].size);
    }
    const a = page && by.get(page.repo);
    if (!a || !(d.generated > page.generated)) return;
    if ($("stars") && a.stars != null) $("stars").textContent = a.stars.toLocaleString("vi-VN");
    if ($("updated") && a.updated) $("updated").textContent = a.updated.split("-").reverse().join("/");
    if ($("version") && a.version) $("version").textContent = a.version;
    draw(["dl", "mac", "linux"].filter(k => OK.test(a[k]?.url ?? "")).map(k => ({ k, name: NAME[k] + (a[k].chip ? ` (${a[k].chip})` : ""), url: a[k].url, size: a[k].size })));
  } catch { /* giữ số liệu có sẵn trong trang */ }
})();
