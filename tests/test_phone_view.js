// The phone view: the field covers the glass, the lens keeps what matters in the
// picture, and a finger lands on the grass it is touching (owner, 2026-12-25).
"use strict";
let a = 11;
Math.random = function () {
  a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const { step, stepFor, key, G } = require("./harness.js");
let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log("PASS  " + name); }
  else { fail++; console.log("FAIL  " + name + "  [" + detail + "]"); }
}
(async () => {
  await new Promise((r) => setTimeout(r, 250));
  const g = G(), dbg = g.debug, V = dbg.VP;
  for (let i = 0; i < 6; i++) key("Enter");
  stepFor(2.6);
  check("a computer keeps the old picture", !V.on && dbg.toWorld({ x: 100, y: 200 }).x === 100 + g.camX && dbg.chipY() === 40, V.on);
  const PHONES = [["wide phone", 1169, 540, false], ["address bar showing", 1377, 540, false], ["short phone", 960, 540, false], ["phone held upright", 960, 1040, true]];
  const settle = () => { for (let i = 0; i < 90; i++) { V.at = performance.now() - 50; dbg.lensTick(); } };
  const seen = (e) => { const x = (e.x - g.camX - V.x) * V.z, y = (e.y - 14 - V.y) * V.z; return x > 0 && x < V.w && y > 0 && y < V.h; };
  for (const [name, w, h, tall] of PHONES) {
    Object.assign(V, { on: true, tall, w, h, ox: (w - 960) / 2, oy: 0, hudX: 0, inset: 0 });
    let hidden = 0, voids = 0, lost = 0, frames = 0, closer = 0, small = 9;
    const bare = () => { const w2 = V.w / V.z, h2 = V.h / V.z; return V.x + g.camX < -0.5 || V.x + g.camX + w2 > 120 * 24 + 0.5 || V.y < -0.5 || V.y + h2 > 540.5; };
    for (const yd of [2, 25, 50, 75, 97]) for (const drive of ["A", "B"]) {
      Object.assign(g, { drive, losYd: yd, down: 1, toGain: 10, clock: 90, quarter: 1, patMode: false, deadNext: null, kick: null, half: null, celebrate: null, replay: null, chase: null });
      dbg.enterPlaycall();
      if (g.state === "playcall") dbg.choosePlay(g.callsheet.find((c) => c.type === "run") || g.callsheet[0], false);
      else if (g.state === "defcall") dbg.choosePlay(g.callsheet[0], true);
      step(300); settle();
      hidden += g.players.filter((e) => e.team === "off" && !seen(e)).length; voids += bare(); small = Math.min(small, V.z);
      key(" ");
      for (let n = 0; n < 260 && g.state === "live"; n++) {
        step(16); V.at = performance.now() - 16; dbg.lensTick();
        if (g.chase) continue;
        voids += bare(); frames++;
        if (g.phase === "carry" && g.carrier) { closer = Math.max(closer, V.z); if (!seen(g.carrier)) lost++; }
      }
    }
    check(name + ": the whole offense is in the picture before the snap", hidden === 0, hidden + " hidden");
    check(name + ": never a bare strip beside the field", voids === 0, voids);
    check(name + ": the runner never leaves the picture", frames > 200 && lost === 0, lost + " of " + frames);
    check(name + ": closer than the old picture, and closer still on a run", small > 1.1 && closer > small * 1.05, small.toFixed(2) + " " + closer.toFixed(2));
    const p = { x: 512, y: 303 }, q = dbg.toWorld(p);
    check(name + ": a tap lands on the grass under the finger", Math.abs((q.x - g.camX - V.x) * V.z - V.ox - p.x) < 0.01 && Math.abs((q.y - V.y) * V.z - V.oy - p.y) < 0.01, JSON.stringify(q));
  }
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
