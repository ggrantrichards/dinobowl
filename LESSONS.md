# LESSONS.md — design truths & past mistakes (do not repeat)

Running log of hard-won rules from play-tests and regressions. Read this
before touching physics, animation, clock, or audio code.

## Design truths (from the owner's play-tests)

1. **Physics exists to make contested moments LEGIBLE, not to make bodies
   rigid.** The one hard requirement: on 50/50 balls the receiver and DB must
   be visibly separate — clear WHO is WHERE — so a pick or a contested catch
   feels fair. Firm no-overlap separation belongs ONLY at: presnap alignment,
   ball-in-air, loose-ball scrums. Everywhere else (live line play, pursuit,
   carries) contact must be soft, springy, and capped per frame: bump and
   slide, never box out. Rigid live physics caused: D-line unable to spin off
   blocks, 100% reliable box-outs, pursuit walled by teammates, untackleable
   carriers.
2. **Never overwrite an in-flight contact animation with a new pose.** The
   first-down celebration used to `playPose("celebrate")` the instant the
   whistle blew, which (a) cut the tackle cel and (b) broke the
   tackle-pair overlap exemption, so the solver teleported the two bodies
   apart mid-wrap — "the tackle you never see." Sequence with a pose chain
   instead: `tackled → prone → getup → celebrate`.
3. **Players must STAND UP.** Prone → run-cycle snap-cuts read as glitches.
   The `getup` compact action (turf push → crouch → rise) exists for this;
   any new knockdown state needs a rise path through it.
4. **The quarter clock never ends a live play.** 0:00 mid-snap → the play
   runs to the whistle (tackle/OOB/score), THEN the quarter/game ends. Also
   show the "0:00 — play runs to the whistle!" banner: a correct rule that is
   invisible reads as a bug.
5. **Speed target:** SPEED_SCALE 0.6 at YPX 24 ≈ 3.8 yd/s top speed — exactly
   50% of the stripped build's on-screen speed that was reported as "40 yards
   in 2.5 seconds." Do not remove the scale or the min-speed floor.

## Process rules

6. **A live human play-test outranks everything.** QA still-frames and
   headless sims both passed while live play was broken (sequencing, physics
   feel). Frame exports prove art; only play proves feel. Budget for a human
   pass after any physics/animation change.
7. **This environment is headless:** requestAnimationFrame does not tick in
   the browser pane and screenshots need the pane displayed. Verify via the
   Node harness (`tests/`), canvas `toDataURL` exports, and the `?qa=1`
   deterministic scenes.
8. **Harness gotchas:** `step(ms)` takes MILLISECONDS (use the exported
   `stepFor(seconds)`, never a homemade one); boot with the exact Enter
   sequence from test_all (Enter-spam can land in the wrong mode); pin
   `g.weather` to CLEAR in tests that pin `Math.random` (RAIN puddle checks
   otherwise stagger everyone); poll for state transitions instead of fixed
   waits (dead-ball beats, replays, and slow-mo stretch wall-clock time).
9. **Slow-mo steals test time.** `impactMoment` freeze/slow reduces game-time
   inside fixed step windows; keep the fumble beat short (the loose-ball
   scramble must play near full speed — recovery is gated on `ball.t > 0.45`
   of game time).
10. **The "migration" trap:** never accept a smaller rewrite of game.js /
    sprites.js without diffing — the 2026-07 "new" build silently deleted
    ~3,400 lines (AI, physics, animation system, modes, speed governor). The
    repo `static/game/` files are the source of truth.

## Operations

11. **Deploy:** `firebase deploy --only hosting --project football-dino`
    from the repo root; the live site is https://football-dino.web.app/game/
    and serves `static/game/`. Verify after deploy by curling game.js and
    grepping for a marker (`impactMoment`, `getup`).
12. **Local play:** `python app.py` (port 5000, .claude/launch.json name
    "gridiron") or `python -m http.server` from `static/`. Browsers cache
    game.js/sprites.js aggressively — hard-reload or cache-bust after edits.
