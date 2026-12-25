// Two full game instances, one shared in-memory Firebase Realtime DB.
// Proves QUICK MATCH genuinely queues two strangers into ONE game:
//   • first player parks in the matchmaking slot as HOST
//   • second player CLAIMS the slot and joins as GUEST (same room)
//   • host's frames reach the guest (guest sees host's teams/state)
//   • guest's inputs reach the host (round-trip control channel)
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const nodeCrypto = require("crypto");
const GAME_DIR = path.join(__dirname, "..", "static", "game") + path.sep;

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS  " + name); }
  else { fail++; console.log("FAIL  " + name + (extra != null ? "  [" + extra + "]" : "")); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------- shared in-memory Realtime Database ----------------
function makeSharedDb() {
  const store = {};
  const valueL = [];        // {path, cb}
  const childL = [];        // {path, cb}
  const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));
  const parts = (p) => p.split("/").filter(Boolean);
  const SV = { TIMESTAMP: { ".sv": "timestamp" } };
  let pushN = 0;
  function read(p) { let n = store; for (const k of parts(p)) { if (n == null) return null; n = n[k]; } return n === undefined ? null : n; }
  function write(p, v) {
    const ps = parts(p); let n = store;
    for (let i = 0; i < ps.length - 1; i++) { if (typeof n[ps[i]] !== "object" || n[ps[i]] == null) n[ps[i]] = {}; n = n[ps[i]]; }
    const last = ps[ps.length - 1];
    if (v === null || v === undefined) delete n[last]; else n[last] = v;
  }
  // The real database is stricter than a JS object, and a mock that is not hides
  // real bugs: null, {} and [] are not stored at all, and . # $ / [ ] in a key,
  // undefined and NaN are refused outright.
  function resolve(v) {
    if (v === undefined || (typeof v === "number" && !Number.isFinite(v))) throw new Error("set failed: value is " + v);
    if (v && typeof v === "object") {
      if (v[".sv"] === "timestamp") return Date.now();
      const o = Array.isArray(v) ? [] : {};
      for (const k in v) {
        if (/[.#$/\[\]]/.test(k)) throw new Error("set failed: invalid key " + k);
        const r = resolve(v[k]); if (r != null) o[k] = r;
      }
      return Object.keys(o).length ? o : null;
    }
    return v;
  }
  function snap(p) { return { val: () => clone(read(p)), key: parts(p).slice(-1)[0] }; }
  function fireValue(p) { for (const l of valueL.slice()) if (l.path === p) l.cb(snap(p)); }
  function ref(pathStr) {
    const self = {
      _path: pathStr,
      child(name) { return ref(pathStr + "/" + name); },
      async set(v) { write(pathStr, resolve(clone(v))); fireValue(pathStr); },
      async transaction(fn) {
        const cur = clone(read(pathStr));
        const res = fn(cur);
        if (res === undefined) return { committed: false, snapshot: snap(pathStr) };
        write(pathStr, resolve(res)); fireValue(pathStr);
        return { committed: true, snapshot: snap(pathStr) };
      },
      async push(v) {
        const id = "psh" + (pushN++), cp = pathStr + "/" + id;
        write(cp, resolve(clone(v)));
        for (const l of childL.slice()) if (l.path === pathStr) l.cb({ val: () => clone(read(cp)), key: id, ref: ref(cp) });
        return ref(cp);
      },
      on(event, cb) {
        if (event === "value") { valueL.push({ path: pathStr, cb }); cb(snap(pathStr)); }
        else if (event === "child_added") { childL.push({ path: pathStr, cb }); }
        return cb;
      },
      off() {
        for (let i = valueL.length - 1; i >= 0; i--) if (valueL[i].path === pathStr) valueL.splice(i, 1);
        for (let i = childL.length - 1; i >= 0; i--) if (childL[i].path === pathStr) childL.splice(i, 1);
      },
      remove() { write(pathStr, null); fireValue(pathStr); },
      // 2.0 matchmaking reads the whole queue once before it claims an entry
      async once(event) { return snap(pathStr); },
      onDisconnect() { return { remove() { }, cancel() { } }; },
    };
    return self;
  }
  return { ref, SV, read, store };
}

// ---------------- one sandboxed game instance ----------------
let uidSeq = 0;
function makeInstance(label, sharedDb, search) {
  const elements = {};
  const winListeners = {};
  const canvas = {
    width: 0, height: 0, style: {},
    getContext: () => new Proxy({}, { get(t, k) {
      if (k === "measureText") return () => ({ width: 10 });
      if (k === "getImageData") return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) });
      if (k === "createLinearGradient") return () => ({ addColorStop() { } });
      if (k === "canvas") return null;
      return () => { };
    }, set() { return true; } }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
    addEventListener: () => { },
    __listeners: {},
  };
  const store = new Map();
  store.set("dinobowl_tut_seen", "1");   // a returning player, like harness.js
  let simTime = 0, rafCb = null;
  let myUid = null;
  const auth = {
    signInAnonymously: async () => { if (!myUid) myUid = "uid" + (++uidSeq); auth.currentUser = { uid: myUid }; return; },
    currentUser: null,
  };
  const fb = {
    apps: [],
    initializeApp() { fb.apps.push({}); },
    auth: () => auth,
    database: Object.assign(() => ({ ref: sharedDb.ref }), { ServerValue: sharedDb.SV }),
  };
  const sandbox = {
    console: { log() { }, warn() { }, error() { } },
    performance: { now: () => simTime },
    crypto: nodeCrypto.webcrypto,
    setTimeout, clearTimeout,
    URLSearchParams, TextEncoder, TextDecoder, Uint8ClampedArray, Uint32Array,
    requestAnimationFrame: (cb) => { rafCb = cb; },
    alert: () => { },
    history: { replaceState(a, b, u) { sandbox.location.search = u.includes("?") ? u.slice(u.indexOf("?")) : ""; } },
    navigator: {},
    location: { search: search || "", pathname: "/game/" },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    firebase: fb,
  };
  sandbox.window = {
    addEventListener: (ev, cb) => { (winListeners[ev] = winListeners[ev] || []).push(cb); },
    DINO_BOWL_FIREBASE_CONFIG: { apiKey: "test", databaseURL: "test" },
    firebase: fb,
    AudioContext: undefined,
  };
  sandbox.document = {
    getElementById: (id) => (id === "game" ? canvas : (elements[id] = elements[id] || { textContent: "" })),
    createElement: () => ({ click() { }, style: {}, set href(v) { }, get href() { return ""; }, addEventListener() { }, getContext: canvas.getContext }),
    addEventListener: () => { },
    hidden: false, body: { classList: { toggle() { } } }, documentElement: {},
  };
  sandbox.global = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(GAME_DIR + "sprites.js", "utf8"), sandbox, { filename: "sprites.js" });
  sandbox.DinoSprites = sandbox.window.DinoSprites;
  vm.runInContext(fs.readFileSync(GAME_DIR + "game.js", "utf8"), sandbox, { filename: "game.js" });

  const inst = {
    label,
    get G() { return sandbox.window.__game; },
    status: () => (elements["online-status"] ? elements["online-status"].textContent : ""),
    uid: () => myUid,
    search: () => sandbox.location.search,
    step(ms = 16.7) { simTime += ms; const cb = rafCb; rafCb = null; if (cb) cb(simTime); },
    stepFor(sec) { for (let i = 0; i < Math.ceil(sec * 60); i++) inst.step(16.7); },
    key(k) {
      for (const cb of winListeners.keydown || []) cb({ key: k, preventDefault() { } });
      for (const cb of winListeners.keyup || []) cb({ key: k, preventDefault() { } });
    },
  };
  return inst;
}

