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

  // Mã SHA-256 của từng file, bản mới nhất trên GitHub. Chậm quá 4 giây thì dùng bản kèm theo web.
  let codes;
  const sums = () => codes ??= (async () => {
    const one = u => fetch(u, { cache: "no-cache" }).then(r => r.ok ? r.json() : null).then(d => d?.ma ?? null).catch(() => null);
    const own = one("/ma.json"), m = (await Promise.race([one(conf.raw.replace("data.json", "ma.json")), new Promise(ok => setTimeout(ok, 4000))])) ?? await own;
    return Object.entries(m?.[page.page] ?? {}).filter(([k, v]) => NAME[k] && /^[0-9a-f]{64}$/.test(v?.[1] ?? ""));
  })();
  const vt = h => "https://www.virustotal.com/gui/file/" + h;
  // Link tra virus phải đúng file đang mời tải. File mới hơn trang này thì hỏi lại mã, chưa có mã thì ẩn.
  async function trace(top) {
    const box = $("tra"); if (!box) return;
    const h = "h" in top ? top.h : (await sums()).find(([k, v]) => k === top.k && top.url.endsWith("/" + encodeURIComponent(v[0])))?.[1];
    box.hidden = !h; if (h) box.querySelector("a").href = vt(h);
  }
  function draw(list) {
    if (!$("get") || !list.length) return;
    const top = list.find(x => x.k === MINE) ?? list[0], rest = list.filter(x => x !== top);
    link($("get"), top.url, "Tải cho " + top.name, top.size); trace(top);
    if ($("also")) $("also").replaceChildren("Bản khác: ", ...rest.flatMap((x, i) => { const a = document.createElement("a"); a.rel = "noopener"; link(a, x.url, x.name); return i ? [", ", a] : [a]; }));
  }
  const now = document.querySelector(".menu [aria-current]"); if (now) now.parentNode.scrollLeft = now.offsetLeft - 60;
  if (page) draw(page.dl);

  // Cách cài: mở sẵn phần của máy đang dùng, bấm để xem máy khác
  const may = document.querySelector(".may");
  if (may) {
    const pick = k => { for (const b of may.querySelectorAll("[data-may]")) b.setAttribute("aria-pressed", b.dataset.may === k); for (const s of may.querySelectorAll("section")) s.classList.toggle("chon", s.dataset.k === k); };
    may.addEventListener("click", e => { const b = e.target.closest("[data-may]"); if (b) pick(b.dataset.may); });
    pick((may.querySelector(`[data-may="${MINE}"]`) ?? may.querySelector("[data-may]")).dataset.may);
  }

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

  // Biểu đồ sao: rê chuột, chạm hoặc dùng phím mũi tên để xem từng mốc
  const bd = $("bd");
  if (bd && page?.sao) {
    const p = page.sao, t0 = p[0][0], t1 = p.at(-1)[0], dot = bd.querySelector(".bd-xem"), ke = bd.querySelector(".bd-ke"), chu = bd.querySelector(".bd-chu"), end = parseFloat(bd.querySelector(".bd-cuoi").style.top), top = p.at(-1)[1] / (1 - end / 100); let i = p.length - 1;
    const show = k => {
      i = Math.max(0, Math.min(p.length - 1, k)); const [t, v] = p[i], x = (t - t0) / (t1 - t0) * 100, d = new Date(t * 864e5), exact = t > 20400, m = new Date(d - (exact ? 0 : 864e5));
      for (const e of [dot, ke, chu]) e.hidden = false; bd.classList.add("dang-xem"); ke.style.left = dot.style.left = x + "%"; dot.style.top = (1 - v / top) * 100 + "%";
      chu.firstChild.textContent = v.toLocaleString("vi-VN") + " sao"; chu.lastChild.textContent = exact ? d.toLocaleDateString("vi-VN", { timeZone: "UTC" }) : `cuối ${m.getUTCMonth() + 1}/${m.getUTCFullYear()}`;
      const w = bd.clientWidth, half = chu.offsetWidth / 2; chu.style.left = Math.max(0, Math.min(w - half * 2, w * x / 100 - half)) + "px";
    };
    const hide = () => { for (const e of [dot, ke, chu]) e.hidden = true; bd.classList.remove("dang-xem"); };
    const move = e => { const r = bd.getBoundingClientRect(), t = t0 + (e.clientX - r.left) / r.width * (t1 - t0); show(p.reduce((b, q, k) => Math.abs(q[0] - t) < Math.abs(p[b][0] - t) ? k : b, 0)); };
    bd.addEventListener("pointermove", move); bd.addEventListener("pointerdown", move); bd.addEventListener("pointerleave", hide); bd.addEventListener("blur", hide);
    bd.addEventListener("keydown", e => { const s = { ArrowLeft: -1, ArrowRight: 1, Home: -1e4, End: 1e4 }[e.key]; if (s) { e.preventDefault(); show(bd.classList.contains("dang-xem") ? i + s : p.length - 1); } else if (e.key === "Escape") hide(); });
  }

  // Kiểm tra file tải về: so mã SHA-256 tính trên máy người xem với mã GitHub ghi cho file gốc
  const kiem = $("kiem");
  if (kiem) {
    const kq = $("kiem-kq"), OSN = NAME, get = sums;
    const el = (tag, text, more = {}) => Object.assign(document.createElement(tag), { textContent: text, ...more });
    kiem.addEventListener("toggle", async () => {
      if (!kiem.open || $("kiem-ma").children.length) return; const l = await get();
      $("kiem-ma").replaceChildren(...(l.length ? l.map(([k, [f, h]]) => { const li = el("li", ""), a = el("a", "Xem trên VirusTotal", { href: vt(h), target: "_blank", rel: "noopener" }), top = el("span", `${OSN[k]}: ${f}. `), b = el("button", "Chép", { type: "button", className: "btn" }); b.dataset.copy = h; b.setAttribute("aria-label", "Chép mã file " + OSN[k]); top.append(a); li.append(top, el("code", h), b); return li; })
        : [el("li", "Dự án đăng các file này trước khi GitHub ghi mã kiểm tra, nên chưa so được.")]));
    });
    $("kiem-file").addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return; const say = (cls, head, text, link) => { const d = el("div", "", { className: "kq " + cls }), t = el("p", text + " "); if (link) t.append(el("a", "Tra file này trên VirusTotal", { href: vt(link), target: "_blank", rel: "noopener" })); d.append(el("b", head), t); kq.replaceChildren(d); };
      if (f.size > 15e8) return say("", "File quá lớn", "Trình duyệt chỉ kiểm tra được file dưới 1,5 GB.");
      say("", "Đang tính mã…", f.name); let hex;
      try { hex = [...new Uint8Array(await crypto.subtle.digest("SHA-256", await f.arrayBuffer()))].map(b => b.toString(16).padStart(2, "0")).join(""); } catch { return say("", "Không đọc được file", "Thử chọn lại file, hoặc đóng app đang mở file đó."); }
      const l = await get(), hit = l.find(([, v]) => v[1] === hex); e.target.value = "";
      if (hit) say("dung", "Khớp: đúng file gốc", `${f.name} giống hệt file ${OSN[hit[0]]} mà dự án đăng trên GitHub.`, hex);
      else if (!l.length) say("", "Chưa so được", "GitHub chưa có mã cho bản này.", hex);
      else say("sai-file", "Không khớp với bản mới nhất", `${f.name} khác các file ở danh sách dưới. Có thể bạn tải bản cũ hơn hoặc loại file khác. Nếu tải từ trang lạ thì đừng mở, hãy tải lại bằng nút ở đầu trang.`, hex);
    });
  }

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
    draw(["dl", "mac", "linux"].filter(k => OK.test(a[k]?.url ?? "")).map(k => ({ k, name: NAME[k] + (a[k].chip ? ` (${a[k].chip})` : ""), url: a[k].url, size: a[k].size, ...(page.dl.find(x => x.url === a[k].url && x.h) ? { h: page.dl.find(x => x.url === a[k].url).h } : {}) })));
  } catch { /* giữ số liệu có sẵn trong trang */ }
})();
