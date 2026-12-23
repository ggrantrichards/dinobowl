/* DINO BOWL — 8-bit pixel art engine.
 * Every position is its own dinosaur species:
 *   QB  Troodon           (slender, big brainy eye)
 *   RB  Carnotaurus       (bull build, brow horns)
 *   FB  Pachycephalosaurus(bone dome)
 *   WR  Velociraptor      (sleek, feather-tipped tail)
 *   TE  Deinocheirus      (huge catching arms)
 *   OL  Triceratops       (frill + horns, wide)
 *   DT  Stegosaurus       (back plates, low + immovable)
 *   ED  Allosaurus        (brow ridges, lean rusher)
 *   LB  Spinosaurus       (sail, long snout)
 *   CB  Deinonychus       (sickle claw)
 *   S   Quetzalcoatlus    (pterosaur — can SOAR)
 *   + T-rex rampage form, small pterodactyl flyers
 *
 * Palette chars: b body / d body-dark / l belly / p species accent
 *                j jersey (team primary) / h helmet (team secondary)
 *                w white / k eye / . empty
 */
(function () {
  "use strict";

  const SPECIES = {};

  // ---- QB: Troodon --------------------------------------------------------
  SPECIES.troodon = {
    body: ["#3aa06b", "#256b47", "#a8d9b0"], accent: "#e8d44d",
    frames: [
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkkb..",
        "..........bbbb..",
        "..........bdb...",
        ".......jbbbb....",
        "...jjjjjjjbb....",
        ".ddjjjjjjjb.....",
        "dd..jjjjjb......",
        "....blllb.......",
        "....bb..bb......",
        "...bb....bb.....",
        "...b......b.....",
        "..db.......db...",
        "................",
      ],
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkkb..",
        "..........bbbb..",
        "..........bdb...",
        ".......jbbbb....",
        "...jjjjjjjbb....",
        ".ddjjjjjjjb.....",
        "dd..jjjjjb......",
        "....blllb.......",
        ".....bb.bb......",
        "....bb...b......",
        ".....b..bb......",
        "....bd..bd......",
        "................",
      ],
    ],
  };

  // ---- RB: Carnotaurus ----------------------------------------------------
  SPECIES.carno = {
    body: ["#a8552e", "#6e341a", "#dba379"], accent: "#4a2412",
    frames: [
      [
        "................",
        ".........p..p...",
        ".........hhhh...",
        "........hhhhhh..",
        "........hbkbb...",
        ".........bbbbb..",
        ".........bdd....",
        "....jjjjbbbb....",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjb....",
        "dd..bllllbb.....",
        "....bbb.bb......",
        "...bbb...bb.....",
        "...bb.....bb....",
        "..dbb.....dbb...",
        "................",
      ],
      [
        "................",
        ".........p..p...",
        ".........hhhh...",
        "........hhhhhh..",
        "........hbkbb...",
        ".........bbbbb..",
        ".........bdd....",
        "....jjjjbbbb....",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjb....",
        "dd..bllllbb.....",
        "....bb.bbb......",
        "....bb...bb.....",
        ".....bb...b.....",
        "....dbb...bd....",
        "................",
      ],
    ],
  };

  // ---- FB: Pachycephalosaurus --------------------------------------------
  SPECIES.pachy = {
    body: ["#7c8a4a", "#525e2c", "#c2cf96"], accent: "#e3d7b8",
    frames: [
      [
        "................",
        ".........ppp....",
        "........pppppp..",
        "........hbkbb...",
        ".........bbbb...",
        ".........bdb....",
        "....jjjjbbb.....",
        "..jjjjjjjjb.....",
        ".ddjjjjjjjb.....",
        "dd..blllbb......",
        "....bbb.bb......",
        "....bb...bb.....",
        "....b.....b.....",
        "...db.....db....",
        "................",
        "................",
      ],
      [
        "................",
        ".........ppp....",
        "........pppppp..",
        "........hbkbb...",
        ".........bbbb...",
        ".........bdb....",
        "....jjjjbbb.....",
        "..jjjjjjjjb.....",
        ".ddjjjjjjjb.....",
        "dd..blllbb......",
        "....bb.bbb......",
        ".....bb..bb.....",
        ".....b....b.....",
        "....db....db....",
        "................",
        "................",
      ],
    ],
  };

  // ---- WR: Velociraptor ---------------------------------------------------
  SPECIES.veloci = {
    body: ["#3e9b4f", "#2a6e37", "#a8d97f"], accent: "#e07840",
    frames: [
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkbb..",
        "..........bbbbb.",
        "..........bdb...",
        ".......jbbbb....",
        "..jjjjjjjjbb....",
        ".pdjjjjjjjjb....",
        "pd.jjjjjjjb.....",
        "....blllbb......",
        "....bb..bb......",
        "...bb....bb.....",
        "...b......bb....",
        "..db.......db...",
        "................",
      ],
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkbb..",
        "..........bbbbb.",
        "..........bdb...",
        ".......jbbbb....",
        "..jjjjjjjjbb....",
        ".pdjjjjjjjjb....",
        "pd.jjjjjjjb.....",
        "....blllbb......",
        ".....bb.bb......",
        "....bb...b......",
        ".....b...bb.....",
        "....bd....bd....",
        "................",
      ],
    ],
  };

  // ---- TE: Deinocheirus (those arms) --------------------------------------
  SPECIES.deino = {
    body: ["#c98a3e", "#8a5a22", "#ecd3a3"], accent: "#f4f6f1",
    frames: [
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkbbb.",
        "..........bbbbb.",
        "..........bdb...",
        ".....ddbbbb.....",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjbbb..",
        "dd.jjjjjjjb.pp..",
        "....blllbb......",
        "....bb..bb......",
        "...bb....bb.....",
        "...b......bb....",
        "..db.......db...",
        "................",
      ],
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkbbb.",
        "..........bbbbb.",
        "..........bdb...",
        ".....ddbbbb.....",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjbbb..",
        "dd.jjjjjjjb.pp..",
        "....blllbb......",
        ".....bb.bb......",
        "....bb...b......",
        ".....b...bb.....",
        "....bd....bd....",
        "................",
      ],
    ],
  };

  // ---- OL: Triceratops ----------------------------------------------------
  SPECIES.trike = {
    body: ["#7a8a99", "#54616e", "#b9c6d2"], accent: "#e8e3d0",
    frames: [
      [
        "................",
        "...........pp...",
        "..........dpp...",
        ".......hhhdbb...",
        "......hhhhbbbp..",
        "..jjjjhhbbbkb...",
        ".jjjjjjjbbbb....",
        "djjjjjjjjbb.....",
        "ddjjjjjjjjb.....",
        ".dblllllbbb.....",
        "..bbb..bbb......",
        "..bb....bb......",
        "..bb....bb......",
        "..db....db......",
        "................",
        "................",
      ],
      [
        "................",
        "...........pp...",
        "..........dpp...",
        ".......hhhdbb...",
        "......hhhhbbbp..",
        "..jjjjhhbbbkb...",
        ".jjjjjjjbbbb....",
        "djjjjjjjjbb.....",
        "ddjjjjjjjjb.....",
        ".dblllllbbb.....",
        "..bbb..bbb......",
        "...bb..bb.......",
        "...bb..bb.......",
        "...bd..bd.......",
        "................",
        "................",
      ],
    ],
  };

  // ---- DT: Stegosaurus ----------------------------------------------------
  SPECIES.stego = {
    body: ["#5e7d4a", "#3d5530", "#a9c48d"], accent: "#d98f3e",
    frames: [
      [
        "................",
        ".....p...p......",
        "....ppp.ppp.....",
        "..p.ppppppp.....",
        ".ppdbbbbbbbb....",
        "p.dbbbbbbbbbhh..",
        ".ddjjjjjjjbbhbk.",
        ".djjjjjjjjjbbb..",
        ".dbllllllbbb....",
        "..bbb..bbb......",
        "..bb....bb......",
        "..bb....bb......",
        "..db....db......",
        "................",
        "................",
        "................",
      ],
      [
        "................",
        ".....p...p......",
        "....ppp.ppp.....",
        "..p.ppppppp.....",
        ".ppdbbbbbbbb....",
        "p.dbbbbbbbbbhh..",
        ".ddjjjjjjjbbhbk.",
        ".djjjjjjjjjbbb..",
        ".dbllllllbbb....",
        "..bbb..bbb......",
        "...bb..bb.......",
        "...bb..bb.......",
        "...bd..bd.......",
        "................",
        "................",
        "................",
      ],
    ],
  };

  // ---- EDGE: Allosaurus ---------------------------------------------------
  SPECIES.allo = {
    body: ["#b3703b", "#7a4620", "#e3b586"], accent: "#8a2f1d",
    frames: [
      [
        "................",
        ".........phhh...",
        "........hhhhhh..",
        "........hbkbbb..",
        ".........bbbbbb.",
        ".........bdwd...",
        ".........bb.....",
        "....jjjjbbbb....",
        "..jjjjjjjbbd....",
        ".ddjjjjjjjb.....",
        "dd..blllbb......",
        "....bbb.bb......",
        "...bbb...bb.....",
        "...bb.....bb....",
        "..dbb.....dbb...",
        "................",
      ],
      [
        "................",
        ".........phhh...",
        "........hhhhhh..",
        "........hbkbbb..",
        ".........bbbbbb.",
        ".........bdwd...",
        ".........bb.....",
        "....jjjjbbbb....",
        "..jjjjjjjbbd....",
        ".ddjjjjjjjb.....",
        "dd..blllbb......",
        "....bb.bbb......",
        "....bb...bb.....",
        ".....bb...b.....",
        "....dbb...bd....",
        "................",
      ],
    ],
  };

  // ---- LB: Spinosaurus (sail) ---------------------------------------------
  SPECIES.spino = {
    body: ["#3d7d85", "#265158", "#9cc8cd"], accent: "#d96a3e",
    frames: [
      [
        "................",
        "....ppp.........",
        "...ppppp........",
        "..ppppppp.hhhh..",
        "..ppppppphhhhhh.",
        "...bbbbbbhbkbbbb",
        "....jjjjbbbbdd..",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjb....",
        "dd.jjjjjjjb.....",
        "....blllbb......",
        "....bbb.bb......",
        "...bbb...bb.....",
        "...bb.....bb....",
        "..dbb.....dbb...",
        "................",
      ],
      [
        "................",
        "....ppp.........",
        "...ppppp........",
        "..ppppppp.hhhh..",
        "..ppppppphhhhhh.",
        "...bbbbbbhbkbbbb",
        "....jjjjbbbbdd..",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjb....",
        "dd.jjjjjjjb.....",
        "....blllbb......",
        "....bb.bbb......",
        "....bb...bb.....",
        ".....bb...b.....",
        "....dbb...bd....",
        "................",
      ],
    ],
  };

  // ---- CB: Deinonychus (sickle claw) --------------------------------------
  SPECIES.deinony = {
    body: ["#2f7d52", "#1d5236", "#8fc9a5"], accent: "#e8d44d",
    frames: [
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkbb..",
        "..........bbbbb.",
        "..........bdb...",
        ".......jbbbb....",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjb....",
        "dd.jjjjjjjb.....",
        "....blllbb......",
        "....bb..bb......",
        "...bpb...bb.....",
        "...b......bpb...",
        "..db.......db...",
        "................",
      ],
      [
        "................",
        "..........hhhh..",
        ".........hhhhhh.",
        ".........hbkbb..",
        "..........bbbbb.",
        "..........bdb...",
        ".......jbbbb....",
        "..jjjjjjjjbb....",
        ".ddjjjjjjjjb....",
        "dd.jjjjjjjb.....",
        "....blllbb......",
        ".....bb.bb......",
        "....bpb..b......",
        ".....b...bpb....",
        "....bd....bd....",
        "................",
      ],
    ],
  };

  // ---- S: Quetzalcoatlus (frames 0-1 ground, 2-3 soaring) ------------------
  SPECIES.quetz = {
    body: ["#d9c9a3", "#a08c62", "#f2ead2"], accent: "#c94f3e",
    frames: [
      [
        "................",
        "..........pp....",
        ".........phhh...",
        ".........hhbbbbb",
        "..........bkb...",
        ".....dd...bb....",
        "....ddddjbb.....",
        "...ddjjjjbb.....",
        "..ddjjjjjbb.....",
        ".dd.jjjjbb......",
        "....bb..bb......",
        "....b....b......",
        "...db....db.....",
        "................",
        "................",
        "................",
      ],
      [
        "................",
        "..........pp....",
        ".........phhh...",
        ".........hhbbbbb",
        "..........bkb...",
        ".....dd...bb....",
        "....ddddjbb.....",
        "...ddjjjjbb.....",
        "..ddjjjjjbb.....",
        ".dd.jjjjbb......",
        "....bb..bb......",
        ".....b..b.......",
        "....bd..db......",
        "................",
        "................",
        "................",
      ],
      [
        "................",
        "..dd........dd..",
        "..ddd......ddd..",
        "...ddd....ddd...",
        "....dddjjddd....",
        "......jjjjpp....",
        ".....bbjjhhh....",
        "......bbbbbbbbb.",
        ".......bkb......",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
      ],
      [
        "................",
        "................",
        "................",
        "....ddd..ddd....",
        "..dddddjjddddd..",
        "..dd..jjjjpp.dd.",
        ".....bbjjhhh....",
        "......bbbbbbbbb.",
        ".......bkb......",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
      ],
    ],
  };

  // ---- T-rex (rampage + ambient) ------------------------------------------
  SPECIES.trex = {
    body: ["#8a6f3c", "#5f4a24", "#cdb27a"], accent: "#f4f6f1",
    frames: [
      [
        "................",
        ".........hhhh...",
        "........hhhhhh..",
        "........hbkbbb..",
        ".........bbbbbb.",
        ".........bdwdw..",
        ".........bb.....",
        "....jjjjbbbb....",
        "..jjjjjjjbbw....",
        ".ddjjjjjjjb.....",
        "dd..blllbb......",
        "....bbb.bb......",
        "...bbb...bb.....",
        "...bb.....bb....",
        "..dbb.....dbb...",
        "................",
      ],
      [
        "................",
        ".........hhhh...",
        "........hhhhhh..",
        "........hbkbbb..",
        ".........bbbbbb.",
        ".........bdwdw..",
        ".........bb.....",
        "....jjjjbbbb....",
        "..jjjjjjjbbw....",
        ".ddjjjjjjjb.....",
        "dd..blllbb......",
        "....bb.bbb......",
        "....bb...bb.....",
        ".....bb...b.....",
        "....dbb...bd....",
        "................",
      ],
    ],
  };

  // ---- ambient flyer -------------------------------------------------------
  SPECIES.ptero = {
    body: ["#c98f4a", "#8f5f2a", "#e8c99a"], accent: "#8f5f2a",
    frames: [
      [
        "................",
        "..bb.......bb...",
        "..bbb.....bbb...",
        "...bbb...bbb....",
        "....bbbbbbb.....",
        "......bbbkbb....",
        ".......bb..bbb..",
        "................",
      ],
      [
        "................",
        "................",
        "................",
        "....bbbbbbb.....",
        "..bbbbbbbkbb....",
        "..bb...bb..bbb..",
        "................",
        "................",
      ],
    ],
  };

  // -------------------------------------------------------------------------
  // 4-FRAME WALK CYCLES + IDLE MAPS (load-time map authoring)
  // -------------------------------------------------------------------------
  // The shipped species maps carried two walk frames whose only difference
  // was the leg rows, so a stride flipped like a strobe instead of reading as
  // a gait.  At load, every grounded species is expanded to the classic
  // 4-beat cycle — contact-A / pass-up / contact-B / pass-down — with the
  // body bounce and tail sway BAKED INTO the maps themselves: the painted
  // pixels, the collision masks derived from them, and the renderer always
  // agree.  Every map keeps its original 16-column width and row count, so
  // buildSpecies yields identical w/h and the packs stay drop-in compatible.
  // Quetzalcoatlus is deliberately NOT expanded — its 2-ground + 2-flight
  // sheet layout is pinned by the soar contract — and the ambient ptero
  // keeps its simple 2-frame flap.
  function walkRowEmpty(row) { return !/[^.]/.test(row); }
  function walkBlankRow(map) { return ".".repeat(map[0].length); }
  function walkShiftUp(map) {
    // Pass-up frame: the whole body block rises one row into the blank top
    // row.  If a species has no blank headroom the art is left untouched.
    if (!walkRowEmpty(map[0])) return map;
    return map.slice(1).concat([walkBlankRow(map)]);
  }
  function walkShiftDown(map) {
    // Low-slung species (trike/stego/pachy) bob the other way, dropping into
    // their blank bottom rows instead.
    if (!walkRowEmpty(map[map.length - 1])) return map;
    return [walkBlankRow(map)].concat(map.slice(0, -1));
  }
  function walkTailTip(map, dy) {
    // The tail tip is the sprite's leftmost painted column; nudging only
    // that column gives the cycle a 1px tail sway (and the idle its breath
    // counter-sway) without disturbing the body block.
    const cells = map.map((row) => row.split(""));
    let tip = -1;
    for (let x = 0; x < cells[0].length && tip < 0; x++) {
      for (let y = 0; y < cells.length; y++) if (cells[y][x] !== ".") { tip = x; break; }
    }
    if (tip < 0) return map;
    const moved = [];
    for (let y = 0; y < cells.length; y++) {
      if (cells[y][tip] !== ".") { moved.push([y, cells[y][tip]]); cells[y][tip] = "."; }
    }
    for (const [y, glyph] of moved) {
      const ny = Math.max(0, Math.min(cells.length - 1, y + dy));
      cells[cells[ny][tip] === "." ? ny : y][tip] = glyph;
    }
    return cells.map((row) => row.join(""));
  }
  function walkMirrorLegs(map, legTop, legBottom) {
    // Contact-B: exchange the leg columns about the hip line so the opposite
    // stride leads.  The hip row itself is symmetric in every species map,
    // which keeps the mirrored legs socketed under the same belly pixels;
    // asymmetric detail (foot shading, sickle claws) genuinely swaps sides.
    const hip = map[legTop];
    let minX = Infinity, maxX = -1;
    for (let x = 0; x < hip.length; x++) {
      if (hip[x] !== ".") { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
    }
    if (maxX < 0) return map;
    const axis = minX + maxX;
    const out = map.slice();
    for (let y = legTop; y <= legBottom; y++) {
      const row = map[y], mirrored = Array(row.length).fill(".");
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ".") continue;
        const mx = axis - x;
        if (mx >= 0 && mx < row.length) mirrored[mx] = row[x];
      }
      out[y] = mirrored.join("");
    }
    return out;
  }
  function walkHeadNudge(map, cfg) {
    // On the pass frame the head leads the stride by 1px.  Species with a
    // clean, separate head block shift the whole block forward; sail/frill
    // species whose head rows share body pixels move only the eye, and the
    // guard below turns that into a no-op when the eye has no room.
    if (cfg.head) {
      const out = map.slice();
      for (let y = cfg.head[0]; y <= cfg.head[1]; y++) {
        const row = map[y];
        if (row[row.length - 1] === ".") out[y] = "." + row.slice(0, -1);
      }
      return out;
    }
    return map.map((row) => {
      const k = row.indexOf("k");
      if (k < 0 || k + 1 >= row.length || row[k + 1] === ".") return row;
      const swapped = row.split("");
      swapped[k] = swapped[k + 1]; swapped[k + 1] = "k";
      return swapped.join("");
    });
  }
  // legs: [top row, bottom row] of the stride pixels.  head: rows of a clean
  // head-only block (nudged 1px forward on the pass frame) — omitted for
  // species whose head rows share sail/frill/jersey pixels (eye nudge only).
  // bob: which blank rows absorb the pass-frame body shift.
  const WALK_EXPAND = {
    troodon: { legs: [11, 14], head: [1, 4], bob: "up" },
    carno:   { legs: [11, 14], head: [1, 5], bob: "up" },
    pachy:   { legs: [10, 13], head: [1, 4], bob: "down" },
    veloci:  { legs: [11, 14], head: [1, 4], bob: "up" },
    deino:   { legs: [11, 14], head: [1, 4], bob: "up" },
    trike:   { legs: [10, 13], bob: "down" },
    stego:   { legs: [9, 12], bob: "down" },
    allo:    { legs: [11, 14], head: [1, 5], bob: "up" },
    spino:   { legs: [11, 14], bob: "up" },
    deinony: { legs: [11, 14], head: [1, 4], bob: "up" },
    trex:    { legs: [11, 14], head: [1, 5], bob: "up" },
  };
  const IDLE_MAPS = {};
  function buildIdleMaps(stand, legTop) {
    // [stand, breath, blink].  The stand is the planted gathered stance; the
    // breath drops the chest/body block one row onto the planted hips (the
    // legs never move) and lifts the tail tip; the blink swaps the eye pixel
    // for body colour.  The gameplay selector uses this pack only while a
    // dino is standing still, so presnap formations breathe instead of
    // jittering their walk legs.
    const settled = [walkBlankRow(stand)];
    for (let y = 1; y < legTop; y++) settled.push(stand[y - 1]);
    const seam = stand[legTop].split("");
    const above = stand[legTop - 1];
    for (let x = 0; x < seam.length; x++) {
      if (seam[x] === "." && above[x] !== ".") seam[x] = above[x];
    }
    settled.push(seam.join(""));
    for (let y = legTop + 1; y < stand.length; y++) settled.push(stand[y]);
    return [stand, walkTailTip(settled, -1), stand.map((row) => row.replace(/k/g, "b"))];
  }
  for (const key of Object.keys(WALK_EXPAND)) {
    const cfg = WALK_EXPAND[key];
    const spec = SPECIES[key];
    const contactA = spec.frames[0], gathered = spec.frames[1];
    const nudged = walkHeadNudge(gathered, cfg);
    // Pass frames gather the legs (the original frame 1) and carry the bob:
    // body up one row with the tail tip leading an extra pixel, then back to
    // baseline with the tail tip dropped — a 2-beat bounce and tail sway.
    const passUp = cfg.bob === "up"
      ? walkTailTip(walkShiftUp(nudged), -1)
      : walkTailTip(nudged, -1);
    const contactB = walkMirrorLegs(contactA, cfg.legs[0], cfg.legs[1]);
    const passDown = cfg.bob === "up"
      ? walkTailTip(gathered, 1)
      : walkTailTip(walkShiftDown(gathered), 1);
    spec.frames = [contactA, passUp, contactB, passDown];
    IDLE_MAPS[key] = buildIdleMaps(gathered, cfg.legs[0]);
  }
  // The safety still gets an idle stance, authored read-only from its first
  // folded-wing ground frame's gathered sibling; quetz walk frames themselves
  // stay untouched.
  IDLE_MAPS.quetz = buildIdleMaps(SPECIES.quetz.frames[1], 10);

  // -------------------------------------------------------------------------
  function drawMap(ctx, map, pal, scale, ox, oy) {
    for (let y = 0; y < map.length; y++) {
      const row = map[y];
      for (let x = 0; x < row.length; x++) {
        const c = pal[row[x]];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
      }
    }
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    return c;
  }

  // =========================================================================
  // THE PAINTER — every dinosaur on screen is drawn here
  // =========================================================================
  // The 16x16 maps above stay the source of truth for POSE and COLLISION: the
  // walk cycle, all thirteen action packs, the opaque-pixel masks and the ball
  // anchors still come from them untouched. What is painted is a real animal
  // posed over that map: rigOf() reads where the head, torso, feet and tail
  // tip sit in a cel, and paintDino() builds a body with muscle, jaws, claws
  // and a uniform through those points. `u` is pixels per map cell: 2 on the
  // field (32px), 4 or more for the big menu art.
  const mix = (a, b, t) => {
    const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), p = n(a), q = n(b);
    return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join("");
  };
  const RAMPS = {};
  // shadow leans blue, light leans warm: flat black/white mixes look muddy
  const rampOf = (c) => RAMPS[c] || (RAMPS[c] = [mix(c, "#0c0a22", .55), mix(c, "#141032", .26), c, mix(c, "#fff6d8", .32)]);
  // hs head size, sl/sd snout length and depth, neck radii, body half-length and
  // radii, leg and tail thickness, arm reach, eye size
  const DNA = {
    troodon: { hs: .95, sl: 2.6, sd: .85, neck: 1.05, len: 1.9, r: 1.75, leg: 1.0, tail: 1.05, arm: 2.1, eye: 1.25, bands: 1, quill: 1 },
    carno: { hs: 1.05, sl: 2.3, sd: 1.35, neck: 1.5, len: 2.1, r: 2.15, leg: 1.25, tail: 1.45, arm: 1.0, eye: .9, spots: 1 },
    pachy: { hs: 1.05, sl: 1.9, sd: 1.0, neck: 1.25, len: 2.0, r: 2.0, leg: 1.1, tail: 1.2, arm: 1.6, eye: 1, spots: 1 },
    veloci: { hs: .92, sl: 3.0, sd: .75, neck: 1.0, len: 2.0, r: 1.65, leg: 1.0, tail: .95, arm: 2.2, eye: 1, bands: 1, quill: 1 },
    deino: { hs: .98, sl: 3.0, sd: .8, neck: 1.2, len: 2.1, r: 2.05, leg: 1.15, tail: 1.2, arm: 3.4, eye: 1, bands: 1 },
    trike: { hs: 1.15, sl: 2.3, sd: 1.2, neck: 1.7, len: 2.6, r: 2.45, leg: 1.2, tail: 1.2, arm: 0, eye: .9, quad: 1 },
    stego: { hs: .85, sl: 2.0, sd: .8, neck: 1.2, len: 2.7, r: 2.45, leg: 1.2, tail: 1.3, arm: 0, eye: .85, quad: 1 },
    allo: { hs: 1.05, sl: 3.0, sd: 1.1, neck: 1.35, len: 2.0, r: 1.95, leg: 1.2, tail: 1.35, arm: 1.9, eye: .9, bands: 1, teeth: 1 },
    spino: { hs: .98, sl: 3.9, sd: .72, neck: 1.35, len: 2.1, r: 2.0, leg: 1.2, tail: 1.45, arm: 2.0, eye: .9, bands: 1, teeth: 1 },
    deinony: { hs: .95, sl: 2.7, sd: .85, neck: 1.1, len: 2.0, r: 1.75, leg: 1.05, tail: 1.0, arm: 2.2, eye: 1, bands: 1, quill: 1 },
    quetz: { hs: .85, sl: 4.6, sd: .62, neck: .8, len: 1.6, r: 1.6, leg: .75, tail: .6, arm: 0, eye: 1, wing: 1 },
    trex: { hs: 1.25, sl: 2.9, sd: 1.45, neck: 1.6, len: 2.1, r: 2.2, leg: 1.35, tail: 1.6, arm: .8, eye: .85, bands: 1, teeth: 1 },
  };
  function rigOf(map, key) {
    const pts = { h: [], j: [], k: [], p: [], body: [] };
    map.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = row[x]; if (c === ".") continue; (pts[c] || pts.body).push([x + .5, y + .5]); if ("bdlp".includes(c)) pts.body.push([x + .5, y + .5]); } });
    const mean = (a) => a.length ? { x: a.reduce((s, p) => s + p[0], 0) / a.length, y: a.reduce((s, p) => s + p[1], 0) / a.length } : null;
    const T = mean(pts.j) || mean(pts.body) || { x: 6, y: 8 };
    const eye = mean(pts.k), hat = mean(pts.h);
    let H;
    if (key === "pachy") H = eye ? { x: eye.x + .6, y: eye.y - .4 } : hat;
    else if (key === "trike") H = eye ? { x: eye.x - .8, y: eye.y - .4 } : hat && { x: hat.x + 2, y: hat.y + .6 };
    else if (key === "stego") H = eye ? { x: eye.x - 1.2, y: eye.y - .5 } : hat;
    else H = hat ? { x: hat.x - .1, y: hat.y + .25 } : eye;
    H = H || { x: T.x + 5, y: T.y - 4 };
    const jx0 = Math.min(...pts.j.map((p) => p[0]), T.x), jy1 = Math.max(...pts.j.map((p) => p[1]), T.y);
    let tail = null;
    for (const p of pts.body) if (p[0] < jx0 && p[1] < jy1 + 2.1 && (!tail || p[0] < tail.x)) tail = { x: p[0], y: p[1] };
    // feet: the lowest leg cells either side of the hips
    const legs = pts.body.filter((p) => p[1] > jy1 + 1), low = Math.max(...legs.map((p) => p[1]), 0);
    const mid = T.x + .3, foot = (side) => {
      const c = legs.filter((p) => (p[0] < mid) === (side < 0));
      if (!c.length) return null;
      const y = Math.max(...c.map((p) => p[1])), r = c.filter((p) => p[1] === y);
      return { x: r.reduce((s, p) => s + p[0], 0) / r.length, y: y + .1 };
    };
    return { T, H, tail, feet: [foot(-1), foot(1)], low };
  }
  const RIG0 = {};
  function restRig(key) { return RIG0[key] || (RIG0[key] = rigOf(SPECIES[key].frames[0], key)); }

  // ---- raster: hard pixels, four tones a colour, light from the upper left
  function easel(w, h, u, scale) {
    const col = new Array(w * h).fill(null), grp = new Int16Array(w * h), k = u * scale, ox = 8 * u * (1 - scale), oy = 15 * u * (1 - scale);
    let gid = 0;
    const X = (x) => x * k + ox, Y = (y) => y * k + oy;
    const area = (x0, y0, x1, y1, fn) => {
      const a = Math.max(0, Math.floor(X(x0))), b = Math.min(w - 1, Math.ceil(X(x1))), c = Math.max(0, Math.floor(Y(y0))), d = Math.min(h - 1, Math.ceil(Y(y1)));
      for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
        const v = fn((px + .5 - ox) / k, (py + .5 - oy) / k, px, py);
        if (v) { col[py * w + px] = v; grp[py * w + px] = gid; }
      }
    };
    const tone = (r, s) => typeof r === "string" ? r : r[s > .42 ? 3 : s > -.3 ? 2 : s > -.74 ? 1 : 0];
    const E = {
      u,
      part() { gid++; },
      // a tapered limb
      cap(x0, y0, r0, x1, y1, r1, c, o) {
        const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-6;
        area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
          const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = r0 + (r1 - r0) * t;
          const nx = (x - x0 - dx * t) / r, ny = (y - y0 - dy * t) / r;
          if (nx * nx + ny * ny > 1) return null;
          const s = -.35 * nx - .94 * ny;
          if (o && o.bands && ((t * o.bands + (o.off || 0)) % 1) < .42 && s > -.35) return tone(o.ink, s);
          return tone(c, s + (o && o.lift || 0));
        });
      },
      ell(x, y, rx, ry, c, o) {
        const a = o && o.a || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
        area(x - m, y - m, x + m, y + m, (px, py) => {
          const lx = ((px - x) * ca + (py - y) * sa) / rx, ly = (-(px - x) * sa + (py - y) * ca) / ry;
          if (lx * lx + ly * ly > 1 || (o && o.clip && !o.clip(lx, ly))) return null;
          return tone(c, -.35 * lx - .94 * ly + (o && o.lift || 0));
        });
      },
      poly(p, c, s) {
        const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
        area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
          let on = false;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++)
            if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on;
          return on ? tone(c, s === undefined ? 0 : s) : null;
        });
      },
      // at least one whole pixel, whatever the scale
      dot(x, y, r, c) {
        const n = Math.max(1, Math.round(r * 2 * k)), a = Math.round(X(x) - n / 2), b = Math.round(Y(y) - n / 2);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (a + i >= 0 && a + i < w && b + j >= 0 && b + j < h) { col[(b + j) * w + a + i] = c; grp[(b + j) * w + a + i] = gid; }
      },
      line(x0, y0, x1, y1, c, r) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * k) + 1; for (let i = 0; i <= n; i++) E.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r || .1, c); },
      finish(ctx) {
        const out = col.slice(), INK2 = "#0b0f1a";
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (!col[i]) {
            if ((x && col[i - 1]) || (x < w - 1 && col[i + 1]) || (y && col[i - w]) || (y < h - 1 && col[i + w])) out[i] = INK2;
          } else if (u >= 3) {   // a limb laid over the body casts a crisp edge on it
            const g = grp[i];
            if ((y && col[i - w] && grp[i - w] > g) || (x && col[i - 1] && grp[i - 1] > g)) out[i] = mix(col[i], INK2, .5);
          }
        }
        for (let y = 0; y < h; y++) for (let x = 0; x < w;) {
          const c = out[y * w + x]; let e = x + 1;
          while (e < w && out[y * w + e] === c) e++;
          if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, e - x, 1); }
          x = e;
        }
      },
    };
    return E;
  }

  // o: {key, jersey, helmet, skin:[b,d,l,accent], feats:[], small, legend, rampage, fi, blink, hand, action}
  function paintDino(ctx, map, w, h, u, o) {
    const D = DNA[o.key], R = o.rig || rigOf(map, o.key), R0 = restRig(o.key);
    const E = easel(w, h, u, o.small ? .78 : .93), big = u >= 4;
    const [sb, sd, sl, sp] = o.skin, B = rampOf(sb), DK = rampOf(sd), L = rampOf(sl), A = rampOf(sp), J = rampOf(o.jersey), HM = rampOf(o.helmet);
    const claw = o.legend ? rampOf("#ffd23f") : rampOf("#efe6cf"), far = B.map((c) => mix(c, "#0c0a22", .34));
    const has = (f) => o.feats && o.feats.includes(f);
    // A body lying on the turf is fatter than the cells it was folded into:
    // rest it ON the ground line instead of letting the cel crop its belly.
    const { T, H } = R, down = !D.quad && (o.action === "prone" || (o.action === "tackled" && o.fi >= 3));
    const drop = T.y + D.r * 1.05 + .5 - 15.4, sink = down ? drop : Math.max(0, drop);
    const laid = down || sink > 0;
    if (down) R.feet = [null, null];
    T.y -= sink; H.y = Math.min(H.y - sink, 15.6 - 1.9 * D.hs);
    if (R.tail) R.tail.y = Math.min(R.tail.y - sink, 15);
    // how far the head has swung from the standing pose tells us the pitch
    const ang = (r) => Math.atan2(r.H.y - r.T.y, r.H.x - r.T.x);
    let swing = ang(R) - ang(R0);
    if (swing > Math.PI) swing -= 2 * Math.PI; if (swing < -Math.PI) swing += 2 * Math.PI;
    swing = Math.max(-1.1, Math.min(1.1, swing));
    const flying = o.flying;
    const ha = swing * .8 + (D.quad ? .18 : 0), ta = (D.quad ? 0 : -.2) + swing * .5;
    const ax = Math.cos(ta), ay = Math.sin(ta);
    const hip = { x: T.x - ax * D.len * .6, y: T.y - ay * D.len * .6 + .35 }, chest = { x: T.x + ax * D.len * .8, y: T.y + ay * D.len * .8 - .1 };
    const hx = (x, y) => H.x + (x * Math.cos(ha) - y * Math.sin(ha)) * D.hs, hy = (x, y) => H.y + (x * Math.sin(ha) + y * Math.cos(ha)) * D.hs;
    const hd = (x, y) => [hx(x, y), hy(x, y)];
    const low = Math.max(R.low, T.y + 3.2);

    // ---- wings-open flight has its own body plan
    if (flying) {
      const up = map[1].includes("d"), wy = up ? 1.4 : 6.2, my = up ? 3.2 : 3.4;
      for (const s of [-1, 1]) {
        E.part();
        E.poly([[T.x + s * .4, T.y - .6], [T.x + s * 4.2, my], [T.x + s * 7.4, wy], [T.x + s * 5.2, my + 2.4], [T.x + s * 3, T.y + 1.2], [T.x + s * .6, T.y + 1.6]], DK, s < 0 ? .2 : -.1);
        E.cap(T.x + s * .4, T.y - .5, .55, T.x + s * 4.2, my, .4, B); E.cap(T.x + s * 4.2, my, .4, T.x + s * 7.3, wy, .2, B);
        if (big) for (const q of [.35, .65]) E.line(T.x + s * (1 + 3 * q), T.y - (T.y - my) * q, T.x + s * (2 + 3.4 * q), T.y + 1 - 1 * q, DK[0]);
      }
      E.part(); E.cap(T.x - 2.6, T.y + 1.6, .5, T.x + .4, T.y, 1.35, B); E.cap(T.x - 1, T.y + .6, 1.2, T.x + 1, T.y - .1, 1.3, J);
      E.part(); E.cap(T.x + 1, T.y, .8, H.x, H.y, .7, B);
      beakHead(); return E.finish(ctx);
    }

    // ---- tail
    const tip = R.tail || { x: hip.x - 4, y: hip.y + .6 }, tb = { x: hip.x - .4, y: hip.y - .35 }, tm = { x: (tb.x + tip.x) / 2, y: (tb.y + tip.y) / 2 - .55 };
    const bands = D.bands ? { bands: 3, ink: DK, off: .2 } : null;
    E.part();
    if (o.key === "stego") for (const q of [0, .9]) { E.cap(tip.x + q, tip.y, .3, tip.x + q - .7, tip.y - 1.7, .12, claw); }
    E.cap(tb.x, tb.y, D.tail * 1.15, tm.x, tm.y, D.tail * .78, B, bands); E.cap(tm.x, tm.y, D.tail * .78, tip.x - .1, tip.y, D.quill ? .3 : .36, B, bands);
    if (D.quill) for (const [q, r] of [[0, .5], [.55, .42], [1.1, .34]]) E.cap(tip.x + q + .6, tip.y - .1, r, tip.x + q - .5, tip.y - .75 + q * .3, .14, A);
    if (o.key === "deino") E.poly([[tip.x + .8, tip.y - .3], [tip.x - .6, tip.y - 1.3], [tip.x - .7, tip.y + .8]], A, .2);

    // ---- legs
    const nearI = o.near === undefined ? 1 : o.near;
    const leg = (hp, f, ramp, near) => {
      E.part();
      const r = D.leg * (near ? 1 : .9);
      if (!f && laid) {   // face down: legs kicked out behind
        const slim = D.quill ? 1.3 : 1, back = near ? 0 : 1, kx = Math.max(2.4, hp.x - 2.2 + back * .5), ky = hp.y + .5 - back * 1.5, fx = Math.max(1.9, hp.x - 4.6 + back * .4), fy = hp.y + .7 - back * 2.3;
        E.cap(hp.x, hp.y - back * .5, slim * r * 1.75, kx, ky, slim * r * 1.15, ramp); E.cap(kx, ky, slim * r * 1.0, fx, fy, slim * r * .75, ramp); E.cap(fx, fy, r * .6, fx - .5, fy - .9, r * .45, ramp);
        for (const [cx2, cy2] of [[-.9, -1.4], [-.2, -1.5], [-1.1, -.7]]) E.dot(fx + cx2, fy + cy2, .24, claw[2]);
        if (o.key === "veloci" || o.key === "deinony") E.cap(fx, fy - .7, .34, fx + .9, fy - 1.9, .2, claw); return;
      }
      if (!f) {   // tucked under him: dive, hop, soar
        E.cap(hp.x, hp.y, r * 1.35, hp.x - .6, hp.y + 1.7, r * .8, ramp); E.cap(hp.x - .6, hp.y + 1.7, r * .7, hp.x - 2.2, hp.y + 2.1, r * .45, ramp); return;
      }
      const span = f.y - hp.y, lean = Math.max(-3.4, Math.min(3.4, f.x - hp.x));
      if (D.quad) {
        E.cap(hp.x, hp.y, r * 1.25, hp.x + lean * .6, hp.y + span * .55, r * .92, ramp); E.cap(hp.x + lean * .6, hp.y + span * .55, r * .9, f.x, f.y - .55, r * .85, ramp);
        for (const q of [-.5, .1, .7]) E.dot(f.x + q * r, f.y + .05, .24, claw[2]);
        return;
      }
      // digitigrade: thigh forward, shank back, up on the toes
      const kn = { x: hp.x + lean * .42 + 1.0, y: hp.y + span * .42 }, an = { x: f.x - .75, y: f.y - Math.max(.5, Math.min(1.5, span * .28)) };
      E.cap(hp.x, hp.y, r * 1.5, kn.x, kn.y, r * .82, ramp, near && D.bands && big ? { bands: 2, ink: DK, off: .55 } : null);
      E.cap(kn.x, kn.y, r * .78, an.x, an.y, r * .46, ramp);
      E.cap(an.x, an.y, r * .44, f.x, f.y - .1, r * .42, ramp);
      E.cap(f.x - .1, f.y, .4, f.x + 1.15, f.y + .05, .34, ramp);
      const cc = has("nails") ? "#ff5fb0" : claw[2];
      E.dot(f.x + 1.5, f.y + .15, .2, cc); if (big) E.dot(f.x + .7, f.y + .25, .16, cc);
      if (o.key === "deinony" || o.key === "veloci") E.cap(f.x + .2, f.y - .3, .26, f.x + .85, f.y - 1.0, .12, o.key === "deinony" ? A : claw);
    };
    // the maps splay their feet to read at 16px; a real stride is tighter
    const ground = (f) => f && f.y > T.y + 2.2 ? { x: D.quad ? f.x : hip.x + .5 + (f.x - hip.x - .5) * .74, y: f.y } : null;
    const feet = R.feet.map(ground);
    if (D.quad) {
      const rear = { x: hip.x - .3, y: hip.y + .7 }, front = { x: chest.x + .2, y: chest.y + 1 }, d = (f, q) => f && { x: f.x + q, y: f.y };
      const l = feet[0] || { x: rear.x, y: low }, r = feet[1] || { x: front.x, y: low };
      leg({ x: rear.x + .9, y: rear.y - .1 }, d(l, 1.5), far, false); leg({ x: front.x + .7, y: front.y - .1 }, d(r, 1.3), far, false);
      bodyMass();
      leg(rear, d(l, -.1), B, true); leg(front, d(r, -.5), B, true);
    } else {
      leg({ x: hip.x + .5, y: hip.y + .3 }, feet[1 - nearI], far, false);
      if (D.arm) arm(false);
      bodyMass();
      leg({ x: hip.x, y: hip.y + .45 }, feet[nearI], B, true);
    }

    function bodyMass() {
      E.part();
      if (o.key === "spino") {   // the sail, ribbed, rising off the spine
        const p = [], n = 7;
        for (let i = 0; i <= n; i++) { const q = i / n; p.push([hip.x - .6 + q * (chest.x - hip.x + 1.4), T.y - 1.4 - Math.sin(q * Math.PI) * 4.1]); }
        E.poly([[hip.x - .7, hip.y], ...p, [chest.x + .8, chest.y]], A, .1);
        for (let i = 1; i < n; i++) E.line(p[i][0], p[i][1] + .3, p[i][0] - .1, T.y - 1.2, A[1], .1);
        for (const q of p.slice(1, -1)) E.dot(q[0], q[1] + .2, .2, A[3]);
      }
      if (o.key === "stego") for (const [q, s] of [[-.25, .9], [.08, 1.35], [.45, 1.6], [.82, 1.3], [1.12, .85]]) {
        const px = hip.x + q * (chest.x - hip.x), py = T.y - 1.9;
        E.poly([[px - .85 * s * .8, py + .6], [px - .7 * s, py - 1.1 * s], [px, py - 2.2 * s], [px + .7 * s, py - 1.1 * s], [px + .85 * s * .8, py + .6]], A, q > .3 ? .2 : 0);
        E.line(px, py - 1.8 * s, px, py + .2, A[1], .1);
      }
      E.part();
      E.cap(hip.x - .2, hip.y, D.r * .92, chest.x, chest.y + .3, D.r * .98, B);
      E.cap(hip.x + .4, hip.y + .75, D.r * .62, chest.x + .1, chest.y + 1.0, D.r * .66, L, { lift: .1 });
      if (D.spots && big) for (const [q, y] of [[-.9, -.9], [-1.5, -.1], [-.6, .3]]) E.ell(hip.x + q + .3, hip.y + y, .36, .3, DK);
      // cape hangs behind the jersey line
      if (has("cape")) E.poly([[chest.x - .2, chest.y - 1.6], [hip.x - 2.4, hip.y - .9], [hip.x - 2.9, hip.y + 1.8], [hip.x - .4, hip.y + .8]], rampOf("#c22032"), .1);
      // ---- neck: thick at the shoulder, up into the helmet
      E.part();
      const nb = { x: chest.x + .5, y: chest.y - .35 }, nm = { x: (nb.x + H.x) / 2 + .35, y: (nb.y + H.y) / 2 + .35 };
      E.cap(nb.x, nb.y, D.neck * 1.45, nm.x, nm.y, D.neck * 1.12, B); E.cap(nm.x, nm.y, D.neck * 1.12, H.x - .1, H.y + .5, D.neck, B);
      if (D.quad ? false : big) E.cap(nb.x + .8, nb.y + .35, D.neck * .7, nm.x + .7, nm.y + .2, D.neck * .5, L);
      if (has("bandana")) E.cap(nm.x - .9, nm.y + .3, .55, nm.x + 1, nm.y + .5, .5, rampOf("#e23b2e"));
      // ---- jersey over shoulder pads, with a trimmed hem and sleeve
      E.part();
      const j0 = { x: hip.x + .75, y: hip.y - .2 };
      E.cap(j0.x, j0.y, D.r * .98, chest.x + .1, chest.y + .15, D.r * 1.06, J);
      E.cap(j0.x - D.r * .28, j0.y - D.r * .86, .26, j0.x - D.r * .3, j0.y + D.r * .8, .26, HM);
      E.ell(chest.x + .25, chest.y - .55, D.r * .82, D.r * .72, J, { lift: .22 });
      E.cap(chest.x - .5, chest.y + D.r * .05, .2, chest.x + 1.15, chest.y + D.r * .02, .2, HM);
      if (big) {   // number 8: the one digit that survives being mirrored
        const nx = (j0.x + chest.x) / 2 - .2, ny = T.y - .6, c = lumOf(o.jersey) > 150 ? "#141a26" : "#f4f6f1";
        for (const y of [0, .8, 1.6]) E.line(nx, ny + y, nx + .75, ny + y, c, .13);
        for (const x of [0, .75]) E.line(nx + x, ny, nx + x, ny + 1.6, c, .13);
      }
      if (has("chain") || has("lei")) {
        const c = has("lei") ? ["#ff5fb0", "#ffd23f", "#ff9ad0"] : ["#ffd23f", "#fff2b0", "#e0a91c"];
        for (let i = 0; i <= 6; i++) { const q = i / 6; E.dot(nb.x - 1.3 + q * 2.9, nb.y + .1 + Math.sin(q * Math.PI) * 1.7, has("lei") ? .34 : .22, c[i % 3]); }
        if (has("chain")) { E.dot(nb.x + .15, nb.y + 2.3, .5, "#ffd23f"); E.dot(nb.x + .15, nb.y + 2.3, .2, "#b8790c"); }
      }
      if (has("towel")) E.poly([[hip.x + .3, hip.y + .9], [hip.x + 1.3, hip.y + .9], [hip.x + 1.2, hip.y + 3.2], [hip.x + .2, hip.y + 3]], rampOf("#f4f6f1"), 0);
      if (D.wing) {   // folded wing along the flank
        E.part();
        E.poly([[chest.x + .3, chest.y - .6], [hip.x - 1.6, hip.y - 1.5], [hip.x - 3, hip.y + 1], [hip.x + .4, hip.y + 1.1]], DK, 0);
        E.cap(chest.x + .4, chest.y - .3, .5, hip.x - 1.5, hip.y - 1.4, .36, B); E.cap(hip.x - 1.5, hip.y - 1.4, .36, hip.x - 3, hip.y + 1, .16, B);
      }
    }

    // ---- arms
    function arm(near) {
      E.part();
      const ramp = near ? B : far, s = { x: chest.x + (near ? .55 : 1), y: chest.y + .55 }, r = o.key === "deino" ? .62 : D.arm < 1.2 ? .42 : .52;
      let hnd = { x: s.x + D.arm * .72, y: s.y + D.arm * .62 };
      if (o.hand) {
        const dx = o.hand.x - s.x, dy = o.hand.y - s.y, L2 = Math.hypot(dx, dy) || 1, mx = Math.max(D.arm + 1.6, 3), q = Math.min(1, mx / L2);
        hnd = { x: s.x + dx * q - (near ? 0 : .3), y: s.y + dy * q + (near ? 0 : .3) };
      } else if (has("bigarm") && near) hnd = { x: s.x + 2.5, y: s.y - 1.5 };
      const flex = has("bigarm") && near && !o.hand, el = flex ? { x: s.x + 2.0, y: s.y + .95 } : { x: (s.x + hnd.x) / 2 - .5, y: (s.y + hnd.y) / 2 + .75 }, bulk = has("bigarm") ? 1.55 : 1;
      E.cap(s.x, s.y, r * 1.2 * bulk, el.x, el.y, r * .95 * bulk, ramp); E.cap(el.x, el.y, r * .9 * bulk, hnd.x, hnd.y, r * .8, ramp);
      if (near && has("sleeve")) E.cap(el.x, el.y, r * 1.02, hnd.x - .2, hnd.y, r * .9, rampOf("#f4f6f1"));
      if (near && has("wristband")) E.cap((el.x + hnd.x * 2) / 3 - .2, (el.y + hnd.y * 2) / 3 - .3, .34, (el.x + hnd.x * 2) / 3 + .1, (el.y + hnd.y * 2) / 3 + .3, .34, rampOf("#ffd23f"));
      if (D.quill) for (const q of [0, .5, 1]) E.cap(el.x - .1 + q * .7, el.y + .3, .3, el.x - .9 + q * .7, el.y + 1.2, .1, A);
      const cc = has("nails") ? "#ff5fb0" : claw[2], cl = o.key === "deino" ? .95 : .5;
      for (const q of [-.35, .05, .45]) E.line(hnd.x + .2, hnd.y + q * .8, hnd.x + .2 + cl, hnd.y + q + .15, cc, .11);
      if (near && has("clipboard")) { E.poly([[hnd.x - .7, hnd.y - .5], [hnd.x + 1.3, hnd.y - .7], [hnd.x + 1.5, hnd.y + 1.7], [hnd.x - .5, hnd.y + 1.9]], rampOf("#d9b77a"), 0); for (const q of [.1, .7, 1.2]) E.line(hnd.x - .2, hnd.y + q, hnd.x + 1, hnd.y + q - .1, "#5a4a30", .1); E.dot(hnd.x + .3, hnd.y - .6, .3, "#8892a0"); }
      if (near && has("lefty") && !o.hand) { E.ell(hnd.x + .5, hnd.y - .5, 1.05, .68, rampOf("#8f4c20"), { a: -.4 }); E.line(hnd.x + .1, hnd.y - .5, hnd.x + .9, hnd.y - .8, "#f4f6f1", .1); }
    }
    if (D.arm) arm(true);

    // ---- head
    if (D.wing) beakHead(); else head();
    function eyeAt(x, y) {
      const [ex, ey] = hd(x, y), r = .5 * D.eye * D.hs;
      if (o.blink) { E.line(ex - r, ey, ex + r, ey, sd, .13); return; }
      const iris = o.rampage ? "#ff2222" : o.legend ? "#ffb020" : "#fdfdf4";
      E.dot(ex, ey, r + (big ? .06 : 0), iris); E.dot(ex + r * .42, ey + .04, Math.max(.2, r * .56), "#0b0f1a");
      if (big) { E.dot(ex + r * .2, ey - r * .4, .1, "#ffffff"); E.line(ex - r * 1.1, ey - r * 1.15, ex + r * 1.2, ey - r * .75, sd, .13); }
    }
    function head() {
      const s = D.hs, len = D.sl, dep = D.sd;
      if (o.key === "trike") {   // frill first: it stands behind the skull
        E.part();
        const [fx, fy] = hd(-1.5, -1.1);
        E.ell(fx, fy, 2.5 * s, 3.0 * s, HM, { a: ha - .35 }); E.ell(fx + .2, fy + .1, 1.8 * s, 2.25 * s, B, { a: ha - .35, lift: -.2 });
        for (let i = 0; i < 6; i++) { const q = -2.6 + i * .52 + ha; E.dot(fx + Math.cos(q - .35) * 2.5 * s, fy + Math.sin(q - .35) * 3 * s, .26, A[3]); }
      }
      E.part();
      // jaw, mouth, skull, snout
      const open = o.action === "tackle" || o.action === "celebrate" || o.action === "stiff" || o.rampage ? .55 : 0;
      E.cap(...hd(.2, 1.25), .8 * s, ...hd(len - .35, 1.05 + dep * .55 + open), .38 * s, L);
      E.cap(...hd(.6, .95), .5 * s, ...hd(len, .75 + dep * .45 + open * .4), .26 * s, open ? "#7a1626" : DK[0]);
      E.ell(...hd(-.1, .2), 1.95 * s, 1.75 * s, B, { a: ha });
      E.cap(...hd(.5, .45), 1.15 * s, ...hd(len, .55), dep * .62 * s, B);
      if (o.key === "deino") E.ell(...hd(len + .1, .75), .95 * s, .5 * s, A.map((c) => mix(c, sb, .45)), { a: ha });
      if (o.key === "trike") E.cap(...hd(len - .2, .6), .8 * s, ...hd(len + .75, 1.5), .22 * s, A);
      if (D.teeth) for (let i = 0; i < 4; i++) E.dot(...hd(1.2 + i * (len - 1.1) / 3.4, .72 + dep * .55), .16, "#fffdf0");
      E.dot(...hd(len + .1, .3), .13, sd);
      if (has("goldtooth")) E.dot(...hd(len - .5, .8 + dep * .5), .26, "#ffd23f");
      if (has("beard")) { E.part(); E.poly([hd(.3, 1.7), hd(len - .2, 1.5 + dep * .5), hd(len - 1, 3.1), hd(.9, 3.0)], rampOf(o.key === "troodon" ? "#d6d9de" : "#3b2a20"), .1); }
      if (has("warpaint")) for (const q of [.9, 1.5]) E.line(...hd(q, .8), ...hd(q + .25, 1.5), "#e23b2e", .15);
      if (has("scar")) { E.line(...hd(.4, -.5), ...hd(1.6, 1.3), "#ffd9d0", .12); }
      if (has("eyeblack")) E.line(...hd(.75, .95), ...hd(1.65, .85), "#0b0f1a", .2);
      // helmet: a shell over the crown and cheek, open at the face
      E.part();
      if (o.key === "pachy") {
        E.ell(...hd(-.25, .1), 1.95 * s, 1.55 * s, HM, { a: ha, clip: (x, y) => x < .3 || y < -.3 });
        E.ell(...hd(-.2, -1.1), 1.75 * s, 1.35 * s, A, { a: ha, clip: (x, y) => y < .45 });
        for (const q of [-1.7, -1.1, 1.2]) E.dot(...hd(q, -.45), .24, A[3]);
      } else {
        const r = o.key === "trike" ? 1.5 : 2.12;
        E.ell(...hd(-.35, -.2), r * s, r * .95 * s, HM, { a: ha, clip: (x, y) => x < .28 || y < -.32 });
        const st = lumOf(o.helmet) > 150 ? rampOf(o.jersey === o.helmet ? "#26303c" : o.jersey) : rampOf("#f4f6f1");
        E.cap(...hd(-2.0, -.75), .2, ...hd(-.7, -1.95), .24, st); E.cap(...hd(-.7, -1.95), .24, ...hd(.75, -1.75), .2, st);
        if (big) { E.dot(...hd(-.9, .55), .3, HM[0]); }
      }
      // face mask
      if (o.key !== "trike" && !has("beard")) { const m = big ? "#c9d2dc" : "#dfe5ea"; E.line(...hd(.35, .95), ...hd(1.75, 1.45), m, .12); if (big) { E.line(...hd(.2, 1.55), ...hd(1.6, 2.05), m, .12); E.line(...hd(1.75, 1.45), ...hd(1.6, 2.05), m, .12); } }
      eyeAt(.95, .1);
      // what makes each species itself
      if (o.key === "carno") for (const [a, b] of [[-.1, -.35], [1.15, 1.75]]) E.cap(...hd(a, -1.55), .48, ...hd(b, -3.1), .16, A.map((c) => mix(c, "#efe0c0", .55)));
      if (o.key === "allo") { E.cap(...hd(.6, -.75), .36, ...hd(1.9, -.45), .22, A); E.poly([hd(.2, -1.5), hd(.7, -2.7), hd(1.3, -1.2)], A, .2); }
      if (o.key === "trex") E.cap(...hd(.55, -.7), .32, ...hd(1.7, -.45), .22, DK);
      if (o.key === "trike") for (const [a, b, c, d, r] of big ? [[.1, -1, 1.7, -3.2, .4], [.9, -.7, 2.9, -2.7, .4], [2.2, -.1, 2.9, -1.3, .3]] : [[.6, -.9, 2.4, -3, .34], [2.2, 0, 2.9, -1.1, .3]]) E.cap(...hd(a, b), r, ...hd(c, d), .12, A);
      if (D.quill && !has("mohawk") && !has("dreads") && !has("hair") && !has("cheese")) for (const [x, y] of [[-2, -.7], [-2.3, .1], [-2.1, .9]]) E.cap(...hd(x, y), .34, ...hd(x - 1.0, y - .25), .1, A);
      gear();
    }
    function beakHead() {
      const s = D.hs;
      E.part();
      E.poly([hd(-1.2, -.6), hd(-2.9, -2.1), hd(.6, -1.5)], A, .1);
      E.cap(...hd(.4, .75), .6 * s, ...hd(D.sl - .3, 1.15), .12, L); E.cap(...hd(.4, .35), .85 * s, ...hd(D.sl, .75), .14, rampOf(mix(sp, "#ffd98a", .55)));
      E.ell(...hd(-.1, .1), 1.7 * s, 1.5 * s, B, { a: ha });
      E.part(); E.ell(...hd(-.4, -.2), 1.8 * s, 1.6 * s, HM, { a: ha, clip: (x, y) => x < .25 || y < -.3 });
      eyeAt(.85, .1); gear();
    }
    // ---- signature looks: worn on THIS head, in THIS pose
    function gear() {
      if (!o.feats || !o.feats.length) return;
      E.part();
      if (has("headband")) { E.cap(...hd(-2.3, -.35), .42, ...hd(1.5, -.95), .42, rampOf("#ff2d2d")); E.cap(...hd(-2.3, -.3), .34, ...hd(-3.6, .7), .2, rampOf("#ff2d2d")); E.cap(...hd(-2.3, -.3), .3, ...hd(-3.4, -.5), .16, rampOf("#c81414")); }
      if (has("visor") || has("goldvisor")) { const c = has("goldvisor") ? "#ffb52e" : "#3d6fb0"; E.poly([hd(.1, -.85), hd(1.85, -.7), hd(1.95, .65), hd(.3, .75)], rampOf(c), 0); E.line(...hd(.5, -.45), ...hd(1.2, -.4), "#dff2ff", .16); }
      if (has("shades")) { E.poly([hd(.2, -.45), hd(2.1, -.35), hd(1.95, .6), hd(.45, .6)], "#0a0a0f"); E.line(...hd(-1.4, -.35), ...hd(.3, -.3), "#0a0a0f", .16); E.dot(...hd(.85, -.1), .16, "#8ec7ff"); }
      if (has("cheese")) { E.part(); E.poly([hd(-2.7, -1.2), hd(1.9, -1.35), hd(2.1, -2.4), hd(-1.6, -3.3)], rampOf("#ffd23f"), .1); for (const [x, y, r] of [[-1.3, -1.8, .34], [.2, -2.1, .28], [1.2, -1.75, .26]]) E.dot(...hd(x, y), r, "#d99a12"); }
      if (has("hair")) { for (const [a, b, c, d] of [[-1.7, -.6, -3.2, 1.3], [-1.6, .2, -2.9, 2.5], [-1.2, .8, -2.1, 3.3]]) E.cap(...hd(a, b), .62, ...hd(c, d), .22, rampOf("#ffdc7a")); E.cap(...hd(-1.4, -1.5), .4, ...hd(.9, -1.7), .3, rampOf("#ffdc7a")); }
      if (has("mohawk")) for (let i = 0; i < 5; i++) E.poly([hd(-2 + i * .7, -1.1 - Math.min(i, 3) * .28), hd(-2.1 + i * .7, -2.6 - Math.sin(i * .8) * .5), hd(-1.1 + i * .7, -1.4 - Math.min(i, 3) * .25)], rampOf(o.legend ? "#ff3b2f" : "#3a2414"), .2);
      if (has("dreads")) for (const [a, b, c, d] of [[-1.9, -.3, -2.8, 2.3], [-1.4, .3, -2.0, 3.0], [-.8, .7, -1.1, 3.1], [-2.1, -.8, -3.4, 1.2]]) { E.cap(...hd(a, b), .36, ...hd(c, d), .24, rampOf("#3a251a")); E.dot(...hd(c, d), .2, "#ffd23f"); }
      if (has("spikes")) for (let i = 0; i < 4; i++) E.poly([hd(-2.1 + i * .95, -1.0 - Math.min(i, 2) * .35), hd(-2.2 + i * 1.0, -2.8 - (i % 3 ? .4 : 0)), hd(-1.2 + i * .95, -1.35 - Math.min(i, 2) * .25)], rampOf("#d8dde4"), .2);
      if (has("crown")) { E.poly([hd(-1.7, -1.3), hd(-1.9, -3.1), hd(-1, -2.2), hd(-.4, -3.4), hd(.2, -2.2), hd(1.1, -3.1), hd(1, -1.4)], rampOf("#ffd23f"), .1); E.dot(...hd(-.35, -1.8), .24, "#e23b2e"); }
      if (has("bolt")) for (const [dx, q] of [[0, "#ffd23f"]]) { const b = [[-.2, -1.6], [-1.5, .1], [-.75, .1], [-1.35, 1.25], [.2, -.35], [-.55, -.35], [.35, -1.6]]; E.poly(b.map(([x, y]) => hd(x + dx - .3, y)), q); }
      if (has("star")) { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? .5 : 1.25, a = -Math.PI / 2 + i * Math.PI / 5; p.push(hd(-.9 + Math.cos(a) * r, -.25 + Math.sin(a) * r)); } E.poly(p, "#e8f4ff"); }
      if (has("flame")) for (const [x, c, l] of [[-1.9, "#ff5a1f", 2.6], [-1.1, "#ff8a1f", 2.2], [-.2, "#ffd23f", 1.6]]) E.poly([hd(x - .5, -.7), hd(x - 1.4, -.8 - l), hd(x + .4, -1.4 - l * .35), hd(x + .7, -1.2)], c);
      if (has("speed")) for (const [a, b, c, d, r] of [[-.7, .35, -2.9, .5, .3], [-.6, -.2, -3.5, -.55, .36], [-.5, -.8, -3.9, -1.75, .42]]) { E.part(); E.cap(...hd(a, b), r * 1.25, ...hd(c, d), r * .4, rampOf("#e8f4ff")); }
      if (has("ice")) for (const [x, y] of [[-1.6, -1.6], [-.6, -2.1], [.4, -2]]) E.poly([hd(x - .3, y + .4), hd(x, y - 1.2), hd(x + .4, y + .3)], rampOf("#9fe0ff"), .2);
      if (has("halo")) { E.cap(...hd(-1.6, -2.7), .2, ...hd(1.0, -2.8), .2, "#fff2a0"); }
      if (has("ghost")) { const gx = Math.max(1.6, tip.x + 1), gy = Math.max(2, T.y - 4.4); E.ell(gx, gy, 1.35, 1.4, rampOf("#eef3ff")); E.poly([[gx - 1.35, gy], [gx - 1.35, gy + 1.9], [gx - .7, gy + 1.3], [gx, gy + 1.9], [gx + .7, gy + 1.3], [gx + 1.35, gy + 1.9], [gx + 1.35, gy]], "#eef3ff"); E.dot(gx - .2, gy - .1, .26, "#0b0f1a"); E.dot(gx + .7, gy - .1, .26, "#0b0f1a"); }
    }
    E.finish(ctx);
  }
  const lumOf = (h) => { const n = parseInt(h.slice(1), 16); return .3 * (n >> 16) + .59 * ((n >> 8) & 255) + .11 * (n & 255); };

  // art: {key, look, idle, action, hands, hd} turns the painter on. Without it
  // (the crowd, the little flyers) the flat map is drawn as before. Canvases
  // may be denser than w/h: hd is the map-cell size of the art.
  function buildSpecies(spec, jersey, helmet, scale, rampage, art) {
    const [b, d, l] = spec.body;
    const pal = {
      b: rampage ? "#6d4520" : b,
      d: rampage ? "#452a10" : d,
      l: rampage ? "#b08d55" : l,
      p: rampage ? "#ff5533" : spec.accent,
      j: jersey, h: helmet,
      w: "#f4f6f1", k: rampage ? "#ff2222" : "#101010",
    };
    const wpx = Math.max(...spec.frames.map((f) => f[0].length)) * scale;
    const hpx = Math.max(...spec.frames.map((f) => f.length)) * scale;
    // In addition to the canvas frames, retain a tiny opaque-pixel map for
    // collision QA.  The game uses this to reject a real painted-pixel
    // overlap after its normal torso physics pass—tails, horns, and wings are
    // therefore allowed to get close, but never ghost through another dino.
    const maskRows = (map) => {
      const rows = Array.from({ length: hpx }, () => []);
      for (let y = 0; y < map.length; y++) {
        const row = map[y];
        for (let x = 0; x < row.length; x++) {
          if (row[x] === ".") continue;
          for (let yy = 0; yy < scale; yy++) rows[y * scale + yy].push([x * scale, (x + 1) * scale]);
        }
      }
      return rows;
    };
    const mirrorRows = (rows) => rows.map((row) => row.map(([a, b]) => [wpx - b, wpx - a]).reverse());
    const out = { R: [], L: [], mask: { R: [], L: [] }, w: wpx, h: hpx, n: spec.frames.length };
    for (const map of spec.frames) {
      const fi = out.R.length, u = art ? art.hd || scale : scale, cw = wpx / scale * u, ch = hpx / scale * u;
      const cR = makeCanvas(cw, ch);
      const rctx = cR.getContext("2d");
      if (art) {
        const k = art.look || {};
        paintDino(rctx, map, cw, ch, u, {
          key: art.key, jersey, helmet, rampage, skin: k.skin || (rampage ? [pal.b, pal.d, pal.l, pal.p] : [b, d, l, spec.accent]),
          feats: k.feats, small: k.small, fi, legend: k.legend, action: art.action, hand: art.hands && art.hands[fi],
          near: art.idle || art.action ? 1 : fi % 4 < 2 ? 1 : 0,
          flying: art.key === "quetz" && !art.idle && !art.action && fi > 1, blink: art.idle && fi === 2, rig: art.idle && fi === 2 ? rigOf(spec.frames[0], art.key) : null,
        });
      } else drawMap(rctx, map, pal, scale, 0, 0);
      out.R.push(cR);
      const cL = makeCanvas(cw, ch);
      const g = cL.getContext("2d");
      g.translate(cw, 0); g.scale(-1, 1);
      g.drawImage(cR, 0, 0);
      out.L.push(cL);
      const rows = maskRows(map);
      out.mask.R.push({ w: wpx, h: hpx, rows });
      out.mask.L.push({ w: wpx, h: hpx, rows: mirrorRows(rows) });
    }
    return out;
  }

  // -------------------------------------------------------------------------
  // LEGACY FILM-CEL MODELS (unattached)
  // -------------------------------------------------------------------------
  // The original two-frame pose rig was a failed visual experiment: it
  // rotated an idle sprite and drew a rectangular arm on top.  The live game
  // now paints every cel from its own full-body silhouette.  These aren't
  // canvas transforms of an idle dino: head, helmet, tail, torso, both arms,
  // both legs, gloves, cleats, football and species marks are placed again in
  // every individual frame.  It is deliberately a sprite-animation system,
  // so a later imported raster sheet can use the exact same { R, L, n, w, h }
  // contract without changing any game logic. `buildTeamSprites` intentionally
  // exposes only the compact map actions below; these larger helpers are not
  // part of the live action API.
  function mirrorCanvas(src) {
    const c = makeCanvas(src.width, src.height);
    const g = c.getContext("2d");
    g.translate(src.width, 0); g.scale(-1, 1);
    g.drawImage(src, 0, 0);
    return c;
  }

  const FILM_W = 26, FILM_H = 30;
  const INK = "#111827", MASK = "#718287", GLOVE = "#f4f6f1", CLEAT = "#090d13", BALL = "#8b461f", LACE = "#f5e7c7";

  function filmCanvas(scale) {
    const c = makeCanvas(FILM_W * scale, FILM_H * scale);
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.scale(scale, scale);
    return { c, g };
  }
  function fr(g, x, y, w, h, fill) {
    if (w <= 0 || h <= 0) return;
    g.fillStyle = fill; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(g, x0, y0, x1, y1, thick, fill) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0;
    const r = Math.max(0, Math.floor(thick / 2));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      fr(g, x - r, y - r, thick, thick, fill);
    }
  }
  function poly(g, pts, fill) {
    g.fillStyle = fill; g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath(); g.fill();
  }
  function limb(g, a, b, c, width, fill, glove) {
    line(g, a[0], a[1], b[0], b[1], width + 2, INK);
    line(g, b[0], b[1], c[0], c[1], width + 2, INK);
    line(g, a[0], a[1], b[0], b[1], width, fill);
    line(g, b[0], b[1], c[0], c[1], width, fill);
    if (glove) {
      fr(g, c[0] - 1, c[1] - 1, 3, 3, INK);
      fr(g, c[0], c[1], 2, 2, GLOVE);
    }
  }
  function arm(g, a, b, c, pal, big) {
    const wide = big ? 4 : 3;
    // The sleeve and scaled forearm are separate shapes.  This is what keeps
    // a stiff-arm from reading as a single coloured bar.
    line(g, a[0], a[1], b[0], b[1], wide + 2, INK);
    line(g, b[0], b[1], c[0], c[1], Math.max(3, wide), INK);
    line(g, a[0], a[1], b[0], b[1], wide, pal.j);
    line(g, b[0], b[1], c[0], c[1], Math.max(1, wide - 1), pal.b);
    fr(g, b[0] - 1, b[1] - 1, 2, 2, pal.h); // elbow pad
    fr(g, c[0] - 1, c[1] - 1, 3, 3, INK);
    fr(g, c[0], c[1], 2, 2, GLOVE);
    // two fingers give the extended hand a clear football gesture
    fr(g, c[0] + 2, c[1], 1, 1, GLOVE); fr(g, c[0] + 1, c[1] + 2, 1, 1, GLOVE);
  }
  function leg(g, a, b, c, pal) {
    line(g, a[0], a[1], b[0], b[1], 5, INK);
    line(g, b[0], b[1], c[0], c[1], 4, INK);
    line(g, a[0], a[1], b[0], b[1], 3, pal.j);
    line(g, b[0], b[1], c[0], c[1], 2, pal.b);
    fr(g, b[0] - 1, b[1] - 1, 2, 2, pal.d);
    foot(g, c[0], c[1], 1);
  }
  function tail(g, x0, y0, x1, y1, pal, feather, bulk) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
      const s = (t < 0.28 ? 4 : t < 0.65 ? 3 : t < 0.88 ? 2 : 1) + (bulk || 0);
      fr(g, x - Math.ceil(s / 2) - 1, y - Math.ceil(s / 2) - 1, s + 2, s + 2, INK);
      fr(g, x - Math.floor(s / 2), y - Math.floor(s / 2), s, s, i % 3 ? pal.b : pal.l);
    }
    if (feather) { fr(g, x1 - 2, y1 - 2, 2, 1, pal.p); fr(g, x1 - 3, y1, 2, 1, pal.p); }
  }
  function foot(g, x, y, dir) {
    fr(g, x - 1, y - 1, 4, 3, INK);
    fr(g, x, y, 3, 2, CLEAT);
    fr(g, x + (dir >= 0 ? 3 : -1), y + 1, 2, 1, GLOVE);
  }
  function football(g, x, y) {
    fr(g, x - 2, y - 1, 5, 3, INK);
    fr(g, x - 1, y - 1, 3, 3, BALL);
    fr(g, x, y, 1, 1, LACE);
  }
  function profileOf(key) {
    // These are silhouette decisions, not colour flags. A player should read
    // as a pterosaur safety or triceratops lineman before the label does.
    const p = { brow: 0, horn: 0, sail: 0, plates: 0, beak: 0, feather: 0,
      dome: 0, arms: 0, bulk: 0, eye: 0, frill: 0, wing: 0, crest: 0, claw: 0 };
    if (key === "troodon") { p.brow = 1; p.eye = 1; p.crest = 1; }
    if (key === "carno") { p.horn = 1; p.bulk = 1; p.crest = 1; }
    if (key === "pachy") { p.dome = 1; p.bulk = 1; }
    if (key === "veloci") { p.feather = 1; p.claw = 1; }
    if (key === "deino") { p.arms = 1; p.bulk = 1; p.crest = 1; }
    if (key === "trike") { p.horn = 2; p.frill = 1; p.bulk = 2; }
    if (key === "stego") { p.plates = 1; p.bulk = 2; }
    if (key === "allo") { p.brow = 2; p.bulk = 1; }
    if (key === "spino") { p.sail = 1; p.bulk = 1; }
    if (key === "deinony") { p.feather = 1; p.claw = 1; p.brow = 1; }
    if (key === "quetz") { p.beak = 2; p.wing = 1; }
    if (key === "ptero") { p.beak = 1; p.wing = 1; p.crest = 1; }
    if (key === "trex" || key === "rampage") { p.brow = 2; p.arms = -1; p.bulk = 2; p.crest = 1; }
    return p;
  }
  function filmPalette(spec, jersey, helmet, rampage) {
    const [b, d, l] = spec.body;
    return {
      b: rampage ? "#6d4520" : b, d: rampage ? "#452a10" : d,
      l: rampage ? "#b08d55" : l, p: rampage ? "#ff5533" : spec.accent,
      j: jersey, h: helmet, w: GLOVE,
    };
  }
  // Each object is one intentionally authored keyframe.  The three points in
  // every limb are shoulder/hip, elbow/knee and hand/cleat.  No source sprite
  // is rotated or pasted into another pose.
  const FILM = {
    run: [
      { b:[14,14], h:[18,7], t:[4,17], a1:[[17,15],[20,17],[21,20]], a2:[[16,15],[14,17],[13,19]], l1:[[15,20],[13,24],[10,27]], l2:[[18,20],[20,24],[22,26]] },
      { b:[14,13], h:[18,6], t:[4,17], a1:[[17,14],[20,15],[21,18]], a2:[[16,14],[14,16],[13,17]], l1:[[15,19],[18,23],[21,27]], l2:[[18,19],[15,24],[12,25]] },
      { b:[14,14], h:[18,7], t:[3,18], a1:[[17,15],[19,18],[20,20]], a2:[[16,15],[13,16],[12,19]], l1:[[15,20],[12,24],[9,26]], l2:[[18,20],[21,23],[23,27]] },
      { b:[14,13], h:[18,6], t:[4,17], a1:[[17,14],[20,16],[22,17]], a2:[[16,14],[13,17],[12,18]], l1:[[15,19],[18,23],[22,25]], l2:[[18,19],[15,24],[11,27]] },
      { b:[14,14], h:[18,7], t:[3,17], a1:[[17,15],[20,17],[21,19]], a2:[[16,15],[14,18],[12,20]], l1:[[15,20],[13,24],[10,27]], l2:[[18,20],[20,24],[22,26]] },
      { b:[14,13], h:[18,6], t:[4,17], a1:[[17,14],[19,16],[21,17]], a2:[[16,14],[13,16],[12,18]], l1:[[15,19],[18,23],[21,27]], l2:[[18,19],[15,24],[12,25]] },
    ],
    dive: [
      { b:[14,15], h:[18,8], t:[4,18], a1:[[17,16],[20,15],[23,14]], a2:[[16,16],[18,13],[21,12]], l1:[[15,21],[12,24],[10,26]], l2:[[18,21],[19,24],[21,25]] },
      { b:[14,16], h:[19,9], t:[3,19], a1:[[17,16],[21,14],[24,13]], a2:[[16,16],[19,12],[22,11]], l1:[[15,21],[12,23],[9,24]], l2:[[18,21],[20,23],[22,24]] },
      { b:[14,18], h:[19,11], t:[3,20], a1:[[17,18],[21,16],[24,15]], a2:[[16,18],[19,15],[22,14]], l1:[[15,22],[11,23],[8,23]], l2:[[18,22],[20,23],[23,23]] },
      { b:[13,20], h:[18,13], t:[2,22], a1:[[16,20],[20,18],[24,18]], a2:[[15,20],[19,18],[23,17]], l1:[[14,23],[10,24],[7,24]], l2:[[17,23],[21,24],[23,24]] },
      { b:[13,21], h:[18,15], t:[2,23], a1:[[16,21],[20,20],[23,20]], a2:[[15,21],[19,20],[22,19]], l1:[[14,24],[10,25],[7,25]], l2:[[17,24],[20,25],[23,25]] },
      { b:[13,22], h:[18,17], t:[2,24], a1:[[16,22],[19,22],[22,22]], a2:[[15,22],[18,22],[21,21]], l1:[[14,25],[11,26],[8,26]], l2:[[17,25],[20,26],[23,26]] },
    ],
    catch: [
      { b:[14,15], h:[18,8], t:[4,18], a1:[[17,15],[19,11],[21,8]], a2:[[16,15],[18,11],[20,8]], l1:[[15,21],[13,24],[11,27]], l2:[[18,21],[20,24],[22,26]], ball:[21,7] },
      { b:[14,14], h:[18,7], t:[4,18], a1:[[17,14],[20,10],[22,7]], a2:[[16,14],[18,10],[21,7]], l1:[[15,20],[12,24],[10,26]], l2:[[18,20],[21,23],[23,26]], ball:[22,6] },
      { b:[14,15], h:[18,8], t:[3,18], a1:[[17,15],[21,11],[23,9]], a2:[[16,15],[19,10],[22,9]], l1:[[15,21],[12,25],[9,26]], l2:[[18,21],[21,24],[24,26]], ball:[23,8] },
      { b:[14,17], h:[18,10], t:[3,20], a1:[[17,17],[20,14],[22,13]], a2:[[16,17],[19,14],[21,13]], l1:[[15,23],[12,25],[9,26]], l2:[[18,23],[21,25],[23,26]], ball:[21,13] },
      { b:[14,19], h:[18,12], t:[3,21], a1:[[17,19],[20,17],[21,16]], a2:[[16,19],[19,17],[21,16]], l1:[[15,24],[12,26],[10,27]], l2:[[18,24],[20,26],[22,27]], ball:[20,16] },
      { b:[14,20], h:[18,13], t:[3,22], a1:[[17,20],[19,19],[20,19]], a2:[[16,20],[18,19],[20,19]], l1:[[15,25],[12,27],[10,28]], l2:[[18,25],[21,27],[23,28]], ball:[19,19] },
    ],
    stiff: [
      { b:[13,14], h:[17,7], t:[3,18], a1:[[16,15],[20,15],[23,15]], a2:[[15,15],[13,17],[12,19]], l1:[[14,20],[12,24],[10,27]], l2:[[17,20],[19,24],[21,27]], ball:[18,17] },
      { b:[13,14], h:[17,7], t:[3,18], a1:[[16,15],[21,14],[24,14]], a2:[[15,15],[13,18],[12,20]], l1:[[14,20],[11,24],[9,27]], l2:[[17,20],[18,24],[20,27]], ball:[18,17] },
      { b:[12,15], h:[16,8], t:[2,19], a1:[[15,16],[20,15],[24,15]], a2:[[14,16],[12,18],[11,21]], l1:[[13,21],[10,25],[8,27]], l2:[[16,21],[18,25],[20,27]], ball:[17,18] },
      { b:[12,15], h:[16,8], t:[2,19], a1:[[15,16],[20,16],[23,16]], a2:[[14,16],[12,19],[11,20]], l1:[[13,21],[10,25],[8,27]], l2:[[16,21],[18,25],[20,27]], ball:[17,18] },
      { b:[13,14], h:[17,7], t:[3,18], a1:[[16,15],[21,15],[24,15]], a2:[[15,15],[13,18],[12,20]], l1:[[14,20],[11,24],[9,27]], l2:[[17,20],[19,24],[21,27]], ball:[18,17] },
      { b:[13,14], h:[17,7], t:[3,18], a1:[[16,15],[20,15],[23,15]], a2:[[15,15],[13,17],[12,19]], l1:[[14,20],[12,24],[10,27]], l2:[[17,20],[19,24],[21,27]], ball:[18,17] },
    ],
    celebrate: [
      { b:[14,15], h:[18,8], t:[4,18], a1:[[17,15],[18,10],[18,6]], a2:[[16,15],[14,10],[14,7]], l1:[[15,21],[13,24],[12,27]], l2:[[18,21],[20,24],[21,27]] },
      { b:[14,13], h:[18,6], t:[4,17], a1:[[17,13],[19,8],[19,4]], a2:[[16,13],[13,8],[13,4]], l1:[[15,19],[13,22],[12,25]], l2:[[18,19],[20,22],[21,25]] },
      { b:[14,11], h:[18,4], t:[4,15], a1:[[17,11],[20,6],[20,2]], a2:[[16,11],[12,6],[12,2]], l1:[[15,17],[13,20],[12,23]], l2:[[18,17],[20,20],[21,23]] },
      { b:[14,10], h:[18,3], t:[4,14], a1:[[17,10],[20,5],[20,1]], a2:[[16,10],[12,5],[12,1]], l1:[[15,16],[13,19],[12,22]], l2:[[18,16],[20,19],[21,22]] },
      { b:[14,12], h:[18,5], t:[4,16], a1:[[17,12],[20,7],[20,3]], a2:[[16,12],[12,7],[12,3]], l1:[[15,18],[13,21],[12,24]], l2:[[18,18],[20,21],[21,24]] },
      { b:[14,14], h:[18,7], t:[4,18], a1:[[17,14],[19,9],[19,5]], a2:[[16,14],[13,9],[13,5]], l1:[[15,20],[13,23],[12,26]], l2:[[18,20],[20,23],[21,26]] },
    ],
    tackle: [
      { b:[14,15], h:[18,8], t:[4,18], a1:[[17,15],[20,16],[23,17]], a2:[[16,15],[19,17],[22,18]], l1:[[15,21],[12,24],[10,26]], l2:[[18,21],[20,24],[22,26]] },
      { b:[14,17], h:[19,10], t:[3,20], a1:[[17,17],[21,18],[24,19]], a2:[[16,17],[20,19],[23,20]], l1:[[15,22],[12,24],[9,25]], l2:[[18,22],[20,24],[23,25]] },
      { b:[13,19], h:[18,12], t:[2,22], a1:[[16,19],[20,20],[24,21]], a2:[[15,19],[19,21],[23,22]], l1:[[14,23],[11,24],[8,24]], l2:[[17,23],[20,24],[23,24]] },
      { b:[13,21], h:[18,15], t:[2,24], a1:[[16,21],[20,22],[23,22]], a2:[[15,21],[19,22],[22,23]], l1:[[14,25],[10,26],[7,26]], l2:[[17,25],[20,26],[23,26]] },
      { b:[13,22], h:[18,17], t:[2,24], a1:[[16,22],[19,23],[22,23]], a2:[[15,22],[18,23],[21,24]], l1:[[14,26],[10,27],[7,27]], l2:[[17,26],[20,27],[23,27]] },
      { b:[13,22], h:[18,18], t:[2,24], a1:[[16,22],[19,23],[21,23]], a2:[[15,22],[18,23],[20,24]], l1:[[14,26],[11,27],[8,27]], l2:[[17,26],[20,27],[23,27]] },
    ],
  };
  // Catch height is gameplay-facing rather than cosmetic.  Both tracks are
  // painted from their own body/limb positions; no cel is skewed or rotated
  // after the fact.  High lobs extend above the helmet, while low/bullet
  // throws scoop in front of the chest before the landing frames.
  FILM.catchHigh = FILM.catch;
  FILM.catchLow = [
    { b:[14,16], h:[18,9], t:[4,19], a1:[[17,16],[20,17],[22,18]], a2:[[16,16],[18,17],[21,18]], l1:[[15,22],[13,25],[11,27]], l2:[[18,22],[20,25],[22,27]], ball:[22,18] },
    { b:[14,17], h:[18,10], t:[4,20], a1:[[17,17],[21,18],[23,19]], a2:[[16,17],[19,18],[22,19]], l1:[[15,23],[12,25],[10,27]], l2:[[18,23],[21,25],[23,27]], ball:[23,19] },
    { b:[14,18], h:[18,11], t:[3,21], a1:[[17,18],[21,19],[24,20]], a2:[[16,18],[19,19],[23,20]], l1:[[15,24],[12,26],[9,27]], l2:[[18,24],[21,26],[24,27]], ball:[24,20] },
    { b:[13,20], h:[18,13], t:[2,23], a1:[[16,20],[20,21],[23,21]], a2:[[15,20],[19,21],[22,22]], l1:[[14,25],[11,27],[8,27]], l2:[[17,25],[20,27],[23,27]], ball:[22,21] },
    { b:[13,21], h:[18,15], t:[2,24], a1:[[16,21],[19,22],[21,22]], a2:[[15,21],[18,22],[20,22]], l1:[[14,26],[11,27],[8,27]], l2:[[17,26],[20,27],[23,27]], ball:[20,22] },
    { b:[13,22], h:[18,17], t:[2,24], a1:[[16,22],[19,23],[20,23]], a2:[[15,22],[18,23],[20,23]], l1:[[14,26],[11,28],[8,28]], l2:[[17,26],[20,28],[23,28]], ball:[19,23] },
  ];
  // The ball carrier has a separate takedown track. It falls backward and
  // covers the football rather than borrowing the tackler's forward dive.
  FILM.tackled = [
    { b:[14,14], h:[18,7], t:[4,18], a1:[[17,15],[20,16],[22,18]], a2:[[16,15],[14,17],[12,19]], l1:[[15,20],[13,24],[10,27]], l2:[[18,20],[20,24],[22,26]], ball:[18,17] },
    { b:[13,15], h:[17,8], t:[3,19], a1:[[16,16],[20,18],[21,20]], a2:[[15,16],[13,19],[11,20]], l1:[[14,21],[11,24],[8,26]], l2:[[17,21],[20,24],[23,25]], ball:[17,18] },
    { b:[12,17], h:[16,11], t:[2,21], a1:[[15,18],[18,20],[20,22]], a2:[[14,18],[12,20],[10,21]], l1:[[13,22],[9,24],[6,24]], l2:[[16,22],[20,24],[23,24]], ball:[16,20] },
    { b:[11,20], h:[15,15], t:[1,23], a1:[[14,21],[17,22],[19,23]], a2:[[13,21],[10,22],[8,22]], l1:[[12,24],[8,25],[5,25]], l2:[[15,24],[19,25],[22,25]], ball:[15,22] },
    { b:[11,22], h:[15,18], t:[1,24], a1:[[14,23],[17,24],[19,24]], a2:[[13,23],[10,24],[8,24]], l1:[[12,25],[8,26],[5,26]], l2:[[15,25],[19,26],[22,26]], ball:[15,24] },
    { b:[11,22], h:[15,19], t:[1,24], a1:[[14,23],[17,24],[18,24]], a2:[[13,23],[10,24],[8,24]], l1:[[12,25],[8,26],[5,26]], l2:[[15,25],[19,26],[22,26]], ball:[15,24] },
  ];
  // Same physical fall without a ball: used by the defender who loses a
  // stiff-arm contest. It stays a complete painted body track, not a slide
  // or a rectangle pushed away from the carrier.
  FILM.shoved = FILM.tackled.map((f) => ({
    b: f.b, h: f.h, t: f.t, a1: f.a1, a2: f.a2, l1: f.l1, l2: f.l2,
  }));
  // A compact quarterback release: load the arm, step, release, then a real
  // follow-through. The football is painted in the hand only before release.
  FILM.throw = [
    { b:[14,14], h:[18,7], t:[4,18], a1:[[17,15],[13,12],[10,11]], a2:[[16,15],[18,17],[20,18]], l1:[[15,20],[13,24],[10,27]], l2:[[18,20],[20,24],[22,26]], ball:[10,11] },
    { b:[14,14], h:[18,7], t:[4,18], a1:[[17,15],[14,10],[12,8]], a2:[[16,15],[18,17],[20,18]], l1:[[15,20],[13,24],[10,27]], l2:[[18,20],[20,24],[22,26]], ball:[12,8] },
    { b:[14,13], h:[18,6], t:[4,17], a1:[[17,14],[18,10],[20,9]], a2:[[16,14],[18,16],[20,17]], l1:[[15,19],[17,23],[20,26]], l2:[[18,19],[15,24],[12,26]], ball:[20,9] },
    { b:[14,13], h:[18,6], t:[3,17], a1:[[17,14],[21,12],[24,13]], a2:[[16,14],[18,16],[20,17]], l1:[[15,19],[17,23],[21,26]], l2:[[18,19],[15,24],[11,26]] },
    { b:[14,14], h:[18,7], t:[3,18], a1:[[17,15],[21,15],[24,17]], a2:[[16,15],[18,17],[20,18]], l1:[[15,20],[13,24],[10,27]], l2:[[18,20],[20,24],[22,26]] },
    { b:[14,14], h:[18,7], t:[4,18], a1:[[17,15],[20,17],[22,19]], a2:[[16,15],[14,17],[12,19]], l1:[[15,20],[13,24],[10,27]], l2:[[18,20],[20,24],[22,26]] },
  ];

  function drawDinoCel(g, f, pal, profile, action) {
    const bx = f.b[0], by = f.b[1], hx = f.h[0], hy = f.h[1];
    // Tail goes down first so the torso overlaps it. Its taper is painted
    // segment-by-segment: a silhouette, not a long flat limb.
    tail(g, bx - 2, by + 4, f.t[0], f.t[1], pal, profile.feather, profile.bulk > 1 ? 1 : 0);
    // Feathered raptors get a short, visible fan along the tail root. It
    // survives a two-pixel field scale, unlike a colour-only tail tip.
    if (profile.feather) {
      for (let i = 0; i < 3; i++) {
        const fx = bx - 5 - i * 2, fy = by + 3 - (i % 2 ? 2 : 0);
        fr(g, fx - 1, fy - 1, 3, 3, INK); fr(g, fx, fy - 1, 2, 2, pal.p);
      }
    }
    // Pterosaurs get folded, articulated wings rather than a generic dino
    // body with a beak pasted on.
    if (profile.wing) {
      poly(g, [[bx - 1, by + 2], [bx - 9, by - 7], [bx - 12, by + 2], [bx - 8, by + 9], [bx - 2, by + 7]], INK);
      poly(g, [[bx - 2, by + 3], [bx - 8, by - 4], [bx - 10, by + 2], [bx - 7, by + 7], [bx - 2, by + 6]], pal.b);
      line(g, bx - 2, by + 3, bx - 9, by + 2, 1, pal.p);
    }
    if (profile.plates || profile.sail) {
      const count = profile.sail ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const tall = profile.sail ? 8 + (i % 2) * 2 : 5 + (i % 2);
        const px = bx - 2 - i * 2, py = by - 1 - tall;
        poly(g, [[px - 2, by + 1], [px, py], [px + 2, by + 1]], INK);
        poly(g, [[px - 1, by], [px, py + 1], [px + 1, by]], pal.p);
      }
    }
    // Legs are under the shoulder pads: planted cleats read as weight and
    // give every contact frame a different centre of gravity.
    leg(g, f.l1[0], f.l1[1], f.l1[2], pal);
    leg(g, f.l2[0], f.l2[1], f.l2[2], pal);
    // A shaped torso, independent sleeve colours and chest markings sell a
    // football uniform rather than a flat shirt rectangle.
    const bodyWide = profile.bulk || 0;
    poly(g, [[bx - 4 - bodyWide, by + 1], [bx - 2 - bodyWide, by - 1], [bx + 4 + bodyWide, by], [bx + 6 + bodyWide, by + 3], [bx + 4 + bodyWide, by + 9], [bx - 2 - bodyWide, by + 9], [bx - 4 - bodyWide, by + 6]], INK);
    poly(g, [[bx - 3 - bodyWide, by + 2], [bx - 1 - bodyWide, by], [bx + 3 + bodyWide, by + 1], [bx + 5 + bodyWide, by + 3], [bx + 3 + bodyWide, by + 8], [bx - 1 - bodyWide, by + 8], [bx - 3 - bodyWide, by + 6]], pal.j);
    fr(g, bx - 2 - bodyWide, by + 1, 6 + bodyWide * 2, 2, pal.h); // shoulder yoke
    fr(g, bx - 1 - bodyWide, by + 4, 4 + bodyWide * 2, 1, pal.w); // chest stripe
    fr(g, bx + 1, by + 5, 1, 2, pal.w);       // readable jersey number
    fr(g, bx + 2, by + 5, 1, 1, pal.h);
    fr(g, bx - 3 - bodyWide, by + 2, 1, 4, pal.d); // shaded far side
    // Arms: two full, outlined bends; the front arm owns the glove/catch.
    arm(g, f.a2[0], f.a2[1], f.a2[2], pal, profile.arms);
    arm(g, f.a1[0], f.a1[1], f.a1[2], pal, profile.arms);
    // Neck, helmet, eye, tooth line, chinstrap and facemask.
    if (profile.frill) {
      poly(g, [[hx - 6, hy - 2], [hx - 4, hy - 6], [hx - 1, hy - 5], [hx + 1, hy + 3], [hx - 4, hy + 6]], INK);
      poly(g, [[hx - 5, hy - 1], [hx - 3, hy - 4], [hx - 1, hy - 3], [hx, hy + 2], [hx - 3, hy + 4]], pal.p);
    }
    fr(g, hx - 3, hy + 5, 5, 4, INK); fr(g, hx - 2, hy + 5, 4, 3, pal.b);
    poly(g, [[hx - 4, hy + 4], [hx - 4, hy - 1], [hx - 2, hy - 3], [hx + 3, hy - 2], [hx + 5, hy + 1], [hx + 4, hy + 5]], INK);
    poly(g, [[hx - 3, hy + 3], [hx - 3, hy], [hx - 1, hy - 2], [hx + 2, hy - 1], [hx + 4, hy + 1], [hx + 3, hy + 3]], pal.h);
    // The helmet reads as a real hard shell, with a small stripe and visor;
    // the cage is deliberately broken into bars rather than a white line that
    // could be mistaken for an outstretched arm at field scale.
    fr(g, hx - 1, hy, 2, 1, "#d9ecff"); // helmet shine
    fr(g, hx, hy - 1, 1, 3, pal.p);       // team helmet stripe
    fr(g, hx - 2, hy + 3, 8 + profile.beak * 2, 4, INK);
    fr(g, hx - 1, hy + 3, 6 + profile.beak * 2, 2, pal.b);
    fr(g, hx - 1, hy + 5, 5 + profile.beak * 2, 1, pal.d); // jaw shadow
    fr(g, hx + 1, hy + 3, profile.eye ? 2 : 1, profile.eye ? 2 : 1, pal.w);
    fr(g, hx + 2, hy + 3, 1, 1, INK);
    fr(g, hx + 4, hy + 4, 2 + profile.beak, 1, pal.l); // tooth/muzzle highlight
    fr(g, hx + 3, hy + 4, 1, 3, MASK); // compact three-bar facemask
    fr(g, hx + 4, hy + 6, 2 + profile.beak, 1, MASK);
    fr(g, hx + 6 + profile.beak, hy + 5, 1, 2, MASK);
    if (profile.horn) {
      poly(g, [[hx - 3, hy - 2], [hx - 4, hy - 8], [hx, hy - 2]], INK);
      poly(g, [[hx - 3, hy - 2], [hx - 3, hy - 6], [hx - 1, hy - 2]], pal.p);
      if (profile.horn > 1) {
        poly(g, [[hx + 2, hy + 2], [hx + 9, hy], [hx + 4, hy + 4]], INK);
        poly(g, [[hx + 3, hy + 2], [hx + 7, hy + 1], [hx + 4, hy + 3]], pal.p);
      }
    }
    if (profile.dome) { fr(g, hx - 4, hy - 5, 7, 4, INK); fr(g, hx - 3, hy - 5, 5, 3, pal.p); fr(g, hx - 2, hy - 4, 2, 1, pal.l); }
    if (profile.brow) { fr(g, hx - 1, hy + 1, 4, 1, pal.p); }
    if (profile.beak) { fr(g, hx + 4, hy + 2, 4 + profile.beak, 2, INK); fr(g, hx + 5, hy + 2, 3 + profile.beak, 1, pal.p); }
    if (profile.crest) { poly(g, [[hx - 4, hy - 2], [hx - 5, hy - 7], [hx - 1, hy - 2]], INK); poly(g, [[hx - 4, hy - 3], [hx - 4, hy - 6], [hx - 2, hy - 3]], pal.p); }
    if (profile.claw) { fr(g, f.l2[2][0] + 2, f.l2[2][1] - 1, 3, 1, pal.p); }
    if (f.ball) football(g, f.ball[0], f.ball[1]);
    // celebration needs a distinct visual payoff instead of a HUD callout.
    if (action === "celebrate") {
      fr(g, bx + 2, by + 5, 2, 1, "#ffd23f");
      fr(g, hx - 5, hy - 4, 1, 1, "#ffd23f"); fr(g, hx + 5, hy - 5, 1, 1, "#ffd23f");
    }
  }
  function filmCel(spec, jersey, helmet, key, action, fi, scale, rampage) {
    const { c, g } = filmCanvas(scale);
    const f = (FILM[action] || FILM.run)[fi % (FILM[action] || FILM.run).length];
    drawDinoCel(g, f, filmPalette(spec, jersey, helmet, rampage), profileOf(key), action);
    return c;
  }
  function filmPack(spec, jersey, helmet, key, action, scale, rampage) {
    const frames = FILM[action] || FILM.run;
    const R = frames.map((_, i) => filmCel(spec, jersey, helmet, key, action, i, scale, rampage));
    return { R, L: R.map(mirrorCanvas), w: R[0].width, h: R[0].height, n: R.length };
  }

  // -------------------------------------------------------------------------
  // COMPACT ACTION MAPS
  // -------------------------------------------------------------------------
  // Action art deliberately starts from each species' original 16x16 map.
  // It keeps the same scale, palette, horns/plates/sails/tails and masks as
  // the running sprite; no enlarged generic body or canvas rotation is used.
  const COMPACT_ACTION_KEYS = [
    "dive", "tackle", "tackled", "prone", "catchHigh", "catchLow",
    "catch", "diveCatch", "throw", "celebrate", "stiff", "shoved", "getup",
  ];
  const ACTION_GLYPH_PRIORITY = { ".": 0, d: 1, b: 2, l: 3, j: 4, h: 5, p: 6, w: 7, k: 8 };

  function actionCells(map) {
    const w = Math.max.apply(null, map.map((row) => row.length));
    return map.map((row) => row.padEnd(w, ".").split(""));
  }
  function actionRows(cells) { return cells.map((row) => row.join("")); }
  function actionBlank(w, h) { return Array.from({ length: h }, () => Array(w).fill(".")); }
  function actionBounds(cells, glyphs) {
    let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1;
    for (let y = 0; y < cells.length; y++) for (let x = 0; x < cells[y].length; x++) {
      const ch = cells[y][x];
      if (ch === "." || (glyphs && glyphs.indexOf(ch) < 0)) continue;
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
    }
    return maxX < 0 ? null : { minX, minY, maxX, maxY };
  }
  function actionMark(cells, glyphs, right) {
    let found = null;
    for (let y = 0; y < cells.length; y++) for (let x = 0; x < cells[y].length; x++) {
      if (glyphs.indexOf(cells[y][x]) < 0) continue;
      if (!found || (right ? x > found.x : x < found.x)) found = { x, y };
    }
    return found;
  }
  function actionRig(cells, key) {
    const all = actionBounds(cells) || { minX: 0, minY: 0, maxX: cells[0].length - 1, maxY: cells.length - 1 };
    const torso = actionBounds(cells, "j") || all;
    const eye = actionMark(cells, "k", true);
    const head = eye || { x: Math.min(cells[0].length - 2, torso.maxX + 2), y: torso.minY + 1 };
    const shoulderY = Math.max(1, Math.min(cells.length - 3, torso.minY + 2));
    return {
      key, w: cells[0].length, h: cells.length, all, torso, head, profile: profileOf(key),
      frontShoulder: { x: Math.min(cells[0].length - 2, torso.maxX), y: shoulderY },
      backShoulder: { x: Math.max(1, torso.minX + 1), y: shoulderY + 1 },
    };
  }
  function actionPut(cells, x, y, glyph, force) {
    x = Math.round(x); y = Math.round(y);
    if (y < 0 || y >= cells.length || x < 0 || x >= cells[0].length) return;
    const old = cells[y][x];
    if (old === "k" && glyph !== "k") return; // eyes never disappear under an arm.
    if (force || old === "." || (ACTION_GLYPH_PRIORITY[glyph] || 1) >= (ACTION_GLYPH_PRIORITY[old] || 1)) cells[y][x] = glyph;
  }
  function actionLine(cells, a, b, glyph) {
    let x0 = Math.round(a.x), y0 = Math.round(a.y), x1 = Math.round(b.x), y1 = Math.round(b.y);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      actionPut(cells, x0, y0, glyph, true);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function actionRemap(cells, mapPoint) {
    const out = actionBlank(cells[0].length, cells.length);
    for (let y = 0; y < cells.length; y++) for (let x = 0; x < cells[y].length; x++) {
      const glyph = cells[y][x];
      if (glyph === ".") continue;
      const p = mapPoint(x, y);
      actionPut(out, p.x, p.y, glyph, false);
    }
    return out;
  }
  function actionShift(cells, dx, dy) { return actionRemap(cells, (x, y) => ({ x: x + dx, y: y + dy })); }
  function actionLean(cells, rig, amount) {
    const span = Math.max(1, rig.torso.maxY - rig.all.minY + 3);
    return actionRemap(cells, (x, y) => {
      const weight = Math.max(0, Math.min(1, (rig.torso.maxY + 1 - y) / span));
      return { x: x + Math.round(amount * weight), y };
    });
  }
  // Tackles are driven by a dino's head, neck and shoulder mass.  The older
  // action rig flattened the entire map before drawing a pair of white-ended
  // "arms" on top; at 16px that read as both a pancake body and human hands.
  // These helpers deliberately preserve the original vertical body volume and
  // only pitch it over its planted hips, then redraw short dinosaur legs or a
  // compact claw using body colours.  They are map edits rather than canvas
  // transforms, so the collision mask remains exactly what is painted.
  function actionPitchForward(cells, rig, amount, settle) {
    const pivotX = Math.round((rig.torso.minX * 2 + rig.torso.maxX) / 3);
    const settleY = settle || 0;
    return actionRemap(cells, (x, y) => ({
      x,
      // A right-facing head moves down toward the turf while the tail rises
      // slightly behind it.  This is a physical pitch, not a vertical squash.
      y: y + Math.round((x - pivotX) * amount) + settleY,
    }));
  }
  function actionLeadWithHead(cells, rig, drop) {
    // A dinosaur dives with its head and neck driving below the shoulders.
    // The source maps keep the skull tall above the jersey, so a pure whole-
    // body pitch is too subtle at 16px.  This targeted, non-scaling shift
    // brings the snout down into a believable shoulder-first line.
    const neckX = Math.max(rig.torso.minX + 2, rig.head.x - 3);
    const span = Math.max(1, rig.w - 1 - neckX);
    return actionRemap(cells, (x, y) => {
      const headWeight = Math.max(0, Math.min(1, (x - neckX) / span));
      const neckWeight = y <= rig.frontShoulder.y + 2 && x >= neckX - 1 ? 0.55 : 0;
      return { x, y: y + Math.round(drop * Math.max(headWeight, neckWeight)) };
    });
  }
  function actionClearHindLegs(cells, rig) {
    // Keep the belly and tail intact; only remove the dangling lower-leg
    // pixels before redrawing a bent pair.  This avoids a compressed block at
    // the ground line when a player hits the turf.
    const fromY = Math.min(rig.h - 1, rig.torso.maxY + 2);
    const fromX = Math.max(0, rig.torso.minX + 1);
    const toX = Math.min(rig.w - 1, rig.torso.maxX + 1);
    for (let y = fromY; y < rig.h; y++) for (let x = fromX; x <= toX; x++) {
      if ("bdlp".indexOf(cells[y][x]) >= 0) cells[y][x] = ".";
    }
    return cells;
  }
  function actionDinoLimb(cells, hip, knee, claw) {
    // Body-colour limb and dark claw: never a jersey sleeve or a white glove.
    actionLine(cells, hip, knee, "b");
    actionLine(cells, knee, claw, "d");
    actionPut(cells, claw.x, claw.y, "d", true);
  }
  function actionTuckHindLegs(cells, rig, mode) {
    const floor = Math.min(rig.h - 2, rig.torso.maxY + (mode === "dive" ? 2 : 3));
    const rearHip = actionClamp(rig, rig.torso.minX + 2, rig.torso.maxY);
    const nearHip = actionClamp(rig, rig.torso.maxX - 2, rig.torso.maxY);
    if (mode === "dive") {
      // A launched dino tucks its feet back, leaving a clear, horizontal
      // body silhouette instead of standing upright while "diving".
      actionDinoLimb(cells, rearHip,
        actionClamp(rig, rearHip.x - 2, floor - 1),
        actionClamp(rig, rearHip.x - 4, floor - 1));
      actionDinoLimb(cells, nearHip,
        actionClamp(rig, nearHip.x - 2, floor),
        actionClamp(rig, nearHip.x - 4, floor));
    } else {
      // On a side fall the knees fold underneath the belly rather than being
      // erased into a flat rectangle.  The two claws remain distinct.
      actionDinoLimb(cells, rearHip,
        actionClamp(rig, rearHip.x - 1, floor - 1),
        actionClamp(rig, rearHip.x + 1, floor));
      actionDinoLimb(cells, nearHip,
        actionClamp(rig, nearHip.x - 2, floor),
        actionClamp(rig, nearHip.x, floor + 1));
    }
    return cells;
  }
  function actionCompactTackleLegs(cells, rig, mode) {
    // The tackle uses a deliberately tight pair of hind legs. The more
    // expressive catch-dive helper above can throw a claw out to either edge
    // of a 16px cel; in a two-dino tackle that reads as loose debris rather
    // than a body driving through contact. Keep both legs tucked under the
    // original belly silhouette instead.
    // Keep every claw above the canvas floor and clustered under the hips.
    // Wide trikes and long-tailed raptors otherwise produce two isolated
    // corner pixels that look like palette debris in a GIF.
    const hipY = Math.min(rig.h - 4, rig.torso.maxY + 1);
    const hipX = Math.round((rig.torso.minX + rig.torso.maxX) / 2);
    const rearHip = actionClamp(rig, hipX - 1, hipY);
    const nearHip = actionClamp(rig, hipX + 1, hipY);
    if (mode === "dive") {
      actionDinoLimb(cells, rearHip,
        actionClamp(rig, rearHip.x - 1, hipY + 1),
        actionClamp(rig, rearHip.x - 2, hipY + 1));
      actionDinoLimb(cells, nearHip,
        actionClamp(rig, nearHip.x - 1, hipY + 1),
        actionClamp(rig, nearHip.x - 2, hipY + 2));
    } else {
      // A backward fall folds the feet close to the hips; they stay visible
      // as two bent limbs without protruding like detached pixels.
      actionDinoLimb(cells, rearHip,
        actionClamp(rig, rearHip.x + 1, hipY + 1),
        actionClamp(rig, rearHip.x + 1, hipY + 2));
      actionDinoLimb(cells, nearHip,
        actionClamp(rig, nearHip.x, hipY + 1),
        actionClamp(rig, nearHip.x + 1, hipY + 2));
    }
    return cells;
  }
  function actionClearTackleHindLegs(cells, rig) {
    // For a compact tackle, clear the pre-contact stride all the way across
    // the lower cel before drawing the tucked pair. Restricting this to the
    // jersey bounds leaves a raptor's far cleat or a trike's rear toe as a
    // detached coloured pixel after the body shifts down.
    const fromY = Math.min(rig.h - 1, rig.torso.maxY + 2);
    for (let y = fromY; y < rig.h; y++) for (let x = 0; x < rig.w; x++) {
      if ("bdlp".indexOf(cells[y][x]) >= 0) cells[y][x] = ".";
    }
    return cells;
  }
  function actionDropTackleUpperMass(cells, rig) {
    // Move complete scan lines rather than rotating individual pixels. The
    // helmet, skull and front of the neck drop together into the shoulder
    // line, which gives the hit a clear body-first angle without shredding a
    // 16px silhouette into holes.
    const cut = Math.min(rig.h - 2, rig.head.y + 2);
    return actionRemap(cells, (x, y) => ({ x, y: y <= cut ? y + 1 : y }));
  }
  function actionDrivePosture(cells, rig, phase) {
    // A tackle needs a compact, readable body line, not a point-by-point
    // rotation that turns the torso into disconnected confetti.  Shearing
    // whole horizontal rows keeps every species' original head, sail, horn,
    // plate, tail, jersey and belly mass intact while putting its shoulders
    // one pixel in front of its planted hips.
    const drive = phase >= 0.5 ? 1 : 0;
    if (drive) {
      cells = actionLean(cells, rig, 1);
      rig = actionRig(cells, rig.key);
      cells = actionDropTackleUpperMass(cells, rig);
      rig = actionRig(cells, rig.key);
    }
    // The late cel settles one pixel lower after the airborne dive.  It is a
    // translation of the complete body—not a squash—so it still reads as a
    // dino using its chest and shoulders to make the tackle.
    if (phase >= 1) {
      cells = actionShift(cells, 0, 1);
      rig = actionRig(cells, rig.key);
    }
    return { cells, rig };
  }
  // A dinosaur that is DOWN lies HORIZONTAL. Folding shears alone read as
  // "pancake mush" (owner play-test 2026-08-07); this builds the real layout
  // silhouette from the species' own pixels: rotate the standing body onto
  // its belly (helmet forward, dorsal side up, legs trailing), seat it on
  // the ground line, and center it. Rotation preserves every species
  // feature — the sail stays a sail, the frill stays a frill — so the
  // lying body is unmistakably THAT dinosaur.
  function actionLayFlat(sourceMap, settle) {
    const src = actionCells(sourceMap);               // rows of chars
    const H2 = src.length, W2 = src[0].length;
    // clockwise quarter-turn: the upright body's long axis goes horizontal —
    // head ends at the RIGHT (direction of travel), snout dips toward the
    // turf, dorsal features (sail/plates/frill) face UP, legs trail behind
    const rot = actionBlank(H2, W2);                  // W2 rows × H2 cols
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
      const ch = src[y][x];
      if (ch !== ".") rot[x][H2 - 1 - y] = ch;
    }
    const b = actionBounds(rot);
    const out = actionBlank(W2, H2);                  // final grid = original dims
    if (!b) return out;
    const bw = b.maxX - b.minX + 1, bh = b.maxY - b.minY + 1;
    const ox = Math.max(0, Math.round((W2 - bw) / 2));
    // mid-fall keeps the dramatic head-first pike (full rotated height);
    // the SETTLED body collapses toward the turf so the rest frame reads as
    // a sprawled dinosaur, not a body standing on its snout.
    //
    // WHAT WAS BROKEN. The settle used to multiply each row offset by 0.55
    // and write through an `out[ny][nx] === "."` guard. Several source rows
    // therefore mapped onto one destination row, the first writer won, and
    // every later pixel in that cell was silently thrown away. Because the
    // loop paints from the turf upward, the pixels discarded were always the
    // ones FURTHEST FROM THE GROUND — and on a body rotated onto its side
    // the axis being squashed is back-to-belly, so what got deleted was the
    // dorsal ridge (sail, plates, frill) and the top of the skull.
    // Measured across all 11 species: the settled cel kept 64.5% of the
    // standing body, and the helmet went 14 -> 7 px on trike, 3 -> 1 on
    // stego, 11 -> 6 on allo and spino. The owner reported it as characters
    // "condensed into pancakes" whose "body and/or head ceases to exist",
    // which is exactly what the numbers say.
    //
    // THE FIX: SETTLE BY SPILLING, NOT BY DELETING. A body dropping onto turf
    // compresses — the hollow space between the legs and under the belly
    // closes up — and it BULGES where the mass has nowhere to go. It does not
    // evaporate. So each column is packed down onto the ground and a pixel
    // whose row is already taken climbs to the nearest free row above it.
    // Because the scan still runs turf-side first, the body keeps its
    // back-to-belly ORDER (the dorsal ridge stays on top of the belly) while
    // every single pixel survives: mass is preserved exactly, by construction.
    const squash = settle ? 0.55 : 1;
    const bhOut = Math.max(5, Math.round((bh - 1) * squash) + 1);
    const ground = H2 - 2;
    const oy = Math.max(0, ground - (bhOut - 1));
    // paint from the ground row upward so turf-side pixels settle first
    for (let y = b.maxY; y >= b.minY; y--) for (let x = b.minX; x <= b.maxX; x++) {
      const ch = rot[y][x];
      if (ch === ".") continue;
      const dyBot = Math.round((b.maxY - y) * squash);
      const nx = ox + (x - b.minX);
      if (nx < 0 || nx >= W2) continue;
      let ny = oy + (bhOut - 1) - dyBot;
      if (ny >= H2) ny = H2 - 1;
      // climb away from the turf until this pixel has a row of its own
      while (ny > 0 && out[ny][nx] !== ".") ny--;
      if (out[ny][nx] === ".") out[ny][nx] = ch;
    }
    return out;
  }
  function actionLayAnchors(cells) {
    const b = actionBounds(cells);
    if (!b) return { ball: null, contact: null, hands: [] };
    return { ball: { x: Math.round((b.minX + b.maxX) / 2), y: Math.min(cells.length - 1, b.minY + 2) }, contact: null, hands: [] };
  }
  function actionLayFront(cells) {
    const b = actionBounds(cells);
    if (!b) return { x: 0, y: 0 };
    return { x: b.maxX, y: Math.min(cells.length - 1, b.minY + 2) };
  }

  function actionBackfallPosture(cells, rig, phase, prone) {
    // The tackled carrier is FOLDED, not flattened: like the reference footage,
    // it stays a full, intact, roughly upright dinosaur that doubles over as it
    // is driven down — head and shoulders pitched low, tail kicked up behind,
    // hind legs buckling.  Every part keeps its own pixels (helmet stays a
    // helmet, eye stays an eye); nothing is scaled or piled into a shallow band.
    const p = prone ? 1 : phase;
    // Pitch the whole body forward over its hips (a shear that tips it, keeping
    // full height) and lead with the head so the snout drops toward the turf.
    // gentler fold (owner: full pitch read as a pancake at field scale)
    cells = actionPitchForward(cells, rig, 0.10 + 0.08 * p, p >= 1 ? 1 : 0);
    rig = actionRig(cells, rig.key);
    cells = actionLeadWithHead(cells, rig, Math.round(1 + 2 * p));
    rig = actionRig(cells, rig.key);
    // Buckle the legs under the folding body so it reads as collapsing, not
    // standing — redrawn as clear folded dino limbs rather than a stride.
    cells = actionClearTackleHindLegs(cells, rig);
    cells = actionCompactTackleLegs(cells, rig, "fall");
    rig = actionRig(cells, rig.key);
    if (p >= 1) { cells = actionShift(cells, 0, 1); rig = actionRig(cells, rig.key); }
    return { cells, rig };
  }
  function actionDinoForeclaw(cells, rig, target) {
    // Most football dinosaurs have short forelimbs. Deinocheirus may reach a
    // little farther, T-rex reaches less, and pterosaurs use a beak/wing-root
    // contact. Horned and plated dinos lead with head/shoulder mass instead
    // of sprouting an arm their species does not have.
    if (rig.profile.wing) {
      const beak = actionClamp(rig, rig.head.x + 2, rig.head.y + 1);
      actionPut(cells, beak.x, beak.y, "p", false);
      return beak;
    }
    if (["carno", "trex", "rampage", "trike", "stego", "pachy"].includes(rig.key)) {
      return actionShoulderContact(cells, rig);
    }
    // Raptor-sized species have a deliberately tiny hook; only Deinocheirus
    // gets a visibly extended forelimb.  This keeps a ball interaction from
    // turning every player into a tiny human with a long arm.
    const reach = rig.profile.arms > 0 ? 3 : 1;
    const shoulder = rig.frontShoulder;
    const dx = Math.max(-reach, Math.min(reach, target.x - shoulder.x));
    const dy = Math.max(-1, Math.min(1, target.y - shoulder.y));
    const elbow = actionClamp(rig, shoulder.x + Math.round(dx * 0.55), shoulder.y + Math.round(dy * 0.55));
    const claw = actionClamp(rig, shoulder.x + dx, shoulder.y + dy);
    actionDinoLimb(cells, shoulder, elbow, claw);
    return claw;
  }
  function actionShoulderContact(cells, rig) {
    // The front of the head/shoulder is the contact point.  It gets a tiny
    // dark jaw/chest wedge rather than an outstretched human-looking arm.
    const contact = actionClamp(rig, rig.head.x + 1, rig.head.y + 2);
    actionPut(cells, contact.x, contact.y, "b", false);
    actionPut(cells, contact.x, contact.y + 1, "d", false);
    return contact;
  }
  function actionGroundWing(cells, rig, raise) {
    if (!rig.profile.wing) return;
    // The source sprite already owns the grounded folded wing. Adding an
    // extra wing line here makes a walking safety look as though it has begun
    // flying; only the real soar renderer selects wings-open art.
    if (!raise) return;
    const root = rig.backShoulder;
    const tip = { x: Math.max(0, root.x - 4), y: Math.max(0, root.y - (raise ? 4 : 1)) };
    actionLine(cells, root, tip, "d");
    actionLine(cells, { x: root.x - 1, y: root.y + 1 }, { x: Math.max(0, tip.x + 1), y: tip.y + 1 }, "b");
    actionPut(cells, tip.x, tip.y, "p", true);
  }
  function actionClamp(rig, x, y) { return { x: Math.max(0, Math.min(rig.w - 1, x)), y: Math.max(0, Math.min(rig.h - 1, y)) }; }

  function compactActionFrame(sourceMap, key, action, fi, count) {
    let cells = actionCells(sourceMap);
    const phase = count <= 1 ? 1 : fi / (count - 1);
    // Ambient flyers never use field action art, but retaining compact maps
    // keeps the action API total and avoids a special-case renderer branch.
    if (cells.length < 12) return { map: actionRows(cells), anchor: { ball: null, contact: null, hands: [] } };

    let rig = actionRig(cells, key);
    const kind = action === "catch" ? "catchHigh" : action;
    // A compact action can move a natural foreclaw only as far as that
    // species permits.  In particular, `arms: -1` means T-rex-short, not a
    // truthy invitation to grow a long reaching arm.
    const reach = rig.profile.arms > 0 ? 3 : rig.profile.wing ? 2 : rig.profile.arms < 0 ? 1 : 1;
    const ballAt = (x, y) => ({ x, y });
    let anchor = { ball: null, contact: null, hands: [] };

    if (kind === "tackle") {
      // Launch -> shoulder drive -> deeper drive.  All three cels are the
      // head-and-shoulder-first LUNGE, dropping lower each frame; the tackler
      // keeps its full upright body and intact head throughout the hit.  The
      // lasting flat REST is drawn by the renderer as a real quarter-turn of
      // the whole sprite (the "prone" path), so no squashed lay cel is baked.
      ({ cells, rig } = actionDrivePosture(cells, rig, 1));
      cells = actionLean(cells, rig, 1); rig = actionRig(cells, key);
      cells = actionLeadWithHead(cells, rig, fi === 0 ? 2 : fi === 1 ? 3 : 4); rig = actionRig(cells, key);
      if (fi >= 1) { cells = actionShift(cells, 0, fi + 1); rig = actionRig(cells, key); }
      cells = actionClearTackleHindLegs(cells, rig);
      cells = actionCompactTackleLegs(cells, rig, "dive");
      rig = actionRig(cells, key);
      const contact = actionShoulderContact(cells, rig);
      actionGroundWing(cells, rig, false);
      anchor = { ball: ballAt(rig.torso.maxX - 1, rig.torso.maxY - 1), contact, hands: [contact] };
    } else if (kind === "dive") {
      // Launch, then LAYOUT: the first beat is the chest-first drive off the
      // legs; from mid-dive on, the body is genuinely horizontal (the whole
      // rotated species map — jumpT supplies the altitude). This is the
      // Retro Bowl "dive is a horizontal body" read.
      if (phase < 0.34) {
        ({ cells, rig } = actionDrivePosture(cells, rig, Math.min(0.75, phase + 0.25)));
        cells = actionClearTackleHindLegs(cells, rig);
        cells = actionCompactTackleLegs(cells, rig, "dive"); rig = actionRig(cells, key);
        const contact = actionShoulderContact(cells, rig);
        actionGroundWing(cells, rig, false);
        anchor = { ball: ballAt(rig.torso.maxX - 1, rig.torso.maxY), contact, hands: [contact] };
      } else {
        cells = actionLayFlat(sourceMap, false);
        // ball rides at the front of the layout, tucked under the chin
        const front = actionLayFront(cells);
        anchor = { ball: ballAt(Math.max(0, front.x - 2), front.y + 1), contact: front, hands: [] };
      }
    } else if (kind === "tackled" || kind === "prone") {
      // The fall is a two-act read: the first half FOLDS (impact), the back
      // half actually LIES DOWN — a true horizontal body built from the
      // species' own pixels (see actionLayFlat). The old all-fold version
      // never went horizontal and read as pancake mush at field scale.
      //
      // FOUR DISTINCT SILHOUETTES: fold -> deeper fold -> full fold -> settle.
      // Both fold cels used to sample `phase` directly (0 and 0.33), which put
      // frame 0 at pitch 0.10 — still visually STANDING — and frame 1 only
      // 0.027 further over. Two near-identical uprights meant the whole
      // collapse landed in a single step and read as a snap, not a fall. The
      // pitch/head-lead curve inside actionBackfallPosture is owner-tuned
      // (LESSON #23) and untouched; only WHICH point on it each cel samples
      // has changed.
      //
      // THESE CELS ARE FOLDS, NOT FLATTENINGS, AND THAT IS A DESIGN LAW —
      // actionBackfallPosture states it directly: the tackled carrier "stays a
      // full, intact, roughly upright dinosaur that doubles over as it is
      // driven down ... every part keeps its own pixels (helmet stays a helmet,
      // eye stays an eye); nothing is scaled or piled into a shallow band", and
      // the pitch is deliberately gentle because "owner: full pitch read as a
      // pancake at field scale".
      //
      // The last two cels used to ignore that and call actionLayFlat, which
      // TRANSPOSED the body 90 degrees. That is the wrong operation for these
      // sprites: a dino is already a long horizontal animal, so carno goes
      // 14x14 -> 14x14 and nothing lies down — the body is stood on its neck
      // and the helmet moves from (10,3) to (12,11). The 0.55 vertical squash
      // downstream existed to partly hide that, and paid by DELETING every
      // pixel that collided (64.5% of the body survived; the helmet went 14->7
      // px on trike and 3->1 on stego). Replacing the transpose with a
      // shear-and-collapse sprawl removed the neck-standing and kept 100% of
      // the mass, but smeared the helmet into a horizontal bar on 6 of 12
      // species — because ANY attempt to pile a 16x16 dino into a shallow band
      // has to densify past the point where the parts stay legible. The grid
      // binds in both directions: laying the body out by shear needs ~24px of
      // width and there are 16. Which is exactly what the law above already
      // said, so the cels are folds now and the flatten is gone.
      //
      // The fold ramp gains a third sample (0.40 / 0.70 / 1.00) so the arc is
      // still four distinct reads without a flatten to supply the last one,
      // and the REST cel settles by dropping the helmet, skull and neck into
      // the shoulder line as whole scan lines (actionDropTackleUpperMass —
      // "rather than rotating individual pixels ... without shredding a 16px
      // silhouette into holes") plus one row of sag. That is a lower, heavier
      // silhouette than the fold, built with no scaling and no piling.
      const layFrom = kind === "prone" ? 0 : count;
      if (fi >= layFrom) {
        ({ cells, rig } = actionBackfallPosture(cells, rig, 1, true));
        actionGroundWing(cells, rig, false);
        const cover = actionClamp(rig, rig.torso.maxX - 1, rig.torso.maxY - 1);
        anchor = { ball: ballAt(cover.x, cover.y), contact: null, hands: [] };
      } else {
        const foldP = 0.40 + 0.60 * (fi / Math.max(1, count - 1));
        ({ cells, rig } = actionBackfallPosture(cells, rig, foldP, false));
        // The owner-tuned fold curve saturates: actionLeadWithHead is
        // round(1 + 2p), which buckets four samples into three values, so two
        // cels always share a head-lead and read as a duplicate. The original
        // pack papered over that by making the last two cels a FLATTEN, which
        // is the very thing actionBackfallPosture forbids. Variety comes from
        // the BODY instead, with no scaling and no piling: cel 1 leans a pixel
        // further over its hips, and the rest cel splays the hind legs out of
        // the tuck ("dive") because a body that has stopped moving is no longer
        // driving through anything.
        if (fi === 1) { cells = actionLean(cells, rig, 1); rig = actionRig(cells, key); }
        if (fi >= count - 1) { cells = actionCompactTackleLegs(cells, rig, "dive"); rig = actionRig(cells, key); }
        const cover = actionClamp(rig, rig.torso.maxX - 1, rig.torso.maxY - 1);
        actionGroundWing(cells, rig, false);
        anchor = { ball: ballAt(cover.x, cover.y), contact: null, hands: [] };
      }
    } else if (kind === "getup") {
      // STANDING BACK UP — the reverse arc of the backward fall: pushed off
      // the turf → crouched under the hips → nearly upright. A tackled dino
      // visibly rises through its own intact body instead of snapping from a
      // laid-out cel straight into the run cycle.
      if (fi === 0) {
        // Still mostly down, but the head and chest have pushed off the turf.
        ({ cells, rig } = actionBackfallPosture(cells, rig, 1, false));
        const chestCut = Math.min(rig.h - 2, rig.head.y + 3);
        cells = actionRemap(cells, (x, y) => ({ x, y: y <= chestCut ? y - 1 : y }));
      } else if (fi === 1) {
        // Crouch: the whole body gathers low over folded hind legs.
        cells = actionShift(cells, 0, 2); rig = actionRig(cells, key);
        cells = actionClearTackleHindLegs(cells, rig);
        cells = actionCompactTackleLegs(cells, rig, "fall");
        rig = actionRig(cells, key);
        cells = actionLean(cells, rig, 1);
      } else if (fi === 2) {
        // Rising: original stance with a small forward drive off the back foot.
        cells = actionShift(cells, 0, 1); rig = actionRig(cells, key);
        cells = actionLean(cells, rig, 1);
      } else {
        // Recovered: baseline height with the last of the forward lean — one
        // beat away from rejoining the walk cycle.
        cells = actionLean(cells, rig, 1);
      }
      rig = actionRig(cells, key);
      const tuck = actionClamp(rig, rig.torso.maxX - 1, rig.torso.minY + 4);
      actionGroundWing(cells, rig, false);
      anchor = { ball: ballAt(tuck.x, tuck.y), contact: null, hands: [] };
    } else if (kind === "diveCatch") {
      // The stretched reception: a load beat, then a genuinely HORIZONTAL
      // layout (the rotated species body) with the ball at the front claws.
      if (fi === 0) {
        cells = actionLean(cells, rig, 1); rig = actionRig(cells, key);
        cells = actionPitchForward(cells, rig, 0.10, 0); rig = actionRig(cells, key);
        cells = actionLeadWithHead(cells, rig, 1); rig = actionRig(cells, key);
        const load = actionClamp(rig, rig.head.x + 1 + reach, rig.frontShoulder.y - 1);
        const claw = actionDinoForeclaw(cells, rig, load);
        actionGroundWing(cells, rig, false);
        anchor = { ball: ballAt(claw.x, claw.y - 1), contact: claw, hands: [claw] };
      } else {
        cells = actionLayFlat(sourceMap, false);
        const front = actionLayFront(cells);
        const grab = { x: Math.min(cells[0].length - 1, front.x + 1), y: front.y };
        anchor = { ball: ballAt(grab.x, Math.max(0, grab.y - 1)), contact: grab, hands: [grab] };
      }
    } else if (kind === "catchHigh") {
      // Load -> high-point -> chest secure. The catch is led by a head,
      // beak, or species-appropriate claw; no frame paints a human glove.
      if (fi === 1) {
        cells = actionShift(cells, 0, -1);
      } else if (fi === 2) {
        // Coming down off the high-point: one row of drop before the secure.
        cells = actionShift(cells, 0, 1);
      }
      rig = actionRig(cells, key);
      if (fi === 1) {
        const highY = Math.max(0, rig.head.y - 2 - (rig.profile.horn || rig.profile.crest ? 1 : 0));
        const reachTarget = actionClamp(rig, rig.head.x + 1 + reach, highY + 1);
        const claw = actionDinoForeclaw(cells, rig, reachTarget);
        // The football lands at the actual species contact point: a claw,
        // horn/shoulder mass, or Quetz's beak. That keeps it supported by the
        // anatomy rather than floating between invented hands.
        const ball = actionClamp(rig, claw.x, claw.y - 1);
        actionGroundWing(cells, rig, false);
        anchor = { ball: ballAt(ball.x, ball.y), contact: claw, hands: [claw] };
      } else if (fi === 0) {
        const load = actionClamp(rig, rig.head.x + 1 + reach, rig.frontShoulder.y - 1);
        const claw = actionDinoForeclaw(cells, rig, load);
        const ball = actionClamp(rig, claw.x, claw.y - 1);
        actionGroundWing(cells, rig, false);
        anchor = { ball: ballAt(ball.x, ball.y), contact: claw, hands: [claw] };
      } else if (fi === 2) {
        // The coming-down in-between: the football is already pulled to the
        // chest while the body drops back toward the turf.
        const chest = actionClamp(rig, rig.torso.maxX - 1, rig.torso.minY + 2);
        const claw = actionDinoForeclaw(cells, rig, chest);
        actionGroundWing(cells, rig, false);
        anchor = { ball: ballAt(chest.x, chest.y), contact: claw, hands: [claw] };
      } else {
        const secure = actionClamp(rig, rig.torso.maxX - 1, rig.torso.minY + 4);
        const claw = actionDinoForeclaw(cells, rig, secure);
        actionGroundWing(cells, rig, false);
        anchor = { ball: ballAt(secure.x, secure.y), contact: claw, hands: [claw] };
      }
    } else if (kind === "catchLow") {
      // A low catch is a lowered snout/shoulder scoop, not an elastic arm
      // reaching down from the torso.
      cells = actionPitchForward(cells, rig, 0.10, 0); rig = actionRig(cells, key);
      const scoop = actionClamp(rig, rig.head.x + 1 + reach, rig.torso.maxY);
      const claw = actionDinoForeclaw(cells, rig, scoop);
      const ball = actionClamp(rig, claw.x, claw.y);
      actionGroundWing(cells, rig, false);
      anchor = { ball: ballAt(ball.x, ball.y), contact: claw, hands: [claw] };
    } else if (kind === "throw") {
      // The quarterback plants, tucks the ball by the shoulder, releases at
      // HEAD height — the ball above the helmet is what sells a throw at
      // 16px — then follows through forward.  The live projectile owns the
      // long arc; the species claw stays anatomy-limited throughout.
      if (fi > 0) { cells = actionLean(cells, rig, 2); rig = actionRig(cells, key); } // plant lean
      const release = actionClamp(rig, rig.head.x + 1, Math.max(0, rig.head.y - 2));
      const target = fi === 0
        ? actionClamp(rig, rig.frontShoulder.x + 1, rig.frontShoulder.y - 1)
        : fi === 1
          ? release
          : actionClamp(rig, rig.head.x + 2 + reach, rig.head.y + 1);
      const claw = actionDinoForeclaw(cells, rig, target);
      // At the release cel the football rides the release point over the
      // helmet, mid-leaving the claw; before and after it stays on the claw.
      const ball = fi === 1
        ? actionClamp(rig, release.x, Math.max(0, release.y - 1))
        : actionClamp(rig, claw.x + (fi > 0 ? 1 : 0), claw.y - 1);
      actionGroundWing(cells, rig, false);
      anchor = { ball: ballAt(ball.x, ball.y), contact: claw, hands: [claw] };
    } else if (kind === "celebrate") {
      // A first down is a real victory HOP, not a 1px twitch: crouch, then a
      // clearly airborne cel with the feet tucked (the same trick that sells
      // the dive cels), then a landing plant, then a tail-flick recover.  It
      // remains recognizably dinosaur anatomy in every species; only
      // long-armed Deinocheirus adds a clear downfield point.
      if (fi === 0) {
        // Crouch: load back on the hips and sink one row — the anticipation
        // that makes the next cel read as a leap.
        cells = actionLean(cells, rig, -1); rig = actionRig(cells, key);
        cells = actionShift(cells, 0, 1);
      } else if (fi === 1) {
        // Airborne: the entire intact dino rises three rows with its hind
        // legs tucked under the belly, leaving clear air beneath the
        // silhouette instead of a standing pose nudged upward.
        cells = actionShift(cells, 0, -3); rig = actionRig(cells, key);
        cells = actionClearTackleHindLegs(cells, rig);
        cells = actionCompactTackleLegs(cells, rig, "fall");
      } else if (fi === 2) {
        // Land: plant forward with the head leading the bounce down—the
        // compact, species-neutral first-down strut.
        cells = actionLean(cells, rig, 2); rig = actionRig(cells, key);
        cells = actionLeadWithHead(cells, rig, 1);
      } else {
        // Recover: neutral stance with the tail tip flicked up — the little
        // after-bounce that closes the celebration.
        cells = actionCells(walkTailTip(actionRows(cells), -1));
      }
      rig = actionRig(cells, key);
      const tuck = actionClamp(rig, rig.torso.maxX - 1, rig.torso.minY + 4);
      const tuckClaw = actionDinoForeclaw(cells, rig, tuck);
      let gesture = actionShoulderContact(cells, rig);
      if (rig.profile.arms > 0) {
        const point = actionClamp(rig, rig.head.x + 3, rig.frontShoulder.y);
        gesture = actionDinoForeclaw(cells, rig, point);
      }
      actionGroundWing(cells, rig, false);
      anchor = { ball: ballAt(tuck.x, tuck.y), contact: gesture, hands: [tuckClaw, gesture] };
    } else if (kind === "stiff") {
      // A HEAD-BUTT — the universal dino shrug-off.  Every species carries a
      // skull and a helmet, so instead of a short, hard-to-read forelimb shove
      // the carrier lowers its head and rams the helmet/horns/dome/beak into
      // the tackler.  The three cels are WIND-UP → STRIKE → RECOIL: the strike
      // is the point of contact (all the forward head drive happens here, into
      // the hit — never after it), then the head bounces back toward neutral.
      // The ball stays tucked on the far side throughout.
      if (fi === 0) {
        // Wind up: rock onto the hips, head raised and back to load the strike.
        cells = actionLean(cells, rig, -1); rig = actionRig(cells, key);
        cells = actionShift(cells, 0, -1); rig = actionRig(cells, key);
      } else if (fi === 1) {
        // Strike: pitch the whole body forward over the hips and drive the head
        // down-and-forward so the helmet is the leading point of contact.
        cells = actionLean(cells, rig, 3); rig = actionRig(cells, key);
        cells = actionPitchForward(cells, rig, 0.18, 0); rig = actionRig(cells, key);
        cells = actionLeadWithHead(cells, rig, 4); rig = actionRig(cells, key);
      } else if (fi === 2) {
        // Strike-settle: the in-between off the hit — head still low and
        // forward of neutral, but the drive itself is finished.
        cells = actionLean(cells, rig, 2); rig = actionRig(cells, key);
        cells = actionLeadWithHead(cells, rig, 2); rig = actionRig(cells, key);
      } else {
        // Recoil: the head snaps back toward neutral off the contact — it does
        // NOT keep pushing forward, which read as momentum after the whistle.
        cells = actionLean(cells, rig, 1); rig = actionRig(cells, key);
        cells = actionLeadWithHead(cells, rig, 1); rig = actionRig(cells, key);
      }
      // Contact point = the front of the driven skull/helmet.
      const contact = actionClamp(rig, rig.head.x + 2, rig.head.y + (fi === 1 ? 1 : 0));
      const tuck = actionClamp(rig, rig.torso.minX + 2, rig.torso.minY + 4);
      actionGroundWing(cells, rig, false);
      anchor = { ball: ballAt(tuck.x, tuck.y), contact, hands: [contact] };
    } else if (kind === "shoved") {
      // The stiff-armed tackler is knocked back and off balance: the whole
      // intact body reels away from the contact, head snapping back over its
      // hips, hind legs staggering — never a flattened slab.
      // A real reel-back ARC, one distinct silhouette per cel: snapped back ->
      // DEEPEST recoil (knee buckles, drops a row) -> staggering recovery, still
      // sliding backwards -> settled off balance. Every cel used to funnel
      // through lean -2/-3/-2/-2, and because the leg redraw below erases the
      // only difference between the two source walk frames, cels 0, 2 and 3 came
      // out PIXEL-IDENTICAL — a 4-frame pack that actually played 2 poses, on
      // the most frequent contact in line play.
      cells = actionLean(cells, rig, fi === 0 ? -2 : fi === 1 ? -4 : fi === 2 ? -3 : -1);
      rig = actionRig(cells, key);
      if (fi === 1) { cells = actionShift(cells, -1, 1); rig = actionRig(cells, key); }
      else if (fi === 2) { cells = actionShift(cells, -1, 0); rig = actionRig(cells, key); }
      cells = actionClearTackleHindLegs(cells, rig);
      cells = actionCompactTackleLegs(cells, rig, "dive"); rig = actionRig(cells, key);
      const gesture = actionShoulderContact(cells, rig);
      actionGroundWing(cells, rig, false);
      anchor = { ball: null, contact: gesture, hands: [gesture] };
    }
    return { map: actionRows(cells), anchor };
  }
  function scaleActionPoint(point, scale) {
    return point ? { x: (point.x + 0.5) * scale, y: (point.y + 0.5) * scale } : null;
  }
  function scaleActionAnchor(anchor, scale) {
    return {
      ball: scaleActionPoint(anchor.ball, scale),
      contact: scaleActionPoint(anchor.contact, scale),
      hands: (anchor.hands || []).map((point) => scaleActionPoint(point, scale)),
    };
  }
  function mirrorActionAnchor(anchor, width) {
    const flip = (point) => point ? { x: width - point.x, y: point.y } : null;
    return { ball: flip(anchor.ball), contact: flip(anchor.contact), hands: anchor.hands.map(flip) };
  }
  function lazy(obj, name, make) {
    Object.defineProperty(obj, name, { enumerable: true, configurable: true, get() {
      const v = make(); Object.defineProperty(obj, name, { value: v, enumerable: true }); return v;
    } });
  }
  function buildCompactActionPack(spec, jersey, helmet, key, action, scale, rampage, look) {
    const frames = [], rawAnchors = [];
    // Quetz frame 2+ is intentionally wings-open flight art. Grounded action
    // packs (catch, tackle, celebrate, etc.) may only be authored from its
    // two folded-wing walk maps; actual flight is selected separately by
    // `soarT` in the gameplay renderer.
    const actionSourceFrames = key === "quetz" ? spec.frames.slice(0, 2) : spec.frames;
    const count = actionSourceFrames[0].length < 12 ? actionSourceFrames.length : 4;
    for (let fi = 0; fi < count; fi++) {
      // Pin every action cel to a CONTACT walk frame (map 0 or 2).  The pass
      // frames carry a baked 1-row bounce that must never leak into tackled,
      // prone, or other grounded action art.
      const source = actionSourceFrames[(fi % 2) * 2 % actionSourceFrames.length];
      const authored = compactActionFrame(source, key, action, fi, count);
      frames.push(authored.map); rawAnchors.push(authored.anchor);
    }
    const pack = buildSpecies({ body: spec.body, accent: spec.accent, frames }, jersey, helmet, scale, rampage,
      DNA[key] && { key, look, action, hands: rawAnchors.map((a) => a.hands && a.hands[0] && { x: a.hands[0].x + .5, y: a.hands[0].y + .5 }) });
    const right = rawAnchors.map((anchor) => scaleActionAnchor(anchor, scale));
    pack.action = action;
    pack.compact = true;
    pack.anchor = { R: right, L: right.map((anchor) => mirrorActionAnchor(anchor, pack.w)) };
    return pack;
  }
  function buildCompactActions(spec, jersey, helmet, key, scale, rampage, look) {
    // each pack is painted the first time somebody plays it, so a kickoff does
    // not wait on 13 species x 13 actions x 2 teams of art nobody may see
    const actions = {};
    for (const action of COMPACT_ACTION_KEYS) lazy(actions, action, () => buildCompactActionPack(spec, jersey, helmet, key, action, scale, rampage, look));
    return actions;
  }

  const SPECIES_KEYS = ["troodon", "carno", "pachy", "veloci", "deino", "trike",
    "stego", "allo", "spino", "deinony", "quetz", "trex", "ptero"];

  // The stands use the same species silhouettes as the players, but do not
  // use team colours as clothing.  Keeping the full list public lets the
  // crowd choose a mixed herd without reaching into the private sprite data.
  const FAN_SPECIES_KEYS = SPECIES_KEYS.slice();

  function buildFanSprites(scale) {
    scale = scale || 1;
    const out = {};
    for (const k of FAN_SPECIES_KEYS) {
      const spec = SPECIES[k];
      // The existing maps label uniform pixels as j/h.  Reusing the dino's
      // body colour for both removes the jersey and helmet without flattening
      // its silhouette, eye, snout, horns, plates, sail, or feather detail.
      const skin = spec.body[0];
      out[k] = buildSpecies(spec, skin, skin, scale, false);
    }
    return out;
  }

  function buildTeamSprites(jersey, helmet, scale) {
    scale = scale || 2;
    const out = {};
    // Every action pack is built from the matching compact species map. The
    // renderer selects `sheet[species].actions[action]` when an action is live.
    const whole = (k, look, sc, rampage) => {
      const spec = SPECIES[k], base = buildSpecies(spec, jersey, helmet, sc, rampage, DNA[k] && { key: k, look });
      base.actions = buildCompactActions(spec, jersey, helmet, k, sc, rampage, look);
      // Dedicated idle pack (an additive property): [stand, breath, blink].
      // The gameplay selector prefers it only when a dino is standing still,
      // so formations breathe and blink instead of strobing their walk legs.
      if (IDLE_MAPS[k]) lazy(base, "idle", () => buildSpecies({ body: spec.body, accent: spec.accent, frames: IDLE_MAPS[k] }, jersey, helmet, sc, rampage, { key: k, look, idle: true }));
      return base;
    };
    for (const k of SPECIES_KEYS) lazy(out, k, () => whole(k, null, scale, false));
    lazy(out, "rampage", () => whole("trex", null, scale * 2, true));
    // one man's own look (a quarterback, a legend, your career dino): same
    // maps, masks and anchors as his species, his own skin and gear
    const looks = {};
    Object.defineProperty(out, "dressed", { value: (k, look) => {
      if (!look || !(DNA[k] || k === "rampage")) return out[k];
      const id = k + JSON.stringify(look);
      return looks[id] || (looks[id] = k === "rampage" ? whole("trex", look, scale * 2, true) : whole(k, look, scale, false));
    } });
    return out;
  }

  // ONE species, standing pack only — no action packs, no idle pack, no
  // rampager. WHAT WAS BROKEN: the MEET THE QBS gallery needs two walk cels of
  // one species for each of 32 teams, and it asked buildTeamSprites for them.
  // That paints every species, every action pack and the double-scale
  // rampager: measured 1,590 canvases and ~820ms PER TEAM, so the gallery's
  // first frame held the main thread for ~26 SECONDS. Chrome drops the canvas
  // (grey screen), the Web Audio scheduler starves (music stutters in and
  // out) and every input queues behind it. This builds ~1/60th of that.
  function buildSpeciesSprites(key, jersey, helmet, scale, look, hd) {
    const spec = SPECIES[key];
    if (!spec) return null;
    return buildSpecies(spec, jersey, helmet, scale || 2, false, DNA[key] && { key, look, hd });
  }

  function buildBall(scale) {
    scale = scale || 2;
    const map = [
      "..nnnn..",
      ".nnwwnn.",
      "nnnwwnnn",
      ".nnwwnn.",
      "..nnnn..",
    ];
    const pal = { n: "#8a4a1f", w: "#f4f6f1" };
    const c = makeCanvas(8 * scale, 5 * scale);
    drawMap(c.getContext("2d"), map, pal, scale, 0, 0);
    return c;
  }

  // small snowball (for the crowd to throw)
  function buildSnowball(scale) {
    scale = scale || 2;
    const map = ["..ww..", ".wwww.", "wwwwlw", ".wwww.", "..ww.."];
    const pal = { w: "#f4f6f1", l: "#c9d4df" };
    const c = makeCanvas(6 * scale, 5 * scale);
    drawMap(c.getContext("2d"), map, pal, scale, 0, 0);
    return c;
  }

  window.DinoSprites = {
    buildTeamSprites, buildSpeciesSprites, buildFanSprites, buildBall, buildSnowball, drawMap, makeCanvas,
    SPECIES_KEYS, FAN_SPECIES_KEYS, COMPACT_ACTION_KEYS,
  };
})();
