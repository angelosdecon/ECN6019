// Week 9: mixed strategies and sequential games.
(function () {
  const { opts, num, pick, frac, rng, hash, C } = REV;
  const WK = "Week 9", WT = "Game theory II";

  // ---------------- 1. Mixed-strategy equilibrium ----------------
  // 2 × 2 games with no pure-strategy equilibrium. u1[r][c] = row player's payoff, u2[r][c] = column player's.
  // p = Pr(row plays Up) makes the column player indifferent; q = Pr(column plays Left) makes the row player indifferent.
  // (Exam Jan 2027: the inspection game; PS9 2025/26 games – not used.)
  const MX = [
    { u1: [[-1, 1], [-2, 4]], u2: [[0, 4], [4, 0]] }, { u1: [[3, -2], [2, -1]], u2: [[1, 5], [2, 0]] },
    { u1: [[5, 2], [2, 5]], u2: [[1, 3], [5, 4]] }, { u1: [[1, 5], [4, 4]], u2: [[2, 1], [2, 5]] },
    { u1: [[1, 3], [-1, 5]], u2: [[1, 4], [5, 3]] }, { u1: [[-1, 5], [2, 4]], u2: [[0, -1], [4, 5]] },
    { u1: [[1, 5], [2, 2]], u2: [[4, 2], [-1, 0]] }, { u1: [[-2, 4], [1, 1]], u2: [[4, 3], [-2, 0]] },
    { u1: [[2, 0], [0, 1]], u2: [[0, 3], [1, 0]] }, { u1: [[4, 0], [0, 2]], u2: [[0, 2], [3, 0]] }
  ];
  // exact fractions
  const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
  const F = (n, d) => { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return [n / k, d / k]; };
  const fs = (f) => frac(f[0], f[1]);
  function mset(seed) {
    const s = pick(MX, seed + "mx"), { u1, u2 } = s;
    const p = F(u2[1][1] - u2[1][0], (u2[0][0] - u2[1][0]) - (u2[0][1] - u2[1][1]));
    const q = F(u1[1][1] - u1[0][1], (u1[0][0] - u1[0][1]) - (u1[1][0] - u1[1][1]));
    return { u1, u2, p, q };
  }
  // x·v + y·(1 − v), written the way you would by hand: 3p + 2(1 − p), −p + 4(1 − p), 5(1 − p)
  const lin = (x, y, v) => {
    const term = (c, t) => (c === 0 ? null : c === 1 ? t : c === -1 ? "−" + t : (c < 0 ? "−" : "") + Math.abs(c) + t);
    const parts = [term(x, v), term(y, `(1 − ${v})`)].filter(Boolean);
    if (!parts.length) return "0";
    return parts.reduce((acc, t, i) => (i === 0 ? t : acc + (t[0] === "−" ? " − " + t.slice(1) : " + " + t)), "");
  };
  function table(s) {
    const { u1, u2 } = s, R = ["Up", "Down"], Cn = ["Left", "Right"];
    let h = `<table class="pay"><tr><th></th><th class="p2">Left (q)</th><th class="p2">Right (1 − q)</th></tr>`;
    for (let r = 0; r < 2; r++) h += `<tr><th class="p1">${R[r]} ${r ? "(1 − p)" : "(p)"}</th>` + [0, 1].map((c) => `<td><span class="p1">${u1[r][c]}</span>, <span class="p2">${u2[r][c]}</span></td>`).join("") + "</tr>";
    return h + `</table><p class="small center muted">(<span class="p1">row player</span>, <span class="p2">column player</span>)</p>`;
  }

  REV.add({
    id: "mixed", week: WK, weekTitle: WT, title: "Mixed-strategy Nash equilibrium",
    blurb: "No pure equilibrium? Make the other player indifferent",
    steps(seed) {
      const s = mset(seed), { u1, u2, p, q } = s, pv = p[0] / p[1], qv = q[0] / q[1];
      const wrongP = F(p[1] - p[0], p[1]), wrongQ = F(q[1] - q[0], q[1]);
      return [
        { title: "Is there a pure-strategy equilibrium?", intro: "The row player chooses Up with probability p; the column player chooses Left with probability q. Each cell shows (row player's payoff, column player's payoff).",
          fact: "No pure-strategy Nash equilibrium",
          q: "Does this game have a pure-strategy Nash equilibrium?",
          hint: "Mark each player's best responses. Is there a cell where both payoffs are marked?",
          options: opts([
            { label: "No: in every cell, one of the players would rather switch", tag: "ok" },
            { label: "Yes: (Up, Left)", tag: "found one" },
            { label: "Yes: (Down, Right)", tag: "found one" },
            { label: "Yes: (Up, Right) and (Down, Left)", tag: "found two" }], seed + "x0"),
          why: "Following the best responses goes round in a circle: whatever the cell, someone gains by switching. So any equilibrium must be in <b>mixed strategies</b>." },
        { title: "Make the column player indifferent", fact: `Column indifferent: ${lin(u2[0][0], u2[1][0], "p")} = ${lin(u2[0][1], u2[1][1], "p")}`,
          q: "The row player's p must make the <b>column</b> player indifferent between Left and Right. Which equation?",
          hint: "Use the column player's payoffs (the second numbers). Left gives the first column, Right the second, each weighted by p and 1 − p.",
          options: opts([
            { label: `${lin(u2[0][0], u2[1][0], "p")} = ${lin(u2[0][1], u2[1][1], "p")}`, tag: "ok" },
            { label: `${lin(u1[0][0], u1[1][0], "p")} = ${lin(u1[0][1], u1[1][1], "p")}`, tag: "used the row player's payoffs" },
            { label: `${lin(u2[0][0], u2[0][1], "p")} = ${lin(u2[1][0], u2[1][1], "p")}`, tag: "mixed up rows and columns" },
            { label: `${lin(u1[0][0], u1[0][1], "q")} = ${lin(u1[1][0], u1[1][1], "q")}`, tag: "row's condition" }], seed + "x1"),
          why: `The column player's expected payoff from Left is ${lin(u2[0][0], u2[1][0], "p")}, and from Right ${lin(u2[0][1], u2[1][1], "p")}. In a mixed equilibrium they must be <b>equal</b>, otherwise she would not mix.`,
          tips: { "used the row player's payoffs": "p is chosen to make the <b>other</b> player (the column player) indifferent: use her payoffs." } },
        { title: "Solve for p", fact: `p* = ${fs(p)}`,
          q: "Solve the equation. What is p*, the probability that the row player plays Up?",
          hint: "Collect the p terms on one side and the constants on the other.",
          options: opts([
            { label: "p* = " + fs(p), tag: "ok" },
            { label: "p* = " + fs(wrongP), tag: "gave 1 − p" },
            { label: "p* = " + fs(q), tag: "gave q" },
            { label: "p* = ½", tag: "assumed ½" }], seed + "x2"),
          why: `p* = <b>${fs(p)}</b>. Check: Left gives ${num(u2[0][0] * pv + u2[1][0] * (1 - pv))}, Right gives ${num(u2[0][1] * pv + u2[1][1] * (1 - pv))}.` },
        { title: "Solve for q", fact: `q* = ${fs(q)}`,
          q: `Now make the <b>row</b> player indifferent between Up and Down: ${lin(u1[0][0], u1[0][1], "q")} = ${lin(u1[1][0], u1[1][1], "q")}. What is q*?`,
          hint: "Same method: collect the q terms.",
          options: opts([
            { label: "q* = " + fs(q), tag: "ok" },
            { label: "q* = " + fs(wrongQ), tag: "gave 1 − q" },
            { label: "q* = " + fs(p), tag: "gave p" },
            { label: "q* = ½", tag: "assumed ½" }], seed + "x3"),
          why: `q* = <b>${fs(q)}</b>. Check: Up gives ${num(u1[0][0] * qv + u1[0][1] * (1 - qv))}, Down gives ${num(u1[1][0] * qv + u1[1][1] * (1 - qv))}. The mixed equilibrium is (p*, q*) = (${fs(p)}, ${fs(q)}).` },
        { title: "What determines p*?",
          q: "Suppose the <b>row</b> player's payoffs change (the column player's stay the same). What happens to p*?",
          hint: "Which player's payoffs did you use to find p*?",
          options: opts([
            { label: "Nothing: p* depends only on the column player's payoffs (q* changes instead)", tag: "ok" },
            { label: "p* changes, because they are the row player's own payoffs", tag: "own payoffs" },
            { label: "Both p* and q* stay the same", tag: "nothing changes" },
            { label: "The game then has a pure-strategy equilibrium", tag: "pure" }], seed + "x4"),
          why: "Each player mixes so as to make the <b>other</b> indifferent. So p* depends only on the column player's payoffs, and a change in the row player's payoffs moves q*. (In the inspection game, a bigger fine changes how often the regulator inspects, not how often the firm complies.)" }
      ];
    },
    graph(seed) { return table(mset(seed)); }
  });

  // ---------------- 2. Backward induction ----------------
  // Player 1 chooses L or R; then player 2 chooses a/b after L, or c/d after R. Payoffs 0–9, no ties where a choice is made.
  function tree(seed) {
    const r = rng(seed + "tree");
    for (let it = 0; it < 500; it++) {
      const P = Array.from({ length: 4 }, () => [Math.floor(r() * 9), Math.floor(r() * 9)]);
      if (P[0][1] === P[1][1] || P[2][1] === P[3][1]) continue;
      const cL = P[0][1] > P[1][1] ? 0 : 1, cR = P[2][1] > P[3][1] ? 2 : 3;
      if (P[cL][0] === P[cR][0]) continue;
      const first = P[cL][0] > P[cR][0] ? "L" : "R";
      // make it interesting: player 1's best leaf overall is not reachable, or player 2's choices differ from the "greedy" ones
      const mx = Math.max(...P.map((x) => x[0])), tops = P.map((x, i) => (x[0] === mx ? i : -1)).filter((i) => i >= 0);
      if (tops.length !== 1 || tops[0] === cL || tops[0] === cR) continue;
      return { P, cL, cR, first, out: first === "L" ? P[cL] : P[cR] };
    }
    return { P: [[2, 2], [0, 3], [3, 0], [1, 1]], cL: 1, cR: 3, first: "R", out: [1, 1] };
  }
  const LEAF = ["a", "b", "c", "d"];

  REV.add({
    id: "spne", week: WK, weekTitle: WT, title: "Backward induction: subgame-perfect equilibrium",
    blurb: "Solve a sequential game from the end: the SPNE outcome and strategies",
    steps(seed) {
      const t = tree(seed), { P, cL, cR, first, out } = t;
      const s2 = `${LEAF[cL]} after L, ${LEAF[cR]} after R`;
      return [
        { title: "Player 2 after L", intro: "Player 1 moves first, choosing L or R. Player 2 sees this and then chooses: a or b after L, c or d after R. Payoffs are (player 1, player 2). Solve from the end: backward induction.",
          fact: `After L, player 2 chooses ${LEAF[cL]}`,
          q: "If player 1 has chosen L, what does player 2 choose?",
          hint: `Compare player 2's payoffs (the second numbers): a gives ${P[0][1]}, b gives ${P[1][1]}.`,
          options: opts([{ label: LEAF[cL], tag: "ok" }, { label: LEAF[1 - cL], tag: "used player 1's payoffs" }], seed + "s0"),
          why: `${LEAF[cL]} gives player 2 ${P[cL][1]} > ${P[1 - cL][1]}: <b>${LEAF[cL]}</b>.`,
          tips: { "used player 1's payoffs": "At this node player 2 decides: use her payoffs, the <b>second</b> numbers." } },
        { title: "Player 2 after R", fact: `After R, player 2 chooses ${LEAF[cR]}`,
          q: "If player 1 has chosen R, what does player 2 choose?",
          hint: `c gives player 2 ${P[2][1]}, d gives ${P[3][1]}.`,
          options: opts([{ label: LEAF[cR], tag: "ok" }, { label: LEAF[5 - cR], tag: "used player 1's payoffs" }], seed + "s1"),
          why: `${LEAF[cR]} gives player 2 ${P[cR][1]} > ${P[5 - cR][1]}: <b>${LEAF[cR]}</b>.` },
        { title: "Player 1's choice", fact: `Player 1 chooses ${first}`,
          q: "Player 1 anticipates these replies. What does player 1 choose?",
          hint: `L leads to (${P[cL].join(", ")}), R leads to (${P[cR].join(", ")}). Compare player 1's payoffs.`,
          options: opts([
            { label: first, tag: "ok" },
            { label: first === "L" ? "R" : "L", tag: first === "L" ? "chased the best leaf" : "ignored the reply" }], seed + "s2"),
          why: `Player 1 gets ${P[cL][0]} from L and ${P[cR][0]} from R, so she chooses <b>${first}</b>. Player 1 cannot reach the leaf with her highest payoff, because player 2 would not choose it.` },
        { title: "The outcome", fact: `Outcome: (${out.join(", ")})`,
          q: "What are the payoffs in the subgame-perfect equilibrium?",
          hint: "Follow player 1's choice, then player 2's reply.",
          options: opts([{ label: `(${out.join(", ")})`, tag: "ok" }].concat(P.filter((x) => x !== out).map((x) => ({ label: `(${x.join(", ")})`, tag: "wrong leaf" }))), seed + "s3"),
          why: `Player 1 plays ${first}, player 2 replies ${first === "L" ? LEAF[cL] : LEAF[cR]}: <b>(${out.join(", ")})</b>.` },
        { title: "The SPNE as strategies",
          q: "How do we write the subgame-perfect equilibrium as a strategy profile?",
          hint: "A strategy for player 2 says what she does at <b>every</b> node where she moves, even one that is not reached.",
          options: opts([
            { label: `Player 1: ${first}; player 2: ${s2}`, tag: "ok" },
            { label: `Player 1: ${first}; player 2: ${first === "L" ? LEAF[cL] : LEAF[cR]}`, tag: "incomplete strategy" },
            { label: `Player 1: ${first === "L" ? "R" : "L"}; player 2: ${s2}`, tag: "wrong first move" },
            { label: `Player 1: ${first}; player 2: ${LEAF[1 - cL]} after L, ${LEAF[5 - cR]} after R`, tag: "wrong replies" }], seed + "s4"),
          why: `<b>(${first}; ${s2})</b>. Player 2's strategy must say what she would do after both L and R: that is what makes player 1's choice rational.`,
          tips: { "incomplete strategy": "That is only the move that is played. A strategy must cover the node that is not reached too." } }
      ];
    },
    graph(seed, level) {
      const t = tree(seed), { P, cL, cR, first } = t, W = 330, H = 200;
      const X1 = 165, Y1 = 26, Xn = [88, 242], Yn = 96, Xl = [44, 132, 198, 286], Yl = 168;
      const bold = (on, col) => (on ? `stroke="${col}" stroke-width="3.5"` : `stroke="#555" stroke-width="1.5"`);
      let s = `<svg viewBox="0 0 ${W} ${H}" class="egraph" role="img" aria-label="Game tree">`;
      s += `<line x1="${X1}" y1="${Y1}" x2="${Xn[0]}" y2="${Yn}" ${bold(level >= 3 && first === "L", C.BLUE)}/><line x1="${X1}" y1="${Y1}" x2="${Xn[1]}" y2="${Yn}" ${bold(level >= 3 && first === "R", C.BLUE)}/>`;
      for (let k = 0; k < 4; k++) { const n = k < 2 ? 0 : 1, chosen = (k === cL && level >= 1) || (k === cR && level >= 2); s += `<line x1="${Xn[n]}" y1="${Yn}" x2="${Xl[k]}" y2="${Yl}" ${bold(chosen, C.ORANGE)}/>`; }
      s += `<circle cx="${X1}" cy="${Y1}" r="6" fill="${C.BLUE}"/><text x="${X1}" y="${Y1 - 11}" font-size="11" text-anchor="middle" fill="${C.BLUE}" font-weight="700">Player 1</text>
        <text x="${(X1 + Xn[0]) / 2 - 10}" y="${(Y1 + Yn) / 2}" font-size="12" text-anchor="end">L</text><text x="${(X1 + Xn[1]) / 2 + 10}" y="${(Y1 + Yn) / 2}" font-size="12">R</text>`;
      for (let n = 0; n < 2; n++) s += `<circle cx="${Xn[n]}" cy="${Yn}" r="6" fill="${C.ORANGE}"/><text x="${Xn[n] + (n ? 10 : -10)}" y="${Yn - 6}" font-size="11" text-anchor="${n ? "start" : "end"}" fill="${C.ORANGE}" font-weight="700">Player 2</text>`;
      for (let k = 0; k < 4; k++) {
        const n = k < 2 ? 0 : 1;
        s += `<text x="${(Xn[n] + Xl[k]) / 2 + (k % 2 ? 8 : -8)}" y="${(Yn + Yl) / 2}" font-size="12" text-anchor="${k % 2 ? "start" : "end"}">${LEAF[k]}</text>
          <text x="${Xl[k]}" y="${Yl + 18}" font-size="13" text-anchor="middle" font-weight="${level >= 4 && ((first === "L" && k === cL) || (first === "R" && k === cR)) ? "700" : "400"}"><tspan fill="${C.BLUE}">${P[k][0]}</tspan>, <tspan fill="${C.ORANGE}">${P[k][1]}</tspan></text>`;
      }
      return s + "</svg>";
    }
  });
})();
