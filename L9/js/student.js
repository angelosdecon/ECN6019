// Week 9 student page. The dashboard sets the phase:
//  lobby → m, mres (Part 1: mixed equilibrium) → e, eres (Part 2: entry deterrence) → end
// Part 2 opens when the dashboard reaches it; both parts stay available afterwards.
(function () {
  const S = window.Store, B = window.BL, cfg = window.BIASLAB_CONFIG || {};
  const view = document.getElementById("view");
  document.getElementById("modname").textContent = (cfg.moduleName || "") + (S.demo ? " · demo mode" : "");

  const idStore = S.demo ? sessionStorage : localStorage;
  const ID_KEY = "ecn-pid-" + S.root;
  let pid = idStore.getItem(ID_KEY);
  if (!pid) { pid = B.newId(); idStore.setItem(ID_KEY, pid); }

  let hiddenAt = null;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 3000) location.reload();
    hiddenAt = null;
  });
  window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

  const st = { state: null, mine: undefined };
  const ui = { picked: null, hint: null };
  // Round 0 is saved for the dashboard; "Try another game" (rounds 1, 2, …) stays on this phone.
  const prac = { round: 0, r: {} };
  S.onDoc("", (d) => { st.state = d; register(); render(); });
  S.onDoc("pl/" + pid, (d) => { st.mine = d; register(); render(); });

  const lobby = () => st.state && st.state.lobby;
  const phase = () => (st.state && st.state.phase) || "lobby";
  const mine = () => (st.mine && st.mine.lobby === lobby() ? st.mine : null);
  const open = () => (["e", "eres", "end"].includes(phase()) ? ["m", "e"] : ["m", "mres"].includes(phase()) ? ["m"] : []);

  function register() {
    if (!lobby() || st.mine === undefined) return;
    if (mine() || register.pending === lobby()) return;
    register.pending = lobby();
    S.setDoc("pl/" + pid, { lobby: lobby(), joinedAt: Date.now(), w: {}, h: {} });
  }
  const chips = (n, get, cur) => Array.from({ length: n }, (_, k) => { const a = get(k); return `<span class="chip ${a ? (a.ok ? "okc" : "noc") : k === cur ? "cur" : "empty"}">${a ? (a.ok ? "✓" : "✗") : k + 1}</span>`; }).join("");

  // ---------------------------------------------------------------- render
  let lastSig = "", eSeen = false;
  function render() {
    // When Part 2 opens, bring a phone that is practising back to the class round, so its Part 2 answers count.
    if (!eSeen && open().includes("e")) { eSeen = true; if (prac.round) { prac.round = 0; prac.r = {}; ui.picked = null; ui.hint = null; } }
    let out;
    if (!lobby()) out = { sig: "wait", html: `<h2>Welcome</h2><div class="rule"></div><p>Waiting for the lecturer to open the session…</p>` };
    else if (!open().length) out = { sig: "lobby" + lobby(), html: `<h2>You're in</h2><div class="rule"></div><p>Keep this page open.</p>
      <p class="muted">Part 1: find the mixed equilibrium of a game, step by step, before we do it together on the slides. Part 2 comes later in the lecture: a sequential game.</p>` };
    else out = workView();
    if (out.sig === lastSig) return;
    lastSig = out.sig; view.innerHTML = out.html; wire();
  }

  const answers = () => (prac.round ? prac.r : (mine() && mine().w) || {});
  function position() {
    const r = answers();
    for (const ex of B.EX) {
      if (!open().includes(ex.key)) continue;
      const steps = ex.steps(pid, prac.round);
      for (let i = 0; i < steps.length; i++) if (!r[ex.key + i] || !r[ex.key + i].nx) return { ex, steps, i, r };
    }
    return { done: true, r };
  }
  function score(r, key, n) { let ok = 0; for (let i = 0; i < n; i++) if (r[key + i] && r[key + i].ok) ok++; return ok; }

  function workView() {
    const pos = position();
    if (pos.done) {
      const NM = B.STEP_LABELS.m.length, NE = B.STEP_LABELS.e.length, both = open().includes("e");
      const cm = score(pos.r, "m", NM), ce = score(pos.r, "e", NE);
      return { sig: "done" + prac.round + cm + ce + both, html: `<h2>${prac.round ? "Game " + (prac.round + 1) + " done!" : both ? "Well done!" : "Part 1 done!"}</h2><div class="rule"></div>
        ${both ? tree(B.ent(pid, prac.round), 99) : brGraph(B.inv(pid, prac.round), 99)}
        <div class="card soft"><p><b>Part 1, mixed equilibrium:</b> ${cm} / ${NM} right first time</p>${both ? `<p><b>Part 2, entry deterrence:</b> ${ce} / ${NE} right first time</p>` : ""}</div>
        ${prac.round ? `<p class="muted">Extra practice: these answers stay on your phone.</p>` : both ? `<p class="muted">Look up at the screen for how the class did.</p>` : `<p class="muted">Look up at the screen. <b>Part 2</b> opens later in the lecture, on this page.</p>`}
        <button class="primary full" id="another">Try another game ▶</button>
        <p class="small muted center">New numbers just for you, same steps. Good practice for Problem Set 9 and exam Question 5.</p>` };
    }
    const { ex, steps, i, r } = pos, s = steps[i], saved = r[ex.key + i];
    const picked = saved ? { key: saved.key } : ui.picked && ui.picked.step === ex.key + i ? ui.picked : null;
    const hintOpen = ui.hint === ex.key + i;
    const level = i + (picked ? 1 : 0);
    const pic = ex.key === "m" ? brGraph(B.inv(pid, prac.round), level) : tree(B.ent(pid, prac.round), level);
    let body = `<div class="small muted">${prac.round ? "Game " + (prac.round + 1) + " · " : ""}${ex.title} · step ${i + 1} of ${steps.length}</div>
      <h2 style="margin-top:4px">${s.title}</h2><div class="rule"></div>
      <div class="card soft small">${steps[0].intro}${i ? `<div class="known"><b>What we know so far</b><ul>${steps.slice(0, i).map((x) => `<li>${x.fact}</li>`).join("")}</ul></div>` : ""}</div>
      ${pic}
      <p>${s.q}</p>`;
    if (!picked) {
      body += hintOpen ? `<div class="hint">💡 ${s.hint}</div>` : `<button class="hintbtn" id="hint">💡 Hint</button>`;
      body += `<div class="opts">${s.options.map((o) => `<button class="opt" data-k="${o.key}">${o.label}</button>`).join("")}</div>`;
    } else {
      const o = s.options.find((x) => x.key === picked.key), right = s.options.find((x) => x.correct);
      const nextLabel = i + 1 < steps.length ? "Next step ▶" : ex.key === "m" && open().includes("e") ? "Part 2 ▶" : "Finish ▶";
      body += `<div class="opts">${s.options.map((x) => `<button class="opt ${x.correct ? "right" : x.key === o.key ? "wrong" : "dim"}" disabled>${x.label}</button>`).join("")}</div>
        <div class="card ${o.correct ? "okcard" : "nocard"}"><b>${o.correct ? "✓ Right." : "✗ Not quite. The answer is: " + right.label + "."}</b>
        ${!o.correct && s.tips && s.tips[o.tag] ? `<p>${s.tips[o.tag]}</p>` : ""}<p>${s.why}</p></div>
        <button class="primary full" id="next">${nextLabel}</button>`;
    }
    const dots = chips(steps.length, (k) => (r[ex.key + k] && r[ex.key + k].nx ? r[ex.key + k] : null), i);
    return { sig: "w" + prac.round + "-" + open().join("") + ex.key + i + (picked ? picked.key : "") + (hintOpen ? "h" : ""),
      html: `<div class="seq">${dots}</div>${body}<p class="small muted center">${score(r, ex.key, steps.length)} right so far</p>` };
  }

  // Best responses on the probability square, to scale. Level: after step 3 (q*) Firm 1's best response; after step 4 (p*) Firm 2's and the three equilibria.
  function brGraph(g, level) {
    const W = 330, H = 286, L = 44, T = 22, PW = 236, PH = 220, X = (u) => L + u * PW, Y = (v) => T + PH - v * PH;
    const BLUE = "#3333b3", ORANGE = "#c4621a", GREEN = "#2e9e5b", GREY = "#777", q = g.q.v, p = g.p.v;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="egraph" role="img" aria-label="Best responses">
      <rect x="${X(0)}" y="${Y(1)}" width="${PW}" height="${PH}" fill="none" stroke="#ddd"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(1) + 12}" y2="${Y(0)}" stroke="#333" stroke-width="1.4"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(1) - 10}" stroke="#333" stroke-width="1.4"/>
      <text x="${X(1) + 14}" y="${Y(0) + 4}" font-size="12">p</text><text x="${X(0) - 4}" y="${Y(1) - 12}" font-size="12" text-anchor="end">q</text>
      <text x="${X(0) - 4}" y="${Y(0) + 14}" font-size="10" text-anchor="end" fill="${GREY}">0</text>
      <text x="${X(1)}" y="${Y(0) + 15}" font-size="10" text-anchor="middle" fill="${GREY}">1</text>
      <text x="${X(0) - 6}" y="${Y(1) + 4}" font-size="10" text-anchor="end" fill="${GREY}">1</text>
      <text x="${X(0.5)}" y="${Y(0) + 30}" font-size="10" text-anchor="middle" fill="${GREY}">p: Firm 1 invests · q: Firm 2 invests</text>`;
    if (level < 3) s += `<text x="${X(0.5)}" y="${Y(0.5)}" font-size="11" text-anchor="middle" fill="${GREY}">the best responses appear here</text>`;
    if (level >= 3) s += `<polyline points="${X(0)},${Y(0)} ${X(0)},${Y(q)} ${X(1)},${Y(q)} ${X(1)},${Y(1)}" fill="none" stroke="${BLUE}" stroke-width="3"/>
      <text x="${X(0.82)}" y="${Y(q) - 6}" font-size="12" font-weight="700" fill="${BLUE}">BR₁</text>
      <text x="${X(0) - 6}" y="${Y(q) + 4}" font-size="10" text-anchor="end" fill="${BLUE}" font-weight="700">${B.F(g.q)}</text>`;
    if (level >= 4) s += `<polyline points="${X(0)},${Y(0)} ${X(p)},${Y(0)} ${X(p)},${Y(1)} ${X(1)},${Y(1)}" fill="none" stroke="${ORANGE}" stroke-width="3"/>
      <text x="${X(p) + 6}" y="${Y(0.3)}" font-size="12" font-weight="700" fill="${ORANGE}">BR₂</text>
      <text x="${X(p)}" y="${Y(0) + 15}" font-size="10" text-anchor="middle" fill="${ORANGE}" font-weight="700">${B.F(g.p)}</text>
      ${[[0, 0], [1, 1], [p, q]].map(([u, v]) => `<circle cx="${X(u)}" cy="${Y(v)}" r="5.5" fill="${GREEN}"/>`).join("")}
      <text x="${X(p) + 8}" y="${Y(q) - 7}" font-size="11" font-weight="700" fill="${GREEN}">mixed NE</text>`;
    return s + `</svg>`;
  }

  // The entry tree. Level: after step 2 the Incumbent's choice is marked; after step 3 the Entrant's.
  function tree(g, level) {
    const ORANGE = "#c4621a", GREY = "#999", BLUE = "#3333b3";
    const edge = (x1, y1, x2, y2, on) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? ORANGE : GREY}" stroke-width="${on ? 4 : 2}"/>`;
    const node = (x, y, t, c) => `<circle cx="${x}" cy="${y}" r="14" fill="#fff8e0" stroke="#333"/><text x="${x}" y="${y + 4}" font-size="12" text-anchor="middle" fill="${c}" font-weight="700">${t}</text>`;
    const pay = (x, y, a, b) => `<text x="${x}" y="${y}" font-size="13" text-anchor="middle"><tspan fill="${BLUE}">${String(a).replace("-", "−")}</tspan>, <tspan fill="${ORANGE}">${b}</tspan></text>`;
    return `<svg viewBox="0 0 330 220" class="egraph" role="img" aria-label="Game tree">
      ${edge(165, 30, 70, 100, false)}${edge(165, 30, 210, 100, level >= 3)}
      ${edge(210, 100, 150, 175, false)}${edge(210, 100, 270, 175, level >= 2)}
      <text x="104" y="58" font-size="12">Out</text><text x="194" y="58" font-size="12">In</text>
      <text x="174" y="142" font-size="12" text-anchor="end">Fight</text><text x="246" y="130" font-size="12">Accommodate</text>
      ${node(165, 30, "E", BLUE)}${node(210, 100, "I", ORANGE)}
      <circle cx="70" cy="100" r="3" fill="#333"/><circle cx="150" cy="175" r="3" fill="#333"/><circle cx="270" cy="175" r="3" fill="#333"/>
      ${pay(70, 122, 0, g.out)}${pay(150, 196, g.fe, g.fi)}${pay(270, 196, g.ae, g.ai)}
      <text x="165" y="215" font-size="10" text-anchor="middle" fill="#777">payoffs: (Entrant, Incumbent)</text></svg>`;
  }

  function showHint() {
    const pos = position(); if (pos.done) return;
    const step = pos.ex.key + pos.i;
    ui.hint = step; render();
    if (!prac.round) S.updateDoc("pl/" + pid, { lobby: lobby(), ["h." + step]: true });
  }
  function pick(key) {
    const pos = position(); if (pos.done || pos.r[pos.ex.key + pos.i]) return;
    const s = pos.steps[pos.i], o = s.options.find((x) => x.key === key), step = pos.ex.key + pos.i;
    ui.picked = { step, key };
    if (prac.round) { prac.r[step] = { ok: o.correct, tag: o.tag, key, nx: false }; render(); return; }
    render();
    S.updateDoc("pl/" + pid, { lobby: lobby(), ["w." + step]: { ok: o.correct, tag: o.tag, key, t: Date.now(), nx: false } });
  }
  async function next() {
    const pos = position(); if (pos.done) return;
    const step = pos.ex.key + pos.i;
    if (!pos.r[step]) return;
    if (prac.round) prac.r[step].nx = true;
    else await S.updateDoc("pl/" + pid, { ["w." + step + ".nx"]: true });
    ui.picked = null; ui.hint = null; window.scrollTo(0, 0); render();
  }
  function another() { prac.round++; prac.r = {}; ui.picked = null; ui.hint = null; window.scrollTo(0, 0); render(); }

  function wire() {
    const $ = (id) => document.getElementById(id);
    view.querySelectorAll(".opt[data-k]").forEach((b) => (b.onclick = () => pick(b.dataset.k)));
    if ($("next")) $("next").onclick = next;
    if ($("hint")) $("hint").onclick = showHint;
    if ($("another")) $("another").onclick = another;
  }
})();
