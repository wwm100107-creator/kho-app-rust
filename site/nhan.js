// Ô nhắn cho người làm web ở trang giới thiệu. Tin đi thẳng tới Telegram của chủ web.
(() => {
  const form = document.getElementById("nhan"), say = document.getElementById("nhan-bao"), send = form.querySelector('[type="submit"]');
  Goi.state().then(st => { if (!st.kho) { send.disabled = true; say.textContent = "Ô nhắn đang tạm nghỉ, bạn quay lại sau nhé."; } });
  form.addEventListener("submit", async e => {
    e.preventDefault(); send.disabled = true; say.textContent = "Đang gửi…";
    const back = form.lh.value.trim(), r = await Goi.send("nhan", { tin: form.tin.value, lh: back, web: form.web.value }); send.disabled = false;
    if (r.loi) { say.textContent = r.loi; return; }
    form.querySelectorAll("label, [type=submit], .huong-dan").forEach(x => x.hidden = true);
    say.textContent = back ? "Đã gửi, cảm ơn bạn. Cần trả lời thì mình sẽ liên hệ theo cách bạn để lại." : "Đã gửi, cảm ơn bạn.";
  });
})();
