// The stadium, titans, rivals, ageing, eggs, statues and the paper.
"use strict";
let seed = 991;
Math.random = function () {
  seed = (seed + 0x6D2B79F5) >>> 0; let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const H = require("./harness.js");
const { step, stepFor, key, G } = H;
let pass = 0, fail = 0;
const check = (name, ok, detail) => { if (ok) { pass++; console.log("PASS  " + name); } else { fail++; console.log("FAIL  " + name + "  [" + detail + "]"); } };
(async () => {
  await new Promise((r) => setTimeout(r, 250));
  const g = G(), d = g.debug; key("Enter"); stepFor(0.5);
  const noErr = (n) => check(n + ": no error", !g.lastErr, g.lastErr + " " + (g.lastStack || ""));
  const play = (my, them) => { const z = g.szn; g.mode = "season"; g.my = z.team; g.opp = z.phase === "regular" ? z.schedule[z.week - 1].opp : "GB"; g.score = { A: my, B: them }; g.stats = { passYds: 200, rushYds: 60 }; g.gameStats = {}; d.seasonAfterGame(); };

  // ---- the stadium
  d.newSeason("KC"); let z = g.szn;
  const set = (n) => { for (const k in z.prices) z.prices[k] = n; return d.gate(z); };
  const cheap = set(1), fair = set(3), greedy = set(5);
  check("greedy prices empty the stands", greedy.fill < 0.4 && cheap.fill > fair.fill && fair.fill > greedy.fill, [cheap.fill, fair.fill, greedy.fill].map((x) => x.toFixed(2)).join());
  check("greed does not even pay", greedy.bones <= fair.bones && cheap.bones < fair.bones, [cheap.bones, fair.bones, greedy.bones].join());
  z.fans = 95; const hot = set(4); z.fans = 20; const cold = set(4); z.fans = 50;
  check("happy fans pay prices that unhappy ones walk away from", hot.fill > 0.85 && cold.fill < 0.35 && hot.bones > cold.bones, hot.fill + "/" + cold.fill);
  set(3); d.openStadium(); step(); noErr("stadium screen");
  key("2"); check("+ raises the ticket price and it is saved", z.prices.ticket === 4 && JSON.parse(localStorage.getItem("dinobowl_season")).prices.ticket === 4, z.prices.ticket);
  key("1"); key("1"); key("1"); key("1"); check("- stops at the bottom", z.prices.ticket === 1, z.prices.ticket);
  key("Escape"); check("ESC leaves the stadium", g.state === "hub", g.state); set(3);
  key("g"); check("G opens it from the hub", g.state === "stadium", g.state); g.state = "hub";
  z.week = 1; z.schedule[0].home = true; g.mode = "season"; d.startSeasonGame();
  const at = g.attend; z.prices.ticket = 5; z.prices.food = 5; z.prices.park = 5; d.startSeasonGame();
  check("the crowd you see in the game is the crowd you priced", at > 0.6 && g.attend < at - 0.2, at + "->" + g.attend); set(3);

  // ---- titans
  z.week = 2; check("no titan in September", !d.titanDue(z), d.titanDue(z));
  check("one for each part of the year", [[4, "ember"], [9, "storm"], [14, "frost"]].every(([w, k]) => (z.week = w, d.titanDue(z) === k)), "");
  z.week = 5; g.my = "KC"; g.opp = "GB"; g.humanB = false; g.half = null;
  for (const [id, wk] of [["ember", 5], ["storm", 10], ["frost", 15]]) {
    z.week = wk; g.score = { A: 0, B: 0 }; let cont = 0; d.startHalftimeShow(() => { cont++; g.state = "hub"; });
    check(id + ": it is his week, no dice", g.half.kind === "trex" && g.half.titan === id, g.half.kind + g.half.titan);
    stepFor(3.4); noErr(id + " fight"); g.half.hp = 1; g.half.stun = 0; g.half.hearts = 3; let n = 0;
    while (g.half && n++ < 400) { g.half.hearts = 3; const m = d.kingZones(); if (m) { g.half.aimX = m.head.x + m.head.w / 2; g.half.aimY = m.head.y + m.head.h / 2; } if (n % 20 === 0) key(" "); step(); }
    check(id + ": beat him, keep the relic", z.relics.includes(id) && z.titan[id] === "won" && !d.titanDue(z), JSON.stringify(z.relics)); stepFor(4);
  }
  z.phase = "playoffs"; z.playoffs = { round: 0, seed: 1, roundNames: ["WILD CARD"], alive: true }; check("THE KING always comes in the playoffs", d.titanDue(z) === "king", d.titanDue(z)); z.phase = "regular"; z.playoffs = null;
  z.week = 3; z.schedule[2].home = true; g.mode = "season"; d.startSeasonGame(); check("the ember tooth starts the meter", g.rampage.A === 30, g.rampage.A);
  g.szn = null; g.mode = "exhibition"; check("exhibitions never owe you a titan", !d.titanDue(), ""); g.szn = z; g.mode = "season";

  // ---- rivals
  z.week = 1; const foe = z.schedule.find((s) => ["DEN", "LAC", "LV"].includes(s.opp)).opp; z.grudge = {}; z.schedule[0].opp = foe;
  play(10, 31); check("lose badly to a division team and he is a rival", !!d.rivalOf(z, foe) && d.rivalOf(z, foe).hot, JSON.stringify(z.grudge[foe]));
  z.week = 2; z.schedule[1].opp = foe; g.state = "hub"; step(); noErr("rival on the hub");
  play(24, 20); check("beating a rival pays extra", z.report.pay.some((p) => p[0] === "BEAT A RIVAL"), JSON.stringify(z.report.pay));
  check("...and cools him off", d.rivalOf(z, foe) === null || z.grudge[foe].n < 3, z.grudge[foe].n);

  // ---- the paper tells the truth
  check("the paper has the real score", z.daily.my === 24 && z.daily.them === 20 && z.daily.opp === foe, JSON.stringify(z.daily));
  g.meteorGame = false; g.trailMax = 14; play(28, 27); check("a comeback makes the front page", z.daily.head === "BACK FROM EXTINCTION" && z.daily.body.includes("14"), z.daily.head); g.trailMax = 0; g.leadMax = 0;
  g.state = "daily"; step(); noErr("front page"); key("Enter"); check("then the week", g.state === "week", g.state);

  // ---- eggs
  const T = { bust: [], solid: [], star: [], rare: [] }; let warm = 0, n = 0;
  for (let i = 0; i < 2000; i++) { const e = d.genEgg(); T[e.p.tier].push(e.p.ovr); n++; if (e.warm === { bust: "COLD", solid: "WARM", star: "HOT", rare: "HOT" }[e.p.tier]) warm++; }
  check("busts, stars and a rare one now and then", T.bust.length > 400 && T.star.length > 250 && T.rare.length > 40 && T.rare.length < 200, Object.values(T).map((x) => x.length).join());
  check("a star is better than a bust, always", Math.min(...T.star) > Math.max(...T.solid) && Math.min(...T.solid) > Math.max(...T.bust), "");
  check("one clue is good but not certain", warm / n > 0.78 && warm / n < 0.92, (warm / n).toFixed(2));

  // ---- a career, three winters long
  z.phase = "done"; z.champion = "KC"; z.relics = ["ember"]; g.state = "hub"; d.startOffseason();
  check("Kelce, 37, hangs them up", g.off.step === -2 && g.off.bye.some((p) => p.name === "Travis Kelce"), g.off.bye.map((p) => p.name).join());
  step(); noErr("farewell"); const kids = g.off.bye.filter((p) => (p.ovr || 0) >= 80).length; key("Enter"); const let2 = (g.off.deals || []).map((x) => x.p.name); if (g.off.step === -1) key("Enter");
  step(); noErr("hatchery"); const looks = g.off.hatch.looks; key("1"); check("a scout reveals one clue", g.off.hatch.looks === looks - 1 && g.off.hatch.eggs[0].seen === 1, g.off.hatch.looks);
  key("ArrowRight"); check("arrows pick an egg", g.off.hatch.sel === 1, g.off.hatch.sel); key("2"); key("2"); step(); noErr("hatching"); stepFor(3.2); step(); noErr("hatched"); key("Enter"); key("1");
  let f = d.loadFranchise(); z = g.szn;
  check("his statue is up and his egg is on the way", f.statues.length === kids && f.kids.length === kids && f.statues[0].name === "Travis Kelce" || f.statues.some((s) => s.name === "Travis Kelce"), JSON.stringify(f.statues));
  check("he is off the team", !d.roster("KC").offense.some((p) => p.name === "Travis Kelce"), "");
  check("relics and prices last", z.relics.includes("ember") && !!z.prices, JSON.stringify(z.relics));
  const ex = f.exiles[0]; check("the men you let go sign with a rival", let2.length === 0 || !!ex, let2.join());
  if (ex) { const r = d.roster(ex.team), m = r.offense.concat(r.defense).find((p) => p.name === ex.p.name); check("he lines up against you, angry", !!m && m.revenge, ex.p.name + "@" + ex.team); check("and it is a revenge game", d.rivalOf(z, ex.team) && !!d.rivalOf(z, ex.team).ex, ""); }
  d.openStadium(); step(); noErr("statues");
  let crest = null;
  for (let y = 0; y < 2 && !crest; y++) { g.szn.phase = "done"; g.szn.champion = "GB"; d.startOffseason(); crest = g.off.hatch.eggs.find((e) => e.crest); if (crest) break; d.finishOffseason(); }
  check("a year later his kid is in the draft", crest && crest.p.name === "Travis Kelce Jr." && !!crest.p.look, crest && crest.p.name);
  const before = d.roster("KC").offense.length; d.finishOffseason(); check("still a full team", d.roster("KC").offense.length === before && d.starters().every((p) => p.name && p.spd > 0), "");
  noErr("the lot"); console.log("PASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
})();