13. **Full check before shipping:** test_all, test_clock, test_getup,
    test_game_feel, test_batch3, test_batch4, test_overhaul, test_online,
    **test_aa_glitchless** (added 2026-08-12), soak (3 full games, no runtime
    errors). **NINE suites, 285 assertions** — that is the number to preserve. (batch3's old "avg block hold"
    assertion was remembered as "≥0.9s" but actually guarded 0.72 — its
    stale comment said 0.9. Since the Change-2 grind model it is a two-sided
    0.95-2.0s band on a deterministic accumulator, no longer flaky by design.)

## Round-3 additions (offense-first pass, QA-agent loop)

14. **Rate-limiting is not softness.** A 3px/frame correction cap is 180px/s —
    faster than anyone walks — so it is still a wall. Softness = a legal
    equilibrium overlap (grapple core at ~55% of contact range), enforced only
    beyond it. AND the movement AI must agree: the blocker latch targeted full
    contact range, so physics allowed overlap the AI never used (3% measured
    until the latch target was scaled too).
15. **Per-frame probability rolls are rate bugs.** The lane-pick check rolled
    every FRAME a defender trailed the receiver — a 30%/frame roll is a
    certainty per throw. Roll once per event (per throw / per contact), never
    per tick. Grep for `Math.random() < p` inside per-frame loops when a rate
    is inexplicably high.
16. **Attribute outcomes to harness vs engine before tuning.** The pilot's
    space-press right after each throw mistimed every catch jump and made the
    engine look broken. Instrument branch telemetry (qaT tags) FIRST; tune
    second. Also: a scripted pilot's ceiling is not the engine's ceiling —
    the CPU hit 7.5 yds/att in the same games where the pilot managed 1.7.
17. **Offense-first is a design stance, encode it everywhere symmetric code
    hides defense bias**: default DB jump (80) > WR (72) quietly decided
    every 50/50; equal-split contested physics, receiver contest edge (+9),
    AI receivers timing leaps more often than DBs, grapple share 32/68.
18. **Tests can enshrine dead design.** Five assertions guarded the old
    defense-favoring constants; update the TEST with a comment when the
    design deliberately moved (never to make a broken thing look fixed).

## Round-6 additions (decompiled-source alignment)

19. **The real Retro Bowl has NO dice at the moments of truth.** Catches are
    spatial windows (defender window ≈0.6-0.75× the receiver's, no INTs
    within 5yds of the throw, flat offense bias); tackles are strength
    accumulation in a LOCKED grapple (the tackler rides the carrier until
    the pour beats his threshold — drag-the-pile is emergent); throws have
    ZERO accuracy scatter (arm = velocity/range + fatigue). Fairness = the
    player can always see WHY. Source mined in RETRO_BOWL_MECHANICS.md from
    the GameMaker HTML5 export (github mirrors host it; gml_Script_* names
    survive minification).
20. **When adding an accumulation/engagement model, hunt down every
    old-throttle**: the per-arrival `tackleCd = 0.5` silently broke the
    grapple (contact fired once per half-second); the "dazed" fallback
    branch detached the tackler. Deterministic models need PERSISTENT
    engagement — remove one-shot cooldowns and re-anchor escapes as the
    only detach paths.
21. **Removing randomness shifts distributions elsewhere** — zero-scatter
    throws landed ON the receiver every time, inflating contested-catch
    entries and INTs until the contest gate matched the source's window
    ratio. Align the whole chain, not one link.
22. **Owner keepers vs source**: play-call cards, playable defense, the
    timed-jump duel, no kick returns, dino powers — deliberate divergences;
    everything else follows the decompiled source. Check the SETTINGS menu
    defaults before assuming a behavior is missing.

## Round-8 additions (catch-legibility pass, 2026-07-28)

