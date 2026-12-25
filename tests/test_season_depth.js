// Season depth: bones, goals, moods, energy, the market, buildings, weekly
// calls, contracts, and what carries from one year to the next.
"use strict";
let seed = 4242;
Math.random = function () {
  seed = (seed + 0x6D2B79F5) >>> 0; let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const H = require("./harness.js");
const { step, stepFor, key, G } = H;
let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log("PASS  " + name); }
  else { fail++; console.log("FAIL  " + name + "  [" + detail + "]"); }
}
(async () => {
  await new Promise((r) => setTimeout(r, 250));
  const g = G(), dbg = g.debug;
  key("Enter"); stepFor(0.5);
  const line = (p, o) => Object.assign({ name: p.name, pos: p.pos, side: "A", passYds: 0, passTd: 0, passInt: 0, cmp: 0, att: 0, rushYds: 0, rushTd: 0, car: 0, recYds: 0, recTd: 0, rec: 0, tkl: 0, sacks: 0, defInt: 0, ff: 0 }, o);
  function play(my, them, over) {
    const z = g.szn, s = dbg.starters(), by = (pos) => s.filter((p) => p.pos === pos || (pos === "DB" && ["CB", "S"].includes(p.pos)));
    g.mode = "season"; g.score = { A: my, B: them }; g.my = z.team; g.opp = z.phase === "regular" ? z.schedule[z.week - 1].opp : "GB";
    g.stats = { passYds: 200, rushYds: 60 };
    g.gameStats = {};
    const put = (p, o) => { if (p) g.gameStats["A" + p.name] = line(p, o); };
    put(by("QB")[0], { att: 20, cmp: 13, passYds: 190, passTd: 1 });
    put(by("RB")[0], { car: 14, rushYds: 55 });
    put(by("WR")[0], { rec: 6, recYds: 80 }); put(by("TE")[0], { rec: 3, recYds: 30 });
    by("LB").forEach((p) => put(p, { tkl: 5 })); by("DL").forEach((p) => put(p, { tkl: 2 }));
    if (over) over(put, by);
    dbg.seasonAfterGame();
  }
  const btns = () => dbg.depthBtns();

  dbg.newSeason("KC"); const z = g.szn;
  check("a new season starts with a purse, a goal and an owner's target", z.bones > 0 && dbg.weekGoal(z).t && dbg.OWNER[z.owner], JSON.stringify([z.bones, z.owner]));
  check("the whole starting group is on the squad screen", dbg.starters().length >= 16, dbg.starters().length);
  check("no stat is touched before anything happens", JSON.stringify(dbg.starters().map((p) => p.spd)) === JSON.stringify((dbg.newSeason("KC"), dbg.starters().map((p) => p.spd))), "");

  // ---- a week
  const goalShown = dbg.weekGoal(g.szn).t, b0 = g.szn.bones;
  play(28, 10);
  const r = g.szn.report;
  check("a win pays, and the report adds up", g.szn.bones - b0 === r.pay.reduce((n, x) => n + x[1], 0) && r.pay[0][1] === 4, JSON.stringify(r.pay));
  check("the goal graded is the goal that was shown", r.goal === goalShown, r.goal + "/" + goalShown);
  check("a new goal is up for next week", dbg.weekGoal(g.szn).t !== goalShown, goalShown);
  const wr = dbg.starters().filter((p) => p.pos === "WR");
  check("a receiver with no catches is less happy than one with six", dbg.moodOf(g.szn, wr[0].name) > dbg.moodOf(g.szn, wr[1].name), wr.map((p) => dbg.moodOf(g.szn, p.name)).join());
  g.state = "over"; key("Enter");
  check("the final whistle leads to the paper first", g.state === "daily", g.state);
  key("Enter");
  check("...then to the week's report", g.state === "week" && btns().length === 2, g.state);
  const saved = JSON.parse(localStorage.getItem("dinobowl_season"));
  check("an unanswered call survives a reload", saved.report && !saved.report.done, "");
  g.szn.bones = 20; const before = JSON.stringify([g.szn.bones, g.szn.fans, g.szn.mood, g.szn.trainPts, g.szn.condition]);
  key("1"); 
  check("answering changes something and returns to the hub", g.state === "hub" && JSON.stringify([g.szn.bones, g.szn.fans, g.szn.mood, g.szn.trainPts, g.szn.condition]) !== before, g.state);
  dbg.goHub(); check("the same question is not asked twice", g.state === "hub", g.state);
  check("every answer prints a real effect", dbg.EVENTS.every((e) => [e.a, e.b].every((o) => Object.keys(o[1]).length && Object.values(o[1]).every((v) => v))), "");
  check("one answer is always free", dbg.EVENTS.every((e) => [e.a, e.b].some((o) => !((o[1].bones || 0) < 0))), "");

  // ---- mood and energy reach the field
  const qb = () => dbg.roster("KC").offense.find((p) => p.pos === "QB");
  g.szn.mood = {}; const a0 = qb().acc; g.szn.mood[qb().name] = 90; const a1 = qb().acc; g.szn.mood[qb().name] = 10; const a2 = qb().acc;
  check("fired up is +2, grumpy is -2", a1 === Math.min(99, a0 + 2) && a2 === a0 - 2, [a0, a1, a2].join());
  g.szn.mood = {}; g.szn.condition = {};
  const e0 = []; for (let i = 0; i < 6; i++) { play(20, 17); g.szn.report.done = true; const n = dbg.starters().find((p) => p.pos === "RB").name; e0.push(dbg.energyOf(g.szn, n)); }
  check("tired legs add up over weeks and never fall through the floor", Math.min(...e0) < 97 && Math.min(...e0) >= 55, e0.join());
  const rb = dbg.starters().findIndex((p) => p.pos === "RB");
  dbg.openSquad(); g.sqSel = rb; const nm = g.sqRows[rb].name; g.szn.bones = 10; g.szn.condition[nm] = 60;
  key("2"); check("a spa day costs 2 and brings the legs back", g.szn.bones === 8 && dbg.energyOf(g.szn, nm) === 85, g.szn.bones + "/" + dbg.energyOf(g.szn, nm));
  key("1"); check("a pep talk costs 2 and lifts the mood", g.szn.bones === 6 && dbg.moodOf(g.szn, nm) >= 60, dbg.moodOf(g.szn, nm));
  g.szn.bones = 1; key("1"); check("no bones, no pep talk", g.szn.bones === 1, g.szn.bones);
  key("Escape"); check("ESC leaves the squad screen", g.state === "hub", g.state);

  // ---- the market
  let bad = 0, seen = 0; for (let i = 0; i < 40; i++) { const m = dbg.genMarket(g.szn); for (const o of m.men) { seen++; if (!(o.p.ovr >= o.outOvr + 2) || o.price < 4) { bad++; console.log('  not an upgrade', o.p.name, o.p.pos, o.p.ovr, o.outOvr, o.price, o.p.fromTeam); } } if (m.men.length < 3) { bad++; console.log("  short market", m.men.map((o) => o.p.name + o.price).join()); } }
  check("every man on the market is an upgrade, three or four a week", bad === 0, bad + "/" + seen);
  g.szn.market = null; dbg.openOffice(); g.szn.bones = 200;
  const o = g.szn.market.men.find((x) => x.p.fromTeam), t0 = dbg.teamOvr("KC"), i = g.szn.market.men.indexOf(o);
  key(String(i + 1));
  check("signing takes the bones and puts him in the lineup", g.szn.bones === 200 - o.price && dbg.starters().some((p) => p.name === o.p.name), o.p.name);
  check("his old team lines up without him", !dbg.roster(o.p.fromTeam).offense.concat(dbg.roster(o.p.fromTeam).defense).some((p) => p.name === o.p.name), o.p.fromTeam);
  key(String(i + 1)); check("he cannot be signed twice", g.szn.bones === 200 - o.price && g.szn.signed.length === 1, g.szn.signed.length);
  g.szn.market.men.forEach((x, k) => { if (!x.sold) key(String(k + 1)); });
  check("good signings raise the team's number", dbg.teamOvr("KC") > t0, t0 + "->" + dbg.teamOvr("KC"));
  const nMen = g.szn.market.men.length; g.szn.bones = 100; key(String(nMen + 3));
  check("a stadium upgrade is bought once and paid once", g.szn.fac.stadium === 2 && g.szn.bones === 92, JSON.stringify(g.szn.fac) + g.szn.bones);
  while (g.szn.week % 2 === 0) { play(20, 10); g.szn.report.done = true; }
  play(20, 10); check("...and pays at the next home game", g.szn.report.pay.some((x) => x[0] === "HOME CROWD"), JSON.stringify(g.szn.report.pay)); g.szn.report.done = true;

  // ---- a new quarterback is still himself
  g.szn.signed.push(Object.assign({}, dbg.roster("BUF").offense.find((p) => p.pos === "QB"), { fromTeam: "BUF", ovr: 99 }));
  g.mode = "season"; g.my = "KC"; g.opp = "GB"; g.drive = "A"; g.losYd = 30; g.patMode = false; dbg.enterPlaycall(); g.curPlay = g.callsheet[0]; dbg.buildPlayers();
  const eq = g.players.find((p) => p.role === "QB");
  check("a signed QB brings his own power and look", eq.qp === dbg.QB_POWER.BUF && eq.homeAb === "BUF", eq.name + " " + eq.qp);
  g.szn.signed.pop();

  // ---- the end of the year
  while (g.szn.phase === "regular") { play(27, 13); g.szn.report.done = true; }
  let guard = 0; while (g.szn.phase === "playoffs" && guard++ < 6) { play(27, 13); }
  check("a full season reaches the trophy", g.szn.phase === "done" && g.szn.champion === "KC", g.szn.phase + g.szn.champion);
  check("the owner pays up", g.szn.ownerPaid > 0, g.szn.ownerPaid);
  g.szn.devF = { [qb().name]: { arm: 2 } };
  const keepB = g.szn.bones = 60, sig = g.szn.signed.map((p) => p.name), lvl = g.szn.fac.stadium;
  g.szn.daily.read = true; g.state = "hub"; key("Enter");
  const bye = g.off.bye.map((p) => p.name); while (g.off.step === -2) key("Enter");
  check("contracts come up before the draft", g.state === "offseason" && g.off.step === -1 && g.off.deals.length >= 1, g.off && g.off.step);
  const d0 = g.off.deals[0], gone = g.off.deals.slice(1).map((d) => d.p.name);
  key("1"); check("keeping a man costs bones", g.szn.bones === keepB - d0.price && d0.keep, g.szn.bones);
  key("1"); key("1"); check("changing your mind refunds, once", g.szn.bones === keepB - d0.price, g.szn.bones);
  key("Enter"); check("then the draft", g.off.step === 0, g.off.step);
  key("2"); key("2"); check("two eggs go home, then they hatch", g.off.step === 2 && g.off.chosen.eggs.length === 2, g.off.step);
  stepFor(3.2); key("Enter"); check("then one free agent", g.off.step === 1, g.off.step); key("1");
  const n2 = g.szn, names = dbg.roster("KC").offense.concat(dbg.roster("KC").defense).map((p) => p.name);
  check("year two keeps bones, buildings and training", n2.year === 2 && n2.bones === keepB - d0.price && n2.fac.stadium === lvl && Object.keys(n2.devF).length === 1 && n2.titles === 1, JSON.stringify([n2.year, n2.bones, n2.fac, n2.titles]));
  check("the man you kept is there, the ones you let go are not", names.includes(d0.p.name) && !gone.some((n) => names.includes(n)), gone.join());
  check("still a full squad", dbg.starters().length >= 16 && dbg.starters().every((p) => p.name && p.spd > 0), dbg.starters().length);
  const stay = sig.filter((n) => !gone.includes(n) && !bye.includes(n));
  check("signings are not lost over the winter", JSON.parse(localStorage.getItem("dinobowl_franchise")).adds.filter((a) => !a.egg && stay.includes(a.name)).length === stay.length, stay.join());

  // ---- old saves, other modes
  g.szn = { team: "KC", week: 3, phase: "regular", schedule: n2.schedule, records: n2.records, results: [], seasonStats: {}, playoffs: null, champion: null, dev: {} };
  let err = ""; try { g.state = "hub"; step(); dbg.openSquad(); step(); dbg.openOffice(); step(); play(10, 20); g.state = "week"; step(); } catch (e) { err = e.message; }
  check("a save from before all this still opens and plays on", !err && !g.lastErr && g.szn.bones > 0, err || g.lastErr);
  g.szn = null; g.mode = "exhibition"; const plain = dbg.roster("KC");
  check("exhibition uses the untouched roster", plain === g.rosters.KC, "");

  console.log("PASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
