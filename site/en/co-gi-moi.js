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
  const lam = (now, gio) => {
  const DAY = 864e5, midnight = t => new Date(t).setHours(0, 0, 0, 0), ago = t => gio ? 9 : Math.round((midnight(now) - midnight(t)) / DAY);
  const dm = t => new Date(t).toLocaleDateString("en-GB", { ...gio, day: "numeric", month: "short" });
  const dayName = t => { const n = ago(t); return n <= 0 ? "Today" : n === 1 ? "Yesterday" : `${new Date(t).toLocaleDateString("en-GB", { ...gio, weekday: "long" })}, ${dm(t)}`; };
  const clock = t => { const h = gio ? 99 : Math.floor((now - t) / 36e5); return h < 1 ? "Just now" : h < 24 ? `${h} ${h === 1 ? "hour" : "hours"} ago` : new Date(t).toLocaleTimeString("en-GB", { ...gio, hour: "2-digit", minute: "2-digit" }); };
  const cut = v => v.length > 26 ? v.slice(0, 25) + "…" : v, tag = a => `${a.url}/releases/tag/${encodeURIComponent(a.version)}`;
  const ver = a => `<span class="ver">${a.prev && a.prev !== a.version ? `<span>${esc(cut(a.prev))} →</span> ` : ""}<b>${esc(cut(a.version))}</b></span>`;
  const row = (a, when, hot) => `<li class="line ra">${icon(a, "sm")}<div><a class="t" href="/en/app/${a.page}/">${esc(a.name)}</a>${ver(a)}${hot ? '<span class="new hot">Unseen</span>' : ""}<p>${esc(a.desc)}</p></div><div class="luc"><span>${when}</span>${a.url.includes("//github.com/") ? `<a href="${esc(tag(a))}" target="_blank" rel="noopener" aria-label="See what changed in ${esc(a.name)} on GitHub">What changed?</a>` : ""}</div></li>`;
  const newest = apps => apps.filter(a => a.released && a.version && now - Date.parse(a.released) < 30 * DAY).sort((x, y) => y.released.localeCompare(x.released));
  const byDay = (fit, show) => {
    const days = new Map(); for (const a of fit.slice(0, show)) { const t = Date.parse(a.released), k = dayName(t); days.set(k, [...(days.get(k) ?? []), row(a, clock(t))]); }
    return fit.length ? [...days].map(([k, l]) => `<section class="ngay"><h2>${esc(k)}</h2><ul class="ranks ds">${l.join("")}</ul></section>`).join("") + (fit.length > show ? `<button class="btn" type="button" id="them">Show ${Math.min(40, fit.length - show)} more</button>` : "")
      : '<div class="empty"><p>No new releases in the last 30 days.</p></div>';
  };
  const small = (a, t) => `<li class="line">${icon(a, "sm")}<div><a class="t" href="/en/app/${a.page}/">${esc(a.name)}</a><p>${esc(a.desc)}</p><span class="size">${t}</span></div></li>`, vn = s => new Date(s + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const side = apps => {
    const come = apps.filter(a => a.added && now - Date.parse(a.added) < 60 * DAY).sort((x, y) => y.added.localeCompare(x.added)), born = apps.filter(a => a.created && now - Date.parse(a.created) < 180 * DAY).sort((x, y) => y.created.localeCompare(x.created));
    return (come.length ? `<section class="side"><h2>New to the list</h2><ul class="plain">${come.slice(0, 8).map(a => small(a, "Added " + vn(a.added))).join("")}</ul></section>` : "")
      + (born.length ? `<section class="side"><h2>Brand-new projects</h2><p class="note">Less than 6 months old. Test them before using them for important work.</p><ul class="plain">${born.slice(0, 7).map(a => small(a, "Started " + vn(a.created))).join("")}</ul></section>` : "");
  };
  const stamp = t => `Figures from ${new Date(t).toLocaleString("en-GB", { ...gio, hour: "2-digit", minute: "2-digit", day: "numeric", month: "short", year: "numeric" })}, refreshed about every hour.`;
  const tip = '<p class="tip">Save apps with the bookmark on their cards. When one gets a new version, you’ll see it here and on the “Saved” button on the home page.</p>';
  return { ago, dayName, row, newest, byDay, side, stamp, tip };
  };
  /*END-DUNG*/

  const now = Date.now(), { ago, dayName, row, newest, byDay, side, stamp, tip } = lam(now); let apps = [], list = [], at = "", hot = new Set();
  const held = document.documentElement.dataset;
  function drawMine() {
  delete held.luu;
  const favs = Goi.favs(), mine = apps.filter(a => favs.has(a.repo) && a.version).sort((x, y) => hot.has(y.repo) - hot.has(x.repo) || (y.released ?? "").localeCompare(x.released ?? ""));
  $("cua-toi").innerHTML = mine.length ? `<h2>Your saved apps${hot.size ? `: ${hot.size} with a new version` : ""}</h2><ul class="ranks ds">${mine.slice(0, 12).map(a => row(a, a.released ? (ago(Date.parse(a.released)) < 2 ? dayName(Date.parse(a.released)) : new Date(a.released).toLocaleDateString("en-GB")) : "", hot.has(a.repo))).join("")}</ul>` : tip;
  }

  let kind = "gui", show = 40;
  const KINDS = { all: () => true, gui: a => a.kind === "gui", cli: a => a.kind === "cli" };
  function draw() {
    document.querySelectorAll("#loc button").forEach(b => b.setAttribute("aria-pressed", b.dataset.loc === kind));
    if (at) $("ban-moi").innerHTML = byDay(list.filter(KINDS[kind]), show);
  }
  $("loc").addEventListener("click", e => { const b = e.target.closest("[data-loc]"); if (b) { kind = b.dataset.loc; show = 40; draw(); } });
  $("ban-moi").addEventListener("click", e => { if (e.target.id !== "them") return; const n = show; show += 40; draw(); $("ban-moi").querySelectorAll("a.t")[n]?.focus({ preventScroll: true }); });
  function use(d, live) {
    if (!Array.isArray(d.apps)) return;
    if (live) hot = new Set(Goi.fresh(d, true).map(a => a.repo));
    if (!(d.generated > at)) { if (hot.size) drawMine(); return; }
    at = d.generated; apps = d.apps.filter(a => /^https:\/\//.test(a.url) && /^[a-z0-9-]+$/.test(a.page) && !a.archived).map(a => ({ ...a, name: window.DESC && a.nameEn || a.name, desc: window.DESC ? DESC[a.page] ?? a.about ?? "" : a.desc })); list = newest(apps); drawMine(); draw(); $("ben").innerHTML = side(apps); $("luc").textContent = stamp(d.generated);
  }
  await Promise.allSettled([read("/data.json").then(d => use(d)), read(raw).then(d => use(d, true))]);
  if (!at) { delete held.luu; $("loc").hidden = true; $("ban-moi").insertAdjacentHTML("afterbegin", '<p class="tip">Couldn’t load the latest data, so this is the saved list. Check your connection and reload.</p>'); }
})();
