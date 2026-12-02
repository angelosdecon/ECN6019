// Week 9 dashboard: a self-paced workout in two parts.
//  Part 1 (mixed equilibrium) before Worked example (1); Part 2 (entry deterrence) before Worked example (2).
(function () {
  const S = window.Store, B = window.BL, cfg = window.BIASLAB_CONFIG || {};
  const stage = document.getElementById("stage");
  const $ = (id) => document.getElementById(id);
  $("modname").textContent = cfg.moduleName || "";
  if (S.demo) { $("demoflag").innerHTML = '<span class="demo-flag">DEMO MODE – this computer only</span>'; $("bots").classList.remove("hidden"); }

  // ---------- passcode gate ----------
  const GATE = "ecn-ok-" + S.root;
  if (cfg.passcode && sessionStorage.getItem(GATE) !== "1") {
    document.querySelector("main").innerHTML = `<div class="gate"><h2>Dashboard</h2><div class="rule" style="margin:8px auto 14px"></div>
      <p class="muted">Enter the passcode.</p><input id="pc" type="password" autofocus><button class="primary full" id="go">Open</button>
      <p class="small muted">Students: you need <a href="index.html">the student page</a>.</p></div>`;
    $("controls").style.display = "none";
    const go = () => { if ($("pc").value === cfg.passcode) { sessionStorage.setItem(GATE, "1"); location.reload(); } else $("pc").value = ""; };
    $("go").onclick = go; $("pc").onkeydown = (e) => { if (e.key === "Enter") go(); };
    return;
  }

  const STEPS = [
    { id: "lobby", label: "Join (QR code)" },
    { id: "m", label: "Part 1, mixed equilibrium: live progress" },
    { id: "mres", label: "Part 1: where did we get stuck?" },
    { id: "e", label: "Part 2, entry deterrence: live progress" },
    { id: "eres", label: "Part 2: where did we get stuck?" },
    { id: "end", label: "End" }
  ];
  $("steps").innerHTML = STEPS.map((s, i) => `<option value="${i}">${i + 1}. ${s.label}</option>`).join("");

  const D = { state: null, pl: [] };
  let charts = {}, mountedKey = null;
  S.onDoc("", (d) => { D.state = d; if (!d || !d.lobby) initSession(); render(); });
  S.onCol("pl", (a) => { D.pl = a; render(); });

  const lobby = () => (D.state && D.state.lobby) || null;
  const here = () => D.pl.filter((a) => a.data.lobby === lobby());
  const pct = (x) => Math.round(100 * x);
  const curStep = () => (D.state && D.state.step) || 0;

  async function initSession() {
    if (initSession.done) return; initSession.done = true;
    const cur = await S.getDoc("");
    if (!cur || !cur.lobby) await S.setDoc("", { lobby: "L" + Date.now().toString(36), step: 0, phase: "lobby", phaseId: "init" });
  }
  $("next").onclick = () => goTo(curStep() + 1);
  $("back").onclick = () => goTo(curStep() - 1);
  $("steps").onchange = (e) => goTo(Number(e.target.value));
  $("newSession").onclick = async () => {
    if (!confirm("Start a new session? Everyone's phone re-joins automatically; earlier answers are kept out of the results.")) return;
    await S.setDoc("", { lobby: "L" + Date.now().toString(36), step: 0, phase: "lobby", phaseId: "p" + Date.now() });
  };
  $("bots").onclick = addBots;
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight" || e.key === "PageDown") goTo(curStep() + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(curStep() - 1);
  });
  async function goTo(i) {
    if (i < 0 || i >= STEPS.length || !D.state) return;
    await S.setDoc("", { lobby: lobby(), step: i, phase: STEPS[i].id, phaseId: "p" + Date.now() });
  }

  // ---------- statistics ----------
  function stepStats(key, n) {
    return Array.from({ length: n }, (_, i) => {
      const ans = here().map((a) => (a.data.w || {})[key + i]).filter(Boolean);
      const ok = ans.filter((a) => a.ok).length, tags = {};
      for (const a of ans) if (!a.ok) tags[a.tag] = (tags[a.tag] || 0) + 1;
      const top = Object.entries(tags).sort((x, y) => y[1] - x[1])[0];
      const hints = here().filter((a) => a.data.h && a.data.h[key + i]).length;
      return { n: ans.length, ok, share: ans.length ? ok / ans.length : 0, hints, top: top ? { tag: top[0], n: top[1] } : null };
    });
  }
  const N = (key) => B.STEP_LABELS[key].length;
  const wDone = (key) => here().filter((a) => { const r = a.data.w || {}; for (let i = 0; i < N(key); i++) if (!r[key + i]) return false; return true; }).length;
  const wStarted = (key) => here().filter((a) => a.data.w && Object.keys(a.data.w).some((k) => k[0] === key)).length;

  const BLUE = "#3333b3", ORANGE = "#e8833a";
  Chart.defaults.font.family = '"Helvetica Neue", Arial, sans-serif'; Chart.defaults.font.size = 16; Chart.defaults.color = "#333";
  function chart(id, config) { if (charts[id]) { charts[id].data = config.data; charts[id].update("none"); return; } charts[id] = new Chart($(id), config); }
  function barConfig(key) {
    const s = stepStats(key, N(key));
    return { type: "bar", data: { labels: B.STEP_LABELS[key],
      datasets: [{ label: "% right first time", data: s.map((x) => pct(x.share)), backgroundColor: s.map((x) => (x.share < 0.6 ? ORANGE : BLUE)) }] },
      options: { maintainAspectRatio: false, animation: false, plugins: { legend: { display: false },
        tooltip: { callbacks: { label: (c) => c.raw + "% (" + s[c.dataIndex].n + " answers)" } } },
        scales: { y: { min: 0, max: 100, ticks: { callback: (v) => v + "%" } } } } };
  }
  function set(id, v) { const el = $(id); if (el && el.innerHTML !== String(v)) el.innerHTML = v; }
  function studentURL() { return location.href.replace(/dashboard\.html.*$/, "").replace(/\?.*$/, ""); }

  // ---------- render ----------
  function render() {
    if (!D.state) return;
    const st = STEPS[curStep()], key = st.id + lobby();
    $("steps").value = curStep(); $("joined").textContent = here().length + " joined";
    if (mountedKey !== key) { mountedKey = key; mount(st); }
    update(st);
  }
  const live = (key, title, lead) => `<h1>${title}</h1><div class="rule"></div><p class="lead">${lead}</p>
      <div class="kpis"><div class="kpi"><div class="v" id="k-start">0</div><div class="l">started</div></div>
      <div class="kpi"><div class="v" id="k-done">0</div><div class="l">finished all ${N(key)} steps</div></div></div>
      <div id="wlive" class="steprow"></div>`;
  const res = (title) => `<h1>${title}</h1><div class="rule"></div>
      <div class="cols"><div><h3>% right first time</h3><div class="chartbox"><canvas id="c-m"></canvas></div></div>
      <div><h3>Most common mistake at each step</h3><table class="types" id="wmist"></table></div></div>`;
  function mount(st) {
    for (const k of Object.keys(charts)) { charts[k].destroy(); delete charts[k]; }
    let h = "";
    if (st.id === "lobby") h = `<h1>Game theory II: a workout in two parts</h1><div class="rule"></div>
      <div class="qrwrap" style="flex-wrap:nowrap"><div class="qr" id="qr"></div><div style="flex:1;min-width:0">
        <p class="lead">Scan the code with your phone camera, or go to</p><p class="url" id="url"></p>
        <div class="kpis"><div class="kpi"><div class="v" id="k-joined">0</div><div class="l">phones joined</div></div></div>
        <p class="lead muted">Part 1 now: the mixed equilibrium of the joint investment game, step by step. Part 2 later: entry deterrence. Try it yourself, then we do it together on the slides.</p></div></div>`;
    if (st.id === "m") h = live("m", "Part 1: find the mixed equilibrium", "At your own pace. Stuck? Tap Hint. Finished early? “Try another game” gives you new numbers.");
    if (st.id === "e") h = live("e", "Part 2: entry deterrence", "Part 2 is now open on your phone, below Part 1. Solve the game by backward induction.");
    if (st.id === "mres") h = res("Part 1: where did we get stuck?");
    if (st.id === "eres") h = res("Part 2: where did we get stuck?");
    if (st.id === "end") h = `<h1>Thank you</h1><div class="rule"></div>
      <p class="lead"><b>Mixed equilibrium:</b> each player mixes so that the <em>other</em> is indifferent. Firm 1's payoffs give q*, Firm 2's give p*.</p>
      <p class="lead"><b>Sequential games:</b> backward induction, from the last mover back. A subgame perfect equilibrium has no threats that would not be carried out.</p>
      <p class="lead muted">Your phone keeps the exercise: “Try another game” gives new numbers.</p>`;
    stage.innerHTML = h;
    if (st.id === "lobby") {
      const url = studentURL(); set("url", url.replace(/^https?:\/\//, ""));
      const q = qrcode(0, "M"); q.addData(url); q.make(); $("qr").innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
    }
  }
  function update(st) {
    if (st.id === "lobby") set("k-joined", here().length);
    if (st.id === "m" || st.id === "e") {
      const key = st.id;
      set("k-start", wStarted(key)); set("k-done", wDone(key));
      const s = stepStats(key, N(key)), el = $("wlive");
      if (el) el.innerHTML = s.map((x, i) => `<div class="stepbox"><div class="l">${i + 1}. ${B.STEP_LABELS[key][i]}</div>
        <div class="v">${x.n ? pct(x.share) + "%" : "–"}</div><div class="l">${x.n} answered · ${x.hints} hints</div>
        <div class="bar"><span style="width:${x.n ? pct(x.share) : 0}%"></span></div></div>`).join("");
    }
    if (st.id === "mres" || st.id === "eres") {
      const key = st.id[0];
      chart("c-m", barConfig(key));
      const s = stepStats(key, N(key)), t = $("wmist");
      if (t) t.innerHTML = `<tr><th>Step</th><th class="num">Right</th><th class="num">Hint</th><th>Most common mistake</th></tr>` + s.map((x, i) =>
        `<tr><td>${i + 1}. ${B.STEP_LABELS[key][i]}</td><td class="num">${x.n ? pct(x.share) + "%" : "–"}</td><td class="num">${x.n ? pct(x.hints / x.n) + "%" : "–"}</td><td>${x.top ? (B.CMEANING[x.top.tag] || x.top.tag) + " (" + x.top.n + ")" : "–"}</td></tr>`).join("");
    }
  }

  // ---------- demo: simulated students ----------
  async function addBots() {
    const items = [], PW = { m: [0.75, 0.6, 0.55, 0.6, 0.7, 0.45], e: [0.8, 0.75, 0.8, 0.7, 0.5, 0.55] };
    const partTwo = curStep() >= 3;
    for (let k = 0; k < 16; k++) {
      const id = "bot" + Math.random().toString(36).slice(2, 8), w = {}, h = {};
      for (const ex of B.EX) {
        if (ex.key === "e" && !partTwo) continue;
        const steps = ex.steps(id), nn = Math.min(steps.length, Math.floor(Math.random() * 8));
        for (let i = 0; i < nn; i++) {
          const right = Math.random() < PW[ex.key][i], wrong = steps[i].options.filter((o) => !o.correct), o = right ? steps[i].options.find((x) => x.correct) : wrong[Math.floor(Math.random() * wrong.length)];
          w[ex.key + i] = { ok: o.correct, tag: o.tag, key: o.key, t: Date.now(), nx: true };
          if (Math.random() < 0.3) h[ex.key + i] = true;
        }
      }
      items.push(["pl/" + id, { lobby: lobby(), joinedAt: Date.now(), w, h }]);
    }
    await S.batchSet(items);
  }
})();
