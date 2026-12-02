// Week 9: a self-paced workout in two parts, shared by the student page and the dashboard.
//  Part 1 "Mixed equilibrium": the joint investment game (pure NE, expected payoffs, indifference, p*, q*, what follows).
//  Part 2 "Entry deterrence": backward induction, SPNE, a threat that is not credible, commitment.
// Round 0 uses the lecture's numbers on every phone (done just before each worked example on the slides).
// "Try another game" (rounds 1, 2, …) gives each phone its own numbers and stays on the phone.
window.BL = (function () {
  // ---------- small helpers ----------
  function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function newId() { return "p" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); }
  function mean(a) { return a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0; }
  const num = (x, d = 2) => { const k = Math.pow(10, d), r = Math.round(x * k) / k; return String(r); };
  const ADJ = ["Brave", "Clever", "Cosmic", "Daring", "Fizzy", "Gentle", "Golden", "Happy", "Jolly", "Lucky", "Mighty", "Nimble", "Quiet", "Rapid", "Shiny", "Sneaky", "Sunny", "Swift", "Witty", "Zesty"];
  const ANIMAL = ["Otter", "Falcon", "Panda", "Fox", "Koala", "Llama", "Owl", "Tiger", "Dolphin", "Badger", "Gecko", "Heron", "Lynx", "Moose", "Puffin", "Raven", "Walrus", "Yak", "Zebra", "Hedgehog"];
  function nameOf(pid) { const h = hash(pid + "n"); return ADJ[h % ADJ.length] + " " + ANIMAL[(h >>> 8) % ANIMAL.length] + " #" + ((h >>> 16) % 90 + 10); }
  function shuffle(arr, seed) { const r = rng(seed), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- fractions ----------
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g, v: n / d }; }
  const F = (f) => (f.d === 1 ? String(f.n) : f.n + "/" + f.d);

  // Options: the first is correct; up to three distractors drawn (per phone) from the rest. Duplicate labels are dropped;
  // if fewer than four remain, the spare list is used.
  function opts(list, seed, spare) {
    const seen = new Set([list[0].label]), rest = [];
    for (const o of shuffle(list.slice(1), seed + "d")) { if (!o || seen.has(o.label)) continue; seen.add(o.label); rest.push(o); }
    const out = [list[0]].concat(rest.slice(0, 3));
    for (const o of spare || []) { if (out.length >= 4) break; if (!seen.has(o.label)) { seen.add(o.label); out.push(o); } }
    return shuffle(out.map((o, i) => Object.assign({ correct: i === 0, key: "o" + i }, o)), seed);
  }
  const spareFracs = (avoid) => ["1/2", "1/3", "2/3", "1/4", "3/4", "2/5", "3/5", "1/5", "4/5"].filter((x) => !avoid.includes(x)).map((label) => ({ label, tag: "other" }));

  // =====================================================================
  // Part 1: the joint investment game.
  //   (Invest, Invest) = (a, b); (Invest, Safe) = (0, s2); (Safe, Invest) = (s1, 0); (Safe, Safe) = (s1, s2), with 0 < s1 < a, 0 < s2 < b.
  //   Firm 1: Invest gives a·q, Safe gives s1  ⇒ q* = s1/a.   Firm 2: Invest gives b·p, Safe gives s2 ⇒ p* = s2/b.
  // Lecture: a = 4, s1 = 3, b = 6, s2 = 2 ⇒ q* = 3/4, p* = 1/3.
  // =====================================================================
  const LECTURE_INV = [4, 3, 6, 2];
  const ISETS = [[5, 2, 8, 6], [6, 4, 5, 1], [5, 4, 9, 3], [7, 2, 6, 4], [9, 6, 5, 2], [6, 5, 8, 2], [5, 3, 6, 5], [8, 2, 7, 3],
    [4, 1, 9, 6], [10, 4, 6, 3], [7, 5, 4, 1], [9, 3, 8, 6], [6, 1, 5, 3], [8, 5, 10, 4], [7, 4, 9, 2], [10, 7, 5, 3]];
  function inv(pid, round) {
    const [a, s1, b, s2] = round ? ISETS[(hash(pid + "i") + round - 1) % ISETS.length] : LECTURE_INV;
    const q = frac(s1, a), p = frac(s2, b), both = frac(s1 * s2, a * b), p2 = frac(s2, b + 2);
    return { a, s1, b, s2, q, p, both, p2, lecture: !round };
  }
  const tbl = (g) => `<table class="pay"><tr><th></th><th class="p2">Invest</th><th class="p2">Safe</th></tr>
    <tr><th class="p1">Invest</th><td><span class="p1">${g.a}</span>, <span class="p2">${g.b}</span></td><td><span class="p1">0</span>, <span class="p2">${g.s2}</span></td></tr>
    <tr><th class="p1">Safe</th><td><span class="p1">${g.s1}</span>, <span class="p2">0</span></td><td><span class="p1">${g.s1}</span>, <span class="p2">${g.s2}</span></td></tr></table>`;
  function mIntro(g) {
    return `Two firms each <b>Invest</b> in a joint project or play <b>Safe</b>, at the same time. Payoffs (<span class="p1">Firm 1</span>, <span class="p2">Firm 2</span>):${tbl(g)}
      p = probability Firm 1 invests, q = probability Firm 2 invests.`;
  }
  function mSteps(pid, round) {
    round = round || 0; const sd = pid + "m" + round, g = inv(pid, round), { a, s1, b, s2, q, p, both, p2 } = g;
    const qL = F(q), pL = F(p);
    return [
      { id: "pure", title: "Pure-strategy equilibria", intro: mIntro(g), fact: `Pure Nash equilibria: (Invest, Invest) and (Safe, Safe)`,
        q: `Mark each firm's best responses. Which cells are pure-strategy Nash equilibria?`,
        hint: `If Firm 2 invests, Firm 1 compares ${a} (Invest) with ${s1} (Safe). If Firm 2 plays Safe, Firm 1 compares 0 with ${s1}. Then do the same for Firm 2, row by row.`,
        options: opts([
          { label: `(Invest, Invest) and (Safe, Safe)`, tag: "ok" },
          { label: `Only (Invest, Invest)`, tag: "best for both" },
          { label: `Only (Safe, Safe)`, tag: "safe only" },
          { label: `There is no pure-strategy equilibrium`, tag: "said none" },
          { label: `(Invest, Safe) and (Safe, Invest)`, tag: "off-diagonal" }], sd + "0"),
        why: `Firm 1: Invest if Firm 2 invests (${a} &gt; ${s1}), Safe if Firm 2 plays Safe (${s1} &gt; 0). Firm 2: Invest if Firm 1 invests (${b} &gt; ${s2}), Safe if Firm 1 plays Safe (${s2} &gt; 0). Both best-respond in <b>two</b> cells: (Invest, Invest) and (Safe, Safe).`,
        tips: { "best for both": `(Safe, Safe) is an equilibrium too: if the other plays Safe, investing alone pays 0.`,
          "safe only": `At (Invest, Invest) neither firm wants to switch: ${a} &gt; ${s1} and ${b} &gt; ${s2}.`,
          "said none": `Check (Invest, Invest): is either firm better off switching on its own?`,
          "off-diagonal": `Whoever invests alone gets 0 and would rather switch to Safe.` } },
      { id: "eu", title: "Firm 1's expected payoffs", fact: `Firm 1: Invest gives ${a}q, Safe gives ${s1}`,
        q: `Firm 2 invests with probability q. What are Firm 1's expected payoffs from Invest and from Safe?`,
        hint: `Invest pays ${a} if Firm 2 invests (probability q) and 0 if not (probability 1 − q). Safe pays ${s1} whatever Firm 2 does.`,
        options: opts([
          { label: `Invest: ${a}q · Safe: ${s1}`, tag: "ok" },
          { label: `Invest: ${a}p · Safe: ${s1}`, tag: "own probability" },
          { label: `Invest: ${a}q · Safe: ${s1}q`, tag: "safe times q" },
          { label: `Invest: ${b}q · Safe: ${s2}`, tag: "other's payoffs" },
          { label: `Invest: ${a}(1 − q) · Safe: ${s1}`, tag: "swapped q" }], sd + "1"),
        why: `Invest: ${a}·q + 0·(1 − q) = <b>${a}q</b>. Safe: ${s1}·q + ${s1}·(1 − q) = <b>${s1}</b>. Firm 1's payoffs depend on what <b>Firm 2</b> does, so they depend on q.`,
        tips: { "own probability": `Firm 1's payoff depends on what the <b>other</b> firm does: use Firm 2's probability q.`,
          "safe times q": `Safe pays ${s1} whether Firm 2 invests or not: ${s1}q + ${s1}(1 − q) = ${s1}.`,
          "other's payoffs": `Use Firm 1's payoffs: the first number in each cell.`,
          "swapped q": `q is the probability that Firm 2 <b>invests</b>, and Invest pays ${a} when it does.` } },
      { id: "q", title: "Firm 1 is indifferent", fact: `q* = ${qL} (Firm 2 invests with probability ${qL})`,
        q: `For Firm 1 to be willing to mix, it must be indifferent. What is q*?`,
        hint: `Set the two expected payoffs equal: ${a}q = ${s1}.`,
        options: opts([
          { label: qL, tag: "ok" },
          { label: F(frac(a - s1, a)), tag: "one minus" },
          { label: pL, tag: "swapped p and q" },
          { label: F(frac(a, a + s1)), tag: "other" },
          { label: F(frac(s1, a + s1)), tag: "other" }], sd + "2", spareFracs([qL])),
        why: `${a}q = ${s1} ⇒ <b>q* = ${qL}</b>. At this q, Firm 1 gets ${s1} from either action, so any mix is a best response.`,
        tips: { "one minus": `That is 1 − q*. Solve ${a}q = ${s1} for q.`,
          "swapped p and q": `${pL} comes from Firm 2's payoffs. Firm 1's indifference pins down q, Firm 2's probability.` } },
      { id: "p", title: "Firm 2 is indifferent", fact: `p* = ${pL} (Firm 1 invests with probability ${pL})`,
        q: `Firm 2: Invest gives ${b}p, Safe gives ${s2}. What is p*?`,
        hint: `Firm 2 must be indifferent: ${b}p = ${s2}.`,
        options: opts([
          { label: pL, tag: "ok" },
          { label: F(frac(b - s2, b)), tag: "one minus" },
          { label: qL, tag: "swapped p and q" },
          { label: F(frac(s2, b + s2)), tag: "other" },
          { label: F(frac(b, b + s2)), tag: "other" }], sd + "3", spareFracs([pL])),
        why: `${b}p = ${s2} ⇒ <b>p* = ${pL}</b>. Mixed Nash equilibrium: Firm 1 invests with probability ${pL}, Firm 2 with probability ${qL}. With the two pure ones, the game has <b>three</b> equilibria.`,
        tips: { "one minus": `That is 1 − p*. Solve ${b}p = ${s2} for p.`,
          "swapped p and q": `${qL} came from Firm 1's payoffs. Firm 2's indifference pins down p.` } },
      { id: "both", title: "How often do both invest?", fact: `both invest with probability ${pL} × ${qL} = ${F(both)}`,
        q: `In the mixed equilibrium the firms choose independently. How often do <b>both</b> invest?`,
        hint: `Multiply the two probabilities.`,
        options: opts([
          { label: F(both), tag: "ok" },
          { label: F(frac(s2 * a + s1 * b, a * b)), tag: "added" },
          { label: qL, tag: "one probability" },
          { label: F(frac(a * b - s1 * s2, a * b)), tag: "one minus" }], sd + "4", spareFracs([F(both)])),
        why: `P(both invest) = p* × q* = ${pL} × ${qL} = <b>${F(both)}</b>. Most of the time they fail to coordinate on the project: a <b>coordination failure</b>. Expected payoffs are only ${s1} and ${s2}, no better than (Safe, Safe).`,
        tips: { added: `“Both” means one <b>and</b> the other: multiply independent probabilities.`, "one probability": `Both firms must invest: multiply p* by q*.` } },
      { id: "cs", title: "What if Firm 2 gains more?", fact: `if Firm 2's (Invest, Invest) payoff rises to ${b + 2}: p* = ${F(p2)}, q* = ${qL}`,
        q: `Firm 2's payoff from (Invest, Invest) rises from ${b} to ${b + 2}; nothing else changes. What happens in the mixed equilibrium?`,
        hint: `Which indifference condition contains Firm 2's payoffs, and which probability does it pin down?`,
        options: opts([
          { label: `p* falls to ${F(p2)}; q* stays ${qL}`, tag: "ok" },
          { label: `q* rises; p* stays ${pL}`, tag: "own probability" },
          { label: `p* rises above ${pL}; q* stays ${qL}`, tag: "wrong direction" },
          { label: `Nothing changes`, tag: "nothing" }], sd + "5"),
        why: `Firm 2's indifference becomes ${b + 2}p = ${s2}, so <b>p* = ${F(p2)}</b>: Firm 1 invests <b>less</b> often. q* comes from Firm 1's payoffs, which did not change. Each player's mix is set by the <b>other</b> player's payoffs.`,
        tips: { "own probability": `Firm 2's mix (q) keeps <b>Firm 1</b> indifferent, and Firm 1's payoffs did not change.`,
          "wrong direction": `${b + 2}p = ${s2} gives a smaller p: Investing is now more attractive to Firm 2, so Firm 1 needs to invest less often to keep it indifferent.`,
          nothing: `Firm 2's indifference condition changes: ${b + 2}p = ${s2}.` } }
    ];
  }

  // =====================================================================
  // Part 2: entry deterrence. Payoffs (Entrant, Incumbent): Out (0, out); In–Fight (fe, fi); In–Accommodate (ae, ai),
  // with fe < 0 < ae and fi < ai < out.  SPNE (In; Accommodate). Other NE (Out; Fight), not credible.
  // Lecture: out 10, fight (−2, 2), accommodate (3, 5).
  // =====================================================================
  const LECTURE_ENT = [10, -2, 2, 3, 5];
  const ESETS = [[12, -3, 1, 4, 6], [8, -1, 3, 2, 4], [9, -4, 2, 5, 6], [15, -2, 4, 6, 7], [11, -5, 1, 3, 4], [10, -1, 3, 4, 8],
    [14, -3, 2, 2, 6], [9, -2, 1, 6, 5], [12, -6, 3, 5, 7], [16, -4, 5, 3, 9], [7, -1, 2, 2, 3], [13, -2, 1, 4, 5]];
  function ent(pid, round) {
    const [out, fe, fi, ae, ai] = round ? ESETS[(hash(pid + "e") + round - 1) % ESETS.length] : LECTURE_ENT;
    return { out, fe, fi, ae, ai, lecture: !round };
  }
  const m = (x) => String(x).replace("-", "−");
  function eIntro(g) {
    return `An <span class="p1">Entrant</span> chooses <b>In</b> or <b>Out</b>. After In, the <span class="p2">Incumbent</span> chooses <b>Fight</b> (a price war) or <b>Accommodate</b> (share the market). Payoffs (<span class="p1">Entrant</span>, <span class="p2">Incumbent</span>), in £m:
      Out (0, ${g.out}); In then Fight (${m(g.fe)}, ${g.fi}); In then Accommodate (${g.ae}, ${g.ai}).`;
  }
  function eSteps(pid, round) {
    round = round || 0; const sd = pid + "e" + round, g = ent(pid, round), { out, fe, fi, ae, ai } = g;
    return [
      { id: "start", title: "Where to start", intro: eIntro(g), fact: `Backward induction starts with the last mover: the Incumbent after In`,
        q: `We solve the game by backward induction. Whose decision do we look at first?`,
        hint: `Backward induction works from the <b>end</b> of the tree back to the start.`,
        options: opts([
          { label: `The Incumbent's, after the Entrant has entered`, tag: "ok" },
          { label: `The Entrant's, because it moves first`, tag: "first mover" },
          { label: `Both at the same time, as in a matrix`, tag: "simultaneous" },
          { label: `Whoever has the biggest payoff`, tag: "biggest payoff" }], sd + "0"),
        why: `Start at the <b>last</b> decision: the Incumbent's choice after In. Then the Entrant decides, knowing what the Incumbent will do.`,
        tips: { "first mover": `The Entrant's best choice depends on what happens <b>after</b> it enters, so solve that part first.`,
          simultaneous: `The moves are in sequence: the Incumbent sees whether the Entrant came in.`,
          "biggest payoff": `Backward induction goes by the order of moves: start from the end of the tree.` } },
      { id: "inc", title: "The Incumbent's choice", fact: `after In, the Incumbent accommodates (${ai} &gt; ${fi})`,
        q: `The Entrant has entered. What does the Incumbent do?`,
        hint: `Compare the Incumbent's payoffs (the second numbers) after In: Fight ${fi}, Accommodate ${ai}.`,
        options: opts([
          { label: `Accommodate: ${ai} &gt; ${fi}`, tag: "ok" },
          { label: `Fight, to punish the Entrant`, tag: "fight" },
          { label: `Fight: ${ae} &gt; ${m(fe)}`, tag: "entrant's payoffs" },
          { label: `Go back to Out: ${out} is its best payoff`, tag: "out not available" }], sd + "1"),
        why: `Once the Entrant is in, Out is no longer possible. Fight gives the Incumbent ${fi}, Accommodate ${ai}: it <b>accommodates</b>.`,
        tips: { fight: `Fighting now costs the Incumbent: ${fi} instead of ${ai}. Past threats don't change today's payoffs.`,
          "entrant's payoffs": `Use the Incumbent's payoffs, the second numbers.`,
          "out not available": `The Entrant has already entered: the Incumbent can only choose Fight or Accommodate.` } },
      { id: "entr", title: "The Entrant's choice", fact: `the Entrant enters (${ae} &gt; 0)`,
        q: `The Entrant knows the Incumbent will accommodate. What does it do?`,
        hint: `Compare the Entrant's payoffs: In (followed by Accommodate) or Out.`,
        options: opts([
          { label: `In: ${ae} &gt; 0`, tag: "ok" },
          { label: `Out: it fears a price war`, tag: "believed threat" },
          { label: `Out: 0 &gt; ${m(fe)}`, tag: "compared with fight" },
          { label: `In: ${ai} &gt; ${fi}`, tag: "incumbent's payoffs" }], sd + "2"),
        why: `In leads to Accommodate and gives the Entrant ${ae}; Out gives 0. It <b>enters</b>.`,
        tips: { "believed threat": `A price war would hurt the Incumbent too (${fi} &lt; ${ai}), so it will not happen.`,
          "compared with fight": `After In the Incumbent accommodates, so compare ${ae} with 0, not ${m(fe)} with 0.`,
          "incumbent's payoffs": `Use the Entrant's payoffs, the first numbers.` } },
      { id: "spne", title: "The equilibrium", fact: `SPNE: (In; Accommodate), payoffs (${ae}, ${ai})`,
        q: `Which is the subgame perfect Nash equilibrium?`,
        hint: `Put together the two choices you just found: one for each player.`,
        options: opts([
          { label: `(In; Accommodate)`, tag: "ok" },
          { label: `(Out; Fight)`, tag: "threat equilibrium" },
          { label: `(In; Fight)`, tag: "in fight" },
          { label: `(Out; Accommodate)`, tag: "out acc" }], sd + "3"),
        why: `<b>(In; Accommodate)</b>, with payoffs (${ae}, ${ai}). Each player's strategy is a best response at every point in the tree.`,
        tips: { "threat equilibrium": `(Out; Fight) relies on a threat the Incumbent would not carry out: see the next step.`,
          "in fight": `After In, Fight gives the Incumbent ${fi} &lt; ${ai}.`, "out acc": `If the Incumbent accommodates, the Entrant prefers In (${ae} &gt; 0).` } },
      { id: "cred", title: "A threat that is not credible", fact: `(Out; Fight) is a Nash equilibrium, but not subgame perfect`,
        q: `(Out; Fight) is also a Nash equilibrium. Why is it <b>not</b> subgame perfect?`,
        hint: `Ask what the Incumbent would actually do if the Entrant did come in.`,
        options: opts([
          { label: `If the Entrant entered, fighting would not be the Incumbent's best response (${fi} &lt; ${ai})`, tag: "ok" },
          { label: `The Entrant would gain by entering, even if the Incumbent fought`, tag: "entrant gains" },
          { label: `It is not a Nash equilibrium at all`, tag: "not NE" },
          { label: `The Incumbent earns less at (Out; Fight) than at (In; Accommodate)`, tag: "payoff compare" }], sd + "4"),
        why: `Given Fight, Out is the Entrant's best response (0 &gt; ${m(fe)}), and with the Entrant out the threat costs nothing, so (Out; Fight) is a Nash equilibrium. But the threat is <b>not credible</b>: after In, the Incumbent would accommodate (${ai} &gt; ${fi}).`,
        tips: { "entrant gains": `If the Incumbent really fought, entering would give ${m(fe)} &lt; 0. The problem is that it would not fight.`,
          "not NE": `Check: given Fight, staying out is best for the Entrant; given Out, the Incumbent's plan costs it nothing.`,
          "payoff compare": `The Incumbent actually earns <b>more</b> at (Out; Fight): ${out} &gt; ${ai}. The problem is credibility.` } },
      { id: "commit", title: "Making the threat credible", fact: `the threat is credible if Fight pays the Incumbent more than ${ai}`,
        q: `The Incumbent can commit in advance (e.g. build spare capacity) so that Fight pays it more. How much must Fight pay the Incumbent for the Entrant to stay out?`,
        hint: `Fight must become the Incumbent's best response after In.`,
        options: opts([
          { label: `More than ${ai}`, tag: "ok" },
          { label: `More than ${fi}`, tag: "current fight" },
          { label: `More than ${out}`, tag: "out payoff" },
          { label: `More than 0`, tag: "zero" }], sd + "5"),
        why: `If Fight pays the Incumbent more than ${ai} (what Accommodate pays), it would really fight. The Entrant then expects ${m(fe)} from In and stays <b>Out</b>, and the Incumbent keeps ${out}. Commitment creates a <b>barrier to entry</b>.`,
        tips: { "current fight": `Fight already pays ${fi}, and that is not enough: it must beat Accommodate.`,
          "out payoff": `Fight only has to beat Accommodate (${ai}) after In: then the Entrant stays out and the Incumbent gets ${out}.`,
          zero: `Fight must beat the Incumbent's other option after In, Accommodate (${ai}).` } }
    ];
  }

  const EX = [{ key: "m", title: "Part 1: mixed equilibrium", steps: mSteps }, { key: "e", title: "Part 2: entry deterrence", steps: eSteps }];
  const STEP_LABELS = { m: ["Pure equilibria", "Expected payoffs", "q*", "p*", "Both invest", "Payoff change"],
    e: ["Where to start", "Incumbent's choice", "Entrant's choice", "SPNE", "Not credible", "Commitment"] };
  const CMEANING = {
    "best for both": "only the cell best for both", "safe only": "only (Safe, Safe)", "said none": "said there is none", "off-diagonal": "picked the off-diagonal cells",
    "own probability": "used the firm's own probability", "safe times q": "multiplied Safe by q", "other's payoffs": "used the other firm's payoffs", "swapped q": "used 1 − q",
    "one minus": "gave 1 − the answer", "swapped p and q": "swapped p and q", added: "added the probabilities", "one probability": "gave one probability",
    "wrong direction": "wrong direction", nothing: "said nothing changes",
    "first mover": "started with the first mover", simultaneous: "treated it as simultaneous", "biggest payoff": "started from the biggest payoff",
    fight: "Incumbent fights", "entrant's payoffs": "used the Entrant's payoffs", "out not available": "went back to Out",
    "believed threat": "believed the threat", "compared with fight": "compared with Fight", "incumbent's payoffs": "used the Incumbent's payoffs",
    "threat equilibrium": "picked (Out; Fight)", "in fight": "picked (In; Fight)", "out acc": "picked (Out; Accommodate)",
    "entrant gains": "said the Entrant gains", "not NE": "said it is not a NE", "payoff compare": "compared payoffs",
    "current fight": "the current Fight payoff", "out payoff": "more than Out's payoff", zero: "more than 0", other: "other"
  };

  return { hash, rng, newId, mean, num, nameOf, frac, F, inv, ent, ISETS, ESETS, mSteps, eSteps, EX, STEP_LABELS, CMEANING };
})();
