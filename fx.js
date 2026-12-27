// motion layer: opening, title, scroll train, crossing bands, section arrivals. Uses transform and opacity only.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const make = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.setAttribute("aria-hidden", "true"); if (html) e.innerHTML = html; return e; };
  // crossing bands under the first section
  const line = "TECHKRITI'27 &nbsp; IIT KANPUR &nbsp; 28 TO 31 JAN &nbsp; 13 MEMBERS &nbsp; FUSIONX SYNDICATE &nbsp; ".repeat(4);
  $(".hero").after(make("div", "bands", `<div><span>${line}${line}</span></div><div><span>${line}${line}</span></div>`));
  if (still) return;
  const later = []; let begun = false; const begin = () => { if (!begun) { begun = true; later.forEach((f) => f()); } }, onBegin = (f) => { begun ? f() : later.push(f); };
  // opening, once per visit
  let seen = ["#agent", "#game", "#reactor", "#ranks", "#crew"].includes(location.hash) || /^#(event|join)-/.test(location.hash); try { seen = seen || sessionStorage.getItem("tk27-intro") === "1"; sessionStorage.setItem("tk27-intro", "1"); } catch {}
  if (!seen) { const row = (w, from) => `<div class="ir">${[...w].map((c, i) => `<b style="--d:${900 + (from + i) * 55}ms">${c}</b>`).join("")}</div>`, o = make("div", "intro", `<div class="ic"><div class="ib">${row("TECHKRITI", 0)}${row("'27", 9)}<em></em></div><div class="iw"><small></small><small></small><small></small><small></small></div></div><div class="it"></div><span>Tap to enter</span>`);
    // a tap opens the doors and lets the sound start; without one they open by themselves
    document.body.append(o); let done = false; const go = () => { if (done) return; done = true; o.classList.add("open"); setTimeout(() => o.remove(), 1050); begin(); }; o.onclick = go; setTimeout(go, 3600); }
  // title letters
  const t = $(".title"); if (t) { const second = $("b", t).textContent, first = t.textContent.replace(second, "").trim(); t.setAttribute("aria-label", `${first} ${second}`);
    const mix = (k) => { const a = [74, 222, 128], b = [217, 249, 157]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; };
    const word = (w, cls, col) => `<span class="w ${cls}" aria-hidden="true">${[...w].map((c, i) => c === " " ? " " : `<s style="--i:${i}${col ? `;color:${mix(i / w.length)}` : ""}">${c}</s>`).join("")}</span>`;
    t.innerHTML = word(first, "w1") + word(second, "w2", true); t.style.setProperty("--d", "150ms"); t.classList.add("hold");
    onBegin(() => { t.classList.remove("hold"); t.classList.add("go-in"); setTimeout(() => { t.classList.remove("go-in"); t.classList.add("wave"); }, 1700); }); }
  // small train on a rail that follows the scroll
  const rail = make("div", "railtop", `<em></em><svg viewBox="0 0 84 20"><rect y="3" width="25" height="13" rx="3" fill="#EFF8EA"/><rect x="28" y="3" width="25" height="13" rx="3" fill="#EFF8EA"/><path d="M56 3h12q10 1 15 11v2H56z" fill="#1FA365"/><path d="M4 6h5v4H4zM12 6h5v4h-5zM32 6h5v4h-5zM40 6h5v4h-5z" fill="#062E22"/><g fill="#D3F26F"><circle cx="6" cy="17" r="2.6"/><circle cx="19" cy="17" r="2.6"/><circle cx="34" cy="17" r="2.6"/><circle cx="47" cy="17" r="2.6"/><circle cx="62" cy="17" r="2.6"/><circle cx="75" cy="17" r="2.6"/></g></svg>`);
  document.body.append(rail); const bar = $("em", rail), loco = $("svg", rail); let queued = false;
  const move = () => { queued = false; const max = root.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0, x = p * (innerWidth - 84); loco.style.transform = `translateX(${x}px)`; bar.style.transform = `scaleX(${(x + 6) / innerWidth})`; rail.classList.toggle("show", scrollY > 90); };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true }); addEventListener("resize", move); move();
  // sections arrive as they are reached
  if ("IntersectionObserver" in window) {
    const plan = [[".facts>div", "z"], [".count>div", "z"], [".hero .paynow", "l"], [".hero .sp", "r"], [".sum>h2", "l"], [".tk", ""], [".due", "r"], [".scan", ""], [".must", "l"], [".sum>h3", "l"], [".led>div", "r"], [".who", ""], [".movie", "l"]];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: .05 });
    const show = (n) => { n.classList.add("in"); setTimeout(() => { n.classList.remove("rv", "in", "l", "r", "z"); n.style.removeProperty("--dl"); }, 1500); };
    const wait = []; for (const [sel, kind] of plan) $$(sel).filter((n) => !(n instanceof SVGElement)).forEach((n, i) => { n.classList.add("rv"); if (kind) n.classList.add(kind); n.style.setProperty("--dl", `${Math.min(i, 5) * 90}ms`); wait.push(n); });
    onBegin(() => setTimeout(() => wait.forEach((n) => io.observe(n)), 200));
    const sc = $(".scene"); if (sc) { const so = new IntersectionObserver((es) => { if (es[0].isIntersecting) { so.disconnect(); setTimeout(() => { const p = $("#payment"); p.classList.add("shook"); setTimeout(() => p.classList.remove("shook"), 600); }, 800); } }, { threshold: .5 }); so.observe(sc); }
  }
  // cards lean toward the mouse on a laptop
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) ["#payment .tk", ".scan", ".movie", ".hero .paynow"].forEach((s) => { const n = $(s); if (!n) return;
    n.addEventListener("pointermove", (e) => { if (n.classList.contains("rv")) return; n.classList.add("tilt"); const r = n.getBoundingClientRect(); n.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 9}deg) scale(1.015)`; });
    n.addEventListener("pointerleave", () => { n.style.transform = ""; }); });
  // sparks from any main button
  document.addEventListener("click", (e) => { const b = e.target.closest?.(".paynow,.tk a,.go-upi,.go,.btn,.paid button,.chip"); if (!b || !b.animate || !e.clientX) return; const host = b.closest("dialog") || document.body;
    for (let i = 0; i < 16; i++) { const s = make("div", "spark"), a = i / 16 * 6.283 + Math.random() * .4, d = 50 + Math.random() * 80; s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${["#D3F26F", "#1FA365", "#fff"][i % 3]}`; host.append(s);
      s.animate([{ transform: "scale(1)" }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 30}px) rotate(${a * 200}deg) scale(0)` }], { duration: 650, easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = () => s.remove(); } });
  // drop the constant motion if this device cannot keep up
  let slow = 0, good = 0; const check = () => { if (document.hidden || !document.hasFocus()) return setTimeout(check, 3000); let n = 0; const s = performance.now(), f = () => { n++; const e = performance.now() - s; if (e < 2500) return requestAnimationFrame(f); if (document.hidden || !document.hasFocus()) return setTimeout(check, 3000); const fps = n / (e / 1000), lite = root.classList.contains("lite"); if (fps < 22) { good = 0; if (++slow > 3) root.classList.add("lite"); } else { slow = 0; if (lite && fps > 45 && ++good > 1) { root.classList.remove("lite"); good = 0; } } if (lite || slow || performance.now() < 4e4) setTimeout(check, 4000); }; requestAnimationFrame(f); };
  setTimeout(check, 12000);
  if (seen) begin();
  // let the pause rule cover the new moving parts too
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting))); io.observe($(".bands")); }
})();
