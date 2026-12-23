// reactor, train game, tap ripples, pointer comet. Loops run only while they are needed.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = (s) => document.querySelector(s), root = document.documentElement;
  const anchor = $(".movie"); if (!anchor) return;
  const box = document.createElement("div"); box.className = "play";
  box.innerHTML = `<section class="lab reactor"><h2>Start the reactor</h2><p>Press and hold the core until it is full.</p>
    <div class="core"><div class="rg"></div><div class="rg"></div><div class="rg"></div><button type="button" aria-label="Hold to ignite the reactor">Hold to<br>ignite</button><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/></svg></div><p class="say" role="status"></p></section>
    <section class="lab game"><h2>Syndicate Express</h2><p>Tap to switch tracks. Catch the atoms, miss the barriers.</p><canvas tabindex="0" role="img" aria-label="Train game. Press space to switch tracks."></canvas>
    <div class="nums"><div><b id="g-now">0</b>Score</div><div><b id="g-best">0</b>Your best</div></div><div class="row"><button type="button" id="g-go">Start the train</button><a id="g-share" hidden target="_blank" rel="noopener noreferrer">Challenge on WhatsApp</a></div></section>`;
  anchor.after(box);
  const ring = (host, x, y, cls, scale, ms) => { const r = document.createElement("div"); r.className = cls; r.setAttribute("aria-hidden", "true"); if (x != null) { r.style.left = x + "px"; r.style.top = y + "px"; } host.append(r);
    r.animate([{ transform: "scale(.1)", opacity: 1 }, { transform: `scale(${scale})`, opacity: 0 }], { duration: ms, easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = () => r.remove(); };

  // ---- reactor ----
  const core = $(".core"), btn = $(".core button"), arc = $(".core circle"), say = $(".reactor .say"); let charge = 0, hold = false, busy = false, last = 0, spin = [];
  const rate = (v) => { if (!spin.length) spin = [...core.querySelectorAll(".rg")].flatMap((r) => r.getAnimations()); spin.forEach((a) => { a.playbackRate = v; }); };
  const ignite = () => { charge = 0; hold = false; arc.style.strokeDashoffset = 301.6; btn.style.transform = "";
    if (!still) { for (let i = 0; i < 3; i++) setTimeout(() => ring(core, null, null, "boomring", 5 + i * 2, 1100), i * 150);
      for (let i = 0; i < 34; i++) { const s = document.createElement("div"), a = Math.random() * 6.283, d = 110 + Math.random() * 190; s.className = "spark"; s.style.cssText = `position:absolute;left:50%;top:50%;background:${["#D3F26F", "#fff", "#1FA365"][i % 3]}`; core.append(s);
        s.animate([{ transform: "scale(1.4)" }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(500deg) scale(0)` }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = () => s.remove(); }
      rate(5); setTimeout(() => rate(1), 3500); }
    say.replaceChildren(); [..."Syndicate online"].forEach((c, i) => { if (c === " ") { say.append(" "); return; } const s = document.createElement("s"); s.textContent = c; say.append(s); if (!still) s.animate([{ transform: "translateY(60px) scale(2.4) rotate(30deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 500, delay: i * 40, fill: "backwards", easing: "cubic-bezier(.2,1.4,.4,1)" }); });
    btn.innerHTML = "Again"; };
  const tick = (t) => { const dt = Math.min(50, t - last); last = t; charge = Math.max(0, Math.min(1, charge + (hold ? dt / 1500 : -dt / 700))); arc.style.strokeDashoffset = 301.6 * (1 - charge);
    if (!still) { btn.style.transform = `scale(${1 + charge * .22}) translate(${(Math.random() - .5) * charge * 7}px,${(Math.random() - .5) * charge * 7}px)`; rate(1 + charge * 4); }
    if (charge >= 1) { busy = false; ignite(); return; } if (hold || charge > 0) requestAnimationFrame(tick); else { busy = false; btn.style.transform = ""; if (!still) rate(1); } };
  const press = () => { hold = true; if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(tick); } }, drop = () => { hold = false; };
  btn.addEventListener("pointerdown", press); ["pointerup", "pointercancel", "pointerleave", "blur"].forEach((n) => btn.addEventListener(n, drop)); btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) press(); } }); btn.addEventListener("keyup", drop);

  // ---- train game ----
  const cv = $(".game canvas"), g = cv.getContext("2d"), nowEl = $("#g-now"), bestEl = $("#g-best"), go = $("#g-go"), share = $("#g-share"); let W = 0, H = 0, k = 1, on = false, best = 0, S = null, seen = false;
  try { best = Number(localStorage.getItem("tk27-best")) || 0; } catch {} bestEl.textContent = best;
  const fit = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; k = Math.min(1.75, devicePixelRatio || 1); W = r.width; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); draw(); };
  const fresh = () => ({ lane: 1, y: 1, x: 0, v: 215, score: 0, items: [], next: 1020, dead: false, sparks: [], shake: 0 });
  const laneY = (l) => H * (.5 + l * .3);
  function draw() { const s = S || fresh(), t = s.x; g.save(); if (s.shake > 0) g.translate((Math.random() - .5) * s.shake, (Math.random() - .5) * s.shake);
    g.fillStyle = "#0B3B28"; g.fillRect(-9, -9, W + 18, H + 18); g.fillStyle = "#D3F26F"; g.beginPath(); g.arc(W * .8, H * .2, H * .1, 0, 7); g.fill();
    g.fillStyle = "#0B5A3C"; for (let i = -1; i < W / 170 + 2; i++) { const x = i * 170 - (t * .22 % 170); g.beginPath(); g.moveTo(x, H * .4); g.quadraticCurveTo(x + 85, H * .12, x + 170, H * .4); g.fill(); }
    g.fillStyle = "#04150D"; g.fillRect(-9, H * .36, W + 18, H);
    for (let l = 0; l < 2; l++) { const y = laneY(l) + 19; g.fillStyle = "#2C5A3A"; for (let i = -1; i < W / 36 + 2; i++) g.fillRect(i * 36 - (t % 36), y + 4, 18, 5); g.fillStyle = "#A9C6B1"; g.fillRect(-9, y, W + 18, 3); }
    for (const o of s.items) { const x = o.x - t, y = laneY(o.l); if (x < -60 || x > W + 60) continue;
      if (o.atom) { if (o.got) continue; const p = 1 + Math.sin(t / 26) * .12; g.fillStyle = "#D3F26F"; g.beginPath(); g.arc(x, y, 8 * p, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, y, 16, 6, t / 70, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x, y, 16, 6, t / 70 + 1.57, 0, 7); g.stroke(); }
      else { g.fillStyle = "#fff"; g.fillRect(x - 13, y - 20, 26, 38); g.fillStyle = "#D93A2B"; for (let i = 0; i < 3; i++) g.fillRect(x - 13, y - 20 + i * 14, 26, 7); g.fillStyle = "#7B1A12"; g.fillRect(x - 17, y + 15, 34, 5); } }
    const tx = 26, ty = laneY(s.y) + Math.sin(t / 11) * .8; g.save(); g.translate(tx, ty); g.rotate((s.lane - s.y) * .22);
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
    g.fillStyle = "#EFF8EA"; rr(-20, -17, 42, 30, 5); g.fillStyle = "#1FA365"; g.beginPath(); g.moveTo(26, -17); g.lineTo(48, -17); g.quadraticCurveTo(64, -12, 70, 13); g.lineTo(26, 13); g.fill(); g.fillStyle = "#062E22"; g.fillRect(-13, -10, 12, 9); g.fillRect(4, -10, 12, 9); g.beginPath(); g.moveTo(44, -11); g.quadraticCurveTo(55, -9, 58, 0); g.lineTo(44, 0); g.fill();
    g.fillStyle = "#D3F26F"; for (const x of [-10, 10, 36, 56]) { g.beginPath(); g.arc(x, 15, 5, 0, 7); g.fill(); } g.restore();
    for (const p of s.sparks) { g.globalAlpha = Math.max(0, p.a); g.fillStyle = p.c; g.fillRect(p.x, p.y, 5, 5); } g.globalAlpha = 1; g.restore();
    if (!on) { g.fillStyle = "rgba(2,14,7,.62)"; g.fillRect(0, 0, W, H); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "800 26px Manrope,system-ui,sans-serif"; g.fillText(s.dead ? `Crashed at ${s.score}` : "Tap to start", W / 2, H / 2 + 2); if (s.dead) { g.fillStyle = "#D3F26F"; g.font = "700 16px Manrope,system-ui,sans-serif"; g.fillText(s.record ? "New best score" : "Tap to try again", W / 2, H / 2 + 30); } } }
  const puff = (y, c, n) => { for (let i = 0; i < n; i++) S.sparks.push({ x: 80, y, vx: (Math.random() - .3) * 260, vy: (Math.random() - .5) * 260, a: 1, c }); };
  let prev = 0; const loop = (t) => { if (!on) return; const dt = Math.min(.04, (t - prev) / 1000); prev = t; const s = S; s.v = Math.min(560, s.v + dt * 7.5); s.x += s.v * dt; s.y += (s.lane - s.y) * Math.min(1, dt * 15); s.shake *= .9;
    // always one open track, and enough room to react
    while (s.next < s.x + W + 320) { const l = Math.random() < .5 ? 0 : 1; s.items.push({ x: s.next, l }); if (Math.random() < .8) s.items.push({ x: s.next + (Math.random() < .5 ? 0 : 90), l: 1 - l, atom: true }); s.next += s.v * (.78 + Math.random() * .62) + 70; }
    s.items = s.items.filter((o) => o.x > s.x - 80);
    for (const o of s.items) { const x = o.x - s.x; if (Math.abs(s.y - o.l) > .5) { continue; } if (o.atom) { if (!o.got && x < 104 && x > 0) { o.got = true; s.score += 5; puff(laneY(o.l), "#D3F26F", 8); } } else if (x < 104 && x > 2) { crash(); return; } }
    for (const o of s.items) if (!o.atom && !o.passed && o.x - s.x < 0) { o.passed = true; s.score++; }
    for (const p of s.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.9; } s.sparks = s.sparks.filter((p) => p.a > 0); if (nowEl.textContent !== String(s.score)) nowEl.textContent = s.score; draw(); requestAnimationFrame(loop); };
  const crash = () => { on = false; S.dead = true; S.at = performance.now(); puff(laneY(S.y), "#FF8A5C", 0); nowEl.textContent = S.score; if (S.score > best) { best = S.score; S.record = true; bestEl.textContent = best; try { localStorage.setItem("tk27-best", String(best)); } catch {} }
    draw(); if (!still) cv.animate([{ transform: "translate(-7px,4px)" }, { transform: "translate(7px,-4px)" }, { transform: "translate(-4px,2px)" }, { transform: "none" }], { duration: 320 }); go.textContent = "Play again"; share.hidden = false; share._t = (`Maine Syndicate Express me ${S.score} score kiya. Beat karke dikhao: https://warrior2025-eng.github.io/techkriti-27/#game`); };
  share.href = "#game"; share.addEventListener("click", () => { share.href = "https://wa.me/?text=" + encodeURIComponent(share._t || ""); setTimeout(() => { share.href = "#game"; }, 400); });
  const start = () => { S = fresh(); on = true; prev = performance.now(); nowEl.textContent = "0"; go.textContent = "Restart"; share.hidden = true; requestAnimationFrame(loop); };
  const act = () => { if (on) S.lane = 1 - S.lane; else if (!S || performance.now() - S.at > 450) start(); };
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); cv.focus({ preventScroll: true }); act(); }); cv.addEventListener("keydown", (e) => { if ([" ", "ArrowUp", "ArrowDown", "Enter"].includes(e.key)) { e.preventDefault(); if (!e.repeat) act(); } });
  go.onclick = () => { start(); cv.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" }); cv.focus({ preventScroll: true }); };
  new ResizeObserver(fit).observe(cv); if ("IntersectionObserver" in window) new IntersectionObserver((es) => { if (!es[0].isIntersecting && on) { on = false; S = null; go.textContent = "Start the train"; draw(); } }).observe(cv);
  document.addEventListener("visibilitychange", () => { if (document.hidden && on) { on = false; S = null; go.textContent = "Start the train"; draw(); } });
  if (location.hash === "#game") setTimeout(() => cv.scrollIntoView({ block: "center" }), 900);
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting))); io.observe($(".reactor")); }
  if (still) return;

  // ---- ripples, comet, bands that speed up with the scroll ----
  const quiet = "a,button,input,canvas,dialog,.film-btn,.intro,label"; let downAt = null;
  addEventListener("pointerdown", (e) => { downAt = e.target.closest?.(quiet) ? null : [e.clientX, e.clientY]; }, { passive: true });
  addEventListener("pointerup", (e) => { if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 10) return; ring(document.body, e.clientX, e.clientY, "ripple", 4, 700); setTimeout(() => ring(document.body, e.clientX, e.clientY, "ripple", 2.4, 600), 110); }, { passive: true });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) { const dots = Array.from({ length: 7 }, (_, i) => { const d = document.createElement("div"); d.className = "comet"; d.setAttribute("aria-hidden", "true"); d.style.opacity = 0; document.body.append(d); return { d, x: 0, y: 0, s: 1 - i / 8 }; }); let mx = 0, my = 0, run = false, stop = 0;
    const step = () => { let px = mx, py = my, far = 0; dots.forEach((o) => { o.x += (px - o.x) * .42; o.y += (py - o.y) * .42; far = Math.max(far, Math.abs(px - o.x) + Math.abs(py - o.y)); o.d.style.transform = `translate(${o.x + 14}px,${o.y + 16}px) scale(${o.s})`; o.d.style.opacity = far > 1.5 ? o.s * .85 : 0; px = o.x; py = o.y; }); if (far > .5 || performance.now() < stop) requestAnimationFrame(step); else { run = false; dots.forEach((o) => { o.d.style.opacity = 0; }); } };
    addEventListener("pointermove", (e) => { if (root.classList.contains("lite") || document.querySelector("dialog[open]")) return; mx = e.clientX; my = e.clientY; stop = performance.now() + 120; if (!run) { run = true; dots.forEach((o) => { if (!o.x) { o.x = mx; o.y = my; } }); requestAnimationFrame(step); } }, { passive: true }); }
  const run = [...document.querySelectorAll(".bands span")].flatMap((n) => n.getAnimations()); let sy = scrollY, boost = 1, easing = false;
  const calm = () => { boost += (1 - boost) * .07; run.forEach((a) => { a.playbackRate = boost; }); if (boost > 1.05) requestAnimationFrame(calm); else easing = false; };
  addEventListener("scroll", () => { const d = Math.abs(scrollY - sy); sy = scrollY; boost = Math.min(9, boost + d / 26); if (!easing) { easing = true; requestAnimationFrame(calm); } }, { passive: true });
  const name = document.title; document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "The train is leaving..." : name; });
})();
