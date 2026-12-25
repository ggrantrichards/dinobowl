// Every starting QB has a power that does what its card says, and the
// goal-line sheet deals plays that fit the field that is left.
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
  const g = G(), dbg = g.debug, YPX = 24;
  for (let i = 0; i < 6; i++) key("Enter");
  stepFor(2.6);
  const teams = Object.keys(dbg.QB_ID).filter((t) => !["LEG", "FOS", "CHK", "YET"].includes(t));
  check("all 32 starters have a power with a description", teams.length === 32 && teams.every((t) => dbg.QB_POWERS[dbg.QB_POWER[t]]), teams.length);
  check("every power belongs to somebody, none to more than five", Object.keys(dbg.QB_POWERS).every((k) => { const n = teams.filter((t) => dbg.QB_POWER[t] === k).length; return n >= 1 && n <= 5; }), "");

  function live(qp, type) {
    g.drive = "A"; g.losYd = 30; g.down = 1; g.toGain = 10; g.clock = 100; g.quarter = 1; g.ot = false;
    g.score.A = g.score.B = 0; g.patMode = false; g.deadNext = null; g.half = null; g.replay = null; g.celebrate = null;
    g.weather = { type: "CLEAR", wind: { x: 0, y: 0 }, catchMod: 0, speedMod: 1, fumbleMod: 0, kickMod: 0, temp: 72 };
    g.qbHot = g.qbHotO = g.qbSlipped = g.qbSlippedO = null; g.gainTag = null;
    let n = -1; while (n < 0) { dbg.enterPlaycall(); n = g.callsheet.findIndex((c) => c.type === (type || "pass") && !c.hbPass && !c.sig && !c.qbKeep); }
    key(String(n + 1));
    const q = g.players.find((p) => p.role === "QB" && p.team === "off");
    q.qp = qp; q.qpName = "TEST"; q.vx = q.vy = 0; q.shedCharges = null; q.apex = false;
    key(" "); step(16.7);
    q.vx = q.vy = 0;
    return q;
  }
  const F = (q, yd) => dbg.qbFlight(q, yd * YPX);

  let q = live(null); const r0 = dbg.maxRange();
  check("no power, no change", F(q, 25) === 1 && F(q, 5) === 1 && !dbg.qbCool(q, 25 * YPX), F(q, 25));
  q.vx = q.spd; const run0 = dbg.maxRange();
  q = live("cannon"); const r1 = dbg.maxRange();
  check("cannon reaches 6 yards deeper and gets there sooner", Math.abs(r1 - r0 - 6 * YPX) < 1 && F(q, 25) < 0.9 && F(q, 10) === 1, (r1 - r0) / YPX);
  q = live("onrun"); const still = F(q, 15); q.vx = q.spd; const run1 = dbg.maxRange();
  check("onrun keeps his range and his zip on the move", run1 > run0 * 1.2 && still === 1 && F(q, 15) < 0.9, run0 + "/" + run1);
  q = live("quick"); check("quick speeds up the short game only", F(q, 6) < 0.85 && F(q, 15) === 1, "");
  q = live("moon"); check("moon is about bombs only", dbg.qbCool(q, 22 * YPX) && !dbg.qbCool(q, 12 * YPX), "");
  q = live("ice"); const d = g.players.find((p) => p.team === "def");
  g.players.forEach((p) => { if (p.team === "def") p.x = 2000; }); const calm = dbg.qbCool(q, 200);
  d.x = q.x + 40; d.y = q.y; d.proneT = 0; check("ice needs a rusher in his face", !calm && dbg.qbCool(q, 200), calm);
  q = live("clutch"); const first = dbg.qbCool(q, 200); g.down = 3; const third = dbg.qbCool(q, 200); g.down = 1; g.quarter = 4; g.score.B = 7;
  check("clutch means 3rd and 4th down, or late and behind", !first && third && dbg.qbCool(q, 200), first + "/" + third);
  q = live("hot"); const cold = F(q, 15); for (let i = 0; i < 3; i++) dbg.qbRhythm(q, true); const hot = F(q, 15); dbg.qbRhythm(q, false);
  check("hot takes three in a row and ends on a miss", cold === 1 && hot < 0.9 && F(q, 15) === 1, cold + "/" + hot);

  // a cool throw loses fewer balls to a corner on the hip
  const lost = (cool) => {
    let n = 0; const rec = { e: { x: 500, y: 290, vx: 0, vy: 0, hands: 75 }, d: 2 }, df = { e: { x: 484, y: 290, vx: 0, vy: 0, jump: 75, hands: 70, diveT: 0 }, d: 18 };
    for (let i = 0; i < 1500; i++) if (dbg.hipPlay(rec, [df], { T: 1.4, cool }, { x: 500, y: 290 }, false, false, 0)) n++;
    return n / 1500;
  };
  const a = lost(false), b = lost(true);
  check("a cool throw loses about half as many to tight coverage", b < a * 0.7 && b > a * 0.35 && b > 0.03, a + "/" + b);

  // slip: first man each quarter misses, the second does not
  function sackTry(moving) {
    const q2 = g.ball.holder, d2 = g.players.find((p) => p.team === "def" && p.role === "LB");
    g.players.forEach((p) => { if (p.team === "def" && p !== d2) { p.x = q2.x + 500; } });
    g.playT = 2; d2.x = q2.x + 6; d2.y = q2.y; d2.staggerT = d2.tackleCd = d2.proneT = 0; d2.blockedBy = null;
    q2.vx = moving ? -q2.spd * 0.9 : 0; q2.vy = 0; q2.contactVx = null;
    dbg.checkTackles(0.0167);
    return g.state !== "live";
  }
  q = live("slip"); const s1 = sackTry(true), s2 = sackTry(true);
  check("slip escapes one sack a quarter, not two", !s1 && s2, s1 + "/" + s2);
  live("slip"); check("slip does nothing for a QB standing still", sackTry(false), g.state);

  const legs = (qp) => {
    const q3 = live(qp); g.players.forEach((p) => { if (p.team === "def") p.x = 3000; }); q3.x = 1100;
// top speed, not distance: an open-field run is fast-forwarded, and he tires
    dbg.becomeCarrier(q3); let top = 0; for (let i = 0; i < 60 && g.state === "live"; i++) { step(16.7); top = Math.max(top, q3.vx); } return top;
  };
  const l0 = legs(null), l1 = legs("speed");
  check("speed runs about 8% faster", l1 > l0 * 1.04 && l1 < l0 * 1.13, l0.toFixed(0) + "/" + l1.toFixed(0));
  q = live("truck"); dbg.becomeCarrier(q); const c1 = q.shedCharges; dbg.becomeCarrier(q);
  check("truck gets one bounce, and only one", c1 === 1 && q.shedCharges === 1, c1);

  // touch: the receiver leaves the catch faster
  q = live("touch"); const rec = g.players.find((p) => p.role === "WR1");
  g.players.forEach((p) => { if (p.team === "def") p.x = -900; });
  g.ball = { mode: "air", kind: "bullet", from: { x: q.x, y: q.y }, to: { x: rec.x, y: rec.y }, t: 1, T: 1, x: rec.x, y: rec.y, z: 12, target: rec };
  g.phase = "air"; g.playPass = { passer: q }; dbg.resolveArrival();
  check("touch gives the receiver a burst", g.carrier === rec && rec.strideT > 1, rec.strideT);

  // ---- the sheet in close
  const deal = (los, n) => { const c = {}; g.losYd = los; g.toGain = 100 - los; g.down = 1; g.quarter = 1; g.score.A = g.score.B = 0; for (let i = 0; i < n; i++) for (const p of dbg.relevantOffense(4)) c[p.name] = (c[p.name] || 0) + 1 / n; return c; };
  const nine = deal(91, 300), one = deal(99, 300), mid = (() => { const c = {}; g.losYd = 45; g.toGain = 10; for (let i = 0; i < 300; i++) for (const p of dbg.relevantOffense(4)) c[p.name] = 1; return c; })();
  const S = (c, ...n) => n.reduce((t, k) => t + (c[k] || 0), 0);
  check("the sneak is for the 1, not the 9", S(nine, "QB SNEAK") < 0.12 && S(one, "QB SNEAK") > 0.5, S(nine, "QB SNEAK") + "/" + S(one, "QB SNEAK"));
  check("from the 9 you are dealt passes built for the end zone", S(nine, "PYLON FADE", "TE POP", "WHIP OUT") > 0.8, JSON.stringify(nine));
  check("...and not bombs with nowhere to go", S(nine, "FOUR VERTS", "GO BALLS", "DOUBLE POST", "HB WHEEL") < 0.3, "");
  check("goal-line passes stay at the goal line", !mid["PYLON FADE"] && !mid["TE POP"] && !mid["WHIP OUT"], "");

  console.log("PASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
