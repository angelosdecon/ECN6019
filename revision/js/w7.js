// Week 7: general equilibrium – the Walrasian workout from the lecture, with new economies.
(function () {
  const L7 = window.REV_L7;
  function graph(e, level) {
    const { X, Y, ax, ay, P } = e, a = e.a.n / e.a.d, b = e.b.n / e.b.d;
    const W = 330, H = 292, L = 40, T = 26, BW = 236, BH = 210;
    const x = (u) => L + (u / X) * BW, y = (v) => T + BH - (v / Y) * BH;
    const n = (v) => REV_L7.num(v), BLUE = "#3333b3", ORANGE = "#d9711f", GREEN = "#2e9e5b", GREY = "#777";
    let s = `<svg viewBox="0 0 ${W} ${H}" class="egraph" role="img" aria-label="Edgeworth box">
      <defs><clipPath id="bxr"><rect x="${x(0)}" y="${y(Y)}" width="${BW}" height="${BH}"/></clipPath></defs>
      <rect x="${x(0)}" y="${y(Y)}" width="${BW}" height="${BH}" fill="none" stroke="#333" stroke-width="1.4"/>
      <text x="${x(0) - 4}" y="${y(0) + 14}" font-size="11" text-anchor="end">O<tspan font-size="8" dy="2">A</tspan></text>
      <text x="${x(X) + 4}" y="${y(Y) - 4}" font-size="11">O<tspan font-size="8" dy="2">B</tspan></text>
      <text x="${x(X / 2)}" y="${y(0) + 26}" font-size="11" text-anchor="middle">x (total ${X}) →</text>
      <text x="${x(0) - 22}" y="${y(Y / 2)}" font-size="11" text-anchor="middle" transform="rotate(-90 ${x(0) - 22} ${y(Y / 2)})">y (total ${Y})</text>`;
    // tick labels for A
    s += `<text x="${x(ax)}" y="${y(0) + 13}" font-size="10" text-anchor="middle" fill="${GREY}">${ax}</text>
      <text x="${x(0) - 4}" y="${y(ay) + 4}" font-size="10" text-anchor="end" fill="${GREY}">${ay}</text>
      <line x1="${x(ax)}" y1="${y(ay)}" x2="${x(ax)}" y2="${y(0)}" stroke="#bbb" stroke-dasharray="3 3"/>
      <line x1="${x(0)}" y1="${y(ay)}" x2="${x(ax)}" y2="${y(ay)}" stroke="#bbb" stroke-dasharray="3 3"/>`;
    if (level >= 5) {
      // budget line through E with slope −p*: y = ay + P (ax − x)
      const pts = [0, X].map((u) => `${x(u)},${y(ay + P * (ax - u))}`).join(" ");
      s += `<polyline points="${pts}" stroke="#333" stroke-width="2" fill="none" clip-path="url(#bxr)"/>`;
      // label the line at the point that keeps the text inside the box and furthest from E and W
      const TW = 128, avoid = [[x(ax), y(ay)], [x(e.xA), y(e.yA)]];
      let best = null;
      for (let k = 1; k < 40; k++) {
        const lx = (k / 40) * X, ly = ay + P * (ax - lx), px = x(lx), py = y(ly);
        if (ly < 0.1 * Y || ly > 0.9 * Y) continue;
        // right of the point, above the line; or left of the point, below the line
        for (const [tx, ty, anc] of [[px + 6, py - 8, "start"], [px - 6, py + 14, "end"]]) {
          const x0 = anc === "start" ? tx : tx - TW, x1 = x0 + TW;
          if (x0 < x(0) + 2 || x1 > x(X) - 2 || ty - 10 < y(Y) || ty > y(0) - 2) continue;
          const cx = (x0 + x1) / 2, cy = ty - 4;
          const d = Math.min(...avoid.map(([ux, uy]) => Math.max(Math.abs(ux - cx) - TW / 2, 0) + Math.abs(uy - cy) * 2));
          if (!best || d > best.d) best = { d, tx, ty, anc };
        }
      }
      if (best) s += `<text x="${best.tx}" y="${best.ty}" text-anchor="${best.anc}" font-size="10" fill="#333" paint-order="stroke" stroke="#fff" stroke-width="3">budget line, slope −${n(P)}</text>`;
    }
    if (level >= 7) {
      // indifference curves through W, tangent to the budget line
      const UA = REV_L7.util(a, e.xA, e.yA), UB = REV_L7.util(b, e.xB, e.yB), ptsA = [], ptsB = [];
      for (let k = 1; k < 120; k++) {
        const u = (k / 120) * X;
        const vA = Math.pow(UA / Math.pow(u, a), 1 / (1 - a));
        if (vA <= Y * 1.5) ptsA.push(`${x(u)},${y(vA)}`);
        const vB = Y - Math.pow(UB / Math.pow(X - u, b), 1 / (1 - b));
        if (vB >= -Y * 0.5) ptsB.push(`${x(u)},${y(vB)}`);
      }
      s += `<polyline points="${ptsA.join(" ")}" stroke="${BLUE}" stroke-width="2" fill="none" clip-path="url(#bxr)"/>
        <polyline points="${ptsB.join(" ")}" stroke="${ORANGE}" stroke-width="2" fill="none" clip-path="url(#bxr)"/>`;
    }
    if (level >= 6) {
      s += `<line x1="${x(e.xA)}" y1="${y(e.yA)}" x2="${x(e.xA)}" y2="${y(0)}" stroke="${BLUE}" stroke-dasharray="3 3"/>
        <line x1="${x(0)}" y1="${y(e.yA)}" x2="${x(e.xA)}" y2="${y(e.yA)}" stroke="${BLUE}" stroke-dasharray="3 3"/>
        <text x="${x(e.xA)}" y="${y(0) + 13}" font-size="10" text-anchor="middle" fill="${BLUE}" font-weight="700">${n(e.xA)}</text>
        <text x="${x(0) - 4}" y="${y(e.yA) + 4}" font-size="10" text-anchor="end" fill="${BLUE}" font-weight="700">${n(e.yA)}</text>
        <circle cx="${x(e.xA)}" cy="${y(e.yA)}" r="5" fill="${GREEN}"/>
        <text x="${x(e.xA) + 8}" y="${y(e.yA) - 6}" font-size="12" font-weight="700" fill="${GREEN}">W</text>`;
    }
    if (level >= 7) {
      s += `<text x="${x(e.xA)}" y="${y(Y) - 4}" font-size="10" text-anchor="middle" fill="${ORANGE}" font-weight="700">${n(e.xB)}</text>
        <text x="${x(X) + 4}" y="${y(e.yA) + 4}" font-size="10" fill="${ORANGE}" font-weight="700">${n(e.yB)}</text>
        <line x1="${x(e.xA)}" y1="${y(e.yA)}" x2="${x(e.xA)}" y2="${y(Y)}" stroke="${ORANGE}" stroke-dasharray="3 3"/>
        <line x1="${x(e.xA)}" y1="${y(e.yA)}" x2="${x(X)}" y2="${y(e.yA)}" stroke="${ORANGE}" stroke-dasharray="3 3"/>`;
    }
    s += `<circle cx="${x(ax)}" cy="${y(ay)}" r="4.5" fill="#333"/><text x="${x(ax) + 7}" y="${y(ay) + 14}" font-size="12" font-weight="700">E</text>`;
    // legend
    s += `<text x="${L}" y="${H - 4}" font-size="10" fill="#555">E: endowments${level >= 6 ? " · W: equilibrium" : ""}</text>`;
    if (level >= 7) s += `<text x="${W - 4}" y="${12}" font-size="10" text-anchor="end"><tspan fill="${BLUE}">— A</tspan> <tspan fill="${ORANGE}">— B</tspan></text>`;
    return s + `</svg>`;
  }
  REV.add({
    id: "walras", week: "Week 7", weekTitle: "General equilibrium", title: "Walrasian equilibrium in an exchange economy",
    blurb: "Incomes, demands, excess demand, the equilibrium price and allocation, efficiency",
    // round 1 draws from the 16 practice economies (round 0 is the lecture's own example)
    steps(seed) { return L7.wSteps(seed, 1).concat(L7.bSteps(seed, 1)); },
    graph(seed, level) { return graph(L7.econ(seed, 1), level); }
  });
})();
