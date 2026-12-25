// The CPU learns: it climbs a level when you beat it and eases off when you lose.
"use strict";
const H = require("./harness.js"); const { step, key, G } = H;
let pass = 0, fail = 0; const check = (n, c, x) => { c ? pass++ : fail++; console.log((c ? "PASS  " : "FAIL  ") + n + (c || x == null ? "" : "  [" + x + "]")); };
setTimeout(() => {
  const g = G(), d = g.debug; for (let i = 0; i < 6; i++) key("Enter"); H.stepFor(2);
  g.diff = 1; g.humanB = false; g.practice = false;
  const at = (lv) => { g.cpuLv = lv; return Object.assign({}, d.diff()); };
  const game = (a, b) => { g.score.A = a; g.score.B = b; d.bumpCpuLevel(); return g.cpuLv; };
  const rows = [0, 3, 6, 10].map(at);
  check("every level is a tougher defense than the last", rows.every((r, i) => !i || (r.defSpd > rows[i - 1].defSpd && r.coverLag < rows[i - 1].coverLag && r.cushion < rows[i - 1].cushion && r.catchBonus < rows[i - 1].catchBonus)));
  check("...and a tougher offense", rows.every((r, i) => !i || r.iq > rows[i - 1].iq));
  g.diff = 2; check("legs are capped even at APEX level 10", at(10).defSpd <= 1.10, at(10).defSpd);
  g.diff = 0; check("HATCHLING at level 10 is still easier than VETERAN", at(10).defSpd < 1 && at(10).coverLag > 0.6);
  g.diff = 1; g.cpuLv = 0;
  check("a win teaches it one level", game(21, 14) === 1); check("...and tells you what changed", /LEVEL 1 · THEIR CORNERS/.test(g.cpuLvNews), g.cpuLvNews);
  check("a blowout teaches it two", game(38, 7) === 3);
  check("a loss eases it off", game(7, 10) === 2 && /EASE OFF/.test(g.cpuLvNews));
  check("a tie changes nothing", game(7, 7) === 2 && !g.cpuLvNews);
  g.cpuLv = 10; check("it stops at ten", game(50, 0) === 10); g.cpuLv = 0; check("and at nought", game(0, 50) === 0);
  g.humanB = true; check("two people play on neutral ground, whatever the setting", (g.diff = 2, g.cpuLv = 10, d.diff().name === "VETERAN" && d.cpuLevel() === 0)); g.humanB = false;
  g.diff = 3; g.cpuLv = 5; check("DYNAMIC keeps its own ladder", d.cpuLevel() === 0 && game(30, 0) === 5);
  g.diff = 1; g.cpuLv = 0;
  // the setting is about THEM: your own corners do not change with it
  const src = require("fs").readFileSync(__dirname + "/../static/game/game.js", "utf8");
  check("your own corners play the same at any setting", /coverDiff\(\)\.cushion/.test(src) && !/[^.]\bdiff\(\)\.(cushion|coverLag)/.test(src));
  check("no errors", !g.lastErr, g.lastErr);
  console.log("PASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
}, 250);
