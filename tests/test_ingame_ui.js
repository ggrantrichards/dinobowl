// In-game screen rules: routes stay on the field, the call screens show THIS
// snap, and every card says which key picks it.
"use strict";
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
  const drive = (d, los) => {
    g.drive = d; g.losYd = los; g.down = 1; g.toGain = 10; g.clock = 90; g.quarter = 1;
    g.patMode = false; g.deadNext = null; g.half = null; g.kick = null; g.replay = null; g.celebrate = null;
    dbg.enterPlaycall();
  };

  // every pass on the sheet, from every spot near the goal
  const backLine = 240 + 110 * 24;
  let far = 0, routes = 0;
  for (const los of [80, 90, 97, 99]) for (let n = 0; n < 15; n++) {
    drive("A", los);
    for (const p of g.callsheet.filter((c) => c.type === "pass")) {
      dbg.choosePlay(p, false); 
      for (const e of g.players) {
        if (e.team !== "off" || !e.path || !e.path.length) continue;
        routes++; far = Math.max(far, ...e.path.map((w) => w.x));
      }
    }
  }
  check("no route breaks behind the end zone's back line", routes > 100 && far < backLine, far + " vs " + backLine + " over " + routes);

  // after a play at one end, a call screen at the other end looks at the ball
  for (const side of ["A", "B"]) {
    g.camX = 1900; drive(side, 25);
    check("call screen (" + g.state + ") points the camera at the snap", Math.abs(g.camX - dbg.losCamX()) < 2, g.camX + " vs " + dbg.losCamX());
  }
  g.camX = dbg.losCamX() + 200; stepFor(1.5);
  check("a near camera glides to the snap while the cards are up", Math.abs(g.camX - dbg.losCamX()) < 5, g.camX);

  // the last play's banner does not follow you onto the cards
  g.state = "dead"; g.banner = { text: "SACKED!", sub: "", t: 1.2, tier: "mid" };
  drive("A", 30);
  check("a result banner is gone once the play cards are up", g.banner === null, JSON.stringify(g.banner));

  // hints speak the device's language
  const hints = (touch) => { g.touch = touch; const h = dbg.presnapHint(); g.touch = false; return h; };
  check("touch hints never name a keyboard key", !/SPACE|TAB|SHIFT|Q ?\/ ?E|CLICK/.test(hints(true)), hints(true));
  check("keyboard hints name the snap key", /SPACE/.test(hints(false)), hints(false));

  const src = require("fs").readFileSync(require("path").join(__dirname, "../static/game/game.js"), "utf8");
  check("card badges come from the card's own index (a fresh cardRects().indexOf was always -1)",
    !src.includes("cardRects(cards).indexOf") && src.includes("cx.fillText(String(i + 1)"));

  console.log("\nPASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
