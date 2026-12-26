// What does the CPU offense gain against a person playing defense? Whole drives
// through the real engine, on VETERAN at CPU level 0, for four kinds of defender:
//   idle    picks a card, never calls a read, never touches the stick
//   line    calls whatever the line shows (so bluffs fool him), hands off
//   play    the same, and also steers to the runner and jumps on 3 passes in 5
//   expert  reads the back too (never fooled), steers, and times every jump
// Targets (ROADMAP, owner): CPU 280 pass yards, 75%, 2 INT, ~26 points a game.
// Usage: node tests/cpu_offense_bench.js [drives=40] [seed=1] [pilots=all] [level=0]
"use strict";
let a = Number(process.argv[3] || 1) >>> 0;
Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const H = require("./harness.js"), { step, stepFor, key, keyHold, keyRelease, G } = H;
const DRIVES = Number(process.argv[2] || 40), PILOTS = (process.argv[4] || "idle,line,play,expert").split(","), LEVEL = Number(process.argv[5] || 0);
const PAIRS = [["CHI", "PHI"], ["KC", "SF"], ["BAL", "DAL"], ["BUF", "DET"], ["CIN", "MIN"], ["PIT", "MIA"], ["GB", "LA"], ["NYJ", "SEA"]];
const YPX = 24, ydAt = (x) => (x - 240) / YPX, STICK = ["w", "a", "s", "d"];
setTimeout(() => {
  const g = G(), d = g.debug;
  for (let i = 0; i < 6; i++) key("Enter"); stepFor(2.6);
  const out = {};
  for (const who of PILOTS) {
    const S = { plays: 0, att: 0, cmp: 0, int: 0, sack: 0, passYd: 0, car: 0, rushYd: 0, td: 0, fg: 0, punt: 0, secs: 0, reads: 0, fooled: 0, stuck: 0, air: 0, big: 0 };
    let held = {};
    const stick = (x, y) => { const w = { w: y < -6, s: y > 6, a: x < -6, d: x > 6 }; for (const k of STICK) if (w[k] !== !!held[k]) { (w[k] ? keyHold : keyRelease)(k); held[k] = w[k]; } };
    for (let n = 0; n < DRIVES; n++) {
      [g.my, g.opp] = PAIRS[n % PAIRS.length];
      Object.assign(g, { diff: 1, cpuLv: LEVEL, humanB: false, practice: false, patMode: false, coachMode: true, drive: "B", losYd: 27, down: 1, toGain: 10, quarter: 2, clock: 3000, ot: false,
        kick: null, half: null, celebrate: null, replay: null, returnPlay: null, ramp: null, deadNext: null, deadT: 0, recentOff: [], cpuLastOff: null });
      g.score.A = g.score.B = 0; g.rampage.A = g.rampage.B = 0;
      const wx = () => { g.weather = { type: "CLEAR", wind: { x: 0, y: 0 }, catchMod: 0, speedMod: 1, fumbleMod: 0, kickMod: 0, temp: 72 }; };
      wx(); d.enterPlaycall();
      let over = false;
      for (let p = 0; p < 30 && !over; p++) {
        let w = 0;
        while (!["defcall", "presnap", "kick", "kickfly"].includes(g.state) && g.drive === "B" && !g.score.B && !g.score.A && w++ < 900) { if (g.state === "replay") key("Enter"); step(16.7); }
        if (g.state === "kick" || g.state === "kickfly") { if (g.kick && g.kick.kind === "FG") S.fg++; else S.punt++; break; }
        if (g.drive !== "B" || g.score.B || g.score.A) break;
        if (g.state === "defcall") d.choosePlay(g.callsheet[(n + p) % g.callsheet.length], true);
        if (g.state !== "presnap") { S.stuck++; break; }
        g.rampage.A = g.rampage.B = 0; wx(); g.clock = 3000;
        const t = g.tell, los = g.losYd, pass = g.curPlay.type === "pass";
        if (who !== "idle" && t) { S.reads++; const run = who === "expert" ? t.run : t.line; if (run !== t.run) S.fooled++; key(run ? "1" : "2"); }
        const steer = who === "play" || who === "expert";
        key(" "); S.plays++;
        let f = 0, last = null, threw = false, caught = false, cx = null, jumped = who === "play" && (n * 7 + p * 3) % 5 >= 3, x = null;
        while (g.state === "live" && f++ < 1500) {
          const me = g.controlled, b = g.ball, c = g.carrier;
          if (b.mode === "air" && b.kind !== "lateral" && !c) { threw = true; last = b.away ? null : b.to; }
          if (g.playPass && g.playPass.receiver) { caught = true; if (cx == null) cx = ydAt(g.playPass.receiver.x) - los; }
          if (c && c.team === "off") x = c.x;
          if (steer && me && me.team === "def") {
            if (c && c.team === "off") stick(c.x + (c.vx || 0) * 0.25 - me.x, c.y - me.y);
            else stick(0, 0);
            if (b.mode === "air" && !b.away && !jumped && b.T - b.t < 0.3 && Math.hypot(b.to.x - me.x, b.to.y - me.y) < 60) { key(" "); jumped = true; }
            // a person switches to the man nearest the ball
            if (f % 20 === 0 && c && !(me.blockedBy) && Math.hypot(c.x - me.x, c.y - me.y) > 160) key("tab");
          }
          step(16.7);
        }
        stick(0, 0); S.secs += g.playT || 0;
        const why = (g.lastDead && g.lastDead.reason) || "", gain = x == null ? 0 : Math.min(100, Math.max(-5, ydAt(x))) - los;
        if (/INTERCEPT/.test(why) || (g.lastDead && g.lastDead.turnover && threw && !caught)) { S.att++; S.int++; over = true; }
        else if (caught) { S.att++; S.cmp++; S.passYd += gain; S.air += cx; if (gain >= 20) S.big++; }
        else if (threw) S.att++;
        else if (why === "SACKED!" || (pass && gain <= 0)) S.sack++;
        else { S.car++; S.rushYd += gain; }
        if (g.score.B >= 6) { S.td++; over = true; }
        w = 0; while (g.state !== "defcall" && g.state !== "presnap" && w++ < 1 ) step(16.7);
      }
    }
    const r = (v, k) => Math.round(v * k) / k;
    out[who] = { plays: S.plays, playsPerDrive: r(S.plays / DRIVES, 10), ydsPerPlay: r((S.passYd + S.rushYd) / S.plays, 100), cmpPct: r(100 * S.cmp / Math.max(1, S.att), 1), ydsPerAtt: r(S.passYd / Math.max(1, S.att), 100), air: r(S.air / Math.max(1, S.cmp), 10), yac: r((S.passYd - S.air) / Math.max(1, S.cmp), 10), over20: S.big, intPct: r(100 * S.int / Math.max(1, S.att), 10),
      sackPct: r(100 * S.sack / Math.max(1, S.att + S.sack), 10), ydsPerCarry: r(S.rushYd / Math.max(1, S.car), 100), car: S.car, tdPerDrive: r(S.td / DRIVES, 100), fg: S.fg, punt: S.punt, ptsPerDrive: r((S.td * 7 + S.fg * 2.5) / DRIVES, 100), fooledPct: r(100 * S.fooled / Math.max(1, S.reads), 1), stuck: S.stuck };
    console.log(who.padEnd(7) + JSON.stringify(out[who]));
  }
  if (g.lastErr) console.log("ERR", g.lastErr);
  process.exit(0);
}, 250);
