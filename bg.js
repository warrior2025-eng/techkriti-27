// aftermovie as the full-page background: short clips played one after another, then again from the first
(() => {
  const tall = matchMedia("(max-aspect-ratio: 1/1)").matches, kind = tall ? "ph" : "lap";
  const clips = [1, 2, 3].map((n) => `bg-${kind}-${n}.mp4`);
  const film = document.createElement("div"); film.className = "film"; film.setAttribute("aria-hidden", "true"); film.style.backgroundImage = `url(bg-${tall ? "phone" : "wide"}.jpg)`;
  document.body.prepend(film);
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches || !!navigator.connection?.saveData, at = 0, started = false;
  const vids = [0, 1].map(() => { const v = document.createElement("video"); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.preload = "none"; film.append(v); return v; });
  let cur = vids[0], next = vids[1];
  const load = (v, i) => { v.src = clips[i]; v.preload = "auto"; v.load(); };
  const play = () => { if (paused || document.hidden) return; if (!started) { started = true; load(cur, 0); } cur.play().catch(() => {}); };
  vids.forEach((v) => {
    v.addEventListener("playing", () => { if (v === cur) { v.classList.add("on"); } });
    // fetch the next clip only when this one is close to its end
    v.addEventListener("timeupdate", () => { if (v === cur && v.duration - v.currentTime < 12 && !next.dataset.ready) { next.dataset.ready = "1"; load(next, (at + 1) % clips.length); } });
    v.addEventListener("ended", () => { if (v !== cur) return; at = (at + 1) % clips.length; if (!next.dataset.ready) load(next, at); delete next.dataset.ready; const old = cur; cur = next; next = old;
      const swap = () => { cur.removeEventListener("playing", swap); setTimeout(() => old.classList.remove("on"), 550); }; cur.addEventListener("playing", swap); play(); });
  });
  const b = document.createElement("button"); b.type = "button"; b.className = "film-btn";
  const paint = () => { b.setAttribute("aria-label", paused ? "Play background video" : "Pause background video"); b.innerHTML = paused ? '<svg viewBox="0 0 18 18"><path d="M4 2l12 7-12 7z"/></svg>' : '<svg viewBox="0 0 18 18"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>'; };
  b.onclick = (e) => { e.stopPropagation(); paused = !paused; paint(); if (paused) { cur.pause(); window.crewSound?.stop(); } else { play(); window.crewSound?.start(); } }; paint(); document.body.append(b);
  document.addEventListener("visibilitychange", () => { document.hidden ? cur.pause() : play(); });
  // soft sound, on by default. Browsers allow sound only after a tap or key press, so it starts with the first one.
  const PART = 43.8333, snd = new Audio(); snd.src = "bg-sound.mp3"; snd.loop = true; snd.preload = "none"; snd.volume = .8; let mute = false, live = false;
  try { mute = localStorage.getItem("tk27-mute") === "1"; } catch {}
  const line = () => { try { const t = at * PART + cur.currentTime; if (Number.isFinite(t) && Math.abs(snd.currentTime - t) > .4) snd.currentTime = t; } catch {} };
  const sb = document.createElement("button"); sb.type = "button"; sb.className = "film-btn snd";
  const wave = '<path d="M1 6h4l5-4v14l-5-4H1z"/>';
  const label = () => { sb.setAttribute("aria-label", mute ? "Turn sound on" : "Turn sound off"); sb.innerHTML = `<svg viewBox="0 0 20 18">${wave}${mute ? '<path d="M12.5 6l6 6m0-6l-6 6" fill="none" stroke="#D3F26F" stroke-width="2"/>' : '<path d="M13 5.5q2.6 3.5 0 7M15.5 3q4.6 6 0 12" fill="none" stroke="#D3F26F" stroke-width="1.8"/>'}</svg>${!mute && !live ? "<span>Tap for sound</span>" : ""}`; };
  const quiet = () => { snd.pause(); live = false; label(); };
  let trying = false;
  const loud = () => { if (mute || paused || document.hidden || live || trying) return; trying = true; snd.play().then(() => { live = true; line(); label(); }).catch(() => {}).finally(() => { trying = false; }); };
  sb.onclick = (e) => { e.stopPropagation(); if (!mute && !live) { loud(); return; } mute = !mute; try { localStorage.setItem("tk27-mute", mute ? "1" : "0"); } catch {} mute ? quiet() : (label(), loud()); };
  label(); document.body.append(sb); loud();
  ["pointerup", "touchend", "click", "keydown"].forEach((n) => addEventListener(n, (e) => { if (!e.target.closest?.(".film-btn")) loud(); }, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { document.hidden ? quiet() : loud(); });
  vids.forEach((v) => v.addEventListener("playing", () => { if (live && v === cur) line(); }));
  window.crewSound = { start: loud, stop: quiet };
  // some phones wait for the first touch before any video may play
  addEventListener("pointerdown", () => { if (cur.paused) play(); }, { passive: true });
  play();
})();
// stop animations in sections that are off screen
if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)), { rootMargin: "80px" });
  document.querySelectorAll(".siren,.hero,.scene,.tk,.scan,.movie,.track,.launch").forEach((n) => { if (!(n instanceof SVGElement)) io.observe(n); }); }
