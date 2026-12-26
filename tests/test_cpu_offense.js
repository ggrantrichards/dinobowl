// The CPU can move the ball on somebody who is playing defense (owner, 2026-12-26:
// held the Eagles to 37 yards). Bands are wide: the bench is the instrument.
"use strict";
const { execFile } = require("child_process");
let pass = 0, fail = 0;
const check = (n, ok, x) => { ok ? pass++ : fail++; console.log((ok ? "PASS  " : "FAIL  ") + n + (ok ? "" : "  [" + x + "]")); };
const bench = (who, seed) => new Promise((ok) => execFile("node", [__dirname + "/cpu_offense_bench.js", "40", String(seed), who], (e, out) => ok(JSON.parse(out.slice(7).split("\n")[0]))));
(async () => {
  const runs = await Promise.all(["play", "idle"].flatMap((w) => [1, 2, 3].map((s) => bench(w, s))));
  const avg = (l, k) => l.reduce((a, r) => a + r[k], 0) / l.length, play = runs.slice(0, 3), idle = runs.slice(3);
  const y = avg(play, "ydsPerPlay"), a = avg(play, "ydsPerAtt"), s = avg(play, "sackPct"), c = avg(play, "ydsPerCarry");
  check("4.5 to 7 yards a play against a man who reads and steers (was 2.4)", y >= 4.5 && y <= 7, y.toFixed(2));
  check("...5.5 or more a pass (was 3.4)", a >= 5.5, a.toFixed(2));
  check("...3 or more a carry (was 2.0)", c >= 3, c.toFixed(2));
  check("a right read still gets home sometimes, not one time in four", s >= 5 && s <= 18, s.toFixed(1));
  check("playing defense beats watching it", avg(idle, "ptsPerDrive") > avg(play, "ptsPerDrive") * 1.4, avg(idle, "ptsPerDrive").toFixed(2) + " vs " + avg(play, "ptsPerDrive").toFixed(2));
  console.log("\nPASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
})();
