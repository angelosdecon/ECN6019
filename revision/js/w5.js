// Week 5: production and costs.
(function () {
  const { opts, num, money, pick, axes, C } = REV;
  const WK = "Week 5", WT = "Production and costs";

  // ---------------- 1. A competitive firm: MC, AVC, shut-down price, supply, profit ----------------
  // C(q) = q³ − b q² + c q + F. AVC = q² − b q + c, minimised at q = b/2; shut-down price c − b²/4.
  // At price p = MC(q*), the firm supplies q*. (Exam Jan 2027: b = 10, c = 40, F = 24, p = 28 – not used.)
  const CF = [
    { b: 12, c: 50, F: 30, q: 8 }, { b: 8, c: 30, F: 20, q: 6 }, { b: 10, c: 35, F: 16, q: 7 }, { b: 6, c: 20, F: 10, q: 5 },
    { b: 14, c: 60, F: 40, q: 9 }, { b: 8, c: 25, F: 12, q: 5 }, { b: 12, c: 45, F: 20, q: 7 }, { b: 10, c: 30, F: 25, q: 8 }
  ];
  const cset = (seed) => {
    const s = pick(CF, seed + "cf"), { b, c, F, q } = s;
    const MC = (x) => 3 * x * x - 2 * b * x + c, AVC = (x) => x * x - b * x + c, TC = (x) => x * x * x - b * x * x + c * x + F;
    const qmin = b / 2, ps = AVC(qmin), p = MC(q), pi = p * q - TC(q);
    return Object.assign({ MC, AVC, TC, qmin, ps, p, pi }, s);
  };
  const cubic = (b, c, F) => `q³ − ${b}q² + ${c}q + ${F}`;

  REV.add({
    id: "firmcost", week: WK, weekTitle: WT, title: "A competitive firm: costs, supply and profit",
    blurb: "MC, AVC, the shut-down price, how much to supply, profit",
    steps(seed) {
      const s = cset(seed), { b, c, F, q, MC, AVC, TC, qmin, ps, p, pi } = s;
      return [
        { title: "Marginal cost", intro: `A competitive firm has total cost <b>C(q) = ${cubic(b, c, F)}</b>, where ${F} is the fixed cost.`,
          fact: `MC = 3q² − ${2 * b}q + ${c}`,
          q: "What is marginal cost, MC = dC/dq?",
          hint: "Differentiate term by term; the fixed cost disappears.",
          options: opts([
            { label: `MC = 3q² − ${2 * b}q + ${c}`, tag: "ok" },
            { label: `MC = q² − ${b}q + ${c}`, tag: "gave AVC" },
            { label: `MC = 3q² − ${b}q + ${c}`, tag: "forgot the 2" },
            { label: `MC = 3q² − ${2 * b}q + ${c + F}`, tag: "kept the fixed cost" }], seed + "c0"),
          why: `d/dq of q³ is 3q², of −${b}q² is −${2 * b}q, of ${c}q is ${c}, and the fixed cost ${F} drops out: <b>MC = 3q² − ${2 * b}q + ${c}</b>.` },
        { title: "Average variable cost", fact: `AVC = q² − ${b}q + ${c}`,
          q: "What is average variable cost, AVC = VC/q?",
          hint: `Variable cost is everything except the fixed cost: VC = q³ − ${b}q² + ${c}q. Divide by q.`,
          options: opts([
            { label: `AVC = q² − ${b}q + ${c}`, tag: "ok" },
            { label: `AVC = q² − ${b}q + ${c} + ${F}/q`, tag: "included fixed cost (that is AC)" },
            { label: `AVC = 3q² − ${2 * b}q + ${c}`, tag: "gave MC" },
            { label: `AVC = q³ − ${b}q² + ${c}`, tag: "divided one term only" }], seed + "c1"),
          why: `AVC = (q³ − ${b}q² + ${c}q)/q = <b>q² − ${b}q + ${c}</b>.`,
          tips: { "included fixed cost (that is AC)": "That is average total cost. AVC leaves out the fixed cost." } },
        { title: "Minimum AVC", fact: `AVC is lowest at q = ${num(qmin)}`,
          q: "At what output is AVC lowest?",
          hint: `Set dAVC/dq = 2q − ${b} = 0. (Equivalently, MC = AVC there.)`,
          options: opts([
            { v: qmin, label: "q = " + num(qmin), tag: "ok" },
            { v: b, label: "q = " + b, tag: "forgot to halve" },
            { v: b / 3, label: "q = " + num(b / 3), tag: "set MC′ = 0" },
            { v: q, label: "q = " + q, tag: "other" }], seed + "c2", (v) => "q = " + num(v)),
          why: `2q − ${b} = 0 gives <b>q = ${num(qmin)}</b>. MC cuts AVC at its minimum: MC(${num(qmin)}) = AVC(${num(qmin)}) = ${num(ps)}.` },
        { title: "The shut-down price", fact: `Shut-down price = £${num(ps)}`,
          q: "What is the shut-down price, below which the firm produces nothing in the short run?",
          hint: `Minimum AVC: AVC(${num(qmin)}) = ${num(qmin)}² − ${b}×${num(qmin)} + ${c}.`,
          options: opts([
            { v: ps, label: money(ps), tag: "ok" },
            { v: c, label: money(c), tag: "AVC at q = 0" },
            { v: ps + F / qmin, label: money(ps + F / qmin), tag: "used AC (that is break-even)" },
            { v: MC(qmin) + qmin, label: money(MC(qmin) + qmin), tag: "other" }], seed + "c3", money),
          why: `AVC(${num(qmin)}) = ${num(qmin * qmin)} − ${num(b * qmin)} + ${c} = <b>${money(ps)}</b>. Below this price, revenue would not even cover variable cost.`,
          tips: { "used AC (that is break-even)": "Below minimum AC the firm makes a loss but may still produce. It shuts down only below minimum AVC." } },
        { title: "How much to supply", fact: `At p = ${num(p)}: q* = ${q}`,
          q: `The market price is <b>p = ${num(p)}</b>. How much does the firm produce? (Set p = MC on the rising part of MC.)`,
          hint: `Solve 3q² − ${2 * b}q + ${c} = ${num(p)}, and take the larger root. Try q = ${q - 1}, ${q}, ${q + 1}.`,
          options: opts([
            { v: q, label: "q* = " + q, tag: "ok" },
            { v: qmin, label: "q* = " + num(qmin), tag: "gave the minimum-AVC output" },
            (2 * b) / 3 - q > 0.2 ? { v: (2 * b) / 3 - q, label: "q* = " + num((2 * b) / 3 - q), tag: "took the smaller root" } : null,
            { v: q - 1, label: "q* = " + (q - 1), tag: "other" },
            { v: q + 1, label: "q* = " + (q + 1), tag: "other" }], seed + "c4", (v) => "q* = " + num(v)),
          why: `MC(${q}) = 3×${q * q} − ${2 * b}×${q} + ${c} = ${num(p)} = p, so <b>q* = ${q}</b>. The price is above the shut-down price ${num(ps)}, so the firm produces.`,
          tips: { "took the smaller root": "p = MC has two roots. The firm's supply is the rising part of MC, above minimum AVC: take the larger one." } },
        { title: "Profit", fact: `Profit = £${num(pi)}`,
          q: `What is the firm's profit at q* = ${q}?`,
          hint: `Revenue p×q* = ${num(p)}×${q} = ${num(p * q)}; total cost C(${q}) = ${num(TC(q))} (fixed cost included).`,
          options: opts([
            { v: pi, label: money(pi), tag: "ok" },
            { v: pi + F, label: money(pi + F), tag: "forgot the fixed cost" },
            { v: p * q, label: money(p * q), tag: "gave revenue" },
            { v: p * q - F, label: money(p * q - F), tag: "only subtracted the fixed cost" }], seed + "c5", money),
          why: `π = ${num(p * q)} − ${num(TC(q))} = <b>${money(pi)}</b>.${pi < 0 ? " A loss, but smaller than the fixed cost, so producing beats shutting down." : ""}` }
      ];
    },
    graph(seed, level) {
      const s = cset(seed), { q, MC, AVC, qmin, ps, p } = s, X = q + 2, Y = MC(X) * 1.0;
      const A = axes({ id: "cf", xmax: X, ymax: Y, xt: level >= 5 ? [qmin, q] : level >= 3 ? [qmin] : [], yt: level >= 5 ? [ps, p] : level >= 4 ? [ps] : [], xl: "q", yl: "£" });
      let g = A.s;
      if (level >= 1) g += REV.curve(A, MC, 0.05, X, `stroke="${C.BLUE}" stroke-width="2.2"`) + `<text x="${A.x(X) - 2}" y="${A.y(MC(X)) + 14}" font-size="11" fill="${C.BLUE}" text-anchor="end">MC</text>`;
      if (level >= 2) g += REV.curve(A, AVC, 0.05, X, `stroke="${C.ORANGE}" stroke-width="2.2"`) + `<text x="${A.x(X) - 2}" y="${A.y(AVC(X)) + 14}" font-size="11" fill="${C.ORANGE}" text-anchor="end">AVC</text>`;
      if (level >= 4) g += `<circle cx="${A.x(qmin)}" cy="${A.y(ps)}" r="4.5" fill="${C.RED}"/><text x="${A.x(qmin)}" y="${A.y(ps) + 16}" font-size="10" text-anchor="middle" fill="${C.RED}">shut-down</text>`;
      if (level >= 5) g += `<line x1="${A.x(0)}" y1="${A.y(p)}" x2="${A.x(X)}" y2="${A.y(p)}" stroke="#333" stroke-dasharray="5 4"/><text x="${A.x(0) + 4}" y="${A.y(p) - 5}" font-size="10">p = ${num(p)}</text>
        <line x1="${A.x(q)}" y1="${A.y(p)}" x2="${A.x(q)}" y2="${A.y(0)}" stroke="#999" stroke-dasharray="3 3"/><circle cx="${A.x(q)}" cy="${A.y(p)}" r="5" fill="${C.GREEN}"/>`;
      return g + "</svg>";
    }
  });

  // ---------------- 2. Cost minimisation ----------------
  // q = k^½ ℓ^½, wage w, rental rate v. Tangency: k/ℓ = w/v. ℓ* = q√(v/w), k* = q√(w/v), C = 2q√(wv).
  const CM = [
    { w: 4, v: 1, q: 20 }, { w: 1, v: 4, q: 10 }, { w: 9, v: 1, q: 30 }, { w: 2, v: 8, q: 10 },
    { w: 16, v: 4, q: 12 }, { w: 3, v: 12, q: 8 }, { w: 25, v: 1, q: 10 }, { w: 8, v: 2, q: 16 }
  ];
  const mset = (seed) => { const s = pick(CM, seed + "cm"); const l = s.q * Math.sqrt(s.v / s.w), k = s.q * Math.sqrt(s.w / s.v); return Object.assign({ l, k, cost: s.w * l + s.v * k, ratio: s.w / s.v }, s); };

  REV.add({
    id: "costmin", week: WK, weekTitle: WT, title: "Cost minimisation",
    blurb: "MRTS = w/v, the cheapest input mix, and the minimum cost",
    steps(seed) {
      const s = mset(seed), { w, v, q, l, k, cost, ratio } = s;
      return [
        { title: "The MRTS", intro: `A firm produces with <b>q = k<sup>½</sup>ℓ<sup>½</sup></b>. The wage is <b>w = ${w}</b> and the rental rate of capital is <b>v = ${v}</b>. It wants to produce <b>q = ${q}</b> at the lowest cost.`,
          fact: "MRTS = MP<sub>ℓ</sub>/MP<sub>k</sub> = k/ℓ",
          q: "What is the marginal rate of technical substitution, MRTS = MP<sub>ℓ</sub>/MP<sub>k</sub>?",
          hint: "MP<sub>ℓ</sub> = ½k<sup>½</sup>ℓ<sup>−½</sup> and MP<sub>k</sub> = ½k<sup>−½</sup>ℓ<sup>½</sup>.",
          options: opts([
            { label: "MRTS = k/ℓ", tag: "ok" },
            { label: "MRTS = ℓ/k", tag: "inverted" },
            { label: "MRTS = ½", tag: "used the exponents only" },
            { label: "MRTS = kℓ", tag: "multiplied" }], seed + "m0"),
          why: "MP<sub>ℓ</sub>/MP<sub>k</sub> = (½k<sup>½</sup>ℓ<sup>−½</sup>)/(½k<sup>−½</sup>ℓ<sup>½</sup>) = <b>k/ℓ</b>." },
        { title: "The tangency condition", fact: `k = ${num(ratio)}ℓ`,
          q: `At the cost-minimising point the isoquant is tangent to the isocost line: MRTS = w/v. Which input mix follows?`,
          hint: `k/ℓ = ${w}/${v}.`,
          options: opts([
            { label: `k = ${num(ratio)}ℓ`, tag: "ok" },
            { label: `k = ${num(1 / ratio)}ℓ`, tag: "inverted the prices" },
            { label: "k = ℓ", tag: "equal inputs" },
            { label: `k = ${num(ratio * 2)}ℓ`, tag: "other" }], seed + "m1"),
          why: `k/ℓ = ${w}/${v} gives <b>k = ${num(ratio)}ℓ</b>: the firm uses more of the input that is relatively cheaper.`,
          tips: { "inverted the prices": `MRTS = MP<sub>ℓ</sub>/MP<sub>k</sub> = w/v (labour's price on top), so k/ℓ = ${w}/${v}.` } },
        { title: "Labour", fact: `ℓ* = ${num(l)}`,
          q: `Substitute k = ${num(ratio)}ℓ into q = √(kℓ) = ${q}. How much labour does the firm hire?`,
          hint: `√(${num(ratio)}ℓ²) = ${num(Math.sqrt(ratio))}ℓ = ${q}.`,
          options: opts([
            { v: l, label: "ℓ* = " + num(l), tag: "ok" },
            { v: k, label: "ℓ* = " + num(k), tag: "gave k" },
            { v: q / ratio, label: "ℓ* = " + num(q / ratio), tag: "forgot the square root" },
            { v: q, label: "ℓ* = " + q, tag: "equal inputs" }], seed + "m2", (x) => "ℓ* = " + num(x)),
          why: `${num(Math.sqrt(ratio))}ℓ = ${q}, so <b>ℓ* = ${num(l)}</b>.` },
        { title: "Capital", fact: `k* = ${num(k)}`,
          q: "And how much capital?",
          hint: `k = ${num(ratio)}ℓ with ℓ = ${num(l)}.`,
          options: opts([
            { v: k, label: "k* = " + num(k), tag: "ok" },
            { v: l, label: "k* = " + num(l), tag: "gave ℓ" },
            { v: l / ratio, label: "k* = " + num(l / ratio), tag: "inverted the ratio" },
            { v: q, label: "k* = " + q, tag: "equal inputs" }], seed + "m3", (x) => "k* = " + num(x)),
          why: `k* = ${num(ratio)} × ${num(l)} = <b>${num(k)}</b>. Check: √(${num(k)} × ${num(l)}) = ${q}.` },
        { title: "Minimum cost", fact: `Minimum cost = £${num(cost)}`,
          q: `What does it cost to produce q = ${q}?`,
          hint: `C = wℓ + vk = ${w}×${num(l)} + ${v}×${num(k)}.`,
          options: opts([
            { v: cost, label: money(cost), tag: "ok" },
            { v: w * k + v * l, label: money(w * k + v * l), tag: "swapped the prices" },
            { v: (w + v) * q, label: money((w + v) * q), tag: "used q for both inputs" },
            { v: cost / 2, label: money(cost / 2), tag: "only one input" }], seed + "m4", money),
          why: `C = ${num(w * l)} + ${num(v * k)} = <b>${money(cost)}</b>. With this technology the firm spends the same on each input.` }
      ];
    },
    graph(seed, level) {
      const s = mset(seed), { w, v, q, l, k, cost } = s, X = Math.max(cost / w, l * 2.2) * 1.05, Y = Math.max(cost / v, k * 2.2) * 1.05;
      const A = axes({ id: "cm", xmax: X, ymax: Y, xt: level >= 3 ? [l] : [], yt: level >= 4 ? [k] : [], xl: "ℓ", yl: "k" });
      let g = A.s + REV.curve(A, (u) => (q * q) / u, (q * q) / Y, X, `stroke="${C.BLUE}" stroke-width="2.2"`) + `<text x="${A.x(X) - 2}" y="${A.y((q * q) / X) - 6}" font-size="11" fill="${C.BLUE}" text-anchor="end">isoquant q = ${q}</text>`;
      if (level >= 2) g += `<line x1="${A.x(0)}" y1="${A.y(cost / v)}" x2="${A.x(cost / w)}" y2="${A.y(0)}" stroke="#333" stroke-width="2" ${A.clip}/>`;
      if (level >= 4) g += `<circle cx="${A.x(l)}" cy="${A.y(k)}" r="5" fill="${C.GREEN}"/><line x1="${A.x(l)}" y1="${A.y(k)}" x2="${A.x(l)}" y2="${A.y(0)}" stroke="#999" stroke-dasharray="3 3"/><line x1="${A.x(0)}" y1="${A.y(k)}" x2="${A.x(l)}" y2="${A.y(k)}" stroke="#999" stroke-dasharray="3 3"/>`;
      if (level >= 5) g += `<text x="${A.x(cost / w) - 4}" y="${A.y(0) - 8}" font-size="10" text-anchor="end">isocost, £${num(cost)}</text>`;
      return g + "</svg>";
    }
  });
})();
