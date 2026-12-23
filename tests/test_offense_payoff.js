// The offense payoff rules: forward does not dive on one press, a won move
// actually gets the carrier past his man, and a deep window has time to exist.
"use strict";
// Seeded before the engine loads: these are staged comparisons, not odds.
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
  for (let i = 0; i < 6; i++) key("Enter");
  stepFor(2.6);

  function snapPass(n) {
    let ps = [];
    for (let k = 0; k < 20 && !ps.length; k++) {
      g.drive = "A"; g.losYd = 30; g.down = 1; g.toGain = 10; g.clock = 100; g.quarter = 1;
      g.score.A = g.score.B = 0; g.patMode = false; g.deadNext = null; g.half = null;
      g.weather = { type: "CLEAR", wind: { x: 0, y: 0 }, catchMod: 0, speedMod: 1, fumbleMod: 0, kickMod: 0, temp: 72 };
      dbg.enterPlaycall();
      ps = g.callsheet.map((c, i) => [c, i]).filter((x) => x[0].type === "pass");
    }
    key(String(ps[n % ps.length][1] + 1)); key(" "); step(16.7);
  }
  // one carrier, one tackler 5 yards in front of him, everybody else parked
  function duel(role) {
    snapPass(0);
    const c = g.players.find((e) => e.team === "off" && e.role.startsWith(role));
    const d = g.players.find((e) => e.team === "def" && e.role === "CB");
    g.players.forEach((e, k) => { if (e !== c && e !== d) { e.x = 100 + k * 9; e.staggerT = 99; } e.controlled = false; });
    c.x = 1100; c.y = 290; d.x = c.x + 120; d.y = 292; d.state = "cover"; d.staggerT = 0;
    c.state = "carry"; c.canPass = false; c.carryT = 0; c.stamNow = 1; c.fwdTapAt = null;
    g.carrier = c; g.controlled = c; c.controlled = true; c.ctrlSide = "A"; g.losYd = 20;
    g.ball = { mode: "held", holder: c, x: c.x, y: c.y, z: 12 }; g.phase = "carry"; g.playPass = null;
    return { c, d };
  }

  // ---- controls
  for (const k of ["d", "ArrowRight"]) {
    const { c } = duel("RB");
    key(k); step(16.7);
    check("one press of " + k + " does not dive", !(c.diveT > 0), "diveT=" + c.diveT);
    stepFor(0.5); key(k); step(16.7);
    check("a second press after the window does not dive (" + k + ")", !(c.diveT > 0), "diveT=" + c.diveT);
    stepFor(0.1); key(k); step(16.7);
    check("a double-tap of " + k + " dives", c.diveT > 0, "diveT=" + c.diveT);
  }
  { const { c } = duel("RB"); key("e"); step(16.7); check("E still dives on one press", c.diveT > 0, "diveT=" + c.diveT); }

  // ---- won moves
  function run(role, juke) {
    let yards = 0, down = 0; const N = 12;
    for (let i = 0; i < N; i++) {
      const { c, d } = duel(role); let used = !juke, n = 0; const x0 = c.x;
      while (g.state === "live" && n++ < 150) {
        if (!used && Math.hypot(d.x - c.x, d.y - c.y) <= 40) { key("shift"); used = true; }
        step(16.7);
      }
      yards += (c.x - x0) / 24 / N; down += g.state !== "live" ? 1 : 0;
    }
    return { yards, down };
  }
  for (const role of ["WR", "RB"]) {
    const off = run(role, false), on = run(role, true);
    check(role + ": a timed juke gains at least 1.5 yards over doing nothing", on.yards > off.yards + 1.5,
      on.yards.toFixed(1) + " vs " + off.yards.toFixed(1));
    check(role + ": the man he beat does not make the tackle anyway", on.down <= 3, on.down + "/12 tackled");
  }

  // ---- the deep game
  let open = 0; const N = 30;
  for (let i = 0; i < N; i++) {
    snapPass(i);
    let n = 0, got = false;
    while (g.state === "live" && g.phase === "drop" && n++ < 400) {
      const qb = g.ball.holder;
      if (qb && !got) got = dbg.cpuReadBoard(qb).some((r) => r.depth >= 14 && r.window.risk < 0.26);
      step(16.7);
    }
    if (got) open++;
  }
  check("a 14+ yard window opens on at least half of pass plays before the sack", open >= N / 2, open + "/" + N);

  // LESSON #24: with the ball up, the target keeps the speed it was led for
  snapPass(0);
  stepFor(1.6);
  const rec = g.players.filter((p) => p.team === "off" && p.state === "route").sort((a, b) => b.vx - a.vx)[0];
  const qb = g.ball.holder, before = Math.hypot(rec.vx, rec.vy);
  rec.x = Math.max(rec.x, 1200);
  g.ball = { mode: "air", kind: "lob", from: { x: qb.x, y: qb.y }, to: { x: rec.x + 200, y: rec.y }, t: 0, T: 1.4, x: qb.x, y: qb.y, z: 12, holder: null, target: rec };
  g.phase = "air"; step(16.7); step(16.7);
  const after = Math.hypot(rec.vx, rec.vy);
  check("the target does not slow down when a deep ball is thrown", before > 0 && after >= before * 0.97,
    before.toFixed(0) + " -> " + after.toFixed(0));

  // ---- a breakaway outlives the 16s safety whistle, even through 0:00
  {
    const { c } = duel("WR");
    g.players.forEach((e) => { if (e !== c) { e.x = 100; e.staggerT = 99; } });
    c.x = 240 + 10 * 24; g.clock = 3; const q = g.quarter, score = g.score.A;
    let n = 0; while (g.state === "live" && n++ < 3000) step(16.7);
    check("an untackled 90-yard run at 0:00 scores instead of being whistled dead",
      g.score.A === score + 6 && g.quarter === q && g.playT > 16,
      "score " + g.score.A + " reason " + (g.lastDead && g.lastDead.reason) + " t=" + g.playT.toFixed(1));
    // ...and a man going nowhere is still whistled
    const { c: c2 } = duel("WR");
    g.players.forEach((e) => { if (e !== c2) { e.x = 100; e.staggerT = 99; } });
    n = 0; while (g.state === "live" && n++ < 3000) { c2.x = 1100; step(16.7); }
    check("a runner making no headway still gets the safety whistle", g.lastDead.reason === "WHISTLE" && g.playT < 17,
      g.lastDead.reason + " t=" + g.playT.toFixed(1));
  }

  console.log("\nPASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
