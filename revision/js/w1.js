// Weeks 1–2: consumer choice.
(function () {
  const { opts, num, frac, pick, axes, curve, C } = REV;
  const WK = "Weeks 1–2", WT = "Consumer choice";

  // ---------------- 1. Cobb–Douglas demand ----------------
  // U = x^a y^(1−a); a = n/d. Every set gives whole-number demands. (Exam Jan 2027: a = ⅓, (4, 2, 60): not used.)
  const DEM = [
    { n: 1, d: 2, m: 60, px: 3, py: 2 }, { n: 1, d: 3, m: 90, px: 5, py: 3 }, { n: 2, d: 3, m: 120, px: 4, py: 5 },
    { n: 1, d: 4, m: 80, px: 2, py: 6 }, { n: 3, d: 4, m: 96, px: 6, py: 4 }, { n: 1, d: 2, m: 100, px: 5, py: 10 },
    { n: 1, d: 3, m: 72, px: 4, py: 2 }, { n: 2, d: 3, m: 90, px: 3, py: 5 }, { n: 1, d: 4, m: 120, px: 5, py: 3 },
    { n: 3, d: 4, m: 64, px: 4, py: 2 }
  ];
  const dset = (seed) => { const s = pick(DEM, seed + "dem"); const a = s.n / s.d; return Object.assign({ a, x: (a * s.m) / s.px, y: ((1 - a) * s.m) / s.py, A: frac(s.n, s.d), B: frac(s.d - s.n, s.d), r: s.n / (s.d - s.n) }, s); };
  // MRS = r·y/x written nicely
  const mrsLab = (r, inv) => { const t = inv ? ["x", "y"] : ["y", "x"]; if (Math.abs(r - 1) < 1e-9) return `${t[0]}/${t[1]}`; return r > 1 ? `${num(r)}${t[0]}/${t[1]}` : `${t[0]}/(${num(1 / r)}${t[1]})`; };

  REV.add({
    id: "demand", week: WK, weekTitle: WT, title: "Cobb–Douglas demand",
    blurb: "Maximise utility on a budget: MRS, tangency, the optimal bundle",
    steps(seed) {
      const s = dset(seed), { a, x, y, A, B, r, m, px, py } = s, k = 1 / r; // p_y y = k p_x x
      const U = `U = x<sup>${A}</sup>y<sup>${B}</sup>`;
      return [
        { title: "The MRS", intro: `A consumer has utility <b>${U}</b>, income <b>m = ${m}</b>, and faces prices <b>p<sub>x</sub> = ${px}</b>, <b>p<sub>y</sub> = ${py}</b>.`,
          fact: `MRS = MU<sub>x</sub>/MU<sub>y</sub> = ${mrsLab(r)}`,
          q: `What is the marginal rate of substitution, MRS = MU<sub>x</sub>/MU<sub>y</sub>?`,
          hint: `MU<sub>x</sub> = ${A}·x<sup>${A}−1</sup>y<sup>${B}</sup> and MU<sub>y</sub> = ${B}·x<sup>${A}</sup>y<sup>${B}−1</sup>. Divide: the powers cancel to y/x, times ${A} ÷ ${B}.`,
          options: opts([
            { label: "MRS = " + mrsLab(r), tag: "ok" },
            { label: "MRS = " + mrsLab(r, true), tag: "inverted" },
            { label: "MRS = " + mrsLab(1 / r), tag: "exponents swapped" },
            { label: "MRS = " + mrsLab(r === 1 ? 2 : 1), tag: "ignored exponents" }], seed + "a0"),
          why: `MU<sub>x</sub>/MU<sub>y</sub> = (${A} ÷ ${B}) × y/x = <b>${mrsLab(r)}</b>.`,
          tips: { inverted: "The MRS is MU<sub>x</sub>/MU<sub>y</sub>: x's marginal utility on top, and it comes with y/x.", "exponents swapped": `The exponent on x (${A}) goes on top: (${A} ÷ ${B})·y/x.` } },
        { title: "The tangency condition",
          fact: `Tangency: ${py}y = ${num(k * px)}x`,
          q: `At the optimum the indifference curve is tangent to the budget line: MRS = p<sub>x</sub>/p<sub>y</sub>, i.e. ${mrsLab(r)} = ${px}/${py}. Which relation follows?`,
          hint: `Cross-multiply: ${num(r)} × p<sub>y</sub>·y = p<sub>x</sub>·x, then multiply both sides by ${num(k)}.`,
          options: opts([
            { label: `${py}y = ${num(k * px)}x`, tag: "ok" },
            { label: `${px}y = ${num(k * py)}x`, tag: "prices swapped" },
            { label: `${py}y = ${num(r * px)}x`, tag: "ratio inverted" },
            { label: `y = x`, tag: "equal quantities" },
            { label: `${py}y = ${px}x`, tag: "ignored exponents" }], seed + "a1"),
          why: `${mrsLab(r)} = ${px}/${py} gives <b>${py}y = ${num(k * px)}x</b>: the consumer spends ${num(k)} times as much on y as on x.`,
          tips: { "prices swapped": "Multiply y by its own price p<sub>y</sub>, and x by p<sub>x</sub>.", "equal quantities": "Equal spending shares do not mean equal quantities: the prices differ." } },
        { title: "Demand for x", fact: `x* = ${num(x)}`,
          q: `Substitute into the budget ${px}x + ${py}y = ${m}. What is x*?`,
          hint: `Replace ${py}y by ${num(k * px)}x: ${px}x + ${num(k * px)}x = ${m}. (Shortcut: with Cobb–Douglas the consumer spends the share ${A} of income on x, so x* = ${A}·m/p<sub>x</sub>.)`,
          options: opts([
            { v: x, label: "x* = " + num(x), tag: "ok" },
            { v: ((1 - a) * m) / px, label: "x* = " + num(((1 - a) * m) / px), tag: "used y's share" },
            { v: m / px, label: "x* = " + num(m / px), tag: "spent all income on x" },
            { v: (a * m) / py, label: "x* = " + num((a * m) / py), tag: "used p_y" }], seed + "a2", (v) => "x* = " + num(v)),
          why: `${num(px + k * px)}x = ${m}, so <b>x* = ${num(x)}</b>. Check: x* = ${A} × ${m} / ${px} = ${num(x)}.`,
          tips: { "used y's share": `The exponent on x is ${A}: that is the share of income spent on x.`, "spent all income on x": "Part of the income goes on y.", "used p_y": "x is bought at p<sub>x</sub>." } },
        { title: "Demand for y", fact: `y* = ${num(y)}`,
          q: `And how much y does she buy?`,
          hint: `Use the tangency relation ${py}y = ${num(k * px)}x with x* = ${num(x)}, or the share ${B}: y* = ${B}·m/p<sub>y</sub>.`,
          options: opts([
            { v: y, label: "y* = " + num(y), tag: "ok" },
            { v: (a * m) / py, label: "y* = " + num((a * m) / py), tag: "used x's share" },
            { v: m / py, label: "y* = " + num(m / py), tag: "spent all income on y" },
            { v: ((1 - a) * m) / px, label: "y* = " + num(((1 - a) * m) / px), tag: "used p_x" }], seed + "a3", (v) => "y* = " + num(v)),
          why: `y* = ${B} × ${m} / ${py} = <b>${num(y)}</b>. Check the budget: ${px}×${num(x)} + ${py}×${num(y)} = ${num(px * x + py * y)} = m.` },
        { title: "Spending shares",
          q: `What share of her income does she spend on y? (And what happens to that share if p<sub>y</sub> rises?)`,
          hint: "Spending on y is p<sub>y</sub>·y*. Divide by m.",
          options: opts([
            { label: `${B} of income, whatever the prices`, tag: "ok" },
            { label: `${A} of income, whatever the prices`, tag: "x's share" },
            a === 0.5 ? null : { label: `½ of income: she splits it equally`, tag: "half" },
            { label: `${B} now, but more if p<sub>y</sub> rises`, tag: "share changes" }], seed + "a4"),
          why: `p<sub>y</sub>y* = ${py} × ${num(y)} = ${num(py * y)}, which is ${B} of ${m}. With Cobb–Douglas utility the spending shares are the exponents: <b>${B}</b> on y and ${A} on x, whatever the prices.`,
          tips: { "share changes": "With Cobb–Douglas, a higher p<sub>y</sub> lowers y* in proportion, so the spending share stays the same." } }
      ];
    },
    graph(seed, level) {
      const s = dset(seed), { a, x, y, m, px, py } = s, X = (m / px) * 1.08, Y = (m / py) * 1.08;
      const A = axes({ id: "dem", xmax: X, ymax: Y, xt: [m / px], yt: [m / py], xl: "x", yl: "y" });
      let g = A.s + `<line x1="${A.x(0)}" y1="${A.y(m / py)}" x2="${A.x(m / px)}" y2="${A.y(0)}" stroke="#333" stroke-width="2"/>
        <text x="${A.x(m / px * 0.55) + 6}" y="${A.y(m / py * 0.45) + 14}" font-size="11">budget line</text>`;
      if (level >= 3) g += `<line x1="${A.x(x)}" y1="${A.y(0)}" x2="${A.x(x)}" y2="${A.y(y)}" stroke="#999" stroke-dasharray="3 3"/><text x="${A.x(x)}" y="${A.y(0) + 15}" font-size="10" text-anchor="middle" fill="${C.GREEN}" font-weight="700">${num(x)}</text>`;
      if (level >= 4) {
        const U = Math.pow(x, a) * Math.pow(y, 1 - a);
        g += REV.curve(A, (u) => Math.pow(U / Math.pow(u, a), 1 / (1 - a)), x * 0.25, X, `stroke="${C.BLUE}" stroke-width="2"`) +
          `<line x1="${A.x(0)}" y1="${A.y(y)}" x2="${A.x(x)}" y2="${A.y(y)}" stroke="#999" stroke-dasharray="3 3"/><text x="${A.x(0) - 6}" y="${A.y(y) + 4}" font-size="10" text-anchor="end" fill="${C.GREEN}" font-weight="700">${num(y)}</text>
          <circle cx="${A.x(x)}" cy="${A.y(y)}" r="5" fill="${C.GREEN}"/><text x="${A.x(x) + 8}" y="${A.y(y) - 8}" font-size="12" font-weight="700" fill="${C.GREEN}">optimum</text>`;
      }
      return g + "</svg>";
    }
  });

  // ---------------- 2. A price fall: substitution and income effects ----------------
  // U = x^½ y^½: x = m/(2p_x), y = m/(2p_y), U = √(xy); Hicksian h_x = Ū √(p_y/p_x').
  // (Resit 2027 uses (4 → 1, p_y = 1, m = 80): not used.)
  const SL = [
    { p0: 4, p1: 1, py: 4, m: 64 }, { p0: 16, p1: 4, py: 1, m: 128 }, { p0: 9, p1: 1, py: 1, m: 90 },
    { p0: 8, p1: 2, py: 2, m: 64 }, { p0: 12, p1: 3, py: 3, m: 72 }, { p0: 16, p1: 1, py: 4, m: 128 },
    { p0: 25, p1: 1, py: 1, m: 100 }, { p0: 18, p1: 2, py: 2, m: 72 }
  ];
  const sset = (seed) => { const s = pick(SL, seed + "sl"); const x0 = s.m / (2 * s.p0), y0 = s.m / (2 * s.py), U = Math.sqrt(x0 * y0), x1 = s.m / (2 * s.p1), h = U * Math.sqrt(s.py / s.p1); return Object.assign({ x0, y0, U, x1, h, hy: U * Math.sqrt(s.p1 / s.py), SE: h - x0, IE: x1 - h }, s); };

  REV.add({
    id: "slutsky", week: WK, weekTitle: WT, title: "A price fall: substitution and income effects",
    blurb: "Old and new demand, the compensated (Hicksian) bundle, and the decomposition",
    steps(seed) {
      const s = sset(seed), { p0, p1, py, m, x0, y0, U, x1, h, SE, IE } = s;
      return [
        { title: "Demand before the price change", intro: `Utility <b>U = x<sup>½</sup>y<sup>½</sup></b>, income <b>m = ${m}</b>, p<sub>y</sub> = ${py}. The price of x falls from <b>p<sub>x</sub> = ${p0}</b> to <b>p<sub>x</sub>′ = ${p1}</b>. (With these preferences the consumer spends half her income on each good.)`,
          fact: `Before: x₀ = ${num(x0)}, y₀ = ${num(y0)}`,
          q: `How much x does she buy at the original price p<sub>x</sub> = ${p0}?`,
          hint: `Half of income goes on x: x = (m/2)/p<sub>x</sub>.`,
          options: opts([
            { v: x0, label: "x₀ = " + num(x0), tag: "ok" },
            { v: m / p0, label: "x₀ = " + num(m / p0), tag: "spent all income on x" },
            { v: m / (2 * py), label: "x₀ = " + num(m / (2 * py)), tag: "used p_y" },
            { v: m / (2 * p1), label: "x₀ = " + num(m / (2 * p1)), tag: "used the new price" }], seed + "b0", (v) => "x₀ = " + num(v)),
          why: `x₀ = ${m}/(2 × ${p0}) = <b>${num(x0)}</b> (and y₀ = ${m}/(2 × ${py}) = ${num(y0)}).` },
        { title: "Her utility before", fact: `U₀ = ${num(U)}`,
          q: `What utility level U₀ = √(x₀y₀) does she reach?`,
          hint: `√(${num(x0)} × ${num(y0)}) = √${num(x0 * y0)}.`,
          options: opts([
            { v: U, label: "U₀ = " + num(U), tag: "ok" },
            { v: x0 * y0, label: "U₀ = " + num(x0 * y0), tag: "forgot the square root" },
            { v: (x0 + y0) / 2, label: "U₀ = " + num((x0 + y0) / 2), tag: "averaged" },
            { v: x0 + y0, label: "U₀ = " + num(x0 + y0), tag: "added" }], seed + "b1", (v) => "U₀ = " + num(v)),
          why: `U₀ = √(${num(x0)} × ${num(y0)}) = <b>${num(U)}</b>. This indifference curve is the one we stay on for the substitution effect.` },
        { title: "Demand after the price fall", fact: `After: x₁ = ${num(x1)} (total effect +${num(x1 - x0)})`,
          q: `How much x does she buy at the new price p<sub>x</sub>′ = ${p1}?`,
          hint: `Same rule, new price: x = (m/2)/p<sub>x</sub>′.`,
          options: opts([
            { v: x1, label: "x₁ = " + num(x1), tag: "ok" },
            { v: x0, label: "x₁ = " + num(x0), tag: "used the old price" },
            { v: m / p1, label: "x₁ = " + num(m / p1), tag: "spent all income on x" },
            { v: h, label: "x₁ = " + num(h), tag: "gave the compensated demand" }], seed + "b2", (v) => "x₁ = " + num(v)),
          why: `x₁ = ${m}/(2 × ${p1}) = <b>${num(x1)}</b>. The total effect of the price fall is ${num(x1)} − ${num(x0)} = +${num(x1 - x0)}.` },
        { title: "The compensated (Hicksian) bundle", fact: `Compensated demand: h<sub>x</sub> = ${num(h)}`,
          q: `Now keep her on the <b>old</b> indifference curve U₀ = ${num(U)}, at the <b>new</b> prices. Tangency gives y = (p<sub>x</sub>′/p<sub>y</sub>)x = ${num(p1 / py)}x, and on the curve x·y = U₀² = ${num(U * U)}. How much x is in this compensated bundle?`,
          hint: `Substitute y = ${num(p1 / py)}x into x·y = ${num(U * U)}: ${num(p1 / py)}x² = ${num(U * U)}.`,
          options: opts([
            { v: h, label: "h<sub>x</sub> = " + num(h), tag: "ok" },
            { v: x1, label: "h<sub>x</sub> = " + num(x1), tag: "gave the new demand" },
            { v: x0, label: "h<sub>x</sub> = " + num(x0), tag: "gave the old demand" },
            { v: U, label: "h<sub>x</sub> = " + num(U), tag: "gave the utility level" }], seed + "b3", (v) => "h<sub>x</sub> = " + num(v)),
          why: `x² = ${num(U * U)} ÷ ${num(p1 / py)} = ${num(h * h)}, so <b>h<sub>x</sub> = ${num(h)}</b>: the cheapest way to stay as well off as before at the new prices.`,
          tips: { "gave the new demand": "x₁ is on a higher indifference curve. The compensated bundle stays on U₀." } },
        { title: "The substitution effect", fact: `Substitution effect = +${num(SE)}`,
          q: `The substitution effect is the move along U₀, from x₀ = ${num(x0)} to h<sub>x</sub> = ${num(h)}. How big is it?`,
          hint: "Substitution effect = h<sub>x</sub> − x₀.",
          options: opts([
            { v: SE, label: "+" + num(SE), tag: "ok" },
            { v: x1 - x0, label: "+" + num(x1 - x0), tag: "total effect" },
            { v: IE, label: "+" + num(IE), tag: "income effect" },
            { v: x1 - h + SE / 2, label: "+" + num(x1 - h + SE / 2), tag: "other" }], seed + "b4", (v) => "+" + num(v)),
          why: `h<sub>x</sub> − x₀ = ${num(h)} − ${num(x0)} = <b>+${num(SE)}</b>: x is now relatively cheaper, so she substitutes towards it, staying equally well off.`,
          tips: { "total effect": "That is the whole change x₁ − x₀. The substitution effect stops at the compensated bundle." } },
        { title: "The income effect", fact: `Income effect = +${num(IE)}`,
          q: `The income effect is the rest, from h<sub>x</sub> = ${num(h)} to x₁ = ${num(x1)}. How big is it?`,
          hint: "Income effect = x₁ − h<sub>x</sub>. Check: substitution + income = total.",
          options: opts([
            { v: IE, label: "+" + num(IE), tag: "ok" },
            { v: SE, label: "+" + num(SE), tag: "substitution effect" },
            { v: x1 - x0, label: "+" + num(x1 - x0), tag: "total effect" },
            { v: x1 - U, label: "+" + num(x1 - U), tag: "other" }], seed + "b5", (v) => "+" + num(v)),
          why: `x₁ − h<sub>x</sub> = ${num(x1)} − ${num(h)} = <b>+${num(IE)}</b>. Check: ${num(SE)} + ${num(IE)} = ${num(x1 - x0)}, the total effect.` },
        { title: "What does it show?",
          q: `Both effects are positive here. What does that tell us about x?`,
          hint: "The income effect is positive when higher real income raises demand.",
          options: opts([
            { label: "x is a normal good: the two effects reinforce each other", tag: "ok" },
            { label: "x is an inferior good: the effects work against each other", tag: "inferior" },
            { label: "x is a Giffen good: demand rises when the price rises", tag: "Giffen" },
            { label: "The substitution effect can be negative when a price falls", tag: "SE sign" }], seed + "b6"),
          why: "A price fall raises real income; with a <b>normal</b> good that raises demand further, so both effects push x up. With an inferior good the income effect would be negative, and with a Giffen good it would outweigh the substitution effect.",
          tips: { "SE sign": "The substitution effect always goes towards the good that became cheaper." } }
      ];
    },
    graph(seed, level) {
      const s = sset(seed), { p0, p1, py, m, x0, y0, U, x1, h, hy } = s;
      const X = (m / p1) * 1.05, Y = (m / py) * 1.1;
      const A = axes({ id: "sl", xmax: X, ymax: Y, xt: [m / p0, m / p1], yt: [m / py], xl: "x", yl: "y" });
      let g = A.s + `<line x1="${A.x(0)}" y1="${A.y(m / py)}" x2="${A.x(m / p0)}" y2="${A.y(0)}" stroke="#888" stroke-width="2"/>`;
      const ic = (u, col) => REV.curve(A, (t) => (u * u) / t, (u * u) / (Y * 1.2), X, `stroke="${col}" stroke-width="2"`);
      if (level >= 2) g += ic(U, C.BLUE) + `<text x="${A.x(X) - 4}" y="${A.y((U * U) / X) - 6}" font-size="11" fill="${C.BLUE}" text-anchor="end">U₀</text>`;
      g += `<circle cx="${A.x(x0)}" cy="${A.y(y0)}" r="4.5" fill="#333"/><text x="${A.x(x0) + 7}" y="${A.y(y0) - 6}" font-size="11" font-weight="700">E₀</text>`;
      if (level >= 3) g += `<line x1="${A.x(0)}" y1="${A.y(m / py)}" x2="${A.x(m / p1)}" y2="${A.y(0)}" stroke="#333" stroke-width="2"/>` + ic(Math.sqrt(x1 * (m / (2 * py))), C.ORANGE) +
        `<circle cx="${A.x(x1)}" cy="${A.y(m / (2 * py))}" r="4.5" fill="${C.ORANGE}"/><text x="${A.x(x1) + 7}" y="${A.y(m / (2 * py)) - 6}" font-size="11" font-weight="700" fill="${C.ORANGE}">E₁</text>`;
      if (level >= 4) { const mc = p1 * h + py * hy; g += `<line x1="${A.x(0)}" y1="${A.y(mc / py)}" x2="${A.x(mc / p1)}" y2="${A.y(0)}" stroke="${C.GREEN}" stroke-width="1.6" stroke-dasharray="6 4"/><circle cx="${A.x(h)}" cy="${A.y(hy)}" r="4.5" fill="${C.GREEN}"/><text x="${A.x(h) + 7}" y="${A.y(hy) + 14}" font-size="11" font-weight="700" fill="${C.GREEN}">H</text>`; }
      if (level >= 5) g += `<text x="${A.L + 4}" y="${A.T + 10}" font-size="10" fill="#555">E₀→H: substitution · H→E₁: income</text>`;
      return g + "</svg>";
    }
  });
})();
