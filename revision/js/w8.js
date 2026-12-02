// Week 8: oligopoly and game theory.
(function () {
  const L8 = window.REV_L8, { opts, num, money, hash, pick } = REV;
  const WK = "Week 8", WT = "Game theory and oligopoly";

  // ---------------- 1. Nash equilibrium in a 2 × 2 game ----------------
  // Games come from the class "Spot the equilibrium" generator: payoffs 0–9, no ties in best responses.
  const R = ["Up", "Down"], Cn = ["Left", "Right"];
  function game(seed) { const gs = L8.games(seed); return gs[hash(seed + "t") % 4]; } // a dilemma, one NE, two NE or none
  const br1 = (m, c) => (m[0][c][0] > m[1][c][0] ? 0 : 1); // row player's best response to column c
  const br2 = (m, r) => (m[r][0][1] > m[r][1][1] ? 0 : 1); // column player's best response to row r
  const cellName = (k) => { const [r, c] = k.split(",").map(Number); return `(${R[r]}, ${Cn[c]})`; };
  function table(g, level) {
    const m = g.m, neSet = new Set(g.ne);
    let h = `<table class="pay"><tr><th></th><th class="p2">Left</th><th class="p2">Right</th></tr>`;
    for (let r = 0; r < 2; r++) {
      h += `<tr><th class="p1">${R[r]}</th>`;
      for (let c = 0; c < 2; c++) {
        const u1 = (c === 0 && level >= 1) || (c === 1 && level >= 2) ? br1(m, c) === r : false;
        const u2 = (r === 0 && level >= 3) || (r === 1 && level >= 4) ? br2(m, r) === c : false;
        const a = u1 ? `<u class="br">${m[r][c][0]}</u>` : m[r][c][0], b = u2 ? `<u class="br">${m[r][c][1]}</u>` : m[r][c][1];
        h += `<td class="${level >= 5 && neSet.has(r + "," + c) ? "ne" : ""}"><span class="p1">${a}</span>, <span class="p2">${b}</span></td>`;
      }
      h += `</tr>`;
    }
    return h + `</table><p class="small center muted">(<span class="p1">row player</span>, <span class="p2">column player</span>)${level >= 1 ? " · best responses underlined" : ""}</p>`;
  }

  REV.add({
    id: "nash", week: WK, weekTitle: WT, title: "Nash equilibrium in a payoff matrix",
    blurb: "Best responses one player at a time, the equilibria, dominant strategies",
    steps(seed) {
      const g = game(seed), m = g.m;
      const d1 = br1(m, 0) === br1(m, 1) ? br1(m, 0) : -1, d2 = br2(m, 0) === br2(m, 1) ? br2(m, 0) : -1;
      const neLab = g.ne.length ? g.ne.map(cellName).join(" and ") : "None: there is no pure-strategy equilibrium";
      const all = ["0,0", "0,1", "1,0", "1,1"];
      const cand = [{ label: neLab, tag: "ok" }, { label: "None: there is no pure-strategy equilibrium", tag: "said none" }].concat(all.map((k) => ({ label: cellName(k), tag: "wrong cell" }))).concat([{ label: cellName("0,0") + " and " + cellName("1,1"), tag: "wrong cells" }, { label: cellName("0,1") + " and " + cellName("1,0"), tag: "wrong cells" }]);
      const brStep = (who, k) => {
        if (who === 1) { const b = br1(m, k); return { title: `Row player's best response to ${Cn[k]}`, q: `If the column player plays <b>${Cn[k]}</b>, what is the row player's best response?`,
          hint: `Compare the row player's (first) payoffs in the ${Cn[k]} column: Up gives ${m[0][k][0]}, Down gives ${m[1][k][0]}.`,
          fact: `Row's best response to ${Cn[k]}: ${R[b]}`,
          options: opts([{ label: R[b], tag: "ok" }, { label: R[1 - b], tag: "looked at the wrong payoff" }], seed + "n" + k),
          why: `${R[b]} gives ${m[b][k][0]} > ${m[1 - b][k][0]}: <b>${R[b]}</b>. Underline ${m[b][k][0]}.`,
          tips: { "looked at the wrong payoff": "Use the row player's payoffs: the <b>first</b> number in each cell, down the column." } }; }
        const b = br2(m, k); return { title: `Column player's best response to ${R[k]}`, q: `If the row player plays <b>${R[k]}</b>, what is the column player's best response?`,
          hint: `Compare the column player's (second) payoffs in the ${R[k]} row: Left gives ${m[k][0][1]}, Right gives ${m[k][1][1]}.`,
          fact: `Column's best response to ${R[k]}: ${Cn[b]}`,
          options: opts([{ label: Cn[b], tag: "ok" }, { label: Cn[1 - b], tag: "looked at the wrong payoff" }], seed + "m" + k),
          why: `${Cn[b]} gives ${m[k][b][1]} > ${m[k][1 - b][1]}: <b>${Cn[b]}</b>. Underline ${m[k][b][1]}.`,
          tips: { "looked at the wrong payoff": "Use the column player's payoffs: the <b>second</b> number in each cell, along the row." } };
      };
      const domLab = d1 >= 0 && d2 >= 0 ? `Both: ${R[d1]} for the row player and ${Cn[d2]} for the column player` : d1 >= 0 ? `Only the row player: ${R[d1]}` : d2 >= 0 ? `Only the column player: ${Cn[d2]}` : "Neither: each best response depends on what the other does";
      const s0 = brStep(1, 0);
      s0.intro = "Two players choose at the same time. The row player chooses Up or Down; the column player chooses Left or Right. Each cell shows (row player's payoff, column player's payoff).";
      return [s0, brStep(1, 1), brStep(2, 0), brStep(2, 1),
        { title: "The Nash equilibria", fact: `Nash equilibria: ${neLab}`,
          q: "Which cells are pure-strategy Nash equilibria?",
          hint: "Look for cells where <b>both</b> payoffs are underlined: each player is best-responding to the other.",
          options: opts(cand, seed + "ne"),
          why: g.ne.length ? `Both payoffs are best responses in <b>${neLab}</b>: no player can gain by changing on her own.` : "No cell has both payoffs underlined: in every cell someone would rather switch. <b>No pure-strategy equilibrium</b> (there is one in mixed strategies: Week 9).",
          tips: { "said none": "Check again: in " + (g.ne.length ? cellName(g.ne[0]) : "") + " both payoffs are underlined.", "wrong cell": "In that cell at least one player is not best-responding: she would switch." } },
        { title: "Dominant strategies",
          q: "Does either player have a (strictly) dominant strategy?",
          hint: "A dominant strategy is the best response to <b>everything</b> the other player can do: the same choice in both of a player's best responses.",
          options: opts([{ label: domLab, tag: "ok" }].concat([`Both: ${R[0]} for the row player and ${Cn[0]} for the column player`, `Only the row player: ${R[0]}`, `Only the column player: ${Cn[1]}`, `Only the row player: ${R[1]}`, "Neither: each best response depends on what the other does"].map((l) => ({ label: l, tag: "dominance" }))), seed + "dom"),
          why: `Row's best responses: ${R[br1(m, 0)]} (to Left), ${R[br1(m, 1)]} (to Right). Column's: ${Cn[br2(m, 0)]} (to Up), ${Cn[br2(m, 1)]} (to Down). <b>${domLab}</b>.` }];
    },
    graph(seed, level) { return table(game(seed), level); }
  });

  // ---------------- 2. Cournot duopoly, a cartel and Bertrand ----------------
  function graph(m, level) {
    const { k, h, q } = m, W = 330, H = 286, L = 44, T = 18, PW = 250, PH = 222;
    const X = (u) => L + (u / k) * PW, Y = (v) => T + PH - (v / k) * PH;
    const BLUE = "#3333b3", ORANGE = "#c4621a", GREEN = "#2e9e5b", GREY = "#777", n = L8.num;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="egraph" role="img" aria-label="Best-response diagram">
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(k) + 10}" y2="${Y(0)}" stroke="#333" stroke-width="1.4"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(k) - 8}" stroke="#333" stroke-width="1.4"/>
      <text x="${X(k) + 12}" y="${Y(0) + 4}" font-size="12">q<tspan font-size="9" dy="2">1</tspan></text>
      <text x="${X(0) - 4}" y="${Y(k) - 10}" font-size="12" text-anchor="end">q<tspan font-size="9" dy="2">2</tspan></text>
      <text x="${X(0) - 4}" y="${Y(0) + 14}" font-size="10" text-anchor="end" fill="${GREY}">0</text>`;
    for (const t of [h, k]) s += `<line x1="${X(t)}" y1="${Y(0)}" x2="${X(t)}" y2="${Y(0) + 4}" stroke="#333"/><text x="${X(t)}" y="${Y(0) + 15}" font-size="10" text-anchor="middle" fill="${GREY}">${n(t)}</text>
      <line x1="${X(0)}" y1="${Y(t)}" x2="${X(0) - 4}" y2="${Y(t)}" stroke="#333"/><text x="${X(0) - 6}" y="${Y(t) + 4}" font-size="10" text-anchor="end" fill="${GREY}">${n(t)}</text>`;
    if (level < 3) s += `<text x="${X(k / 2)}" y="${Y(k / 2)}" font-size="11" text-anchor="middle" fill="${GREY}">the best responses appear here</text>`;
    if (level >= 3) s += `<line x1="${X(h)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(k)}" stroke="${BLUE}" stroke-width="2.4"/>
      <text x="${X(0) + 8}" y="${Y(k) + 12}" font-size="12" font-weight="700" fill="${BLUE}">BR<tspan font-size="9" dy="2">1</tspan></text>`;
    if (level >= 4) s += `<line x1="${X(0)}" y1="${Y(h)}" x2="${X(k)}" y2="${Y(0)}" stroke="${ORANGE}" stroke-width="2.4"/>
      <text x="${X(k) - 4}" y="${Y(0) - 10}" font-size="12" font-weight="700" fill="${ORANGE}" text-anchor="end">BR<tspan font-size="9" dy="2">2</tspan></text>
      <line x1="${X(q)}" y1="${Y(q)}" x2="${X(q)}" y2="${Y(0)}" stroke="#999" stroke-dasharray="3 3"/>
      <line x1="${X(q)}" y1="${Y(q)}" x2="${X(0)}" y2="${Y(q)}" stroke="#999" stroke-dasharray="3 3"/>
      <text x="${X(q)}" y="${Y(0) + 15}" font-size="10" text-anchor="middle" fill="${GREEN}" font-weight="700">${n(q)}</text>
      <text x="${X(0) - 6}" y="${Y(q) + 4}" font-size="10" text-anchor="end" fill="${GREEN}" font-weight="700">${n(q)}</text>
      <circle cx="${X(q)}" cy="${Y(q)}" r="5.5" fill="${GREEN}"/>
      <text x="${X(q) + 9}" y="${Y(q) - 7}" font-size="12" font-weight="700" fill="${GREEN}">Nash equilibrium</text>`;
    return s + `</svg>`;
  }
  REV.add({
    id: "cournot", week: WK, weekTitle: WT, title: "Cournot duopoly, cartels and Bertrand",
    blurb: "Best responses and the Cournot equilibrium, why a cartel breaks down, Bertrand prices",
    steps(seed) {
      const mk = L8.market(seed, 1), { a, c, k, q, p, pi, pm } = mk;
      const quota = k / 4, piC = (pm - c) * quota, dev = (3 * k) / 8, pDev = a - quota - dev, piDev = (pDev - c) * dev, piOther = (pDev - c) * quota;
      const cartel = [
        { title: "A cartel", fact: `Cartel: ${num(quota)} each at P = ${num(pm)}, profit ${num(piC)} each`,
          q: `Instead, the two firms agree to produce the monopoly output, ${num(k / 2)}, and share it equally. What is each firm's profit?`,
          hint: `Each produces ${num(quota)}; the price is ${a} − ${num(k / 2)} = ${num(pm)}. Profit = (P − ${c}) × ${num(quota)}.`,
          options: opts([
            { v: piC, label: num(piC), tag: "ok" },
            { v: 2 * piC, label: num(2 * piC), tag: "gave the joint profit" },
            { v: pi, label: num(pi), tag: "gave the Cournot profit" },
            { v: pm * quota, label: num(pm * quota), tag: "forgot the cost" }], seed + "k0", num),
          why: `(${num(pm)} − ${c}) × ${num(quota)} = <b>${num(piC)}</b> each: more than the Cournot profit (${num(pi)}).` },
        { title: "The temptation to cheat", fact: `Best reply to ${num(quota)}: ${num(dev)}`,
          q: `If firm 2 keeps to the deal (${num(quota)}), what is firm 1's best response? (BR₁(q₂) = ${num(k / 2)} − ½q₂)`,
          hint: `${num(k / 2)} − ½ × ${num(quota)}.`,
          options: opts([
            { v: dev, label: num(dev), tag: "ok" },
            { v: quota, label: num(quota), tag: "kept the deal" },
            { v: q, label: num(q), tag: "Cournot output" },
            { v: k / 2, label: num(k / 2), tag: "monopoly output" }], seed + "k1", num),
          why: `${num(k / 2)} − ${num(quota / 2)} = <b>${num(dev)}</b>: more than the agreed ${num(quota)}.` },
        { title: "Profit from cheating", fact: `Cheating: profit ${num(piDev)} (the other gets ${num(piOther)})`,
          q: `Firm 1 cheats with ${num(dev)} while firm 2 keeps to ${num(quota)}. What is firm 1's profit?`,
          hint: `Q = ${num(quota + dev)}, so P = ${a} − ${num(quota + dev)} = ${num(pDev)}. Profit = (P − ${c}) × ${num(dev)}.`,
          options: opts([
            { v: piDev, label: num(piDev), tag: "ok" },
            { v: piC, label: num(piC), tag: "cartel profit" },
            { v: piOther, label: num(piOther), tag: "the other firm's profit" },
            { v: (pm - c) * dev, label: num((pm - c) * dev), tag: "used the cartel price" }], seed + "k2", num),
          why: `(${num(pDev)} − ${c}) × ${num(dev)} = <b>${num(piDev)}</b> > ${num(piC)}. Each firm gains by cheating, whatever the other does: a <b>prisoner's dilemma</b>, so cartels are unstable unless cheating can be detected and punished.`,
          tips: { "used the cartel price": "Cheating raises total output, so the price falls below the cartel price." } },
        { title: "Bertrand: competing in prices",
          q: "If the two firms sold the same good and competed in <b>prices</b> instead (Bertrand), what would the equilibrium price be?",
          hint: "Any price above marginal cost can be undercut by the rival, who then takes the whole market.",
          options: opts([
            { label: `P = MC = ${c}`, tag: "ok" },
            { label: `P = ${num(p)}, as in Cournot`, tag: "Cournot price" },
            { label: `P = ${num(pm)}, the monopoly price`, tag: "monopoly price" },
            { label: `P = 0`, tag: "zero" }], seed + "k3"),
          why: `Undercutting continues until <b>P = MC = ${c}</b>: zero profit, the competitive outcome, with only two firms (the Bertrand paradox).` }
      ];
      return L8.cSteps(seed, 1).concat(cartel);
    },
    graph(seed, level) { return graph(L8.market(seed, 1), level >= 6 ? 99 : level); }
  });
})();
