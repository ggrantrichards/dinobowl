// Snow that has to pile up, the snowman, secret codes and teams, the meteor game.
"use strict";
let seed = 12;
Math.random = function () { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const H = require("./harness.js"); const { step, stepFor, key, G } = H;
let pass = 0, fail = 0;
const check = (n, ok, d) => { if (ok) { pass++; console.log("PASS  " + n); } else { fail++; console.log("FAIL  " + n + "  [" + d + "]"); } };
(async () => {
  await new Promise((r) => setTimeout(r, 250));
  const g = G(), d = g.debug; key("Enter"); stepFor(0.5);
  const noErr = (n) => check(n + ": no error", !g.lastErr, g.lastErr);
  const live = () => { g.drive = "A"; g.losYd = 40; g.down = 1; g.toGain = 10; g.patMode = false; g.half = null; g.kick = null; g.deadNext = null; d.enterPlaycall(); key("1"); step(100); let n = 0; while (g.state !== "live" && n++ < 300) { g.banner = null; key(" "); step(16.7); } return g.state === "live"; };

  // ---- codes
  check("nothing is given away", d.secretsOpen().length === 0, "");
  check("a wrong code does nothing", !d.secretCode("BANANA") && d.secretsOpen().length === 0, "");
  for (const [c, ab] of [["pangaea", "LEG"], ["Fossils", "FOS"], ["DRUMSTICK", "CHK"], ["blizzard", "YET"]]) check(c + " opens a team, any case", d.secretCode(c) && d.secretsOpen().includes(ab), "");
  const L = d.roster("LEG"), all = Object.keys(g.rosters).filter((t) => t.length <= 3).flatMap((t) => g.rosters[t].offense);
  check("the All-Legends are the best man at every spot", L.offense[1].ovr >= Math.max(...all.filter((p) => p.role === "RB").map((p) => p.ovr)) - 4 && L.defense.length === 11 && L.oline.length === 5, L.offense.map((p) => p.name).join());
  check("nobody is on it twice", new Set(L.offense.concat(L.defense).map((p) => p.name)).size === L.offense.length + L.defense.length, "");
  g.state = "select"; g.selectFor = "exh"; g.selStep = 0; g.selA = 28; step(); noErr("select with a fifth row");
  key("ArrowDown"); check("arrows reach the secret row", g.selA >= 32, g.selA); step(); key("ArrowUp"); check("...and come back", g.selA < 32, g.selA);
  g.selectFor = "season"; g.selA = 31; key("ArrowRight"); check("a season still has 32 teams", g.selA === 0, g.selA);
  g.mode = "exhibition"; g.szn = null; g.selectFor = "exh";
  for (const [a, b] of [["LEG", "GB"], ["CHI", "FOS"], ["CHK", "YET"]]) {
    d.startGame({ my: a, opp: b }); step(); key("Enter"); step(); key("Enter"); stepFor(0.5);
    check(a + " v " + b + " plays", live(), g.state); check("22 dinos on the field", g.players.length === 22, g.players.length); stepFor(1); noErr(a + " v " + b);
  }

  // ---- snow
  check("the Yetis bring their own weather", g.weather.type === "SNOW", g.weather.type);
  const balls = () => g.parts.filter((p) => p.k === "snowball").length;
  g.quarter = 1; g.clock = 119; live(); g.quarter = 1; g.clock = 119; g.snowCd = 0; key("v");
  check("no snowballs on the opening snap", balls() === 0 && !!g.punchTag, balls() + "");
  check("no snowman yet", d.snowman().stage === 0, d.snowman().stage);
  g.quarter = 2; g.clock = 60; live(); g.quarter = 2; g.clock = 60; g.snowCd = 0; const b0 = balls(); key("v"); check("by halftime there is enough to throw", balls() > b0, balls());
  const st = [1, 2, 3, 4].map((q) => { g.quarter = q; g.clock = 30; return d.snowman().stage; }); check("he is built a ball at a time", st[0] < st[1] && st[1] < st[3] && st[3] === 3, st.join());
  g.quarter = 4; const m = d.snowman(); g.camX = m.x - 400; step(); d.snowballSplat({ x: m.x + 5, y: 76 }); check("a snowball takes his head off, once", g.snowmanHit && !!m.fall, ""); stepFor(1); noErr("snowman");

  // ---- the meteor game
  check("METEOR arms the next game only", d.secretCode("METEOR") && g.meteorNext, ""); d.startGame({ my: "KC", opp: "GB" }); check("...and it starts", g.meteorGame && !g.meteorNext, "");
  step(); key("Enter"); step(); key("Enter"); stepFor(0.3); let warned = false, hit = false, fair = true;
  for (let i = 0; i < 12 && !(warned && hit); i++) { if (!live()) continue; let n = 0; while (g.state === "live" && n++ < 400) { const c0 = g.craters.length, near = g.rocks[0]; if (near) warned = true; step(16.7); if (g.craters.length > c0) { hit = true; if (!warned) fair = false; } } }
  check("every rock is seen before it lands", warned && hit && fair, [warned, hit, fair].join()); noErr("meteors");
  g.meteorGame = false; d.startGame({ my: "KC", opp: "GB" }); check("exhibitions are safe without the code", !g.meteorGame, "");
  console.log("PASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
})();