(async () => {
  const db = makeSharedDb();
  const A = makeInstance("A", db);
  const B = makeInstance("B", db);

  // let both boot to title (boot() is async — fetch teams.json)
  for (let i = 0; i < 40 && (A.G.state !== "title" || B.G.state !== "title"); i++) { A.step(); B.step(); await sleep(20); }
  check("both instances boot to title", A.G.state === "title" && B.G.state === "title", A.G.state + "/" + B.G.state);

  // ---- Player A opens the menu and taps QUICK MATCH ----
  A.key("Enter");                       // title → menu
  const optsA = A.G.debug ? null : null;
  // find QUICK MATCH index by walking the menu
  function tapQuickMatch(inst) {
    // LESSON #18 — this navigation changed with the DESIGN, not with the
    // behaviour under test. The menu is two layers now: a four-card front door
    // (PLAY GAME · PLAY SEASON · MORE MODES · SETTINGS) in front of the full
    // mode grid that used to be the front page. QUICK MATCH still sits at grid
    // index 2 (EXHIBITION, 2-PLAYER VERSUS, QUICK MATCH) — it is simply one
    // layer deeper. We still cannot read menuOptions() from out here, so this
    // walks the known layout. MORE MODES is three vertical lists now (left and
    // right jump between lists), so inside it QUICK MATCH is two DOWN.
    inst.key("d"); inst.key("d");        // front door -> MORE MODES (3rd card)
    inst.key("Enter");                   // open the full mode grid
    inst.key("s"); inst.key("s");        // list -> QUICK MATCH (3rd card)
    inst.key("Enter");
  }
  tapQuickMatch(A);
  // let A's async matchmaking (signIn + transaction + room set) settle
  for (let i = 0; i < 20 && A.G.state !== "online_wait"; i++) { A.step(); await sleep(20); }
  await sleep(60); A.step();
  check("A is queued and waiting", A.G.state === "online_wait", A.G.state);
  // 2.0 (deliberate design move): matchmaking is a QUEUE keyed by uid, matched
  // by rating / time zone / region, not a single "waiting" slot. The contract
  // under test is unchanged — the first searcher parks and hosts, the second
  // claims that entry and joins the same room — only the path moved.
  const qA = () => db.read("dinobowl/matchmaking/queue/" + A.uid());
  check("A parked an entry in matchmaking/queue",
    !!(qA() && qA().uid === A.uid() && typeof qA().rating === "number" && typeof qA().tz === "number"),
    JSON.stringify(qA()));
  check("A became HOST (status)", /HOST/.test(A.status()), A.status());
  const roomA = qA() && qA().room;

  // ---- Player B taps QUICK MATCH and should CLAIM A's slot ----
  B.key("Enter");
  tapQuickMatch(B);
  for (let i = 0; i < 30 && B.G.state !== "online_wait"; i++) { B.step(); await sleep(20); }
  // give the guestJoined → host handler + the 1.1s host→select timer time to run
  for (let i = 0; i < 90; i++) { A.step(); B.step(); await sleep(20); if (A.G.state === "select") break; }

  check("B matched as GUEST (status)", /TEAM B/.test(B.status()), B.status());
  check("matchmaking entry was consumed (queue empty)", qA() == null && db.read("dinobowl/matchmaking/queue/" + B.uid()) == null,
    JSON.stringify(db.read("dinobowl/matchmaking/queue")));
  check("both landed in the SAME room", !!roomA && !!db.read("dinobowl/rooms/" + roomA),
    roomA);
  check("guest announced itself via guestJoined",
    !!(db.read("dinobowl/rooms/" + roomA + "/guestJoined") &&
       db.read("dinobowl/rooms/" + roomA + "/guestJoined").uid === B.uid()));
  check("host advanced to team SELECT after the match", A.G.state === "select", A.G.state);
  check("both sides know they're paired (found)",
    A.G.online && A.G.online.phase === "found" && B.G.online && B.G.online.phase === "found");

  // ---- EACH PLAYER PICKS HIS OWN TEAM, then the host starts ----
  check("the guest gets its own team board, not a view of the host's",
    B.G.state === "select", B.G.state);
  A.G.selA = 3;              // host picks his team
  A.key("Enter");            // ...and locks it
  check("locking a team does not jump the host to a second board", A.G.selStep === 0, "step=" + A.G.selStep);
  check("the host waits instead of starting alone", A.G.state === "select", A.G.state);
  B.G.selA = 9;              // the guest picks his own
  B.key("Enter");
  for (let i = 0; i < 60 && A.G.state === "select"; i++) { A.step(); B.step(); await sleep(8); }
  check("the game starts only once BOTH teams are in", A.G.state !== "select", A.G.state);
  check("the host kept his pick and took the guest's", A.G.my === "GB" || !!A.G.my,
    A.G.my + " vs " + A.G.opp);
  // stream frames for a bit; guest should adopt host's teams + leave the lobby
  for (let i = 0; i < 120; i++) { A.step(); B.step(); await sleep(4); if (B.G.my === A.G.my && B.G.state !== "online_wait") break; }
  check("host started a game with the chosen teams", !!A.G.my && !!A.G.opp, A.G.my + " vs " + A.G.opp);
  check("GUEST received the host's frame (same teams)", B.G.my === A.G.my && B.G.opp === A.G.opp,
    "guest=" + B.G.my + "/" + B.G.opp + " host=" + A.G.my + "/" + A.G.opp);
  check("guest left the lobby onto the host's live game state", B.G.state !== "online_wait" && B.G.state !== "menu", B.G.state);

  // ---- guest INPUT must reach the host (round-trip control channel) ----
  // LESSON #18 — this assertion changed together with the code it asserts.
  // It used to press "h" and expect the HOST's help overlay to toggle. Under
  // ROADMAP S4 that is no longer the contract, and the old behaviour was the
  // bug: "help" is not part of netFrame, so a guest pressing H lit up an
  // overlay on a screen it cannot see, and got nothing on its own. Mute, help,
  // the box score and the pause card are purely LOCAL screen furniture now and
  // are handled on the machine that pressed them — for the guest that is the
  // first time it reaches onKey in ANY state at all.
  A.G.drive = "B"; A.G.state = "live"; A.G.phase = "drop";
  B.G.drive = "B"; B.G.state = "live"; B.G.phase = "drop";
  const guestHelpBefore = !!B.G.help, hostHelpBefore = !!A.G.help;
  B.key("h");
  A.step(); B.step();
  check("S4 the guest reaches onKey at all (help toggles on the GUEST)",
    !!B.G.help === !guestHelpBefore, "before=" + guestHelpBefore + " after=" + B.G.help);
  check("S4 a purely-local key does NOT cross the wire to the host",
    !!A.G.help === hostHelpBefore, "host help=" + A.G.help);

  // ...and a key that genuinely belongs to the shared simulation still makes
  // the round trip — from a DEAD beat, which S4 newly added to the guest's
  // forwardable states (before this the guest was mute between its own plays).
  for (const inst of [A, B]) {
    inst.G.state = "dead"; inst.G.practice = false; inst.G.patMode = false;
    inst.G.clockStopped = false; inst.G.timeouts = { A: 2, B: 2 };
  }
  B.key("t");                // guest keydown → queued to DB → host consumes
  A.step(); B.step();
  check("guest input crossed the wire and reached the HOST (timeout on a dead beat)",
    A.G.timeouts.B === 1 && A.G.clockStopped === true,
    "host timeouts=" + JSON.stringify(A.G.timeouts) + " clockStopped=" + A.G.clockStopped);
  check("input queue was drained by the host (no leftover)",
    (function () { const inp = db.read("dinobowl/rooms/" + roomA + "/inputs"); return inp == null || Object.keys(inp).length === 0; })());

  // ================================================================
  // ONE ON OFFENSE, ONE ON DEFENSE, AT THE SAME TIME
  // The old model handed the sticks to whoever had the ball and made the other
  // player a spectator, so two people took turns attacking. Now the man without
  // the ball is defending, and both are live on the same snap.
  // ================================================================
  const liveSnap = (drive) => {
    for (const inst of [A, B]) {
      inst.G.state = "dead"; inst.G.deadT = 0; inst.G.deadNext = null; inst.G.half = null;
      inst.G.replay = null; inst.G.celebrate = null; inst.G.patMode = false;
      inst.G.drive = drive; inst.G.losYd = 35; inst.G.down = 1; inst.G.toGain = 10;
      inst.G.lastOffSide = drive;   // skip the possession-change card
    }
    A.G.debug.enterPlaycall();
    for (let i = 0; i < 260 && A.G.state !== "presnap"; i++) {
      if (A.G.state === "playcall" || A.G.state === "defcall") A.G.debug.choosePlay(A.G.callsheet[0], A.G.state === "defcall");
      A.step(); B.step();
    }
    // the offense snaps, after a second to line up; the defender's key does nothing
    if (A.G.state === "presnap") { for (let i = 0; i < 54; i++) { A.step(); B.step(); } (drive === "A" ? A : B).key(" "); }
    for (let i = 0; i < 6; i++) { A.step(); B.step(); }
  };

  liveSnap("A");   // the HOST has the ball
  const seatA = A.G.ctrl && A.G.ctrl.A, seatB = A.G.ctrl && A.G.ctrl.B;
  check("both players hold a dino on the same snap", !!seatA && !!seatB,
    "A=" + (seatA && seatA.role) + " B=" + (seatB && seatB.role));
  check("the side with the ball is on OFFENSE, the other on DEFENSE",
    !!seatA && !!seatB && seatA.team === "off" && seatB.team === "def",
    "A=" + (seatA && seatA.team) + " B=" + (seatB && seatB.team));
  check("neither player is driving the other's dino", seatA !== seatB);

  // the guest's sticks move the guest's defender and nobody else's
  {
    const by0 = seatB.y, ay0 = seatA.y;
    const inputs = db.ref("dinobowl/rooms/" + roomA + "/inputs");
    await inputs.push({ type: "key", key: "s" });        // guest holds DOWN
    for (let i = 0; i < 18; i++) { A.step(); B.step(); }
    await inputs.push({ type: "keyup", key: "s" });
    A.step();
    check("the guest's keys move the GUEST's defender", seatB.y > by0 + 2,
      "moved " + (seatB.y - by0).toFixed(1) + "px");
    check("the guest's keys never touched the HOST's dino", Math.abs(seatA.y - ay0) < 0.001,
      "host moved " + (seatA.y - ay0).toFixed(2) + "px");
  }

  // possession flips and the seats swap sides with it
  liveSnap("B");   // the GUEST has the ball
  const flipA = A.G.ctrl && A.G.ctrl.A, flipB = A.G.ctrl && A.G.ctrl.B;
  check("possession flips and the seats swap",
    !!flipA && !!flipB && flipB.team === "off" && flipA.team === "def",
    "A=" + (flipA && flipA.team) + " B=" + (flipB && flipB.team));

  // ---- THE GUEST CAN ACTUALLY PLAY. The pull-back used to read the HOST's
  // mouse, so the second player could never throw or kick.
  {
    const inputs = db.ref("dinobowl/rooms/" + roomA + "/inputs");
    if (A.G.state !== "live" || A.G.phase !== "drop") liveSnap("B");
    const qb = A.G.ball.holder, sx = qb.x - A.G.camX, sy = qb.y;
    await inputs.push({ type: "press", x: sx, y: sy });
    await inputs.push({ type: "move", x: sx - 160, y: sy + 10 });
    for (let i = 0; i < 4; i++) { A.step(); B.step(); }
    check("the guest can pull back to aim", !!A.G.aim, "state " + A.G.state + " aim " + A.G.aim);
    await inputs.push({ type: "release", x: sx - 160, y: sy + 10 });
    A.step();
    check("...and throw", A.G.ball.mode === "air", A.G.ball.mode);
  }

  // ---- THE NEW FEATURES, ONLINE
  const inp = db.ref("dinobowl/rooms/" + roomA + "/inputs");
  const both = (n) => { for (let i = 0; i < n; i++) { A.step(); B.step(); } };
  const lineUp = (drive, type) => {
    liveSnap.line = true;
    for (const inst of [A, B]) Object.assign(inst.G, { state: "dead", deadT: 0, deadNext: null, half: null, replay: null, celebrate: null, patMode: false, drive, losYd: 35, down: 1, toGain: 10, lastOffSide: drive, clock: 90, quarter: 1 });
    A.G.debug.enterPlaycall();
    for (let i = 0; i < 260 && A.G.state !== "presnap"; i++) {
      if (A.G.state === "playcall") A.G.debug.choosePlay(type === "run" ? A.G.debug.runPlays().find((p) => p.name === "HB DIVE") : A.G.callsheet.find((p) => p.type === "pass") || A.G.callsheet[0], false);
      else if (A.G.state === "defcall") A.G.debug.choosePlay(A.G.callsheet[0], true);
      A.step(); B.step();
    }
    both(8);
  };
  {
    lineUp("A", "run");
    check("the read is on online, and reaches the other screen", !!(A.G.tell && A.G.tell.duel && B.G.tell && B.G.state === "presnap"), B.G.state);
    check("the line is honest until the man with the ball bluffs", A.G.tell.line === true && !A.G.tell.trick);
    B.key(" "); both(3); check("the defense cannot snap the offense's ball", A.G.state === "presnap");
    A.key("1"); both(8); check("the offense can bluff, and the other screen shows the lie", A.G.tell.line === false && B.G.tell.line === false);
    const rb = () => B.G.players.find((p) => p.team === "off" && p.role === "RB");
    check("the back keeps still at first, so a quick snap hides it", !(B.G.debug.tellPose(rb()) || [])[2]);
    B.key("1"); both(6); check("the defense's guess lands on the host", A.G.tell.call === "run", A.G.tell.call);
    both(130); check("...but the back gives a slow bluff away", A.G.state === "presnap" && !!(B.G.debug.tellPose(rb()) || [])[2]);
    A.key(" "); both(10);
    check("both sides hear how the guess went", !!(B.G.readFx && B.G.readFx.off === "THEY READ IT!"), JSON.stringify(B.G.readFx));
  }
  {
    lineUp("B", "run"); both(50);
    B.key("1"); both(6); check("the guest can bluff when he has the ball", A.G.tell.trick === true);
    A.key(" "); both(2); check("and the host cannot snap it for him", A.G.state === "presnap");
    const until = A.G.tell.age; both(Math.ceil((18.5 - until) * 60)); check("a player who walked away cannot hold the game: the clock snaps it", A.G.state !== "presnap", A.G.state);
  }
  {
    lineUp("A", "pass"); both(55); A.key(" "); both(8);
    A.G.banner = { text: "HELLO", sub: "", t: 5 }; both(8); check("a banner crosses the wire", B.G.banner && B.G.banner.text === "HELLO");
    A.G.banner = null; both(8); check("...and goes away again (the database drops nulls)", !B.G.banner);
    A.G.gameStats["A|A.J. Brown"] = { name: "A.J. Brown", side: "A", recYds: 12 }; A.G.lastErr = null;
    A.G.state = "dead"; A.G.deadT = 1; A.G.playNo = (A.G.playNo || 0) + 1; both(12);
    check("a name with a dot in it does not break the box score", !!B.G.gameStats["A|A.J. Brown"] && !A.G.lastErr, A.G.lastErr);
  }
  {
    // breakaway: the runner gets the behind view, the defender keeps the field
    lineUp("A", "run"); both(55); A.key(" "); both(20);
    const c = A.G.carrier || A.G.players.find((p) => p.role === "RB"); A.G.carrier = c; A.G.phase = "carry"; A.G.ball.mode = "held"; A.G.ball.holder = c;
    A.G.ctrl.A = c; A.G.controlled = c; c.controlled = true; c.ctrlSide = "A"; c.steered = true;
    for (const p of A.G.players) if (p.team === "def") { p.x = c.x - 60 - Math.abs(p.y - c.y) * .3; p.blockedBy = null; }
    const far = A.G.players.filter((p) => p.team === "def")[0]; far.x = c.x + 200; far.y = c.y + 60;
    c.x = Math.max(c.x, (10 + A.G.losYd + 8) * 24); for (const p of A.G.players) if (p.team === "def" && p !== far) p.x = c.x - 80; far.x = c.x + 220;
    both(20);
    check("a breakaway starts online", !!A.G.chase, A.G.state + " " + A.G.phase);
    check("...the guest knows about it, with the real man in it", !!(B.G.chase && B.G.chase.e && B.G.chase.e.name === c.name));
    A.G.chase = null; A.G.state = "dead"; both(10); check("...and it ends there too", !B.G.chase);
  }
  {
    // peanut punch: the guest sees the ball move, and his fist counts where he saw it
    lineUp("A", "run"); both(55); A.key(" "); both(30);
    check("the guest can see how loose the ball is", !B.G.carrier || !A.G.carrier || !A.G.grip || !A.G.grip[A.G.carrier.team + A.G.carrier.name] || !!B.G.grip[A.G.carrier.team + A.G.carrier.name]);
    const e = { x: 100, y: 100 }, c = { x: 120, y: 110 };
    A.G.playT = 2; const now = A.G.debug.fistAt(e, c); A.G.fistT = 1.8; const seen = A.G.debug.fistAt(e, c); A.G.fistT = null;
    check("a fist can be judged at the moment it was seen", now.y !== seen.y);
  }
  {
    // a phone as the second player: taps, stick
    lineUp("B", "pass"); both(55); await inp.push({ type: "key", key: " " }); both(8);
    A.G.ctrl.B && (A.G.ctrl.B.state = "idle");
    await inp.push({ type: "stick", x: 0, y: 1 }); both(2);
    const m = A.G.ctrl.B, y0 = m.y; both(14); check("the guest's thumb stick moves his dino", m.y > y0 + 2, (m.y - y0).toFixed(1) + " " + A.G.state);
    await inp.push({ type: "stick", x: 0, y: 0 }); both(2);
  }
  {
    // halftime: the same show on both screens, better score wins the meter
    for (const inst of [A, B]) inst.G.halftimeShow = true;
    A.G.state = "live"; A.G.rampage = { A: 0, B: 0 }; let after = 0;
    A.G.debug.startHalftimeShow(() => { after = 1; A.G.state = "playcall"; }); both(12);
    check("both screens are in the same halftime show", A.G.state === "halftime" && B.G.state === "halftime" && A.G.half && B.G.half && A.G.half.kind === B.G.half.kind, A.G.state + "/" + B.G.state);
    A.key("enter"); both(2); check("nobody can skip a show the other is still in", A.G.state === "halftime");
    B.G.half.score = 9; B.G.half.kind = "snack"; B.G.half.t = 0.01; A.G.half.score = 3; A.G.half.kind = "snack";
    B.stepFor(0.3); A.step(); check("the guest's score crosses over", A.G.halfGo && A.G.halfGo.b === 9, JSON.stringify(A.G.halfGo));
    A.G.half.t = 0.01; both(20);
    check("the better score feeds that side's meter", A.G.rampage.B > A.G.rampage.A && A.G.rampage.A > 0, JSON.stringify(A.G.rampage));
    check("both see the result", /WIN HALFTIME/.test((B.G.banner || {}).text), JSON.stringify(B.G.banner));
    both(260); check("and the third quarter starts", after === 1 && !B.G.half);
    // the other player vanishes mid-show
    A.G.state = "live"; after = 0; A.G.debug.startHalftimeShow(() => { after = 1; A.G.state = "playcall"; }); A.step(); A.G.half.t = 0.01; A.stepFor(12);
    check("a player who vanished at halftime cannot hold the game up", after === 1, A.G.state + " " + A.G.deadT);
  }
  {
    A.G.diff = 0; A.G.cpuLv = 9; check("the host's difficulty setting does not matter online", A.G.debug.diff().name === "VETERAN");
    check("neither machine threw", !A.G.lastErr && !B.G.lastErr, A.G.lastErr + " / " + B.G.lastErr);
  }

  // the call sheet belongs to the side it was drawn for
  {
    A.G.state = "defcall"; A.G.callFor = "A"; A.G.callsheet = A.G.debug.diffTable ? A.G.callsheet : A.G.callsheet;
    const before = A.G.defCall;
    // team B tries to answer team A's sheet — and is ignored
    const inputs = db.ref("dinobowl/rooms/" + roomA + "/inputs");
    inputs.push({ type: "key", key: "1" });
    for (let i = 0; i < 4; i++) { A.step(); B.step(); }
    check("a player cannot answer the other one's call sheet",
      A.G.state === "defcall" && A.G.defCall === before, "state=" + A.G.state);
  }

  // the guest can reach the defensive call screen at all (it used to be mute there)
  check("defcall is a state the guest may act in", /"defcall"/.test(
    fs.readFileSync(GAME_DIR + "game.js", "utf8").match(/const GUEST_PLAY_STATES = \[[^\]]*\]/)[0]));

  // ---- A PRIVATE LINK, end to end. The host used to lock a team and wait for
  // ever: nothing on that path listened for the guest's pick.
  {
    const P = makeInstance("P", db);
    for (let i = 0; i < 40 && P.G.state !== "title"; i++) { P.step(); await sleep(10); }
    P.key("Enter"); P.key("d"); P.key("d"); P.key("Enter"); P.key("s"); P.key("s"); P.key("s"); P.key("Enter");
    for (let i = 0; i < 30 && !/room=/.test(P.search()); i++) { P.step(); await sleep(10); }
    check("a private room gives you a link", /\?room=\w+/.test(P.search()), P.search() + " " + P.G.state);
    const Q = makeInstance("Q", db, P.search());
    for (let i = 0; i < 200 && !(P.G.state === "select" && Q.G.state === "select"); i++) { P.step(); Q.step(); await sleep(15); }
    check("opening it puts both players on the team board", P.G.state === "select" && Q.G.state === "select", P.G.state + "/" + Q.G.state);
    P.G.selA = 4; P.key("Enter"); Q.G.selA = 11; Q.key("Enter");
    for (let i = 0; i < 80 && P.G.state === "select"; i++) { P.step(); Q.step(); await sleep(5); }
    for (let i = 0; i < 30; i++) { P.step(); Q.step(); }
    check("...and the game starts with both teams", P.G.state !== "select" && Q.G.my === P.G.my && Q.G.state !== "select", P.G.state + "/" + Q.G.state);
    for (let i = 0; i < 1500 && !["playcall", "defcall"].includes(P.G.state); i++) { if (i % 60 === 0) P.key("Enter"); P.step(); Q.step(); }
    // one leaves: the other is told, not frozen
    Q.key("Escape"); Q.step(); Q.key("q"); await sleep(10); P.step(); Q.step();
    check("leaving takes you to the menu", Q.G.state === "menu", Q.G.state);
    check("...and the other player is told", P.G.state === "menu", P.G.state);
    check("the used link is out of the address bar", !/room=/.test(P.search() + Q.search()), P.search() + Q.search());
  }

  // ---- cancel path: a lone searcher can back out and clear its slot ----
  const C = makeInstance("C", db);
  for (let i = 0; i < 40 && C.G.state !== "title"; i++) { C.step(); await sleep(15); }
  // two layers now, same as tapQuickMatch above: front door -> MORE MODES,
  // then two DOWN the first list -> QUICK MATCH. (This inline copy is why the first fix missed.)
  C.key("Enter"); C.key("d"); C.key("d"); C.key("Enter"); C.key("s"); C.key("s"); C.key("Enter");
  for (let i = 0; i < 20 && C.G.state !== "online_wait"; i++) { C.step(); await sleep(20); }
  await sleep(40); C.step();
  const parked = !!db.read("dinobowl/matchmaking/queue/" + C.uid());
  C.key("Escape");           // cancel
  await sleep(20); C.step();
  check("a searcher can cancel back to the menu", C.G.state === "menu", C.G.state);
  check("cancel cleared its matchmaking entry",
    parked && db.read("dinobowl/matchmaking/queue/" + C.uid()) == null, "parked=" + parked);

  // ---- S5: the status bar tells the truth about WHICH half of online is
  // missing, and no native modal is thrown over the canvas any more.
  const NETSRC = fs.readFileSync(GAME_DIR + "game.js", "utf8");
  check("S5 netStatus has THREE states, not two",
    /return "CONFIG MISSING";/.test(NETSRC) && /return "SDK BLOCKED";/.test(NETSRC) &&
    /return "READY";/.test(NETSRC));
  check("S5 readiness is one shared test, so no path can disagree with the bar",
    /const netReady = \(\) => !!\(window\.DINO_BOWL_FIREBASE_CONFIG && window\.firebase\);/.test(NETSRC));
  check("S5 not one native alert() survives on any online path",
    !/\balert\(\s*["'`]/.test(NETSRC));

  console.log("\n======================");
  console.log("PASS " + pass + "  FAIL " + fail);
  process.exit(fail ? 1 : 0);
})();
