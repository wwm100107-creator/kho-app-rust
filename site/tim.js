// Tìm theo nhu cầu: tách câu mô tả thành từng ý, rồi đếm app nào nhắc tới nhiều ý nhất.
// Chạy ngay trên trình duyệt. Có Gemini thì Gemini tách ý, hết lượt thì dùng bộ từ dưới đây.
(function (root) {
  // Mỗi dòng: tên ý | cách nói tiếng Việt | từ khóa tiếng Anh. Cụm có * chỉ dùng để hiểu câu hỏi, không dùng để so với app. Dấu ~ là tính chất phụ (nhẹ, đồng bộ...), không phải việc chính.
  const TEXT = `
ghi chú|ghi chú,ghi chép,sổ tay,note|note,note taking,notebook,notepad
giấy nhớ|giấy nhớ,giấy note,sticky,*ghim ghi chú,*ghi chú lên màn hình,*dán ghi chú|sticky note
viết tay|viết tay,bút cảm ứng|handwriting,handwritten,stylus
việc cần làm|việc cần làm,công việc,to do,todo,danh sách việc,nhắc việc|todo,to do,task management,kanban,todo list
lịch|lịch làm việc,lịch hẹn,thời khóa biểu,thời khoá biểu,xem lịch,lịch trình|calendar,schedule,agenda
nhắc nhở|nhắc nhở,*nhắc tôi,*nhắc,báo thức|reminder,remind,alarm
tập trung|tập trung,pomodoro,hẹn giờ|pomodoro,focus timer,timer
thời gian dùng máy|thời gian dùng máy,thống kê thời gian,thời gian dùng app,dùng máy bao lâu,dùng bao lâu|screen time,time tracker,time tracking,app usage
học từ vựng|học từ vựng,*học thuộc,*nhớ bài,*thuộc bài,từ vựng,học tiếng anh,học ngoại ngữ,học tiếng,flashcard,thẻ ghi nhớ,ghi nhớ|flashcard,spaced repetition,vocabulary,language learning,anki
từ điển|từ điển,tra từ|dictionary
dịch|dịch sang,dịch văn bản,dịch tiếng,phiên dịch,dịch thuật,dịch truyện,dịch phụ đề,dịch tự động|translate,translator,translation
kiểm tra ngữ pháp|ngữ pháp,chính tả,sửa lỗi tiếng anh|grammar,spell checker,spellcheck,proofread
đọc sách|đọc sách,ebook,epub,sách điện tử|ebook,epub,e reader,book reader
đọc truyện tranh|đọc truyện tranh,đọc truyện,đọc manga|comic reader,manga reader,comic viewer,cbz
truyện tranh|truyện tranh,manga,comic|manga,comic,webtoon
tin tức|đọc tin,tin tức,đọc báo,rss|rss,news reader,feed reader
pdf|pdf|pdf
chuyển định dạng|chuyển định dạng,đổi định dạng,chuyển đổi,đổi đuôi,chuyển file,đổi file,sang word,sang pdf,sang mp3,sang mp4,convert|convert,converter,conversion
file word|word,docx,soạn thảo văn bản,soạn văn bản,soạn thảo|docx,word processor,document editor,office suite,rich text
bảng tính|bảng tính,excel,xlsx|spreadsheet,excel,xlsx
thuyết trình|slide,thuyết trình,powerpoint,trình chiếu|presentation,slide,powerpoint,pptx
sửa ảnh|sửa ảnh,chỉnh ảnh,chỉnh sửa ảnh,photoshop,ghép ảnh,cắt ảnh,chỉnh màu ảnh|photo editor,image editor,photo editing,image editing,image manipulation,raw photo
nén ảnh|nén ảnh,giảm dung lượng ảnh,tối ưu ảnh|image compression,image optimizer,compress image,png optimizer
xem ảnh|xem ảnh,quản lý ảnh,thư viện ảnh,album ảnh|image viewer,photo viewer,photo gallery,photo management
vẽ|vẽ tranh,vẽ minh họa,bảng vẽ,vẽ|drawing,painting,paint,sketch,whiteboard
thiết kế|thiết kế,logo,banner,tờ rơi,đồ họa,đồ hoạ,vector|graphic design,vector graphics,vector editor,design tool,desktop publishing,ui design
dựng 3D từ ảnh|*ảnh chụp thành mô hình 3d,*ảnh thành 3d,*ảnh thành mô hình 3d,dựng cảnh 3d,từ ảnh chụp|gaussian splatting,photogrammetry,3d reconstruction
cad, 3d|cad,bản vẽ kỹ thuật,vẽ kỹ thuật,mô hình 3d,dựng 3d,3d|cad,3d modeling,3d modelling,3d model
chụp màn hình|chụp màn hình,screenshot|screenshot,screen capture
vẽ lên ảnh chụp|vẽ mũi tên,mũi tên,chú thích ảnh,đánh dấu lên ảnh,khoanh vùng|screenshot annotation,image annotation,annotate screenshot,screen annotation,annotation tool
quay màn hình|quay màn hình,ghi màn hình,quay lại màn hình|screen recorder,screen recording,record screen,screencast
dựng video|cắt video,ghép video,dựng video,dựng phim,sửa video,chỉnh sửa video,chỉnh video,edit video,làm video,capcut,premiere|video editor,video editing,trim video,cut video,nle
chống rung|chống rung|video stabilization,stabilization,gyroscope
xem phim|xem phim,xem video,phát video,trình phát|video player,media player,movie,iptv
sửa âm thanh|ghép nhạc,chèn nhạc,sửa âm thanh,chỉnh âm thanh,cắt nhạc,thu âm,ghi âm,làm nhạc,sáng tác nhạc|audio editor,daw,audio recording,audio recorder,music production,synthesizer
nghe nhạc|nghe nhạc,phát nhạc,máy nghe nhạc,trình phát nhạc,spotify,nghe spotify,nhạc|music player,audio player,music client,spotify,spotify client,mp3 player
youtube|youtube|youtube
podcast|podcast|podcast
đổi giọng|đổi giọng,giả giọng,đổi giọng nói,*biến giọng,*giọng nam,*giọng nữ|voice changer,voice conversion
gõ bằng giọng nói|gõ bằng giọng nói,nói để gõ,nói thành chữ,nhập bằng giọng,gõ chữ bằng giọng,*đọc cho máy gõ,*đánh máy bằng giọng,giọng nói|speech to text,dictation,voice typing,voice input
chép lời|chép lời,gỡ băng,phụ đề,*thành chữ,*thành văn bản,*ghi âm thành văn bản|transcription,transcribe,subtitle,whisper
đọc thành tiếng|đọc thành tiếng,đọc to,chữ thành giọng|text to speech,tts
cuộc họp|cuộc họp,họp online,biên bản họp,họp|meeting
nhận dạng chữ|nhận dạng chữ,lấy chữ từ ảnh,ocr,quét tài liệu,scan tài liệu|ocr,text recognition,document scanner
mã qr|mã qr,quét qr,tạo qr,mã vạch|qr code,qrcode,barcode
điều khiển máy từ xa|điều khiển máy từ xa,điều khiển từ xa,điều khiển máy,teamviewer,anydesk,truy cập từ xa,*máy ở nhà,*remote,*vô máy công ty,*vào máy công ty|remote desktop,remote control,remote access
gửi file|gửi file,gửi ảnh,gửi video,chuyển file giữa,chia sẻ file,airdrop,truyền file,*chuyển ảnh,*chuyển hình,*chép ảnh,*chép hình,*lấy ảnh từ,*chép file,*gửi hình|file transfer,file sharing,send file,airdrop,share file,transfer file
tải file|tải file,tải xuống,tăng tốc tải,idm,download|download manager,downloader,download accelerator
tải video|tải video,tải youtube,tải phim,tải tiktok|video downloader,youtube dl,yt dlp,youtube downloader
torrent|torrent|torrent,bittorrent
file trùng|file trùng,trùng lặp,ảnh trùng,ảnh giống nhau,bị trùng|duplicate file,duplicate finder,find duplicate,duplicates,dedup
dọn ổ cứng|dọn ổ cứng,dọn ổ,*dọn máy,dọn rác,*ổ cứng đầy,giải phóng,*đầy ổ,*hết dung lượng,*ổ c,file rác,*dọn dẹp|disk cleaner,disk cleanup,cleaner,clean up,junk file,free up space,cleanup
xem dung lượng|*làm đầy ổ,chiếm dung lượng,*dung lượng,chiếm chỗ,*thư mục nào nặng,*folder nào nặng,*cái gì nặng,nhiều dung lượng|disk usage,disk space,disk analyzer
gỡ app|gỡ app,gỡ cài đặt,xóa app,xoá app,app rác,bloatware|uninstall,uninstaller,debloat,bloatware
quản lý file|quản lý file,quản lý thư mục,sắp xếp file,file explorer,sắp xếp thư mục|file manager,file explorer,file browser
tìm file|tìm file,tìm kiếm file,tìm tài liệu trong máy|file search,find file,search file,fuzzy finder
đổi tên hàng loạt|đổi tên hàng loạt,đổi tên nhiều file,đổi tên file|batch rename,bulk rename,rename file,renamer
so sánh file|so sánh file,so sánh văn bản,*so sánh hai file,*so sánh 2 file,*khác nhau giữa hai file|diff,compare file
tìm chữ trong file|*tìm chữ trong,*tìm nội dung trong,*tìm trong nhiều file,tìm chữ|grep,search text,full text search in files,search tool
nén file|nén file,giải nén,file zip,rar|archive manager,unzip,zip,archiver,7z
sao lưu|sao lưu,backup,lưu dự phòng|backup
khôi phục file|khôi phục file,khôi phục dữ liệu,cứu dữ liệu,lỡ xóa,lỡ xoá,xóa nhầm,xoá nhầm|data recovery,undelete,file recovery
mã hóa file|mã hóa file,mã hoá file,khóa file,khoá file,*đặt mật khẩu cho file,*đặt mật khẩu cho thư mục,*mã hóa,*mã hoá|file encryption,encrypt file,encryption tool
mật khẩu|quản lý mật khẩu,lưu mật khẩu,mật khẩu|password manager,password vault,password
xác thực 2 lớp|xác thực hai lớp,xác thực 2 lớp,otp,2fa|2fa,totp,authenticator
vpn|vpn|vpn,wireguard
proxy|proxy,vượt tường lửa|proxy client,clash,v2ray,shadowsocks
chặn quảng cáo|chặn quảng cáo|ad blocker,adblock,ad blocking
chặn trang web|chặn trẻ con,chặn trẻ em,chặn web,chặn trang web,web xấu,web đen,trẻ con,trẻ em,con cái,phụ huynh,chặn mạng xã hội,chặn facebook|parental control,website blocker,site blocker,content filter,dns filter
tường lửa|tường lửa|firewall
quét virus|quét virus,virus,mã độc|antivirus,malware scanner,virus scanner
theo dõi mạng|theo dõi mạng,kết nối tới đâu,kết nối đi đâu,gửi dữ liệu,dữ liệu đi đâu,app nào dùng mạng,lưu lượng mạng,ngốn mạng,tốn mạng|network monitor,network monitoring,traffic monitor,bandwidth monitor,network traffic
đo tốc độ mạng|tốc độ mạng,đo mạng,speedtest|speed test,speedtest
ai đang dùng wifi|*ai đang dùng wifi,*ai dùng wifi,*ai dùng chùa wifi,*thiết bị trong mạng,*ai xài wifi|network scanner,lan scanner,device discovery
wifi|wifi|wifi,wi fi
xem máy đang chạy gì|*ngốn ram,*ngốn cpu,*tốn ram,*ram,*cpu,*máy chậm,*chạy chậm,*bị lag,*lag,theo dõi máy,tiến trình,task manager,*nhiệt độ,*cái gì ngốn,quản lý tác vụ|system monitor,process monitor,task manager,process viewer,resource monitor,system information
card đồ họa|card đồ họa,card đồ hoạ,card màn hình,ép xung|gpu control,overclock,gpu configuration
sắp xếp cửa sổ|sắp xếp cửa sổ,xếp cửa sổ,chia đôi màn hình,chia màn hình,cửa sổ|window manager,tiling
tùy biến windows|tùy biến,tuỳ biến,đổi giao diện,taskbar,*làm đẹp máy,*làm đẹp windows,*trang trí desktop,*trang trí màn hình,*làm đẹp desktop|windows customization,customize windows,desktop environment,desktop customization
hình nền|hình nền,wallpaper|wallpaper
widget|widget|widget,status bar
mở app nhanh|mở app nhanh,khởi chạy nhanh,launcher|app launcher,application launcher
lịch sử sao chép|clipboard,lịch sử copy,lịch sử sao chép,copy nhiều lần|clipboard manager,clipboard history,clipboard
gõ tắt|gõ tắt,bung chữ,mẫu câu,*gõ ít chữ,*ra cả câu,*câu mẫu,*trả lời nhanh|text expander,text expansion
bộ gõ|bộ gõ,gõ tiếng việt,unikey|input method,vietnamese input,ime
đổi phím|đổi phím,gán phím,phím tắt,bàn phím|key remapping,keyboard remapper,hotkey daemon,keyboard customization
chỉnh chuột|chỉnh chuột,chuột logitech,chuột|mouse
màn hình phụ|màn hình phụ,màn hình thứ hai,màn hình thứ 2|second monitor,second display,secondary display,extra display,extend display
email|email,gmail,mail,thư điện tử|email client,mail client,imap
nhắn tin|nhắn tin,messenger,discord,chat nhóm,whatsapp,telegram|messenger,messaging,chat app,instant messaging,chat platform
mạng xã hội|mạng xã hội,facebook,reddit,twitter|social network,mastodon,reddit client,fediverse
gọi video|gọi video,gọi điện,video call|video call,video conferencing,voip
trình duyệt|trình duyệt,lướt web,duyệt web|web browser,browser
lưu link|lưu link,bookmark,đọc sau|bookmark manager,bookmark,read later
chat với ai|chatgpt,chat với ai,chat ai,trợ lý ai,chạy ai,dùng ai,trí tuệ nhân tạo,hỏi đáp ai|chatgpt,ai assistant,local llm,llm chat,chat with ai
tạo ảnh bằng ai|tạo ảnh bằng ai,tạo ảnh,ảnh ai,vẽ bằng ai|image generation,stable diffusion,text to image
ai viết code|ai viết code,agent lập trình,code bằng ai,lập trình bằng ai|coding agent,ai coding,code agent
học lập trình|học code,học lập trình,mới học code,tự học code,học rust|learn programming,learning rust,learn rust,exercises,coding course
viết code|viết code,soạn code,*lập trình,ide|code editor,ide,text editor
quản lý git|git,github|git client,git ui,git gui
thử api|thử api,api,postman|api client,http client,rest client
cơ sở dữ liệu|database,cơ sở dữ liệu,sql|database client,database management,sql client
terminal|terminal,dòng lệnh,cmd|terminal emulator
làm web|làm web,làm website,tạo trang web,tạo website,blog|static site generator,website builder,blog engine
quản lý chi tiêu|quản lý chi tiêu,chi tiêu,thu chi,tài chính cá nhân,tài chính,ngân sách,quản lý tiền,sổ sách|expense tracker,personal finance,budgeting,budget,finance tracker,expense,money manager
chứng khoán|chứng khoán,cổ phiếu,đầu tư|stock market,investment,portfolio tracker
tiền mã hóa|crypto,bitcoin,tiền ảo,tiền mã hóa,ví điện tử|bitcoin,cryptocurrency,crypto wallet
bán hàng|bán hàng,*hóa đơn,*hoá đơn,kho hàng,cửa hàng|invoice,invoicing,point of sale,inventory management
sức khỏe|sức khỏe,sức khoẻ,tập gym,tập thể dục,chạy bộ,giảm cân,calo|health tracker,fitness,workout,calorie
uống nước|uống nước|hydration,water reminder,drink water
nấu ăn|nấu ăn,công thức món,món ăn|recipe,cooking recipes,meal planner
bản đồ|bản đồ,chỉ đường|map viewer,offline map,navigation
thời tiết|thời tiết|weather
tính toán|máy tính bỏ túi,tính toán,giải toán|calculator
chơi game vr|game vr,kính vr,thực tế ảo,vr|vr,virtual reality
chơi game|chơi game,game,trò chơi|game
giả lập|giả lập,*game cũ|emulator,emulation
PSP|psp|psp,ppsspp
PlayStation|ps1,ps2,ps3,ps4,playstation|playstation,ps2
Nintendo|nintendo,gameboy,game boy|nintendo,gameboy,game boy advance
minecraft|minecraft|minecraft
lưu save game|save game,sao lưu game,lưu game|save game,game save,savegame
máy ảo|máy ảo|virtual machine,hypervisor
tạo usb cài máy|usb boot,cài win,cài windows,ghi usb,tạo usb|bootable usb,usb flasher,iso writer
camera|camera an ninh,camera,webcam|webcam,ip camera,surveillance,nvr
nhà thông minh|nhà thông minh,smart home|smart home,home automation
nối điện thoại với máy tính|nối điện thoại,kết nối điện thoại,điện thoại với máy tính|adb,phone link,scrcpy,android device manager,android companion
nhật ký|nhật ký|journal app,journaling,diary
sơ đồ|sơ đồ tư duy,sơ đồ,mindmap|mind map,mindmap,diagram,flowchart
luận văn, báo cáo|luận văn,báo cáo,latex,tiểu luận|latex,typesetting,typst
lưu trữ đám mây|đám mây,google drive,cloud,onedrive|cloud storage,google drive,webdav,cloud drive
quản lý dự án|quản lý dự án|project management
gia phả|gia phả,cây gia đình|genealogy,family tree
karaoke|karaoke|karaoke
~không cần mạng|không cần mạng,không cần internet,không có mạng,ngoại tuyến,offline,chạy trên máy|offline,local first,on device,locally,runs local
~đồng bộ|đồng bộ|sync,synchronization,synchronize
~dùng trên điện thoại|điện thoại,android,iphone,mobile|android,ios,mobile,iphone
~chạy trên Windows|windows,win 10,win 11,win10,win11|windows
~chạy trên Mac|macos,macbook,máy mac|macos,mac os
~chạy trên Linux|linux,ubuntu|linux
~không dây|không dây,không cần dây,qua wifi,qua mạng nội bộ|wireless,over wifi,wifi direct,lan
~nhẹ, nhanh|nhẹ,máy yếu,không nặng,nhanh|lightweight,minimal,minimalist,blazing fast,fast,tiny
~dễ dùng|đơn giản,dễ dùng,dễ xài,dễ sử dụng,người già,người lớn tuổi,người mới|simple,easy to use,easy,intuitive,user friendly,beginner friendly
~riêng tư|riêng tư,bảo mật,không thu thập,an toàn|privacy,private,end to end encrypted,end to end
~làm chung nhiều người|nhiều người,làm chung,cộng tác,cả nhóm|collaboration,collaborative,real time collaboration,team
~tự dựng máy chủ|tự dựng,tự host,self host,máy chủ riêng|self hosted,self host`;

  const strip = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const lower = s => String(s ?? "").toLowerCase().normalize("NFC");
  const flat = s => " " + lower(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  const IDEAS = TEXT.trim().split("\n").map(l => { const side = l[0] === "~", [t, v, e] = l.slice(side ? 1 : 0).split("|"); const all = v.split(","); return { t, ask: [...all.map(p => p.replace("*", "")), ...e.split(",")], v: all.filter(p => p[0] !== "*"), e: e.split(","), side }; });
  // Cụm dài xét trước để "đặt mật khẩu cho file" không bị hiểu thành "mật khẩu".
  const PHRASES = IDEAS.flatMap(i => i.ask.map(p => ({ i, p, bare: strip(p) }))).sort((a, b) => b.p.length - a.p.length);
  const STOP = new Set(("tôi mình em anh chị bạn muốn cần tìm kiếm có một cái những các app ứng dụng phần mềm công cụ chương trình để cho và với thì là mà không được bị của khi rồi hay hoặc nào gì đó này ấy như kiểu loại trên trong ngoài vào ra lên xuống từ tới đến giúp dùng sử dụng làm việc xong lúc đang đã sẽ thể nên vẫn cũng nữa thôi nhất rất quá hơn lại mỗi ngày hàng nhiều ít tất cả mọi máy tính laptop pc file thư mục miễn phí free mã nguồn mở open source quảng cáo tiếng việt nhà người ta ai biết xem lấy bằng qua về theo tự động nhanh chóng tốt đẹp hay hữu ích thứ đồ mới cũ luôn liền ngay chỉ còn nếu vì do tại sao bao giờ ở đâu lần thật sự đi được cùng nhau mà thích thay thế thay kiếm viết đọc mở chạy bật tắt hai ba bốn 2 3 lúc lên màn hình text chữ vô ghim nhỏ to lớn quản lý editor manager gửi nói nghe nhìn bộ con chiếc bản kia vậy nhé ạ với giá rẻ chuyên dạng sẵn khỏi phải luôn thường xuyên bằng tay riêng gia đình cá nhân sang giống dây mẹ bố má ông bà cha vợ chồng con cháu anh em bạn bè quê thành phố trường công ty hôm nay tối sáng chiều trưa đêm tuần tháng năm giờ phút khách hàng khách sếp đồng nghiệp trẻ học sinh sinh viên văn phòng công thức " +
    "i a an the to for of in on my me need want app application program software tool that can with and or is it which some any find looking free open source rust please help like").split(" "));
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // "video editor" khớp cả "video-editing", "video editors".
  const stem = w => w.length > 5 ? w.replace(/(ing|ers|er|ors|or|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w;
  const pattern = terms => terms.length ? new RegExp("[^a-z0-9](?:" + terms.map(t => { const w = strip(lower(t)).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean); if (!w.length) return null; const last = w.pop(); return [...w.map(esc), esc(stem(last)) + (last.length > 3 ? "(?:s|es|ing|er|ers|or|ors)?" : "")].join(" ?"); }).filter(Boolean).join("|") + ")(?![a-z0-9])") : null;
  const ready = i => { i.re ??= pattern(i.e); i.say ??= i.v.map(p => " " + lower(p) + " "); i.each ??= i.e.map(p => pattern([p])).filter(Boolean); return i; };

  // Tách câu thành các ý bằng bộ từ có sẵn.
  function understand(text) {
    const typed = flat(text), marked = typed !== strip(typed);   // có gõ dấu thì so có dấu, không thì so không dấu
    let rest = marked ? typed : strip(typed);
    const found = [], at = new Map();
    for (const { i, p, bare } of PHRASES) {
      const key = " " + (marked ? p : bare) + " ", k = rest.indexOf(key);
      if (k < 0 || (!marked && bare.length < 4)) continue;
      rest = rest.slice(0, k) + " " + "¤".repeat(key.length - 2) + " " + rest.slice(k + key.length);
      if (!at.has(i)) { at.set(i, k); found.push(i); }
    }
    // Phần còn lại không có trong bộ từ: giữ thành ý riêng để nói thẳng là chưa thấy.
    let run = [], pos = 0; const more = [];
    const close = end => { const w = run.filter(x => !STOP.has(x)); if (w.length && w.join("").length > 2) more.push({ t: run.join(" "), v: [run.join(" ")], e: /^[a-z0-9 ]+$/.test(run.join(" ")) ? w : [], side: false, odd: true, at: end }); run = []; };
    for (const w of rest.trim().split(" ")) { pos += w.length + 1; if (!w || w[0] === "¤" || STOP.has(w)) close(pos); else run.push(w); }
    close(pos);
    // Một chữ lẻ tiếng Việt ("sang", "dây") thường chỉ là chữ nối, có việc chính rồi thì bỏ.
    const real = found.some(i => !i.side), keep = more.filter(m => !real || m.t.includes(" ") || (marked && /^[a-z0-9]{4,}$/.test(m.t)));
    const all = [...found.map(i => ({ ...i, at: at.get(i) })), ...keep].sort((a, b) => a.at - b.at);
    // Đã có việc chính thì chỉ giữ tối đa 2 cụm lạ; câu quá dài thì lấy 6 ý đầu.
    let odd = 0; return all.filter(i => !i.odd || odd++ < 2).slice(0, 6).map(({ t, v, e, side, odd }) => ({ t, v, e, side, odd: !!odd }));
  }

  // Chuẩn bị sẵn phần chữ của mỗi app hoặc repo. top: tên và nhãn chủ đề, vi: tiếng Việt, en: mô tả gốc.
  const doc = (top, vi, en) => ({ top: strip(flat(top)), vi: flat(vi), en: strip(flat(en)) });

  function score(ideas, d, facts) {
    let n = 0, main = 0, w = 0; const hit = [], onlyOdd = !ideas.some(i => !i.side && !i.odd);
    for (const i of ideas.map(ready)) {
      let s = 0;
      if (facts && i.side) { if (/Windows/.test(i.t)) s = facts.win ? 1 : 0; else if (/Mac/.test(i.t)) s = facts.mac ? 1 : 0; else if (/Linux/.test(i.t)) s = facts.linux ? 1 : 0; }
      if (!s && i.say.some(p => d.vi.includes(p))) s = 2;
      if (i.re) { if (i.re.test(d.top)) s = Math.max(s, 2) + .5; else if (!s && i.re.test(d.en)) s = 1.5; }
      if (s && !i.side && i.each) s += Math.min(i.each.filter(r => r.test(d.top) || r.test(d.en)).length + i.say.filter(p => d.vi.includes(p)).length - 1, 4) * .15;
      hit.push(s > 0); if (s) { n++; if (!i.side && (!i.odd || onlyOdd)) main++; w += i.side ? s * .4 : i.odd ? s * .7 : s; }
    }
    return { n, main, w, hit };
  }
  // Gộp ý của Gemini với bộ từ có sẵn: Gemini hiểu câu, bộ từ thì biết app trong kho hay được tả bằng chữ nào.
  const norm = p => strip(lower(p)).replace(/[^a-z0-9]+/g, " ").trim().split(" ").map(stem).join(" ");
  const join = (a, b) => [...new Map([...a, ...b].map(p => [lower(p), p])).values()];
  // Chữ đứng một mình quá chung thì khớp bừa ("learning" dính vào "deep learning").
  const VAGUE = new Set("learning study client server app tool manager viewer editor player reader desktop mobile online data file files text audio video image web search system control monitor storage cleaner recorder".split(" "));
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
      return { t: g.t, v: join(best.v, g.v), e: join(best.e, g.e), side: g.side, odd: false, as: best.t };
    });
    // Tính chất phụ Gemini bỏ sót (không dây, trên điện thoại…) vẫn giúp xếp thứ tự.
    for (const o of own) if (o.side && !used.has(o.t) && out.length < 6) out.push(o);
    return out;
  }
  root.Tim = { understand, merge, doc, score, IDEAS };
})(typeof window === "undefined" ? globalThis : window);
