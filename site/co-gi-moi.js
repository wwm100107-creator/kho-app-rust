// Trang "Có gì mới": app vừa ra bản mới, app mới vào kho. Hai đoạn ICONS và TILE do scripts/pages.mjs chèn vào, đừng sửa tay.
(async () => {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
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
  const $ = id => document.getElementById(id), { raw } = JSON.parse($("cau-hinh").textContent);
  const read = u => fetch(u, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });

  /*DUNG*/
  // Đoạn này scripts/pages.mjs cũng chạy, để dựng sẵn danh sách vào trang: Google đọc được, và trang không nhảy khi số liệu về.
  // Có múi giờ (gio) nghĩa là đang dựng sẵn: chỉ ghi ngày giờ, vì "hôm nay" hay "3 giờ trước" sẽ sai ngay khi trang cũ đi.
  const lam = (now, gio) => {
  const DAY = 864e5, midnight = t => new Date(t).setHours(0, 0, 0, 0), ago = t => gio ? 9 : Math.round((midnight(now) - midnight(t)) / DAY);
  const dm = t => new Date(t).toLocaleDateString("vi-VN", { ...gio, day: "2-digit", month: "2-digit" }).replace("-", "/");
  const dayName = t => { const n = ago(t); return n <= 0 ? "Hôm nay" : n === 1 ? "Hôm qua" : `${new Date(t).toLocaleDateString("vi-VN", { ...gio, weekday: "long" })}, ${dm(t)}`; };
  const clock = t => { const h = gio ? 99 : Math.floor((now - t) / 36e5); return h < 1 ? "Vừa xong" : h < 24 ? `${h} giờ trước` : new Date(t).toLocaleTimeString("vi-VN", { ...gio, hour: "2-digit", minute: "2-digit" }); };
  const cut = v => v.length > 26 ? v.slice(0, 25) + "…" : v, tag = a => `${a.url}/releases/tag/${encodeURIComponent(a.version)}`;
  const ver = a => `<span class="ver">${a.prev && a.prev !== a.version ? `<span>${esc(cut(a.prev))} →</span> ` : ""}<b>${esc(cut(a.version))}</b></span>`;
  const row = (a, when, hot) => `<li class="line ra">${icon(a, "sm")}<div><a class="t" href="/app/${a.page}/">${esc(a.name)}</a>${ver(a)}${hot ? '<span class="new hot">Chưa xem</span>' : ""}<p>${esc(a.desc)}</p></div><div class="luc"><span>${when}</span>${a.url.includes("//github.com/") ? `<a href="${esc(tag(a))}" target="_blank" rel="noopener" aria-label="Xem thay đổi của ${esc(a.name)} trên GitHub">Thay đổi gì?</a>` : ""}</div></li>`;
  // Bản mới, xếp theo ngày
  const newest = apps => apps.filter(a => a.released && a.version && now - Date.parse(a.released) < 30 * DAY).sort((x, y) => y.released.localeCompare(x.released));
  const byDay = (fit, show) => {
    const days = new Map(); for (const a of fit.slice(0, show)) { const t = Date.parse(a.released), k = dayName(t); days.set(k, [...(days.get(k) ?? []), row(a, clock(t))]); }
    return fit.length ? [...days].map(([k, l]) => `<section class="ngay"><h2>${esc(k)}</h2><ul class="ranks ds">${l.join("")}</ul></section>`).join("") + (fit.length > show ? `<button class="btn" type="button" id="them">Xem thêm ${Math.min(40, fit.length - show)} app</button>` : "")
      : '<div class="empty"><p>Chưa có bản mới nào trong 30 ngày qua.</p></div>';
  };
  // Cột phải: app mới vào kho, dự án vừa ra đời
  const small = (a, t) => `<li class="line">${icon(a, "sm")}<div><a class="t" href="/app/${a.page}/">${esc(a.name)}</a><p>${esc(a.desc)}</p><span class="size">${t}</span></div></li>`, vn = s => s.split("-").reverse().join("/");
  const side = apps => {
    const come = apps.filter(a => a.added && now - Date.parse(a.added) < 60 * DAY).sort((x, y) => y.added.localeCompare(x.added)), born = apps.filter(a => a.created && now - Date.parse(a.created) < 180 * DAY).sort((x, y) => y.created.localeCompare(x.created));
    return (come.length ? `<section class="side"><h2>Mới vào kho</h2><ul class="plain">${come.slice(0, 8).map(a => small(a, "Thêm ngày " + vn(a.added))).join("")}</ul></section>` : "")
      + (born.length ? `<section class="side"><h2>Dự án vừa ra đời</h2><p class="note">Tạo chưa tới 6 tháng, nên thử trước khi dùng cho việc quan trọng.</p><ul class="plain">${born.slice(0, 7).map(a => small(a, "Bắt đầu từ " + vn(a.created))).join("")}</ul></section>` : "");
  };
  const stamp = t => `Số liệu lúc ${new Date(t).toLocaleString("vi-VN", { ...gio, hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" })}, tự làm mới khoảng mỗi giờ.`;
  const tip = '<p class="tip">Lưu app bằng biểu tượng dấu trang trên thẻ app. Lần sau app đó ra bản mới, bạn sẽ thấy ngay ở đây và ở nút “Đã lưu” ngoài trang chủ.</p>';
  return { ago, dayName, row, newest, byDay, side, stamp, tip };
  };
  /*END-DUNG*/

  const now = Date.now(), { ago, dayName, row, newest, byDay, side, stamp, tip } = lam(now); let apps = [], list = [], at = "", hot = new Set();
  // App đã lưu. Lúc đang tải, app.css chừa sẵn chỗ theo số app đã lưu (data-luu do mau.js ghi), vẽ xong thì bỏ.
  const held = document.documentElement.dataset;
  function drawMine() {
  delete held.luu;
  const favs = Goi.favs(), mine = apps.filter(a => favs.has(a.repo) && a.version).sort((x, y) => hot.has(y.repo) - hot.has(x.repo) || (y.released ?? "").localeCompare(x.released ?? ""));
  $("cua-toi").innerHTML = mine.length ? `<h2>App bạn đã lưu${hot.size ? `: ${hot.size} app có bản mới` : ""}</h2><ul class="ranks ds">${mine.slice(0, 12).map(a => row(a, a.released ? (ago(Date.parse(a.released)) < 2 ? dayName(Date.parse(a.released)) : new Date(a.released).toLocaleDateString("vi-VN")) : "", hot.has(a.repo))).join("")}</ul>` : tip;
  }

  let kind = "gui", show = 40;
  const KINDS = { all: () => true, gui: a => a.kind === "gui", cli: a => a.kind === "cli" };
  function draw() {
    document.querySelectorAll("#loc button").forEach(b => b.setAttribute("aria-pressed", b.dataset.loc === kind));
    if (at) $("ban-moi").innerHTML = byDay(list.filter(KINDS[kind]), show);   // số liệu chưa về thì giữ danh sách dựng sẵn
  }
  $("loc").addEventListener("click", e => { const b = e.target.closest("[data-loc]"); if (b) { kind = b.dataset.loc; show = 40; draw(); } });
  $("ban-moi").addEventListener("click", e => { if (e.target.id !== "them") return; const n = show; show += 40; draw(); $("ban-moi").querySelectorAll("a.t")[n]?.focus({ preventScroll: true }); });

  // Danh sách dựng sẵn hiện ngay. Số liệu đi kèm web về thì đổi sang "hôm nay", "3 giờ trước", rồi thay bằng bản mới hơn trên GitHub khi tải xong.
  // Chỉ bản GitHub mới dùng để biết app đã lưu có gì chưa xem, vì bản đi kèm có thể cũ vài ngày.
  function use(d, live) {
    if (!Array.isArray(d.apps)) return;
    if (live) hot = new Set(Goi.fresh(d, true).map(a => a.repo));
    if (!(d.generated > at)) { if (hot.size) drawMine(); return; }
    at = d.generated; apps = d.apps.filter(a => /^https:\/\//.test(a.url) && /^[a-z0-9-]+$/.test(a.page) && !a.archived).map(a => ({ ...a, name: window.DESC && a.nameEn || a.name, desc: window.DESC ? DESC[a.page] ?? a.about ?? "" : a.desc })); list = newest(apps); drawMine(); draw(); $("ben").innerHTML = side(apps); $("luc").textContent = stamp(d.generated);
  }
  await Promise.allSettled([read("/data.json").then(d => use(d)), read(raw).then(d => use(d, true))]);
  if (!at) { delete held.luu; $("loc").hidden = true; $("ban-moi").insertAdjacentHTML("afterbegin", '<p class="tip">Không tải được số liệu mới, dưới đây là danh sách lưu sẵn. Kiểm tra mạng rồi tải lại trang nhé.</p>'); }
})();
