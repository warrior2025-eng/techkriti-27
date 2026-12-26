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
  // numbers count up when seen
  if (still || !("IntersectionObserver" in window)) { s.classList.add("on"); return; }
  const count = (n) => { const full = n.textContent, to = Number(full.replace(/\D/g, "")), t0 = performance.now(); if (!to) return;
    const go = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 1100)); if (k >= 1) { n.textContent = full; return; } n.textContent = (full[0] === "-" ? "- ₹" : "₹") + Math.round(to * (1 - Math.pow(1 - k, 4))).toLocaleString("en-IN"); requestAnimationFrame(go); };
    requestAnimationFrame(go); };
  const bar = pay.querySelector(".fund"); pay.classList.add("wait");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target);
    if (e.target === s) s.classList.add("on"); else if (e.target === bar) pay.classList.remove("wait"); else count(e.target); }), { threshold: .3 });
  [s, bar, ...pay.querySelectorAll(".tk strong,.fl b,.led dd")].forEach((n) => n && io.observe(n));
})();
