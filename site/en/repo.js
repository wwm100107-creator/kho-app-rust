(() => {
  const $ = id => document.getElementById(id), repo = location.pathname.match(/\/repo\/([\w.-]+\/[\w.-]+)\/?$/)?.[1] ?? new URLSearchParams(location.search).get("r") ?? "", ok = /^[\w.-]{1,60}\/[\w.-]{1,110}$/.test(repo);
  if (!ok) { $("ten").textContent = "Unknown repo"; $("mo-ta").textContent = "This address has no repo name. Please open it from the rankings."; $("goc").remove(); for (const k of ["nut", "canh-bao", "hinh"]) $(k).hidden = true; return; }
  const [owner, name] = repo.split("/"), hub = "https://github.com/" + repo; $("goc").dataset.repo = repo;
  $("ten").textContent = name; $("duong").textContent = repo; document.title = name + " | Kien Tha"; $("hub").href = hub; $("tai").href = hub + "/releases";
  const pic = $("hinh"), src = `https://github.com/${owner}.png?size=176`; pic.addEventListener("error", () => pic.hidden = true); if (pic.getAttribute("src") !== src) pic.src = src; else if (pic.complete && !pic.naturalWidth) pic.hidden = true;
  const c = document.querySelector(".ngon"); if (c) c.setAttribute("href", c.getAttribute("href") + repo + "/");
  const full = n => n.toLocaleString("en-US"), day = s => s.slice(0, 10).replace(/^(\d+)-(\d+)-(\d+)$/, (m) => new Date(m + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }));
  let say = $("mo-ta").textContent.trim(); document.addEventListener("goc", e => { if (e.detail?.ta) { say = e.detail.ta; $("mo-ta").textContent = say; } if (e.detail?.so && $("ben-so").hidden) draw({ ta: "", ver: "", out: "", lic: e.detail.lic ?? "", home: "", ...e.detail.so }); if (e.detail?.app) location.replace(`/en/app/${e.detail.app}/`); });
  $("chia-se").addEventListener("click", async e => { const b = e.currentTarget, url = location.origin + location.pathname; try { if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title: name, url }); await navigator.clipboard.writeText(url); b.textContent = "Link copied"; setTimeout(() => b.textContent = "Share", 1600); } catch {  } });
  const KEY = "kho-repo:" + repo, old = (() => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } })();
  function draw(d) {
    if (!say && d.ta) $("mo-ta").textContent = d.ta;
    const rows = [["Language", d.lang], ["GitHub stars", full(d.stars)], ["Latest version", d.ver], ["Released", d.out && day(d.out)], ["Last updated", day(d.pushed)], ["Started", day(d.created)], ["License", d.lic]].filter(r => r[1]);
    $("so-lieu").replaceChildren(...rows.map(([k, v]) => { const w = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = k; b.textContent = v; w.append(a, b); return w; }));
    $("ben-so").hidden = false; $("ngung").hidden = !d.dead; $("tai").hidden = "ver" in d && !d.ver && d.asked; if (/^https?:\/\//.test(d.home)) { $("nha").href = d.home; $("nha").hidden = false; }
  }
  if (old) return draw(old);
  const get = p => fetch("https://api.github.com/repos/" + repo + p).then(r => r.ok ? r.json() : null).catch(() => null);
  Promise.all([get(""), get("/releases/latest")]).then(([x, r]) => {
    if (!x) return; const d = { ta: (x.description ?? "").slice(0, 300), lang: x.language, stars: x.stargazers_count, pushed: x.pushed_at, created: x.created_at, lic: x.license?.spdx_id === "NOASSERTION" ? "" : x.license?.spdx_id ?? "", home: x.homepage ?? "", dead: x.archived, asked: true, ver: r?.tag_name ?? "", out: r?.published_at ?? "" };
    draw(d); try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch {  }
  });
})();
