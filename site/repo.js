// Trang chi tiết của một repo ngoài kho: /repo/chủ/tên/. Số liệu hỏi thẳng GitHub, phần giới thiệu do goc.js lo.
(() => {
  const $ = id => document.getElementById(id), repo = location.pathname.match(/\/repo\/([\w.-]+\/[\w.-]+)\/?$/)?.[1] ?? new URLSearchParams(location.search).get("r") ?? "", ok = /^[\w.-]{1,60}\/[\w.-]{1,110}$/.test(repo);
  if (!ok) { $("ten").textContent = "Không rõ repo nào"; $("mo-ta").textContent = "Địa chỉ này thiếu tên repo. Bạn mở lại từ bảng xếp hạng nhé."; $("goc").remove(); for (const k of ["nut", "canh-bao", "hinh"]) $(k).hidden = true; return; }
  const [owner, name] = repo.split("/"), hub = "https://github.com/" + repo; $("goc").dataset.repo = repo;
  $("ten").textContent = name; $("duong").textContent = repo; document.title = name + " | Kiến Tha"; $("hub").href = hub; $("tai").href = hub + "/releases"; // Máy chủ thường đã điền sẵn ảnh, có khi ảnh hỏng từ trước khi mã này chạy.
  const pic = $("hinh"), src = `https://github.com/${owner}.png?size=176`; pic.addEventListener("error", () => pic.hidden = true); if (pic.getAttribute("src") !== src) pic.src = src; else if (pic.complete && !pic.naturalWidth) pic.hidden = true;
  const c = document.querySelector(".ngon"); if (c) c.setAttribute("href", c.getAttribute("href") + repo + "/");
  const full = n => n.toLocaleString("vi-VN"), day = s => s.slice(0, 10).split("-").reverse().join("/");
  let say = $("mo-ta").textContent.trim(); document.addEventListener("goc", e => { if (e.detail?.ta) { say = e.detail.ta; $("mo-ta").textContent = say; } if (e.detail?.so && $("ben-so").hidden) draw({ ta: "", ver: "", out: "", lic: e.detail.lic ?? "", home: "", ...e.detail.so }); if (e.detail?.app) location.replace(`/app/${e.detail.app}/`); });
  $("chia-se").addEventListener("click", async e => { const b = e.currentTarget, url = location.origin + location.pathname; try { if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title: name, url }); await navigator.clipboard.writeText(url); b.textContent = "Đã chép link"; setTimeout(() => b.textContent = "Chia sẻ", 1600); } catch { /* người xem bấm hủy */ } });
  const KEY = "kho-repo:" + repo, old = (() => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } })();
  // GitHub chỉ cho mỗi mạng hỏi 60 lần một giờ. Hết lượt thì dùng số liệu máy chủ gửi kèm.
  function draw(d) {
    if (!say && d.ta) $("mo-ta").textContent = d.ta;
    const rows = [["Ngôn ngữ", d.lang], ["Sao trên GitHub", full(d.stars)], ["Bản mới nhất", d.ver], ["Ra ngày", d.out && day(d.out)], ["Cập nhật gần nhất", day(d.pushed)], ["Bắt đầu từ", day(d.created)], ["Giấy phép", d.lic]].filter(r => r[1]);
    $("so-lieu").replaceChildren(...rows.map(([k, v]) => { const w = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = k; b.textContent = v; w.append(a, b); return w; }));
    $("ben-so").hidden = false; $("ngung").hidden = !d.dead; $("tai").hidden = "ver" in d && !d.ver && d.asked; if (/^https?:\/\//.test(d.home)) { $("nha").href = d.home; $("nha").hidden = false; }
  }
  if (old) return draw(old);
  const get = p => fetch("https://api.github.com/repos/" + repo + p).then(r => r.ok ? r.json() : null).catch(() => null);
  Promise.all([get(""), get("/releases/latest")]).then(([x, r]) => {
    if (!x) return; const d = { ta: (x.description ?? "").slice(0, 300), lang: x.language, stars: x.stargazers_count, pushed: x.pushed_at, created: x.created_at, lic: x.license?.spdx_id === "NOASSERTION" ? "" : x.license?.spdx_id ?? "", home: x.homepage ?? "", dead: x.archived, asked: true, ver: r?.tag_name ?? "", out: r?.published_at ?? "" };
    draw(d); try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch { /* không nhớ được thì lần sau hỏi lại */ }
  });
})();
