// Mã của trang chính. Hai đoạn ICONS và TILE do scripts/pages.mjs chèn vào, đừng sửa tay.
const CATS = [
  ["desktop", "Ứng dụng hằng ngày", "Tiện ích cho máy tính, phần lớn có giao diện"],
  ["file", "File & tải xuống", "Quản lý, tìm, gửi, tải và dọn file"],
  ["office", "Văn phòng & ghi chú", "Soạn thảo, học tập, họp, email"],
  ["term", "Terminal & shell", "Cửa sổ dòng lệnh và dấu nhắc lệnh"],
  ["cli", "Công cụ dòng lệnh", "Bản nâng cấp nhanh hơn của các lệnh quen thuộc"],
  ["dev", "Lập trình", "Trình soạn code, ngôn ngữ, framework"],
  ["ai", "AI & LLM", "Agent, chạy mô hình, hạ tầng AI"],
  ["web", "Web & hạ tầng", "Server, proxy, giám sát hệ thống"],
  ["db", "Cơ sở dữ liệu", "Database và công cụ tìm kiếm"],
  ["game", "Game & giả lập", "Game, engine làm game, giả lập máy cũ"],
  ["media", "Nhạc, ảnh, video & thiết kế", "Nghe nhạc, chỉnh ảnh, dựng phim, vẽ, CAD"],
  ["sec", "Bảo mật & mạng", "Mã hóa, VPN, kiểm thử bảo mật"],
  ["os", "Hệ điều hành & nhúng", "Kernel, firmware, vi điều khiển"],
  ["chain", "Blockchain & tài chính", "Ethereum, Solana, Bitcoin, giao dịch"]
];
const KINDS = [
  ["gui", "Có giao diện"],
  ["cli", "Dòng lệnh"],
  ["server", "Server"],
  ["lib", "Thư viện / framework"],
  ["os", "Hệ điều hành"]
];
const OSES = [["win", "Windows"], ["mac", "macOS"], ["linux", "Linux"]];
const SORTS = [["pick", "Gợi ý"], ["stars", "Nhiều sao"], ["updated", "Mới cập nhật"]];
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

const REMOTE = "https://raw.githubusercontent.com/wwm100107-creator/kho-app-rust/main/site/";
let APPS = [], ITEMS = [];   // ITEMS: mỗi app kèm phần chữ đã tách sẵn cho ô tìm

const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// App đã lưu, chỉ nằm trong trình duyệt này.
const FAV = "kho-fav";
const readFavs = () => { try { const v = JSON.parse(localStorage.getItem(FAV)); return new Set(Array.isArray(v) ? v : []); } catch { return new Set(); } };
let favs = readFavs();
// App đã lưu vừa ra bản mới. Mở mục "Đã lưu" hoặc trang "Có gì mới" thì coi như đã xem.
const hot = new Set(); let latest, looked = false;
const state = { fav: false, cat: "all", kind: "all", os: "", pick: false, viet: false, q: "", sort: "pick" };
const $ = id => document.getElementById(id);

