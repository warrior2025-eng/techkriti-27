// aftermovie as the full-page background: short clips played one after another, then again from the first
(() => {
  const tall = matchMedia("(max-aspect-ratio: 1/1)").matches, kind = tall ? "phone" : "lap";
  const clips = (tall ? [1, 2] : [1, 2, 3]).map((n) => `bg-${kind}-${n}.mp4`);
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
  b.onclick = (e) => { e.stopPropagation(); paused = !paused; paint(); paused ? cur.pause() : play(); }; paint(); document.body.append(b);
  document.addEventListener("visibilitychange", () => { document.hidden ? cur.pause() : play(); });
  // some phones wait for the first touch before any video may play
  addEventListener("pointerdown", () => { if (cur.paused) play(); }, { passive: true });
  play();
})();
// stop animations in sections that are off screen
if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)), { rootMargin: "80px" });
  document.querySelectorAll(".siren,.hero,.scene,.tk,.scan,.movie,.track,.launch").forEach((n) => { if (!(n instanceof SVGElement)) io.observe(n); }); }
