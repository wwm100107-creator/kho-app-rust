(() => {
  const form = document.getElementById("nhan"), say = document.getElementById("nhan-bao"), send = form.querySelector('[type="submit"]');
  Goi.state().then(st => { if (!st.kho) { send.disabled = true; say.textContent = "Messages are unavailable right now. Please come back later."; } });
  form.addEventListener("submit", async e => {
    e.preventDefault(); send.disabled = true; say.textContent = "Sending…";
    const back = form.lh.value.trim(), r = await Goi.send("nhan", { tin: form.tin.value, lh: back, web: form.web.value }); send.disabled = false;
    if (r.loi) { say.textContent = r.loi; return; }
    form.querySelectorAll("label, [type=submit], .huong-dan").forEach(x => x.hidden = true);
    say.textContent = back ? "Sent, thank you. If it needs a reply, I’ll use the contact you left." : "Sent, thank you.";
  });
})();