// Bản tiếng Anh nạp thêm /en/desc.js (window.DESC). App chưa dịch thì dùng câu giới thiệu gốc của dự án.
const moTa = a => window.DESC ? DESC[a.page] ?? a.about ?? "" : a.desc;
let loadedAt = "";
function useData(d) {
  if (!Array.isArray(d.apps) || !d.apps.length || !(d.generated > loadedAt)) return;
  loadedAt = d.generated;
  APPS = d.apps.filter(a => /^https:\/\//.test(a.url) && a.kind in KIND_SHORT).map(a => {
    const slug = a.url.replace("https://", "");
    return { ...a, slug, name: window.DESC && a.nameEn || a.name, desc: moTa(a), win: a.win || a.winFile };
  });
  ITEMS = APPS.map(Tim.prep);
  $("meta").textContent = `Hiện có ${APPS.length} app trong ${CATS.length} nhóm, ${APPS.filter(a => a.win).length} app có bản Windows. Số liệu lúc ${when(d.generated)}, tự làm mới khoảng mỗi giờ.`;
  renderChips(); render(); renderRank(); renderAll(); checkStale();
}
const load = (url, use) => fetch(url, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(use);
const day = s => s.split("-").reverse().join("/");

function chip(value, label, count, pressed, attr) {
  return `<button class="chip" type="button" data-${attr}="${value}" aria-pressed="${pressed}">${esc(label)}${count != null ? `<span class="n">${count}</span>` : ""}</button>`;
}
function renderChips() {
  const el = document.activeElement, sel = ["cat", "kind", "sort", "os"].filter(k => el?.dataset?.[k] != null).map(k => `[data-${k}="${el.dataset[k]}"]`)[0];
  $("cats").innerHTML =
    chip("all", "Tất cả", APPS.length, state.cat === "all", "cat") +
    CATS.map(([k, label]) => chip(k, label, APPS.filter(a => a.cat === k).length, state.cat === k, "cat")).join("");
  $("kinds").innerHTML =
    chip("all", "Tất cả", null, state.kind === "all", "kind") +
    KINDS.map(([k, label]) => chip(k, label, null, state.kind === k, "kind")).join("");
  $("sorts").innerHTML = SORTS.map(([k, label]) => chip(k, label, null, state.sort === k, "sort")).join("");
  $("oses").innerHTML = chip("", "Tất cả", null, !state.os, "os") + OSES.map(([k, label]) => chip(k, label, APPS.filter(a => runsOn(a, k)).length, state.os === k, "os")).join("");
  $("t-win").setAttribute("aria-pressed", state.os === MINE); $("t-win").lastChild.textContent = "Bản " + OS_NAME[MY_OS];
  $("t-pick").setAttribute("aria-pressed", state.pick);
  $("t-viet")?.setAttribute("aria-pressed", state.viet);
  $("t-fav").setAttribute("aria-pressed", state.fav);
  const used = (state.cat !== "all") + (state.kind !== "all") + (state.sort !== "pick") + (!!state.os && state.os !== MINE);
  $("f-toggle").textContent = used ? `Bộ lọc (${used})` : "Bộ lọc";
  const saved = APPS.filter(a => favs.has(a.repo)).length;
  $("fav-label").textContent = saved ? `Đã lưu (${saved})` : "Đã lưu";
  const n = looked ? 0 : APPS.filter(a => hot.has(a.repo) && favs.has(a.repo)).length;
  $("fav-moi").hidden = !n; $("fav-moi").textContent = n; $("fav-moi").title = `${n} app đã lưu có bản mới`;
  if (sel) document.querySelector(sel)?.focus({ preventScroll: true });
}

const UA = navigator.userAgent, MY_OS = /Android|iPhone|iPad/.test(UA) ? "dl" : /Mac OS X/.test(UA) ? "mac" : /Linux|X11/.test(UA) ? "linux" : "dl";
const MINE = { dl: "win", mac: "mac", linux: "linux" }[MY_OS];
// ---- Thẻ app và trang chủ. pages.mjs chạy lại đúng đoạn này để dựng sẵn danh sách trong index.html, nên đừng gọi tới trình duyệt ở đây. ----
/*THE*/
const DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m-5-4.500 5 5 5-5M5 20h14"/></svg>';
const pageOf = a => /^[a-z0-9-]+$/.test(a.page ?? "") ? `href="/app/${a.page}/"` : `href="${esc(a.url)}" target="_blank" rel="noopener"`;
const KIND_SHORT = { gui: "", cli: "Dòng lệnh", server: "Phần mềm máy chủ", lib: "Thư viện cho lập trình viên", os: "Hệ điều hành, firmware" };
const num = n => n >= 1000 ? (n / 1000).toFixed(n < 9950 ? 1 : 0).replace(".", ",") + "k" : String(n);
// Chỉ nhận link tải nằm trong trang phát hành trên GitHub.
const okDl = d => d && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\//.test(d.url);
const mb = n => n >= 1e6 ? `${Math.round(n / 1e6)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`;
const OS_NAME = { dl: "Windows", mac: "macOS", linux: "Linux" };
const typed = a => a.kind === "cli" || a.kind === "server";   // không có cửa sổ, tải về bấm đúp cũng không mở được nên nút dẫn tới cách cài
const getHtml = a => {
  if (typed(a)) return /^[a-z0-9-]+$/.test(a.page ?? "") ? `<a class="get xem" href="/app/${a.page}/#cach-cai" aria-label="Xem cách cài ${esc(a.name)}">Xem cách cài</a>` : '<span class="how">Xem cách cài</span>';
  const k = [MY_OS, "dl", "mac", "linux"].find(k => okDl(a[k])); if (!k) return '<span class="how">Xem cách cài</span>';
  return `<a class="get" href="${esc(a[k].url)}" rel="noopener" title="${esc(a[k].name)}" aria-label="Tải ${esc(a.name)} cho ${OS_NAME[k]}, ${mb(a[k].size)}">${DOWN}<span>${k === MY_OS ? "Tải về" : "Bản " + OS_NAME[k]}</span></a><span class="size">${mb(a[k].size)}</span>`;
};
const isNew = a => a.created && Date.now() - Date.parse(a.created) < 180 * 864e5;
function card(a, fit, big) {
  const kind = a.archived ? "Ngừng phát triển" : KIND_SHORT[a.kind];
  return `<article class="card">${big ? `<div class="sh"><img src="/anh/${a.page}.webp" loading="lazy" alt=""></div>` : ""}${icon(a)}
    <div class="nm"><h3${/\S{17}/.test(a.name) ? ' class="long"' : ""}><a ${pageOf(a)}>${esc(a.name)}</a></h3>${kind ? `<span class="kind">${kind}</span> ` : ""}${isNew(a) ? '<span class="new" title="Dự án tạo chưa tới 6 tháng">Mới ra</span>' : ""}${hot.has(a.repo) && favs.has(a.repo) ? ' <span class="new hot">Có bản mới</span>' : ""}</div>
    <button class="save" type="button" data-save="${esc(a.repo)}" aria-pressed="${favs.has(a.repo)}" aria-label="Lưu ${esc(a.name)}" title="Lưu app"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4.500L6 21z"/></svg></button>
    <p>${esc(a.desc)}</p>${fit ? `<p class="fit">${fit}</p>` : ""}
    <div class="card-foot">${getHtml(a)}${a.stars == null ? "" : `<span class="stars" title="Số sao trên GitHub">★ ${num(a.stars)}</span>`}</div>
  </article>`;
}
const line = a => `<li class="line">${icon(a, "sm")}<div><a class="t" ${pageOf(a)}>${esc(a.name)}</a>${a.stars == null ? "" : ` <span class="size" title="Số sao trên GitHub">★ ${num(a.stars)}</span>`}<p>${esc(a.desc)}</p></div></li>`;
const moreBtn = (k, label, n) => `<button class="linkbtn" type="button" data-more="${k}" aria-label="Xem cả ${n} app nhóm ${esc(label)}">Xem cả ${n}</button>`;
// Trang chủ: nhóm ai cũng dùng được hiện thẻ, nhóm chuyên sâu hiện khung gọn.
const LEAD = ["desktop", "file", "office", "media", "game"];
// App lớn kèm ảnh chụp ở đầu mỗi nhóm. Chọn app có ảnh đẹp, trên 6 tháng tuổi và không trùng mục Nổi bật; pages.mjs báo lỗi nếu không đúng.
const TOP = { desktop: "rustdesk", file: "spacedrive", office: "rnote", media: "rapidraw", game: "ludusavi" };
const shelf = g => { const t = g.items.find(a => a.page === TOP[g.k] && !a.archived); return t ? `<div class="grid short lead">${card(t, "", true)}${g.items.filter(a => a !== t).slice(0, 4).map(a => card(a)).join("")}</div>` : `<div class="grid short">${g.items.slice(0, 6).map(a => card(a)).join("")}</div>`; };

const byStars = (a, b) => (b.stars ?? 0) - (a.stars ?? 0), byPick = (a, b) => b.pick - a.pick || byStars(a, b);
const runsOn = (a, os) => os === "win" ? !!(a.win || a.winFile) : os === "mac" ? !!a.mac || !!a.os?.includes("macOS") : !!a.linux || !!a.os?.includes("Linux");
const grouped = (list, order) => CATS.map(([k, label, blurb]) => ({ k, label, blurb, items: order(list.filter(a => a.cat === k)) })).filter(g => g.items.length);
function homeHtml(groups, mine) {
  // Dự án chưa tới 6 tháng đứng sau, để app hiện ngay ở trang chủ là app đã qua kiểm chứng.
  // Năm nhóm đầu dành cho mọi người nên app có cửa sổ, chạy được trên máy người xem đứng trước.
  for (const g of groups) g.items.sort((a, b) => isNew(a) - isNew(b) || (LEAD.includes(g.k) ? (b.kind === "gui") - (a.kind === "gui") || runsOn(b, mine) - runsOn(a, mine) : 0));
  const lead = LEAD.map(k => groups.find(g => g.k === k)).filter(Boolean), rest = groups.filter(g => !LEAD.includes(g.k));
  return lead.map(g => `<section aria-label="${esc(g.label)}">
      <div class="group-head"><h2>${esc(g.label)}</h2><p>${esc(g.blurb)}.</p>${moreBtn(g.k, g.label, g.items.length)}</div>
      ${shelf(g)}
    </section>`).join("") + `<section class="zone" aria-label="Cho người rành máy"><h2>Cho người rành máy</h2><p>Công cụ dòng lệnh, lập trình, máy chủ và những thứ chuyên sâu hơn.</p>
      <div class="panels">${rest.map(g => `<section class="panel" aria-label="${esc(g.label)}"><div class="group-head"><h3>${esc(g.label)}</h3>${moreBtn(g.k, g.label, g.items.length)}</div><ul class="plain">${g.items.slice(0, 5).map(line).join("")}</ul></section>`).join("")}</div></section>`;
}
/*END-THE*/

const passes = a => (state.cat === "all" || a.cat === state.cat) && (state.kind === "all" || a.kind === state.kind) && (!state.os || runsOn(a, state.os)) && (!state.pick || a.pick) && (!state.viet || a.viet);
function render() {
  const q = state.q.trim(), items = ITEMS.filter(x => passes(x.a) && (!state.fav || favs.has(x.a.repo)));
  const plan = q ? Tim.plan(q, items, { mine: MINE }) : null, list = plan ? plan.list ?? [] : items.map(x => x.a);
  const active = state.cat !== "all" || state.kind !== "all" || state.os || state.pick || state.viet || state.fav || q;
  $("reset").hidden = !active; $("status").hidden = !active;
  syncHome();
  $("count").textContent = active ? `Đang hiện ${list.length} / ${APPS.length} app` : "";
  // Gõ việc cần làm, hoặc gõ mà không app nào trùng tên: chuyển sang tìm theo nhu cầu.
  if (plan?.need && !state.fav) return renderNeed(q, plan.like);
  ask.text = "";

  if (!list.length) {
    $("results").innerHTML = `<div class="empty"><p>${state.fav && !APPS.some(a => favs.has(a.repo)) ? "Bạn chưa lưu app nào. Bấm biểu tượng dấu trang trên thẻ app để lưu." : "Không có app nào khớp với bộ lọc này."}</p><button class="linkbtn" type="button" data-reset>Bỏ hết bộ lọc</button></div>`;
    return;
  }
  const order = items => items.sort(state.sort === "stars" ? byStars : state.sort === "updated" ? (a, b) => (b.updated ?? "").localeCompare(a.updated ?? "") : byPick);
  const groups = grouped(list, order);
  if (!active) {
    $("results").innerHTML = homeHtml(groups, MINE);
    return;
  }
  // Tìm theo tên hoặc xem app đã lưu: một lưới liền, app trùng tên đứng trước.
  if (q || state.fav) {
    $("results").innerHTML = `<div class="grid">${(q && state.sort === "pick" ? list : order(list)).map(a => card(a)).join("")}</div>`;
    return;
  }
  $("results").innerHTML = groups.map(g => `<section aria-label="${esc(g.label)}">
      <div class="group-head"><h2>${esc(g.label)}</h2><p>${g.items.length} app. ${esc(g.blurb)}.</p></div>
      <div class="grid">${g.items.map(a => card(a)).join("")}</div>
    </section>`).join("");
}

// ---- Tìm theo nhu cầu ----
const ask = { text: "", ideas: [], off: new Set(), note: "", busy: false, deep: false, rows: null, show: 20, sent: "", top: 12 };
let server = { ai: false, kho: false };
Goi.state().then(s => { server = s; if (ask.text) render(); });
const names = (ideas, hit, want) => ideas.filter((_, k) => hit[k] === want).map(i => i.t.toLowerCase()).join(", ");
const fitText = (ideas, m) => `<b>Khớp ${m.n}/${ideas.length} ý</b>${m.n ? `: ${esc(names(ideas, m.hit, true))}` : ""}${m.n < ideas.length ? `. <span class="gap">Chưa thấy nhắc: ${esc(names(ideas, m.hit, false))}</span>` : ""}`;

// Bộ từ có sẵn cũng nhận ra app này thì cộng thêm chút điểm, chỉ để xếp thứ tự.
const own = () => ask.off.size ? null : ask.own;
const rankApps = ideas => Tim.rank(ideas, ITEMS.filter(x => !x.a.archived && passes(x.a)), { own: own(), mine: MINE });
function rankRepos(ideas) {
  const mine = myApps(), rows = every.rows.rust.filter(r => !r.dead && !mine.has(r.repo.toLowerCase()));
  for (const r of rows) r.doc ??= Tim.doc(r.repo + " " + r.topics, VI[r.repo.toLowerCase()], r.desc);
  return Tim.rankRepos(ideas, rows, { own: own() });
}
function renderNeed(text, like = []) {
  if (ask.text !== text) Object.assign(ask, { text, ideas: Tim.understand(text), own: null, off: new Set(), note: "", busy: false, deep: false, rows: null, show: 20, top: 12 });
  const ideas = ask.ideas.filter((_, k) => !ask.off.has(k)), need = Tim.mains(ideas), top = ideas.length ? rankApps(ideas) : [], many = every.meta ? full(every.meta.rust.count) : "gần 26.000";
  const best = Math.max(top[0]?.m.main ?? 0, ask.rows?.[0]?.m.main ?? 0), lacking = ideas.length > 0 && need > 0 && best < need;
  if (ask.deep || top.length) like = [];
  $("count").textContent = top.length ? `${top.length} app trong kho có liên quan` : like.length ? `${like.length} app có tên gần giống` : "Chưa thấy app trong kho";
  let out = `<section class="ask" aria-label="Điều bạn đang cần"><p>${like.length ? `Không có app nào tên “${esc(text)}”. Có phải bạn tìm app dưới đây?` : ask.ideas.length ? "Bạn đang cần:" : "Chưa rõ bạn cần gì. Thử ghi việc muốn làm, ví dụ: cắt video, ghi chú, dọn ổ cứng."}</p>
    ${ask.ideas.length && !like.length ? `<div class="chips">${ask.ideas.map((i, k) => `<button class="chip" type="button" data-idea="${k}" aria-pressed="${!ask.off.has(k)}" title="Bấm để bỏ hoặc thêm lại ý này">${esc(i.t)}</button>`).join("")}</div>` : ""}
    ${ask.busy ? '<p class="note" role="status">Đang tìm kỹ hơn…</p>' : ask.deep ? "" : `<div class="acts"><button class="btn dark" type="button" data-deep>Tìm kỹ hơn</button><span class="note">${server.ai ? `Gemini đọc lại câu của bạn, rồi tìm trong ${many} repo Rust. Câu này được gửi tới Google nên đừng ghi chuyện riêng tư.` : `Tìm thêm trong ${many} repo Rust trên GitHub.`}</span></div>`}
    ${ask.note ? `<p class="note">${esc(ask.note)}</p>` : ""}</section>`;
  if (like.length) out += `<section aria-label="App có tên gần giống"><div class="grid">${like.map(a => card(a)).join("")}</div></section>`;
  if (top.length) out += `<section aria-label="App trong kho"><div class="group-head"><h2>Trong kho, đã duyệt</h2></div><div class="grid">${top.slice(0, ask.top).map(x => card(x.a, fitText(ideas, x.m))).join("")}</div>${top.length > ask.top ? `<button class="btn more" type="button" data-them-app>Xem thêm ${Math.min(12, top.length - ask.top)} app</button>` : ""}</section>`;
  if (ask.rows?.length) out += `<section aria-label="Repo khác trên GitHub"><div class="group-head"><h2>Repo khác trên GitHub</h2><p>Chưa ai duyệt, xem kỹ trước khi cài.</p></div>
    <ul class="ranks near">${ask.rows.slice(0, ask.show).map(x => `<li>${whoHtml(x.r, null, []).replace("</p></div>", `</p><p class="fit">${fitText(ideas, x.m)}</p></div>`)}<span class="val">★ ${full(x.r.stars)}</span></li>`).join("")}</ul>
    ${ask.rows.length > ask.show ? '<button class="btn more" type="button" data-nearer>Xem thêm 20 repo</button>' : ""}</section>`;
  if (ask.deep && lacking) out += wishHtml(best > 0);
  else if (!ask.deep && lacking && !top.length && !like.length) out += '<div class="empty"><p>Kho chưa có app nào khớp. Bấm “Tìm kỹ hơn” để tìm trong các repo khác.</p></div>';
  $("results").innerHTML = out;
}
const wishHtml = some => !server.kho ? `<div class="empty"><p>${some ? "Chưa app nào làm được hết những việc này." : "Chưa có app nào khớp với điều bạn cần."}</p></div>`
  : ask.sent === ask.text ? '<div class="empty"><p>Đã nhận ý của bạn. Được duyệt thì ý này sẽ lên <a href="/y-tuong/">bảng ý tưởng</a>.</p></div>'
  : `<form class="wish" id="wish"><h2>${some ? "Chưa app nào làm được hết những việc này" : "Chưa có app nào làm việc này"}</h2><p class="note">Gửi vào wishlist. Ý được duyệt sẽ lên bảng ý tưởng, để người đang tìm thứ để làm biết là có người cần.</p>
    <label>Bạn cần gì?<textarea name="can" rows="2" maxlength="200" required>${esc(ask.text.slice(0, 200))}</textarea></label>
    <label>App hiện có còn thiếu gì?<textarea name="thieu" rows="2" maxlength="200" required placeholder="Ví dụ: có nhưng bắt trả tiền, hoặc chưa dùng app nào"></textarea></label>
    <label>Có app nào gần giống không? (không bắt buộc)<input name="gan" maxlength="120" autocomplete="off"></label>
    <input name="web" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
    <div class="acts"><button class="btn dark" type="submit">Gửi vào wishlist</button><span class="note" id="wish-say" role="status">Đừng ghi tên, số điện thoại hay thông tin riêng.</span></div></form>`;

// Bấm "Tìm kỹ hơn" hoặc Enter: nhờ Gemini tách ý (nếu có), rồi tìm trong mọi repo Rust.
async function goDeep() {
  if (!ask.text || ask.busy || ask.deep) return;
  const text = ask.text; ask.busy = true; render();
  loadVi();
  const load = (async () => { every.meta ??= await grab("index.json"); await need("rust", every.meta.rust.files.length); })();
  if (server.ai) {
    const r = await Goi.send("hieu", { q: text, ...(window.DESC ? { l: "en" } : {}) }, false); if (ask.text !== text) return;
    if (r.y?.length) { ask.own = Tim.understand(text); ask.ideas = Tim.merge(r.y, text); ask.off = new Set(); ask.note = "Gemini đã đọc câu của bạn. Ý nào hiểu sai thì bấm vào để bỏ."; }
    else ask.note = r.het ? "Hôm nay đã dùng hết lượt Gemini, đang dùng cách tìm có sẵn." : "";
  }
  try { await load; } catch { if (ask.text === text) { ask.busy = false; ask.note = "Mạng bị gián đoạn, chưa tìm được trong các repo khác. Bấm lại để thử."; render(); } return; }
  if (ask.text !== text) return;
  ask.busy = false; ask.deep = true; again(); render();
  // Báo cho máy chủ biết nhu cầu nào chưa app nào làm được. Chỉ gửi tên ý ("nhắc uống thuốc"), không gửi câu đã gõ.
  const real = ask.ideas.filter(i => !i.side && !i.odd), have = Math.max(rankApps(ask.ideas)[0]?.m.main ?? 0, ask.rows?.[0]?.m.main ?? 0);
  if (server.kho && real.length && have < real.length) Goi.send("thieu", { y: real.map(i => i.t) }, false);
}
const again = () => { const ideas = ask.ideas.filter((_, k) => !ask.off.has(k)); ask.show = 20; ask.rows = ask.deep && ideas.length ? rankRepos(ideas) : null; };

// Phần "Bạn cần làm gì?" chỉ hiện ở kho app khi chưa lọc hay tìm gì.
function syncHome() {
  const filtering = $("f-rows").classList.contains("open");
  $("home").hidden = !$("reset").hidden || !$("rank").hidden || !$("all").hidden || filtering;
}

function resetAll() {
  Object.assign(state, { fav: false, cat: "all", kind: "all", os: "", pick: false, viet: false, q: "" });
  $("q").value = "";
  renderChips(); render();
}

$("cats").addEventListener("click", e => {
  const b = e.target.closest("[data-cat]"); if (!b) return;
  state.cat = b.dataset.cat; renderChips(); render();
});
$("kinds").addEventListener("click", e => {
  const b = e.target.closest("[data-kind]"); if (!b) return;
  state.kind = b.dataset.kind; renderChips(); render();
});
$("sorts").addEventListener("click", e => {
  const b = e.target.closest("[data-sort]"); if (!b) return;
  state.sort = b.dataset.sort; renderChips(); render();
});
$("t-win").addEventListener("click", () => { state.os = state.os === MINE ? "" : MINE; renderChips(); render(); });
$("t-viet")?.addEventListener("click", () => { state.viet = !state.viet; renderChips(); render(); });
$("oses").addEventListener("click", e => { const b = e.target.closest("[data-os]"); if (b) { state.os = b.dataset.os; renderChips(); render(); } });
$("t-pick").addEventListener("click", () => { state.pick = !state.pick; renderChips(); render(); });
// Ô tìm nằm thấp trên màn hình thì kéo nó lên đầu, không thì bộ lọc và kết quả mở ra ở ngoài tầm nhìn
const lenBar = () => { const b = document.querySelector(".bar"); if (b.getBoundingClientRect().top > innerHeight * .4) window.scrollTo(0, b.offsetTop); };
$("f-toggle").addEventListener("click", () => {
  const open = $("f-rows").classList.toggle("open");
  $("f-toggle").setAttribute("aria-expanded", open);
  syncHome(); if (open) lenBar();
});
$("t-fav").addEventListener("click", () => { state.fav = !state.fav; if (state.fav && latest) { Goi.fresh(latest, true); looked = true; } renderChips(); render(); });
const syncFavs = () => { favs = readFavs(); renderChips(); render(); };
window.addEventListener("storage", e => { if (e.key === FAV) syncFavs(); });
window.addEventListener("pageshow", e => { if (e.persisted) syncFavs(); });
$("q").addEventListener("input", e => { state.q = e.target.value; render(); if (state.q.trim()) lenBar(); });
$("q").addEventListener("keydown", e => { if (e.key === "Enter" && ask.text) { e.preventDefault(); goDeep(); } });
$("reset").addEventListener("click", resetAll);
$("results").addEventListener("click", e => {
  if (e.target.closest("[data-reset]")) return resetAll();
  if (e.target.closest("[data-deep]")) return goDeep();
  if (e.target.closest("[data-nearer]")) { ask.show += 20; return render(); }
  if (e.target.closest("[data-them-app]")) { const n = ask.top; ask.top += 12; render(); return $("results").querySelectorAll(".card h3 a")[n]?.focus({ preventScroll: true }); }
  const idea = e.target.closest("[data-idea]");
  if (idea) { const k = Number(idea.dataset.idea); ask.off.has(k) ? ask.off.delete(k) : ask.off.add(k); again(); render(); return $("results").querySelector(`[data-idea="${k}"]`)?.focus({ preventScroll: true }); }
  const save = e.target.closest("[data-save]");
  if (save) {
    const id = save.dataset.save;
    favs = readFavs(); favs.has(id) ? favs.delete(id) : favs.add(id);
    try { localStorage.setItem(FAV, JSON.stringify([...favs])); } catch { /* trình duyệt chặn lưu: chỉ giữ trong lần mở này */ }
    save.setAttribute("aria-pressed", favs.has(id)); renderChips();
    if (state.fav) render();
    return;
  }
  const more = e.target.closest("[data-more]"); if (!more) return;
  state.cat = more.dataset.more; renderChips(); render();
  window.scrollTo(0, document.querySelector(".bar").offsetTop);
  $("results").querySelector("h3 a")?.focus({ preventScroll: true });
});
$("results").addEventListener("submit", async e => {
  if (e.target.id !== "wish") return; e.preventDefault();
  const f = e.target, btn = f.querySelector("button"), say = $("wish-say"), text = ask.text; btn.disabled = true; say.textContent = "Đang gửi…";
  const r = await Goi.send("uoc", Object.fromEntries(new FormData(f)));
  if (r.loi) { btn.disabled = false; say.textContent = r.loi; return; }
  ask.sent = text; if (ask.text === text) render();
});
document.addEventListener("keydown", e => {
  const box = !$("all").hidden ? $("a-q") : $("rank").hidden ? $("q") : null;
  if (e.key === "/" && box && document.activeElement !== box && !e.ctrlKey && !e.metaKey) {
    e.preventDefault(); box.focus();
  }
});

// Mô tả tiếng Việt cho repo top không nằm trong kho app.
let VI = {};
// Mô tả gốc bị cắt ở 140 chữ (lượt quét) hoặc 180 chữ (tìm trực tiếp): bỏ chữ dở ở cuối, thêm dấu ba chấm.
const gon = s => ([...s].length === 140 || s.length === 180) && !/[.!?…)]$/.test(s) ? s.replace(/[\s,;:(–—-]+\S{0,24}$/, "") + "…" : s;
const say = (app, r) => app ? app.desc : VI[r.repo.toLowerCase()] || gon(r.desc ?? "") || "Chưa có mô tả.";
let viAsked = false;
function loadVi() {
  if (viAsked) return; viAsked = true;
  const use = d => { VI = { ...VI, ...d }; renderRank(); renderAll(); };
  Goi.get("mota").then(d => d && use({ ...d, ...VI })).catch(() => {});
  load("/vi.json", use).catch(() => {}).then(() => load(REMOTE + "vi.json", use)).catch(() => {});
}

// App có trong kho thì mở trang app, repo trong danh sách thì mở trang chi tiết trong web. Kết quả tìm trực tiếp (live) chưa qua lọc nên mở GitHub.
const whoHtml = (r, app, tags, cls = "sm") => {
  const name = r.repo.split("/")[1];
  return `${icon(app ?? { name, page: "" }, cls)}
    <div class="who">${app ? `<a ${pageOf(app)}>${esc(app.name)}</a>` : r.live ? `<a href="https://github.com/${r.repo}" target="_blank" rel="noopener">${esc(name)}\u00a0<span aria-label="mở GitHub">↗</span></a>` : `<a href="/repo/${r.repo}/">${esc(name)}</a>`}<span class="path">${esc(r.repo)}</span>
      <p>${esc(say(app, r))}${tags.length ? `<span class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join("")}</span>` : ""}</p></div>`;
};
const press = (id, key, v) => { for (const b of $(id).children) b.setAttribute("aria-pressed", b.dataset[key] === v); };   // nút có sẵn trong index.html

