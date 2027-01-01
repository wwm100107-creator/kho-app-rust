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
  const $ = id => document.getElementById(id), { raw } = JSON.parse($("cau-hinh").textContent), MAX = 3, UA = navigator.userAgent;
  const MINE = /Android|iPhone|iPad/.test(UA) ? "dl" : /Mac OS X/.test(UA) ? "mac" : /Linux|X11/.test(UA) ? "linux" : "dl", OS = { dl: "Windows", mac: "macOS", linux: "Linux" };
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"), full = n => n.toLocaleString("en-US"), day = s => new Date(s + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const mb = n => n >= 1e6 ? `${Math.round(n / 1e6)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`, okDl = d => /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\//.test(d?.url ?? "");
  const KIND = { gui: "Graphical app", cli: "Command-line tool", server: "Server software", lib: "Library for developers", os: "Operating system, firmware" };
  const read = u => fetch(u, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  let at = "", by = new Map(), bai = {}, chosen = [];
  const hash = () => [...new Set(location.hash.slice(1).replace(/%2C/gi, ",").split(","))].filter(k => /^[a-z0-9-]+$/.test(k)).slice(0, MAX);

  const about = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
  const best = (vals, low) => { const have = vals.filter(v => v != null); if (have.length < 2) return -1; const m = low ? Math.min(...have) : Math.max(...have); return vals.filter(v => v === m).length === 1 ? vals.indexOf(m) : -1; };
  const row = (label, cells, win = -1, tag = "", none = "Unknown") => cells.some(Boolean) ? `<tr><th scope="row">${label}</th>${cells.map((c, i) => `<td>${c || `<span class="muted">${none}</span>`}${i === win ? ` <span class="nhat">${tag}</span>` : ""}</td>`).join("")}</tr>` : "";
  const list = l => l?.length ? `<ul>${l.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  function table(l) {
    const sizes = l.map(a => okDl(a[MINE]) ? a[MINE].size : null), stars = l.map(a => a.stars ?? null), pace = l.map(a => bai[a.page]?.t ?? null), fresh = l.map(a => a.updated ? Date.parse(a.updated) : null), age = l.map(a => a.created ? Date.parse(a.created) : null);
    return `<div class="ss-khung" tabindex="0" role="region" aria-label="Comparison table"><table class="ss" style="--n:${l.length}"><thead><tr><td></td>${l.map(a => { const k = [MINE, "dl", "mac", "linux"].find(k => okDl(a[k]));
      return `<th scope="col">${icon(a, "mid")}<a class="ten" href="/en/app/${a.page}/">${esc(a.name)}</a><p>${esc(a.desc)}</p><div class="acts">${k ? `<a class="btn main" href="${esc(a[k].url)}" rel="noopener">${k === MINE ? "Download" : "For " + OS[k]}</a>` : `<a class="btn" href="/en/app/${a.page}/">How to install</a>`}<button class="linkbtn" type="button" data-bo="${a.page}" aria-label="Remove ${esc(a.name)} from the table">Remove</button></div></th>`; }).join("")}</tr></thead><tbody>
      ${row("Good for", l.map(a => esc(bai[a.page]?.h)))}${row("Strengths", l.map(a => list(bai[a.page]?.g)))}${row("Keep in mind", l.map(a => (a.archived ? "<p><b>This project is no longer developed.</b></p>" : "") + list(bai[a.page]?.n)))}
      ${row("Type", l.map(a => KIND[a.kind] ?? ""))}${row("Runs on", l.map(a => esc((a.os ?? []).join(", "))))}${window.DESC ? "" : row("Vietnamese interface", l.map(a => a.viet === 2 ? "Yes" : a.viet ? "Yes, partly translated" : a.kind === "gui" ? "Not found" : ""), -1, "", "No interface")}
      ${row(`Download for ${OS[MINE]}`, sizes.map(s => s ? mb(s) : ""), best(sizes, true), "smallest", "No file")}
      ${row("GitHub stars", stars.map(s => s == null ? "" : full(s)), best(stars), "most")}${row("Star growth", pace.map(t => t == null ? "" : t > 0 ? `About ${full(about(t))} a month` : "Almost none"), best(pace), "fastest")}
      ${row("Last updated", l.map(a => a.updated ? day(a.updated) : ""), best(fresh), "newest")}${row("Version", l.map(a => a.version ? `${esc(a.version.slice(0, 40))}${a.released ? `, released ${day(a.released.slice(0, 10))}` : ""}` : ""))}
      ${row("Started", l.map(a => a.created ? day(a.created) : ""), best(age, true), "oldest")}${row("License", l.map(a => esc(a.license)))}
    </tbody></table></div>`;
  }
  const chip = (a, act) => `<button class="pill" type="button" data-${act}="${a.page}">${icon(a, "xs")}${esc(a.name)}</button>`;
  function draw() {
    if (!at) return;
    const l = chosen.map(k => by.get(k)).filter(Boolean), q = norm($("ss-tim").value.trim()), full3 = l.length >= MAX;
    history.replaceState(null, "", l.length ? "#" + l.map(a => a.page).join(",") : location.pathname); delete document.documentElement.dataset.neo;
    $("ss-mau").hidden = l.length > 0; $("ss-tim").disabled = full3; $("ss-tim").placeholder = full3 ? "3 apps chosen; remove one to swap" : l.length ? "Add an app to compare" : "Type an app name, e.g. Zed";
    const hit = q && !full3 ? [...by.values()].filter(a => !chosen.includes(a.page)).map(a => { const n = norm(a.name); return { a, s: n === q ? 4 : n.startsWith(q) ? 3 : n.includes(q) ? 2 : norm(a.desc).includes(q) ? 1 : 0 }; }).filter(x => x.s).sort((x, y) => y.s - x.s || (y.a.stars ?? 0) - (x.a.stars ?? 0)).slice(0, 6).map(x => x.a) : [];
    const near = !q && l.length && !full3 ? [...new Set(l.flatMap(a => bai[a.page]?.s ?? []))].filter(k => !chosen.includes(k) && by.has(k)).slice(0, 5).map(k => by.get(k)) : [];
    $("ss-ra").innerHTML = hit.length ? hit.map(a => chip(a, "them")).join("") : q && !full3 ? '<span class="muted">No app by that name in the list.</span>' : near.length ? `<span class="muted">Suggestions:</span>${near.map(a => chip(a, "them")).join("")}` : "";
    $("ss-bang").innerHTML = l.length ? table(l) + (l.length === 1 ? '<p class="tip">Add at least one more app to compare.</p>' : '<p class="note">Strengths and drawbacks are put together from project documentation, not hands-on tests. Star growth is the average since October 2025, or since creation for newer projects.</p><div class="acts"><button class="btn dark" type="button" id="ss-link">Copy comparison link</button><button class="btn" type="button" id="ss-xoa">Compare other apps</button></div>') : "";
  }
  const add = k => { if (chosen.length < MAX && !chosen.includes(k)) chosen.push(k); $("ss-tim").value = ""; draw(); };
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-them], [data-bo], #ss-link, #ss-xoa"); if (!b) return;
    if (b.dataset.them) { add(b.dataset.them); if (!$("ss-tim").disabled) $("ss-tim").focus({ preventScroll: true }); }
    else if (b.dataset.bo) { chosen = chosen.filter(k => k !== b.dataset.bo); draw(); $("ss-tim").focus({ preventScroll: true }); }
    else if (b.id === "ss-xoa") { chosen = []; draw(); $("ss-tim").focus(); }
    else { try { await navigator.clipboard.writeText(location.href); b.textContent = "Link copied"; } catch { b.textContent = "Copy it from the address bar"; } setTimeout(() => { b.textContent = "Copy comparison link"; }, 2500); }
  });
  $("ss-tim").addEventListener("input", draw);
  $("ss-tim").addEventListener("keydown", e => { const f = $("ss-ra").querySelector("[data-them]"); if (e.key === "Enter" && f && e.target.value.trim()) { e.preventDefault(); add(f.dataset.them); } });
  addEventListener("hashchange", () => { chosen = hash(); draw(); scrollTo(0, 0); });
  const use = d => { if (Array.isArray(d.apps) && d.generated > at) { at = d.generated; by = new Map(d.apps.filter(a => /^https:\/\//.test(a.url) && /^[a-z0-9-]+$/.test(a.page)).map(a => [a.page, { ...a, name: window.DESC && a.nameEn || a.name, desc: window.DESC ? DESC[a.page] ?? a.about ?? "" : a.desc }])); draw(); } };
  chosen = hash();
  const kem = read("/en/bai.json").then(d => { bai = d; }).catch(() => {  }), ve = d => kem.then(() => use(d));
  await Promise.allSettled([read("/data.json").then(ve), read(raw).then(ve)]);
  if (!at) delete document.documentElement.dataset.neo, $("ss-bang").innerHTML = '<div class="empty"><p>Couldn’t load the data. Check your connection and reload.</p></div>';
})();
