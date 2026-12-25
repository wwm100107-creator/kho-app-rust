// Chọn bản tải theo máy đang dùng, lấy số liệu mới và nút lưu.
(async () => {
  const $ = id => document.getElementById(id), ua = navigator.userAgent, conf = JSON.parse($("cau-hinh")?.textContent ?? "{}"), page = conf.app;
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

  // Nút chép lệnh cài
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Đã chép"; }
    catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Bấm Ctrl+C"; }
    setTimeout(() => { b.textContent = "Chép"; }, 2000);
  });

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

  // Chia sẻ: điện thoại mở bảng chia sẻ của máy, máy tính thì chép link.
  const share = $("chia-se");
  if (share) share.addEventListener("click", async () => {
    const url = document.querySelector('link[rel="canonical"]').href;
    if (/Android|iPhone|iPad/.test(ua) && navigator.share) return navigator.share({ title: document.querySelector("h1").textContent.trim(), url }).catch(() => { /* người xem đóng bảng chia sẻ */ });
    try { await navigator.clipboard.writeText(url); share.textContent = "Đã chép link"; } catch { share.textContent = "Chép ở thanh địa chỉ"; }
    setTimeout(() => { share.textContent = "Chia sẻ"; }, 2500);
  });

  // Báo sai
  const sai = $("sai");
  if (sai) {
    Goi.state().then(st => { sai.hidden = !st.kho; });
    const form = sai.querySelector("form"), note = $("sai-bao"); let kind = "";
    sai.addEventListener("click", e => { const b = e.target.closest("[data-loai]"); if (!b) return; kind = b.dataset.loai; note.textContent = ""; sai.querySelectorAll("[data-loai]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    form.addEventListener("submit", async e => {
      e.preventDefault(); if (!kind) { note.textContent = "Chọn giúp mình sai ở chỗ nào."; return; }
      const send = form.querySelector('[type="submit"]'); send.disabled = true; note.textContent = "Đang gửi…";
      const r = await Goi.send("baosai", { trang: sai.dataset.trang, loai: kind, ghi: form.ghi.value, web: form.web.value }); send.disabled = false;
      if (r.loi) { note.textContent = r.loi; return; }
      form.hidden = true; note.textContent = "Đã nhận, cảm ơn bạn. Mình sẽ xem và sửa sớm.";
    });
  }

  // Đánh giá bằng nút chọn sẵn, chỉ hiện khi máy chủ đã bật.
  const box = $("dg");
  if (box) Goi.state().then(async st => {
    if (!st.kho) return;
    const name = box.dataset.trang, KEY = "kho-dg", why = $("dg-vi"), say = $("dg-bao"), LABEL = Object.fromEntries([...why.querySelectorAll("[data-vi]")].map(b => [b.dataset.vi, b.textContent.toLowerCase()]));
    const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
    const count = r => { const top = Object.entries(r.vi).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => LABEL[k]).filter(Boolean); $("dg-so").textContent = r.tot + r.khong ? `${r.tot} người thấy dùng tốt, ${r.khong} người thấy không ổn${top.length ? ` (hay gặp: ${top.join(", ")})` : ""}.` : "Chưa ai đánh giá. Bạn là người đầu tiên."; };
    const press = v => box.querySelectorAll("[data-tot]").forEach(b => b.setAttribute("aria-pressed", v != null && b.dataset.tot === String(v)));
    // Máy đã đánh giá thì lấy số mới, khỏi thấy số cũ trong bộ nhớ đệm.
    const r = await Goi.get("danhgia&trang=" + name + (saved()[name] == null ? "" : "&moi=" + Math.floor(Date.now() / 6e4))); if (!r) return; count(r); press(saved()[name]); box.hidden = false;
    const go = async (tot, vi = []) => {
      box.querySelectorAll("button").forEach(b => b.disabled = true); say.textContent = "Đang gửi…";
      const d = await Goi.send("danhgia", { trang: name, tot, vi }); box.querySelectorAll("button").forEach(b => b.disabled = false);
      if (d.loi) { say.textContent = d.loi; return; }
      const all = saved(); all[name] = tot ? 1 : 0; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* chỉ giữ trong lần mở này */ }
      count(d); press(tot ? 1 : 0); why.hidden = true; say.textContent = "Đã ghi nhận, cảm ơn bạn.";
    };
    box.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tot === "1") go(true); else if (b.dataset.tot === "0") { why.hidden = false; press(0); say.textContent = ""; }
      else if (b.dataset.vi) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      else if ("gui" in b.dataset) go(false, [...why.querySelectorAll('[aria-pressed="true"]')].map(x => x.dataset.vi));
    });
  });

  const gets = [...document.querySelectorAll("[data-get]")];
  if (!page && !gets.length) return;
  try {
    const r = await fetch(conf.raw, { cache: "no-cache" }); if (!r.ok) return;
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
