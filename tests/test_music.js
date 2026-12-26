// The soundtrack: written tunes with sections, never a short loop.
"use strict";
let made = [], now = 0;
const param = () => ({ value: 0, setValueAtTime(v, t) { this.value = v; }, linearRampToValueAtTime() { }, exponentialRampToValueAtTime() { } });
const node = (x) => Object.assign({ connect() { }, start() { }, stop() { } }, x);
const H = require("./harness.js"), { step, key, G } = H;
global.window.AudioContext = function () {
  return { state: "running", sampleRate: 8000, destination: {}, get currentTime() { return now; }, resume() { }, suspend() { },
    createGain: () => node({ gain: param() }), createBiquadFilter: () => node({ frequency: param(), Q: param() }), createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }),
    createBufferSource: () => node({}), createDynamicsCompressor: () => node({ threshold: param(), knee: param(), ratio: param() }),
    createOscillator: () => { const o = node({ frequency: param() }); o.start = (t) => made.push({ t, f: o.frequency.value, w: o.type }); return o; } };
};
let pass = 0, fail = 0;
const check = (n, ok, x) => { ok ? pass++ : fail++; console.log((ok ? "PASS  " : "FAIL  ") + n + (ok ? "" : "  [" + x + "]")); };
const PC = { c: 0, "c#": 1, d: 2, "d#": 3, e: 4, f: 5, "f#": 6, g: 7, "g#": 8, a: 9, "a#": 10, b: 11 };
setTimeout(() => {
  const d = G().debug;
  for (const kind of ["game", "menu"]) {
    let total = 0;
    for (const t of d.TUNES[kind]) {
      const bars = d.buildTune(t), secs = bars.length * 240 / t.bpm; total += secs;
      const bad = ["A", "B", "C"].filter((s) => t[s].ch.split(" ").length !== 8 || t[s].lead.split("|").length !== 8 || t[s].lead.split("|").some((b) => b.trim().split(/\s+/).length !== 8));
      check(t.name + ": every section is 8 full bars", !bad.length, bad.join());
      check(t.name + ": every note is a real note", bars.every((b) => b.notes.every((n) => n.f > 0) && b.chord.tones.every((x) => x >= 0)));
      check(t.name + ": over a minute before it comes round", secs > 60, secs.toFixed(0));
      let on = 0, all = 0;
      for (const b of bars) for (const n of b.notes) if (n.at === 0 || n.at === 8) { all++; if (b.chord.tones.some((x) => x % 12 === PC[n.name.slice(0, -1)])) on++; }
      check(t.name + ": the strong beats sit on the chord", on / all > 0.75, on + "/" + all);
      check(t.name + ": the melody rests somewhere", bars.some((b) => !/[Ll]/.test(b.who)));
    }
    check(kind + ": minutes of music, not seconds", total > (kind === "game" ? 480 : 240), total.toFixed(0));
    const n = d.TUNES[kind].length, seq = Array.from({ length: n * 6 }, () => d.nextTune(kind).name);
    check(kind + ": all of them play before any repeats, and never twice running", seq.every((s, i) => !i || s !== seq[i - 1]) && Array.from({ length: 6 }, (_, i) => new Set(seq.slice(i * n, i * n + n)).size).every((k) => k === n), seq.join());
  }
  // run the real scheduler on a fake clock: 5 minutes of a game
  const timers = [], real = global.setTimeout; global.setTimeout = (f) => { timers.push(f); return timers.length; };
  d.ensureAC(); d.stopMusic(); timers.length = 0; made = []; const t0 = now;
  d.playSong("game");
  while (now - t0 < 300) { now += 0.09; const f = timers.pop(); if (f) f(); }
  global.setTimeout = real;
  check("it plays", made.length > 1000, made.length);
  const starts = made.map((m) => m.t - t0).sort((a, b) => a - b); let gap = 0; starts.forEach((t, i) => { if (i) gap = Math.max(gap, t - starts[i - 1]); });
  check("it takes a breath between tunes and never stalls", gap > 2.5 && gap < 6, gap.toFixed(1));
  // the same four bars again and again was the complaint
  const lead = made.filter((m) => m.f > 250).map((m) => Math.round(m.f)), seen = {}; for (let i = 0; i + 12 <= lead.length; i++) { const k = lead.slice(i, i + 12).join(); seen[k] = (seen[k] || 0) + 1; }
  const most = Math.max(...Object.values(seen)); check("no phrase comes back more than 12 times in five minutes", most <= 12, most);
  now += 60; made = []; const late = timers.pop(); if (late) { global.setTimeout = () => 0; late(); global.setTimeout = real; }
  check("a tab that slept does not dump its backlog", made.length < 40, made.length);
  check("no errors", !G().lastErr, G().lastErr);
  console.log("\nPASS " + pass + "  FAIL " + fail); process.exit(fail ? 1 : 0);
}, 250);
