// Trang chi tiết của một repo ngoài kho: /repo/?r=chủ/tên. Số liệu hỏi thẳng GitHub, phần giới thiệu do goc.js lo.
(() => {
  const $ = id => document.getElementById(id), repo = new URLSearchParams(location.search).get("r") ?? "", ok = /^[\w.-]{1,60}\/[\w.-]{1,110}$/.test(repo);
  if (!ok) { $("ten").textContent = "Không rõ repo nào"; $("mo-ta").textContent = "Địa chỉ này thiếu tên repo. Bạn mở lại từ bảng xếp hạng nhé."; $("goc").remove(); $("nut").hidden = true; $("canh-bao").hidden = true; return; }
  const name = repo.split("/")[1], hub = "https://github.com/" + repo; $("goc").dataset.repo = repo;
  $("ten").textContent = name; $("duong").textContent = repo; document.title = name + " | Kho App Rust"; $("hub").href = hub; $("tai").href = hub + "/releases";
  const c = document.querySelector('.ngon'); if (c) c.setAttribute("href", c.getAttribute("href") + "?r=" + repo);
  const full = n => n.toLocaleString("vi-VN"), day = s => s.slice(0, 10).split("-").reverse().join("/");
  let say = ""; document.addEventListener("goc", e => { if (e.detail?.ta) { say = e.detail.ta; $("mo-ta").textContent = say; } if (e.detail?.app) location.replace(`/app/${e.detail.app}/`); });
  const KEY = "kho-repo:" + repo, old = (() => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } })();
  const draw = d => {
    if (!say && d.ta) $("mo-ta").textContent = d.ta;
    const rows = [["Ngôn ngữ", d.lang], ["Sao trên GitHub", full(d.stars)], ["Cập nhật gần nhất", day(d.pushed)], ["Bắt đầu từ", day(d.created)], ["Giấy phép", d.lic]].filter(r => r[1]);
    $("so-lieu").replaceChildren(...rows.map(([k, v]) => { const w = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = k; b.textContent = v; w.append(a, b); return w; }));
    $("ben-so").hidden = false; $("ngung").hidden = !d.dead; if (/^https?:\/\//.test(d.home)) { $("nha").href = d.home; $("nha").hidden = false; }
  };
  if (old) return draw(old);
  fetch("https://api.github.com/repos/" + repo).then(r => r.ok ? r.json() : null).then(x => {
    if (!x) return; const d = { ta: (x.description ?? "").slice(0, 300), lang: x.language, stars: x.stargazers_count, pushed: x.pushed_at, created: x.created_at, lic: x.license?.spdx_id === "NOASSERTION" ? "" : x.license?.spdx_id ?? "", home: x.homepage ?? "", dead: x.archived };
    draw(d); try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch { /* không nhớ được thì lần sau hỏi lại */ }
  }).catch(() => {});
})();
