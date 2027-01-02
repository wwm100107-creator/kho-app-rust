(() => {
  const $ = id => document.getElementById(id), esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /*NGUON*/const NGUON = {"openai":["OpenAI","OA",165],"anthropic":["Anthropic","An",25],"deepmind":["Google DeepMind","GD",225],"google-ai":["Google AI","G",240],"nvidia":["NVIDIA","NV",95],"hf":["Hugging Face","HF",48],"github":["GitHub","GH",260],"github-moi":["GitHub Changelog","GH",290],"rust":["Rust","Rs",14],"cloudflare":["Cloudflare","CF",32],"windows":["Windows","Wi",205],"apple":["Apple","Ap",320],"hn":["Hacker News","HN",40],"lobsters":["Lobsters","Lo",5],"ph":["Product Hunt","PH",18],"techcrunch":["TechCrunch","TC",145],"bleeping":["BleepingComputer","BC",215],"simon":["Simon Willison","SW",275]};/*END-NGUON*/
  /*ICONS*/const ICONS = new Set("actix-web agave agent-of-empires agentgateway ai-memory airgorah alacritty alvr amber anarlog anchor anki anydoc apache-iggy apache-maka appflowy aptos ardia argus arke arnis arroyo artcraft asciinema ast-grep asterinas atuin automerge aws-emulator babeldoc baml bandwhich bevy biliup binwalk biome boa bongocat boringtun bottlerocket bottom browseros brush bun burn buzz cadcraft cap cargo cc-switch cc-switch-cli ccusage chess-tui chroma clash-nyanpasu clash-verge-rev clipy cloud-hypervisor cocoindex codeg codewhale codex-cli concat coreutils-for-windows craft-anything craft-launcher cross cua cube czkawka daft dalfox dashbeam databend dbdelve dbt dbx deckcraft deno designcraft deskdive devenv diesel difftastic dioxus disktree dora dotenvx doukutsu-rs dufs dynamo easytier edit effectcraft egui electrs encore espanso eww exact extism eza falkordb fallow farm fast-anything ferium feroxbuster fff fframes figcraft filmcraft firecracker fish flectar-mail floral-notepaper flow fluvio fluxdown flying-carpet forgecode foundry fresh frpc-desktop fyrox garage gifski git-ai git-cliff gitbutler gitoxide gitql gitui glazewm gleam glicol gluesql go-nhanh godot-rust gokey goose gopher64 gpui gpui-kit graphite greptimedb gridcraft grok-build gyroflow handy harper hatchzip helix helixdb herdr hex hickory-dns himalaya horizon hurl hydradb hyperspeedcube hyperswitch iced impeccable influxdb innernet iroh ironclaw jacobi jan jless jujutsu-jj just kaku kanata kanidm kata-containers kingfisher kiri koharu komodo kurocat ladybird lance lancedb lap lapce lastwave ldk lemmy leptos libafl libsignal lightc lightcraft lighthouse lightning-css liteparse llmfit lockbook loco lore loro lsd ludusavi macro magika magisk magnitude makepad mangodisk materialize maturin mdbook meetily meilisearch memvid microsandbox miniserve mirrord mise misterdownloadmanager moli monolith monty mullvad-vpn nannou napi-rs native-shell nautilustrader navi ncspot nectarlink nekodrop nemoclaw neon neovide netcatty niri nono nushell obliteration obscura oink onefetch op-studio open-video-downloader openbitfun opencode opendisplay openhuman openidea openlogi openobserve openresearch opensc2k openshell openvas-scanner openworker ouch ox oxc oxipng pagefind pake panda-css paradedb parcel pdfcraft perry perspective pgdog pgrust photocraft piik pixelperch pixi pkgx plano pnpm polars polkadot-sdk pomotroid postgres-language-server prime-agent prism-download-manager prql psst pumpkin pyrefly pywhat pyxel qdrant qingjian qsv quickwit quiet rapidraw rapier raspirus ratatui rathole rav1e rayhunter reacher readyset redisearch redlib relay rerun resvg reth revm rhai rig rio ripasso risingwave rivet rmk rnote rocket rolldown rscode rspack rtic rtk ruff ruffle rune rust rust-analyzer rust-anything rust-bitcoin rust-libp2p rustboyadvance-ng rustdesk rustdesk-server rustfs rustgis rustic rustlings rustls rustnet rustowl rustpython rustscan rustyfiles ryot sandstorm sapling scanopy sccache screenpipe seaorm seelen-ui sem servo shadowsocks-rust skills-manager skim slint smolvm sniffnet solidcraft sonora soundcraft spacedrive spacetimedb spin spotifast sqlx sshx stalwart starship stoat stream-tube sudo-for-windows sui surrealdb swc tabby tabularis tai tauri tealdeer television tensorzero terminal-browser termusic theseus tikv tock tokio touchhle trailbase tree-sitter trippy turborepo turso typst uad-ng uutils-coreutils uv vaultwarden vector vectorcraft vibe vibe-kanban viddy vnkey voice-changer vtracer warp warpgate wasmer wasmtime watchexec wealthfolio wezterm wgpu winc windhawk windmill windows-cleaner winrust wordcraft workmux worktrunk wstunnel xberg xerj xplr yaak yazi yew youki ytm-rs zapfast zed zellij zensical zerobrew zeroclaw zizmor zola".split(" "));/*END*/
/*TILE*/
const HUES = [25, 70, 150, 195, 250, 310], CMD = { ripgrep: "rg", "ripgrep-all": "rga" };
const mark = n => { const w = n.split(/[\s_-]+/).filter(Boolean), caps = n.match(/[A-Z]/g) ?? []; return CMD[n] ?? (n.length <= 4 ? n : w.length > 1 ? (w[0][0] + w[1][0]).toUpperCase() : caps.length > 1 ? caps[0] + caps[1] : n.slice(0, 2)); };
const icon = (a, cls = "") => {
  if (ICONS.has(a.page)) return `<img class="ic ${cls}" src="/bieu-tuong/${a.page}.webp" width="48" height="48"${cls === "big" ? "" : ' loading="lazy"'} alt="">`;
  const t = mark(a.name), h = [...a.name].reduce((x, c) => (x * 31 + c.charCodeAt(0)) % 9973, 7);
  return `<span class="ic l n${t.length} ${a.kind === "cli" ? "m " : ""}${cls}" style="--h:${HUES[h % 6]}" aria-hidden="true">${esc(t)}</span>`;
};
/*END-TILE*/
  const full = n => n.toLocaleString("en-US"), EN = document.documentElement.lang === "en";

  /*NONG*/
  const nong = (rows, vi, trang) => (rows ?? []).filter(r => /^[\w.-]+\/[\w.-]+$/.test(r.repo) && r.gain > 0).slice(0, 5).map((r, i, l) => {
    const k = r.repo.toLowerCase(), t = vi[k], a = trang[k], s = [...(r.desc ?? "")].length >= 140 ? r.desc.replace(/[\s,;:(–—-]+\S{0,24}$/, "") + "…" : r.desc ?? "";
    return `<li style="--v:${Math.max(.3, r.gain / l[0].gain).toFixed(3)}"><a ${a ? `href="/en/app/${a}/"` : `href="/en/repo/${r.repo}/"`} title="${esc(r.repo)}"><span class="thap"><b title="Stars gained in a day">+${full(r.gain)}</b></span><strong>${esc(r.repo.split("/")[1])}</strong><span class="ta"${t ? "" : ' lang="en"'}>${esc(t || s)}</span></a></li>`;
  }).join("");
  /*END-NONG*/

  const ds = $("tin-ds"), nha = $("tin-nha"), ra = $("tin-chon"); if (!ds && !nha) return;
  const PHUT = 6e4, DAU = 12, MOI = 24;
  const so = t => new Date(t).toLocaleDateString("sv-SE"), ngay = x => x.y ? new Date(x.h).toISOString().slice(0, 10) : so(x.h);
  const gon = s => new Date(s + "T00:00:00Z").toLocaleDateString("en-GB", { ...(EN ? { day: "numeric", month: "short" } : { day: "2-digit", month: "2-digit" }), timeZone: "UTC" }).replace("-", "/");
  const cach = x => Math.round((Date.parse(so(Date.now())) - Date.parse(ngay(x))) / 864e5);
  function khi(x) {
    const m = Math.floor((Date.now() - x.h) / PHUT), h = Math.floor(m / 60), n = cach(x);
    if (!x.y && h < 24) return m < 1 ? "Just now" : m < 60 ? `${m} min ago` : `${h} ${h === 1 ? "hour" : "hours"} ago`;
    return n <= 0 ? "Today" : n === 1 ? "Yesterday" : gon(ngay(x));
  }
  const ro = x => x.y ? new Date(x.h).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" }) : new Date(x.h).toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short", year: "numeric" });
  const gio = x => `<time datetime="${new Date(x.h).toISOString()}" data-khi="${x.h}"${x.y ? ' data-y="1"' : ""} title="${esc(ro(x))}">${khi(x)}</time>`;
  const phut = x => { const d = new Date(x.h); return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); }, hom = x => { const n = cach(x); return n <= 0 ? "Today" : n === 1 ? "Yesterday" : gon(ngay(x)); }, moc = x => x.y ? hom(x) : (cach(x) > 0 ? `<i>${hom(x)}</i> ` : "") + phut(x);
  const on = x => x && x.i && x.h > 0 && (x.n === "kho" ? /^[a-z0-9-]+$/.test(x.a ?? "") && x.s && x.r : NGUON[x.n] && x.g && /^https?:\/\/\S+$/i.test(x.u ?? ""));
  const o = (x, cls) => { if (x.n === "kho") return icon({ page: x.a, name: x.s }, cls); const [, chu, mau] = NGUON[x.n]; return `<span class="ic l n${chu.length} ${cls}" style="--h:${mau}" aria-hidden="true">${chu}</span>`; };
  const viet = x => !EN && x.n !== "kho" && !!x.t;
  const link = x => x.n === "kho" ? `<a class="t" href="/en/app/${x.a}/">${esc(`${x.s} ${x.r} is out`)}</a>` : `<a class="t" href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"${viet(x) ? "" : ' lang="en"'}>${esc(viet(x) ? x.t : x.g)}</a>`;
  const noi = x => x.n === "kho" ? "New release" : esc(x.m || NGUON[x.n][0]);
  function them(x) {
    const p = x.p > 0 ? `${full(x.p)} points` : "", a = x.n === "hn" ? (p ? `${p} on Hacker News` : "") : x.m && x.n !== "kho" ? `Found on ${NGUON[x.n][0]}` : "", l = (x.b ?? []).filter(k => NGUON[k] && k !== x.n).map(k => NGUON[k][0] + (k === "hn" && p ? ` (${p})` : ""));
    return a + (l.length ? (a ? `, also on ${l.join(", ")}` : `Also on ${l.join(", ")}`) : "");
  }
  const ONHA = x => `<li class="tin-o" data-i="${esc(x.i)}">${link(x)}<p>${o(x, "xs")}<b>${noi(x)}</b>${gio(x)}</p></li>`;
  const ke = x => { const k = x.k?.[EN ? "en" : "vi"], c = v => typeof v === "string" ? v.trim() : ""; return c(k?.t) ? { h: EN ? c(k.h) : "", t: c(k.t), n: c(k.n), v: c(k.v), b: c(k.b) } : null; };
  const Ban = ds ? BanDoc({ $, esc, full, icon, EN, MOI, khi, ro, gio: phut, ngay: (x, ca) => (ca ? gon(ngay(x)) : ngay(x)), nhan: moc, noi, them, ke }) : null;
  let tin = null, cho = null, luc = 0, hong = [], loi = "", nhom = "", show = DAU, hoi = 0, hen = 0, dang = false, thu = 0, nhanh = false, dung = Date.now();
  let hay = null, xem = "", doc = false; const kho = new Map();
  const hop = x => !nhom || x.l === nhom, moi = () => { if (!cho) return 0; const co = new Set(tin.map(x => x.i)); return cho.filter(x => !co.has(x.i) && hop(x)).length; };

  const ve = (cu = 0) => { if (!tin) return; ds.className = ""; Ban.vua.ve(tin.filter(hop), show, cu); };
  function veHay(moiHet, vao) {
    const d = xem ? kho.get(xem) : hay; if (!d) return;
    $("tin-hay-h").textContent = xem ? `Worth reading on ${gon(xem)}` : "Worth reading today";
    $("tin-phu").textContent = !d.l.length ? "" : xem ? `${d.l.length} picked from ${full(d.tong)} stories that day.` : `${d.l.length} picked from ${full(d.tong)} stories in the past 24 hours.`;
    const l = d.l.map((x, i) => [x, i + 1]).filter(([x]) => hop(x)), cu = Ban.bang.hien().length;
    if (!l.length) { if (moiHet || !cu) Ban.bang.trong('<div class="empty"><p>Reading and scoring the stories. The picks will be here in a few minutes.</p></div>', d.l.length ? nhom : "", xem ? 0 : (tin ?? []).filter(hop).length); return; }
    if (!moiHet && cu) Ban.bang.cap(new Map(d.l.map(x => [x.i, x])), d.l); else Ban.bang.ve(l, d.l, { cu: !!xem, vao });
  }
  const chonTu = (d, co) => { const l = (Array.isArray(d.chon) ? d.chon : []).map(i => co.get(i)).filter(Boolean).slice(0, 10); return { l, tong: d.tong >= l.length ? d.tong : l.length }; };
  function nhanHay(d, l) {
    const truoc = hay?.l.map(x => x.i).join(), co = new Map(l.map(x => [x.i, x])), n = (Array.isArray(d.ngay) ? d.ngay : []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).slice(0, 31), o = $("tin-ngay"), k = n.join();
    for (const x of hay?.l ?? []) { const y = co.get(x.i); if (y && !y.k && x.k) y.k = x.k; }
    hay = chonTu(d, co); for (const x of hay.l) x.q = 1;
    if (o.dataset.k !== k) { o.dataset.k = k; o.hidden = n.length < 2; o.innerHTML = n.map((x, i) => `<option value="${i ? x : ""}">${i === 0 ? "Today" : Date.parse(n[0]) - Date.parse(x) === 864e5 ? "Yesterday" : gon(x)}</option>`).join(""); if (xem && !n.includes(xem)) o.insertAdjacentHTML("beforeend", `<option value="${xem}">${gon(xem)}</option>`); o.value = xem; }
    if (!xem) veHay(!truoc || (!doc && truoc !== hay.l.map(x => x.i).join()));
  }
  async function xemNgay(n) {
    xem = n; $("tin-vua").hidden = !!n; if (!n || kho.has(n)) return veHay(true, true);
    ra.className = "cho"; ra.setAttribute("aria-busy", "true"); let d = null;
    try { const r = await fetch("/api/kho/?v=tin&ngay=" + n, { signal: AbortSignal.timeout(20000) }); if (r.ok) d = await r.json(); } catch {  }
    if (Array.isArray(d?.tin)) { const c = chonTu(d, new Map(d.tin.filter(on).map(x => [x.i, x]))); if (c.l.length) kho.set(n, c); }
    if (xem !== n) return; ra.removeAttribute("aria-busy"); if (kho.has(n)) return veHay(true, true);
    $("tin-hay-h").textContent = `Worth reading on ${gon(n)}`; $("tin-phu").textContent = ""; Ban.bang.trong('<div class="empty" role="alert"><p>Couldn’t load that day’s stories. Try again later, or choose another day.</p></div>');
  }
  function nut() {
    const n = moi(), t = n ? `${n} new ${n === 1 ? "story" : "stories"}, click to show` : "", k = $("tin-co"), b = k.firstElementChild;
    if (!n) k.textContent = ""; else if (b) { if (b.textContent !== t) b.textContent = t; } else k.innerHTML = `<button type="button">${t}</button>`;
  }
  function bao() {
    if (!ds) return; const s = Math.max(0, Math.round((Date.now() - luc) / 1000)), lau = s < 60 ? `${s} ${s === 1 ? "second" : "seconds"} ago` : s < 3600 ? `${Math.floor(s / 60)} min ago` : `${Math.floor(s / 3600)} h ago`;
    const k = loi ? "mat" : !luc ? "cho" : s > 180 ? "cham" : "", t = loi === "mang" ? (tin ? "You are offline, showing earlier stories" : "You are offline, no stories loaded") : loi ? "The server is busy, will retry" : !luc ? "Connecting…" : s > 180 ? `Last checked ${lau}` : `Live, checked ${lau}`;
    const e = $("tin-song"); if (e.dataset.song !== k) e.dataset.song = k; if (e.lastElementChild.textContent !== t) e.lastElementChild.textContent = t;
    for (const c of document.querySelectorAll("[data-nguon]")) { const x = hong.includes(c.dataset.nguon); if (c.classList.toggle("tin-nghi", x)) c.title = "This source can’t be reached right now"; else c.removeAttribute("title"); }
  }
  function thay(l) {
    const co = new Map(l.map(x => [x.i, x]));
    tin = tin.map(x => {
      const y = co.get(x.i); if (!y) return x; if (!y.t && x.t) y.t = x.t; if (JSON.stringify(x) === JSON.stringify(y)) return x;
      Ban.vua.thay(y); return y;
    });
    cho = l; if (!l.some(x => !tin.some(y => y.i === x.i))) cho = null;
  }
  function veNha(l) {
    const dem = {}, bon = l.filter(x => (dem[x.n] = (dem[x.n] ?? 0) + 1) <= (x.n === "kho" ? 1 : 2)).slice(0, 4);
    nha.innerHTML = bon.length ? bon.map(ONHA).join("") : '<li class="tin-loi">News couldn’t be loaded right now.</li>';
  }
  function nhan(d) {
    const l = d.tin.filter(on); luc = d.luc; hong = Array.isArray(d.hong) ? d.hong : []; for (const x of l) delete x.q;
    if (nha) { tin = l; return veNha(l); }
    $("tin-hay").hidden = false; nhanHay(d, l);
    if (tin?.length) thay(l); else { tin = l; ve(); } nut();
  }
  const lay = async () => {
    try { const r = await fetch("/api/kho/?v=tin", { cache: "no-cache", signal: AbortSignal.timeout(20000) }); if (!r.ok) return "may"; const d = await r.json(); return Array.isArray(d?.tin) && d.luc > 0 ? d : "may"; }
    catch (e) { return navigator.onLine === false || e instanceof TypeError ? "mang" : "may"; }
  };
  const dat = ms => { clearTimeout(hen); if (ms && !document.hidden) hen = setTimeout(chay, ms); };
  async function chay() {
    clearTimeout(hen); if (dang) return; dang = true; const d = await lay(); dang = false; hoi = Date.now();
    let sau = nha ? 0 : hoi - dung > 20 * PHUT ? 5 * PHUT : PHUT;
    if (typeof d === "string") {
      loi = d; if (nha) { if (!tin) veNha([]); } else if (!tin) { $("tin-hay").hidden = true; ds.className = ""; ds.innerHTML = '<div class="empty"><p>News couldn’t be loaded. This page will retry in a few minutes.</p></div>'; }
    } else {
      loi = ""; const cu = hoi - d.luc;
      if (!tin && cu > 20 * PHUT && thu < 3) sau = [2500, 2500, 3000][thu++];
      else { nhan(d); nhanh = cu > 45e3 && !nhanh; if (nhanh) sau = 5000; }
    }
    bao(); dat(sau);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return clearTimeout(hen); dung = Date.now(); const qua = dung - hoi; bao();
    if (qua >= (nha ? 5 * PHUT : PHUT)) chay(); else if (ds) dat(PHUT - qua);
  });
  addEventListener("online", chay); addEventListener("offline", () => { loi = "mang"; bao(); });
  for (const k of ["pointermove", "pointerdown", "keydown", "scroll"]) addEventListener(k, () => { const cu = dung; dung = Date.now(); if (ds && dung - cu > 20 * PHUT) dat(Math.max(1000, PHUT - (dung - hoi))); }, { passive: true });
  setInterval(() => { if (!document.hidden) bao(); }, 1000);
  setInterval(() => { if (!document.hidden) for (const [k, f] of [["khi", khi], ["gio", moc]]) for (const e of document.querySelectorAll(`time[data-${k}]`)) { const s = f({ h: +e.dataset[k], y: +e.dataset.y || 0 }); if (e.innerHTML !== s) e.innerHTML = s; } }, 20000);

  if (ds) {
    $("tin-ngay").addEventListener("change", e => xemNgay(e.target.value));
    Ban.bang.khiDoc(() => { doc = true; }); addEventListener("scroll", () => { if (scrollY > 60) doc = true; }, { passive: true });
    $("tin-loc").addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (!b) return; nhom = b.dataset.l; show = DAU; for (const k of $("tin-loc").children) k.setAttribute("aria-pressed", k === b); veHay(true, true); ve(); if (tin) nut(); });
    $("tin-co").addEventListener("click", () => { if (!cho) return; tin = cho; cho = null; show = DAU; veHay(true); ve(); nut(); const y = ds.getBoundingClientRect().top; if (y < 0) scrollBy(0, y - 16); ds.querySelector("a.t")?.focus({ preventScroll: true }); });
    ds.addEventListener("click", e => { if (!e.target.closest("[data-them]")) return; const n = show; show += MOI; ve(n); });
    new IntersectionObserver(async ([e], io) => {
      if (!e.isIntersecting) return; io.disconnect(); const { raw } = JSON.parse($("cau-hinh").textContent), doc = f => fetch(raw.replace("data.json", f), { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null);
      const [d, a, b] = await Promise.all([doc("ranking.json"), EN ? null : doc("vi.json"), EN ? null : Goi.get("mota")]), vi = {}, trang = {};
      for (const e of $("tin-nong").querySelectorAll("li")) { const k = e.querySelector("a"), t = e.querySelector(".ta"), r = k.title.toLowerCase(), app = k.getAttribute("href").match(/\/app\/([a-z0-9-]+)\//)?.[1]; if (!t.lang && !EN) vi[r] = t.textContent; if (app) trang[r] = app; }
      const h = nong(d?.all?.day, { ...b, ...a, ...vi }, trang); if (h) { for (const e of $("tin-nong").querySelectorAll("li")) e.remove(); $("tin-nong").insertAdjacentHTML("beforeend", h); Ban.dungThap(); }
    }, { rootMargin: "300px" }).observe($("tin-nong"));
  }
  chay();
})();
