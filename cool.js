(() => {
  const pay = document.getElementById("payment"); if (!pay) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // moving train
  const wheel = (x) => `<g class="wh"><circle cx="${x}" cy="206" r="13" fill="#062E22" stroke="#D3F26F" stroke-width="3"/><path d="M${x - 9} 206H${x + 9}M${x} 197V215" stroke="#D3F26F" stroke-width="2"/></g>`;
  let cars = "", wheels = "";
  for (let c = 0; c < 4; c++) { const x = -150 + c * 196;
    cars += `<rect x="${x + 184}" y="188" width="16" height="7" fill="#062E22"/><rect x="${x}" y="122" width="188" height="78" rx="9" fill="#EFF8EA"/><rect x="${x}" y="172" width="188" height="12" fill="#0B7A4B"/>`;
    for (let w = 0; w < 4; w++) cars += `<rect x="${x + 15 + w * 41}" y="137" width="32" height="26" rx="5" fill="${(c + w) % 3 ? "#D3F26F" : "#0B4A33"}"/>`;
    for (const o of [32, 62, 126, 156]) wheels += wheel(x + o); }
  const hill = (d, f) => `<path d="${d}" fill="${f}"/><path d="${d}" transform="translate(800)" fill="${f}"/>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const s = document.createElement("div"); s.className = "scene"; s.setAttribute("aria-hidden", "true");
  s.innerHTML = `<svg viewBox="0 0 800 240" preserveAspectRatio="xMaxYMax slice"><circle cx="668" cy="76" r="44" fill="#D3F26F"/>
    <g class="far">${hill("M0 170Q100 95 200 140T400 128T600 142T800 170V240H0Z", "#1D8150")}</g>
    <g class="near">${hill("M0 196Q110 150 230 182T470 172T800 196V240H0Z", "#0B4A33")}</g>
    <g class="pole">${rep(6, (i) => `<path d="M${i * 260 + 40} 218V84M${i * 260 + 22} 96H${i * 260 + 58}" stroke="#062E22" stroke-width="5"/>`)}</g>
    <rect y="219" width="800" height="21" fill="#04150D"/><g class="tie">${rep(24, (i) => `<rect x="${i * 40}" y="226" width="20" height="5" fill="#2C5A3A"/>`)}</g><rect y="218" width="800" height="4" fill="#D3F26F"/>
    <g class="train"><g class="bob"><path class="beam" d="M748 176L830 140V222L748 192Z" fill="#F3FFC4" opacity=".85"/>${cars}<path d="M634 122H682Q724 128 748 178V200H634Z" fill="#0B7A4B"/><path d="M674 136Q706 142 722 166H674Z" fill="#062E22"/><rect x="738" y="180" width="11" height="9" rx="3" fill="#F3FFC4"/></g>${wheels}${wheel(668)}${wheel(716)}</g></svg><div class="board"><i></i></div>`;
  pay.prepend(s);
  const lines = ["MEERUT TO IIT KANPUR", "ARRIVE 27 JAN, AFTERNOON", "EVENT 28 TO 31 JAN", "DEPART 1 FEB, MORNING"], led = s.querySelector("i"); let ln = 0;
  const write = () => { const t = lines[ln++ % lines.length]; if (still) { led.textContent = t; return; } let k = 0; const id = setInterval(() => { led.textContent = t.slice(0, ++k); if (k >= t.length) clearInterval(id); }, 35); };
  write(); if (!still) setInterval(write, 3600);
  // corner marks around the QR
  const qr = pay.querySelector(".scan img"); if (qr) { const f = document.createElement("div"); f.className = "frame"; qr.replaceWith(f); f.append(qr); }
  // live time left to pay
  const due = pay.querySelector(".due"), end = new Date("2026-12-27T00:00:00+05:30").getTime();
  if (due) { const box = document.createElement("div"); box.className = "left"; due.append(box); let timer;
    const cells = ["days", "hours", "mins", "secs"].map((n) => { const c = document.createElement("span"), b = document.createElement("b"); c.append(b, n); box.append(c); return b; });
    const run = () => { const ms = end - Date.now(); if (ms <= 0) { clearInterval(timer); box.classList.add("over"); box.textContent = "The deadline is over. Message Pranjal if your payment is pending."; return; }
      const t = Math.floor(ms / 1000); [Math.floor(t / 86400), Math.floor(t / 3600) % 24, Math.floor(t / 60) % 60, t % 60].forEach((v, i) => { cells[i].textContent = String(v).padStart(2, "0"); }); };
    timer = setInterval(run, 1000); run(); }
  // numbers count up when seen
  if (still || !("IntersectionObserver" in window)) { s.classList.add("on"); return; }
  const count = (n) => { const full = n.textContent, to = Number(full.replace(/\D/g, "")), t0 = performance.now(); if (!to) return;
    const go = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 1100)); if (k >= 1) { n.textContent = full; return; } n.textContent = "₹" + Math.round(to * (1 - Math.pow(1 - k, 4))).toLocaleString("en-IN"); requestAnimationFrame(go); };
    requestAnimationFrame(go); };
  const bar = pay.querySelector(".fund"); pay.classList.add("wait");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target);
    if (e.target === s) s.classList.add("on"); else if (e.target === bar) pay.classList.remove("wait"); else count(e.target); }), { threshold: .3 });
  [s, bar, ...pay.querySelectorAll(".tk strong,.fl b,.led dd")].forEach((n) => n && io.observe(n));
})();
// payment window, opened by every pay button
(() => {
  const ID = "mrsrivastav7668@nyes", OPT = [[3600, "Meerut member", "Techkriti 27 balance"]];
  const inr = (n) => "₹" + n.toLocaleString("en-IN");
  const d = document.createElement("dialog"); d.className = "paybox"; d.setAttribute("aria-label", "Pay for the trip");
  d.innerHTML = `<header><b>Pay for the trip</b><button type="button" class="x" aria-label="Close">×</button></header><div class="one"><b>₹3,600</b>Balance per Meerut member</div>
    <img width="230" height="230"><div>Scan with any UPI app. Payee: <b>Pranjal Srivastav</b></div><a class="go-upi"></a>
    <div class="idrow"><span><small>UPI ID</small>${ID}</span><button type="button" class="cp">Copy</button></div>
    <p class="help" role="status" hidden></p><form class="paid" novalidate><h3>Paid? Get your boarding pass</h3><label for="utr">UTR or UPI ref number, 12 digits</label><div class="utr"><input id="utr" name="utr" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="Open the payment in your UPI app"><button type="submit" hidden>Get pass</button></div><p class="bad" role="alert" hidden></p></form>`;
  document.body.append(d);
  const q = (s) => d.querySelector(s), help = q(".help"), say = (t) => { help.textContent = t; help.hidden = !t; }; let amt = 3600, timer;
  const pick = (a) => { const o = OPT.find((x) => x[0] === a) || OPT[0]; amt = o[0]; say(""); clearTimeout(timer);
    d.querySelectorAll("[data-a]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.a) === amt)));
    const im = q("img"); im.src = `pay-${amt}-qr.png`; im.alt = `UPI QR code to pay ${inr(amt)} to Pranjal Srivastav`;
    q(".go-upi").textContent = `Open UPI app, pay ${inr(amt)}`;
    q(".go-upi").href = `upi://pay?pa=${encodeURIComponent(ID)}&pn=Pranjal%20Srivastav&am=${amt}&tn=${encodeURIComponent(o[2])}&cu=INR`; };
  // the boarding pass opens only after a payment reference is entered; the page cannot check it with the bank, so it is printed on the pass
  const pf = q(".paid"), utr = q("#utr"), go = q(".paid button"), bad = q(".bad"), clean = () => utr.value.replace(/\D/g, "");
  const valid = (r) => /^\d{12}$/.test(r) && !/^(\d)\1{11}$/.test(r) && r !== "123456789012";
  const unlock = (r) => { document.body.classList.add("paid-ok"); document.body.dataset.ref = r; };
  utr.oninput = () => { go.hidden = !valid(clean()); bad.hidden = true; };
  pf.onsubmit = (e) => { e.preventDefault(); const r = clean(); if (!valid(r)) { bad.textContent = "Enter the 12 digit number from your payment details."; bad.hidden = false; return; }
    unlock(r); try { localStorage.setItem("tk27-ref", r); } catch {} d.close(); document.getElementById("goBtn").click(); };
  try { const r = localStorage.getItem("tk27-ref"); if (r && valid(r)) unlock(r); } catch {}
  const open = (a) => { pick(a); d.showModal ? d.showModal() : d.setAttribute("open", ""); };
  d.querySelectorAll("[data-a]").forEach((b) => { b.onclick = () => pick(Number(b.dataset.a)); });
  q(".x").onclick = () => d.close(); d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); d.addEventListener("close", () => clearTimeout(timer));
  // wait for the UPI app; if this page is still in front, show the other ways to pay
  const watch = () => { clearTimeout(timer); timer = setTimeout(() => { if (!document.hidden) say("UPI app did not open? Take a screenshot of this QR and upload it in your UPI app's scanner. Or copy the UPI ID and pay ₹3,600."); }, 1500); };
  q(".go-upi").addEventListener("click", watch);
  const copy = async () => { let ok = false;
    try { await navigator.clipboard.writeText(ID); ok = true; } catch { const t = document.createElement("textarea"); t.value = ID; q(".idrow").append(t); t.select(); try { ok = document.execCommand("copy"); } catch {} t.remove(); }
    say(ok ? `UPI ID copied. Paste it in your UPI app and enter ${inr(amt)}.` : "Could not copy. Press and hold the UPI ID to copy it."); };
  q(".cp").onclick = copy;
  // on a phone the button itself is the UPI link, so one tap goes to the app; on a laptop it shows the QR
  const framed = self !== top, phone = !framed && matchMedia("(pointer: coarse)").matches; pick(3600);
  // inside the Claude viewer app links are blocked, so the main action there is to copy the UPI ID
  if (framed) { q(".go-upi").style.display = "none"; q(".idrow button").remove(); const b = document.createElement("button"); b.type = "button"; b.className = "cp big"; b.textContent = "Copy UPI ID"; b.onclick = copy; q(".idrow").after(b);
    const ol = document.createElement("ol"); ["Copy the UPI ID", "Open your UPI app and paste it", "Pay ₹3,600 to Pranjal Srivastav"].forEach((t) => { const l = document.createElement("li"); l.textContent = t; ol.append(l); }); b.after(ol); }
  const btns = document.querySelectorAll('.paynow, .tk a[href^="upi:"]');
  if (phone) btns.forEach((a) => { a.href = q(".go-upi").href; }); else btns.forEach((a) => { a.href = "#payment"; });
  // the Claude viewer blocks app links, so there the pay buttons open the same page on its own website, where they work
  if (framed) { btns.forEach((a) => { a.href = "https://warrior2025-eng.github.io/techkriti-27/#pay"; a.target = "_blank"; a.rel = "noopener noreferrer"; }); return; }
  if (location.hash === "#pay") open(3600);
  btns.forEach((a) => a.addEventListener("click", (e) => { if (!phone) e.preventDefault(); open(3600); if (phone) watch(); }));
})();