// ---- Bảng xếp hạng ----
const rank = { scope: "rust", board: "stars", data: null, asked: false, failed: false };
const full = n => n.toLocaleString("vi-VN");
const two = n => String(n).padStart(2, "0");
const when = t => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())} ngày ${two(d.getDate())}/${two(d.getMonth() + 1)}`; };

function renderRank() {
  if ($("rank").hidden) return;
  press("r-scope", "scope", rank.scope); press("r-board", "board", rank.board);
  const where = rank.scope === "rust" ? "repo Rust" : "repo trên GitHub";
  $("r-title").textContent = { stars: `100 ${where} nhiều sao nhất`, day: `Các ${where} tăng sao nhanh nhất trong ngày`, week: `Các ${where} tăng sao nhanh nhất trong tuần`, fresh: rank.scope === "rust" ? "Repo Rust mới nổi" : "Repo mới nổi trên GitHub" }[rank.board];
  const d = rank.data, note = t => { $("r-note").textContent = t; };
  const empty = (t, cho) => { $("r-list").className = cho ? "cho" : ""; $("r-list").innerHTML = `<div class="empty"><p>${t}</p></div>`; };
  if (!d) { note(""); return empty(rank.failed ? "Không tải được bảng xếp hạng. Kiểm tra mạng rồi tải lại trang." : "Đang tải bảng xếp hạng…", !rank.failed); }
  const since = d.since[rank.board], upd = `Cập nhật lúc ${when(d.generated)}.`;
  note({ stars: `${upd}${d.since.day ? ` Số tăng giảm so với lúc ${when(d.since.day)}.` : ""}`, day: `${upd}${since ? ` So với lúc ${when(since)}.` : ""}`, week: `${upd}${since ? ` So với lúc ${when(since)}.` : ""}`, fresh: `${upd} Dự án tạo trong 30 ngày qua, xếp theo số sao.` }[rank.board]);
  const rows = d[rank.scope][rank.board];
  if (!rows) return empty(rank.board === "day" ? "Chưa đủ số liệu để tính. Bảng này sẽ có sau lượt cập nhật kế tiếp." : "Chưa đủ số liệu để tính. Bảng này cần khoảng 2 ngày để bắt đầu có.");
  if (!rows.length) return empty("Không có repo nào tăng sao trong khoảng này.");
  const mine = new Map(APPS.map(a => [a.slug.replace("github.com/", "").toLowerCase(), a]));
  const row = (r, i) => {
    const app = mine.get(r.repo.toLowerCase()), rising = rank.board === "day" || rank.board === "week";
    const move = r.move ? `<small class="${r.move > 0 ? "up" : "down"}" title="${r.move > 0 ? "Tăng" : "Giảm"} ${Math.abs(r.move)} hạng">${r.move > 0 ? "▲" : "▼"} ${Math.abs(r.move)}</small>` : "";
    const plus = r.gain ? `${r.gain > 0 ? "+" : "−"}${full(Math.abs(r.gain))}` : "", tone = r.gain > 0 ? "up" : "down";
    return `<li><span class="pos">${i + 1}${move}</span>
      ${whoHtml(r, app, [rank.scope === "all" && r.lang, rank.board === "fresh" && `Tạo ngày ${day(r.created)}`].filter(Boolean), i ? "sm" : "big")}
      <span class="val">${rising ? `<span class="${tone}">${plus}</span><small>★ ${full(r.stars)}</small>` : `★ ${full(r.stars)}${plus ? `<small class="${tone}">${plus}</small>` : ""}`}</span></li>`;
  };
  const good = rows.filter(r => /^[\w.-]+\/[\w.-]+$/.test(r.repo)), top = good.length > 5 ? 3 : 0;
  $("r-list").className = ""; $("r-list").innerHTML = `${top ? `<ol class="podium">${good.slice(0, 3).map(row).join("")}</ol>` : ""}<ol class="ranks"${top ? ' start="4"' : ""}>${good.slice(top).map((r, i) => row(r, i + top)).join("")}</ol>`;
}
// ---- Tất cả repo ----
const ALL = "https://raw.githubusercontent.com/wwm100107-creator/kho-app-rust/data/";
const CDN = "https://cdn.jsdelivr.net/gh/wwm100107-creator/kho-app-rust@data/";
// Lấy từ GitHub; quá 4 giây chưa xong hoặc bị lỗi thì hỏi thêm đường dự phòng, bên nào xong trước thì dùng.
function grab(file) {
  const one = async base => { const r = await fetch(base + file, { cache: "no-cache", signal: AbortSignal.timeout(45000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
  const first = one(ALL);
  const backup = new Promise((ok, no) => { let begun = false; const go = () => { if (begun) return; begun = true; one(CDN).then(ok, no); }; const t = setTimeout(go, 4000); first.then(() => clearTimeout(t), go); });
  return Promise.any([first, backup]);
}
const every = { lang: "", scope: "rust", sort: "stars", q: "", show: 50, meta: null, asked: false, failed: false, rows: { rust: [], all: [] }, wait: {}, live: null };
const toRow = ([repo, stars, desc, lang, pushed, created, dead, topics = ""], i) => ({ repo, stars, desc, lang, pushed, created, dead: !!dead, topics, pos: i + 1 });

function rowHtml(r, mine, tag) {
  const app = mine.get(r.repo.toLowerCase());
  return `<li>${r.pos ? `<span class="pos">${full(r.pos)}</span>` : ""}
    ${whoHtml(r, app, [every.scope === "all" && r.lang, r.dead && "Ngừng phát triển"].filter(Boolean))}
    <span class="val">★ ${full(r.stars)}<small class="when${tag === "stars" ? " opt" : ""}"><span class="w">${tag === "created" ? "Tạo" : "Cập nhật"} </span>${day(tag === "created" ? r.created : r.pushed)}</small></span></li>`;
}
const myApps = () => new Map(APPS.map(a => [a.slug.replace("github.com/", "").toLowerCase(), a]));
const safeRepo = r => /^[\w.-]+\/[\w.-]+$/.test(r.repo);

// Tải từng phần; tìm kiếm và sắp xếp khác cần đủ mọi phần.
function need(scope, parts) {
  const files = every.meta[scope].files.slice(0, parts);
  return Promise.all(files.map(f => every.wait[f] ??= grab(f)
    .catch(e => { delete every.wait[f]; throw e; }))).then(got => { const rows = got.flat(); if (rows.length > every.rows[scope].length) every.rows[scope] = rows.map(toRow).filter(safeRepo); });
}
async function startAll() {
  try { every.meta = await grab("index.json"); } catch { every.failed = true; }
  checkStale(); renderAll();
}
function fillLangs() {
  const list = every.meta.all.langs; if (!list || $("a-lang").options.length > 1) return;
  $("a-lang").insertAdjacentHTML("beforeend", list.map(([l, n]) => `<option value="${esc(l)}">${esc(l)} (${full(n)})</option>`).join(""));
  $("a-lang").value = every.lang;
}
let turn = 0;
async function renderAll() {
  if ($("all").hidden) return;
  press("a-scope", "ascope", every.scope); press("a-sort", "asort", every.sort);
  const lang = every.scope === "all" ? every.lang : "";
  $("a-lang").hidden = every.scope !== "all";
  const what = every.scope === "rust" ? "repo Rust" : lang ? `repo ${lang}` : "repo GitHub", box = (t, cho) => { $("a-list").className = cho ? "cho" : ""; $("a-list").innerHTML = `<div class="empty"><p>${t}</p></div>`; };
  const m = every.meta;
  if (!m) { $("a-title").textContent = `Tất cả ${what}`; $("a-note").textContent = ""; return box(every.failed ? "Không tải được danh sách. Bạn vẫn tìm trực tiếp trên GitHub được." : "Đang tải danh sách…", !every.failed); }
  const set = m[every.scope], q = norm(every.q.trim()), my = ++turn;
  if (every.scope === "all") fillLangs();
  const parts = q || lang || (every.scope === "all" && !set.langs) || every.sort !== "stars" ? set.files.length : Math.ceil(every.show / 5000);
  $("a-title").textContent = `${full(set.count)} ${what} từ ${full(set.min)} sao`;
  $("a-note").textContent = `Quét lúc ${when(m.generated)}. GitHub có khoảng ${full(m.totals[every.scope])} ${every.scope === "rust" ? "repo Rust" : "repo"} công khai, phần dưới ${full(set.min)} sao xem bằng nút tìm trực tiếp.${set.hidden ? ` Đã ẩn ${full(set.hidden)} repo có dấu hiệu bơm sao.` : ""}`;
  if (every.rows[every.scope].length < Math.min(set.count, parts * 5000) * 0.98) box("Đang tải danh sách…", true);
  try { await need(every.scope, parts); } catch { if (my === turn) box("Mạng bị gián đoạn, chưa tải đủ danh sách. Bấm lại bộ lọc để thử lại."); return; }
  if (my !== turn) return;
  let rows = every.rows[every.scope];
  if (every.scope === "all" && !set.langs) {
    const n = {}; for (const r of rows) if (r.lang) n[r.lang] = (n[r.lang] ?? 0) + 1;
    set.langs = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 40); fillLangs();
  }
  if (lang) rows = rows.filter(r => r.lang === lang);
  if (q) { const ws = q.split(/\s+/); rows = rows.filter(r => { r.hay ??= norm(r.repo + " " + r.desc); return ws.every(w => r.hay.includes(w)); }); }
  if (every.sort !== "stars") rows = [...rows].sort((a, b) => b[every.sort].localeCompare(a[every.sort]) || b.stars - a.stars);
  if (lang) $("a-title").textContent = `${full(rows.length)} ${what} từ ${full(set.min)} sao`;
  if (q) $("a-title").textContent = `${full(rows.length)} ${what} khớp “${every.q.trim()}”`;
  if (!rows.length) return box("Không có repo nào khớp trong danh sách đã quét. Thử nút tìm trực tiếp trên GitHub.");
  const mine = myApps(), more = (q || lang || every.sort !== "stars" ? rows.length : set.count) - every.show;
  $("a-list").className = ""; $("a-list").innerHTML = `<ol class="ranks">${rows.slice(0, every.show).map(r => rowHtml(r, mine, every.sort)).join("")}</ol>${more > 0 ? `<button class="btn more" type="button" data-grow>Xem thêm 100 repo</button>` : ""}`;
}

// Hỏi thẳng GitHub, phủ mọi repo công khai. GitHub cho khoảng 10 lượt mỗi phút.
async function liveSearch(page) {
  const text = every.q.trim(), out = $("a-live"), btn = document.querySelector(".find .btn");
  if (text.length < 2) { out.innerHTML = '<div class="empty"><p>Nhập ít nhất 2 chữ rồi bấm tìm.</p></div>'; return $("a-q").focus(); }
  if (page === 1) { every.live = { text, lang: every.lang, scope: every.scope, rows: [], total: 0 }; out.innerHTML = '<div class="empty"><p>Đang hỏi GitHub…</p></div>'; }
  const live = every.live; btn.disabled = true;
  try {
    const clean = live.text.replace(/\b[\w-]+:/g, " ").trim() || live.text;
    const sort = every.sort === "pushed" ? "&sort=updated" : every.sort === "stars" ? "&sort=stars" : "";
    const r = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(clean + (live.scope === "rust" ? " language:rust" : live.lang ? ` language:"${live.lang}"` : ""))}${sort}&per_page=50&page=${page}`);
    if (r.status === 403 || r.status === 429) {
      const s = Math.max(5, Math.ceil(Number(r.headers.get("x-ratelimit-reset")) - Date.now() / 1000) || 60);
      throw new Error(`GitHub giới hạn số lượt tìm mỗi phút. Thử lại sau khoảng ${Math.min(s, 60)} giây.`);
    }
    if (!r.ok) throw new Error("GitHub không nhận từ khóa này. Thử từ khóa khác.");
    const d = await r.json();
    if (live !== every.live) return;
    live.total = d.total_count; live.page = page;
    // Repo mới, nhiều sao mà không ai fork: dấu hiệu bơm sao, thường là hàng mạo danh.
    const real = d.items.filter(x => !(x.stargazers_count >= 150 && x.forks_count <= 1 && Date.now() - Date.parse(x.created_at) < 90 * 864e5));
    live.hidden = (live.hidden ?? 0) + d.items.length - real.length;
    live.rows.push(...real.map(x => ({ repo: x.full_name, stars: x.stargazers_count, desc: (x.description ?? "").slice(0, 180), lang: x.language ?? "", pushed: x.pushed_at.slice(0, 10), created: x.created_at.slice(0, 10), dead: x.archived, live: true })).filter(safeRepo));
    const mine = myApps(), canMore = page * 50 < Math.min(live.total, 1000) && d.items.length;
    out.innerHTML = `<div class="rank-head"><h2>${full(live.total)} kết quả trực tiếp cho “${esc(live.text)}”</h2><p>Tìm trên ${live.scope === "rust" ? "mọi repo Rust" : live.lang ? `mọi repo ${esc(live.lang)}` : "mọi repo"} công khai của GitHub, ngay lúc này.${live.total > 1000 ? " GitHub chỉ cho xem 1.000 kết quả đầu." : ""}${live.hidden ? ` Đã ẩn ${live.hidden} repo có dấu hiệu bơm sao.` : ""}</p></div>` +
      (live.rows.length ? `<ol class="ranks">${live.rows.map(x => rowHtml(x, mine, every.sort)).join("")}</ol>${canMore ? '<button class="btn more" type="button" data-live>Xem thêm kết quả trực tiếp</button>' : ""}` : '<div class="empty"><p>Không tìm thấy repo nào.</p></div>');
  } catch (e) {
    const msg = e instanceof TypeError ? "Không kết nối được tới GitHub. Kiểm tra mạng rồi thử lại." : e.message;
    out.querySelector(".fail")?.remove();
    if (page === 1) out.innerHTML = `<div class="empty"><p>${esc(msg)}</p></div>`; else out.insertAdjacentHTML("beforeend", `<p class="warn fail">${esc(msg)}</p>`);
  } finally { btn.disabled = false; }
}
let typing;
$("a-lang").addEventListener("change", e => { every.lang = e.target.value; every.show = 50; every.live = null; $("a-live").innerHTML = ""; renderAll(); });
$("a-q").addEventListener("input", e => { clearTimeout(typing); typing = setTimeout(() => { every.q = e.target.value; every.show = 50; if (every.live && every.live.text !== every.q.trim()) { every.live = null; $("a-live").innerHTML = ""; } renderAll(); }, 250); });
$("a-form").addEventListener("submit", e => { e.preventDefault(); clearTimeout(typing); every.q = $("a-q").value; renderAll(); liveSearch(1); });
$("all").addEventListener("click", e => {
  const b = e.target.closest("[data-ascope], [data-asort], [data-grow], [data-live]"); if (!b) return;
  if (b.dataset.live != null) return liveSearch(every.live.page + 1);
  if (b.dataset.grow != null) { every.show += 100; return renderAll(); }
  if (b.dataset.ascope) every.scope = b.dataset.ascope; else every.sort = b.dataset.asort;
  every.show = 50; every.live = null; $("a-live").innerHTML = ""; renderAll();
});

