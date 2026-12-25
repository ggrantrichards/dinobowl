// The pre-snap read on defense, and what a phone gets (owner request 2026-12-25).
"use strict";
let a = 11;
Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const H = require("./harness.js"), { step, stepFor, key, keyHold, G } = H;
let pass = 0, fail = 0;
const check = (n, ok, d) => { ok ? pass++ : fail++; console.log((ok ? "PASS  " : "FAIL  ") + n + (ok ? "" : "  [" + d + "]")); };
setTimeout(() => {
  const g = G(), d = g.debug;
  for (let i = 0; i < 6; i++) key("Enter"); stepFor(2.6);
  function lineUp(drive) {
    Object.assign(g, { drive: drive || "B", losYd: 35, down: 1, toGain: 10, clock: 90, quarter: 1, patMode: false, deadNext: null, kick: null, half: null, celebrate: null, replay: null, banner: null });
    g.score.A = g.score.B = 7; d.enterPlaycall();
    if (g.state === "defcall") d.choosePlay(g.callsheet[0], true);
    if (g.state === "playcall") d.choosePlay(g.callsheet[0], false);
  }
  lineUp("A"); check("no tell when you have the ball", !g.tell);
  let tricks = 0, honest = 0, N = 150, backLied = 0;
  for (let i = 0; i < N; i++) {
    lineUp(); g.playNo = i;
    const t = g.tell; if (!t) { check("every defensive snap has a tell", false, i); break; }
    if (t.trick) tricks++; if (t.line === t.run) honest++;
    const rb = g.players.find((e) => e.team === "off" && e.role === "RB"), p = rb && d.tellPose(rb);
    if (rb && !!p !== t.run) backLied++;
  }
  check("the line is honest most of the time", honest / N > 0.65 && honest / N < 0.97, honest / N);
  check("...and bluffs some of it", tricks > 4, tricks);
  check("the back never lies", backLied === 0, backLied);
  const ol = () => g.players.find((e) => e.role === "OL");
  g.tell.line = true; const lean = d.tellPose(ol())[0]; g.tell.line = false; const sit = d.tellPose(ol())[0];
  check("leaning in and sitting back look different", lean - sit >= 10, lean - sit);

  // [speed in the first half second, free man] for each kind of call
  function play(call) {
    lineUp(); const run = g.tell.run;
    if (call) key((call === "right") === run ? "1" : "2");
    const said = g.tell.call; key(" ");
    return { run, said, fx: g.readFx, free: g.players.filter((e) => e.team === "def" && e.freeT > 0).length, tell: g.tell };
  }
  const none = play(null), right = play("right"), wrong = play("wrong");
  check("no call, no effect", !none.fx && none.free === 0, JSON.stringify(none.fx));
  check("right read: one man comes free", right.fx && right.fx.right && right.free === 1, right.free);
  check("wrong read: nobody does", wrong.fx && !wrong.fx.right && wrong.free === 0, wrong.free);
  check("the tell is gone once the ball moves", none.tell === null);
  lineUp(); key("1"); key("1"); check("pressing it again takes the call back", g.tell.call === null, g.tell.call);
  lineUp(); g.humanB = true; d.enterPlaycall(); if (g.state !== "presnap") d.choosePlay(g.callsheet[0], false); check("no tell in two-player", g.state === "presnap" && !d.readOpen(), g.state); g.humanB = false;

  // ---- touch
  g.touch = true;
  const ids = () => d.touchButtons().map((b) => b.id).join();
  lineUp(); check("touch: RUN, PASS and START before the snap", ids() === "run,pass,snap", ids());
  key(" "); step(16);
  g.controlled = g.players.find((e) => e.team === "def" && e.species !== "quetz"); g.controlled.blockedBy = null;
  check("touch: no dead SOAR button on a man who cannot fly", !ids().includes("soar"), ids());
  check("touch: never more than four under the right thumb", d.touchButtons().filter((b) => !b.left).length <= 4, ids());
  lineUp("A"); key(" "); step(16); g.phase = "drop";
  check("touch: BULLET is under the free thumb", d.touchButtons().filter((b) => b.left).map((b) => b.id).join() === "bullet,away", ids());
  // the wall: a left thumb low on the screen sidesteps
  d.startHalftimeShow(() => { }); g.half.kind = "trex"; g.half.titan = g.half.titan || "king"; Object.assign(g.half, { rise: 1, roar: 0, stun: 0 });
  H.touch("touchstart", [{ id: 9, x: 200, y: 480 }]); H.touch("touchmove", [{ id: 9, x: 260, y: 480 }]);
  check("touch: you can sidestep a titan", g.touchMove.x > 0.9, g.touchMove.x);
  H.touch("touchend", [{ id: 9, x: 260, y: 480 }]);
  check("nothing crashed", !g.lastErr, g.lastErr);
  console.log("\nPASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
}, 250);
