// Tìm theo nhu cầu: tách câu mô tả thành từng ý, rồi đếm app nào nhắc tới nhiều ý nhất.
// Chạy ngay trên trình duyệt. Có Gemini thì Gemini tách ý, hết lượt thì dùng bộ từ dưới đây.
(function (root) {
  // Mỗi dòng: tên ý | cách nói tiếng Việt | từ khóa tiếng Anh. Cụm có * chỉ dùng để hiểu câu hỏi, không dùng để so với app. Dấu ~ là tính chất phụ (nhẹ, đồng bộ...), không phải việc chính. Cột thứ tư (không bắt buộc) là từ khóa loại trừ: app nhắc tới từ đó thì không tính là làm được ý này.
  const TEXT = `
ghi chú|ghi chú,ghi chép,sổ tay,note,*evernote,*onenote,*obsidian,*notion,*google keep|note,note taking,notebook,notepad
giấy nhớ|giấy nhớ,giấy note,sticky,*ghim ghi chú,*ghi chú lên màn hình,*dán ghi chú|sticky note
viết tay|viết tay,bút cảm ứng|handwriting,handwritten,stylus
việc cần làm|việc cần làm,công việc,to do,todo,danh sách việc,nhắc việc,*trello,*todoist|todo,to do,task management,kanban,todo list
lịch|lịch làm việc,lịch hẹn,thời khóa biểu,thời khoá biểu,xem lịch,lịch trình|calendar,schedule,agenda
nhắc nhở|nhắc nhở,*nhắc tôi,*nhắc,báo thức|reminder,remind,alarm
tập trung|tập trung,pomodoro,hẹn giờ|pomodoro,focus timer,timer
thời gian dùng máy|thời gian dùng máy,thống kê thời gian,thời gian dùng app,dùng máy bao lâu,dùng bao lâu|screen time,time tracker,time tracking,app usage
học từ vựng|học từ vựng,*học thuộc,*nhớ bài,*thuộc bài,từ vựng,học tiếng anh,học ngoại ngữ,học tiếng,flashcard,thẻ ghi nhớ,ghi nhớ,*duolingo,*quizlet|flashcard,spaced repetition,vocabulary,language learning,anki
từ điển|từ điển,tra từ|dictionary
dịch|dịch sang,dịch văn bản,dịch tiếng,phiên dịch,dịch thuật,dịch truyện,dịch phụ đề,dịch tự động,*google dịch,*google translate,*deepl|translate,translator,translation
kiểm tra ngữ pháp|ngữ pháp,chính tả,sửa lỗi tiếng anh,*grammarly|grammar,spell checker,spellcheck,proofread
đọc sách|đọc sách,ebook,epub,sách điện tử,*kindle,*calibre,*sách nói|ebook,epub,e reader,book reader
đọc truyện tranh|đọc truyện tranh,đọc truyện,đọc manga|comic reader,manga reader,comic viewer,cbz
truyện tranh|truyện tranh,manga,comic|manga,comic,webtoon
tin tức|đọc tin,tin tức,đọc báo,rss|rss,news reader,feed reader
pdf|pdf,*foxit,*acrobat|pdf
chuyển định dạng|chuyển định dạng,đổi định dạng,*chuyển đổi,đổi đuôi,*đổi file,sang word,sang pdf,sang mp3,sang mp4,convert|convert,converter,conversion
file word|word,docx,soạn thảo văn bản,soạn văn bản,soạn thảo|docx,word processor,document editor,office suite,rich text
bảng tính|bảng tính,excel,xlsx,*google sheet,*google sheets|spreadsheet,excel,xlsx
thuyết trình|slide,thuyết trình,powerpoint,trình chiếu|presentation,slide,powerpoint,pptx
sửa ảnh|sửa ảnh,chỉnh ảnh,chỉnh sửa ảnh,photoshop,ghép ảnh,cắt ảnh,chỉnh màu ảnh,*edit ảnh,*edit hình,*chỉnh hình,*sửa hình,*lightroom,*gimp,*picsart,*làm đẹp ảnh,*xóa phông,*phần mềm ảnh|photo editor,image editor,photo editing,image editing,image manipulation,raw photo
nén ảnh|nén ảnh,giảm dung lượng ảnh,tối ưu ảnh|image compression,image optimizer,compress image,png optimizer
xem ảnh|xem ảnh,quản lý ảnh,thư viện ảnh,album ảnh,sắp xếp ảnh,tìm lại ảnh,kho ảnh,*tìm ảnh,*tìm hình,*ảnh cũ,*khuôn mặt,*google photos,*google ảnh|image viewer,photo viewer,photo gallery,photo management,photo library,photo organizer
vẽ|vẽ tranh,vẽ minh họa,bảng vẽ,vẽ|drawing,painting,paint,sketch,whiteboard
thiết kế|thiết kế,logo,banner,tờ rơi,đồ họa,đồ hoạ,vector,*canva,*figma,*illustrator,*coreldraw,*corel|graphic design,vector graphics,vector editor,design tool,desktop publishing,ui design
dựng 3D từ ảnh|*ảnh chụp thành mô hình 3d,*ảnh thành 3d,*ảnh thành mô hình 3d,dựng cảnh 3d,từ ảnh chụp|gaussian splatting,photogrammetry,3d reconstruction
cad, 3d|cad,bản vẽ kỹ thuật,vẽ kỹ thuật,mô hình 3d,dựng 3d,3d,*autocad,*solidworks,*sketchup|cad,3d modeling,3d modelling,3d model
chụp màn hình|chụp màn hình,screenshot,*chụp ảnh màn hình,*lightshot,*snipping tool,*gyazo|screenshot,screen capture
vẽ lên ảnh chụp|vẽ mũi tên,mũi tên,chú thích ảnh,đánh dấu lên ảnh,khoanh vùng|screenshot annotation,image annotation,annotate screenshot,screen annotation,annotation tool
quay màn hình|quay màn hình,ghi màn hình,quay lại màn hình,*bandicam,*camtasia,*obs studio,*obs|screen recorder,screen recording,record screen,screencast
dựng video|cắt video,ghép video,dựng video,dựng phim,sửa video,chỉnh sửa video,chỉnh video,edit video,làm video,capcut,premiere,*edit phim,*làm phim,*chỉnh phim,*after effects,*davinci|video editor,video editing,trim video,cut video,nle
chống rung|chống rung|video stabilization,stabilization,gyroscope
xem phim|xem phim,xem video,phát video,trình phát,*vlc,*kmplayer,*potplayer|video player,media player,movie,iptv
sửa âm thanh|ghép nhạc,chèn nhạc,sửa âm thanh,chỉnh âm thanh,cắt nhạc,thu âm,ghi âm,làm nhạc,sáng tác nhạc,*audacity,*audition|audio editor,daw,audio recording,audio recorder,music production,synthesizer
nghe nhạc|nghe nhạc,phát nhạc,máy nghe nhạc,trình phát nhạc,spotify,nghe spotify,nhạc,*zing mp3,*winamp,*itunes|music player,audio player,music client,spotify,spotify client,mp3 player
youtube|youtube|youtube
podcast|podcast|podcast
đổi giọng|đổi giọng,giả giọng,đổi giọng nói,*biến giọng,*giọng nam,*giọng nữ|voice changer,voice conversion
gõ bằng giọng nói|gõ bằng giọng nói,nói để gõ,nói thành chữ,nhập bằng giọng,gõ chữ bằng giọng,*đọc cho máy gõ,*đánh máy bằng giọng,giọng nói,*nói ra chữ,*đọc ra chữ|speech to text,dictation,voice typing,voice input
chép lời|chép lời,gỡ băng,phụ đề,*thành chữ,*thành văn bản,*ghi âm thành văn bản|transcription,transcribe,subtitle,whisper
đọc thành tiếng|đọc thành tiếng,đọc to,chữ thành giọng|text to speech,tts
cuộc họp|cuộc họp,họp online,biên bản họp,họp,*google meet,*zoom|meeting
nhận dạng chữ|nhận dạng chữ,lấy chữ từ ảnh,ocr,quét tài liệu,scan tài liệu|ocr,text recognition,document scanner
mã qr|mã qr,quét qr,tạo qr,mã vạch|qr code,qrcode,barcode
điều khiển máy từ xa|điều khiển máy từ xa,điều khiển từ xa,điều khiển máy,teamviewer,anydesk,truy cập từ xa,*máy ở nhà,*remote,*vô máy công ty,*vào máy công ty,*ultraviewer,*ultraview,*remote desktop,*điều khiển máy khác,*sửa máy từ xa|remote desktop,remote control,remote access
kết nối ssh|ssh,sftp,*putty,*termius,*mobaxterm,*quản lý máy chủ,*quản lý server|ssh client,sftp client,sftp,terminal manager,ssh manager
gửi file|gửi file,gửi ảnh,gửi video,chuyển file giữa,*chuyển file,chia sẻ file,airdrop,truyền file,*chuyển ảnh,*chuyển hình,*chép ảnh,*chép hình,*lấy ảnh từ,*chép file,*gửi hình,*shareit,*localsend,*airdroid,*zapya|file transfer,file sharing,send file,airdrop,share file,transfer file
tải file|tải file,tải xuống,tăng tốc tải,idm,download,*internet download manager,*tải nhanh|download manager,downloader,download accelerator
tải video|tải video,tải youtube,tải phim,tải tiktok|video downloader,youtube dl,yt dlp,youtube downloader
torrent|torrent,*utorrent,*bittorrent|torrent,bittorrent
file trùng|file trùng,*trùng lặp,ảnh trùng,ảnh giống nhau,*bị trùng,*xóa trùng,*lọc trùng|duplicate file,duplicate finder,find duplicate,duplicate image,duplicate photo,similar image|duplicate code,code duplicate,code duplication,copy paste detector,code clone
dọn ổ cứng|dọn ổ cứng,dọn ổ,*dọn máy,dọn rác,*ổ cứng đầy,giải phóng,*đầy ổ,*hết dung lượng,*ổ c,file rác,*dọn dẹp,*ccleaner,*dọn máy tính,*xóa file rác,*xoá file rác,*dọn file rác,*ổ cứng bị đầy,*bị đầy ổ|disk cleaner,disk cleanup,cleaner,clean up,junk file,free up space,cleanup
xem dung lượng|*làm đầy ổ,chiếm dung lượng,*dung lượng,chiếm chỗ,*thư mục nào nặng,*folder nào nặng,*cái gì nặng,nhiều dung lượng,*windirstat,*treesize|disk usage,disk space,disk analyzer
gỡ app|gỡ app,gỡ cài đặt,xóa app,xoá app,app rác,bloatware,*xóa ứng dụng,*gỡ phần mềm,*gỡ ứng dụng,*revo uninstaller|uninstall,uninstaller,debloat,bloatware
quản lý file|quản lý file,quản lý thư mục,sắp xếp file,file explorer,sắp xếp thư mục,*file manager,*total commander,*thay file explorer|file manager,file explorer,file browser
tìm file|tìm file,tìm kiếm file,tìm tài liệu trong máy|file search,find file,search file,fuzzy finder
đổi tên hàng loạt|đổi tên hàng loạt,đổi tên nhiều file,đổi tên file|batch rename,bulk rename,rename file,renamer
so sánh file|so sánh file,so sánh văn bản,*so sánh hai file,*so sánh 2 file,*khác nhau giữa hai file|diff,compare file
tìm chữ trong file|*tìm chữ trong,*tìm nội dung trong,*tìm trong nhiều file,tìm chữ|grep,search text,full text search in files,search tool
nén file|nén file,giải nén,file zip,rar,*winrar,*7zip,*7 zip|archive manager,unzip,zip,archiver,7z
sao lưu|sao lưu,backup,lưu dự phòng|backup
khôi phục file|khôi phục file,khôi phục dữ liệu,cứu dữ liệu,lỡ xóa,lỡ xoá,xóa nhầm,xoá nhầm|data recovery,undelete,file recovery
mã hóa file|mã hóa file,mã hoá file,khóa file,khoá file,*đặt mật khẩu cho file,*đặt mật khẩu cho thư mục,*mã hóa,*mã hoá|file encryption,encrypt file,encryption tool
mật khẩu|quản lý mật khẩu,lưu mật khẩu,mật khẩu,*bitwarden,*lastpass,*1password,*keepass|password manager,password vault,password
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
xem máy đang chạy gì|*ngốn ram,*ngốn cpu,*tốn ram,*ram,*cpu,*máy chậm,*chạy chậm,*bị lag,*lag,theo dõi máy,tiến trình,task manager,*nhiệt độ,*cái gì ngốn,quản lý tác vụ,*theo dõi cpu,*theo dõi ram,*xem cpu,*máy bị chậm|system monitor,process monitor,task manager,process viewer,resource monitor,system information
card đồ họa|card đồ họa,card đồ hoạ,card màn hình,ép xung|gpu control,overclock,gpu configuration
sắp xếp cửa sổ|sắp xếp cửa sổ,xếp cửa sổ,chia đôi màn hình,chia màn hình,cửa sổ,*fancyzones|window manager,tiling
tùy biến windows|tùy biến,tuỳ biến,đổi giao diện,taskbar,*làm đẹp máy,*làm đẹp windows,*trang trí desktop,*trang trí màn hình,*làm đẹp desktop,*rainmeter,*làm đẹp windows 11,*trang trí windows|windows customization,customize windows,desktop environment,desktop customization
hình nền|hình nền,wallpaper|wallpaper
widget|widget|widget,status bar
mở app nhanh|mở app nhanh,khởi chạy nhanh,launcher|app launcher,application launcher
lịch sử sao chép|clipboard,lịch sử copy,lịch sử sao chép,copy nhiều lần|clipboard manager,clipboard history,clipboard|clipboard sync,keyboard sharing
gõ tắt|gõ tắt,bung chữ,mẫu câu,*gõ ít chữ,*ra cả câu,*câu mẫu,*trả lời nhanh|text expander,text expansion
gõ tiếng Việt|gõ tiếng việt,*bộ gõ,*unikey,*evkey,*gõ dấu,*gõ có dấu,telex,vni,*gõ chữ tiếng việt,*đánh chữ tiếng việt,*gõ tiếng việt có dấu|vietnamese input,vietnamese ime,vietnamese language
bộ gõ tiếng nước khác|bộ gõ tiếng trung,bộ gõ tiếng nhật,bộ gõ tiếng hàn,*gõ tiếng trung,*gõ tiếng nhật,*gõ tiếng hàn,*pinyin|input method,pinyin,ime
dùng chung chuột phím|dùng chung chuột,dùng chung bàn phím,dùng chung phím chuột,*dùng chung chuột bàn phím,*dùng chung bàn phím chuột,*mouse without borders,*synergy,*chuột cho hai máy,*bàn phím cho hai máy|keyboard sharing,mouse sharing,software kvm,kvm switch
đổi phím|đổi phím,gán phím,phím tắt,bàn phím,*autohotkey,*đổi nút bàn phím|key remapping,keyboard remapper,hotkey daemon,keyboard customization|keyboard sharing,mouse sharing,share keyboard
chỉnh chuột|chỉnh chuột,chuột logitech,chuột|mouse
màn hình phụ|màn hình phụ,màn hình thứ hai,màn hình thứ 2,*spacedesk,*duet display|second monitor,second display,secondary display,extra display,extend display
email|email,gmail,mail,thư điện tử|email client,mail client,imap
nhắn tin|nhắn tin,messenger,discord,chat nhóm,whatsapp,telegram,*zalo,*viber,*slack|messenger,messaging,chat app,instant messaging,chat platform
mạng xã hội|mạng xã hội,facebook,reddit,twitter|social network,mastodon,reddit client,fediverse
gọi video|gọi video,gọi điện,video call,*skype|video call,video conferencing,voip
trình duyệt|*trình duyệt,trình duyệt web,lướt web,duyệt web,*cốc cốc,*chrome,*firefox|web browser,browser|file browser,browser extension,file manager,in the browser,download manager,for agents,ai agent,emulator,flash player
lưu link|lưu link,bookmark,đọc sau|bookmark manager,bookmark,read later
chat với ai|chatgpt,chat với ai,chat ai,trợ lý ai,chạy ai,dùng ai,trí tuệ nhân tạo,hỏi đáp ai,*gemini,*claude,*copilot,*hỏi ai|chatgpt,ai assistant,local llm,llm chat,chat with ai
tạo ảnh bằng ai|tạo ảnh bằng ai,tạo ảnh,ảnh ai,vẽ bằng ai,*midjourney|image generation,stable diffusion,text to image
ai viết code|ai viết code,agent lập trình,code bằng ai,lập trình bằng ai|coding agent,ai coding,code agent
học lập trình|học code,học lập trình,mới học code,tự học code,học rust|learn programming,learning rust,learn rust,exercises,coding course
viết code|viết code,soạn code,*lập trình,ide,*vscode,*vs code,*visual studio code,*sublime,*notepad++|code editor,ide,text editor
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
bản đồ|bản đồ,chỉ đường,*vẽ bản đồ,*gis,*arcgis,*qgis|map viewer,offline map,navigation,gis
thời tiết|thời tiết|weather
tính toán|máy tính bỏ túi,tính toán,giải toán|calculator
chơi game vr|game vr,kính vr,thực tế ảo,vr|vr,virtual reality
chơi game|chơi game,game,trò chơi|game
giả lập|giả lập,*game cũ|emulator,emulation|terminal emulator,input emulation,api emulator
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
lưu trữ đám mây|đám mây,google drive,cloud,onedrive,*dropbox|cloud storage,google drive,webdav,cloud drive
quản lý dự án|quản lý dự án|project management
gia phả|gia phả,cây gia đình|genealogy,family tree
karaoke|karaoke|karaoke|karaoke lyrics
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
~tự dựng máy chủ|tự dựng,tự host,self host,máy chủ riêng|self hosted,self host
~có tiếng Việt|có tiếng việt,giao diện tiếng việt,hỗ trợ tiếng việt,bằng tiếng việt|vietnamese interface`;

  const strip = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const lower = s => String(s ?? "").toLowerCase().normalize("NFC");
  const flat = s => " " + lower(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  const IDEAS = TEXT.trim().split("\n").map(l => { const side = l[0] === "~", [t, v, e, no] = l.slice(side ? 1 : 0).split("|"); const all = v.split(","); return { t, ask: [...all.map(p => p.replace("*", "")), ...e.split(",")], v: all.filter(p => p[0] !== "*"), e: e.split(","), no: no?.split(","), side }; });
  // Cụm dài xét trước để "đặt mật khẩu cho file" không bị hiểu thành "mật khẩu".
  const PHRASES = IDEAS.flatMap(i => i.ask.map(p => ({ i, p, bare: strip(p) }))).sort((a, b) => b.p.length - a.p.length);
  const STOP = new Set(("tôi mình em anh chị bạn muốn cần tìm kiếm có một cái những các app ứng dụng phần mềm công cụ chương trình để cho và với thì là mà không được bị của khi rồi hay hoặc nào gì đó này ấy như kiểu loại trên trong ngoài vào ra lên xuống từ tới đến giúp dùng sử dụng làm việc xong lúc đang đã sẽ thể nên vẫn cũng nữa thôi nhất rất quá hơn lại mỗi ngày hàng nhiều ít tất cả mọi máy tính laptop pc file thư mục miễn phí free mã nguồn mở open source quảng cáo tiếng việt nhà người ta ai biết xem lấy bằng qua về theo tự động nhanh chóng tốt đẹp hay hữu ích thứ đồ mới cũ luôn liền ngay chỉ còn nếu vì do tại sao bao giờ ở đâu lần thật sự đi được cùng nhau mà thích thay thế thay kiếm viết đọc mở chạy bật tắt hai ba bốn 2 3 lúc lên màn hình text chữ vô ghim nhỏ to lớn quản lý editor manager gửi nói nghe nhìn bộ con chiếc bản kia vậy nhé ạ với giá rẻ chuyên dạng sẵn khỏi phải luôn thường xuyên bằng tay riêng gia đình cá nhân sang giống dây mẹ bố má ông bà cha vợ chồng con cháu anh em bạn bè quê thành phố trường công ty hôm nay tối sáng chiều trưa đêm tuần tháng năm giờ phút khách hàng khách sếp đồng nghiệp trẻ học sinh sinh viên văn phòng công thức " +
    "i a an the to for of in on my me need want app application program software tool that can with and or is it which some any find looking free open source rust please help like").split(" "));
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // "video editor" khớp cả "video-editing", "video editors".
  const stem = w => w === "docker" ? w : w.length > 5 ? w.replace(/(ing|ers|er|ors|or|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w;
  const pattern = terms => terms.length ? new RegExp("[^a-z0-9](?:" + terms.map(t => { const w = strip(lower(t)).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean); if (!w.length) return null; const last = w.pop(); return [...w.map(esc), esc(stem(last)) + (last.length > 3 ? "(?:s|es|ing|er|ers|or|ors)?" : "")].join(" ?"); }).filter(Boolean).join("|") + ")(?![a-z0-9])") : null;
  const ready = i => { i.re ??= pattern(i.e); if (i.no) i.bar ??= pattern(i.no); i.say ??= i.v.map(p => " " + lower(p) + " "); i.each ??= i.e.map(p => pattern([p])).filter(Boolean); return i; };

  // Số chỗ gõ lệch giữa hai chữ: thiếu, thừa, sai hoặc đảo hai chữ cái cạnh nhau. Quá max thì thôi không tính tiếp.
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
  // Một chữ ngắn thì phải đúng hai chữ cái đầu, để "printing" không thành "painting".
  // Cụm lạ mà chỉ lệch một, hai chữ cái so với cụm đã biết ("chỉnh sữa ảnh", "photoshp") thì coi là cụm đó.
  function guess(run) {
    let best = null, low = 9;
    for (let n = Math.min(5, run.length); n > 0; n--) for (let k = 0; k + n <= run.length; k++) {
      const s = strip(run.slice(k, k + n).join(" ")), max = s.length > 11 ? 2 : 1; if (s.length < 6) continue;
      for (const { i, bare } of PHRASES) if (bare.length > 5 && bare.split(" ").length === n && (n > 1 || s.length > 8 || bare.slice(0, 2) === s.slice(0, 2))) { const d = far(s, bare, max); if (d <= max && d < low) { low = d; best = { i, k, n }; } }
      if (best && !low) return best;
    }
    return best;
  }
  // App có tên gần giống chữ vừa gõ: "rusdesk" ra RustDesk.
  const tight = s => strip(lower(s)).replace(/[^a-z0-9]/g, "");
  function near(text, apps) {
    const q = tight(text), max = q.length > 6 ? 2 : 1; if (q.length < 4) return [];
    return apps.map(a => { const l = [tight(a.name), tight(a.repo.split("/").pop())]; return { a, d: Math.min(...l.filter(n => n.length > 3).map(n => far(q, n, max) + (n[0] === q[0] ? 0 : .5))) }; })
      .filter(x => x.d <= max).sort((x, y) => x.d - y.d || (y.a.stars ?? 0) - (x.a.stars ?? 0)).filter((x, _, l) => x.d <= l[0].d + .5).slice(0, 3).map(x => x.a);
  }

  // Tách câu thành các ý bằng bộ từ có sẵn.
  function understand(text) {
    const typed = flat(text), marked = typed !== strip(typed);   // có gõ dấu thì so có dấu, không thì so không dấu
    let rest = marked ? typed : strip(typed);
    const found = [], at = new Map();
    for (const { i, p, bare } of PHRASES) {
      const key = " " + (marked ? p : bare) + " ", k = rest.indexOf(key);
      // "ve" có thể là "vẽ" hoặc "về", còn "pdf", "obs" thì chắc chắn
      if (k < 0 || (!marked && bare.length < 4 && p !== bare)) continue;
      rest = rest.slice(0, k) + " " + "¤".repeat(key.length - 2) + " " + rest.slice(k + key.length);
      if (!at.has(i)) { at.set(i, k); found.push(i); }
    }
    // Phần còn lại không có trong bộ từ: giữ thành ý riêng để nói thẳng là chưa thấy.
    let run = [], pos = 0; const more = [];
    const close = end => {
      const g = run.length && run.length < 9 ? guess(run) : null;
      if (g) { if (!at.has(g.i)) { at.set(g.i, end); found.push(g.i); } run.splice(g.k, g.n); }
      const w = run.filter(x => !STOP.has(x)); if (w.length && w.join("").length > 2) more.push({ t: run.join(" "), v: [run.join(" ")], e: /^[a-z0-9 ]+$/.test(run.join(" ")) ? w : [], side: false, odd: true, at: end }); run = []; };
    for (const w of rest.trim().split(" ")) { pos += w.length + 1; if (!w || w[0] === "¤" || STOP.has(w)) close(pos); else run.push(w); }
    close(pos);
    // Một chữ lẻ tiếng Việt ("sang", "dây") thường chỉ là chữ nối, có việc chính rồi thì bỏ.
    const real = found.some(i => !i.side), keep = more.filter(m => !real || m.t.includes(" ") || (marked && /^[a-z0-9]{4,}$/.test(m.t)));
    const all = [...found.map(i => ({ ...i, at: at.get(i) })), ...keep].sort((a, b) => a.at - b.at);
    // Đã có việc chính thì chỉ giữ tối đa 2 cụm lạ; câu quá dài thì lấy 6 ý đầu.
    let odd = 0; return all.filter(i => !i.odd || odd++ < 2).slice(0, 6).map(({ t, v, e, no, side, odd }) => ({ t, v, e, ...(no ? { no } : {}), side, odd: !!odd }));
  }

  // Chuẩn bị sẵn phần chữ của mỗi app hoặc repo. top: tên và nhãn chủ đề, vi: tiếng Việt, en: mô tả gốc.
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
  // Gộp ý của Gemini với bộ từ có sẵn: Gemini hiểu câu, bộ từ thì biết app trong kho hay được tả bằng chữ nào.
  const norm = p => strip(lower(p)).replace(/[^a-z0-9]+/g, " ").trim().split(" ").map(stem).join(" ");
  const join = (a, b) => [...new Map([...a, ...b].map(p => [lower(p), p])).values()];
  // Chữ đứng một mình quá chung thì khớp bừa ("learning" dính vào "deep learning").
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
    // Tính chất phụ Gemini bỏ sót (không dây, trên điện thoại…) vẫn giúp xếp thứ tự.
    for (const o of own) if (o.side && !used.has(o.t) && out.length < 6) out.push(o);
    return out;
  }
  // ---- Xếp thứ tự kết quả, dùng chung cho trang chủ và scripts/thu-tim.mjs ----
  const mains = ideas => ideas.filter(i => !i.side && !i.odd).length || ideas.filter(i => !i.side).length;
  // App mới đang bị phần mềm diệt virus báo: vẫn tìm ra, nhưng xếp sau các app làm cùng việc. Gỡ cảnh báo trong bài viết thì gỡ luôn ở đây.
  const LAST = new Set(["pixelperch"]);
  const byFit = (x, y) => y.m.main - x.m.main || y.m.n - x.m.n || y.s - x.s;
  // own: các ý bộ từ có sẵn tự hiểu, cộng thêm chút điểm khi đang xếp theo ý của Gemini. mine: hệ máy của người xem (win, mac, linux).
  function rank(ideas, items, { own, mine } = {}) {
    const need = mains(ideas);
    return items.map(x => ({ ...x, m: score(ideas, x.doc, x.facts) })).filter(x => x.m.n && (!need || x.m.main))
      .map(x => ({ ...x, s: x.m.w + (own?.length ? score(own, x.doc, x.facts).w * .5 : 0) + (x.a.kind === "gui" ? 1 : x.a.kind === "lib" ? -1.2 : 0) + (x.a.pick ? .4 : 0) + (mine && x.facts[mine] ? 1 : 0) + Math.log10((x.a.stars ?? 0) + 1) * .35 - (LAST.has(x.a.page) ? 1 : 0) })).sort(byFit);
  }
  // Repo chưa ai duyệt: ưu tiên repo nói đúng việc cần làm ngay đầu câu giới thiệu, nhiều sao và còn cập nhật.
  const LIBRARY = / (library|crate|bindings|sdk|framework|wrapper|toolkit|boilerplate|template) /;
  function rankRepos(ideas, rows, { own } = {}) {
    const need = mains(ideas), old = Date.now() - 730 * 864e5, core = ideas.filter(i => !i.side).map(ready);
    return rows.map(r => ({ r, m: score(ideas, r.doc) })).filter(x => x.m.n && (!need || x.m.main >= Math.ceil(need / 2)))
      .map(x => { const lead = x.r.doc.en.slice(0, 64) + " "; return { ...x, s: x.m.w + (own?.length ? score(own, x.r.doc).w * .5 : 0) + (core.some(i => i.re?.test(lead)) ? 1.2 : 0) + Math.log10(x.r.stars + 1) * .6 - (LIBRARY.test(x.r.doc.en) ? 1.5 : 0) - (Date.parse(x.r.pushed) < old ? .7 : 0) }; }).sort(byFit);
  }
  // ---- Ô tìm ở trang chủ ----
  const key = s => strip(lower(s)).trim(), cut = s => key(s).split(/[^a-z0-9]+/).filter(Boolean);
  const prep = a => ({ a, name: key(a.name), names: cut(a.name), words: cut(a.desc), dau: lower(a.name + " " + a.desc).split(/[^\p{L}\p{N}]+/u).filter(Boolean), path: key(new URL(a.url).pathname), doc: doc(a.name + " " + (a.topics ?? ""), a.desc, a.about), facts: { win: a.win || a.winFile, mac: !!a.mac || a.os?.includes("macOS"), linux: !!a.linux || a.os?.includes("Linux"), viet: !!a.viet } });
  // Câu nhiều chữ: chữ ngắn như "gõ", "ổ" phải đúng nguyên chữ, trừ chữ cuối vì có thể đang gõ dở.
  // Gõ có dấu thì so có dấu, để "ảnh" không ra "Gõ Nhanh".
  const has = (ws, x, marked) => ws.every((w, k) => marked ? x.dau.some(y => ws.length > 1 && (w.length === 1 || (w.length < 4 && k < ws.length - 1)) ? y === w : y.startsWith(w)) : bare(ws, x, w, k));
  const bare = (ws, x, w, k) => (() => { const last = k === ws.length - 1; return ws.length > 1 && (w.length === 1 || (w.length < 4 && !last)) ? x.words.includes(w) || x.names.includes(w) : ws.length > 1 && w.length < 4 ? [...x.words, ...x.names].some(y => y.startsWith(w)) : x.name.includes(w) || x.words.some(y => y.startsWith(w)) || (w.length > 3 && x.path.includes(w)); })();
  // Gõ tên app thì trả về list: trùng hẳn tên đứng đầu, rồi app làm được việc đó, rồi app có tên chứa chữ vừa gõ. Gõ việc cần làm thì need = true, xếp theo nhu cầu. Gõ sai tên thì like là các app tên gần giống.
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
