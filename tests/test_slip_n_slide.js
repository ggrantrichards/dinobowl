// The Bears' slip-n-slide, 11 September 2022 (owner: "looks nothing like the real sliding").
"use strict";
let a = 5;
Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const H = require("./harness.js"), { step, stepFor, key, G } = H;
let pass = 0, fail = 0;
const check = (n, ok, d) => { ok ? pass++ : fail++; console.log((ok ? "PASS  " : "FAIL  ") + n + (ok ? "" : "  [" + d + "]")); };
setTimeout(() => {
  const g = G(), d = g.debug, YPX = 24;
  for (let i = 0; i < 6; i++) key("Enter"); stepFor(2.6);
  function end(my, rain, sa, sb) {
    Object.assign(g, { my, opp: "SF", drive: "B", losYd: 40, kick: null, half: null, celebrate: null, banner: null, deadNext: null, slidWon: false, quarter: 4, clock: 0 });
    g.weather.type = rain ? "RAIN" : "CLEAR"; g.score.A = sa; g.score.B = sb; g.state = "dead"; d.gameOver();
  }
  const w0 = g.record.w;
  end("CHI", false, 19, 10); check("dry win: straight to the final", g.state === "over", g.state);
  end("CHI", true, 10, 19); check("a loss in the rain: no party", g.state === "over", g.state);
  end("GB", true, 19, 10); check("only the Bears do it", g.state === "over", g.state);
  const w1 = g.record.w;
  end("CHI", true, 19, 10);
  check("Bears win in the rain: they slide before the final", g.state === "dead" && g.celebrate && g.celebrate.win, g.state);
  check("the win is not counted yet", g.record.w === w1, g.record.w);
  const qb = g.celebrate.scorer, men = g.players.filter((e) => e.celebPhase === "run");
  check("the quarterback leads six others", qb.role === "QB" && men.length === 7, men.length);
  check("linemen join in, like the real one", men.some((e) => e.role === "OL"), men.map((e) => e.role).join());
  const down = [], from = new Map(), far = new Map(); let back = 0, apart = 999;
  for (let i = 0; i < 60 * 7; i++) {
    const was = men.map((e) => e.x); step(16.7);
    men.forEach((e, k) => {
      if (e.celebPhase === "slide" && !from.has(e)) { from.set(e, e.x); down.push(e); }
      if (e.celebPhase === "slide") { far.set(e, e.x); if (e.x < was[k] - 0.01) back++; for (const o of men) if (o !== e && o.celebPhase === "slide") apart = Math.min(apart, Math.abs(o.y - e.y)); }
    });
  }
  check("he goes first", down[0] === qb, down.map((e) => e.role).join());
  check("all seven go down", down.length === 7, down.length);
  const yd = down.map((e) => (far.get(e) - from.get(e)) / YPX);
  check("about ten yards each", yd.every((y) => y > 7.5 && y < 11), yd.map((y) => y.toFixed(1)).join());
  check("nobody slides backwards", back === 0, back);
  check("each has a lane to himself", apart >= 25, apart);
  check("they stop inside the end zone", down.every((e) => { const y = far.get(e) / YPX - 10; return y > 100 && y < 110; }), down.map((e) => (far.get(e) / YPX - 10).toFixed(1)).join());
  stepFor(3);
  check("then the final, counted once", g.state === "over" && g.record.w === w1 + 1, g.state + g.record.w);
  check("possession is put back", g.drive === "B" && g.losYd === 40, g.drive + g.losYd);
  end("CHI", true, 19, 10); stepFor(2); key(" "); stepFor(0.2); check("a press skips it", g.state === "over", g.state);
  check("nothing crashed", !g.lastErr, g.lastErr);
  console.log("\nPASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
}, 250);
