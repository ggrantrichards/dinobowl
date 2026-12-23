// Out-of-game screens: every button reachable by keys and by a finger, and
// every screen has a way back that does not need a keyboard.
"use strict";
const H = require("./harness.js");
const { step, key, G } = H;
let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log("PASS  " + name); }
  else { fail++; console.log("FAIL  " + name + "  [" + detail + "]"); }
}
const tap = (x, y) => { H.mouse("mousemove", x, y); H.mouse("mousedown", x, y); H.mouse("mouseup", x, y); step(); };
const BACK = [60, 28];
(async () => {
  await new Promise((r) => setTimeout(r, 250));
  const g = G();
  key("Enter"); step(); if (g.state === "title") { key("Enter"); step(); }
  check("ENTER leaves the title for the main menu", g.state === "menu", g.state);

  // the front door, by finger
  for (const [name, x, y, want] of [["PLAY GAME", 250, 215, "select"], ["PLAY SEASON", 250, 325, "select"], ["MORE MODES", 140, 420, "allmodes"], ["SETTINGS", 360, 420, "settings"]]) {
    g.state = "menu"; g.menuIdx = 0; tap(x, y);
    check("tapping " + name + " opens it", g.state === want, g.state);
    tap(...BACK);
    check("BACK from " + name + " returns to the menu", g.state === "menu", g.state);
  }
  // arrows reach every card and never strand the cursor
  for (const st of ["menu", "allmodes"]) {
    const seen = new Set([0]), todo = [0];
    while (todo.length) {
      const from = todo.pop();
      for (const k of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) {
        g.state = st; g.menuIdx = from; key(k);
        if (!seen.has(g.menuIdx)) { seen.add(g.menuIdx); todo.push(g.menuIdx); }
      }
    }
    const max = Math.max(...seen);
    check(st + ": arrows reach every card", seen.size === max + 1 && seen.size >= (st === "menu" ? 4 : 10), [...seen].join());
  }
  // a back button on every screen a phone can open
  for (const st of ["qbs", "standings", "upgrade", "sznstats"]) {
    if (!g.szn) g.debug.newSeason("KC");
    g.state = st; step(); tap(...BACK);
    check("BACK works on " + st, g.state === (st === "qbs" ? "menu" : "hub"), g.state);
  }
  // settings: a tap changes the row it lands on, ENTER changes the chosen row
  g.state = "settings"; const pd = g.playDefense; tap(200, 145);
  check("tapping PLAY DEFENSE flips it", g.playDefense === !pd && g.state === "settings", g.state);
  key("Enter"); check("ENTER flips the highlighted row back", g.playDefense === pd && g.state === "settings", g.state);
  // team grid
  g.szn = null; g.mode = "exhibition"; g.selectFor = "exh"; g.state = "select"; g.selStep = 0; g.selA = 3; g.selB = 9;
  tap(36 + 112 * 2 + 50, 262 + 62 + 25); check("tapping a team picks it", g.selA === 10, g.selA);
  tap(880, 28); check("NEXT moves on to the opponent", g.selStep === 1, g.selStep);
  tap(...BACK); check("BACK returns to your team", g.selStep === 0 && g.state === "select", g.selStep + g.state);
  console.log("PASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
