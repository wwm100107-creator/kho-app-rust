(function (root) {
  const TEXT = `
note taking|note,notes,note taking,notebook,write things down|note,note taking,notebook,notepad
sticky notes|sticky note,post it,*pin a note,*notes on my screen|sticky note
handwriting|handwriting,handwritten,stylus,*write by hand,pen tablet|handwriting,handwritten,stylus
to-do list|to do,todo,to do list,task list,tasks,task manager app,*things to do|todo,to do,task management,kanban,todo list
calendar|calendar,schedule,timetable,agenda|calendar,schedule,agenda
reminders|reminder,remind me,alarm|reminder,remind,alarm
focus|focus,pomodoro,timer,*stop getting distracted,concentrate|pomodoro,focus timer,timer
screen time|screen time,time tracker,app usage,how long you use,*how long i use,time spent|screen time,time tracker,time tracking,app usage
vocabulary|vocabulary,flashcard,memorize,learn a language,learn languages,learning languages,spaced repetition,*remember words|flashcard,spaced repetition,vocabulary,language learning,anki
dictionary|dictionary,look up words|dictionary
translation|translate,translation,translator|translate,translator,translation
grammar check|grammar,spelling,spell check,proofread|grammar,spell checker,spellcheck,proofread
reading e-books|ebook,e book,epub,read books|ebook,epub,e reader,book reader
reading comics|read comics,read manga,comic reader|comic reader,manga reader,comic viewer,cbz
comics|comic,manga,webtoon|manga,comic,webtoon
news|news,rss,feed reader|rss,news reader,feed reader
PDF|pdf|pdf
file conversion|convert,converter,conversion,*to pdf,*to mp3,*to mp4,*to word|convert,converter,conversion
word documents|word document,docx,word processor,write documents,*word file|docx,word processor,document editor,office suite,rich text
spreadsheets|spreadsheet,excel,xlsx|spreadsheet,excel,xlsx
presentations|presentation,slide,slides,powerpoint|presentation,slide,powerpoint,pptx
photo editing|edit photo,edit photos,photo editing,photo editor,image editor,photoshop,crop photos,edit pictures,edit images|photo editor,image editor,photo editing,image editing,image manipulation,raw photo
image compression|compress images,compress photos,shrink images,smaller images,optimize images,image compression|image compression,image optimizer,compress image,png optimizer
photo viewing|view photos,photo gallery,photo library,organize photos,image viewer,organise photos,manage photos,photo manager,*find photos,*find old photos,*old photos,*google photos|image viewer,photo viewer,photo gallery,photo management,photo library,photo organizer
drawing|draw,drawing,paint,sketch,whiteboard|drawing,painting,paint,sketch,whiteboard
graphic design|graphic design,design,logo,banner,flyer,vector|graphic design,vector graphics,vector editor,design tool,desktop publishing,ui design
3D from photos|*photos to 3d,*photo to 3d,*3d from photos,gaussian splatting,photogrammetry|gaussian splatting,photogrammetry,3d reconstruction
CAD and 3D|cad,*floor plan,*floor plans,*floor plan drawing,technical drawing,3d model,3d modeling,3d|cad,3d modeling,3d modelling,3d model
screenshots|screenshot,screen capture,capture my screen|screenshot,screen capture
annotating screenshots|annotate,arrows on screenshots,draw on screenshots,mark up images|screenshot annotation,image annotation,annotate screenshot,screen annotation,annotation tool
screen recording|record my screen,record screen,screen recording,screen recorder,screencast|screen recorder,screen recording,record screen,screencast
video editing|edit video,edit videos,video editing,video editor,cut video,trim video,join videos,capcut,premiere|video editor,video editing,trim video,cut video,nle
video stabilization|stabilize video,shaky video,shaky footage,stabilization,stabilize|video stabilization,stabilization,gyroscope
watching video|watch movies,watch videos,video player,media player,play videos|video player,media player,movie,iptv
audio editing|edit audio,audio editor,record audio,make music,music production,cut audio|audio editor,daw,audio recording,audio recorder,music production,synthesizer
music|listen to music,music player,play music,music,spotify|music player,audio player,music client,spotify,spotify client,mp3 player
YouTube|youtube|youtube
podcasts|podcast|podcast
voice changing|change my voice,voice changer,*sound like|voice changer,voice conversion
voice typing|voice typing,dictation,dictate,type by voice,type with my voice,speech to text,talk instead of typing,*speak instead of typing|speech to text,dictation,voice typing,voice input
transcription|transcribe,transcription,transcript,subtitle,subtitles,*audio to text,*video to text,*recording to text|transcription,transcribe,subtitle,whisper
text to speech|text to speech,read aloud,read out loud|text to speech,tts
meetings|meeting,meetings,meeting notes,minutes|meeting
text recognition|ocr,text from image,text from images,scan documents|ocr,text recognition,document scanner
QR codes|qr code,qr,barcode|qr code,qrcode,barcode
remote control|remote control,remote desktop,teamviewer,anydesk,remote access,*control my computer,*control another computer,*from another computer,*my home computer,*my mom's computer,*help my parents,*mom s computer,*dad s computer,*from far away|remote desktop,remote control,remote access
connecting over ssh|ssh,sftp,*putty,*termius,*manage servers|ssh client,sftp client,sftp,terminal manager,ssh manager
sending files|send files,send file,file transfer,transfer files,share files,file sharing,airdrop,*send photos,*move photos,*photos from my phone,*to my phone|file transfer,file sharing,send file,airdrop,share file,transfer file
downloading files|download files,download manager,downloader,download faster,idm|download manager,downloader,download accelerator
downloading videos|download videos,download video,video downloader,download youtube,save videos|video downloader,youtube dl,yt dlp,youtube downloader
torrents|torrent,bittorrent|torrent,bittorrent
duplicate files|duplicate,duplicates,duplicate files,duplicate photos,same photos,similar photos|duplicate file,duplicate finder,find duplicate,duplicate image,duplicate photo,similar image|duplicate code,code duplicate,code duplication,copy paste detector,code clone
disk cleanup|clean up,clean my computer,free up space,free space,disk cleaner,cleaner,junk files,*disk full,*disk is full,*drive is full,*drive full,*running out of space,*c drive|disk cleaner,disk cleanup,cleaner,clean up,junk file,free up space,cleanup
disk usage|disk usage,disk space,what takes up space,*taking up space,*which folder,*using space|disk usage,disk space,disk analyzer
uninstalling apps|uninstall,remove apps,bloatware,preinstalled apps|uninstall,uninstaller,debloat,bloatware
file management|file manager,manage files,file explorer,organize files,browse files|file manager,file explorer,file browser
finding files|find files,find a file,search files,file search|file search,find file,search file,fuzzy finder
batch renaming|rename files,batch rename,bulk rename|batch rename,bulk rename,rename file,renamer
comparing files|compare files,compare code,diff,diffs,compare text,*compare two files|diff,compare file
searching inside files|search inside files,*search text in,*find text in,grep|grep,search text,full text search in files,search tool
compressing files|zip,unzip,extract files,compress files,archive,7z,rar|archive manager,unzip,zip,archiver,7z
backup|backup,back up,backups|backup
file recovery|recover files,file recovery,data recovery,undelete,deleted files|data recovery,undelete,file recovery
file encryption|encrypt,encryption,encrypt files,lock files,*password protect|file encryption,encrypt file,encryption tool
passwords|password,passwords,password manager|password manager,password vault,password
two-factor codes|two factor,2fa,otp,authenticator|2fa,totp,authenticator
VPN|vpn|vpn,wireguard
proxy|proxy,bypass firewall|proxy client,clash,v2ray,shadowsocks
ad blocking|block ads,ad blocker,ad blocking|ad blocker,adblock,ad blocking
blocking websites|block websites,block sites,parental control,kids,children,block social media|parental control,website blocker,site blocker,content filter,dns filter
firewall|firewall|firewall
virus scanning|virus,malware,antivirus,scan for viruses|antivirus,malware scanner,virus scanner
network monitoring|network monitor,monitor network,*where my computer connects,*what my computer sends,network traffic,which app uses the network,*using my bandwidth,bandwidth|network monitor,network monitoring,traffic monitor,bandwidth monitor,network traffic
speed test|speed test,internet speed|speed test,speedtest
who is on the WiFi|*who is on my wifi,*using my wifi,*devices on my network|network scanner,lan scanner,device discovery
WiFi|wifi,wi fi|wifi,wi fi
watching the computer|task manager,system monitor,*computer is slow,*slow computer,*pc is slow,*using ram,*using cpu,*what is slowing,process,processes,cpu,ram,temperature|system monitor,process monitor,task manager,process viewer,resource monitor,system information
graphics card|graphics card,gpu,overclock|gpu control,overclock,gpu configuration
arranging windows|window manager,arrange windows,tile windows,tiling,split screen|window manager,tiling
customizing Windows|customize windows,taskbar,start menu,*make windows look,*prettier desktop,*look nicer,theme|windows customization,customize windows,desktop environment,desktop customization
wallpaper|wallpaper,desktop background|wallpaper
widgets|widget,status bar|widget,status bar
app launcher|launcher,open apps quickly,app launcher|app launcher,application launcher
clipboard history|clipboard,clipboard history,copy history|clipboard manager,clipboard history,clipboard|clipboard sync,keyboard sharing
text shortcuts|text expander,text expansion,text shortcuts,snippets,*type the same thing,*typing the same,canned replies|text expander,text expansion
Vietnamese typing|type vietnamese,typing vietnamese,vietnamese typing,vietnamese keyboard,write vietnamese,telex,*unikey|vietnamese input,vietnamese ime,vietnamese language
other input methods|input method,typing chinese,type chinese,type japanese,type korean,pinyin|input method,pinyin,ime
sharing a mouse and keyboard|share mouse,share keyboard,*share mouse and keyboard,*share a mouse,*share one keyboard,*share one mouse,*one mouse between two computers,*mouse without borders,*synergy,*one mouse for two computers|keyboard sharing,mouse sharing,software kvm,kvm switch
remapping keys|remap keys,key remapping,keyboard shortcuts,keyboard layout,remap|key remapping,keyboard remapper,hotkey daemon,keyboard customization|keyboard sharing,mouse sharing,share keyboard
mouse settings|mouse,logitech|mouse
second screen|second screen,second monitor,extra monitor,extend my screen,external display|second monitor,second display,secondary display,extra display,extend display
email|email,mail,gmail|email client,mail client,imap
messaging|messaging,chat app,messenger,discord,whatsapp,telegram,group chat|messenger,messaging,chat app,instant messaging,chat platform
social networks|social network,reddit,twitter,facebook,mastodon|social network,mastodon,reddit client,fediverse
video calls|video call,video calls,video conferencing|video call,video conferencing,voip
web browser|browser,web browser,browse the web|web browser,browser|file browser,browser extension,file manager,in the browser,download manager,for agents,ai agent,emulator,flash player
saving links|bookmark,bookmarks,save links,read later|bookmark manager,bookmark,read later
AI chat|which ai models,*which ai model,*ai model,chatgpt,ai chat,chat with ai,ai assistant,local ai,run ai,llm,*ai offline|chatgpt,ai assistant,local llm,llm chat,chat with ai
AI images|ai images,generate images,image generation,ai art|image generation,stable diffusion,text to image
AI coding|ai coding,coding agent,code with ai,ai writes code,ai agent|coding agent,ai coding,code agent
learning to code|learn to code,learn programming,learn coding,learn rust,start coding|learn programming,learning rust,learn rust,exercises,coding course
writing code|code editor,write code,ide,text editor,*programming|code editor,ide,text editor
Git|git,github,commits|git client,git ui,git gui
testing APIs|api,test api,test apis,postman|api client,http client,rest client
databases|database,databases,sql|database client,database management,sql client
terminal|terminal,command line,shell|terminal emulator
building websites|build a website,make a website,website,blog,static site|static site generator,website builder,blog engine
managing spending|spending,expenses,budget,personal finance,track money,finance|expense tracker,personal finance,budgeting,budget,finance tracker,expense,money manager
investing|stocks,investing,investment,investments,portfolio,shares|stock market,investment,portfolio tracker
crypto|crypto,bitcoin,cryptocurrency|bitcoin,cryptocurrency,crypto wallet
selling|invoice,invoices,inventory,shop,point of sale|invoice,invoicing,point of sale,inventory management
health|health,fitness,workout,workouts,lose weight,calories,gym|health tracker,fitness,workout,calorie
drinking water|drink water,water reminder,hydration|hydration,water reminder,drink water
cooking|recipe,recipes,cooking,meals|recipe,cooking recipes,meal planner
maps|map,maps,navigation,directions,*make a map,*gis,*arcgis,*qgis|map viewer,offline map,navigation,gis
weather|weather|weather
calculator|calculator,calculate|calculator
VR games|vr,vr headset,virtual reality|vr,virtual reality
games|game,games,gaming|game
emulators|emulator,emulate,*old games,*retro games|emulator,emulation|terminal emulator,input emulation,api emulator
PSP|psp|psp,ppsspp
PlayStation|playstation,ps1,ps2,ps3,ps4|playstation,ps2
Nintendo|nintendo,gameboy,game boy,n64|nintendo,gameboy,game boy advance
Minecraft|minecraft|minecraft
game saves|game saves,save games,save files,back up games|save game,game save,savegame
virtual machines|virtual machine,virtual machines,vm|virtual machine,hypervisor
bootable USB|bootable usb,install windows,usb installer|bootable usb,usb flasher,iso writer
cameras|webcam,security camera,camera,cameras|webcam,ip camera,surveillance,nvr
smart home|smart home,home automation|smart home,home automation
linking phone and computer|link my phone,connect my phone,phone and computer,phone link,*phone to my computer|adb,phone link,scrcpy,android device manager,android companion
journal|journal,diary|journal app,journaling,diary
diagrams|diagram,diagrams,mind map,flowchart|mind map,mindmap,diagram,flowchart
papers and reports|thesis,report,latex,paper,papers,essay|latex,typesetting,typst
cloud storage|cloud storage,google drive,onedrive,cloud|cloud storage,google drive,webdav,cloud drive
project management|project management,manage projects|project management
family tree|family tree,genealogy|genealogy,family tree
karaoke|karaoke|karaoke|karaoke lyrics
~works offline|offline,without internet,no internet,locally,on my computer,local|offline,local first,on device,locally,runs local
~sync|sync,synchronize|sync,synchronization,synchronize
~works on phones|phone,android,iphone,mobile|android,ios,mobile,iphone
~runs on Windows|windows,windows 10,windows 11|windows
~runs on Mac|mac,macos,macbook|macos,mac os
~runs on Linux|linux,ubuntu|linux
~wireless|wireless,without a cable,without cable,over wifi|wireless,over wifi,wifi direct,lan
~light and fast|light,lightweight,fast,slow laptop,old computer,old laptop|lightweight,minimal,minimalist,blazing fast,fast,tiny
~easy to use|easy,easy to use,simple,beginner,beginners,for my parents,elderly|simple,easy to use,easy,intuitive,user friendly,beginner friendly
~private|private,privacy,secure,no tracking|privacy,private,end to end encrypted,end to end
~works with others|team,collaborate,collaboration,together,with others|collaboration,collaborative,real time collaboration,team
~self-hosted|self hosted,self host,my own server,own server|self hosted,self host
~Vietnamese interface|in vietnamese,vietnamese interface,vietnamese translation|vietnamese interface`;

  const strip = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const lower = s => String(s ?? "").toLowerCase().normalize("NFC");
  const flat = s => " " + lower(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  const IDEAS = TEXT.trim().split("\n").map(l => { const side = l[0] === "~", [t, v, e, no] = l.slice(side ? 1 : 0).split("|"); const all = v.split(","); return { t, ask: [...all.map(p => p.replace("*", "")), ...e.split(",")].flatMap(p => /s$/.test(p) ? [p] : [p, p + "s"]), v: all.filter(p => p[0] !== "*"), e: e.split(","), no: no?.split(","), side }; });
  const PHRASES = IDEAS.flatMap(i => i.ask.map(p => ({ i, p, bare: strip(p) }))).sort((a, b) => b.p.length - a.p.length);
  const STOP = new Set(("how do does did from at by be am are was were your you their our so have has had get got use using make makes when where without into out up not no all something someone one very just also good best better way would could should there here what who why every share sharing much many more lot thing things stuff them they its it's i'm always keep keeps know see show " +
    "i a an the to for of in on my me need want app application program software tool that can with and or is it which some any find looking free open source rust please help like").split(" "));
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stem = w => w === "docker" ? w : w.length > 5 ? w.replace(/(ing|ers|er|ors|or|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w;
  const pattern = terms => terms.length ? new RegExp("[^a-z0-9](?:" + terms.map(t => { const w = strip(lower(t)).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean); if (!w.length) return null; const last = w.pop(); return [...w.map(esc), esc(stem(last)) + (last.length > 3 ? "(?:s|es|ing|er|ers|or|ors)?" : "")].join(" ?"); }).filter(Boolean).join("|") + ")(?![a-z0-9])") : null;
  const ready = i => { i.re ??= pattern(i.e); if (i.no) i.bar ??= pattern(i.no); i.say ??= i.v.map(p => " " + lower(p) + " "); i.each ??= i.e.map(p => pattern([p])).filter(Boolean); return i; };
  function far(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let two = [], one = Array.from({ length: b.length + 1 }, (_, k) => k);
    for (let i = 1; i <= a.length; i++) {
      const now = [i];
      for (let j = 1; j <= b.length; j++) {
        now[j] = Math.min(one[j] + 1, now[j - 1] + 1, one[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) now[j] = Math.min(now[j], two[j - 2] + 1);
      }
      if (Math.min(...now) > max) return max + 1;
      two = one; one = now;
    }
    return one[b.length];
  }
  function guess(run) {
    let best = null, low = 9;
    for (let n = Math.min(5, run.length); n > 0; n--) for (let k = 0; k + n <= run.length; k++) {
      const s = strip(run.slice(k, k + n).join(" ")), max = s.length > 11 ? 2 : 1; if (s.length < 6) continue;
      for (const { i, bare } of PHRASES) if (bare.length > 5 && bare.split(" ").length === n && (n > 1 || s.length > 8 || bare.slice(0, 2) === s.slice(0, 2))) { const d = far(s, bare, max); if (d <= max && d < low) { low = d; best = { i, k, n }; } }
      if (best && !low) return best;
    }
    return best;
  }
  const tight = s => strip(lower(s)).replace(/[^a-z0-9]/g, "");
  function near(text, apps) {
    const q = tight(text), max = q.length > 6 ? 2 : 1; if (q.length < 4) return [];
    return apps.map(a => { const l = [tight(a.name), tight(a.repo.split("/").pop())]; return { a, d: Math.min(...l.filter(n => n.length > 3).map(n => far(q, n, max) + (n[0] === q[0] ? 0 : .5))) }; })
      .filter(x => x.d <= max).sort((x, y) => x.d - y.d || (y.a.stars ?? 0) - (x.a.stars ?? 0)).filter((x, _, l) => x.d <= l[0].d + .5).slice(0, 3).map(x => x.a);
  }
  function understand(text) {
    const typed = flat(text), marked = true;
    let rest = marked ? typed : strip(typed);
    const found = [], at = new Map();
    for (const { i, p, bare } of PHRASES) {
      const key = " " + (marked ? p : bare) + " ", k = rest.indexOf(key);
      if (k < 0 || (!marked && bare.length < 4 && p !== bare)) continue;
      rest = rest.slice(0, k) + " " + "¤".repeat(key.length - 2) + " " + rest.slice(k + key.length);
      if (!at.has(i)) { at.set(i, k); found.push(i); }
    }
    let run = [], pos = 0; const more = [];
    const close = end => {
      const g = run.length && run.length < 9 ? guess(run) : null;
      if (g) { if (!at.has(g.i)) { at.set(g.i, end); found.push(g.i); } run.splice(g.k, g.n); }
      const w = run.filter(x => !STOP.has(x)); if (w.length && w.join("").length > 2) more.push({ t: run.join(" "), v: [run.join(" ")], e: /^[a-z0-9 ]+$/.test(run.join(" ")) ? w : [], side: false, odd: true, at: end }); run = []; };
    for (const w of rest.trim().split(" ")) { pos += w.length + 1; if (!w || w[0] === "¤" || STOP.has(w)) close(pos); else run.push(w); }
    close(pos);
    const real = found.some(i => !i.side), keep = more.filter(m => !real || m.t.includes(" ") || (marked && /^[a-z0-9]{4,}$/.test(m.t)));
    const all = [...found.map(i => ({ ...i, at: at.get(i) })), ...keep].sort((a, b) => a.at - b.at);
    let odd = 0; return all.filter(i => !i.odd || odd++ < 2).slice(0, 6).map(({ t, v, e, no, side, odd }) => ({ t, v, e, ...(no ? { no } : {}), side, odd: !!odd }));
  }
  const doc = (top, vi, en) => ({ top: strip(flat(top)), vi: flat(vi), en: strip(flat(en)) });

  function score(ideas, d, facts) {
    let n = 0, main = 0, w = 0; const hit = [], onlyOdd = !ideas.some(i => !i.side && !i.odd);
    for (const i of ideas.map(ready)) {
      let s = 0;
      if (facts && i.side) { if (/Ti\u1ebfng Vi|ti\u1ebfng Vi|Vietnamese/.test(i.t)) s = facts.viet ? 1 : 0; else if (/Windows/.test(i.t)) s = facts.win ? 1 : 0; else if (/Mac/.test(i.t)) s = facts.mac ? 1 : 0; else if (/Linux/.test(i.t)) s = facts.linux ? 1 : 0; }
      if (!s && i.say.some(p => d.vi.includes(p))) s = 2;
      if (i.re) { if (i.re.test(d.top)) s = Math.max(s, 2) + .5; else if (!s && i.re.test(d.en)) s = 1.5; }
      if (s && !i.side && i.each) s += Math.min(i.each.filter(r => r.test(d.top) || r.test(d.en)).length + i.say.filter(p => d.vi.includes(p)).length - 1, 4) * .15;
      if (s && i.bar && (i.bar.test(d.top) || i.bar.test(d.en))) s = 0;
      hit.push(s > 0); if (s) { n++; if (!i.side && (!i.odd || onlyOdd)) main++; w += i.side ? s * .4 : i.odd ? s * .7 : s; }
    }
    return { n, main, w, hit };
  }
  const norm = p => strip(lower(p)).replace(/[^a-z0-9]+/g, " ").trim().split(" ").map(stem).join(" ");
  const join = (a, b) => [...new Map([...a, ...b].map(p => [lower(p), p])).values()];
  const VAGUE = new Set("learning study client server app tool manager viewer editor player reader desktop mobile online data file files text audio video image web search system control monitor storage cleaner recorder duplicate duplicates duplication dedup dedupe deduplicate deduplication deduplicator".split(" "));
  function merge(gem, text) {
    const own = understand(text).filter(i => !i.odd), used = new Set();
    gem = gem.map(g => ({ ...g, e: g.e.filter(p => !VAGUE.has(p)) }));
    const out = gem.map(g => {
      const e = new Set(g.e.map(norm)), say = new Set([g.t, ...g.v].map(lower)), heard = [g.t, ...g.v].map(flat).join("");
      let best = null, top = 0;
      for (const i of IDEAS) {
        const mine = own.some(o => o.t === i.t);
        const same = i.e.filter(p => e.has(norm(p))).length + i.ask.filter(p => say.has(lower(p))).length + (say.has(lower(i.t)) ? 1 : 0) + (mine ? .5 : 0) + (mine && i.ask.some(p => heard.includes(" " + lower(p) + " ")) ? 1 : 0);
        if (same > top) { top = same; best = i; }
      }
      const mine = best && own.some(o => o.t === best.t);
      const sure = mine ? top >= 1.5 : say.has(lower(best?.t)) || top > Math.max(1, g.e.length / 2);
      if (!best || used.has(best.t) || !sure) return { t: g.t, v: g.v, e: g.e, side: g.side, odd: false };
      used.add(best.t);
      return { t: g.t, v: join(best.v, g.v), e: join(best.e, g.e), ...(best.no ? { no: best.no } : {}), side: g.side, odd: false, as: best.t };
    });
    for (const o of own) if (o.side && !used.has(o.t) && out.length < 6) out.push(o);
    return out;
  }
  const mains = ideas => ideas.filter(i => !i.side && !i.odd).length || ideas.filter(i => !i.side).length;
  const LAST = new Set(["pixelperch"]);
  const byFit = (x, y) => y.m.main - x.m.main || y.m.n - x.m.n || y.s - x.s;
  function rank(ideas, items, { own, mine } = {}) {
    const need = mains(ideas);
    return items.map(x => ({ ...x, m: score(ideas, x.doc, x.facts) })).filter(x => x.m.n && (!need || x.m.main))
      .map(x => ({ ...x, s: x.m.w + (own?.length ? score(own, x.doc, x.facts).w * .5 : 0) + (x.a.kind === "gui" ? 1 : x.a.kind === "lib" ? -1.2 : 0) + (x.a.pick ? .4 : 0) + (mine && x.facts[mine] ? 1 : 0) + Math.log10((x.a.stars ?? 0) + 1) * .35 - (LAST.has(x.a.page) ? 1 : 0) })).sort(byFit);
  }
  const LIBRARY = / (library|crate|bindings|sdk|framework|wrapper|toolkit|boilerplate|template) /;
  function rankRepos(ideas, rows, { own } = {}) {
    const need = mains(ideas), old = Date.now() - 730 * 864e5, core = ideas.filter(i => !i.side).map(ready);
    return rows.map(r => ({ r, m: score(ideas, r.doc) })).filter(x => x.m.n && (!need || x.m.main >= Math.ceil(need / 2)))
      .map(x => { const lead = x.r.doc.en.slice(0, 64) + " "; return { ...x, s: x.m.w + (own?.length ? score(own, x.r.doc).w * .5 : 0) + (core.some(i => i.re?.test(lead)) ? 1.2 : 0) + Math.log10(x.r.stars + 1) * .6 - (LIBRARY.test(x.r.doc.en) ? 1.5 : 0) - (Date.parse(x.r.pushed) < old ? .7 : 0) }; }).sort(byFit);
  }
  const key = s => strip(lower(s)).trim(), cut = s => key(s).split(/[^a-z0-9]+/).filter(Boolean);
  const prep = a => ({ a, name: key(a.name), names: cut(a.name), words: cut(a.desc), dau: lower(a.name + " " + a.desc).split(/[^\p{L}\p{N}]+/u).filter(Boolean), path: key(new URL(a.url).pathname), doc: doc(a.name + " " + (a.topics ?? ""), a.desc, a.about), facts: { win: a.win || a.winFile, mac: !!a.mac || a.os?.includes("macOS"), linux: !!a.linux || a.os?.includes("Linux"), viet: !!a.viet } });
  const has = (ws, x, marked) => ws.every((w, k) => marked ? x.dau.some(y => ws.length > 1 && (w.length === 1 || (w.length < 4 && k < ws.length - 1)) ? y === w : y.startsWith(w)) : bare(ws, x, w, k));
  const bare = (ws, x, w, k) => (() => { const last = k === ws.length - 1; return ws.length > 1 && (w.length === 1 || (w.length < 4 && !last)) ? x.words.includes(w) || x.names.includes(w) : ws.length > 1 && w.length < 4 ? [...x.words, ...x.names].some(y => y.startsWith(w)) : x.name.includes(w) || x.words.some(y => y.startsWith(w)) || (w.length > 3 && x.path.includes(w)); })();
  function plan(text, items, opt) {
    const q = key(text), ws = q.split(/\s+/), t = tight(text), typed = lower(text).trim(), marked = typed !== strip(typed), vs = typed.split(/\s+/), ideas = understand(text);
    let list = items.filter(x => has(marked ? vs : ws, x, marked)); if (!list.length && marked) list = items.filter(x => has(ws, x));
    const hit = x => { const n = tight(x.a.name); if (n === t) return 3; if (marked) return lower(x.a.name).includes(typed) ? 2 : 0; return n.startsWith(t) ? 2 : t.length < 4 ? +x.names.some(y => y.startsWith(t)) : +(n.includes(t) || x.path.replace(/[^a-z0-9]/g, "").includes(t)); }, named = !!t && items.some(hit);
    const known = ideas.some(i => !i.side && !i.odd) && !ideas.some(i => i.odd), fit = known ? rank(ideas, items.filter(x => !x.a.archived), opt) : [];
    const need = !named && (ws.length > 3 || (!list.length && q.length > 2) || fit.length > 0);
    if (need) return { need, ideas, like: known || ws.length > 3 ? [] : near(text, items.map(x => x.a)) };
    const first = new Set(fit.map(x => x.a)), old = list.map(x => x.a), order = new Map([...fit.map(x => x.a), ...old.filter(a => !first.has(a))].map((a, k) => [a, k]));
    return { need, ideas, list: [...items.filter(x => order.has(x.a) || hit(x))].sort((x, y) => (hit(y) > 2) - (hit(x) > 2) || first.has(y.a) - first.has(x.a) || (first.has(x.a) ? 0 : hit(y) - hit(x)) || (order.get(x.a) ?? 1e6) - (order.get(y.a) ?? 1e6)).map(x => x.a) };
  }
  root.Tim = { understand, merge, doc, score, near, mains, rank, rankRepos, prep, plan, IDEAS };
})(typeof window === "undefined" ? globalThis : window);
