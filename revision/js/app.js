// Revision site: the home page (topics by week) and the workout player.
// Progress is kept in this browser only (localStorage). The only data sent anywhere is an anonymous
// usage count (devices, visits per day, workouts finished): no names, no answers.
(function () {
  const R = window.REV, view = document.getElementById("view");
  const LS = (() => { try { const t = "__t"; localStorage.setItem(t, t); localStorage.removeItem(t); return localStorage; } catch (e) { return null; } })();
  const load = (k, d) => { try { return JSON.parse(LS.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} };

  let dev = load("rev-dev", null), firstVisit = false;
  if (!dev) { dev = "d" + Math.random().toString(36).slice(2, 10); firstVisit = true; save("rev-dev", dev); }
  const prog = load("rev-progress", {}); // id -> {tries, best, n, done}
  const saveProg = () => save("rev-progress", prog);

  // ---------- anonymous usage counter ----------
  const counter = (() => {
    const cfg = window.BIASLAB_CONFIG || {}, fb = cfg.firebase || {};
    if (/[?&]demo=1/.test(location.search) || !fb.apiKey || !window.firebase) return () => {};
    let doc;
    try { firebase.initializeApp(fb); doc = firebase.firestore().collection("sessions").doc("revision"); } catch (e) { return () => {}; }
    const inc = firebase.firestore.FieldValue.increment;
    return (fields) => { try { doc.set(fields(inc), { merge: true }).catch(() => {}); } catch (e) {} };
  })();
  const today = new Date().toISOString().slice(0, 10);
  counter((inc) => { const o = { visits: inc(1), day: { [today]: inc(1) } }; if (firstVisit) o.devices = inc(1); return o; });

  // ---------- state of the current workout ----------
  let cur = null; // {w, seed, steps, ans: [], hint: {}, picked}
  function start(id) {
    const w = R.list.find((x) => x.id === id); if (!w) return home();
    const p = prog[id] || (prog[id] = { tries: 0, best: 0, n: 0, done: false });
    const seed = dev + ":" + id + ":" + p.tries;
    cur = { w, seed, steps: w.steps(seed), ans: [], hint: {}, nx: 0 };
    counter((inc) => ({ started: { [id]: inc(1) } }));
    render();
  }

  const esc = (s) => String(s);
  function home() {
    cur = null;
    const weeks = [];
    for (const w of R.list) { let g = weeks.find((x) => x.week === w.week); if (!g) weeks.push(g = { week: w.week, title: w.weekTitle, items: [] }); g.items.push(w); }
    const doneN = R.list.filter((w) => prog[w.id] && prog[w.id].done).length;
    view.innerHTML = `<h2>Revision workouts</h2><div class="rule"></div>
      <p>Exam-style questions, one step at a time, with your own numbers. Stuck? Tap <b>Hint</b>. After each answer you see whether it is right, and why. Work through a topic, then try it again with new numbers.</p>
      <div class="card soft small">Done so far: <b>${doneN} of ${R.list.length}</b> workouts. Your progress is saved on this device only.</div>
      <button class="primary full" id="random">Surprise me: a random workout ▶</button>
      ${weeks.map((g) => `<h3 class="wk">${g.week}: ${g.title}</h3>` + g.items.map((w) => {
        const p = prog[w.id];
        const badge = p && p.done ? `<span class="badge ok">✓ ${p.best}/${p.n}</span>` : p && p.tries ? `<span class="badge">started</span>` : "";
        return `<button class="topic" data-id="${w.id}"><span class="tt">${w.title}${badge}</span><span class="tb">${w.blurb}</span></button>`;
      }).join("")).join("")}
      <p class="small muted center" style="margin-top:22px">Microeconomic Analysis I (ECN6019). Questions about the material? Post them on the <i>Your module queries</i> board on Moodle.</p>`;
    view.querySelectorAll(".topic").forEach((b) => (b.onclick = () => go(b.dataset.id)));
    document.getElementById("random").onclick = () => {
      const todo = R.list.filter((w) => !(prog[w.id] && prog[w.id].done)), pool = todo.length ? todo : R.list;
      go(pool[Math.floor(Math.random() * pool.length)].id);
    };
    window.scrollTo(0, 0);
  }
  function go(id) { location.hash = id ? "#/" + id : "#/"; }
  function route() { const m = location.hash.match(/^#\/(.+)$/); if (m) start(decodeURIComponent(m[1])); else home(); }
  window.addEventListener("hashchange", route);

  const chips = (n, cur, ans) => Array.from({ length: n }, (_, k) => { const a = ans[k]; return `<span class="chip ${a && a.nx ? (a.ok ? "okc" : "noc") : k === cur ? "cur" : "empty"}">${a && a.nx ? (a.ok ? "✓" : "✗") : k + 1}</span>`; }).join("");

  function render() {
    const { w, steps, ans } = cur, i = cur.nx;
    const back = `<a class="back" href="#/">◀ All topics</a>`;
    if (i >= steps.length) {
      const ok = ans.filter((a) => a.ok).length, p = prog[w.id];
      p.tries++; p.n = steps.length; p.best = Math.max(p.best || 0, ok); p.done = true; saveProg();
      counter((inc) => ({ finished: { [w.id]: inc(1) } }));
      const next = R.list[(R.list.indexOf(w) + 1) % R.list.length];
      view.innerHTML = `${back}<h2>${ok === steps.length ? "Perfect!" : "Well done!"}</h2><div class="rule"></div>
        ${w.graph ? w.graph(cur.seed, 99) : ""}
        <div class="card soft"><p><b>${w.title}:</b> ${ok} / ${steps.length} right first time.</p>
        <p class="small">${ok === steps.length ? "Try it once more with new numbers, or move on." : "Try it again with new numbers: the steps stay the same."}</p></div>
        <button class="primary full" id="again">Try another one (new numbers) ▶</button>
        <button class="full" id="next" style="margin-top:10px">Next topic: ${next.title} ▶</button>
        <button class="full" id="home" style="margin-top:10px">All topics</button>`;
      document.getElementById("again").onclick = () => start(w.id);
      document.getElementById("next").onclick = () => go(next.id);
      document.getElementById("home").onclick = () => go("");
      window.scrollTo(0, 0);
      return;
    }
    const s = steps[i], a = ans[i], hintOpen = cur.hint[i];
    const level = i + (a ? 1 : 0);
    let body = `${back}<div class="seq">${chips(steps.length, i, ans)}</div>
      <div class="small muted">${w.week} · ${w.title} · step ${i + 1} of ${steps.length}</div>
      <h2 style="margin-top:4px">${s.title}</h2><div class="rule"></div>
      <div class="card soft small">${steps[0].intro || ""}${i && steps.slice(0, i).some((x) => x.fact) ? `<div class="known"><b>What we know so far</b><ul>${steps.slice(0, i).filter((x) => x.fact).map((x) => `<li>${x.fact}</li>`).join("")}</ul></div>` : ""}</div>
      ${w.graph ? w.graph(cur.seed, level) : ""}
      <p class="q">${s.q}</p>`;
    if (!a) {
      body += hintOpen ? `<div class="hint">💡 ${s.hint}</div>` : (s.hint ? `<button class="hintbtn" id="hint">💡 Hint</button>` : "");
      body += `<div class="opts">${s.options.map((o) => `<button class="opt" data-k="${o.key}">${o.label}</button>`).join("")}</div>`;
    } else {
      const o = s.options.find((x) => x.key === a.key), right = s.options.find((x) => x.correct);
      body += `<div class="opts">${s.options.map((x) => `<button class="opt ${x.correct ? "right" : x.key === o.key ? "wrong" : "dim"}" disabled>${x.label}</button>`).join("")}</div>
        <div class="card ${o.correct ? "okcard" : "nocard"}"><b>${o.correct ? "✓ Right." : "✗ Not quite. The answer is " + right.label + "."}</b>
        ${!o.correct && s.tips && s.tips[o.tag] ? `<p>${s.tips[o.tag]}</p>` : ""}<p>${s.why}</p></div>
        <button class="primary full" id="nextstep">${i + 1 < steps.length ? "Next step ▶" : "Finish ▶"}</button>`;
    }
    view.innerHTML = body;
    view.querySelectorAll(".opt[data-k]").forEach((b) => (b.onclick = () => {
      const o = s.options.find((x) => x.key === b.dataset.k);
      cur.ans[i] = { key: o.key, ok: o.correct, tag: o.tag }; render();
    }));
    const hb = document.getElementById("hint"); if (hb) hb.onclick = () => { cur.hint[i] = true; render(); };
    const nb = document.getElementById("nextstep"); if (nb) nb.onclick = () => { cur.ans[i].nx = true; cur.nx++; render(); window.scrollTo(0, 0); };
  }

  route();
})();
