// The breakaway view: the camera swings behind the runner, and ONLY the camera.
let a = 77;
Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const { step, stepFor, key, keyHold, keyRelease, G } = require("./harness.js");
let pass = 0, fail = 0;
const check = (n, ok, d) => { ok ? pass++ : fail++; console.log((ok ? "PASS  " : "FAIL  ") + n + (ok ? "" : "  [" + d + "]")); };
setTimeout(() => {
  const g = G(), d = g.debug, C = d.CHASE;
  for (let i = 0; i < 6; i++) key("Enter"); stepFor(2.6);
  const YD = 24, dive = d.runPlays().find((p) => p.name === "HB DIVE");
  // a back three yards past the line with one man `dx` in front, `dy` across; nobody else near
  function stage(dx, dy) {
    g.chase = null; g.drive = "A"; g.humanB = false; g.losYd = 30; g.down = 1; g.toGain = 10; g.clock = 90; g.quarter = 1; g.patMode = false; g.deadNext = null; g.kick = g.half = g.celebrate = g.replay = null; g.score.A = g.score.B = 7;
    g.recentOff = ["pass", "run", "pass"]; g.weather = { type: "CLEAR", wind: { x: 0, y: 0 }, catchMod: 0, speedMod: 1, fumbleMod: 0, kickMod: 0, temp: 72, month: "SEP" };
    d.enterPlaycall(); d.choosePlay(dive, false); step(200);
    let n = 0; while (g.state !== "live" && n++ < 200) { key(" "); step(16.7); }
    n = 0; while (!(g.carrier && g.carrier.role === "RB" && g.phase === "carry") && n++ < 200) step(16.7);
    const c = g.carrier, s = g.players.find((p) => p.team === "def" && p.role === "S");
    c.truckCharges = c.shedCharges = c.yacCharge = 0;   // an ordinary back: no star shrugging off the first man
    c.x = 240 + 33 * YD; c.y = 296; c.grappledT = 0; c.tackleAcc = 0;
    let k = 0; for (const p of g.players) if (p !== c && p !== s) { p.blockedBy = null; p.stalkT = 0; p.x = c.x - 330 - (k++ % 4) * 20; p.y = 150 + k * 13; }
    s.x = c.x + dx; s.y = c.y + dy; s.blockedBy = null; s.stalkT = 0; s.staggerT = 0;
    c.moveAt = g.playT; c.steered = true;   // somebody has the stick
    return { c, s };
  }
  // ---- nobody moves when the camera does
  let { c, s } = stage(170, 30);
  const where = () => JSON.stringify(g.players.map((p) => [p.x, p.y, p.vx, p.vy]));
  const before = where(); d.chaseTick(0.0001);
  check("a man in front and room to run starts the breakaway", !!g.chase);
  check("no player moves when it starts", where() === before);
  const cam0 = d.chaseCam(0), cam1 = d.chaseCam(1);
  const off = Math.max(...g.players.map((p) => { const q = cam0.at(p.x, p.y); return Math.hypot(q.x - (p.x - g.camX), q.y - p.y); }));
  check("the swing starts from the side view to the pixel", off < 0.01, off);
  const up = cam1.at(c.x + 100, c.y), rt = cam1.at(c.x, c.y + 40), me = cam1.at(c.x, c.y);
  check("behind him, downfield is up and the near sideline is right", up.y < me.y && rt.x > me.x);
  let t = 0; while (g.chase && g.chase.v < 1 && t++ < 60) step(16.7);
  check("the swing is quick", t * 0.0167 < 0.45, t);
  check("...and in real time", g.openRate === 1, g.openRate);

  // ---- the right side beats him, the wrong side does not, nothing does not
  function run(dy, pick) {
    const { c, s } = stage(210, dy); let n = 0, held = null, at = 0, got = false, past = false, fast = 0;
    while (g.state === "live" && n++ < 200) {
      if (g.chase && s.staggerT <= 0) fast = Math.max(fast, Math.hypot(s.vx, s.vy) / s.spd);
      const near = s.x > c.x && Math.hypot(s.x - c.x, s.y - c.y) < C.CUT - 20;
      if (pick && !held && near && g.chase) { const away = s.y > c.y ? "a" : "d"; held = pick === "away" ? away : away === "a" ? "d" : "a"; keyHold(held); at = n; }
      if (held && n === at + 5) keyRelease(held);
      if (c.grappledT > 0 && !past) got = true;
      if (s.x < c.x - 20) past = true;
      step(16.7);
    }
    if (held) keyRelease(held);
    return { beat: past && !got,   // by him without a hand on you
      live: g.state === "live", fast };
  }
  const N = 10, set = (pick) => Array.from({ length: N }, (_, i) => run(i % 2 ? 40 : -40, pick)), num = (r, k) => r.filter((x) => x[k]).length;
  const away = set("away"), into = set("into"), none = set(null);
  check("dodging away from him beats him", num(away, "beat") >= 8, num(away, "beat"));
  check("dodging into him does not", num(into, "beat") <= 2, num(into, "beat"));
  check("doing nothing does not", num(none, "beat") === 0, num(none, "beat") + "/" + num(none, "live"));
  const fast = Math.max(...away.concat(into, none).map((r) => r.fast));
  check("no defender gets a speed boost for it", fast < 1.35, fast.toFixed(2));

  // ---- home again
  { const { c } = stage(170, 30); c.moveAt = null; c.steered = false; step(16.7); check("a hands-off run never gets one", !g.chase); }
  let q = stage(170, 30); stepFor(0.5); g.state = "dead"; g.deadT = 3; g.deadNext = () => {}; stepFor(0.4);
  check("the tackle is still seen from behind him", !!g.chase && g.chase.v === 1);
  stepFor(1); check("then the camera goes home", !g.chase);
  q = stage(170, 30); g.drive = "B"; step(16.7);
  check("it is only ever for the player's own runner", !g.chase);
  check("no errors", !g.lastErr, g.lastErr);
  console.log("PASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
}, 250);