function useRank(d) {
  if (!d.rust?.stars || !d.all?.stars || (rank.data && !(d.generated > rank.data.generated))) return;
  rank.data = d; renderRank(); checkStale();
}
let asked = false;   // đã hỏi xong bản mới nhất trên GitHub, dù được hay không
function checkStale() {
  // Kho app cập nhật khoảng mỗi giờ, hai mục còn lại khoảng 6 tiếng một lần.
  // Bản kèm theo web có thể cũ vài ngày. Phải chờ hỏi xong GitHub mới xét cũ hay mới, không thì dòng báo lóe lên rồi mất và đẩy cả trang nhảy.
  const [t, limit, pace] = !$("rank").hidden ? [rank.done && rank.data?.generated, 24, "6 tiếng một lần"] : !$("all").hidden ? [every.meta?.generated, 24, "6 tiếng một lần"] : [asked && loadedAt, 8, "khoảng mỗi giờ"];
  const h = t ? (Date.now() - Date.parse(t)) / 36e5 : 0;
  $("stale").hidden = !(h > limit);
  if (h > limit) $("stale").textContent = `Số liệu trang này đang cũ: lần cập nhật gần nhất là ${when(t)}, cách đây ${h < 48 ? Math.floor(h) + " giờ" : Math.floor(h / 24) + " ngày"}. Bình thường trang cập nhật ${pace}.`;
}
setInterval(checkStale, 6e5);
function showView() {
  const on = location.hash === "#xep-hang", onAll = location.hash === "#tat-ca";
  for (const el of [$("hero"), document.querySelector(".bar"), document.querySelector(".filters"), $("results")]) el.hidden = on || onAll;
  $("rank").hidden = !on; $("all").hidden = !onAll; delete document.documentElement.dataset.neo;
  $("v-kho").toggleAttribute("aria-current", !on && !onAll); $("v-rank").toggleAttribute("aria-current", on || onAll);
  if (on && !rank.asked) {
    rank.asked = true;
    Promise.allSettled([load("/ranking.json", useRank), load(REMOTE + "ranking.json", useRank)]).then(() => { rank.done = true; if (!rank.data) { rank.failed = true; renderRank(); } checkStale(); });
  }
  const now = document.querySelector(".menu [aria-current]"); now.parentNode.scrollLeft = now.offsetLeft - 60;
  syncHome();
  if (on || onAll) loadVi();
  if (onAll && !every.asked) { every.asked = true; startAll(); }
  renderRank(); renderAll(); checkStale();
}
$("rank").addEventListener("click", e => {
  const b = e.target.closest("[data-scope], [data-board]"); if (!b) return;
  if (b.dataset.scope) rank.scope = b.dataset.scope; else rank.board = b.dataset.board;
  renderRank();
});
window.addEventListener("hashchange", showView);
showView();

// Danh sách đã dựng sẵn trong trang nên người xem thấy app ngay, không phải chờ tải số liệu.
// Bản kèm theo trang hiện trước, bản mới nhất trên GitHub thay vào nếu mới hơn.
Promise.allSettled([load("/data.json", useData), load(REMOTE + "data.json", d => {
  // Chỉ so bản mới bằng số liệu lấy từ GitHub: bản kèm theo web có thể cũ vài ngày, so với nó sẽ báo nhầm.
  for (const a of Goi.fresh(latest = d)) hot.add(a.repo);
  useData(d); if (hot.size) { renderChips(); render(); }
})]).then(() => {
  asked = true; checkStale();
  if (!APPS.length) { $("stale").hidden = false; $("stale").textContent = "Không tải được số liệu mới nên ô tìm và bộ lọc chưa dùng được. Kiểm tra mạng rồi tải lại trang."; }
});
