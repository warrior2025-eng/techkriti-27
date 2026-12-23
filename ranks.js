// Leaderboard layout. No names or scores are invented: spots stay open until crew login exists.
(() => {
  const after = document.querySelector(".play"); if (!after) return; const read = (n) => { try { return parseFloat(localStorage.getItem(n)) || 0; } catch { return 0; } };
  const face = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.6"/><path d="M3 22a9 8 0 0 1 18 0z"/></svg>';
  const spot = (n, w) => `<div class="p${n}"><div class="face">${face}</div><span>Open spot</span><div class="step" aria-label="${w} place">${n}</div></div>`;
  const s = document.createElement("section"); s.className = "lab ranks"; s.id = "ranks";
  s.innerHTML = `<h2>Crew leaderboard</h2><p>14 spots, one for each of us.</p><div class="tabs" role="tablist" aria-label="Choose a leaderboard"><button type="button" role="tab" data-t="all">Overall</button><button type="button" role="tab" data-t="train">Syndicate Express</button><button type="button" role="tab" data-t="star">Light a star</button></div>
    <div id="r-panel" role="tabpanel"><div class="podium">${spot(2, "Second")}${spot(1, "First")}${spot(3, "Third")}</div><ol class="rest">${Array.from({ length: 11 }, (_, i) => `<li><b>${i + 4}</b>Open spot</li>`).join("")}</ol>
    <div class="me"><div><strong>Your best</strong><small></small></div><output></output></div><p class="how"></p></div><div class="soon">Names and live ranks start when crew email login opens</div>`;
  after.after(s);
  const tabs = [...s.querySelectorAll(".tabs button")], small = s.querySelector(".me small"), out = s.querySelector("output"), how = s.querySelector(".how"); let at = "all";
  const show = (t) => { at = t; tabs.forEach((b) => { const y = b.dataset.t === t; b.setAttribute("aria-selected", String(y)); b.tabIndex = y ? 0 : -1; b.setAttribute("aria-controls", "r-panel"); }); const a = read("tk27-best3"), b = read("tk27-star");
    if (t === "train") { out.textContent = a ? String(a) : "-"; small.textContent = a ? "Saved on this device" : "Play Syndicate Express to set one"; how.textContent = "Highest score wins."; }
    else if (t === "star") { out.textContent = b ? b.toFixed(1) + " s" : "-"; small.textContent = b ? "Saved on this device" : "Light a star to set one"; how.textContent = "Fastest time wins."; }
    else { const n = (a ? 1 : 0) + (b ? 1 : 0); out.textContent = n + " of 2"; small.textContent = n === 2 ? "Both games played, ready to rank" : "Games played. Play both to be ranked"; how.textContent = "In each game, 1st gets 14 points and 14th gets 1. Highest total leads."; } };
  tabs.forEach((b, i) => { b.onclick = () => show(b.dataset.t); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + 3) % 3]; show(n.dataset.t); n.focus(); }; });
  show("all"); addEventListener("tk27best", () => show(at)); if (location.hash === "#ranks") setTimeout(() => s.scrollIntoView({ block: "start" }), 900);
})();
