// Week 3: risk and uncertainty. Utility u(w) = √w throughout, so every number is clean.
(function () {
  const { opts, num, money, pick, axes, C, asFrac } = REV;
  const WK = "Week 3", WT = "Risk and uncertainty";

  // ---------------- 1. Expected utility, certainty equivalent, risk premium ----------------
  // A lottery: hi with probability p, lo otherwise. (Exam Jan 2027: 144/64 at 0.25 – not used.)
  const EU = [
    { hi: 100, lo: 36, p: 0.5 }, { hi: 225, lo: 25, p: 0.5 }, { hi: 400, lo: 100, p: 0.5 }, { hi: 169, lo: 49, p: 0.5 },
    { hi: 256, lo: 16, p: 0.25 }, { hi: 121, lo: 81, p: 0.5 }, { hi: 196, lo: 36, p: 0.25 }, { hi: 324, lo: 144, p: 0.5 }
  ];
  const eset = (seed) => { const s = pick(EU, seed + "eu"); const Ew = s.p * s.hi + (1 - s.p) * s.lo, EUv = s.p * Math.sqrt(s.hi) + (1 - s.p) * Math.sqrt(s.lo), CE = EUv * EUv; return Object.assign({ Ew, EUv, CE, RP: Ew - CE }, s); };

  function riskGraph(A0, s, level, mode) {
    // u(w) = √w with the chord between the two outcomes
    const { lo, hi, p, Ew, EUv, CE } = s, X = hi * 1.08, Y = Math.sqrt(X) * 1.06;
    const A = axes({ id: "eu" + mode, xmax: X, ymax: Y, xt: [lo, hi], yt: [], xl: "w", yl: "u(w)" });
    let g = A.s + REV.curve(A, (w) => Math.sqrt(w), 0, X, `stroke="${C.BLUE}" stroke-width="2.2"`) + `<text x="${A.x(X) - 2}" y="${A.y(Math.sqrt(X)) + 16}" font-size="11" fill="${C.BLUE}" text-anchor="end">u = √w</text>`;
    g += `<line x1="${A.x(lo)}" y1="${A.y(Math.sqrt(lo))}" x2="${A.x(hi)}" y2="${A.y(Math.sqrt(hi))}" stroke="#555" stroke-width="1.4"/>
      <circle cx="${A.x(lo)}" cy="${A.y(Math.sqrt(lo))}" r="3.5" fill="#555"/><circle cx="${A.x(hi)}" cy="${A.y(Math.sqrt(hi))}" r="3.5" fill="#555"/>`;
    if (level >= A0) g += `<line x1="${A.x(Ew)}" y1="${A.y(0)}" x2="${A.x(Ew)}" y2="${A.y(EUv)}" stroke="#999" stroke-dasharray="3 3"/><text x="${A.x(Ew)}" y="${A.y(0) + 26}" font-size="10" text-anchor="middle" fill="#555">E(w) ${num(Ew)}</text>`;
    if (level >= A0 + 1) g += `<circle cx="${A.x(Ew)}" cy="${A.y(EUv)}" r="4.5" fill="${C.ORANGE}"/><line x1="${A.x(0)}" y1="${A.y(EUv)}" x2="${A.x(Ew)}" y2="${A.y(EUv)}" stroke="${C.ORANGE}" stroke-dasharray="3 3"/><text x="${A.x(0) - 4}" y="${A.y(EUv) + 4}" font-size="10" text-anchor="end" fill="${C.ORANGE}" font-weight="700">EU ${num(EUv)}</text>`;
    if (level >= A0 + 2) g += `<circle cx="${A.x(CE)}" cy="${A.y(EUv)}" r="4.5" fill="${C.GREEN}"/><line x1="${A.x(CE)}" y1="${A.y(EUv)}" x2="${A.x(CE)}" y2="${A.y(0)}" stroke="${C.GREEN}" stroke-dasharray="3 3"/><text x="${A.x(CE)}" y="${A.y(0) + 38}" font-size="10" text-anchor="middle" fill="${C.GREEN}" font-weight="700">CE ${num(CE)}</text>`;
    if (level >= A0 + 3 && mode === "eu") g += `<line x1="${A.x(CE)}" y1="${A.y(EUv) - 14}" x2="${A.x(Ew)}" y2="${A.y(EUv) - 14}" stroke="${C.RED}" stroke-width="2"/><text x="${(A.x(CE) + A.x(Ew)) / 2}" y="${A.y(EUv) - 19}" font-size="10" text-anchor="middle" fill="${C.RED}">risk premium</text>`;
    return g;
  }

  REV.add({
    id: "eu", week: WK, weekTitle: WT, title: "Expected utility and the risk premium",
    blurb: "Expected value, expected utility, certainty equivalent, risk premium, Arrow–Pratt",
    steps(seed) {
      const s = eset(seed), { hi, lo, p, Ew, EUv, CE, RP } = s, q = 1 - p, P = asFrac(p), Q = asFrac(q);
      return [
        { title: "Expected value", intro: `An investor with utility <b>u(w) = √w</b> faces a lottery that pays <b>£${hi}</b> with probability <b>${P}</b> and <b>£${lo}</b> with probability <b>${Q}</b>.`,
          fact: `E(w) = £${num(Ew)}`,
          q: "What is the expected value of the lottery, E(w)?",
          hint: `E(w) = ${P} × ${hi} + ${Q} × ${lo}.`,
          options: opts([
            { v: Ew, label: money(Ew), tag: "ok" },
            { v: (hi + lo) / 2, label: money((hi + lo) / 2), tag: "ignored the probabilities" },
            { v: q * hi + p * lo, label: money(q * hi + p * lo), tag: "swapped the probabilities" },
            { v: CE, label: money(CE), tag: "gave the CE" }], seed + "e0", money),
          why: `E(w) = ${P} × ${hi} + ${Q} × ${lo} = <b>${money(Ew)}</b>.` },
        { title: "Expected utility", fact: `EU = ${num(EUv)}`,
          q: "What is the expected utility, EU = Σ p<sub>i</sub>·u(w<sub>i</sub>)?",
          hint: `u(${hi}) = ${Math.sqrt(hi)} and u(${lo}) = ${Math.sqrt(lo)}. Weight them by the probabilities.`,
          options: opts([
            { v: EUv, label: "EU = " + num(EUv), tag: "ok" },
            { v: Math.sqrt(Ew), label: "EU = " + num(Math.sqrt(Ew)), tag: "u of the expected value" },
            { v: Ew, label: "EU = " + num(Ew), tag: "gave E(w)" },
            { v: q * Math.sqrt(hi) + p * Math.sqrt(lo), label: "EU = " + num(q * Math.sqrt(hi) + p * Math.sqrt(lo)), tag: "swapped the probabilities" }], seed + "e1", (v) => "EU = " + num(v)),
          why: `EU = ${P} × ${Math.sqrt(hi)} + ${Q} × ${Math.sqrt(lo)} = <b>${num(EUv)}</b>. Note EU < u(E(w)) = √${num(Ew)} ≈ ${num(Math.sqrt(Ew))}: she is risk averse.`,
          tips: { "u of the expected value": "That is u(E(w)), the utility of the average. Expected utility averages the utilities: Σ p·u(w)." } },
        { title: "Certainty equivalent", fact: `CE = £${num(CE)}`,
          q: "What is the certainty equivalent: the sure amount that gives the same utility as the lottery?",
          hint: `Solve √CE = ${num(EUv)}: square both sides.`,
          options: opts([
            { v: CE, label: money(CE), tag: "ok" },
            { v: EUv, label: money(EUv), tag: "forgot to square" },
            { v: Ew, label: money(Ew), tag: "gave E(w)" },
            { v: Math.sqrt(CE) * 2, label: money(Math.sqrt(CE) * 2), tag: "doubled" }], seed + "e2", money),
          why: `u(CE) = EU: √CE = ${num(EUv)}, so CE = ${num(EUv)}² = <b>${money(CE)}</b>.`,
          tips: { "forgot to square": "EU is in utility units. Undo the square root: CE = EU²." } },
        { title: "Risk premium", fact: `Risk premium = £${num(RP)}`,
          q: "What is the risk premium, E(w) − CE?",
          hint: `${num(Ew)} − ${num(CE)}.`,
          options: opts([
            { v: RP, label: money(RP), tag: "ok" },
            { v: Ew - EUv, label: money(Ew - EUv), tag: "subtracted EU" },
            { v: hi - Ew, label: money(hi - Ew), tag: "other" },
            { v: CE, label: money(CE), tag: "gave the CE" }], seed + "e3", money),
          why: `${num(Ew)} − ${num(CE)} = <b>${money(RP)}</b>: the most she would give up, in expected value, to get rid of the risk. It is positive because u is concave (risk aversion).` },
        { title: "Arrow–Pratt", fact: "A(w) = 1/(2w)",
          q: "What is the Arrow–Pratt coefficient of absolute risk aversion, A(w) = −u″(w)/u′(w), for u(w) = √w?",
          hint: "u′(w) = ½w<sup>−½</sup> and u″(w) = −¼w<sup>−3/2</sup>.",
          options: opts([
            { label: "A(w) = 1/(2w)", tag: "ok" },
            { label: "A(w) = −1/(2w)", tag: "forgot the minus sign" },
            { label: "A(w) = 2w", tag: "inverted" },
            { label: "A(w) = ¼w<sup>−3/2</sup>", tag: "gave −u″ only" }], seed + "e4"),
          why: "−u″/u′ = (¼w<sup>−3/2</sup>)/(½w<sup>−½</sup>) = <b>1/(2w)</b>.",
          tips: { "forgot the minus sign": "The minus sign in −u″/u′ makes A(w) positive for a risk-averse person." } },
        { title: "Risk aversion and wealth",
          q: "As her wealth w rises, what happens to A(w) = 1/(2w)?",
          hint: "Look at how 1/(2w) changes as w grows.",
          options: opts([
            { label: "It falls: she becomes less risk averse (in absolute terms) as she gets richer", tag: "ok" },
            { label: "It rises: richer people are more risk averse", tag: "rises" },
            { label: "It stays the same: risk aversion does not depend on wealth", tag: "constant" },
            { label: "It becomes negative: she turns risk loving", tag: "negative" }], seed + "e5"),
          why: "1/(2w) <b>falls</b> as w rises: decreasing absolute risk aversion. A richer investor worries less about a bet of a given size." }
      ];
    },
    graph(seed, level) { return riskGraph(1, eset(seed), level, "eu") + "</svg>"; }
  });

  // ---------------- 2. Insurance ----------------
  // Wealth W; with probability p she loses L. W and W − L are perfect squares.
  const INS = [
    { W: 100, L: 64, p: 0.5 }, { W: 400, L: 300, p: 0.5 }, { W: 144, L: 80, p: 0.25 }, { W: 225, L: 200, p: 0.5 },
    { W: 196, L: 160, p: 0.25 }, { W: 169, L: 120, p: 0.5 }, { W: 256, L: 240, p: 0.25 }, { W: 324, L: 180, p: 0.5 }
  ];
  const iset = (seed) => { const s = pick(INS, seed + "in"); const lo = s.W - s.L, EUv = (1 - s.p) * Math.sqrt(s.W) + s.p * Math.sqrt(lo), CE = EUv * EUv, fair = s.p * s.L, Ew = s.W - fair; return Object.assign({ lo, hi: s.W, EUv, CE, fair, Ew, max: s.W - CE }, s); };

  REV.add({
    id: "insurance", week: WK, weekTitle: WT, title: "Insurance: the most she would pay",
    blurb: "Expected utility without insurance, the fair premium, the maximum premium",
    steps(seed) {
      const s = iset(seed), { W, L, p, lo, EUv, CE, fair, Ew, max } = s, P = asFrac(p), Q = asFrac(1 - p);
      return [
        { title: "Expected utility without insurance", intro: `A person with utility <b>u(w) = √w</b> has wealth <b>£${W}</b>. With probability <b>${P}</b> she loses <b>£${L}</b> (so she is left with £${lo}).`,
          fact: `Without insurance: EU = ${num(EUv)}`,
          q: "What is her expected utility without insurance?",
          hint: `EU = ${Q} × √${W} + ${P} × √${lo}.`,
          options: opts([
            { v: EUv, label: "EU = " + num(EUv), tag: "ok" },
            { v: Math.sqrt(Ew), label: "EU = " + num(Math.sqrt(Ew)), tag: "u of the expected value" },
            { v: (1 - p) * Math.sqrt(W) + p * Math.sqrt(L), label: "EU = " + num((1 - p) * Math.sqrt(W) + p * Math.sqrt(L)), tag: "used the loss, not wealth left" },
            { v: p * Math.sqrt(W) + (1 - p) * Math.sqrt(lo), label: "EU = " + num(p * Math.sqrt(W) + (1 - p) * Math.sqrt(lo)), tag: "swapped the probabilities" }], seed + "i0", (v) => "EU = " + num(v)),
          why: `EU = ${Q} × ${Math.sqrt(W)} + ${P} × ${Math.sqrt(lo)} = <b>${num(EUv)}</b>.`,
          tips: { "used the loss, not wealth left": `In the bad state she still has ${W} − ${L} = ${lo}: use u(${lo}).` } },
        { title: "The fair premium", fact: `Fair premium = £${num(fair)}`,
          q: "Full insurance pays her £" + L + " if she has the loss. What is the actuarially fair premium?",
          hint: "A fair premium equals the expected payout: probability × loss.",
          options: opts([
            { v: fair, label: money(fair), tag: "ok" },
            { v: L, label: money(L), tag: "the whole loss" },
            { v: (1 - p) * L, label: money((1 - p) * L), tag: "wrong probability" },
            { v: max, label: money(max), tag: "gave the maximum premium" }], seed + "i1", money),
          why: `${P} × ${L} = <b>${money(fair)}</b>: the insurer breaks even on average.` },
        { title: "Does she buy fair insurance?",
          q: `With fair insurance she has £${num(Ew)} for sure, so her utility is √${num(Ew)} ≈ ${num(Math.sqrt(Ew))}. Does she buy it?`,
          hint: `Compare √${num(Ew)} with her expected utility without insurance, ${num(EUv)}.`,
          options: opts([
            { label: `Yes: ${num(Math.sqrt(Ew))} > ${num(EUv)}, because she is risk averse`, tag: "ok" },
            { label: "No: on average insurance gives her the same wealth, so it is not worth it", tag: "same mean" },
            { label: "She is indifferent: the premium is fair", tag: "indifferent" },
            { label: "Only if she is risk loving", tag: "risk loving" }], seed + "i2"),
          why: `Same expected wealth, but no risk: ${num(Math.sqrt(Ew))} > ${num(EUv)}. A risk-averse person always buys <b>full fair insurance</b>.`,
          tips: { indifferent: "A risk-neutral person would be indifferent. A risk-averse one prefers the sure amount." } },
        { title: "Certainty equivalent", fact: `CE = £${num(CE)}`,
          q: "What is her certainty equivalent: the sure wealth that gives her the same utility as facing the risk?",
          hint: `Solve √CE = ${num(EUv)}.`,
          options: opts([
            { v: CE, label: money(CE), tag: "ok" },
            { v: EUv, label: money(EUv), tag: "forgot to square" },
            { v: Ew, label: money(Ew), tag: "gave expected wealth" },
            { v: lo, label: money(lo), tag: "bad state" }], seed + "i3", money),
          why: `CE = ${num(EUv)}² = <b>${money(CE)}</b>.` },
        { title: "The maximum premium", fact: `Maximum premium = £${num(max)}`,
          q: "With full insurance at premium x she has W − x for sure. What is the most she would pay?",
          hint: `She buys as long as W − x ≥ CE: x<sub>max</sub> = ${W} − ${num(CE)}.`,
          options: opts([
            { v: max, label: money(max), tag: "ok" },
            { v: fair, label: money(fair), tag: "gave the fair premium" },
            { v: Ew - CE, label: money(Ew - CE), tag: "gave the risk premium" },
            { v: L, label: money(L), tag: "the whole loss" }], seed + "i4", money),
          why: `x<sub>max</sub> = ${W} − ${num(CE)} = <b>${money(max)}</b>: ${money(max - fair)} more than the fair premium. That extra is her risk premium, E(w) − CE = ${num(Ew)} − ${num(CE)}.`,
          tips: { "gave the fair premium": "She would pay more than the fair premium: up to the amount that leaves her with her certainty equivalent." } }
      ];
    },
    graph(seed, level) {
      const s = iset(seed); let g = riskGraph(0, s, level >= 4 ? 2 : level >= 1 ? 1 : 0, "ins");
      if (level >= 5) {
        // the maximum premium: from CE up to W
        const X = s.hi * 1.08, Y = Math.sqrt(X) * 1.06, A = axes({ id: "insb", xmax: X, ymax: Y });
        g += `<line x1="${A.x(s.CE)}" y1="${A.y(s.EUv) + 18}" x2="${A.x(s.W)}" y2="${A.y(s.EUv) + 18}" stroke="${C.RED}" stroke-width="2"/><text x="${(A.x(s.CE) + A.x(s.W)) / 2}" y="${A.y(s.EUv) + 31}" font-size="10" text-anchor="middle" fill="${C.RED}">max premium ${money(s.max)}</text>`;
      }
      return g + "</svg>";
    }
  });
})();
