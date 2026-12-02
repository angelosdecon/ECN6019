// Week 4: behavioural economics.
(function () {
  const { opts, num, money, pick, axes, C } = REV;
  const WK = "Week 4", WT = "Behavioural economics";

  // ---------------- 1. Prospect theory ----------------
  // v(x) = x^0.5 for gains, −λ(−x)^0.5 for losses; gain G or loss L with probability ½ each.
  // (Exam Jan 2027 uses α = β = 0.8, λ = 2.25, 100/−50: square roots keep the arithmetic phone-friendly here.)
  const PT = [
    { G: 100, L: 25, lam: 2.5 }, { G: 144, L: 36, lam: 2.5 }, { G: 64, L: 16, lam: 2.25 }, { G: 81, L: 9, lam: 2.25 },
    { G: 100, L: 16, lam: 2 }, { G: 196, L: 49, lam: 2.25 }, { G: 225, L: 36, lam: 2.25 }, { G: 121, L: 25, lam: 2.5 }
  ];
  const pset = (seed) => { const s = pick(PT, seed + "pt"); const vG = Math.sqrt(s.G), vL = -s.lam * Math.sqrt(s.L), V = 0.5 * vG + 0.5 * vL; return Object.assign({ EV: 0.5 * s.G - 0.5 * s.L, vG, vL, V, lamStar: Math.sqrt(s.G) / Math.sqrt(s.L) }, s); };

  REV.add({
    id: "prospect", week: WK, weekTitle: WT, title: "Prospect theory: accept the gamble?",
    blurb: "Expected value, the value function with loss aversion, and the indifference λ",
    steps(seed) {
      const s = pset(seed), { G, L, lam, EV, vG, vL, V, lamStar } = s;
      return [
        { title: "Expected monetary value", intro: `A gamble wins <b>£${G}</b> with probability ½ and loses <b>£${L}</b> with probability ½ (reference point 0). The value function is <b>v(x) = x<sup>0.5</sup></b> for gains and <b>v(x) = −λ(−x)<sup>0.5</sup></b> for losses, with <b>λ = ${lam}</b>. Probabilities are taken at face value.`,
          fact: `Expected value = ${money(EV)}`,
          q: "What is the expected monetary value of the gamble?",
          hint: `½ × ${G} + ½ × (−${L}).`,
          options: opts([
            { v: EV, label: money(EV), tag: "ok" },
            { v: 0.5 * G + 0.5 * L, label: money(0.5 * G + 0.5 * L), tag: "added the loss" },
            { v: G - L, label: money(G - L), tag: "forgot the probabilities" },
            { v: V, label: money(V), tag: "gave the prospect value" }], seed + "p0", money),
          why: `½ × ${G} − ½ × ${L} = <b>${money(EV)}</b>: positive, so a risk-neutral person would accept.` },
        { title: "Value of the gain", fact: `v(${G}) = ${num(vG)}`,
          q: `What is the value of the gain, v(${G})?`,
          hint: `v(x) = x<sup>0.5</sup> = √x for gains.`,
          options: opts([
            { v: vG, label: num(vG), tag: "ok" },
            { v: lam * vG, label: num(lam * vG), tag: "applied λ to a gain" },
            { v: G / 2, label: num(G / 2), tag: "halved instead" },
            { v: G, label: num(G), tag: "no curvature" }], seed + "p1", num),
          why: `v(${G}) = √${G} = <b>${num(vG)}</b>. λ only applies to losses.` },
        { title: "Value of the loss", fact: `v(−${L}) = ${num(vL)}`,
          q: `What is the value of the loss, v(−${L})?`,
          hint: `v(−${L}) = −λ·√${L} = −${lam} × ${Math.sqrt(L)}.`,
          options: opts([
            { v: vL, label: num(vL), tag: "ok" },
            { v: -Math.sqrt(L), label: num(-Math.sqrt(L)), tag: "forgot λ" },
            { v: Math.sqrt(L) * lam, label: num(Math.sqrt(L) * lam), tag: "forgot the minus sign" },
            { v: -lam * L, label: num(-lam * L), tag: "forgot the square root" }], seed + "p2", num),
          why: `v(−${L}) = −${lam} × √${L} = −${lam} × ${Math.sqrt(L)} = <b>${num(vL)}</b>. Losses loom larger than gains (λ > 1).`,
          tips: { "forgot λ": "Loss aversion: losses are multiplied by λ = " + lam + "." } },
        { title: "Value of the gamble", fact: `V = ${num(V)}`,
          q: "What is the overall prospect value, V = ½·v(gain) + ½·v(loss)?",
          hint: `½ × ${num(vG)} + ½ × (${num(vL)}).`,
          options: opts([
            { v: V, label: num(V), tag: "ok" },
            { v: 0.5 * vG - 0.5 * Math.sqrt(L), label: num(0.5 * vG - 0.5 * Math.sqrt(L)), tag: "forgot λ" },
            { v: vG + vL, label: num(vG + vL), tag: "forgot the probabilities" },
            { v: EV, label: num(EV), tag: "gave the expected value" }], seed + "p3", num),
          why: `V = ½ × ${num(vG)} + ½ × (${num(vL)}) = <b>${num(V)}</b>.` },
        { title: "Accept or reject?",
          q: `The expected value is ${money(EV)} and the prospect value is ${num(V)}. What does she do?`,
          hint: "She accepts if V > 0 (better than the reference point, 0).",
          options: opts(V < 0 ? [
            { label: "Rejects it: V < 0, although the expected value is positive", tag: "ok" },
            { label: "Accepts it: the expected value is positive", tag: "used EV" },
            { label: "Accepts it: V > 0", tag: "sign" },
            { label: "Indifferent", tag: "indifferent" }] : [
            { label: "Accepts it: V > 0, even with loss aversion", tag: "ok" },
            { label: "Rejects it: losses always loom larger", tag: "always reject" },
            { label: "Rejects it: V < 0", tag: "sign" },
            { label: "Indifferent", tag: "indifferent" }], seed + "p4"),
          why: V < 0 ? `V = ${num(V)} < 0: she <b>rejects</b> a gamble with a positive expected value, because of loss aversion.` : `V = ${num(V)} > 0: the gain is large enough that she <b>accepts</b>, even with loss aversion.` },
        { title: "The indifference λ", fact: `Indifferent at λ = ${num(lamStar)}`,
          q: "For which value of λ would she be exactly indifferent (V = 0)?",
          hint: `Set ½√${G} − ½λ√${L} = 0, so λ = √${G}/√${L}.`,
          options: opts([
            { v: lamStar, label: "λ = " + num(lamStar), tag: "ok" },
            { v: G / L, label: "λ = " + num(G / L), tag: "forgot the square roots" },
            { v: 1, label: "λ = 1", tag: "no loss aversion" },
            { v: Math.sqrt(L) / Math.sqrt(G), label: "λ = " + num(Math.sqrt(L) / Math.sqrt(G)), tag: "inverted" }], seed + "p5", (v) => "λ = " + num(v)),
          why: `λ* = ${Math.sqrt(G)}/${Math.sqrt(L)} = <b>${num(lamStar)}</b>. With λ = ${lam} ${lam > lamStar ? "&gt; λ*, she rejects" : "&lt; λ*, she accepts"}.` }
      ];
    },
    graph(seed, level) {
      // the value function, with the gain and the loss marked
      const s = pset(seed), { G, L, lam, vG, vL } = s, X = G * 1.1, Y = Math.max(vG, -vL) * 1.15;
      const W = 330, H = 230, M = 16, x = (u) => M + ((u + X) / (2 * X)) * (W - 2 * M), y = (v) => M + ((Y - v) / (2 * Y)) * (H - 2 * M);
      const A = { x, y, clip: "" };
      let g = `<svg viewBox="0 0 ${W} ${H}" class="egraph" role="img" aria-label="Value function">` +
        `<line x1="${x(-X)}" y1="${y(0)}" x2="${x(X)}" y2="${y(0)}" stroke="#333"/><line x1="${x(0)}" y1="${y(-Y)}" x2="${x(0)}" y2="${y(Y)}" stroke="#333"/><text x="${x(0) + 5}" y="${y(Y) + 10}" font-size="11">v(x)</text>` +
        REV.curve(A, (u) => Math.sqrt(u), 0, X, `stroke="${C.BLUE}" stroke-width="2.2"`) +
        REV.curve(A, (u) => -lam * Math.sqrt(-u), -Math.min(X, 0.97 * (Y / lam) ** 2), 0, `stroke="${C.BLUE}" stroke-width="2.2"`);
      if (level >= 2) g += `<circle cx="${A.x(G)}" cy="${A.y(vG)}" r="4.5" fill="${C.GREEN}"/><text x="${A.x(G) - 6}" y="${A.y(vG) - 8}" font-size="11" text-anchor="end" fill="${C.GREEN}" font-weight="700">v(${G}) = ${num(vG)}</text>`;
      if (level >= 3) g += `<circle cx="${A.x(-L)}" cy="${A.y(vL)}" r="4.5" fill="${C.RED}"/><text x="${A.x(-L) + 10}" y="${A.y(vL) + 4}" font-size="11" fill="${C.RED}" font-weight="700">v(−${L}) = ${num(vL)}</text>`;
      return g + `<text x="${A.x(X) - 2}" y="${A.y(0) + 14}" font-size="10" text-anchor="end" fill="#777">gains →</text><text x="${A.x(-X) + 2}" y="${A.y(0) - 6}" font-size="10" fill="#777">← losses</text></svg>`;
    }
  });

  // ---------------- 2. Present bias (β–δ) ----------------
  // u(x) = x. Option A: £X in k weeks; option B: £Y in k + 1 weeks. (Lecture: β 0.6, δ 0.95, 100/110 – not used.)
  const BD = [
    { b: 0.5, d: 0.9, X: 50, Y: 60, k: 6 }, { b: 0.7, d: 0.9, X: 80, Y: 100, k: 4 }, { b: 0.6, d: 0.9, X: 20, Y: 25, k: 10 },
    { b: 0.8, d: 0.95, X: 100, Y: 120, k: 5 }, { b: 0.5, d: 0.8, X: 40, Y: 60, k: 3 }, { b: 0.75, d: 0.9, X: 60, Y: 80, k: 8 },
    { b: 0.9, d: 0.95, X: 100, Y: 120, k: 6 }, { b: 0.6, d: 0.8, X: 100, Y: 110, k: 4 }
  ];
  const bset = (seed) => { const s = pick(BD, seed + "bd"); const dY = s.d * s.Y, bdY = s.b * s.d * s.Y; return Object.assign({ dY, bdY, today: dY > s.X ? "B" : "A", later: bdY > s.X ? "B" : "A" }, s); };

  REV.add({
    id: "presentbias", week: WK, weekTitle: WT, title: "Present bias: plans that change",
    blurb: "The β–δ model: today's plan versus the choice when the time comes",
    steps(seed) {
      const s = bset(seed), { b, d, X, Y, k, dY, bdY, today, later } = s;
      const nm = (o) => (o === "A" ? `A (£${X} in week ${k})` : `B (£${Y} in week ${k + 1})`);
      const rev = today !== later;
      return [
        { title: "Comparing two future rewards", intro: `A person has β–δ preferences with <b>β = ${b}</b>, <b>δ = ${d}</b> (per week) and u(x) = x. Today (week 0) she chooses between <b>A: £${X} in week ${k}</b> and <b>B: £${Y} in week ${k + 1}</b>.`,
          fact: `From today: compare ${X} with δ×${Y}`,
          q: `From today, A is worth βδ<sup>${k}</sup>×${X} and B is worth βδ<sup>${k + 1}</sup>×${Y}. What does the comparison reduce to?`,
          hint: `Divide both sides by βδ<sup>${k}</sup>.`,
          options: opts([
            { label: `${X} against δ×${Y}`, tag: "ok" },
            { label: `${X} against βδ×${Y}`, tag: "β does not cancel" },
            { label: `${X} against ${Y}`, tag: "no discounting" },
            { label: `β×${X} against δ×${Y}`, tag: "β on one side only" }], seed + "d0"),
          why: `Both options are in the future, so both carry β: it <b>cancels</b>. The comparison is ${X} against δ × ${Y}.`,
          tips: { "β does not cancel": "β multiplies every future period. When both rewards are in the future, it appears on both sides and cancels." } },
        { title: "Today's plan", fact: `Today she plans ${today}: δ×${Y} = ${num(dY)} ${dY > X ? ">" : "<"} ${X}`,
          q: `δ × ${Y} = ${d} × ${Y} = ${num(dY)}. Which option does she choose today?`,
          hint: `Compare ${num(dY)} with ${X}.`,
          options: opts([
            { label: nm(today), tag: "ok" },
            { label: nm(today === "A" ? "B" : "A"), tag: "wrong comparison" },
            { label: "She is indifferent", tag: "indifferent" }], seed + "d1"),
          why: `${num(dY)} ${dY > X ? ">" : "<"} ${X}, so today she plans to take <b>${nm(today)}</b>.` },
        { title: `In week ${k}`, fact: `In week ${k}: ${X} now vs βδ×${Y} = ${num(bdY)}`,
          q: `Now it is week ${k}: A is available <b>now</b> and B in one week. B is worth βδ×${Y}. What is that?`,
          hint: `β × δ × ${Y} = ${b} × ${d} × ${Y}. A, being immediate, is not discounted at all.`,
          options: opts([
            { v: bdY, label: num(bdY), tag: "ok" },
            { v: dY, label: num(dY), tag: "forgot β" },
            { v: b * Y, label: num(b * Y), tag: "forgot δ" },
            { v: Y, label: num(Y), tag: "no discounting" }], seed + "d2", num),
          why: `βδ × ${Y} = ${b} × ${d} × ${Y} = <b>${num(bdY)}</b>. When one reward is immediate, only the later one carries β.`,
          tips: { "forgot β": "From week " + k + ", B is in the future and A is now: B is multiplied by β as well as δ." } },
        { title: `The choice in week ${k}`, fact: `In week ${k} she takes ${later}`,
          q: `In week ${k}, which does she take?`,
          hint: `Compare ${X} (now) with ${num(bdY)}.`,
          options: opts([
            { label: nm(later), tag: "ok" },
            { label: nm(later === "A" ? "B" : "A"), tag: "wrong comparison" },
            { label: "She is indifferent", tag: "indifferent" }], seed + "d3"),
          why: `${X} ${X > bdY ? ">" : "<"} ${num(bdY)}: she takes <b>${nm(later)}</b>.` },
        { title: "What happened?",
          q: "Compare her plan made today with what she does in week " + k + ".",
          hint: rev ? "Did she stick to the plan?" : "Did the choice change?",
          options: opts(rev ? [
            { label: "Preference reversal: she plans to wait, then takes the earlier reward (present bias)", tag: "ok" },
            { label: "No change: β–δ preferences are time-consistent", tag: "consistent" },
            { label: "She becomes more patient as the date approaches", tag: "more patient" },
            { label: "This happens because δ < 1", tag: "delta" }] : [
            { label: "No reversal: she makes the same choice both times", tag: "ok" },
            { label: "Preference reversal: present bias always flips the choice", tag: "always flips" },
            { label: "She becomes more patient as the date approaches", tag: "more patient" },
            { label: "Her choice depends only on δ", tag: "delta" }], seed + "d4"),
          why: rev ? `Today she plans ${today}, but in week ${k} she takes ${later}: a <b>preference reversal</b>. With β < 1 the immediate reward gets extra weight. With β = 1 (exponential discounting) she would stick to the plan.`
            : `She takes ${later} both times. Present bias (β = ${b}) is ${later === "B" ? "not strong enough to flip the choice: βδ×" + Y + " = " + num(bdY) + " still beats " + X : "irrelevant here: she prefers the earlier reward even when both are in the future"}.`,
          tips: { delta: "δ alone gives time-consistent (exponential) choices. Reversals come from β < 1." } }
      ];
    }
  });
})();
