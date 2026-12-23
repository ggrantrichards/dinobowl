// The run game and the pace of a long play (owner request 2026-12-22).
// Seeded: these are distributions, and one draw should not decide a build.
"use strict";
let a = 7;
Math.random = function () {
  a = (a + 0x6D2B79F5) >>> 0; let t = a;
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
  const near = (c, d) => Math.hypot(d.x - c.x, d.y - c.y);
  function carry(cut) {
    let p = null;
    for (let k = 0; k < 40 && !p; k++) {
      g.drive = "A"; g.losYd = 25; g.down = 1; g.toGain = 10; g.clock = 90; g.quarter = 1;
      g.patMode = false; g.deadNext = null; g.kick = null; g.half = null; g.celebrate = null; g.replay = null;
      g.score.A = g.score.B = 7; g.recentOff = ["pass", "run", "pass", "pass"];   // a normal mix, not a run every down
      dbg.enterPlaycall();
      p = g.callsheet.find((c) => c.type === "run" && !c.hbPass && !c.qbKeep);
    }
    dbg.choosePlay(p, false); step(200); key(" ");
    const assigned = g.players.filter((e) => e.team === "off" && e.climbTo).length;
    let x = null, last = -9, n = 0;
    while (g.state === "live" && n++ < 1500) {
      const c = g.carrier;
      if (c && c.role === "RB") {
        x = c.x;
        const t = cut && g.playT - last > 0.36 && g.players.find((d) => d.team === "def" && !d.blockedBy &&
          !(d.staggerT > 0) && !(d.proneT > 0) && d.x > c.x - 6 && near(c, d) < 26);
        if (t) {
          const k = c.y < 110 ? "s" : c.y > 480 ? "w" : t.y > c.y ? "w" : "s";
          keyHold(k); step(16.7); keyRelease(k); last = g.playT; continue;
        }
      }
      step(16.7);
    }
    return { yd: x == null ? null : (x - 240) / 24 - 25, assigned };
  }
  const run = (cut) => { const o = []; for (let i = 0; i < 110; i++) { const r = carry(cut); if (r.yd != null) o.push(r); } return o; };
  const mean = (v) => v.reduce((s, y) => s + y, 0) / v.length;
  const still = run(false), cuts = run(true);
  const mS = mean(still.map((r) => r.yd)), mC = mean(cuts.map((r) => r.yd));
  check("a hands-off carry is worth 3-5.5 yards (was 2.2)", mS >= 3 && mS <= 5.5, mS.toFixed(2));
  check("well-timed cuts are worth 4-7 yards (they used to gain nothing)", mC >= 4 && mC <= 7, mC.toFixed(2));
  const long = still.concat(cuts).filter((r) => r.yd >= 8).length;
  check("some runs break (none reached 6 before)", long >= 6, long + " of 220 went 8+");
  check("blockers are assigned past the line on nearly every run",
    still.filter((r) => r.assigned >= 1).length >= still.length * 0.9, still.filter((r) => r.assigned >= 1).length + "/" + still.length);

  // open field: fast when he is alone, normal the moment anyone is close
  carry(false);
  const c = { team: "off", x: 1000, y: 296, vx: 80, proneT: 0, grappledT: 0 };
  const d = { team: "def", x: 900, y: 296, proneT: 0 };
  const keep = { s: g.state, p: g.phase, c: g.carrier, pl: g.players };
  g.state = "live"; g.phase = "carry"; g.carrier = c; g.players = [c, d]; g.openRate = 1;
  let rate = 1; for (let i = 0; i < 60; i++) rate = dbg.openFieldRate(1 / 60);
  check("alone in the open field the play speeds up", rate > 1.8, rate);
  d.x = 1100; for (let i = 0; i < 15; i++) rate = dbg.openFieldRate(1 / 60);
  check("a defender ahead brings it back to normal within a quarter second", rate === 1, rate);
  g.state = keep.s; g.phase = keep.p; g.carrier = keep.c; g.players = keep.pl;

  console.log("\nPASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
