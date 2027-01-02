// Trang "Tin tức" (bàn đọc các tin đáng đọc, phần "Vừa ra" theo giờ) và khung "Tin mới nhất" ngoài trang chủ. Máy chủ (/api/kho/?v=tin) đọc sẵn các nguồn, trình duyệt không gọi thẳng nơi nào khác.
// File này nghe tin và giữ dữ liệu. Phần nhìn của trang tin nằm ở ban-doc.js, tranh minh họa ở tranh.js, kiểu ở tin-tuc.css.
// Các đoạn NGUON, ICONS và TILE do scripts/pages.mjs chèn vào, đừng sửa tay.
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
  const full = n => n.toLocaleString("vi-VN"), EN = document.documentElement.lang === "en";

  /*NONG*/
  // Đoạn này scripts/pages.mjs cũng chạy để dựng sẵn. vi: câu tiếng Việt theo tên repo, trang: app nào đã có trang trong kho.
  const nong = (rows, vi, trang) => (rows ?? []).filter(r => /^[\w.-]+\/[\w.-]+$/.test(r.repo) && r.gain > 0).slice(0, 5).map((r, i, l) => {
    const k = r.repo.toLowerCase(), t = vi[k], a = trang[k], s = [...(r.desc ?? "")].length >= 140 ? r.desc.replace(/[\s,;:(–—-]+\S{0,24}$/, "") + "…" : r.desc ?? "";
    return `<li style="--v:${Math.max(.3, r.gain / l[0].gain).toFixed(3)}"><a ${a ? `href="/app/${a}/"` : `href="/repo/${r.repo}/"`} title="${esc(r.repo)}"><span class="thap"><b title="Số sao tăng trong ngày">+${full(r.gain)}</b></span><strong>${esc(r.repo.split("/")[1])}</strong><span class="ta"${t ? "" : ' lang="en"'}>${esc(t || s)}</span></a></li>`;
  }).join("");
  /*END-NONG*/

  const ds = $("tin-ds"), nha = $("tin-nha"), ra = $("tin-chon"); if (!ds && !nha) return;
  const PHUT = 6e4, DAU = 12, MOI = 24;   // DAU: số tin theo giờ hiện lúc đầu, MOI: mỗi lần bấm xem thêm
  // ---- Giờ ----
  const so = t => new Date(t).toLocaleDateString("sv-SE"), ngay = x => x.y ? new Date(x.h).toISOString().slice(0, 10) : so(x.h);   // tin chỉ biết ngày thì máy chủ ghi 0 giờ UTC
  const gon = s => new Date(s + "T00:00:00Z").toLocaleDateString("vi-VN", { ...(EN ? { day: "numeric", month: "short" } : { day: "2-digit", month: "2-digit" }), timeZone: "UTC" }).replace("-", "/");   // bản tiếng Anh viết tên tháng cho khỏi nhầm với ngày
  const cach = x => Math.round((Date.parse(so(Date.now())) - Date.parse(ngay(x))) / 864e5);   // tin ra cách đây mấy ngày theo lịch
  function khi(x) {
    const m = Math.floor((Date.now() - x.h) / PHUT), h = Math.floor(m / 60), n = cach(x);
    if (!x.y && h < 24) return m < 1 ? "Vừa xong" : m < 60 ? `${m} phút trước` : `${h} giờ trước`;
    return n <= 0 ? "Hôm nay" : n === 1 ? "Hôm qua" : gon(ngay(x));
  }
  const ro = x => x.y ? new Date(x.h).toLocaleDateString("vi-VN", { dateStyle: "long", timeZone: "UTC" }) : new Date(x.h).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
  const gio = x => `<time datetime="${new Date(x.h).toISOString()}" data-khi="${x.h}"${x.y ? ' data-y="1"' : ""} title="${esc(ro(x))}">${khi(x)}</time>`;
  // Giờ trên dòng thời gian: hôm nay thì chỉ ghi giờ phút, ngày khác thì ghi thêm ngày
  const phut = x => { const d = new Date(x.h); return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); }, hom = x => { const n = cach(x); return n <= 0 ? "Hôm nay" : n === 1 ? "Hôm qua" : gon(ngay(x)); }, moc = x => x.y ? hom(x) : (cach(x) > 0 ? `<i>${hom(x)}</i> ` : "") + phut(x);
  // ---- Một tin ----
  // Chỉ nhận tin đủ phần và dẫn tới trang web thật, link kiểu khác (javascript:) thì bỏ cả tin.
  const on = x => x && x.i && x.h > 0 && (x.n === "kho" ? /^[a-z0-9-]+$/.test(x.a ?? "") && x.s && x.r : NGUON[x.n] && x.g && /^https?:\/\/\S+$/i.test(x.u ?? ""));
  const o = (x, cls) => { if (x.n === "kho") return icon({ page: x.a, name: x.s }, cls); const [, chu, mau] = NGUON[x.n]; return `<span class="ic l n${chu.length} ${cls}" style="--h:${mau}" aria-hidden="true">${chu}</span>`; };
  const viet = x => !EN && x.n !== "kho" && !!x.t;
  const link = x => x.n === "kho" ? `<a class="t" href="/app/${x.a}/">${esc(`${x.s} ra bản ${x.r}`)}</a>` : `<a class="t" href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"${viet(x) ? "" : ' lang="en"'}>${esc(viet(x) ? x.t : x.g)}</a>`;
  const noi = x => x.n === "kho" ? "Bản mới trong kho" : esc(x.m || NGUON[x.n][0]);
  // Tin còn có mặt ở đâu nữa, được bao nhiêu điểm
  function them(x) {
    const p = x.p > 0 ? `${full(x.p)} điểm` : "", a = x.n === "hn" ? (p ? `${p} trên Hacker News` : "") : x.m && x.n !== "kho" ? `Lấy từ ${NGUON[x.n][0]}` : "", l = (x.b ?? []).filter(k => NGUON[k] && k !== x.n).map(k => NGUON[k][0] + (k === "hn" && p ? ` (${p})` : ""));
    return a + (l.length ? (a ? `, cũng có trên ${l.join(", ")}` : `Cũng có trên ${l.join(", ")}`) : "");
  }
  const ONHA = x => `<li class="tin-o" data-i="${esc(x.i)}">${link(x)}<p>${o(x, "xs")}<b>${noi(x)}</b>${gio(x)}</p></li>`;

  // Phần kể lại theo thứ tiếng của trang. Chữ do máy chủ gửi, thiếu khối nào thì bỏ khối đó.
  const ke = x => { const k = x.k?.[EN ? "en" : "vi"], c = v => typeof v === "string" ? v.trim() : ""; return c(k?.t) ? { h: EN ? c(k.h) : "", t: c(k.t), n: c(k.n), v: c(k.v), b: c(k.b) } : null; };
  const Ban = ds ? BanDoc({ $, esc, full, icon, EN, MOI, khi, ro, gio: phut, ngay: (x, ca) => (ca ? gon(ngay(x)) : ngay(x)), nhan: moc, noi, them, ke }) : null;

  // ---- Trạng thái ----
  let tin = null, cho = null, luc = 0, hong = [], loi = "", nhom = "", show = DAU, hoi = 0, hen = 0, dang = false, thu = 0, nhanh = false, dung = Date.now();
  let hay = null, xem = "", doc = false; const kho = new Map();   // hay: danh sách đáng đọc hôm nay, xem: ngày cũ đang xem, doc: người xem đã cuộn hoặc chọn tin khác, kho: điểm tin các ngày cũ đã tải
  const hop = x => !nhom || x.l === nhom, moi = () => { if (!cho) return 0; const co = new Set(tin.map(x => x.i)); return cho.filter(x => !co.has(x.i) && hop(x)).length; };

  const ve = (cu = 0) => { if (!tin) return; ds.className = ""; Ban.vua.ve(tin.filter(hop), show, cu); };
  // ---- Đáng đọc ----
  // moiHet: vẽ lại cả bàn theo thứ hạng mới. Không có thì chỉ thay chữ trong những tin đang hiện.
  function veHay(moiHet, vao) {
    const d = xem ? kho.get(xem) : hay; if (!d) return;
    $("tin-hay-h").textContent = xem ? `Đáng đọc ngày ${gon(xem)}` : "Đáng đọc hôm nay";
    $("tin-phu").textContent = !d.l.length ? "" : xem ? `Chọn ${d.l.length} trong ${full(d.tong)} tin của ngày hôm đó.` : `Chọn ${d.l.length} trong ${full(d.tong)} tin của 24 giờ qua.`;
    const l = d.l.map((x, i) => [x, i + 1]).filter(([x]) => hop(x)), cu = Ban.bang.hien().length;
    if (!l.length) { if (moiHet || !cu) Ban.bang.trong('<div class="empty"><p>Đang đọc và chấm tin, vài phút nữa sẽ có.</p></div>', d.l.length ? nhom : "", xem ? 0 : (tin ?? []).filter(hop).length); return; }
    if (!moiHet && cu) Ban.bang.cap(new Map(d.l.map(x => [x.i, x])), d.l); else Ban.bang.ve(l, d.l, { cu: !!xem, vao });
  }
  const chonTu = (d, co) => { const l = (Array.isArray(d.chon) ? d.chon : []).map(i => co.get(i)).filter(Boolean).slice(0, 10); return { l, tong: d.tong >= l.length ? d.tong : l.length }; };
  function nhanHay(d, l) {
    const truoc = hay?.l.map(x => x.i).join(), co = new Map(l.map(x => [x.i, x])), n = (Array.isArray(d.ngay) ? d.ngay : []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).slice(0, 31), o = $("tin-ngay"), k = n.join();
    for (const x of hay?.l ?? []) { const y = co.get(x.i); if (y && !y.k && x.k) y.k = x.k; }   // đã có phần kể lại thì không để mất
    hay = chonTu(d, co); for (const x of hay.l) x.q = 1;
    if (o.dataset.k !== k) { o.dataset.k = k; o.hidden = n.length < 2; o.innerHTML = n.map((x, i) => `<option value="${i ? x : ""}">${i === 0 ? "Hôm nay" : Date.parse(n[0]) - Date.parse(x) === 864e5 ? "Hôm qua" : gon(x)}</option>`).join(""); if (xem && !n.includes(xem)) o.insertAdjacentHTML("beforeend", `<option value="${xem}">${gon(xem)}</option>`); o.value = xem; }
    if (!xem) veHay(!truoc || (!doc && truoc !== hay.l.map(x => x.i).join()));
  }
  async function xemNgay(n) {
    xem = n; $("tin-vua").hidden = !!n; if (!n || kho.has(n)) return veHay(true, true);
    ra.className = "cho"; ra.setAttribute("aria-busy", "true"); let d = null;
    try { const r = await fetch("/api/kho/?v=tin&ngay=" + n, { signal: AbortSignal.timeout(20000) }); if (r.ok) d = await r.json(); } catch { /* báo ở dưới */ }
    if (Array.isArray(d?.tin)) { const c = chonTu(d, new Map(d.tin.filter(on).map(x => [x.i, x]))); if (c.l.length) kho.set(n, c); }
    if (xem !== n) return; ra.removeAttribute("aria-busy"); if (kho.has(n)) return veHay(true, true);
    $("tin-hay-h").textContent = `Đáng đọc ngày ${gon(n)}`; $("tin-phu").textContent = ""; Ban.bang.trong('<div class="empty" role="alert"><p>Chưa mở được tin của ngày này. Bạn thử lại sau, hoặc chọn ngày khác.</p></div>');
  }
  // Có tin mới thì chỉ báo bằng nút, không tự chen vào làm trôi chỗ người ta đang đọc.
  function nut() {
    const n = moi(), t = n ? `Có ${n} tin mới, bấm để xem` : "", k = $("tin-co"), b = k.firstElementChild;
    if (!n) k.textContent = ""; else if (b) { if (b.textContent !== t) b.textContent = t; } else k.innerHTML = `<button type="button">${t}</button>`;
  }
  function bao() {
    if (!ds) return; const s = Math.max(0, Math.round((Date.now() - luc) / 1000)), lau = s < 60 ? `${s} giây trước` : s < 3600 ? `${Math.floor(s / 60)} phút trước` : `${Math.floor(s / 3600)} giờ trước`;
    const k = loi ? "mat" : !luc ? "cho" : s > 180 ? "cham" : "", t = loi === "mang" ? (tin ? "Mất mạng, đang hiện tin cũ" : "Mất mạng, chưa tải được tin") : loi ? "Máy chủ đang bận, sẽ tự thử lại" : !luc ? "Đang kết nối…" : s > 180 ? `Kiểm lại lần cuối ${lau}` : `Đang nghe trực tiếp, kiểm lại ${lau}`;
    const e = $("tin-song"); if (e.dataset.song !== k) e.dataset.song = k; if (e.lastElementChild.textContent !== t) e.lastElementChild.textContent = t;
    for (const c of document.querySelectorAll("[data-nguon]")) { const x = hong.includes(c.dataset.nguon); if (c.classList.toggle("tin-nghi", x)) c.title = "Đang không đọc được nguồn này"; else c.removeAttribute("title"); }
  }
  // Tin đang hiện mà vừa có bản dịch, đổi điểm hay thêm nguồn thì thay chữ tại chỗ, thứ tự giữ nguyên.
  function thay(l) {
    const co = new Map(l.map(x => [x.i, x]));
    tin = tin.map(x => {
      const y = co.get(x.i); if (!y) return x; if (!y.t && x.t) y.t = x.t; if (JSON.stringify(x) === JSON.stringify(y)) return x;
      Ban.vua.thay(y); return y;
    });
    cho = l; if (!l.some(x => !tin.some(y => y.i === x.i))) cho = null;
  }
  // Trang chủ: bốn tin mới nhất, mỗi nơi nhiều nhất hai tin. App trong kho ra bản mới suốt ngày nên chỉ lấy một, để còn chỗ cho tin khác.
  function veNha(l) {
    const dem = {}, bon = l.filter(x => (dem[x.n] = (dem[x.n] ?? 0) + 1) <= (x.n === "kho" ? 1 : 2)).slice(0, 4);
    nha.innerHTML = bon.length ? bon.map(ONHA).join("") : '<li class="tin-loi">Chưa tải được tin lúc này.</li>';
  }
  function nhan(d) {
    const l = d.tin.filter(on); luc = d.luc; hong = Array.isArray(d.hong) ? d.hong : []; for (const x of l) delete x.q;
    if (nha) { tin = l; return veNha(l); }
    $("tin-hay").hidden = false; nhanHay(d, l);
    if (tin?.length) thay(l); else { tin = l; ve(); } nut();
  }

  // ---- Hỏi máy chủ ----
  // "no-cache" để lần nào cũng hỏi lại, không lấy bản cũ nằm trong máy. Đừng đổi sang "no-store": kiểu đó gửi kèm Pragma, có thể bắt máy chủ làm lại từ đầu mỗi lần.
  const lay = async () => {
    try { const r = await fetch("/api/kho/?v=tin", { cache: "no-cache", signal: AbortSignal.timeout(20000) }); if (!r.ok) return "may"; const d = await r.json(); return Array.isArray(d?.tin) && d.luc > 0 ? d : "may"; }
    catch (e) { return navigator.onLine === false || e instanceof TypeError ? "mang" : "may"; }
  };
  const dat = ms => { clearTimeout(hen); if (ms && !document.hidden) hen = setTimeout(chay, ms); };
  async function chay() {
    clearTimeout(hen); if (dang) return; dang = true; const d = await lay(); dang = false; hoi = Date.now();
    let sau = nha ? 0 : hoi - dung > 20 * PHUT ? 5 * PHUT : PHUT;   // trang chủ chỉ hỏi lúc mở, trang tin hỏi mỗi phút, để không 20 phút thì giãn ra
    if (typeof d === "string") {
      loi = d; if (nha) { if (!tin) veNha([]); } else if (!tin) { $("tin-hay").hidden = true; ds.className = ""; ds.innerHTML = '<div class="empty"><p>Chưa tải được tin. Trang sẽ tự thử lại sau ít phút.</p></div>'; }
    } else {
      // Lâu không ai mở thì bản nhận được đã cũ, máy chủ đang đọc lại các nguồn: quá 20 phút thì chờ thêm vài giây rồi mới hiện, mới hơn thì hiện luôn và hỏi lại.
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
  setInterval(() => { if (!document.hidden) for (const [k, f] of [["khi", khi], ["gio", moc]]) for (const e of document.querySelectorAll(`time[data-${k}]`)) { const s = f({ h: +e.dataset[k], y: +e.dataset.y || 0 }); if (e.innerHTML !== s) e.innerHTML = s; } }, 20000);   // giờ kiểu 5 phút trước tự đổi theo đồng hồ

  if (ds) {
    $("tin-ngay").addEventListener("change", e => xemNgay(e.target.value));
    Ban.bang.khiDoc(() => { doc = true; }); addEventListener("scroll", () => { if (scrollY > 60) doc = true; }, { passive: true });
    $("tin-loc").addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (!b) return; nhom = b.dataset.l; show = DAU; for (const k of $("tin-loc").children) k.setAttribute("aria-pressed", k === b); veHay(true, true); ve(); if (tin) nut(); });
    $("tin-co").addEventListener("click", () => { if (!cho) return; tin = cho; cho = null; show = DAU; veHay(true); ve(); nut(); const y = ds.getBoundingClientRect().top; if (y < 0) scrollBy(0, y - 16); ds.querySelector("a.t")?.focus({ preventScroll: true }); });
    ds.addEventListener("click", e => { if (!e.target.closest("[data-them]")) return; const n = show; show += MOI; ve(n); });
    // Năm repo đang nóng: trang dựng sẵn từ lần đăng gần nhất, kéo tới gần thì lấy bảng mới trên GitHub. Lỗi mạng thì giữ danh sách cũ.
    new IntersectionObserver(async ([e], io) => {
      if (!e.isIntersecting) return; io.disconnect(); const { raw } = JSON.parse($("cau-hinh").textContent), doc = f => fetch(raw.replace("data.json", f), { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null);
      const [d, a, b] = await Promise.all([doc("ranking.json"), EN ? null : doc("vi.json"), EN ? null : Goi.get("mota")]), vi = {}, trang = {};
      for (const e of $("tin-nong").querySelectorAll("li")) { const k = e.querySelector("a"), t = e.querySelector(".ta"), r = k.title.toLowerCase(), app = k.getAttribute("href").match(/\/app\/([a-z0-9-]+)\//)?.[1]; if (!t.lang && !EN) vi[r] = t.textContent; if (app) trang[r] = app; }   // câu Việt và trang app đã dựng sẵn thì giữ
      const h = nong(d?.all?.day, { ...b, ...a, ...vi }, trang); if (h) { for (const e of $("tin-nong").querySelectorAll("li")) e.remove(); $("tin-nong").insertAdjacentHTML("beforeend", h); Ban.dungThap(); }
    }, { rootMargin: "300px" }).observe($("tin-nong"));
  }
  chay();
})();
