// Station board countdown to 27 January 2027, India time. The little train makes one run every minute.
(() => {
  const old = document.querySelector(".count"); if (!old) return; const still = matchMedia("(prefers-reduced-motion: reduce)").matches, TO = Date.parse("2027-01-27T00:00:00+05:30");
  const fl = (n) => `<div class="set">${'<div class="fl"></div>'.repeat(n)}</div>`, b = document.createElement("div"); b.className = "flapb";
  b.innerHTML = `<div class="bx"><div class="day" role="timer" aria-live="off">${fl(2)}<p><span class="dw">days</span><small>until we reach IIT Kanpur</small></p></div><div class="hms" aria-hidden="true"><div>${fl(2)}<span>hours</span></div><div>${fl(2)}<span>minutes</span></div><div>${fl(2)}<span>seconds</span></div></div>
    <div class="rail" aria-hidden="true"><div class="run"><svg viewBox="0 0 92 34"><rect y="3" width="42" height="25" rx="5" fill="#EFF8EA"/><path d="M46 3h22q16 5 22 25H46z" fill="#BFE85A"/><path d="M7 9h12v9H7zM24 9h12v9H24zM64 9q11 2 14 9H64z" fill="#062E22"/><g fill="#fff"><circle cx="11" cy="29" r="4.5"/><circle cx="31" cy="29" r="4.5"/><circle cx="55" cy="29" r="4.5"/><circle cx="76" cy="29" r="4.5"/></g></svg></div></div>
    <button type="button" class="fact"></button><p class="hint">Tap to count it another way</p></div>`;
  old.after(b);
  const F = [...b.querySelectorAll(".fl")], run = b.querySelector(".run"), fact = b.querySelector(".fact"), day = b.querySelector(".day"), dw = b.querySelector(".dw"); let seen = true, way = 0, lastS = -1;
  const half = (c, v) => { const i = document.createElement("i"), u = document.createElement("u"); i.className = c; u.textContent = v; i.append(u); return i; };
  F.forEach((f) => { f.up = half("", "0"); f.lo = half("lo", "0"); f.v = "0"; f.append(f.up, f.lo); });
  const flip = (f, v, wait = 0, force) => { if (f.v === v && !force) return; const o = f.v; f.v = v; if (still || !seen || document.hidden) { f.up.firstChild.textContent = f.lo.firstChild.textContent = v; return; }
    f.querySelectorAll(".fa,.fb").forEach((x) => x.remove()); const a = half("fa", o), z = half("lo fb", v); f.up.firstChild.textContent = v; f.lo.firstChild.textContent = o; f.append(a, z);
    a.animate([{ transform: "rotateX(0)" }, { transform: "rotateX(-90deg)" }], { duration: 190, delay: wait, easing: "ease-in", fill: "both" }).onfinish = () => a.remove();
    z.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0)" }], { duration: 260, delay: wait + 190, easing: "cubic-bezier(.3,1.7,.5,1)", fill: "both" }).onfinish = () => { f.lo.firstChild.textContent = f.v; z.remove(); }; };
  const two = (n) => String(n).padStart(2, "0"), num = (n) => Math.floor(n).toLocaleString("en-IN");
  const say = (ms) => { const m = ms / 6e4, t = [Math.ceil(ms / 864e5) === 1 ? "1 sleep to go" : `${num(Math.ceil(ms / 864e5))} sleeps to go`, `${num(m / 60)} hours to go`, `${num(m)} minutes to go`, `${num(ms / 1000)} seconds to go`, `About ${num(m * 75 / 1000) } thousand heartbeats to go`][way]; if (fact.textContent !== t) fact.textContent = t; };
  const tick = () => { const ms = TO - Date.now(); if (ms <= 0) { b.classList.add("done"); dw.textContent = "It's time"; day.querySelector("small").textContent = "Techkriti'27, IIT Kanpur"; fact.hidden = true; b.querySelector(".hint").hidden = true; run.style.transform = "translateX(50%)"; return; }
    const s = Math.floor(ms / 1000), sec = s % 60, wave = sec === 59 && lastS === 0, v = two(Math.floor(s / 86400)) + two(Math.floor(s / 3600) % 24) + two(Math.floor(s / 60) % 60) + two(sec); F.forEach((f, i) => flip(f, v[i], wave ? i * 70 : 0, wave)); const d = Math.floor(s / 86400); dw.textContent = d === 1 ? "day" : "days"; day.setAttribute("aria-label", `${d} days until we reach IIT Kanpur`);
    // 0% at the left edge, 100% when the minute turns
    const go = (59 - sec) / 59, w = run.clientWidth, x = go * Math.max(0, w - 74); run.style.transition = still || sec === 59 ? "none" : "transform 1s linear"; run.style.transform = `translateX(${x}px)`; lastS = sec; say(ms); setTimeout(tick, 1005 - (Date.now() % 1000)); };
  fact.onclick = () => { way = (way + 1) % 5; say(TO - Date.now()); if (!still) { fact.animate([{ transform: "rotateX(80deg)" }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,1.7,.5,1)" }); F.forEach((f, i) => flip(f, f.v, i * 45, true)); } };
  new IntersectionObserver((e) => { const was = seen; seen = e[e.length - 1].isIntersecting; if (seen && !was) F.forEach((f, i) => flip(f, f.v, i * 60, true)); }).observe(b); tick();
})();
