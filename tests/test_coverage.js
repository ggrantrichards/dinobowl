// Tight coverage plays the ball, and the defense has something to do about it.
"use strict";
let seed = 4242;
Math.random = function () {
  seed = (seed + 0x6D2B79F5) >>> 0; let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const H = require("./harness.js");
const { step, stepFor, key, keyHold, keyRelease, G } = H;
let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log("PASS  " + name); }
  else { fail++; console.log("FAIL  " + name + "  [" + detail + "]"); }
}
(async () => {
  await new Promise((r) => setTimeout(r, 250));
  const g = G(), dbg = g.debug;
  for (let i = 0; i < 6; i++) key("Enter");
  stepFor(2.6);

  function live(drive) {
    g.drive = drive; g.losYd = 30; g.down = 1; g.toGain = 10; g.clock = 100; g.quarter = 1;
    g.score.A = g.score.B = 0; g.patMode = false; g.deadNext = null; g.half = null;
    g.weather = { type: "CLEAR", wind: { x: 0, y: 0 }, catchMod: 0, speedMod: 1, fumbleMod: 0, kickMod: 0, temp: 72 };
    dbg.enterPlaycall();
    let n = drive === "A" ? g.callsheet.findIndex((c) => c.type === "pass") : 0;
    while (drive === "A" && n < 0) { dbg.enterPlaycall(); n = g.callsheet.findIndex((c) => c.type === "pass"); }
    key(String(n + 1)); key(" "); step(16.7);
  }
  // one receiver on the spot, one corner `gap` px behind him, everyone else gone
  function arrive(drive, o) {
    live(drive);
    const rec = g.players.find((p) => p.role === "WR1"), cb = g.players.find((p) => p.team === "def" && p.role === "CB");
    const qb = g.players.find((p) => p.role === "QB" && p.team === "off");
    g.players.forEach((p) => { if (p !== rec && p !== cb) { p.x = -900; p.y = 200; } p.controlled = false; p.ctrlSide = null; p.vx = p.vy = 0; p.jumpT = 0; p.jumpTimed = p.jumpMistimed = false; p.diveT = 0; });
    const x = 240 + 30 * 24 + o.yards * 24, y = 290;
    rec.x = x; rec.y = y; rec.state = "route"; rec.routeEligible = true; cb.x = x - o.gap; cb.y = y; cb.staggerT = cb.proneT = 0; cb.blockedBy = null;
    qb.x = x - o.yards * 24; qb.y = y;
    if (o.timed) { cb.jumpTimed = true; cb.controlled = true; g.controlled = cb; }
    if (o.dive) { cb.diveT = 0.2; cb.controlled = true; g.controlled = cb; }
    if (o.recTimed) { rec.jumpTimed = true; rec.controlled = true; g.controlled = rec; }
    g.ball = { mode: "air", kind: "lob", from: { x: qb.x, y: qb.y }, to: { x, y }, t: o.T, T: o.T, x, y, z: 12, holder: null, target: rec, posOwner: rec };
    g.phase = "air"; g.playPass = { passer: qb }; g.qaTele = [];
    dbg.resolveArrival();
    const t = g.qaTele.map((q) => q.tag);
    return t.some((q) => q.startsWith("int:")) ? "int" : t.some((q) => q.startsWith("catch:")) ? "catch" : "out";
  }
  function rate(drive, o, N = 150) {
    const r = { int: 0, catch: 0, out: 0 };
    for (let i = 0; i < N; i++) r[arrive(drive, o)]++;
    for (const k in r) r[k] /= N;
    return r;
  }
  const s = (r) => JSON.stringify(r);
  const DEEP = { yards: 28, T: 1.6 }, MID_T = { yards: 12, T: 0.8 };

  const open = rate("A", { ...DEEP, gap: 62 }, 60);
  check("a receiver with real separation still catches every ball", open.catch === 1, s(open));
  const deep = rate("A", { ...DEEP, gap: 17 }, 400);   // 150 throws could not resolve the 10-point edge tested below
  check("a deep ball to a man with a corner on his hip is a gamble", deep.catch > 0.45 && deep.catch < 0.8, s(deep));
  check("...and it gets picked, not just knocked down", deep.int > 0.08 && deep.int < 0.35, s(deep));
  const mid = rate("A", { ...MID_T, gap: 17 });
  check("a quicker throw into the same coverage is safer than the floater", mid.catch > deep.catch && mid.int < deep.int, s(mid));
  const saved = rate("A", { ...DEEP, gap: 17, recTimed: true }, 400);
  check("timing the receiver's jump protects the catch", saved.catch > deep.catch + 0.04, s(saved));
  const quick = rate("A", { yards: 4, T: 0.55, gap: 17 });
  check("nothing thrown under 5 yards is intercepted", quick.int === 0, s(quick));

  const idle = rate("B", { ...MID_T, gap: 17 }), jump = rate("B", { ...MID_T, gap: 17, timed: true }), dive = rate("B", { ...MID_T, gap: 26, dive: true });
  check("on defense a timed jump beats doing nothing", jump.catch < idle.catch - 0.12, s(idle) + s(jump));
  check("a dive breaks up passes but does not pick them, and can miss", dive.out > 0.4 && dive.out < 0.85 && dive.int < 0.05, s(dive));

  // ---- the sticks
  live("B"); stepFor(0.4);
  if (g.state === "live" && g.phase === "drop") {
    const c = g.players.filter((p) => p.team === "def" && p.role === "CB").sort((a, b) => (a.staggerT > 0) - (b.staggerT > 0))[0];   // not one mid-jam at the line
    g.players.forEach((p) => { p.controlled = false; p.ctrlSide = null; }); c.controlled = true; c.ctrlSide = "A"; g.controlled = c;
    let ran = 0; for (let i = 0; i < 24 && g.phase === "drop"; i++) { const x0 = c.x, y0 = c.y; step(16.7); ran += Math.hypot(c.x - x0, c.y - y0); }
    check("a corner you let go of keeps covering", ran > 8, ran.toFixed(1));
    const x1 = c.x; keyHold("a"); for (let i = 0; i < 10; i++) step(16.7); keyRelease("a");
    check("steering takes him back at once", c.x < x1 - 5, (c.x - x1).toFixed(1));
  } else check("a corner you let go of keeps covering", false, g.state + "/" + g.phase);

  let throws = 0, able = 0;
  for (let i = 0; i < 14; i++) {
    live("B");
    const c = g.players.find((p) => p.team === "def" && p.role === "DL") || g.players.find((p) => p.team === "def");
    g.players.forEach((p) => { p.controlled = false; p.ctrlSide = null; }); c.controlled = true; c.ctrlSide = "A"; g.controlled = c;
    let n = 0; while (g.state === "live" && g.phase === "drop" && n++ < 400) step(16.7);
    if (g.state !== "live" || g.ball.mode !== "air" || g.ball.away || g.ball.kind === "lateral") continue;
    throws++; const k = g.controlled, b = g.ball;
    const eta = (e) => Math.hypot(e.x - b.to.x, e.y - b.to.y) / e.spd;
    const best = Math.min(...g.players.filter((p) => p.team === "def" && p.role !== "DL" && !p.blockedBy).map(eta));
    if (k && (eta(k) <= b.T + 0.2 || eta(k) <= best + 0.1)) able++;
  }
  check("when they throw, you are holding a man who can play the ball", throws > 4 && able === throws, able + "/" + throws);

  console.log("PASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
