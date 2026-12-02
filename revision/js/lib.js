// Revision workouts: shared helpers and the list of workouts.
// Each workout file calls REV.add({...}). A workout is:
//   { id, week, weekTitle, title, blurb,
//     steps(seed) -> [ {title, intro?, fact?, q, hint, options, why, tips?} ],
//     graph?(seed, level) -> SVG/HTML string  (level = number of steps done, counting the one just answered) }
// "seed" changes with every attempt, so each "Try another one" gives new numbers.
window.REV = (function () {
  const list = [];
  function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function shuffle(arr, seed) { const r = rng(seed), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pick = (arr, seed) => arr[hash(seed) % arr.length];

  // Numbers: at most 2 decimals, a real minus sign, thousands separators.
  function num(x) {
    if (!isFinite(x)) return "–";
    const r = Math.round(x * 100) / 100;
    const [i, d] = String(Math.abs(r)).split(".");
    return (r < 0 ? "−" : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const money = (x) => (x < 0 ? "−£" : "£") + num(Math.abs(x));
  // Fractions such as 1/3 -> ⅓
  const FR = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘" };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; if (d === 1) return (n < 0 ? "−" : "") + Math.abs(n); const k = Math.abs(n) + "/" + d; return (n < 0 ? "−" : "") + (FR[k] || k); }
  // A decimal like 0.75 as a fraction (denominators up to 12)
  function asFrac(x) { for (let d = 1; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) return frac(n, d); } return num(x); }

  // Options: the first is correct; three distractors are drawn from the rest (shuffled per seed).
  // Duplicate labels are dropped; for numeric steps, spare slots get nearby values.
  function opts(items, seed, numeric) {
    const seen = new Set(), ok = items[0], rest = [];
    seen.add(ok.label);
    for (const o of shuffle(items.slice(1), seed + "d")) { if (!o || seen.has(o.label)) continue; seen.add(o.label); rest.push(o); }
    const out = [ok].concat(rest.slice(0, 3));
    if (numeric) {
      const step = Math.max(1, Math.round(Math.abs(ok.v) / 8));
      let k = 1;
      while (out.length < 4 && k < 40) {
        for (const v of [ok.v + k * step, ok.v - k * step]) { const label = numeric(v); if (v > 0 && !seen.has(label) && out.length < 4) { seen.add(label); out.push({ v, label, tag: "other" }); } }
        k++;
      }
    }
    return shuffle(out.map((o, i) => Object.assign({ correct: i === 0, key: "o" + i }, o)), seed);
  }

  // A plot area: x(u), y(v) map data to SVG coordinates; s starts the SVG with axes and ticks.
  function axes(o) {
    const W = o.W || 330, H = o.H || 260, L = o.L || 44, T = o.T || 16, PW = W - L - (o.R || 26), PH = H - T - (o.B || 30);
    const x = (u) => L + ((u - (o.x0 || 0)) / (o.xmax - (o.x0 || 0))) * PW, y = (v) => T + PH - ((v - (o.y0 || 0)) / (o.ymax - (o.y0 || 0))) * PH;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="egraph" role="img" aria-label="${o.label || "graph"}">
      <defs><clipPath id="clip${o.id || ""}"><rect x="${L}" y="${T - 2}" width="${PW + 2}" height="${PH + 2}"/></clipPath></defs>
      <line x1="${L}" y1="${T + PH}" x2="${L + PW + 8}" y2="${T + PH}" stroke="#333" stroke-width="1.3"/>
      <line x1="${L}" y1="${T + PH}" x2="${L}" y2="${T - 6}" stroke="#333" stroke-width="1.3"/>
      <text x="${L + PW + 10}" y="${T + PH + 4}" font-size="12">${o.xl || "x"}</text>
      <text x="${L - 4}" y="${T - 8}" font-size="12" text-anchor="end">${o.yl || "y"}</text>`;
    for (const t of o.xt || []) s += `<line x1="${x(t)}" y1="${T + PH}" x2="${x(t)}" y2="${T + PH + 4}" stroke="#333"/><text x="${x(t)}" y="${T + PH + 15}" font-size="10" text-anchor="middle" fill="#777">${num(t)}</text>`;
    for (const t of o.yt || []) s += `<line x1="${L}" y1="${y(t)}" x2="${L - 4}" y2="${y(t)}" stroke="#333"/><text x="${L - 6}" y="${y(t) + 4}" font-size="10" text-anchor="end" fill="#777">${num(t)}</text>`;
    return { x, y, s, clip: `clip-path="url(#clip${o.id || ""})"`, L, T, PW, PH, W, H };
  }
  // A smooth curve f(u) for u in [a, b]
  function curve(A, f, a, b, attrs, n) {
    const pts = []; n = n || 80;
    for (let k = 0; k <= n; k++) { const u = a + ((b - a) * k) / n, v = f(u); if (isFinite(v)) pts.push(`${A.x(u).toFixed(1)},${A.y(v).toFixed(1)}`); }
    return `<polyline points="${pts.join(" ")}" fill="none" ${A.clip} ${attrs}/>`;
  }
  const C = { BLUE: "#3333b3", ORANGE: "#c4621a", GREEN: "#2e9e5b", GREY: "#888", RED: "#c0392b" };

  return { list, add: (w) => list.push(w), hash, rng, shuffle, pick, num, money, frac, asFrac, opts, axes, curve, C };
})();