24. **A 2-game qa_botgame run is statistical noise.** The same build produced
    pilot 29%, 55%, and 79% comp across three 2-game runs (matchup + small-N
    variance). Never accept or reject a balance change on fewer than ~6 games,
    and diff the TELEMETRY DISTRIBUTION (tele tags), never just the topline.
25. **The books must balance.** resolveArrival pushes `arrive:*` and
    intercepted() pushes `icall:*` tele tags; arrivals must ≈ attempts and
    icall must equal the sum of int:* cause tags. A mismatch means a code path
    without a cause tag — that IS the legibility regression (LESSON #19), and
    it's machine-checkable. Keep the instrumentation (it only runs under qaTele).
26. **Contested-entry rate is the passing-feel metric that matters.** With
    zero-scatter throws every ball lands in the receiver's window, so the
    outcome distribution is decided by how often a defender is close enough to
    force the 50/50 duel: measured 68-77% of arrivals (ct: tags / arrive:
    tags) — in real Retro Bowl contested catches are the MINORITY. Coverage
    cushion, not catch dice, is the lever that moves comp% and INT rate.
    AMENDMENT (post Change-2): widening the standing cushion (22→28px) did
    NOT move contested-entry (still ~80%) — breakOnBall lets DBs close
    60-110px during a 0.6-1s flight, dwarfing any presnap cushion. The real
    lever is flight-time closing speed/reaction, which interacts with the
    owner-keeper timed duel → needs an owner call, not an autonomous change.
    Outcomes still landed in band (pilot 77%/2.7 INT-gm, CPU 67%/1.7)
    because the duel itself is offense-tilted; high contest rate may even be
    the right Dino Bowl feel. Judge in the live play-test.

## Round-7 tuning (owner play-test)

23. **Tackle collapse tuning:** fold pitch 0.10+0.08p with head-lead 1+2p (a
    0.14+0.14p pitch read as a pancake); tackled cel 0.42s, wrap 0.34s,
    slow-mo ≤0.2s, proneT 0.4 — the takedown must resolve in under a second
    of screen time. Forced-fumble terms run at roughly HALF their v1 values
    (base 0.005, hardHit fresh 0.07); goal fork is ±30px with makes threading
    MID±8 — snug like the reference.

## Offense payoff pass (2026-12-22)

24. **A receiver must keep the gear he was thrown open in.** Routes now reach a
    top gear upfield (`strideGear`). The first cut dropped the target back to
    1.06x when the ball left the hand, so every ball led for his real speed beat
    him to the spot: 39 of 63 perfectly aimed deep balls were intercepted in one
    matchup, 1 of 66 once he kept the gear. If route speed changes, change the
    ball-in-the-air speed with it. Guarded by `tests/test_offense_payoff.js`.
25. **A player's velocity is rewritten every frame; impulses on it do nothing.**
    `doJuke` set `e.vy` and the steering code overwrote it one frame later, so a
    juke froze the tackler and then ran into him. Player moves go through
    `cutT`/`cutDir`. Rewards for won moves (`CARRIER_HOLD`, `wrapGrit`,
    `strideGear`) are larger for a human offense on purpose: given equally, the
    CPU doubled its passing yards and the player gained little.

26. **A block has to act on the man's own tick.** Downfield blocks halved the
    defender's `vx`, and his `pursue()` rewrote it in the same frame, so every
    linebacker and corner ran at full speed through his blocker for months. Put
    the effect on a timer the defender reads when he picks his speed (`stalkT`).
27. **Measure runs with a mixed play history.** A bench that runs every down
    teaches `cpuChooseDef` to stack the box and reads about a yard low.
    `tests/test_run_game.js` pins `G.recentOff`. Targets: 3-5.5 yd hands-off,
    4-7 with well-timed cuts. Cutting must always beat doing nothing.
28. **Long plays are sped up, not shortened.** `openFieldRate()` runs the whole sim
    faster only while nobody can reach the carrier. Never raise player speed to
    fix pace (LESSON #5). Cap 1.6x, built up over nearly two seconds: 2.6x in under
    one read as the game bolting after a catch (owner, 2026-12-25). Legs run on
    `animT`, never the wall clock, or a sped-up runner looks like he is flying.
29. **Out-of-game screens are built from one kit** (`uiPage`, `panel`, `uiButton`,
    `uiDino`, `uiIcon`, `uiFoot`). No flat dark boxes, no emoji in labels: emoji
    render tiny or blank in the pixel font. Every screen needs a dinosaur or a
    team colour, one obvious gold button, and a BACK a finger can hit
    (`uiHeaderBtns`). `tests/test_menus.js` checks the taps.
30. **Dinosaurs are BIG HEADS** (owner's pick of four concepts). Upright, huge
    round helmet, tiny body, pink cheek, two-cell eye, flat colour, one ink ring.
    Each species has its own head AND body in `BUDS` (`sprites.js`). A full
    "make them fiercer" redraw was rejected outright: when the owner flags three
    dinos, change those three. What reads as a DUCK: orange bills, orange feet,
    a thin pointed snout, a stubby white tail. Every QB wears one signature you
    can match to his nickname in `QB_ID`; keep the two in step.
31. **The maps are the physics; `BUDS` and `poseOf` are the picture.** Masks,
    timing and ball anchors come from the 16x16 maps. The painted canvas is bigger
    than the `w`/`h` physics box, so every draw adds `pack.ox`/`pack.oy`. Personal
    looks are data: `QB_LOOK` and `LEGEND_LOOK` in `game.js`, a hide plus gear, no
    two alike. Gear is stamped into each cel; never lay it over the sprite, where
    it drifts off in dives and falls.
32. **An injured starter keeps his job; a cut, traded or benched one does not**
    (owner's rule). The rule also covers the replacement: when a starter is cut,
    the spot goes to whoever was NAMED next, even if he is hurt now and a third
    man is playing. Starters live in `qb_starters.py`, not in the stat cache.
    A QB look needs one thing you can name at 40 px (a fire hat, antlers,
    a dumbbell), on him or in his hand. Props parked behind him, speed lines and
    a blindfold all read as noise. A clock on the head was "weird".
33. **Judge coverage by the receiver, not the landing spot** (owner: "too
    unlikely to be picked... not a lot you can do"). The receiver is led onto the
    spot, so "defender closer to the ball" was almost never true: corners 16px
    away were not counted and blind heaves completed 94%. `hipPlay` gives a man
    within reach one swipe, worse on floaters, and both jumps move it. Targets
    from staged throws: open 80-85% caught, deep heave 63% (80% with a timed
    jump), 9-16% picked. CPU against you: about 75% hands off, 60% played well.
    A controlled defender with no input must keep playing; standing still was a
    penalty for picking him. Guarded by `tests/test_coverage.js`.
34. **A seeded test repeated is one sample.** G5 passed 20 of 20 on the old code
    and failed every time on the new, which looked like a regression. Over 16
    different seeds both builds failed 4. Before blaming or clearing a change,
    vary the seed on BOTH builds. (The bug was real and old: a pursuer standing
    on his intercept point froze until the back arrived. Fixed in `pursue`.)
35. **Check the pilot before you believe a red zone problem.** qa_botgame calls
    card 1 every snap and never steers, so its touchdown count (8 to 2 over 12
    games) looked like broken scoring. A pilot that picks passes and runs and
    steers scores on about 4 of 5 trips from inside the 18. What was wrong was
    the SHEET: the sneak on 56% of deals from the 9, and deep calls with no
    field left. In close, `relevantOffense` scores by yards to the goal line
    and deals `inClose` passes; no odds were changed.
36. **A QB power is a condition, not a die roll.** `QB_POWERS`: 11 small edges
    shared by 32 starters, both sides, nickname pops up when it fires. Anything
    that changes flight time must go through `qbFlight`, because the aim ring,
    the CPU's lead and the throw all have to agree. `tests/test_qb_powers.js`.
37. **Season depth lives on `G.szn` and prices everything in one currency.**
    Bones buy players, coaches, buildings and care; `depthBtns()` is the one
    list that draws, taps and keys each screen. New fields are filled in by
    `depth(z)`, so old saves open. `roster()` applies the moves to BOTH teams
    and the team overall follows. Simulate three seasons before touching a
    price: the first one let you replace all 16 starters in a year, and energy
    that recovered by a flat amount pinned low-stamina players at the floor.
    `tests/test_season_depth.js`.
38. **A run play has a real hole, and it does not follow the back.** `lane` was
    only a drawing: every run went straight ahead and the line opened whatever
    spot the runner stood on, so steering (4.3 yd) lost to hands off (4.6).
    `pickHole` sets `G.runHole` for the PLAYER's runs; the CPU's are untouched
    on purpose. Also found: a cut only worked inside 26px when bodies touch at
    28, and an arm from inside a block re-grabbed a won cut after 0.03s. Always
    compare a hands-off pilot, a masher and a timed one: skill has to win.
    `tests/test_run_game.js`.
39. **Hands off has to FAIL, not just lose.** #38 checked that skill beat no
    input, and shipped no input at 4.7 a carry: three snaps, first down (owner
    caught it). Measure run-only DRIVES with the coordinator live. Fixed by
    `headOn` (no move in the last beat = down where you are hit) and
    `G.runKeyed` (three straight runs = stacked box, one man unblocked).
    Found on the way: dealt card NAMES were written into `recentOff`, the log
    of what you called, so in-game scouting had never worked. Cards now use
    `dealtOff`.
40. **The breakaway view turns the camera and nothing else.** `chaseCam(v)` is
    one projection whose ends are the side view and the view from behind, so
    the swing cannot move anybody. Real time, no defender boosts (owner). What
    it took to be worth having: a man actually IN FRONT (`CLEAR`..`FAR`), the
    last men running straight at him instead of `pursue()` (which made them
    backpedal on the lead point), and no unseen endings (wings, a safety who
    arrives from off camera in the first beat). Dodge AWAY from him; into him or
    nothing must fail. Check good, wrong AND idle pilots. `?breakaway` in the
    address bar plays nothing else. `tests/test_breakaway.js`.
41. **A name typed into the code outlives every roster refresh.** "Edmunds is not
    a Bear" was `RAMPAGERS`, a hand-written legend table, not the data. It had
    ten men on old teams. When rosters change (`python3 build_rosters.py`),
    check that table too. The starting QBs are the owner's list
    (`qb_starters.APPROVED`): snap counts and injury lists do not overrule it.
42. **The franchise is a loop, so every part has to feed another.** Prices move
    the crowd, the crowd moves the noise, results move the paper, the men you
    let go come back as rivals, stars become statues and then eggs. Greed has to
    lose over a year, not on the screen: gouging earns 10-20% less per game
    because the fans leave. Three simulated years end at 80-88 overall for good
    and bad teams alike. NO INJURIES (owner). `tests/test_franchise_life.js`.
43. **The peanut punch is aimed, not rolled.** Hit the ball and his grip drops,
    hit the man and your hand hurts, and while you swing you are not tackling.
    Real time, no cutaway (owner). Measured per game: no punches 0 fumbles,
    mashing F 0.25 and a dozen sore hands, perfect timing 1.6. Keep that order.
    The CPU's rare strip is still the old one-roll-per-play path.
44. **Secret teams live in `TEAMS` and never in `ABBRS`.** Seasons, standings and
    online use `ABBRS`; only exhibition's `pool()` shows what has been found.
    Snowballs, the snowman and the crowd's throws all wait for `snowCover()`.
    `tests/test_easter_eggs.js`.
45. **Phones get their own controls, not shrunken ones.** Buttons are real page
    elements in the empty strips beside the field (`PAD`, `padLayout`), under the
    free thumb when the other is busy (BULLET is on the left). Add a control in
    `touchButtons()` once and every layout gets it. Small text grows through
    `PHONE_PX`, so draw with `fitText`, and run the sweep a second time with
    `DINO_SWEEP_PHONE=1`. Anything steered outside a live play (the titans) must be
    added to `stickAt`, or it cannot be played by touch at all.
46. **The pre-snap read never lies twice.** The line's lean may be a disguise; the
    back's bounce is always true, so a wrong call is something you missed, not a roll.
    A clean rusher is what decides a pass (0.5 s; 0.8 s took CPU passes from 5.1
    yards to 0.8). Measure every pilot: none, right, line only, guessing, wrong.
47. **A real moment is copied from what happened, not from its nickname.** The old
    slip-n-slide had eleven dinos run to random spots, drop in the tackled pose and
    drift both ways. The real one was the last knee, the QB leading a sprint, belly
    flops one after another, ten yards each. Look the moment up, list the beats, build
    those. No big banner over it, camera close, and `bellyCel` keeps the head whole:
    turning a small sprite on its side makes a jumble.
48. **Online, "the mouse" is a question: whose?** The host runs everything, so any
    per-frame read of `mouse`, `keys` or `G.drive === "A"` is the HOST's unless it is
    inside `withActor(side, …)`. That is how the second player could not throw or
    kick for months. New pointer polling goes through `withActor`; new touch input
    goes through `onlineInput`; test it from the guest's seat.
49. **The mock database must be as strict as the real one.** Firebase drops null, {}
    and [], and refuses "." in a key. The frame is now one JSON string (`netSend`), a
    player inside another object travels as `{$p: index}` (`netRevive`), and what the
    guest should see must be IN `netFrame`. Sending "I left" detaches listeners first.
50. **Difficulty is about the other team, and more is not harder until measured.**
    Sharper coverage also sharpened the user's own AI corners; faster receivers outran
    their quarterback's timing (twice the interceptions); a faster-thinking passer
    dumped it off (4.6 yards a pass against 5.4). `iq` (arm, broken tackles) is what
    makes a CPU offense better. Bench BOTH sides at levels 0, 5 and 10.
    Two people always play on the VETERAN row, whatever the host has set.
51. **On a phone the canvas IS the screen (`VP`), and there are two pictures in it.**
    The FIELD goes through the lens (`lensIn()` … `cx.restore()`): anything pinned to a
    dinosaur or a blade of grass belongs there. The scoreboard, cards and chips are the
    old 960x540 picture, placed at `VP.ox/oy`. So never turn the mouse into a field spot
    by hand (`mouse.x + camX`): use `pointer()`. Never `setTransform` to identity, use
    `fillAll()` / `fullBar()` for anything edge to edge, and cull with `lensL()/lensR()`.
    The lens only draws; the simulation may not read it. Online, a tap travels with its
    field spot (`wx, wy`) because the two players' lenses differ. Check
    844x390, 844x331 (address bar showing), 667x375 and a phone held upright.
52. **Bench the CPU offense against somebody who is PLAYING.** With hands off it looked
    fine (5.5 yards a play), so nobody saw that calling the read and steering one man cut
    it to 2.4, no touchdowns in 80 drives; the owner held a team to 37 yards. Use
    `node tests/cpu_offense_bench.js` ("play" is the one that matters). Three causes, all
    needed: a right read was a sack on one dropback in four (now he sees the free man and
    throws hot, `HOT`); he threw at 1.4 s every time, before any route was deep
    (`PATIENCE`); and your corners sat on his receivers (`FAIR_COVER`). Online duels keep
    the old, stronger read (`READ.DUEL`).
53. **Music is judged on the hundredth time round, not the first.** The gameday loop was
    7.5 seconds long. Tunes are now 8-bar sections with a `form`, dealt from a shuffled
    bag with a rest between, melody down while the ball is live. Add a tune to `TUNES`
    and `tests/test_music.js` checks its bars, its harmony and its length.
