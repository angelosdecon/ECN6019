// Week 6: monopoly and price discrimination.
(function () {
  const { opts, num, money, pick, axes, C, frac } = REV;
  const WK = "Week 6", WT = "Monopoly";
  const lin = (a, k, v) => `${a} − ${k === 1 ? "" : num(k)}${v || "Q"}`;

  // ---------------- 1. Monopoly ----------------
  // P = a − bQ, MC = AC = c. (Lecture: 100 − 2Q, 20 – not used.)
  const MONO = [
    { a: 60, b: 1, c: 20 }, { a: 80, b: 1, c: 40 }, { a: 100, b: 1, c: 60 }, { a: 60, b: 2, c: 20 }, { a: 80, b: 2, c: 40 },
    { a: 120, b: 1, c: 40 }, { a: 90, b: 1, c: 30 }, { a: 120, b: 2, c: 60 }, { a: 90, b: 2, c: 30 }, { a: 50, b: 1, c: 10 },
    { a: 40, b: 1, c: 20 }, { a: 150, b: 2, c: 50 }
  ];
  const mset = (seed) => { const s = pick(MONO, seed + "mo"), { a, b, c } = s; const Q = (a - c) / (2 * b), P = (a + c) / 2, Qc = (a - c) / b; return Object.assign({ Q, P, Qc, pi: (P - c) * Q, cs: 0.5 * (a - P) * Q, dwl: 0.5 * (P - c) * (Qc - Q) }, s); };

  REV.add({
    id: "monopoly", week: WK, weekTitle: WT, title: "Monopoly: output, price, profit and DWL",
    blurb: "MR = MC, the price from demand, profit, consumer surplus and the deadweight loss",
    steps(seed) {
      const s = mset(seed), { a, b, c, Q, P, Qc, pi, cs, dwl } = s;
      return [
        { title: "Marginal revenue", intro: `A monopoly faces demand <b>P = ${lin(a, b)}</b> and has constant marginal cost <b>MC = AC = ${c}</b>.`,
          fact: `MR = ${lin(a, 2 * b)}`,
          q: `Total revenue is R = P·Q = (${lin(a, b)})Q. What is marginal revenue?`,
          hint: `R = ${a}Q − ${b === 1 ? "" : b}Q². Differentiate with respect to Q.`,
          options: opts([
            { label: "MR = " + lin(a, 2 * b), tag: "ok" },
            { label: "MR = " + lin(a, b), tag: "used the demand curve" },
            { label: "MR = " + lin(a / 2, b), tag: "halved the intercept" },
            { label: "MR = " + lin(a, 4 * b), tag: "slope ×4" }], seed + "o0"),
          why: `R = ${a}Q − ${b === 1 ? "" : b}Q², so MR = <b>${lin(a, 2 * b)}</b>: the same intercept and twice the slope of demand.`,
          tips: { "used the demand curve": "Selling one more unit lowers the price on all units, so MR lies below demand." } },
        { title: "Output", fact: `Q<sub>m</sub> = ${num(Q)}`,
          q: `Set MR = MC: ${lin(a, 2 * b)} = ${c}. How much does the monopoly produce?`,
          hint: `${2 * b}Q = ${a} − ${c}.`,
          options: opts([
            { v: Q, label: "Q = " + num(Q), tag: "ok" },
            { v: Qc, label: "Q = " + num(Qc), tag: "set P = MC" },
            { v: a / (2 * b), label: "Q = " + num(a / (2 * b)), tag: "set MR = 0" },
            { v: Q / 2, label: "Q = " + num(Q / 2), tag: "other" }], seed + "o1", (v) => "Q = " + num(v)),
          why: `Q = (${a} − ${c})/${2 * b} = <b>${num(Q)}</b>.`,
          tips: { "set P = MC": "That is the competitive output. A monopoly stops where MR = MC.", "set MR = 0": "That maximises revenue, not profit: profit also counts cost." } },
        { title: "Price", fact: `P<sub>m</sub> = £${num(P)}`,
          q: `Put Q = ${num(Q)} into the demand curve. What price does the monopoly charge?`,
          hint: `P = ${a} − ${b === 1 ? "" : b + "×"}${num(Q)}.`,
          options: opts([
            { v: P, label: money(P), tag: "ok" },
            { v: c, label: money(c), tag: "set P = MC" },
            { v: a - 2 * b * Q, label: money(a - 2 * b * Q + 0.01 > c ? a - 2 * b * Q : P - c), tag: "read the price off MR" },
            { v: P + c, label: money(P + c), tag: "other" }], seed + "o2", money),
          why: `P = ${a} − ${num(b * Q)} = <b>${money(P)}</b>, read off the demand curve, well above MC = ${c}.`,
          tips: { "read the price off MR": "MR = MC tells you the quantity. The price comes from the demand curve: what buyers will pay." } },
        { title: "Profit", fact: `Profit = £${num(pi)}`,
          q: "What is the monopoly's profit, (P − AC) × Q?",
          hint: `(${num(P)} − ${c}) × ${num(Q)}.`,
          options: opts([
            { v: pi, label: money(pi), tag: "ok" },
            { v: P * Q, label: money(P * Q), tag: "gave revenue" },
            { v: pi / 2, label: money(pi / 2), tag: "used ½ (it is a rectangle)" },
            { v: (P - c) * Qc, label: money((P - c) * Qc), tag: "used competitive Q" }], seed + "o3", money),
          why: `(${num(P)} − ${c}) × ${num(Q)} = <b>${money(pi)}</b>.` },
        { title: "Consumer surplus", fact: `CS = £${num(cs)}`,
          q: "What is consumer surplus: the triangle below demand and above the price?",
          hint: `½ × (${a} − ${num(P)}) × ${num(Q)}.`,
          options: opts([
            { v: cs, label: money(cs), tag: "ok" },
            { v: 2 * cs, label: money(2 * cs), tag: "forgot the ½" },
            { v: 0.5 * (a - c) * Qc, label: money(0.5 * (a - c) * Qc), tag: "gave competitive CS" },
            { v: 0.5 * P * Q, label: money(0.5 * P * Q), tag: "used P instead of a − P" }], seed + "o4", money),
          why: `½ × (${a} − ${num(P)}) × ${num(Q)} = <b>${money(cs)}</b>.` },
        { title: "Deadweight loss", fact: `DWL = £${num(dwl)}`,
          q: `A competitive industry would produce Q<sub>c</sub> = ${num(Qc)} (where P = MC). What is the deadweight loss?`,
          hint: `The triangle between demand and MC from Q<sub>m</sub> to Q<sub>c</sub>: ½ × (${num(P)} − ${c}) × (${num(Qc)} − ${num(Q)}).`,
          options: opts([
            { v: dwl, label: money(dwl), tag: "ok" },
            { v: 2 * dwl, label: money(2 * dwl), tag: "forgot the ½" },
            { v: pi, label: money(pi), tag: "gave profit" },
            { v: 4 * dwl, label: money(4 * dwl), tag: "whole competitive surplus" }], seed + "o5", money),
          why: `½ × ${num(P - c)} × ${num(Qc - Q)} = <b>${money(dwl)}</b>: surplus lost because the monopoly restricts output.`,
          tips: { "forgot the ½": "The deadweight loss is a triangle: multiply by ½." } }
      ];
    },
    graph(seed, level) {
      const s = mset(seed), { a, b, c, Q, P, Qc } = s, X = (a / b) * 1.05, Y = a * 1.05;
      const A = axes({ id: "mo", xmax: X, ymax: Y, xt: level >= 2 ? [Q, Qc] : [], yt: level >= 3 ? [c, P] : [c], xl: "Q", yl: "P" });
      let g = A.s;
      if (level >= 5) g += `<polygon points="${A.x(0)},${A.y(a)} ${A.x(0)},${A.y(P)} ${A.x(Q)},${A.y(P)}" fill="${C.BLUE}" opacity="0.22"/>`;
      if (level >= 4) g += `<rect x="${A.x(0)}" y="${A.y(P)}" width="${A.x(Q) - A.x(0)}" height="${A.y(c) - A.y(P)}" fill="${C.ORANGE}" opacity="0.3"/>`;
      if (level >= 6) g += `<polygon points="${A.x(Q)},${A.y(P)} ${A.x(Q)},${A.y(c)} ${A.x(Qc)},${A.y(c)}" fill="${C.RED}" opacity="0.4"/>`;
      g += `<line x1="${A.x(0)}" y1="${A.y(a)}" x2="${A.x(a / b)}" y2="${A.y(0)}" stroke="#666" stroke-width="2.2"/><text x="${A.x(a / b) - 2}" y="${A.y(0) - 6}" font-size="11" text-anchor="end">D</text>
        <line x1="${A.x(0)}" y1="${A.y(c)}" x2="${A.x(X)}" y2="${A.y(c)}" stroke="${C.BLUE}" stroke-width="2"/><text x="${A.x(X) - 2}" y="${A.y(c) - 5}" font-size="11" text-anchor="end" fill="${C.BLUE}">MC</text>`;
      if (level >= 1) g += `<line x1="${A.x(0)}" y1="${A.y(a)}" x2="${A.x(a / (2 * b))}" y2="${A.y(0)}" stroke="${C.ORANGE}" stroke-width="2"/><text x="${A.x(a / (2 * b)) + 4}" y="${A.y(0) - 6}" font-size="11" fill="${C.ORANGE}">MR</text>`;
      if (level >= 3) g += `<line x1="${A.x(Q)}" y1="${A.y(P)}" x2="${A.x(Q)}" y2="${A.y(0)}" stroke="#999" stroke-dasharray="3 3"/><line x1="${A.x(0)}" y1="${A.y(P)}" x2="${A.x(Q)}" y2="${A.y(P)}" stroke="#999" stroke-dasharray="3 3"/><circle cx="${A.x(Q)}" cy="${A.y(P)}" r="5" fill="${C.GREEN}"/>`;
      if (level >= 6) g += `<text x="${A.x(Q) * 0.5 + A.x(0) * 0.5}" y="${(A.y(P) + A.y(c)) / 2 + 4}" font-size="10" text-anchor="middle">profit</text><text x="${A.x(Q) * 0.3 + A.x(0) * 0.7}" y="${A.y(P) - 8}" font-size="10">CS</text><text x="${A.x(Q) + (A.x(Qc) - A.x(Q)) * 0.3}" y="${A.y(c) - 6}" font-size="10" fill="${C.RED}">DWL</text>`;
      return g + "</svg>";
    }
  });

  // ---------------- 2. Third-degree price discrimination ----------------
  // Two groups: P1 = a1 − b1 Q1, P2 = a2 − b2 Q2, constant MC = c. (Exam Jan 2027: 70 − Q, 40 − 0.5Q, MC 10 – not used.)
  const PD = [
    { a1: 80, b1: 1, a2: 50, b2: 1, c: 10 }, { a1: 60, b1: 1, a2: 36, b2: 0.5, c: 12 }, { a1: 100, b1: 2, a2: 60, b2: 1, c: 20 },
    { a1: 90, b1: 1, a2: 50, b2: 0.5, c: 10 }, { a1: 70, b1: 1, a2: 30, b2: 0.25, c: 10 }, { a1: 120, b1: 2, a2: 60, b2: 1, c: 20 },
    { a1: 64, b1: 1, a2: 40, b2: 1, c: 8 }, { a1: 80, b1: 2, a2: 44, b2: 1, c: 12 }
  ];
  const dset = (seed) => { const s = pick(PD, seed + "pd"); const Q1 = (s.a1 - s.c) / (2 * s.b1), Q2 = (s.a2 - s.c) / (2 * s.b2), P1 = (s.a1 + s.c) / 2, P2 = (s.a2 + s.c) / 2; return Object.assign({ Q1, Q2, P1, P2, pi: (P1 - s.c) * Q1 + (P2 - s.c) * Q2 }, s); };

  REV.add({
    id: "pricedisc", week: WK, weekTitle: WT, title: "Price discrimination between two groups",
    blurb: "MR = MC in each market, the two prices, profit, and who pays less",
    steps(seed) {
      const s = dset(seed), { a1, b1, a2, b2, c, Q1, Q2, P1, P2, pi } = s;
      return [
        { title: "Marginal revenue in market 1", intro: `A theatre sells to two groups that cannot resell tickets. Adults (group 1): <b>P₁ = ${lin(a1, b1, "Q₁")}</b>. Students (group 2): <b>P₂ = ${lin(a2, b2, "Q₂")}</b>. Marginal cost is <b>MC = ${c}</b>.`,
          fact: `MR₁ = ${lin(a1, 2 * b1, "Q₁")}`,
          q: "What is marginal revenue in market 1?",
          hint: "Linear demand: MR has the same intercept and twice the slope.",
          options: opts([
            { label: "MR₁ = " + lin(a1, 2 * b1, "Q₁"), tag: "ok" },
            { label: "MR₁ = " + lin(a1, b1, "Q₁"), tag: "used the demand curve" },
            { label: "MR₁ = " + lin(a1 / 2, b1, "Q₁"), tag: "halved the intercept" }], seed + "q0"),
          why: `MR₁ = <b>${lin(a1, 2 * b1, "Q₁")}</b>.` },
        { title: "Output and price in market 1", fact: `Q₁ = ${num(Q1)}, P₁ = £${num(P1)}`,
          q: `Set MR₁ = MC and read the price off demand. What price do adults pay?`,
          hint: `${lin(a1, 2 * b1, "Q₁")} = ${c} gives Q₁; then P₁ = ${lin(a1, b1, "Q₁")}.`,
          options: opts([
            { v: P1, label: money(P1), tag: "ok" },
            { v: c, label: money(c), tag: "set P = MC" },
            { v: Q1, label: money(Q1), tag: "gave the quantity" },
            { v: a1 - 2 * b1 * Q1 + 0.0001 > c ? a1 - 2 * b1 * Q1 : (P1 + P2) / 2, label: money((P1 + P2) / 2), tag: "averaged the markets" }], seed + "q1", money),
          why: `Q₁ = (${a1} − ${c})/${num(2 * b1)} = ${num(Q1)}, so P₁ = ${a1} − ${num(b1 * Q1)} = <b>${money(P1)}</b>.` },
        { title: "Market 2", fact: `Q₂ = ${num(Q2)}, P₂ = £${num(P2)}`,
          q: `Do the same for students: MR₂ = ${lin(a2, 2 * b2, "Q₂")} = ${c}. What price do students pay?`,
          hint: `Q₂ = (${a2} − ${c})/${num(2 * b2)}; then P₂ = ${lin(a2, b2, "Q₂")}.`,
          options: opts([
            { v: P2, label: money(P2), tag: "ok" },
            { v: P1, label: money(P1), tag: "same price as adults" },
            { v: a2 - b2 * ((a2 - c) / b2), label: money(c), tag: "set P = MC" },
            { v: Q2, label: money(Q2), tag: "gave the quantity" }], seed + "q2", money),
          why: `Q₂ = ${num(Q2)}, so P₂ = ${a2} − ${num(b2 * Q2)} = <b>${money(P2)}</b>.` },
        { title: "Profit", fact: `Profit = £${num(pi)}`,
          q: "What is the theatre's total profit?",
          hint: `(P₁ − ${c})Q₁ + (P₂ − ${c})Q₂ = ${num(P1 - c)}×${num(Q1)} + ${num(P2 - c)}×${num(Q2)}.`,
          options: opts([
            { v: pi, label: money(pi), tag: "ok" },
            { v: P1 * Q1 + P2 * Q2, label: money(P1 * Q1 + P2 * Q2), tag: "gave revenue" },
            { v: (P1 - c) * Q1, label: money((P1 - c) * Q1), tag: "only market 1" },
            { v: (P1 - c) * (Q1 + Q2), label: money((P1 - c) * (Q1 + Q2)), tag: "one price for both" }], seed + "q3", money),
          why: `${num((P1 - c) * Q1)} + ${num((P2 - c) * Q2)} = <b>${money(pi)}</b>.` },
        { title: "Who pays less?",
          q: `Students pay ${money(P2)} and adults ${money(P1)}. Why do students pay ${P2 < P1 ? "less" : "more"}?`,
          hint: "The markup rule: (P − MC)/P = −1/e. Where demand is more elastic, the markup is smaller.",
          options: opts([
            { label: "Their demand is more elastic at the optimum, so the markup over MC is smaller", tag: "ok" },
            { label: "It costs less to serve them", tag: "cost" },
            { label: "Their demand is less elastic", tag: "elasticity backwards" },
            { label: "The theatre wants to sell the same number of tickets to each group", tag: "equal quantities" }], seed + "q4"),
          why: "MR₁ = MR₂ = MC, and MR = P(1 + 1/e). The group with the <b>more elastic</b> demand gets the lower price. Price discrimination needs market power, different elasticities and no resale.",
          tips: { cost: "MC is the same (£" + c + ") for both groups. The difference comes from demand." } }
      ];
    }
  });
})();
