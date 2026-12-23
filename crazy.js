// holds both games, tap ripples, pointer comet. Loops run only while they are needed.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = (s) => document.querySelector(s), root = document.documentElement;
  const anchor = $(".movie"); if (!anchor) return;
  const box = document.createElement("div"); box.className = "play";
  box.innerHTML = `<section class="lab reactor" id="reactor"><h2>Light a star</h2><p>Hold to heat, let go to cool. Keep the white dot inside the bright band. Too hot and it shuts down.</p>
    <ol class="stg"><li>Spark</li><li>Plasma</li><li>Star</li></ol>
    <div class="core"><canvas aria-hidden="true"></canvas><button type="button" aria-describedby="r-say">Hold to<br>start</button></div>
    <div class="pw"><i></i></div><p class="say" id="r-say" role="status">Three stages. Can you reach the star?</p>
    <div class="nums"><div><b id="r-now">0.0</b>Seconds</div><div><b id="r-best">-</b>Your best</div></div><div class="row"><a id="r-share" href="#reactor" hidden target="_blank" rel="noopener noreferrer">Challenge on WhatsApp</a></div></section>
    <section class="lab game"><h2>Syndicate Express</h2><p>Meerut to Kanpur on three tracks. Tap above or below the train to change track.</p><canvas tabindex="0" role="img" aria-label="Train game. Use the up and down arrow keys to change track."></canvas>
    <ul class="keys"><li><i class="k1"></i>Atom, points</li><li><i class="k2"></i>Shield, one free hit</li><li><i class="k3"></i>Magnet, pulls atoms</li><li><i class="k4"></i>Fusion, smash through</li></ul>
    <div class="nums"><div><b id="g-now">0</b>Score</div><div><b id="g-mul">x1</b>Combo</div><div><b id="g-best">0</b>Your best</div></div><div class="row"><button type="button" id="g-go">Start the train</button><a id="g-share" hidden target="_blank" rel="noopener noreferrer">Challenge on WhatsApp</a></div></section>`;
  anchor.after(box);
  const ring = (host, x, y, cls, scale, ms) => { const r = document.createElement("div"); r.className = cls; r.setAttribute("aria-hidden", "true"); if (x != null) { r.style.left = x + "px"; r.style.top = y + "px"; } host.append(r);
    r.animate([{ transform: "scale(.1)", opacity: 1 }, { transform: `scale(${scale})`, opacity: 0 }], { duration: ms, easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = () => r.remove(); };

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
