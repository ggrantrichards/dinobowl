"""
Gridiron — page builder.

Takes the <head> (fonts + all CSS) of templates/index.html and writes
static/index.html: the same look, but a static page whose queries run in the
browser on static/gridiron/data.json via static/gridiron/engine.js. Flask
serves the same file at /, so local and hosted are one page.

    python build_gridiron_page.py
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "templates", "index.html")
OUT = os.path.join(HERE, "static", "index.html")
VERSION = sys.argv[1] if len(sys.argv) > 1 else "g1"

BODY = r"""
<body>
  <script>(function () { try { var t = localStorage.getItem('gridiron_theme'); if (t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.dataset.theme = 'dark'; } catch (e) { } })();</script>
  <div class="wrap">
    <header>
      <button class="theme" id="themeToggle" type="button" title="Light → Dark → Auto">☾ Dark</button>
      <p class="eyebrow">NFL stat engine · nflverse · PFR advanced · Next Gen Stats · ESPN QBR</p>
      <h1>Grid<span>iron</span> Den</h1>
      <p class="sub">Ask for player-seasons in plain-ish English. Every number is a real season line, 2000 to now.</p>
      <div class="meta" id="meta"><span>loading the stat table…</span></div>
    </header>

    <section id="player" class="player" hidden>
      <a href="#" class="back" id="playerBack">← back to results</a>
      <div id="player-body"></div>
    </section>

    <div class="search" id="search">
      <div class="qwrap">
        <textarea id="q" placeholder="e.g. edge rushers with 50+ pressures and a pressure rate over 7% since 2020" autocomplete="off" spellcheck="false"></textarea>
        <div class="ac" id="ac" hidden role="listbox"></div>
      </div>
      <div class="bar">
        <button class="run" id="run">Run query</button>
        <span class="status" id="hint">Enter to run · Shift+Enter for newline · <kbd>/</kbd> focuses</span>
      </div>
      <div class="examples" id="examples"></div>
    </div>

    <div class="read" id="read">
      <h3>How I read that <span class="hint" id="readhint">click a number to change it · × drops the clause</span></h3>
      <div class="conds" id="conds"></div>
      <div class="readnotes" id="readnotes"></div>
    </div>

    <div class="status" id="status"></div>
    <div class="progress" id="progress" hidden><div></div></div>
    <div class="empty" id="empty" hidden></div>
    <div class="teamres" id="teamres" hidden></div>

    <div class="toolbar" id="toolbar" hidden>
      <span class="count-line" id="countline"></span>
      <span class="tools">
        <label class="tog" title="Counting stats divided by games played"><input type="checkbox" id="perGame"> per game</label>
        <button id="colsBtn" type="button">Columns ▾</button>
        <button id="allColsBtn" type="button" class="phone-only">All columns</button>
        <button id="csvBtn" type="button">Copy CSV</button>
        <button id="linkBtn" type="button">Copy link</button>
      </span>
      <div class="colpick" id="colpick" hidden></div>
    </div>

    <div id="chart-container" hidden>
      <div class="venn-bar"><span id="vennBase"></span><span class="hint" id="vennHint"></span></div>
      <div class="venn-chips" id="vennChips"></div>
      <div class="venn" id="venn"></div>
      <div class="venn-list" id="vennList" hidden></div>
    </div>

    <div class="scroll-top" id="scrollTop" style="display:none"><div id="scrollTopInner"></div></div>
    <div class="results" id="results" style="display:none">
      <table>
        <thead id="thead"></thead>
        <tbody id="tbody"></tbody>
      </table>
      <div class="sentinel" id="sentinel"></div>
    </div>
    <div class="more" id="more" hidden><span id="moreText"></span> <button type="button" id="moreAll">show all</button>
    </div>

    <details class="glossary" id="glossary">
      <summary>Every stat I know, with its formula and source</summary>
      <p class="gloss-note">Counting stats and rates come from nflverse play-by-play aggregates (2000–). Pressures, blitzes, hurries, knockdowns, coverage and drops are Pro Football Reference advanced stats (2018–). Rates per snap use nflverse snap counts (2012–). Total QBR is ESPN's (2006–). Time to throw, aggressiveness, separation, cushion and yards over expected are NFL Next Gen Stats (2016–). Length- and depth-qualified numbers — TD passes of 20+ yards, 20+ air-yard deep balls, explosive runs — are counted from nflverse play-by-play, regular season only (air yards are charted from 2006). <b>ESPN's Pass Rush Win Rate and Run Stop Win Rate are not published as data</b>, so “pass rush win rate” answers with pressure rate and “run stop win rate” with tackles for loss, and the column says so. Per-lineman <b>sacks allowed</b> is not public either; “sacks allowed” answers with the quarterback's sacks taken.</p>
      <div id="gloss-body"></div>
    </details>
  </div>

  <div class="tip" id="tip" hidden></div>

  <!-- DINO BOWL: the launcher and the mute chip share one small dock; it hides
       while the panel is open, whose head carries the same controls -->
  <div class="dino-dock">
    <button class="dino-mute" id="dinoMute" type="button" aria-pressed="false" title="Mute Dino Bowl" hidden>🔊</button>
    <button class="dino-btn watch-btn" id="watchBtn" type="button" title="Watch NFL games live" aria-label="Watch NFL games">📺</button>
    <button class="dino-btn" id="dinoBtn" type="button" title="Dino Bowl — 8-bit football. With dinosaurs." aria-label="Open Dino Bowl">🦖</button>
  </div>
  <!-- WATCH: this week's NFL slate from ESPN's NFL scoreboard, each game paired
       with its stream from the same feed UnderDog Live uses. The list IS the
       NFL scoreboard, so nothing that is not an NFL game can get in. -->
  <div class="watch-panel" id="watchPanel" role="dialog" aria-label="Watch NFL games" hidden>
    <div class="dino-head watch-head">
      <span class="watch-title" id="watchTitle">WATCH — NFL games only</span>
      <span class="tools">
        <button id="watchBack" type="button" title="Back to this week's games" hidden>←<span class="wl"> games</span></button>
        <button id="watchFull" type="button" title="Full screen" hidden>⛶<span class="wl"> full screen</span></button>
        <a href="https://underdog-nfl-media.web.app/" target="_blank" rel="noopener" title="UnderDog Live — chat and picks with the game">UnderDog ↗</a>
        <button id="watchClose" type="button" title="Close (stops the stream)" aria-label="Close">✕</button>
      </span>
    </div>
    <div class="watch-list" id="watchList"></div>
    <div class="watch-player" id="watchPlayer" hidden>
      <div class="watch-screen"><p class="watch-msg" id="watchMsg" hidden></p><iframe id="watchFrame" title="NFL stream" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
      <div class="watch-sources" id="watchSources"></div>
    </div>
  </div>
  <div class="dino-panel" id="dinoPanel">
    <div class="dino-head">
      <span>DINO BOWL — retro football, but Cretaceous</span>
      <span class="tools">
        <button id="dinoMute2" type="button" aria-pressed="false" title="Mute Dino Bowl">🔊</button>
        <a href="/game/" target="_blank">full screen ↗</a>
        <button id="dinoMin" type="button" title="Minimise (the game keeps running)">—</button>
      </span>
    </div>
    <iframe id="dinoFrame" title="Dino Bowl"></iframe>
  </div>

  <script src="/gridiron/engine.js?v=__V__"></script>
  <script src="/gridiron/teams.js?v=__V__"></script>
  <script>
    const DATA_URL = '/gridiron/data.json?v=__V__';
    // Per-game lines are a second, bigger table. It is fetched the first time a
    // question actually asks about a game, so the ordinary visitor never pays
    // for it.
    const GAMES_URL = '/gridiron/games.json?v=__V__';
    const TEAMS_URL = '/gridiron/teams.json?v=__V__';
    const EXAMPLES = [
      "2026 teams top 6 in point differential with a top 10 passer rating QB and a 1000+ yard RB",
      "QBs top 10 in passing yards and passing touchdowns with a top 5 lowest interception rate who had a playoff game",
      "QBs with a QBR over 70 and EPA per play above 0.2",
      "edge rushers with 50+ pressures and a pressure rate over 7% since 2020",
      "CBs top 5 in interceptions plus passes defended with a completion percentage allowed under 55%",
      "RBs over 1500 rushing yards with a turnover percentage under 1%",
      "WRs taller than 6'3 with over 1000 receiving yards and a drop rate under 5% in 2024",
      "linebackers heavier than 250 pounds with over 100 tackles and 5+ sacks",
      "QBs with a sack rate under 5% and a passer rating over 100 since 2018",
      "safeties top 3 in interception return touchdowns",
      "kickers with a field goal percentage over 90% and at least 25 field goals made",
      "What QB has had the most deep pass TDs (20+ yards) since 2021",
      "QBs with the most 20+ yard passing TDs since 2021",
      "QBs who won a playoff game with 4000+ passing yards",
      "which QB has the most rings since 2000",
      "Qbs under 25 years old"
    ];
    // short table headers; anything not listed falls back to the display name
    // with its parenthetical trimmed
    const HEAD = {
      season: "Yr", player_display_name: "Player", position: "Pos", recent_team: "Tm", games: "G", made_playoffs: "Playoffs", age: "Age",
      week: "Wk", opponent: "Opp", playoff_game: "Playoff", tds_accounted: "TDs",
      passing_yards: "Pass Yds", passing_tds: "Pass TD", completions: "Cmp", pass_attempts: "Att", completion_pct: "Cmp%", interceptions: "INT",
      int_rate: "INT%", td_pct: "TD%", ypa: "Y/A", passer_rating: "Rate", qbr: "QBR", epa_per_play: "EPA/play", pass_epa_per_play: "Pass EPA/play",
      rush_epa_per_carry: "Rush EPA/car", rec_epa_per_target: "Rec EPA/tgt", cpoe: "CPOE", cpoe_ngs: "CPOE (NGS)", sacks_taken: "Sacked", sack_pct: "Sk%",
      sack_yards_lost: "Sk Yds", turnover_pct: "TO%", turnovers: "TO", fumbles: "Fum", fumbles_lost: "FL", pass_ypg: "Pass Y/G", pass_tds_pg: "Pass TD/G",
      rushing_yards: "Rush Yds", rushing_tds: "Rush TD", carries: "Car", ypc: "Y/C", rush_ypg: "Rush Y/G", ryoe: "RYOE", ryoe_per_att: "RYOE/att",
      receptions: "Rec", targets: "Tgt", receiving_yards: "Rec Yds", receiving_tds: "Rec TD", catch_pct: "Catch%", ypr: "Y/R", rec_ypg: "Rec Y/G",
      rec_yac: "YAC", drops: "Drops", drop_pct: "Drop%", target_share: "Tgt%", separation: "Sep", cushion: "Cush", adot: "aDOT",
      total_yards: "Tot Yds", total_ypg: "Y/G", total_tds: "TD Scored", fantasy_ppr: "Fan PPR", fantasy_std: "Fan Std",
      tackles: "Tkl", tackles_solo: "Solo", tackles_for_loss: "TFL", tfl_yards: "TFL Yds", sacks: "Sacks", qb_hits: "QB Hits", qb_hit_rate: "QBH%",
      pressures: "Prss", pressure_rate: "Prss%", hurries: "Hrry", qb_knockdowns: "QBKD", blitzes: "Bltz", blitz_pct: "Bltz%", sack_per_blitz: "Sk/Bltz",
      def_interceptions: "Def INT", passes_defended: "PD", int_plus_pd: "INT+PD", forced_fumbles: "FF", fumble_recoveries: "FR",
      def_tds: "Def TD", int_tds: "INT TD", fumble_rec_tds: "FR TD", def_int_yards: "INT Yds", safeties: "Sfty",
      missed_tackles: "MTkl", missed_tackle_pct: "MTkl%", cov_targets: "Cov Tgt", cov_completions: "Cov Cmp", cov_cmp_pct: "Cov Cmp%",
      cov_yards: "Cov Yds", cov_tds: "Cov TD", cov_rating: "Cov Rate", def_snaps: "Def Snaps", off_snaps: "Off Snaps",
      times_pressured: "Prss'd", pressured_pct: "Prss'd%", times_blitzed: "Blitzed", times_hurried: "Hurried", times_hit: "Hit",
      pocket_time: "Pocket", time_to_throw: "TTT", aggressiveness: "AGG%", bad_throw_pct: "Bad%", on_target_pct: "OnTgt%",
      fg_made: "FGM", fg_att: "FGA", fg_pct: "FG%", fg_long: "Lng", pat_made: "XPM", pat_att: "XPA", punts: "Punts", punt_yards: "Punt Yds", punts_inside_20: "In20",
      pass_td_20: "TD 20+", pass_td_40: "TD 40+", rush_td_20: "RuTD 20+", rush_td_40: "RuTD 40+",
      rec_td_20: "ReTD 20+", rec_td_40: "ReTD 40+", pass_20_plus: "Cmp 20+", pass_40_plus: "Cmp 40+",
      rush_20_plus: "Run 20+", rush_40_plus: "Run 40+", rec_20_plus: "Catch 20+", rec_40_plus: "Catch 40+",
      deep_att: "Deep Att", deep_cmp: "Deep Cmp", deep_cmp_pct: "Deep Cmp%", deep_yards: "Deep Yds",
      deep_td: "Deep TD", deep_int: "Deep INT", deep_targets: "Deep Tgt", deep_recs: "Deep Rec",
      deep_rec_yards: "Deep ReYds", deep_rec_td: "Deep ReTD",
      playoff_wins: "PO W", super_bowl_wins: "SB W", height: "Ht", weight: "Wt", college: "College", draft_year: "Draft", draft_round: "Rd", draft_pick: "Pick", experience: "Exp",
    };
    const TXT = new Set(["player_display_name", "position", "recent_team", "college"]);
    const INT_COLS = new Set(["games", "age", "weight", "draft_year", "draft_round", "draft_pick", "rookie_season", "experience", "season"]);
    const FROZEN = ["season", "player_display_name", "position"];   // stay put when the grid scrolls sideways
    const CHUNK = 150;                                                 // rows rendered per scroll step

    let T = null, META = null, loading = null, GT = null, gloading = null, TEAMS = null;
    const $ = (id) => document.getElementById(id);
    const q = $('q'), runBtn = $('run'), status = $('status');
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    // ------------------------------------------------------------ data
    async function fetchJson(url, label, estimate) {
      const bar = $('progress'), fill = bar.firstElementChild;
      status.className = 'status'; status.textContent = 'Loading ' + label + ' (one time)…'; bar.hidden = false; fill.style.width = '4%';
      const res = await fetch(url);
      if (!res.ok) throw new Error(url.split('?')[0] + ' ' + res.status);
      const reader = res.body && res.body.getReader ? res.body.getReader() : null;
      let json;
      if (reader) {
        // gzip hides the byte total; fall back to a soft estimate so the bar still moves
        const total = +res.headers.get('content-length') || estimate; const chunks = []; let got = 0;
        for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; const pct = Math.min(96, Math.round(got / total * 100)); fill.style.width = pct + '%'; status.textContent = 'Loading ' + label + '… ' + pct + '%'; }
        const buf = new Uint8Array(got); let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
        json = JSON.parse(new TextDecoder().decode(buf));
      } else json = await res.json();
      fill.style.width = '100%';
      status.textContent = ''; setTimeout(() => { bar.hidden = true; fill.style.width = '0'; }, 400);
      return json;
    }
    // the per-game table, fetched on the first question that needs it
    async function loadGames() {
      if (GT) return GT;
      if (gloading) return gloading;
      gloading = (async () => {
        const json = await fetchJson(GAMES_URL, 'the per-game lines', 9000000);
        GT = new Gridiron.Table(json);
        return GT;
      })();
      return gloading;
    }
    // the team table (team questions), small, fetched on the first one asked
    async function loadTeams() {
      if (!TEAMS) TEAMS = fetch(TEAMS_URL).then((r) => { if (!r.ok) throw new Error('teams.json ' + r.status); return r.json(); });
      return TEAMS;
    }
    async function loadTable() {
      if (T) return T;
      if (loading) return loading;
      loading = (async () => {
        const json = await fetchJson(DATA_URL, 'the stat table', 24500000);
        T = new Gridiron.Table(json); META = json.meta;
        $('meta').innerHTML = `<span><b>${META.rows.toLocaleString()}</b> player-seasons</span><span>seasons <b>${META.seasons[0]}–${META.seasons[META.seasons.length - 1]}</b></span><span><b>${META.columns.length}</b> stats per line</span><span>built <b>${META.built.slice(0, 10)}</b></span>`;
        renderGlossary(); buildVocab();
        return T;
      })();
      return loading;
    }

    // ------------------------------------------------------------ formatting + definitions
    // A HEADSHOT IS NOT A WALLPAPER. The league serves these as 4-6 MB originals
    // a few thousand pixels wide, and the table draws them at 28px. Seventy-eight
    // rows of that is roughly 400 MB of images for one answer, which is why the
    // faces stopped arriving at all. The host is Cloudinary, so asking for the
    // size we actually draw costs 3 KB each instead.
    const face = (url, px) => (typeof url === 'string' && url)
      ? url.replace(/\/image\/(private|upload)\/f_auto,q_auto\//, `/image/$1/f_auto,q_auto,w_${px},c_fill,g_face/`)
      : '';
    // A game row carries no headshot column, so games.json ships a map keyed by
    // player id. The code is "<kind letter>:<cloudinary id>".
    const FACE_KIND = { p: 'private', u: 'upload' };
    function faceFor(row, px) {
      let url = row.headshot_url;
      if (!url) {
        const code = S.T && S.T.meta.faces && S.T.meta.faces[row.player_id];
        if (!code) return '';
        url = (FACE_KIND[code[0]] && code[1] === ':')
          ? `https://static.www.nfl.com/image/${FACE_KIND[code[0]]}/f_auto,q_auto/league/${code.slice(2)}`
          : code;
      }
      return face(url, px);
    }
    function head(c) { return HEAD[c] || (META && META.display[c] ? META.display[c].replace(/\s*\(.*\)\s*$/, '') : c); }
    function fmt(col, v) {
      if (v === null || v === undefined) return '—';
      if (col === 'made_playoffs' || col === 'playoff_game') return v ? '<span class="yes">✓ yes</span>' : '<span class="no">no</span>';
      if (col === 'height') return Math.floor(v / 12) + "'" + Math.round(v % 12) + '"';
      if (META && META.pct_stats.includes(col)) return (v * 100).toFixed(1) + '%';
      if (META && META.pp_stats.includes(col)) return (v >= 0 ? '+' : '') + Number(v).toFixed(1);
      if (typeof v === 'number') {
        if (INT_COLS.has(col) || Number.isInteger(v)) return v.toLocaleString();
        return Math.abs(v) >= 100 ? v.toFixed(1) : Math.abs(v) >= 10 ? v.toFixed(2) : v.toFixed(3).replace(/0$/, '');
      }
      return v;
    }
    const PFR_RE = /^(pressures|hurries|qb_knockdowns|blitzes|missed_tackles|missed_tackle_pct|pfr_comb_tackles|cov_|times_|pressured_pct|pocket_time|drops|drop_pct|bad_throw|on_target|throwaways|scrambles|iay_per_att|ybc_per_att|yac_per_att|broken_tackles|adot|rec_yac_per_rec|pressure_rate|blitz_pct|sack_per_blitz|qb_hit_rate|int_plus_pd)/;
    const NGS_RE = /^(time_to_throw|ngs_|air_yards_diff|aggressiveness|max_completed_air|air_yards_to_sticks|xcomp_pct|cpoe_ngs|rush_efficiency|stacked_box_pct|time_to_los|x_rush_yards|ryoe|rush_pct_oe|cushion|separation|rec_iay|iay_share|yac_oe|x_yac)/;
    const DEEP_RE = /^(deep_|pass_td_|rush_td_|rec_td_)/;
    // which source a column comes from, and the first season it exists
    function sourceOf(c) {
      const cov = META.coverage;
      if (["qbr", "qbr_raw", "qbr_pts_added", "qbr_plays", "qbr_epa_total"].includes(c)) return { text: "ESPN Total QBR season table", from: cov.qbr };
      if (PFR_RE.test(c)) return { text: "Pro Football Reference advanced stats via nflverse", from: cov.pfr };
      if (NGS_RE.test(c)) return { text: "NFL Next Gen Stats via nflverse", from: cov.ngs };
      if (/snaps$/.test(c)) return { text: "nflverse snap counts, regular season", from: cov.snaps };
      if (DEEP_RE.test(c)) return { text: "counted from nflverse play-by-play, regular season", from: /^deep_/.test(c) ? 2006 : cov.box_score };
      if (["height", "weight", "college", "draft_year", "draft_round", "draft_pick", "rookie_season", "age", "headshot_url"].includes(c)) return { text: "nflverse players database", from: null };
      if (["playoff_wins", "super_bowl_wins"].includes(c)) return { text: "postseason results from nflverse play-by-play", from: cov.box_score };
      if (/^contract_/.test(c)) return { text: "Over The Cap contracts via nflverse — the deal in force that season, $ in millions", from: cov.contracts };
      return { text: "nflverse player stats, regular season", from: cov.box_score };
    }
    function renderGlossary() {
      const skip = new Set(["player_id", "headshot_url", "player_display_name", "position", "position_group", "recent_team", "season", "made_playoffs"]);
      const rows = META.columns.filter((c) => !skip.has(c)).sort((a, b) => head(a).localeCompare(head(b)));
      $('gloss-body').innerHTML = '<table class="gloss"><thead><tr><th>Column</th><th>Ask for it as</th><th>What it is</th></tr></thead><tbody>' +
        rows.map((c) => {
          const names = META.aliases.filter(([, col]) => col === c).map(([p]) => p).slice(0, 4).join(', ');
          const s = sourceOf(c);
          return `<tr><td><b>${head(c)}</b></td><td>${names || (META.display[c] || c)}</td><td>${META.derived[c] ? META.derived[c] + ' — ' : ''}${s.text}${s.from ? ' (' + s.from + '–)' : ''}</td></tr>`;
        }).join('') + '</tbody></table>';
    }
    // header hover card: definition, formula, source, coverage
    const tip = $('tip');
    document.addEventListener('mouseover', (e) => {
      const th = e.target.closest('th[data-col]'); if (!th || !META) { if (!e.target.closest('.tip')) tip.hidden = true; return; }
      const c = th.dataset.col, s = sourceOf(c);
      tip.innerHTML = `<b>${esc(META.display[c] || c)}</b>${META.derived[c] ? `<div class="tip-f">${esc(META.derived[c])}</div>` : ''}<div class="tip-s">${esc(s.text)}${s.from ? ` · ${s.from}–` : ''}</div><div class="tip-k">click to sort</div>`;
      tip.hidden = false;
      const r = th.getBoundingClientRect(), w = tip.offsetWidth;
      tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      tip.style.top = (r.bottom + 6) + 'px';
    });
    document.addEventListener('scroll', () => { tip.hidden = true; }, true);

    // ------------------------------------------------------------ examples + autocomplete
    function renderExamples() {
      const box = $('examples');
      EXAMPLES.forEach(ex => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = ex; b.onclick = () => { q.value = ex; q.focus(); run(); }; box.appendChild(b); });
    }
    let VOCAB = [];
    function buildVocab() {
      const seen = new Set(), out = [];
      const add = (t, kind) => { const k = t.toLowerCase(); if (!seen.has(k) && k.length > 1) { seen.add(k); out.push({ t: k, kind }); } };
      for (const w of Object.keys(META.positions)) if (w.length > 2) add(w, 'position');
      for (const [phrase] of META.aliases) if (!/plus|twentyplus|fortyplus/.test(phrase)) add(phrase, 'stat');
      for (const k of ['since 2020', 'since 2015', 'since 2010', 'in 2024', 'in 2023', 'between 2010 and 2020', 'top 10 in', 'top 5 in', 'bottom 5 in', 'at least', 'more than', 'fewer than', 'over', 'under', 'who made the playoffs', 'who won a playoff game', 'who won the super bowl', 'led the league in', 'with the most', 'with the fewest']) add(k, 'phrase');
      VOCAB = out;
    }
    const ac = $('ac'); let acItems = [], acIdx = -1, acFrag = null;
    function fragmentAtCaret() {
      const upto = q.value.slice(0, q.selectionStart);
      const m = /(?:^|\b(?:and|with|who|that|or|while|,)\s+|,\s*)([a-z][a-z0-9 '%+.-]*)$/i.exec(upto);
      const frag = m ? m[1] : upto.split(/\s+(?=\S*$)/).pop();
      return { frag: (frag || '').toLowerCase().replace(/^\s+/, ''), start: upto.length - (frag || '').length };
    }
    function showAc() {
      // a pasted checklist is not being typed, and the list would sit on top of Run
      if (!VOCAB.length || q.value.includes('\n')) return hideAc();
      let { frag, start } = fragmentAtCaret();
      // an article or a stray word in front should not hide the match: try shorter tails
      const words = frag.split(' ');
      let found = null;
      for (let k = 0; k < words.length && !found; k++) {
        const f = words.slice(k).join(' ');
        if (f.length < 2) break;
        const starts = VOCAB.filter(v => v.t.startsWith(f) && v.t !== f);
        const within = VOCAB.filter(v => !v.t.startsWith(f) && v.t.includes(f));
        const items = [...starts, ...within].slice(0, 8);
        if (items.length) found = { f, items, start: start + words.slice(0, k).join(' ').length + (k ? 1 : 0) };
      }
      if (!found) return hideAc();
      frag = found.f; start = found.start; acItems = found.items;
      acFrag = { frag, start }; acIdx = -1;
      ac.innerHTML = acItems.map((v, i) => `<div class="ac-item" role="option" data-i="${i}"><span>${esc(v.t)}</span><small>${v.kind}</small></div>`).join('');
      ac.hidden = false;
    }
    function hideAc() { ac.hidden = true; acItems = []; acIdx = -1; }
    function acceptAc(i) {
      const v = acItems[i]; if (!v || !acFrag) return;
      const before = q.value.slice(0, acFrag.start), after = q.value.slice(q.selectionStart);
      q.value = before + v.t + ' ' + after.replace(/^\s+/, '');
      const pos = before.length + v.t.length + 1; q.setSelectionRange(pos, pos); hideAc(); q.focus();
    }
    ac.addEventListener('mousedown', (e) => { const it = e.target.closest('.ac-item'); if (it) { e.preventDefault(); acceptAc(+it.dataset.i); } });
    q.addEventListener('input', showAc);
    q.addEventListener('blur', () => setTimeout(hideAc, 120));
    q.addEventListener('keydown', (e) => {
      if (!ac.hidden) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); acIdx = (acIdx + (e.key === 'ArrowDown' ? 1 : -1) + acItems.length) % acItems.length; [...ac.children].forEach((el, i) => el.classList.toggle('on', i === acIdx)); return; }
        if ((e.key === 'Enter' || e.key === 'Tab') && acIdx >= 0) { e.preventDefault(); acceptAc(acIdx); return; }
        if (e.key === 'Tab' && acItems.length) { e.preventDefault(); acceptAc(0); return; }
        if (e.key === 'Escape') { e.preventDefault(); hideAc(); return; }
      }
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); hideAc(); run(); }
      else if (e.key === 'Escape') { q.blur(); }
    });
    document.addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (e.key === '/' && !typing) { e.preventDefault(); q.focus(); q.select(); }
      if (e.key === 'Escape') { $('colpick').hidden = true; tip.hidden = true; }
    });

    // ------------------------------------------------------------ the question, its reading, and the URL
    // S is the whole answer on screen: the text, the conditions the engine read
    // (editable), the result, the sort, and the view options.
    const S = { text: '', conds: [], notes: [], ignored: [], d: null, sort: null, perGame: false, hidden: new Set(), group: 'ALL', allCols: false };
    const themeColor = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    const chartColors = () => ({ accent: themeColor('--accent'), dim: themeColor('--chalk-dim'), line: themeColor('--line') });

    function urlFor() {
      const p = new URLSearchParams();
      if (S.text) p.set('q', S.text);
      if (S.sort) p.set('sort', S.sort.col + ':' + S.sort.dir);
      const qs = p.toString();
      return location.pathname + (qs ? '?' + qs : '') + location.hash;
    }
    function pushUrl(replace) { const u = urlFor(); if (u === location.pathname + location.search + location.hash) return; history[replace ? 'replaceState' : 'pushState']({ q: S.text }, '', u); }

    async function run(push = true) {
      const text = q.value.trim(); if (!text) return;
      runBtn.disabled = true; runBtn.textContent = 'Running…';
      try {
        const table = await loadTable();
        status.className = 'status'; status.textContent = '';
        // "2026 teams with ..." is about team-seasons: teams.js on the team table
        if (GridironTeams.isTeamQuery(text)) {
          const teams = await loadTeams();
          let tr;
          try { tr = GridironTeams.run(text, teams, table); }
          catch (e) { if (e.name === 'QueryError') { failed(e.message); return; } throw e; }
          S.text = text; S.T = null; S.sort = null; S.conds = []; S.notes = []; S.ignored = [];
          presentTeams(tr);
          if (push !== false) pushUrl(false);
          return;
        }
        let r;
        try { r = table.engine.parse(text); }
        catch (e) {
          if (e instanceof Gridiron.QueryError || e.name === 'QueryError') { failed(e.message); return; }
          throw e;
        }
        // "a game with 350 yards" is a question about one afternoon, and it is
        // answered from the per-game table, which is fetched only when asked for
        const wantsGame = r.conds.some((c) => c.kind === 'scope' && c.value === 'game');
        const tbl = wantsGame ? await loadGames() : table;
        S.T = tbl;
        S.text = text; S.conds = r.conds; S.notes = r.notes; S.ignored = r.ignored;
        const keep = S.sort && (r.conds.length) ? S.sort : null;
        present(tbl.present(tbl.apply(r.conds), r.conds, r.notes, r.ignored), keep);
        if (push !== false) pushUrl(false);
      } catch (e) { status.className = 'status error'; status.textContent = 'Something broke: ' + e.message; }
      finally { runBtn.disabled = false; runBtn.textContent = 'Run query'; }
    }
    // the same question with an edited reading
    function rerunConds() {
      try {
        const d = (S.T || T).queryConds(S.conds, S.notes, S.ignored);
        present(d, S.sort);
        pushUrl(true);
      } catch (e) { failed(e.message); }
    }
    function failed(msg) {
      $('read').classList.remove('show'); status.className = 'status error'; status.textContent = msg;
      $('teamres').hidden = true;
      for (const id of ['results', 'scrollTop']) $(id).style.display = 'none';
      for (const id of ['toolbar', 'chart-container', 'empty']) $(id).hidden = true;
    }
    function present(d, keepSort) {
      S.d = d;
      $('teamres').hidden = true;
      S.readNotes = d.readNotes || [];   // how the engine read the question: career vs season, rebuilt rates
      S.engineSort = d.sort ? { col: d.sort.col, dir: d.sort.asc ? 'asc' : 'desc' } : null;
      // keep the sort if that column is still on screen (#15)
      S.sort = keepSort && d.columns.includes(keepSort.col) ? keepSort : (d.sort ? { col: d.sort.col, dir: d.sort.asc ? 'asc' : 'desc' } : null);
      renderRead();
      $('countline').innerHTML = `<span class="count">${d.count.toLocaleString()}</span> ` + (d.career ? `player${d.count === 1 ? '' : 's'} · career totals over the matched seasons` : (S.T && S.T.meta.grain === 'game') ? `player-game${d.count === 1 ? '' : 's'}` : `player-season${d.count === 1 ? '' : 's'}`) + (d.truncated ? ` · first 2,000 shown` : '');
      status.textContent = '';
      renderEmpty(d);
      $('toolbar').hidden = !d.rows.length;
      renderTable(d); renderVenn(d);
    }

    // A team answer: every requirement with how many teams met it, then the
    // team-seasons, best first, a ✓/✗ per requirement and the reasons a click away.
    // A season shows all its teams; a span shows those within one of everything.
    function presentTeams(r) {
      for (const id of ['results', 'scrollTop']) $(id).style.display = 'none';
      for (const id of ['toolbar', 'chart-container', 'empty', 'more']) $(id).hidden = true;
      S.d = null;
      $('readhint').textContent = 'every line must hold · “or” needs one side · click a team for the details';
      $('conds').innerHTML = r.notes.map((n, k) => `<div class="cond">${esc(n)}<span class="tpass">${r.passCounts[k]} of ${r.scope}</span></div>`).join('')
        + r.ignored.map((x) => `<div class="cond ignored">couldn't read “${esc(x)}” — not used</div>`).join('');
      $('readnotes').innerHTML = r.readNotes.map((n) => `<div class="rnote">${esc(n)}</div>`).join('');
      $('read').classList.add('show');
      const shown = r.scope <= 40 ? r.rows : r.rows.filter((x) => x.met >= x.total - 1).slice(0, 300);
      const labels = r.reqs.map((x) => x.label);
      const f1 = (v) => v == null ? '—' : Number(v).toFixed(1);
      const sg = (v, d) => v == null ? '—' : (v > 0 ? '+' : '') + Number(v).toFixed(d);
      const head = '<tr><th class="txt">Team</th><th>Yr</th><th>W-L</th><th>Met</th>'
        + labels.map((l, k) => `<th class="chk" title="${esc(r.reqs[k].text)}">${esc(l)}</th>`).join('')
        + '<th title="point differential">Pt diff</th><th title="points per game">PPG</th><th title="points allowed per game">Opp PPG</th>'
        + '<th title="yards per game">YPG</th><th title="yards allowed per game">Opp YPG</th><th title="turnover differential">TO ±</th>'
        + '<th title="special teams EPA">ST EPA</th><th class="txt">QB</th></tr>';
      const body = shown.map((x, k) => {
        const cells = x.checks.map((c, j) => `<td class="${c ? 'ok' : 'no'}" title="${esc(x.whys[j])}">${c ? '✓' : '✗'}</td>`).join('');
        const detail = x.checks.map((c, j) => `<li class="${c ? 'ok' : 'no'}"><b>${esc(labels[j])}</b> ${esc(r.reqs[j].text)}<div class="why">${esc(x.whys[j])}</div></li>`).join('');
        const open = x.met === x.total && r.all <= 3;
        return `<tr class="trow${x.met === x.total ? ' all' : ''}" data-k="${k}"><td class="txt"><span class="team">${esc(x.team)}</span></td><td>${x.season}</td><td>${esc(x.record)}</td><td><b>${x.met}/${x.total}</b></td>${cells}`
          + `<td>${sg(x.point_diff, 0)}</td><td>${f1(x.ppg)}</td><td>${f1(x.papg)}</td><td>${f1(x.ypg)}</td><td>${f1(x.ypg_allowed)}</td><td>${sg(x.turnover_diff, 0)}</td><td>${sg(x.st_epa, 1)}</td><td class="txt">${esc(x.qb || '—')}</td></tr>`
          + `<tr class="tdetail" data-k="${k}"${open ? '' : ' hidden'}><td colspan="${12 + labels.length}"><ul>${detail}</ul></td></tr>`;
      }).join('');
      const n = r.reqs.length;
      const what = r.all ? `team-season${r.all === 1 ? '' : 's'} meet${r.all === 1 ? 's' : ''} all ${n}` : `team-seasons meet all ${n} — the closest are below`;
      const more = shown.length < r.scope ? ` · showing the ${shown.length} within one requirement` : ` · of ${r.scope}`;
      $('teamres').innerHTML = `<div class="tcount"><span class="count">${r.all}</span> ${what}${more}</div><div class="twrap"><table class="tteam"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
      $('teamres').hidden = false;
    }
    $('teamres').addEventListener('click', (e) => {
      const tr = e.target.closest('tr.trow'); if (!tr) return;
      const d = $('teamres').querySelector(`tr.tdetail[data-k="${tr.dataset.k}"]`);
      if (d) d.hidden = !d.hidden;
    });

    // The reading is the filter UI: a number is editable in place, × drops
    // the clause, and every change re-runs against the same table.
    function renderRead() {
      const box = $('conds');
      $('readhint').textContent = 'click a number to change it · × drops the clause';
      const shown = (c) => c.kind === 'threshold' ? (META.pct_stats.includes(c.col) ? (c.value * 100).toString().replace(/\.0+$/, '') : String(c.value)) : c.kind === 'rank' ? String(c.n) : null;
      box.innerHTML = S.notes.map((n, i) => {
        const c = S.conds[i]; let html = esc(n);
        const v = c ? shown(c) : null;
        if (v != null) {
          const at = html.lastIndexOf(v);
          if (at >= 0) html = html.slice(0, at) + `<span class="val" contenteditable="true" spellcheck="false" data-i="${i}" title="click to change">${v}</span>` + html.slice(at + v.length);
        }
        return `<div class="cond" data-i="${i}">${i > 0 ? '<span class="and">and</span>' : ''}${html}<button class="x" data-i="${i}" title="drop this clause" aria-label="drop this clause">×</button></div>`;
      }).join('') + (S.ignored.length ? S.ignored.map(x => {
        const hint = /\(only /.test(x) ? '' : suggestFor(x);
        return `<div class="cond ignored">couldn't read “${esc(x)}” — not used as a filter${hint}</div>`;
      }).join('') : '');
      // coverage notes (#4): a stat that starts in 2018 cannot match earlier seasons
      const range = S.conds.find(c => c.kind === 'season_range');
      const from = range && range.min != null ? range.min : META.seasons[0];
      const notes = (S.readNotes || []).map(esc);
      // the win rates answer with stand-ins; say so only when the question asked for one
      if (/pass[- ]rush win rate|\bprwr\b/i.test(S.text || '')) notes.push("ESPN's Pass Rush Win Rate isn't published as data, so this answers with pressure rate (pressures per defensive snap)");
      if (/run[- ](?:stop|defense) win rate|\brswr\b/i.test(S.text || '')) notes.push("ESPN's Run Stop Win Rate isn't published as data, so this answers with tackles for loss");
      for (const c of S.conds) {
        if (!c.col) continue;
        const s = sourceOf(c.col);
        if (s.from && from < s.from) notes.push(`${esc(head(c.col))} is charted from ${s.from} — seasons before that cannot match`);
      }
      $('readnotes').innerHTML = [...new Set(notes)].map(n => `<div class="rnote">${n}</div>`).join('');
      $('read').classList.add('show');
    }
    $('conds').addEventListener('click', (e) => {
      const x = e.target.closest('button.x'); if (!x) return;
      const i = +x.dataset.i;
      S.conds.splice(i, 1); S.notes.splice(i, 1);
      if (!S.conds.length) { failed("Every clause was dropped — ask something new."); return; }
      rerunConds();
    });
    function commitVal(el) {
      const i = +el.dataset.i, c = S.conds[i]; if (!c) return;
      const raw = parseFloat(el.textContent.replace(/[^\d.\-]/g, ''));
      if (!isFinite(raw)) { renderRead(); return; }
      const old = S.notes[i];
      if (c.kind === 'threshold') {
        const pct = META.pct_stats.includes(c.col);
        const shownOld = pct ? (c.value * 100).toString().replace(/\.0+$/, '') : String(c.value);
        c.value = pct ? raw / 100 : raw;
        const at = old.lastIndexOf(shownOld);
        S.notes[i] = at >= 0 ? old.slice(0, at) + String(raw) + old.slice(at + shownOld.length) : old;
      } else if (c.kind === 'rank') {
        const n = Math.max(1, Math.round(raw)), at = old.lastIndexOf(String(c.n));
        S.notes[i] = at >= 0 ? old.slice(0, at) + String(n) + old.slice(at + String(c.n).length) : old;
        c.n = n;
      }
      rerunConds();
    }
    $('conds').addEventListener('keydown', (e) => { const el = e.target.closest('.val'); if (!el) return; if (e.key === 'Enter') { e.preventDefault(); el.blur(); } if (e.key === 'Escape') { renderRead(); } });
    $('conds').addEventListener('focusout', (e) => { const el = e.target.closest && e.target.closest('.val'); if (el) commitVal(el); });

    // "did you mean" for a clause the parser could not read (#19)
    function bigrams(s) { const out = new Set(); for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2)); return out; }
    function suggestFor(fragment) {
      const words = fragment.toLowerCase().replace(/[\d%+.,]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (words.length < 3) return '';
      const a = bigrams(words); let best = null, bs = 0;
      for (const [phrase] of META.aliases) {
        if (/plus|twentyplus|fortyplus/.test(phrase)) continue;
        const b = bigrams(phrase); let hit = 0; for (const g of a) if (b.has(g)) hit++;
        const score = 2 * hit / (a.size + b.size);
        if (score > bs) { bs = score; best = phrase; }
      }
      if (!best || bs < 0.45) return '';
      return ` — did you mean <button class="mean" data-from="${esc(words)}" data-to="${esc(best)}">${esc(best)}</button>?`;
    }
    $('conds').addEventListener('click', (e) => {
      const b = e.target.closest('button.mean'); if (!b) return;
      const re = new RegExp(b.dataset.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      q.value = re.test(q.value) ? q.value.replace(re, b.dataset.to) : q.value + ' ' + b.dataset.to;
      run();
    });

    // zero rows (#3): name the clause that empties it, show how far off it is, offer to drop it
    function renderEmpty(d) {
      const box = $('empty');
      if (d.count > 0) { box.hidden = true; return; }
      const filters = S.conds.map((c, i) => ({ c, i })).filter(({ c }) => c.kind !== 'sort');
      let best = null;
      if (filters.length > 1) {
        for (const f of filters) {
          const rest = S.conds.filter((_, j) => j !== f.i);
          const idx = (S.T || T).apply(rest);
          if (!best || idx.length > best.n) best = { ...f, n: idx.length, idx };
        }
      }
      let html = `<b>Nothing matches.</b>`;
      if (best && best.n > 0) {
        html += ` Without <i>${esc(S.notes[best.i])}</i>, <b>${best.n.toLocaleString()}</b> season${best.n === 1 ? '' : 's'} match.`;
        const c = best.c;
        if (c.kind === 'threshold' && (S.T || T).has(c.col)) {
          const v = (S.T || T).cols[c.col]; let ext = null;
          const hi = c.op.includes('>');
          for (const i of best.idx) { const x = v[i]; if (typeof x !== 'number') continue; if (ext == null || (hi ? x > ext : x < ext)) ext = x; }
          if (ext != null) html += ` The ${hi ? 'highest' : 'lowest'} ${esc(head(c.col))} among them is <b>${fmt(c.col, ext)}</b>.`;
        }
        html += ` <button class="relax" data-i="${best.i}">Drop that clause</button>`;
      } else if (S.conds.length === 1) {
        html += ' Loosen the one condition or ask something else.';
      } else {
        html += ' Every clause alone still leaves nothing — the combination is impossible in this data.';
      }
      box.innerHTML = html; box.hidden = false;
    }
    $('empty').addEventListener('click', (e) => { const b = e.target.closest('button.relax'); if (!b) return; const i = +b.dataset.i; S.conds.splice(i, 1); S.notes.splice(i, 1); rerunConds(); });

    // ------------------------------------------------------------ the grid
    // League leader per column and season (#14), computed once per column.
    const LEAD = new Map();
    function leaderMap(col) {
      if (LEAD.has(col)) return LEAD.get(col);
      const asc = META.ascending_good.includes(col), v = T.cols[col], s = T.cols.season, m = new Map();
      const rateQual = (META.rate_ranks || []).find(r => r[0] === col);
      const qualCol = rateQual ? T.cols[rateQual[2]] : null, qualMin = rateQual ? rateQual[3] : 0;
      for (let i = 0; i < T.n; i++) {
        const x = v[i]; if (typeof x !== 'number') continue;
        if (qualCol && !(qualCol[i] >= qualMin * (T.cols.games[i] || 0))) continue;
        const cur = m.get(s[i]);
        if (cur === undefined || (asc ? x < cur : x > cur)) m.set(s[i], x);
      }
      LEAD.set(col, m); return m;
    }
    const gameGrain = () => !!(S.d && S.T && S.T.meta.grain === 'game');
    const leadable = (c) => !gameGrain() && META.rank_desc.includes(c) || (META.rate_ranks || []).some(r => r[0] === c) || META.ascending_good.includes(c);
    const counting = (c) => (META.rank_desc.includes(c) || ['playoff_wins', 'super_bowl_wins'].includes(c)) && !META.pct_stats.includes(c) && !(META.pp_stats || []).includes(c) && !['games', 'age'].includes(c);

    function sortRows(rows, sort) {
      if (!sort) return rows;
      // The engine already ordered these, and its order carries things a plain
      // column sort cannot see: a rate leaderboard keeps seasons below the
      // qualifying minimum underneath the ones above it. Re-sorting the same
      // column here would flatten that and put a two-game backup on top.
      if (S.engineSort && sort.col === S.engineSort.col && sort.dir === S.engineSort.dir) return rows;
      const dir = sort.dir === 'desc' ? -1 : 1, col = sort.col;
      return rows.slice().sort((a, b) => {
        const va = a[col], vb = b[col];
        if (va == null && vb == null) return 0;
        if (va == null) return 1;
        if (vb == null) return -1;
        const c = (typeof va === 'number' && typeof vb === 'number') ? va - vb : String(va).localeCompare(String(vb));
        return c * dir;
      });
    }
    function markSort(thead, sort) {
      thead.querySelectorAll('th').forEach(t => {
        t.classList.remove('sort-desc', 'sort-asc'); t.removeAttribute('aria-sort');
        if (sort && t.dataset.col === sort.col) { t.classList.add('sort-' + sort.dir); t.setAttribute('aria-sort', sort.dir === 'desc' ? 'descending' : 'ascending'); }
      });
    }
    function wireSort(thead, state, rerender) {
      thead.onclick = (e) => {
        const th = e.target.closest('th[data-col]'); if (!th) return;
        const col = th.dataset.col, flip = state.sort && state.sort.col === col;
        state.sort = { col, dir: flip ? (state.sort.dir === 'desc' ? 'asc' : 'desc') : ((TXT.has(col) || col === 'season') ? 'asc' : 'desc') };
        markSort(thead, state.sort);
        rerender();
      };
    }

    let observer = null, pending = [], visibleCols = [];
    function groupKey(rows) { const p = rows.find(r => r.position); if (!p) return 'ALL'; const pos = p.position; return META.def_codes.includes(pos) ? 'DEF' : pos === 'TE' ? 'WR' : pos === 'FB' ? 'RB' : pos; }
    function loadHidden(g) { try { return new Set(JSON.parse(localStorage.getItem('gridiron_hidden_' + g) || '[]')); } catch (_) { return new Set(); } }
    function renderTable(d) {
      const res = $('results');
      if (!d.rows.length) { res.style.display = 'none'; $('scrollTop').style.display = 'none'; $('more').hidden = true; return; }
      S.group = groupKey(d.rows); S.hidden = loadHidden(S.group);
      const all = d.columns.filter(c => c !== 'player_id' && c !== 'headshot_url');
      visibleCols = all.filter(c => !S.hidden.has(c) || FROZEN.includes(c));
      const thead = $('thead');
      thead.innerHTML = '<tr><th class="fz fz0"></th>' + visibleCols.map((c, i) => `<th data-col="${c}" class="${TXT.has(c) ? 'txt' : ''}${i < 3 ? ' fz fz' + (i + 1) : ''}" title="${(META.display[c] || c).replace(/"/g, '')}">${head(c)}</th>`).join('') + '</tr>';
      wireSort(thead, S, () => { renderBody(sortRows(d.rows, S.sort)); pushUrl(true); });
      markSort(thead, S.sort);
      renderBody(sortRows(d.rows, S.sort));
      res.style.display = 'block';
      res.classList.toggle('all', S.allCols);
      syncScrollbars(); freeze();
      renderColPick(all);
    }
    // windowed body (#1): CHUNK rows now, the rest as the sentinel comes into view
    let loadMore = null;
    function renderBody(rows) {
      const tbody = $('tbody');
      tbody.innerHTML = '';
      pending = rows.slice();
      if (observer) observer.disconnect();
      const total = rows.length;
      const paintMore = () => { const shown = total - pending.length; $('more').hidden = !pending.length; $('moreText').textContent = `${shown.toLocaleString()} of ${total.toLocaleString()} rows shown — more load as you scroll`; };
      loadMore = (all) => { const part = pending.splice(0, all ? pending.length : CHUNK); if (part.length) tbody.insertAdjacentHTML('beforeend', part.map(rowHTML).join('')); if (!pending.length && observer) observer.disconnect(); paintMore(); };
      loadMore(false);
      observer = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) loadMore(false); }, { rootMargin: '600px 0px' });
      observer.observe($('sentinel'));
    }
    // belt and braces for the observer: a plain scroll check
    window.addEventListener('scroll', () => { if (pending.length && loadMore && $('sentinel').getBoundingClientRect().top < innerHeight + 600) loadMore(false); }, { passive: true });
    $('moreAll').addEventListener('click', () => loadMore && loadMore(true));
    function rowHTML(row) {
      const sc = S.sort && S.sort.col, g = row.games || 0;
      const fsrc = faceFor(row, 96);
      const imgStr = fsrc ? `<img src="${fsrc}" loading="lazy" decoding="async" onerror="this.style.visibility='hidden'">` : `<div class="avatar" style="display:inline-block"></div>`;
      return `<tr data-id="${row.player_id}" data-yr="${row.season}" data-wk="${row.week || ''}"><td class="fz fz0" style="padding:4px 10px;text-align:center;">${imgStr}</td>` + visibleCols.map((c, i) => {
        let v = row[c], val;
        if (c === 'season') val = `<span class="season-badge">${v}</span>`;
        else if (c === 'recent_team') val = `<span class="team">${v || '—'}</span>`;
        else if (c === 'position') val = `<span class="pos">${v || '—'}</span>`;
        else if (c === 'player_display_name') val = `<a class="plink" href="#player/${encodeURIComponent(row.player_id)}" title="Open ${esc(v)}'s page">${esc(v)}</a>`;
        else if (S.perGame && counting(c) && typeof v === 'number' && g > 0) val = (v / g).toFixed(1);
        else val = fmt(c, v);
        let cls = (c === 'player_display_name' ? 'name txt' : TXT.has(c) ? 'txt' : '') + (i < 3 ? ' fz fz' + (i + 1) : '') + (c === sc ? ' sorted' : '');
        if (!S.perGame && typeof v === 'number' && leadable(c) && leaderMap(c).get(row.season) === v) cls += ' lead';
        return `<td class="${cls.trim()}">${val}</td>`;
      }).join('') + '</tr>';
    }
    // frozen columns (#5): the first four cells stick; their offsets come from the measured header
    function freeze() {
      const res = $('results'), ths = res.querySelectorAll('thead th.fz');
      let left = 0;
      ths.forEach((th, i) => { res.style.setProperty('--fz' + i, left + 'px'); left += th.getBoundingClientRect().width; });
    }
    // row hover lights the matching face in the Venn diagram (#16)
    $('tbody').addEventListener('mouseover', (e) => { const tr = e.target.closest('tr'); if (tr) lightFace(tr.dataset.id + '|' + tr.dataset.yr + '|' + tr.dataset.wk); });
    $('tbody').addEventListener('mouseleave', () => lightFace(null));

    // column chooser (#8) + per game
    function renderColPick(all) {
      $('colpick').innerHTML = `<div class="colpick-head">Columns for ${S.group === 'ALL' ? 'this result' : S.group + 's'} <small>remembered on this browser</small></div>` +
        all.map(c => `<label><input type="checkbox" data-col="${c}" ${S.hidden.has(c) ? '' : 'checked'} ${FROZEN.includes(c) ? 'disabled' : ''}> ${esc(head(c))} <small>${esc(META.display[c] || '')}</small></label>`).join('') +
        `<div class="colpick-foot"><button type="button" id="colsAll">Show all</button></div>`;
    }
    $('colsBtn').addEventListener('click', () => { $('colpick').hidden = !$('colpick').hidden; });
    $('colpick').addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-col]'); if (!cb) return;
      if (cb.checked) S.hidden.delete(cb.dataset.col); else S.hidden.add(cb.dataset.col);
      try { localStorage.setItem('gridiron_hidden_' + S.group, JSON.stringify([...S.hidden])); } catch (_) { }
      renderTable(S.d); $('colpick').hidden = false;
    });
    $('colpick').addEventListener('click', (e) => { if (e.target.id === 'colsAll') { S.hidden.clear(); try { localStorage.removeItem('gridiron_hidden_' + S.group); } catch (_) { } renderTable(S.d); $('colpick').hidden = false; } });
    document.addEventListener('click', (e) => { if (!e.target.closest('#colpick') && !e.target.closest('#colsBtn')) $('colpick').hidden = true; });
    $('perGame').addEventListener('change', (e) => { S.perGame = e.target.checked; if (S.d) renderBody(sortRows(S.d.rows, S.sort)); });
    $('allColsBtn').addEventListener('click', () => { S.allCols = !S.allCols; $('results').classList.toggle('all', S.allCols); $('allColsBtn').textContent = S.allCols ? 'Key columns' : 'All columns'; syncScrollbars(); });

    // copy CSV / copy link (#12)
    function flash(btn, text) { const old = btn.textContent; btn.textContent = text; setTimeout(() => { btn.textContent = old; }, 1300); }
    $('csvBtn').addEventListener('click', async () => {
      if (!S.d) return;
      const cols = visibleCols, rows = sortRows(S.d.rows, S.sort);
      const cell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
      const csv = [cols.map(c => cell(META.display[c] || c)).join(','), ...rows.map(r => cols.map(c => cell(c === 'made_playoffs' || c === 'playoff_game' ? (r[c] ? 'yes' : 'no') : r[c])).join(','))].join('\n');
      try { await navigator.clipboard.writeText(csv); flash($('csvBtn'), `Copied ${rows.length} rows ✓`); } catch (_) { flash($('csvBtn'), 'Clipboard blocked'); }
    });
    $('linkBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href); flash($('linkBtn'), 'Link copied ✓'); } catch (_) { flash($('linkBtn'), 'Clipboard blocked'); } });

    // a second horizontal scrollbar above the table, kept in step with the real one
    function syncScrollbars() {
      const res = $('results'), top = $('scrollTop'), inner = $('scrollTopInner');
      const table = res.querySelector('table');
      res.style.width = top.style.width = '';
      document.documentElement.style.setProperty('--table-w', table.scrollWidth + 2 + 'px');
      const wide = table.scrollWidth > res.clientWidth + 1;
      top.style.display = wide ? 'block' : 'none';
      inner.style.width = table.scrollWidth + 'px';
      if (!top.dataset.wired) {
        top.dataset.wired = '1';
        let lock = false;
        top.addEventListener('scroll', () => { if (lock) return; lock = true; res.scrollLeft = top.scrollLeft; lock = false; });
        res.addEventListener('scroll', () => { if (lock) return; lock = true; top.scrollLeft = res.scrollLeft; lock = false; });
        window.addEventListener('resize', () => { if (res.style.display !== 'none') { syncScrollbars(); freeze(); } });
      }
    }

    // ------------------------------------------------------------ Venn (#16): a circle per stat clause, everyone who passes it inside, by face
    // Position, season and the like say who is being considered at all; each
    // stat clause is a circle. The middle, inside every circle, is the answer.
    let lineChart = null;
    const VENN_MAX = 4;
    const V = { key: '', slots: [], groups: [], shown: [], people: [], regions: new Map(), width: 0, open: null };
    // ellipses as [cx, cy, rx, ry, degrees] in a unit box, y down; where each label sits; the middle of the all-in region
    const VENN_SHAPES = {
      1: { e: [[.5, .5, .5, .5, 0]], at: [[.5, 0]], mid: [.5, .5] },
      2: { e: [[.335, .5, .335, .5, 0], [.665, .5, .335, .5, 0]], at: [[.3, 0], [.7, 0]], mid: [.5, .5] },
      3: { e: [[.335, .335, .335, .335, 0], [.665, .335, .335, .335, 0], [.5, .665, .335, .335, 0]], at: [[.27, 0], [.73, 0], [.5, 1]], mid: [.5, .45] },
      // the standard four-set figure: every one of the 15 overlaps exists
      4: { e: [[.35, .6, .36, .225, 40], [.45, .5, .36, .225, 40], [.544, .5, .36, .225, -40], [.644, .6, .36, .225, -40]], at: [[.03, .2], [.27, 0], [.73, 0], [.97, .2]], mid: [.5, .6], box: [.039, .212, .916, .676] }
    };
    const vennKey = (r) => r.player_id + '|' + r.season + '|' + (r.week || '');
    const lastName = (n) => { const w = String(n || '').split(' '); return w.length > 1 ? w.slice(1).join(' ') : w[0]; };
    const initials = (n) => String(n || '?').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('');

    function renderVenn(d) {
      const box = $('chart-container');
      // two clauses on one stat ("between 20 and 30 sacks") are one circle
      const groups = [], byCol = new Map(), base = [], baseNotes = [];
      S.conds.forEach((c, i) => {
        if (c.kind === 'threshold' || c.kind === 'rank') {
          let g = byCol.get(c.col);
          if (!g) { g = { col: c.col, conds: [], notes: [], hi: c.kind === 'rank' ? !c.asc : c.op.includes('>') }; byCol.set(c.col, g); groups.push(g); }
          g.conds.push(c); g.notes.push(S.notes[i]);
        } else { base.push(c); if (c.kind !== 'sort' && c.kind !== 'scope' && S.notes[i]) baseNotes.push(S.notes[i]); }
      });
      groups.forEach(g => { g.label = g.notes.join(' and '); });
      if (!d.rows.length && groups.length < 2) { box.hidden = true; return; }
      // a circle keeps its color while others come and go; an edited number keeps the choice of circles
      const key = groups.map(g => g.col).join('|');
      if (key !== V.key) { V.key = key; V.slots = groups.slice(0, VENN_MAX).map((_, i) => i); }
      V.groups = groups; V.base = base; V.baseNotes = baseNotes;
      box.hidden = false;
      countVenn(d); drawVenn();
    }

    // who is in which overlap: people[] with a bit per shown circle
    function countVenn(d) {
      const tbl = S.T || T;
      V.shown = V.slots.map((g, slot) => ({ g, slot })).filter(x => x.g != null).sort((a, b) => a.g - b.g).map(x => ({ ...V.groups[x.g], slot: x.slot }));
      const k = V.shown.length, full = (1 << k) - 1;
      const off = V.groups.filter((_, i) => !V.slots.includes(i));
      V.regions = new Map(); V.open = null;
      if (k < 2) {   // one group of people: exactly the table's rows, in its order
        V.regions.set(1, d.rows.slice()); V.total = d.count; V.k = 1;
      } else {
        const base = V.base.concat(off.flatMap(g => g.conds)), bits = new Map();
        V.shown.forEach((g, b) => { for (const i of tbl.apply(base.concat(g.conds))) bits.set(i, (bits.get(i) || 0) | (1 << b)); });
        let list = [...bits];
        if (d.career) {   // a career answer is one row per player: show the season that met the most
          const pop = (m) => { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; }, best = new Map();
          const ok = d.truncated ? null : new Set(d.rows.map(r => r.player_id));
          for (const [i, m] of list) {
            const id = tbl.cols.player_id[i], cur = best.get(id);
            if (m === full && ok && !ok.has(id)) continue;
            if (!cur || pop(m) > pop(cur[1])) best.set(id, [i, m]);
          }
          list = [...best.values()];
        }
        // the standouts first: how close to the best on each stat they passed
        const scale = V.shown.map(g => { let hi = 0; const v = tbl.cols[g.col]; for (const [i] of list) if (typeof v[i] === 'number' && Math.abs(v[i]) > hi) hi = Math.abs(v[i]); return hi || 1; });
        const score = (i, m) => V.shown.reduce((t, g, b) => { const x = tbl.cols[g.col][i]; return t + ((m >> b & 1) && typeof x === 'number' ? (g.hi ? 1 : -1) * x / scale[b] : 0); }, 0);
        const want = ['player_id', 'player_display_name', 'season', 'week', 'recent_team', 'position', 'headshot_url', ...V.shown.map(g => g.col)].filter(c => tbl.has(c));
        list = list.map(([i, m]) => ({ i, m, s: score(i, m) })).sort((a, b) => b.s - a.s);
        for (const p of list) { if (!V.regions.has(p.m)) V.regions.set(p.m, []); V.regions.get(p.m).push(tbl.row(p.i, want)); }
        V.k = k; V.total = (V.regions.get(full) || []).length;
      }
      const seasons = new Set(); for (const rs of V.regions.values()) for (const r of rs) seasons.add(r.season);
      V.years = seasons.size > 1;
      const rest = V.baseNotes.concat(off.map(g => g.label));
      $('vennBase').innerHTML = rest.length ? 'Everyone here: <b>' + rest.map(esc).join(' · ') + '</b>' : '<b>Every player</b>';
      $('vennHint').textContent = (V.k > 1 ? 'the middle meets every one · ' : '') + 'hover a face for the numbers · click for the player';
      $('vennChips').hidden = V.groups.length < 2;
      $('vennChips').innerHTML = V.groups.map((g, i) => { const s = V.slots.indexOf(i); return `<button type="button" data-g="${i}" class="${s >= 0 ? 'on v' + s : ''}" aria-pressed="${s >= 0}" title="${s >= 0 ? 'Drop this circle and require it of everyone shown' : 'Show this as its own circle'}"><i></i>${esc(g.label)}</button>`; }).join('');
    }

    function drawVenn() {
      const stage = $('venn'), W = stage.clientWidth; if (!W) return;
      V.width = W;
      const k = V.k, shape = VENN_SHAPES[k], full = (1 << k) - 1, phone = W < 560;
      const many = (V.regions.get(1) || []).length;
      const H = k === 1 ? Math.round(Math.max(190, Math.min(phone ? 460 : 420, 90 + many * 6200 / (W * .6)))) : Math.round(k === 2 ? (phone ? 380 : 420) : phone ? W * 1.35 : Math.min(640, W * .57));
      const padX = 4, padY = 18, bw = W - 2 * padX, bh = H - 2 * padY, B = shape.box || [0, 0, 1, 1];
      const px = (x, y) => [padX + (x - B[0]) / B[2] * bw, padY + (y - B[1]) / B[3] * bh];
      const E = shape.e.map(([cx, cy, rx, ry, deg]) => ({ cx, cy, rx, ry, c: Math.cos(deg * Math.PI / 180), s: Math.sin(deg * Math.PI / 180) }));
      const maskAt = (X, Y) => {
        const x = (X - padX) / bw * B[2] + B[0], y = (Y - padY) / bh * B[3] + B[1]; let m = 0;
        E.forEach((e, b) => { const dx = x - e.cx, dy = y - e.cy, u = (dx * e.c + dy * e.s) / e.rx, v = (dy * e.c - dx * e.s) / e.ry; if (u * u + v * v < 1) m |= 1 << b; });
        return m;
      };
      const path = (e) => { let p = ''; for (let a = 0; a < 90; a++) { const t = a / 45 * Math.PI, u = e.rx * Math.cos(t), v = e.ry * Math.sin(t), [X, Y] = px(e.cx + u * e.c - v * e.s, e.cy + u * e.s + v * e.c); p += (a ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1); } return p + 'Z'; };
      const paths = E.map(path), slotOf = (b) => V.shown[b] ? V.shown[b].slot : 0;
      let mid = `<path class="vmid" d="${paths[0]}"/>`;
      for (let b = 1; b < k; b++) mid = `<g clip-path="url(#vclip${b})">${mid}</g>`;
      stage.style.height = H + 'px';
      stage.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><defs>${paths.map((p, b) => `<clipPath id="vclip${b}"><path d="${p}"/></clipPath>`).join('')}</defs>`
        + paths.map((p, b) => `<path class="vset v${slotOf(b)}" d="${p}"/>`).join('') + (k > 1 ? mid : '') + paths.map((p, b) => `<path class="vline v${slotOf(b)}" d="${p}"/>`).join('') + '</svg>'
        + V.shown.map((g, b) => `<span class="vlabel v${g.slot}" title="${esc(g.label)}"><i></i><span>${esc(g.label)}</span></span>`).join('');
      // labels sit on the rims; faces keep clear of them
      const blocked = [...stage.querySelectorAll('.vlabel')].map((el, b) => {
        const w = el.offsetWidth, h = el.offsetHeight, [ax, ay] = shape.at[b];
        const x = Math.max(0, Math.min(W - w, padX + ax * bw - w / 2)), y = Math.max(0, Math.min(H - h, padY + ay * bh - h / 2));
        el.style.left = x + 'px'; el.style.top = y + 'px';
        return [x - 3, y - 3, x + w + 3, y + h + 3];
      });

      // Lay a grid of face-sized cells over the figure and keep each cell that
      // lies wholly inside one overlap. Every overlap then takes the biggest
      // face size that fits its people, and counts whoever is left over.
      const SIZES = phone ? [46, 38, 32, 27, 22] : [62, 54, 46, 38, 32, 27, 22];
      const grids = SIZES.map((f) => {
        const named = f >= 38, cw = named ? Math.max(f + 20, 60) : f + 5, ch = named ? f + 21 : f + 5, best = new Map();
        for (let ph = 0; ph < 9; ph++) {
          const cur = new Map(), ox = (ph % 3) / 3 * cw, oy = Math.floor(ph / 3) / 3 * ch;
          for (let y = oy; y + ch <= H; y += ch) for (let x = ox; x + cw <= W; x += cw) {
            const m = maskAt(x + cw / 2, y + ch / 2);
            if (!m || !V.regions.has(m)) continue;
            if (blocked.some(r => x < r[2] && x + cw > r[0] && y < r[3] && y + ch > r[1])) continue;
            let ok = true;
            for (const [u, v] of [[.12, .05], [.5, 0], [.88, .05], [0, .5], [1, .5], [.1, .95], [.5, 1], [.9, .95]]) if (maskAt(x + u * cw, y + v * ch) !== m) { ok = false; break; }
            if (ok) { if (!cur.has(m)) cur.set(m, []); cur.get(m).push([x, y]); }
          }
          for (const [m, a] of cur) if (!best.has(m) || a.length > best.get(m).length) best.set(m, a);
        }
        return { f, named, cw, ch, best };
      });
      let html = '';
      for (const [m, rows] of V.regions) {
        const n = m === full && k === 1 ? Math.max(V.total, rows.length) : rows.length; if (!n) continue;
        const slotsIn = (g) => (g.best.get(m) || []);
        const g = grids.find(g => slotsIn(g).length >= n) || grids.find(g => g.f <= 46 && slotsIn(g).length >= 12) || grids.reduce((a, b) => slotsIn(b).length > slotsIn(a).length ? b : a);
        let slots = slotsIn(g);
        const more = (x, y, w, c) => `<button type="button" class="vmore" data-m="${m}" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px" title="Show all ${n.toLocaleString()}">${c}</button>`;
        if (!slots.length) {   // too thin for a face: a count at its roomiest point
          let at = null, room = -1;
          for (let y = 6; y < H; y += 6) for (let x = 6; x < W; x += 6) {
            if (maskAt(x, y) !== m) continue;
            let r = 3; while (r < 24 && [0, 1, 2, 3, 4, 5, 6, 7].every(a => maskAt(x + r * Math.cos(a * Math.PI / 4), y + r * Math.sin(a * Math.PI / 4)) === m)) r += 3;
            if (r > room) { room = r; at = [x, y]; }
          }
          if (at) html += more(at[0] - 11, at[1] - 11, 22, n > 999 ? '+' : n);
          continue;
        }
        const mx = slots.reduce((t, s) => t + s[0], 0) / slots.length, my = slots.reduce((t, s) => t + s[1], 0) / slots.length;
        slots = slots.slice().sort((a, b) => Math.hypot(a[0] - mx, (a[1] - my) * 1.2) - Math.hypot(b[0] - mx, (b[1] - my) * 1.2)).slice(0, n);
        // read left to right, top to bottom, best first
        slots.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        const over = n > slots.length, faces = over ? slots.length - 1 : n;
        for (let i = 0; i < faces; i++) html += faceHTML(rows[i], m, g, slots[i]);
        if (over) { const [x, y] = slots[slots.length - 1], left = n - faces; html += more(x + (g.cw - g.f) / 2, y + 2, g.f, '+' + (left > 999 ? Math.floor(left / 1000) + 'k' : left)); }
      }
      if (k > 1 && !V.total) { const [x, y] = px(...shape.mid); html += `<span class="vnone" style="left:${x}px;top:${y}px">nobody</span>`; }
      stage.insertAdjacentHTML('beforeend', html);
      if (V.open != null) listVenn(V.open);
    }
    function pic(r, px) { const src = faceFor(r, px); return `<span class="vpic"><b>${esc(initials(r.player_display_name))}</b>${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`; }
    const when = (r) => r.season + (r.week ? ' wk ' + r.week : '');
    function faceHTML(r, m, g, [x, y]) {
      const yr = V.years ? "<i>'" + esc(String(r.season).slice(-2)) + '</i>' : '';
      return `<a class="vface" href="#player/${encodeURIComponent(r.player_id)}" data-k="${esc(vennKey(r))}" data-m="${m}" aria-label="${esc(r.player_display_name + ', ' + when(r))}" style="left:${x}px;top:${y}px;width:${g.cw}px;--f:${g.f}px">${pic(r, 128)}${g.named ? `<span class="vname"><span>${esc(lastName(r.player_display_name))}</span>${yr}</span>` : ''}</a>`;
    }
    const inWords = (m) => V.k < 2 ? 'Everyone who matches' : V.shown.filter((_, b) => m >> b & 1).map(g => esc(g.label)).join(' <i>and</i> ') + (m === (1 << V.k) - 1 ? '' : ' <i>but not</i> ' + V.shown.filter((_, b) => !(m >> b & 1)).map(g => esc(g.label)).join(' <i>or</i> '));
    function listVenn(m) {
      const rows = V.regions.get(m) || [], cap = 300, box = $('vennList'), n = V.k === 1 ? V.total : rows.length; V.open = m;
      box.innerHTML = `<div class="venn-list-head"><span><b>${n.toLocaleString()}</b> ${inWords(m)}${n > cap ? ` · first ${cap} shown` : ''}</span><button type="button" aria-label="Close this list">×</button></div><div class="venn-list-body">`
        + rows.slice(0, cap).map(r => `<a class="vrow" href="#player/${encodeURIComponent(r.player_id)}" data-k="${esc(vennKey(r))}" data-m="${m}">${pic(r, 96)}<span>${esc(r.player_display_name)}<small>${esc(when(r))} · ${esc(r.recent_team || '—')}</small></span></a>`).join('') + '</div>';
      box.hidden = false;
    }
    function closeList() { V.open = null; $('vennList').hidden = true; }
    function lightFace(key) {
      const stage = $('venn'); stage.querySelectorAll('.lit').forEach(el => el.classList.remove('lit'));
      let el = key && [...stage.querySelectorAll('.vface')].find(x => x.dataset.k === key);
      // not drawn: they are behind the middle's "+N"
      if (key && !el) el = stage.querySelector(`.vface[data-k^="${CSS.escape(key.split('|')[0])}|"]`) && S.d && S.d.career ? stage.querySelector(`.vface[data-k^="${CSS.escape(key.split('|')[0])}|"]`) : stage.querySelector(`.vmore[data-m="${(1 << V.k) - 1}"]`);
      if (el) el.classList.add('lit');
      stage.classList.toggle('dim', !!el);
    }
    // the numbers behind a face: each circle, met or not
    function vennTip(el) {
      const m = +el.dataset.m, r = (V.regions.get(m) || []).find(x => vennKey(x) === el.dataset.k); if (!r) return;
      const lines = V.shown.length ? V.shown.map((g, b) => { const ok = V.k < 2 || m >> b & 1; return `<div class="vt ${ok ? 'ok' : 'no'}"><span>${ok ? '✓' : '✗'} ${esc(head(g.col))}</span><b>${fmt(g.col, r[g.col])}</b></div>`; }).join('')
        : S.sort && !TXT.has(S.sort.col) && S.sort.col !== 'season' && S.sort.col in r ? `<div class="vt"><span>${esc(head(S.sort.col))}</span><b>${fmt(S.sort.col, r[S.sort.col])}</b></div>` : '';
      tip.innerHTML = `<b>${esc(r.player_display_name)}</b><div class="tip-s">${esc([when(r), r.recent_team, r.position].filter(Boolean).join(' · '))}</div>${lines}`;
      tip.hidden = false;
      const q = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, q.left + q.width / 2 - w / 2)) + 'px';
      tip.style.top = (q.bottom + 6 + h > innerHeight ? q.top - h - 6 : q.bottom + 6) + 'px';
    }
    for (const ev of ['mouseover', 'focusin']) $('chart-container').addEventListener(ev, (e) => { const el = e.target.closest('.vface, .vrow'); if (el) { e.stopPropagation(); vennTip(el); } });
    $('chart-container').addEventListener('focusout', () => { tip.hidden = true; });
    $('chart-container').addEventListener('mouseleave', () => { tip.hidden = true; });
    $('chart-container').addEventListener('click', (e) => {
      if (e.target.closest('.vface, .vrow')) { tip.hidden = true; return; }
      const more = e.target.closest('.vmore'); if (more) { const m = +more.dataset.m; if (V.open === m) closeList(); else listVenn(m); return; }
      if (e.target.closest('.venn-list-head button')) { closeList(); return; }
      const chip = e.target.closest('#vennChips button'); if (!chip || !S.d) return;
      const i = +chip.dataset.g, at = V.slots.indexOf(i);
      if (at >= 0) { if (V.shown.length < 2) return; V.slots[at] = null; }
      else { const free = V.slots.findIndex(s => s == null); if (free >= 0) V.slots[free] = i; else if (V.slots.length < VENN_MAX) V.slots.push(i); else V.slots[VENN_MAX - 1] = i; }
      closeList(); countVenn(S.d); drawVenn();
    });
    new ResizeObserver(() => { const w = $('venn').clientWidth; if (S.d && w && w !== V.width && !$('chart-container').hidden) drawVenn(); }).observe($('venn'));

    // ------------------------------------------------------------ player pages (#9): tabs, click a header to chart it
    const TABS = [
      ['Passing', /^(pass_attempts|completions|completion_pct|passing_|passing|interceptions|int_rate|td_pct|ypa|passer_rating|qbr|cpoe|sacks_taken|sack_pct|sack_yards_lost|sack_fumbles|pass_td_|pass_20|pass_40|deep_att|deep_cmp|deep_yards|deep_td|deep_int|pass_ypg|pass_first_downs|pass_epa|pass_air|air_yards_share$|pass_)/],
      ['Rushing & receiving', /^(carries|touches|rushing|ypc|rush_|rush_td_|receptions|targets|receiving|ypr|catch_pct|rec_|drop|target_share|adot|deep_rec|deep_targets|deep_recs|total_yards|total_ypg|total_tds|fumbles|fumbles_lost|turnover|fantasy|broken_tackles|ryoe)/],
      ['Defense', /^(tackles|tackles_|tfl_|sacks$|sack_yards$|qb_hit|pressures|pressure_rate|hurries|qb_knockdowns|blitz|sack_per_blitz|def_|passes_defended|int_plus_pd|forced_fumbles|fumble_rec|missed_tackle|cov_|int_tds|safeties|pfr_comb)/],
      ['Advanced', /^(epa|rush_epa|rec_epa|pacr|wopr|racr|ngs_|time_to|aggressiveness|air_yards|xcomp|rush_efficiency|stacked|x_|yac_oe|pocket|bad_throw|on_target|throwaways|scrambles|iay|ybc|yac_per|max_completed|cushion|separation|cpoe_ngs|rush_pct_oe|times_|pressured_pct)/],
      ['Kicking', /^(fg_|pat_|punt)/],
    ];
    const BIO = ['height', 'weight', 'age', 'college', 'draft_year', 'draft_round', 'draft_pick', 'rookie_season', 'experience', 'off_snaps', 'def_snaps', 'st_snaps'];
    const HOME = ['#search', '#read', '#status', '#empty', '#teamres', '#toolbar', '#chart-container', '#scrollTop', '#results', '#more', '#glossary'];
    function showHome() { $('player').hidden = true; for (const sel of HOME) document.querySelector(sel).classList.remove('offpage'); }
    async function showPlayer(pid) {
      for (const sel of HOME) document.querySelector(sel).classList.add('offpage');
      const page = $('player'), body = $('player-body');
      page.hidden = false; body.innerHTML = '<p class="status">Loading…</p>'; window.scrollTo(0, 0);
      try {
        const rows = (await loadTable()).career(pid);
        if (!rows.length) { body.innerHTML = '<p class="status error">No seasons found for this player.</p>'; return; }
        const last = rows[rows.length - 1], pos = last.position || '';
        const present = (c) => rows.some(r => r[c] != null && !(typeof r[c] === 'number' && r[c] === 0 && rows.every(x => !x[c])));
        const skip = new Set(['player_id', 'headshot_url', 'player_display_name', 'position', 'position_group', 'recent_team', 'season', 'made_playoffs', 'games', 'playoff_wins', 'super_bowl_wins', ...BIO]);
        const sum = (c) => rows.reduce((t, r) => t + (typeof r[c] === 'number' ? r[c] : 0), 0);
        const gate = { 'Passing': sum('pass_attempts') >= 20, 'Rushing & receiving': sum('carries') + sum('targets') >= 20, 'Defense': sum('tackles') >= 15, 'Kicking': sum('fg_att') + sum('punts') >= 5 };
        const tabs = TABS.map(([name, re]) => [name, META.columns.filter(c => !skip.has(c) && re.test(c) && present(c))]).filter(([n, cs]) => cs.length >= 2 && (gate[n] !== false));
        const other = META.columns.filter(c => !skip.has(c) && present(c) && !TABS.some(([, re]) => re.test(c)));
        if (other.length >= 2) tabs.push(['More', other]);
        const homeTab = META.def_codes.includes(pos) ? 'Defense' : pos === 'QB' ? 'Passing' : ['K', 'P'].includes(pos) ? 'Kicking' : 'Rushing & receiving';
        const teams = [...new Set(rows.map(r => r.recent_team).filter(Boolean))];
        const bio = [pos, teams.join(', '), last.height != null ? fmt('height', last.height) : null, last.weight != null ? last.weight + ' lbs' : null,
          last.age != null ? 'Age ' + last.age : null, last.college || null,
          last.draft_year ? `Drafted ${last.draft_year} · Rd ${last.draft_round || '–'} · Pick ${last.draft_pick || '–'}` : (last.rookie_season ? 'Undrafted · rookie ' + last.rookie_season : null)].filter(Boolean).join(' · ');
        const P = { rows, sort: null, tab: tabs.some(([n]) => n === homeTab) ? homeTab : (tabs[0] || ['Bio'])[0], chart: null };
        body.innerHTML = `
          <div class="player-head">
            <img src="${face(last.headshot_url, 256)}" onerror="this.style.display='none'" alt="">
            <div><h2>${esc(last.player_display_name)}</h2><p>${esc(bio)}</p>
              <p>${rows.length} season${rows.length === 1 ? '' : 's'} · ${rows[0].season}–${last.season}</p></div>
          </div>
          <div class="player-chart"><div class="chart-bar"><span id="chartTitle"></span><span class="hint">click a column header below to chart it</span></div><canvas id="lineChart" height="80"></canvas></div>
          <div class="tabs" id="ptabs">${tabs.map(([n]) => `<button type="button" data-tab="${esc(n)}">${esc(n)}</button>`).join('')}<button type="button" data-tab="Bio">Bio</button></div>
          <div id="pgrid"></div>`;
        const paint = () => {
          const grid = $('pgrid');
          $('ptabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === P.tab));
          if (P.tab === 'Bio') {
            const items = [['Height', last.height != null ? fmt('height', last.height) : null], ['Weight', last.weight != null ? last.weight + ' lbs' : null], ['Age', last.age], ['College', last.college], ['Draft', last.draft_year ? `${last.draft_year} · round ${last.draft_round || '–'} · pick ${last.draft_pick || '–'}` : (last.rookie_season ? 'Undrafted · rookie ' + last.rookie_season : null)], ['Teams', teams.join(', ')], ['Seasons', `${rows.length} (${rows[0].season}–${last.season})`], ['Playoff seasons', rows.filter(r => r.made_playoffs).length], ['Playoff wins', rows.reduce((t, r) => t + (r.playoff_wins || 0), 0)], ['Super Bowl wins', rows.reduce((t, r) => t + (r.super_bowl_wins || 0), 0)]].filter(([, v]) => v != null && v !== '');
            grid.innerHTML = `<dl class="bio">${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
            return;
          }
          const cols = ['games', 'made_playoffs', ...(tabs.find(([n]) => n === P.tab) || [null, []])[1]];
          const sums = {}; for (const c of cols) if (counting(c) || c === 'games') if (rows.some(r => typeof r[c] === 'number')) sums[c] = rows.reduce((t, r) => t + (r[c] || 0), 0);
          const career = {};
          for (const c of cols) {
            if (c in sums) { career[c] = sums[c]; continue; }
            const m = /^(\w+) \/ (\w+)$/.exec(META.derived[c] || '');
            if (m && m[1] in sums && m[2] in sums && sums[m[2]] > 0) career[c] = sums[m[1]] / sums[m[2]];
          }
          const po = rows.filter(r => r.made_playoffs).length;
          const cell = (c, r) => c === 'made_playoffs' ? (r === career ? `${po} of ${rows.length}` : fmt(c, r[c])) : (r === career ? (c in career ? fmt(c, career[c]) : '') : fmt(c, r[c]));
          const sc = P.sort && P.sort.col, mark = (c) => c === sc ? ' sorted' : '';
          grid.innerHTML = `<div class="results career-grid"><table><thead id="pthead"><tr><th class="txt" data-col="season">Yr</th><th class="txt" data-col="recent_team">Tm</th><th class="txt" data-col="position">Pos</th>${cols.map(c => `<th data-col="${c}" title="${(META.display[c] || c).replace(/"/g, '')}">${head(c)}</th>`).join('')}</tr></thead><tbody>` +
            sortRows(rows, P.sort).map(r => `<tr><td class="txt${mark('season')}"><span class="season-badge">${r.season}</span></td><td class="txt${mark('recent_team')}">${r.recent_team || ''}</td><td class="txt${mark('position')}">${r.position || ''}</td>${cols.map(c => `<td class="${mark(c).trim()}${(typeof r[c] === 'number' && leadable(c) && leaderMap(c).get(r.season) === r[c]) ? ' lead' : ''}">${cell(c, r)}</td>`).join('')}</tr>`).join('') +
            `<tr class="career-row"><td class="txt">Career</td><td class="txt"></td><td class="txt"></td>${cols.map(c => `<td>${cell(c, career)}</td>`).join('')}</tr></tbody></table></div>`;
          const th = $('pthead');
          markSort(th, P.sort);
          wireSort(th, P, () => { paint(); if (P.sort && typeof rows.find(r => r[P.sort.col] != null)?.[P.sort.col] === 'number') drawLine(P.sort.col); });
        };
        const drawLine = (col) => {
          P.chart = col; $('chartTitle').textContent = head(col) + ' by season';
          const C = chartColors();
          if (lineChart) lineChart.destroy();
          lineChart = new Chart($('lineChart').getContext('2d'), { type: 'line', data: { labels: rows.map(r => r.season), datasets: [{ label: head(col), data: rows.map(r => typeof r[col] === 'number' ? r[col] : null), borderColor: C.accent, backgroundColor: C.accent + '33', fill: true, tension: 0.3, spanGaps: true }] },
            options: { animation: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => fmt(col, c.raw) } } }, scales: { x: { grid: { color: C.line }, ticks: { color: C.dim } }, y: { grid: { color: C.line }, ticks: { color: C.dim, callback: (v) => fmt(col, v) }, beginAtZero: !META.pp_stats.includes(col) } } } });
        };
        $('ptabs').addEventListener('click', (e) => { const b = e.target.closest('button[data-tab]'); if (!b) return; P.tab = b.dataset.tab; P.sort = null; paint(); });
        paint();
        const g = META.def_codes.includes(pos) ? 'DEF' : pos;
        drawLine({ QB: 'passing_yards', RB: 'rushing_yards', FB: 'rushing_yards', WR: 'receiving_yards', TE: 'receiving_yards', DEF: 'tackles', K: 'fg_made', P: 'punts' }[g] || (tabs[0] && tabs[0][1][0]) || 'games');
      } catch (e) { body.innerHTML = '<p class="status error">Failed to load this player: ' + esc(e.message) + '</p>'; }
    }

    // ------------------------------------------------------------ routing (#2): the question lives in the URL
    function route() {
      const m = /^#player\/(.+)$/.exec(location.hash);
      if (m) showPlayer(decodeURIComponent(m[1])); else showHome();
    }
    window.addEventListener('hashchange', route);
    window.addEventListener('popstate', () => {
      const p = new URLSearchParams(location.search), text = p.get('q') || '';
      const sort = /^(\w+):(asc|desc)$/.exec(p.get('sort') || '');
      S.sort = sort ? { col: sort[1], dir: sort[2] } : null;
      if (text && text !== S.text) { q.value = text; run(false); }
      route();
    });
    $('playerBack').addEventListener('click', (e) => { e.preventDefault(); if (history.length > 1 && /#player/.test(location.hash)) history.back(); else location.hash = ''; });

    runBtn.addEventListener('click', () => run());
    renderExamples();
    // warm the table, then honour the URL: a question, a sort, a player page
    loadTable().then(() => {
      const p = new URLSearchParams(location.search), text = p.get('q');
      const sort = /^(\w+):(asc|desc)$/.exec(p.get('sort') || '');
      if (sort) S.sort = { col: sort[1], dir: sort[2] };
      if (text) { q.value = text; run(false); }
      route();
    }).catch(e => { status.className = 'status error'; status.textContent = 'Could not load the stat table: ' + e.message; });

    // ------------------------------------------------------------ Dino Bowl dock
    const dinoBtn = $('dinoBtn'), dinoPanel = $('dinoPanel'), dinoFrame = $('dinoFrame'), dinoDock = document.querySelector('.dino-dock');
    function openPanel(open) {
      dinoPanel.classList.toggle('open', open);
      if (open && !dinoFrame.src) dinoFrame.src = '/game/';
      if (open) closeWatch();
      syncDock();
      if (dinoFrame.src) dinoMute.hidden = false;
    }
    // on a phone the dock was a postcard-sized game inside the page: open the real one,
    // which fills the screen (Back returns here)
    const onPhone = () => matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 560;
    dinoBtn.addEventListener('click', () => { if (onPhone()) { location.href = '/game/'; return; } openPanel(!dinoPanel.classList.contains('open')); });
    $('dinoMin').addEventListener('click', () => openPanel(false));
    // MUTE. The state lives in localStorage, which the game reads at boot and
    // writes when you press M inside it, so the two always agree.
    const MUTE_KEY = 'dinobowl_muted', dinoMute = $('dinoMute'), muteBtns = [dinoMute, $('dinoMute2')];
    const isMuted = () => { try { return localStorage.getItem(MUTE_KEY) === '1'; } catch (_) { return false; } };
    function paintMute(on) {
      for (const btn of muteBtns) { btn.textContent = on ? '🔇' : '🔊'; btn.classList.toggle('is-muted', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.title = on ? 'Dino Bowl is muted — click for sound' : 'Mute Dino Bowl'; }
    }
    function setMuted(on) {
      try { localStorage.setItem(MUTE_KEY, on ? '1' : '0'); } catch (_) { }
      paintMute(on);
      try { if (dinoFrame.contentWindow) dinoFrame.contentWindow.postMessage({ dinobowl: 'setMuted', muted: on }, location.origin); } catch (_) { }
    }
    muteBtns.forEach(btn => btn.addEventListener('click', () => setMuted(!isMuted())));
    window.addEventListener('message', (e) => { if (e.origin !== location.origin) return; const d = e.data; if (d && d.dinobowl === 'muted') paintMute(!!d.muted); });
    paintMute(isMuted());

    // ------------------------------------------------------------ Watch: NFL games, and only NFL games
    // The slate is ESPN's NFL scoreboard, so the list can only ever hold NFL
    // games. A streamed.pk "american-football" match (the feed UnderDog Live
    // uses) is attached to a game only when its two sides ARE that game's two
    // teams ("Arizona Cardinals", "Cardinals", "ARI" — not "Louisville
    // Cardinals") and it starts within half a day of kickoff, so college games
    // and shows never match. NFL RedZone is the one channel let in: it is not a
    // game, so it gets its own row, pinned on top, matched by name.
    const STREAM_API = 'https://streamed.pk/api';
    const NFL_SCOREBOARD = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard';
    const watchPanel = $('watchPanel'), watchList = $('watchList'), watchPlayer = $('watchPlayer'), watchFrame = $('watchFrame'),
      watchSources = $('watchSources'), watchTitle = $('watchTitle'), watchFull = $('watchFull'), watchBack = $('watchBack'), watchMsg = $('watchMsg');
    const W = { games: [], redzone: { id: 'redzone', title: 'NFL RedZone', sources: [] }, loadedAt: 0, error: null, timer: 0, game: null, src: -1, streams: [], feed: -1, token: 0, realFs: false };
    // UnderDog's rule: on phones the player is sandboxed, which stops the embeds' pop-up ads
    if (matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) watchFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    function syncDock() { dinoDock.classList.toggle('hidden', dinoPanel.classList.contains('open') || !watchPanel.hidden); }

    const norm = (t) => String(t || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
    function teamNames(t) {
      const nick = norm(t.name || t.shortDisplayName), loc = norm(t.location), abbr = norm(t.abbreviation);
      const names = [norm(t.displayName), nick, abbr, abbr + ' ' + nick, loc + ' ' + nick];
      if (loc === 'los angeles') names.push('la ' + nick); else if (loc === 'new york') names.push('ny ' + nick); else names.push(loc);
      return new Set(names.filter(n => n && n !== ' '));
    }
    // "Away vs Home" (or at / @ / -) split into its two sides, or null
    function sidesOf(title) {
      const parts = String(title || '').toLowerCase().replace(/^\s*nfl\s*[:|\-–]\s*/, '').split(/\s+(?:vs\.?|v\.?|at|@|-|–)\s+/);
      return parts.length === 2 ? parts.map(norm) : null;
    }
    const isGame = (sides, a, b) => !!sides && ((a.has(sides[0]) && b.has(sides[1])) || (b.has(sides[0]) && a.has(sides[1])));
    const side = (c) => ({ name: c.team.displayName, short: c.team.shortDisplayName || c.team.name || c.team.abbreviation, abbr: c.team.abbreviation, logo: c.team.logo || '', score: c.score });
    function pairStreams(events, matches) {
      return events.map(ev => {
        const comp = ev.competitions[0], home = comp.competitors.find(c => c.homeAway === 'home'), away = comp.competitors.find(c => c.homeAway === 'away');
        const kick = Date.parse(ev.date), hn = teamNames(home.team), an = teamNames(away.team);
        const sources = [];
        for (const m of matches) {
          const t = m.teams || {}, named = t.home && t.away ? [norm(t.home.name), norm(t.away.name)] : null;
          if (/\b(ncaa|college|cfb)\b/i.test(m.title || '') || !(isGame(sidesOf(m.title), hn, an) || isGame(named, hn, an))) continue;
          if (m.date && Math.abs(m.date - kick) > 12 * 3600e3) continue;
          for (const s of m.sources || []) if (s && s.source && s.id && !sources.some(x => x.source === s.source && x.id === s.id)) sources.push(s);
        }
        return { id: ev.id, kick, state: ev.status.type.state, detail: ev.status.type.shortDetail || '', home: side(home), away: side(away), sources };
      });
    }
    // NFL RedZone, from whichever list carries it today; never a college "red zone" show
    function findRedZone(lists) {
      const sources = [];
      for (const list of lists) for (const m of Array.isArray(list) ? list : []) {
        const t = String(m && m.title || '');
        if (!/red\s*-?zone/i.test(t) || /\b(ncaa|ncaaf|college|cfb)\b/i.test(t)) continue;
        for (const s of m.sources || []) if (s && s.source && s.id && !sources.some(x => x.source === s.source && x.id === s.id)) sources.push(s);
      }
      return { id: 'redzone', title: 'NFL RedZone', sources };
    }
    async function loadSlate(force) {
      if (!force && W.games.length && Date.now() - W.loadedAt < 60e3) return renderSlate();
      if (!W.games.length) watchList.innerHTML = '<p class="watch-msg">Finding this week’s NFL games…</p>';
      try {
        const list = (path) => fetch(STREAM_API + path, { cache: 'no-store' }).then(r => r.ok ? r.json() : []).catch(() => []);
        const [board, matches, today] = await Promise.all([
          fetch(NFL_SCOREBOARD, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('scoreboard ' + r.status); return r.json(); }),
          list('/matches/american-football'), list('/matches/all-today')
        ]);
        W.games = pairStreams(board.events || [], Array.isArray(matches) ? matches : []);
        W.redzone = findRedZone([matches, today]);
        W.loadedAt = Date.now(); W.error = null;
      } catch (e) { W.error = e; }
      renderSlate();
    }
    const STATE_ORDER = { in: 0, pre: 1, post: 2 };
    function redZoneRow() {
      const rz = W.redzone, on = rz.sources.length > 0;
      return `<div class="wg wg-rz"><span class="wg-when">${on ? '● ON AIR' : 'Sundays · 1–8 PM ET'}</span>`
        + '<span class="wg-teams"><span class="wg-team">NFL RedZone</span><span class="wg-sub">every touchdown from every Sunday afternoon game</span></span>'
        + (on ? '<button type="button" data-watch="redzone">▶ Watch</button>' : '<span class="wg-none">off air</span>') + '</div>';
    }
    function renderSlate() {
      if (!W.games.length) {
        watchList.innerHTML = (W.redzone.sources.length ? redZoneRow() : '') + (W.error
          ? '<p class="watch-msg">Couldn’t reach the NFL scoreboard just now. <button type="button" data-retry>Try again</button> or watch on <a href="https://underdog-nfl-media.web.app/" target="_blank" rel="noopener">UnderDog Live ↗</a></p>'
          : '<p class="watch-msg">No NFL games on the board this week.</p>');
        return;
      }
      const games = W.games.slice().sort((a, b) => (STATE_ORDER[a.state] ?? 1) - (STATE_ORDER[b.state] ?? 1) || a.kick - b.kick);
      const team = (t, score) => `<span class="wg-team" title="${esc(t.name)}">${t.logo ? `<img src="${esc(t.logo)}" alt="" loading="lazy">` : ''}${esc(t.short)}${score ? ` <b>${esc(t.score)}</b>` : ''}</span>`;
      watchList.innerHTML = redZoneRow() + games.map(g => {
        const when = g.state === 'in' ? '● LIVE · ' + g.detail : g.state === 'post' ? g.detail || 'Final'
          : new Date(g.kick).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
        const act = g.sources.length ? `<button type="button" data-watch="${esc(g.id)}">▶ Watch</button>` : `<span class="wg-none">${g.state === 'post' ? 'final' : 'no stream yet'}</span>`;
        return `<div class="wg wg-${esc(g.state)}"><span class="wg-when">${esc(when)}</span><span class="wg-teams">${team(g.away, g.state !== 'pre')}<span class="wg-at">@</span>${team(g.home, g.state !== 'pre')}</span>${act}</div>`;
      }).join('');
    }

    function screenMessage(text) { watchFrame.src = 'about:blank'; watchMsg.textContent = text; watchMsg.hidden = false; }
    function renderSources() {
      const g = W.game; if (!g) return;
      let h = '<span>source</span>' + g.sources.map((s, i) => `<button type="button" data-src="${i}" class="${i === W.src ? 'on' : ''}">${esc(s.source)}</button>`).join('');
      if (W.streams.length > 1) h += '<span>feed</span>' + W.streams.map((s, k) => `<button type="button" data-feed="${k}" class="${k === W.feed ? 'on' : ''}">${k + 1}${s.hd ? ' HD' : ''}${s.language ? ' · ' + esc(s.language) : ''}</button>`).join('');
      watchSources.innerHTML = h;
    }
    function playFeed(k) {
      const s = W.streams[k]; if (!s) return;
      watchMsg.hidden = true; W.feed = k; watchFrame.src = s.embedUrl || s.url; renderSources();
    }
    // one source's streams; false when it has none. A newer click wins (token).
    async function trySource(i, token) {
      const s = W.game && W.game.sources[i]; if (!s) return false;
      W.src = i; W.streams = []; W.feed = -1; renderSources();
      let list = [];
      try { const r = await fetch(`${STREAM_API}/stream/${encodeURIComponent(s.source)}/${encodeURIComponent(s.id)}`, { cache: 'no-store' }); if (r.ok) list = await r.json(); } catch (_) { }
      if (token !== W.token) return true;
      // only https embeds go in the frame: never a javascript: or data: URL from a third party
      W.streams = (Array.isArray(list) ? list : []).filter(x => x && /^https:\/\//i.test(x.embedUrl || x.url || ''));
      if (!W.streams.length) { renderSources(); return false; }
      playFeed(0); return true;
    }
    async function playGame(g) {
      const token = ++W.token;
      W.game = g; W.src = -1; W.streams = []; W.feed = -1;
      watchList.hidden = true; watchPlayer.hidden = false; watchBack.hidden = false; watchFull.hidden = false;
      watchTitle.textContent = g.title || `${g.away.short} @ ${g.home.short}` + (g.state === 'in' ? ' · LIVE' : '');
      screenMessage('Loading the stream…');
      for (let i = 0; i < g.sources.length; i++) { if (await trySource(i, token)) return; if (token !== W.token) return; }
      if (token === W.token) screenMessage(g.id === 'redzone' ? 'RedZone is off air right now. It runs on Sunday afternoons, 1–8 PM ET.' : 'Every stream for this game is offline right now. Try again closer to kickoff, or on UnderDog Live ↗');
    }
    function showList() {
      W.token++; W.game = null; W.streams = []; exitFull();
      watchFrame.src = 'about:blank'; watchMsg.hidden = true;
      watchPlayer.hidden = true; watchList.hidden = false; watchBack.hidden = true; watchFull.hidden = true;
      watchTitle.textContent = 'WATCH — NFL games only';
      renderSlate();
    }
    function openWatch() {
      if (dinoPanel.classList.contains('open')) openPanel(false);
      watchPanel.hidden = false; syncDock(); showList(); loadSlate();
      clearInterval(W.timer);
      W.timer = setInterval(() => { if (!W.game && !document.hidden) loadSlate(true); }, 60e3);
    }
    function closeWatch() {
      if (watchPanel.hidden) return;
      showList(); clearInterval(W.timer); watchPanel.hidden = true; syncDock();
    }

    // FULL SCREEN: the real thing where the browser allows it; where it does
    // not (iPhone), the panel fills the window instead. Either way it is .max.
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    function paintFull() { const on = watchPanel.classList.contains('max'); watchFull.innerHTML = on ? '⤡<span class="wl"> exit full screen</span>' : '⛶<span class="wl"> full screen</span>'; watchFull.title = on ? 'Exit full screen' : 'Full screen'; }
    function enterFull() {
      watchPanel.classList.add('max'); paintFull();
      const req = watchPanel.requestFullscreen || watchPanel.webkitRequestFullscreen;
      if (req) { try { const p = req.call(watchPanel); if (p && p.catch) p.catch(() => { }); } catch (_) { } }
    }
    function exitFull() {
      watchPanel.classList.remove('max'); paintFull();
      if (fsEl() === watchPanel) { const ex = document.exitFullscreen || document.webkitExitFullscreen; try { const p = ex.call(document); if (p && p.catch) p.catch(() => { }); } catch (_) { } }
    }
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => {
      if (fsEl() === watchPanel) W.realFs = true;
      else if (W.realFs) { W.realFs = false; watchPanel.classList.remove('max'); paintFull(); }
    }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && watchPanel.classList.contains('max') && !fsEl()) exitFull(); });

    $('watchBtn').addEventListener('click', openWatch);
    $('watchClose').addEventListener('click', closeWatch);
    watchBack.addEventListener('click', () => { showList(); loadSlate(); });
    watchFull.addEventListener('click', () => watchPanel.classList.contains('max') ? exitFull() : enterFull());
    watchList.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-retry')) return loadSlate(true);
      const g = b.dataset.watch === 'redzone' ? W.redzone : W.games.find(x => x.id === b.dataset.watch); if (g) playGame(g);
    });
    watchSources.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.feed != null) return playFeed(+b.dataset.feed);
      if (b.dataset.src != null) { const token = ++W.token; screenMessage('Loading the stream…'); if (!(await trySource(+b.dataset.src, token)) && token === W.token) screenMessage('That source is offline — try another.'); }
    });

    // ------------------------------------------------------------ theme (#18): light → dark → auto
    const themeBtn = $('themeToggle'), mq = matchMedia('(prefers-color-scheme: dark)');
    const themeMode = () => { try { return localStorage.getItem('gridiron_theme') || 'light'; } catch (_) { return 'light'; } };
    function applyTheme() {
      const mode = themeMode(), dark = mode === 'dark' || (mode === 'auto' && mq.matches);
      if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
      themeBtn.textContent = mode === 'dark' ? '☀ Light' : mode === 'auto' ? '◐ Auto' : '☾ Dark';
      themeBtn.title = 'Theme: ' + mode + ' — click to switch';
    }
    themeBtn.addEventListener('click', () => { const next = { light: 'dark', dark: 'auto', auto: 'light' }[themeMode()]; try { localStorage.setItem('gridiron_theme', next); } catch (_) { } applyTheme(); });
    mq.addEventListener('change', () => { if (themeMode() === 'auto') applyTheme(); });
    applyTheme();
  </script>
</body>
</html>
"""

EXTRA_CSS = """
    /* 2.1: definitions + career table */
    .glossary { margin-top: 28px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); padding: 10px 16px; }
    .glossary summary { cursor: pointer; font-family: 'IBM Plex Mono', monospace; font-size: 13px; color: var(--accent); padding: 6px 0; }
    .glossary .gloss-note { font-size: 13px; color: var(--chalk-dim); line-height: 1.5; }
    .glossary table.gloss { width: 100%; border-collapse: collapse; font-size: 12px; }
    .glossary table.gloss th, .glossary table.gloss td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
    .glossary table.gloss th { color: var(--chalk-dim); font-weight: 600; }
    .results.career { margin-top: 14px; max-height: 320px; overflow: auto; }
    .results.career table { font-size: 12px; }
    .modal-header p { margin: 4px 0; color: var(--chalk-dim); font-size: 13px; }

    /* the launcher and the mute chip share one small dock in the corner; it
       hides while the panel is open, whose head has the same controls */
    .dino-dock { position: fixed; right: 18px; bottom: 18px; z-index: 1200; display: flex; align-items: center; gap: 8px }
    .dino-dock.hidden { display: none }
    .dino-dock .dino-btn { position: static; right: auto; bottom: auto; width: 42px; height: 42px; padding: 0; border-radius: 50%; font-size: 20px; line-height: 1; color: var(--on-accent); display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(0, 0, 0, .28) }
    .dino-mute {
      width: 34px; height: 34px; flex: none; display: inline-flex; align-items: center; justify-content: center; padding: 0;
      font-size: 15px; line-height: 1; cursor: pointer; border-radius: 50%;
      background: var(--card); color: var(--chalk); border: 1px solid var(--line-strong); box-shadow: 0 4px 14px rgba(0, 0, 0, .22);
    }
    .dino-mute[hidden] { display: none }
    .dino-mute:hover { border-color: var(--accent) }
    .dino-mute:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
    .dino-mute.is-muted { background: var(--accent); color: var(--on-accent); border-color: var(--accent) }
    .dino-panel { background: var(--card); border-color: var(--line-strong); box-shadow: 0 18px 60px rgba(0, 0, 0, .35) }
    .dino-panel .dino-head { color: var(--chalk-dim); border-bottom-color: var(--line) }
    .dino-head .tools { display: flex; align-items: center; gap: 6px }
    .dino-head .tools a, .dino-head .tools button { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--chalk); background: transparent; border: 1px solid var(--line-strong); border-radius: var(--radius); padding: 3px 8px; cursor: pointer; text-decoration: none; line-height: 1.4 }
    .dino-head .tools a:hover, .dino-head .tools button:hover { border-color: var(--accent) }
    .dino-head .tools button.is-muted { background: var(--accent); color: var(--on-accent); border-color: var(--accent) }

    /* WATCH: the NFL panel, same corner and chrome as Dino Bowl's, sized for video */
    .watch-panel { position: fixed; right: 22px; bottom: 22px; z-index: 1201; width: min(760px, calc(100vw - 44px)); max-height: calc(100vh - 44px); display: flex; flex-direction: column; background: var(--card); color: var(--chalk); border: 1px solid var(--line-strong); border-radius: 6px; overflow: hidden; box-shadow: 0 18px 60px rgba(0, 0, 0, .35) }
    .watch-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex: none; padding: 8px 12px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--chalk-dim); border-bottom: 1px solid var(--line) }
    .watch-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; letter-spacing: .04em }
    .watch-head .tools { flex: none }
    .watch-head .tools a { display: inline-flex; align-items: center }
    .watch-list { overflow-y: auto; min-height: 120px }
    .wg { display: grid; grid-template-columns: 120px 1fr auto; align-items: center; gap: 12px; padding: 10px 14px; border-bottom: 1px solid var(--line-soft) }
    .wg:last-child { border-bottom: 0 }
    .wg-when { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--chalk-dim) }
    .wg-in .wg-when { color: var(--danger); font-weight: 600 }
    .wg-post { opacity: .6 }
    .wg-rz { border-left: 3px solid var(--danger); padding-left: 11px; background: var(--hover) }
    .wg-rz .wg-when { color: var(--danger); font-weight: 600 }
    .wg-sub { font-size: 12px; font-weight: 500; color: var(--chalk-dim) }
    .wg-teams { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; min-width: 0; font-size: 14px; font-weight: 600 }
    .wg-team { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap }
    .wg-team img { width: 24px; height: 24px; object-fit: contain }
    .wg-team b { font-family: 'IBM Plex Mono', monospace; font-weight: 600 }
    .wg-at { color: var(--chalk-dim); font-size: 12px }
    .wg button { font: 600 12px 'IBM Plex Mono', monospace; height: 32px; padding: 0 12px; background: var(--accent); color: var(--on-accent); border: 0; border-radius: var(--radius); cursor: pointer; white-space: nowrap }
    .wg button:hover { filter: brightness(1.1) }
    .wg-none { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--chalk-dim); white-space: nowrap }
    .watch-msg { margin: 0; padding: 18px 16px; font-size: 13px; line-height: 1.5; color: var(--chalk-dim) }
    .watch-msg a { color: var(--accent) }
    .watch-msg button { font: inherit; color: var(--accent); background: transparent; border: 0; border-bottom: 1px dashed var(--accent); cursor: pointer; padding: 0 }
    .watch-player { display: flex; flex-direction: column; min-height: 0 }
    .watch-screen { position: relative; aspect-ratio: 16 / 9; background: #000 }
    .watch-screen iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0 }
    .watch-screen .watch-msg { position: absolute; inset: 0; z-index: 1; display: flex; align-items: center; justify-content: center; text-align: center; color: #d6e0d9; background: #000 }
    .watch-sources { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: none; padding: 8px 12px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--chalk-dim); border-top: 1px solid var(--line) }
    .watch-sources:empty { display: none }
    .watch-sources span + button { margin-left: 2px }
    .watch-sources button + span { margin-left: 8px }
    .watch-sources button { font: 11px 'IBM Plex Mono', monospace; height: 28px; padding: 0 10px; color: var(--chalk); background: transparent; border: 1px solid var(--line-strong); border-radius: var(--radius); cursor: pointer }
    .watch-sources button:hover { border-color: var(--accent) }
    .watch-sources button.on { background: var(--accent); color: var(--on-accent); border-color: var(--accent) }
    /* full screen (the real one, or the panel filling the window where that is not allowed) */
    .watch-panel.max { inset: 0; width: auto; height: 100vh; height: 100dvh; max-height: none; border: 0; border-radius: 0 }
    .watch-panel.max .watch-player { flex: 1 }
    .watch-panel.max .watch-screen { flex: 1; aspect-ratio: auto }
    @media (max-width: 640px) {
      .watch-panel:not(.max) { right: 8px; left: 8px; bottom: 8px; width: auto; max-height: calc(100vh - 16px) }
      .watch-head .wl { display: none }
      .wg { grid-template-columns: 1fr auto; gap: 6px 10px }
      .wg-when { grid-column: 1 / -1 }
    }

    /* a clause the parser could not read is shown, not swallowed */
    .cond.ignored { color: var(--danger); border-color: var(--danger) }

    /* per-player totals for a "most X" question */
    .results { overflow-x: auto; width: min(100%, var(--table-w, 100%)) }
    .scroll-top { position: sticky; top: 0; z-index: 5; margin-top: 18px; padding-top: 6px; background: var(--field); overflow-x: auto; overflow-y: hidden; height: 20px; width: min(100%, var(--table-w, 100%)) }
    .scroll-top > div { height: 1px }
    .scroll-top + .results { margin-top: 0; border-top-left-radius: 0; border-top-right-radius: 0 }
    @media (min-width: 1240px) {
      /* the table may use the whole monitor even though the copy above it stays at 1180px */
      .scroll-top, .results { margin-left: calc(50% - 50vw + 24px); width: min(calc(100vw - 48px), var(--table-w, 100vw)) }
    }
    .totals { margin-top: 18px; background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); padding: 12px 16px }
    .totals h3 { margin: 0 0 8px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--accent); font-weight: 600 }
    .tot-row { display: flex; align-items: baseline; gap: 10px; padding: 4px 0; border-bottom: 1px solid var(--line); font-size: 13px }
    .tot-row:last-child { border-bottom: 0 }
    .tot-rank { width: 18px; color: var(--chalk-dim); font-size: 11px; text-align: right }
    .tot-name { flex: 1; font-weight: 600 }
    .tot-team, .tot-sub { color: var(--chalk-dim); font-size: 11px }
    .tot-val { font-family: 'IBM Plex Mono', monospace; color: var(--accent); min-width: 56px; text-align: right }

    /* ============ light by default, dark on the toggle ============ */
    :root {
      --field: #f4f6f2; --field-2: #e9eee8; --card: #ffffff;
      --chalk: #0d1611; --chalk-dim: #3a4a41;
      --line: #d3dbd4; --line-strong: #b9c5bb; --line-soft: rgba(21, 34, 25, .12);
      --accent: #0e7a44; --accent-2: #b5480f; --danger: #b42318; --on-accent: #ffffff;
      --thead: #e6ece6; --hover: rgba(14, 122, 68, .07); --sorted: rgba(14, 122, 68, .12); --stripe: rgba(0, 0, 0, .028);
      --bg-grad: linear-gradient(180deg, #f7f9f5, #f2f5f0); --modal-bg: rgba(21, 34, 25, .55);
    }
    :root[data-theme="dark"] {
      --field: #0a1f14; --field-2: #0e2a1b; --card: #0d2519;
      --chalk: #f8faf5; --chalk-dim: #d6e0d9;
      --line: #1d4030; --line-strong: #35624a; --line-soft: rgba(29, 64, 48, .5);
      --accent: #ffd23f; --accent-2: #f0783f; --danger: #ff7a6b; --on-accent: #1a1200;
      --thead: #0b2016; --hover: rgba(255, 210, 63, .07); --sorted: rgba(255, 210, 63, .14); --stripe: rgba(255, 255, 255, .025);
      --bg-grad: radial-gradient(120% 90% at 50% -10%, var(--field-2), var(--field) 60%); --modal-bg: rgba(10, 31, 20, .85);
    }
    html { scroll-behavior: auto; background: var(--field) }
    body, .sub, .status, .meta, #hint { font-weight: 500 }
    .chip { font-weight: 500 }
    .cond { font-weight: 500 }
    tbody td { font-weight: 500 }
    thead th { font-weight: 600 }
    .glossary .gloss-note, .glossary table.gloss td { font-weight: 500 }
    body { background: repeating-linear-gradient(90deg, transparent 0 119px, var(--stripe) 119px 120px), var(--bg-grad); color: var(--chalk) }
    header { position: relative }
    .theme { position: absolute; right: 0; top: 50px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--chalk-dim); background: var(--card); border: 1px solid var(--line-strong); border-radius: var(--radius); padding: 6px 10px; cursor: pointer }
    .theme:hover { color: var(--chalk); border-color: var(--accent) }
    .run, .dino-btn { color: var(--on-accent) }
    .chip { color: var(--chalk-dim); border-color: var(--line-strong) }
    .chip:hover { color: var(--chalk); border-color: var(--accent) }
    .search textarea, .results, .read, .totals, .glossary, #chart-container { background: var(--card) !important }
    .search textarea { border-color: var(--line-strong) }
    thead th { background: var(--thead) }
    tbody td { border-bottom-color: var(--line-soft) }
    tbody tr:hover { background: var(--hover) }
    tbody img, tbody .avatar { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; vertical-align: middle; background: var(--line) }
    .season-badge, .team, .pos { font-family: 'IBM Plex Mono', monospace; color: var(--chalk-dim) }
    .modal { background-color: var(--modal-bg) }
    .modal-content { background: var(--card); border-color: var(--line-strong) }
    .glossary table.gloss td, .glossary table.gloss th { border-bottom-color: var(--line) }

    /* sortable headers: click for high-to-low, again to flip; the sorted column is marked */
    thead th { cursor: pointer; user-select: none }
    thead th:first-child { cursor: default }
    thead th:hover { color: var(--chalk) }
    thead th[data-col]:not(.sort-desc):not(.sort-asc):hover::after { content: " \\21C5"; opacity: .7 }
    thead th.sort-desc, thead th.sort-asc { background: var(--accent); color: var(--on-accent); box-shadow: none }
    thead th.sort-desc::after { content: " \\25BC"; font-size: 8px }
    thead th.sort-asc::after { content: " \\25B2"; font-size: 8px }
    tbody td.sorted { background: var(--sorted); font-weight: 600 }
    .career-grid thead th { cursor: pointer }
    .player-hint { font-weight: 400; letter-spacing: 0; text-transform: none; margin-left: 10px; opacity: .8 }

    /* player pages */
    .offpage { display: none !important }
    .player { margin-top: 18px }
    .player .back { display: inline-block; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--accent); text-decoration: none; margin-bottom: 14px }
    .player .back:hover { text-decoration: underline }
    .player-head { display: flex; gap: 20px; align-items: center; padding: 18px 20px; background: var(--card); border: 1px solid var(--line); border-radius: var(--radius) }
    .player-head img { width: 88px; height: 88px; border-radius: 50%; object-fit: cover; border: 2px solid var(--accent); background: var(--field) }
    .player-head h2 { margin: 0; font-family: Oswald, sans-serif; font-size: 34px; color: var(--chalk); letter-spacing: .01em }
    .player-head p { margin: 4px 0 0; color: var(--chalk-dim); font-size: 14px }
    .player-chart { margin-top: 14px; padding: 12px 16px; background: var(--card); border: 1px solid var(--line); border-radius: var(--radius) }
    .player-h3 { font-family: 'IBM Plex Mono', monospace; font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--chalk-dim); margin: 22px 0 8px }
    .career-grid { margin-top: 0; margin-left: 0 !important; width: 100% !important }
    .career-row td { font-weight: 600; color: var(--chalk); border-top: 2px solid var(--line-strong); background: var(--thead) }
    a.plink { color: var(--chalk); text-decoration: none; border-bottom: 1px solid var(--line-strong) }
    a.plink:hover { color: var(--accent); border-bottom-color: var(--accent) }

    /* ============ 3.0: the pieces the page grew ============ */
    /* the hidden attribute always wins: .toolbar is display:flex and .colpick display:grid,
       and a class rule outranks the browser's [hidden] rule, so without this the empty
       column chooser sat on the page as a white bar that could not be closed */
    [hidden] { display: none !important }
    /* type & spacing on one scale: 11 / 12 / 13 / 15 / 17 / 22 / 34; controls 32px tall */
    .toolbar button, .tabs button, .theme, .dino-head .tools button, .dino-head .tools a { height: 32px; box-sizing: border-box }
    .hint { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--chalk-dim); font-weight: 400; letter-spacing: 0; text-transform: none }
    kbd { font-family: 'IBM Plex Mono', monospace; font-size: 11px; border: 1px solid var(--line-strong); border-radius: 3px; padding: 0 5px }
    :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }

    /* progress */
    .progress { height: 3px; background: var(--line); border-radius: 2px; overflow: hidden; margin-top: 10px }
    .progress > div { height: 100%; width: 0; background: var(--accent); transition: width .2s }

    /* autocomplete */
    .qwrap { position: relative }
    .ac { position: absolute; left: 0; right: 0; top: calc(100% - 2px); z-index: 30; background: var(--card); border: 1px solid var(--line-strong); border-radius: var(--radius); box-shadow: 0 10px 30px rgba(0, 0, 0, .25); max-height: 300px; overflow: auto }
    .ac-item { display: flex; justify-content: space-between; gap: 12px; padding: 8px 12px; font-family: 'IBM Plex Mono', monospace; font-size: 13px; color: var(--chalk); cursor: pointer }
    .ac-item small { color: var(--chalk-dim); font-size: 11px }
    .ac-item:hover, .ac-item.on { background: var(--hover) }

    /* read-back: editable values, drop buttons, coverage notes */
    .read h3 .hint { margin-left: 10px }
    .cond { position: relative; padding-right: 26px }
    .cond .val { border-bottom: 1px dashed var(--accent); padding: 0 2px; cursor: text; outline: 0 }
    .cond .val:focus { background: var(--hover); border-bottom-style: solid }
    .cond .x { position: absolute; right: 0; top: 50%; transform: translateY(-50%); width: 20px; height: 20px; border: 0; border-radius: 50%; background: transparent; color: var(--chalk-dim); font-size: 15px; line-height: 1; cursor: pointer; padding: 0 }
    .cond .x:hover { background: var(--danger); color: #fff }
    .cond .mean { font: inherit; color: var(--accent); background: transparent; border: 0; border-bottom: 1px dashed var(--accent); cursor: pointer; padding: 0 }
    .rnote { font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; color: var(--chalk-dim); margin-top: 8px; padding-left: 12px; border-left: 2px solid var(--line-strong) }

    /* team questions */
    .teamres { margin-top: 18px }
    .tcount { font-family: 'IBM Plex Mono', monospace; font-size: 13px; color: var(--chalk-dim); margin-bottom: 10px }
    .tcount .count { font-family: Oswald, sans-serif; font-size: 22px; font-weight: 600; color: var(--chalk); margin-right: 4px }
    .twrap { overflow-x: auto; border: 1px solid var(--line-strong); border-radius: var(--radius); background: var(--card) }
    .tteam { border-collapse: collapse; width: 100%; font-size: 13px; font-variant-numeric: tabular-nums }
    .tteam th { background: var(--thead); font: 600 11px 'IBM Plex Mono', monospace; letter-spacing: .04em; text-transform: uppercase; color: var(--chalk-dim); padding: 8px 10px; text-align: right; white-space: nowrap; border-bottom: 1px solid var(--line-strong) }
    .tteam td { padding: 7px 10px; text-align: right; white-space: nowrap; border-bottom: 1px solid var(--line) }
    .tteam .txt { text-align: left }
    .tteam th.chk, .tteam td.ok, .tteam td.no { text-align: center; padding: 7px 6px }
    .tteam td.ok { color: var(--accent); font-weight: 700 }
    .tteam td.no { color: var(--danger) }
    .tteam tr.trow { cursor: pointer }
    .tteam tr.trow:hover { background: var(--hover) }
    .tteam tr.all { background: var(--sorted) }
    .tdetail td { white-space: normal; text-align: left; background: var(--field-2); padding: 10px 14px }
    /* the table scrolls sideways; the reasons stay in view and wrap at the screen's width */
    .tdetail ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; position: sticky; left: 14px; max-width: min(900px, calc(100vw - 72px)) }
    .tdetail li { padding-left: 10px; border-left: 3px solid var(--line-strong); font-size: 13px }
    .tdetail li.ok { border-left-color: var(--accent) }
    .tdetail li.no { border-left-color: var(--danger) }
    .tdetail .why { font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; color: var(--chalk-dim); margin-top: 2px }
    .cond .tpass { margin-left: 10px; font: 500 11px 'IBM Plex Mono', monospace; color: var(--chalk-dim); white-space: nowrap }

    /* empty state */
    .empty { margin-top: 16px; padding: 14px 16px; background: var(--card); border: 1px solid var(--line-strong); border-left: 3px solid var(--accent-2); border-radius: var(--radius); font-size: 14px; line-height: 1.6 }
    .empty i { font-style: normal; font-family: 'IBM Plex Mono', monospace; font-size: 13px; padding: 1px 6px; border: 1px solid var(--line-strong); border-radius: 3px }
    .empty .relax { margin-left: 8px; font: 600 12px Inter, sans-serif; background: var(--accent); color: var(--on-accent); border: 0; border-radius: var(--radius); padding: 6px 10px; cursor: pointer }

    /* toolbar */
    .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 18px; position: relative }
    .toolbar .count-line { font-family: 'IBM Plex Mono', monospace; font-size: 13px; color: var(--chalk-dim) }
    .toolbar .count { font-family: Oswald, sans-serif; font-size: 22px; font-weight: 600; color: var(--chalk); margin-right: 4px }
    .toolbar .tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap }
    .toolbar button, .toolbar .tog { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--chalk); background: var(--card); border: 1px solid var(--line-strong); border-radius: var(--radius); padding: 0 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px }
    .toolbar button:hover, .toolbar .tog:hover { border-color: var(--accent) }
    .toolbar .tog { height: 32px }
    .toolbar .tog input { accent-color: var(--accent) }
    .phone-only { display: none }
    .colpick { position: absolute; right: 0; top: 40px; z-index: 20; width: min(440px, 100%); max-height: 60vh; overflow: auto; background: var(--card); border: 1px solid var(--line-strong); border-radius: var(--radius); box-shadow: 0 12px 34px rgba(0, 0, 0, .28); padding: 10px 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 2px 14px }
    .colpick-head, .colpick-foot { grid-column: 1 / -1; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--chalk-dim); padding: 4px 0 8px }
    .colpick-foot { padding: 8px 0 0; border-top: 1px solid var(--line); margin-top: 6px }
    .colpick-foot button { font: 12px 'IBM Plex Mono', monospace; color: var(--accent); background: transparent; border: 0; cursor: pointer; padding: 0 }
    .colpick label { display: flex; align-items: baseline; gap: 6px; font-size: 13px; padding: 3px 0; cursor: pointer }
    .colpick label small { color: var(--chalk-dim); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
    .colpick input { accent-color: var(--accent) }

    /* Venn: a circle per stat clause, filled with faces */
    :root { --v0: #2a78d6; --v1: #eb6834; --v2: #1baa7a; --v3: #4a3aa7 }
    :root[data-theme="dark"] { --v0: #5b9cf0; --v1: #d95926; --v2: #12a585; --v3: #7a4fe0 }
    .v0 { --v: var(--v0) } .v1 { --v: var(--v1) } .v2 { --v: var(--v2) } .v3 { --v: var(--v3) }
    .venn-bar { display: flex; align-items: baseline; gap: 6px 14px; flex-wrap: wrap; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--chalk-dim) }
    .venn-bar b { color: var(--chalk); font-weight: 600 }
    .venn-bar .hint { margin-left: auto }
    .venn-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 0 }
    .venn-chips button { display: inline-flex; align-items: center; gap: 7px; min-height: 28px; font: 500 12px 'IBM Plex Mono', monospace; color: var(--chalk-dim); background: transparent; border: 1px dashed var(--line-strong); border-radius: 14px; padding: 3px 12px; cursor: pointer; text-align: left }
    .venn-chips button.on { color: var(--chalk); border: 1px solid var(--v) }
    .venn-chips i, .vlabel i { flex: none; width: 9px; height: 9px; border-radius: 50%; box-sizing: border-box; border: 1px solid var(--line-strong) }
    .venn-chips .on i, .vlabel i { background: var(--v); border-color: var(--v) }
    .venn { position: relative; margin-top: 12px }
    .venn svg { position: absolute; inset: 0; display: block }
    .vset { fill: var(--v); fill-opacity: .1 }
    .vline { fill: none; stroke: var(--v); stroke-width: 2 }
    .vmid { fill: var(--accent); fill-opacity: .2 }
    .vlabel { position: absolute; z-index: 1; display: flex; align-items: center; gap: 6px; max-width: 44%; box-sizing: border-box; padding: 4px 10px; font: 600 12px 'IBM Plex Mono', monospace; color: var(--chalk); background: var(--card); border: 1px solid var(--v); border-radius: 14px }
    .vlabel span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
    .vface { position: absolute; display: block; padding-top: 2px; text-align: center; text-decoration: none; color: var(--chalk); transition: opacity .12s }
    .vpic { position: relative; display: block; width: var(--f, 32px); height: var(--f, 32px); margin: 0 auto; border-radius: 50%; overflow: hidden; background: var(--line); box-shadow: 0 0 0 2px var(--card); transition: transform .12s }
    .vpic b { position: absolute; inset: 0; display: grid; place-items: center; font: 600 11px 'IBM Plex Mono', monospace; color: var(--chalk-dim) }
    .vpic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: var(--line) }
    .vname { display: flex; justify-content: center; gap: 3px; margin-top: 3px; font-size: 11px; font-weight: 600; line-height: 14px; white-space: nowrap }
    .vname span { overflow: hidden; text-overflow: ellipsis }
    .vname i { flex: none; font-style: normal; color: var(--chalk-dim) }
    .vface:hover, .vface:focus-visible, .vface.lit { z-index: 3 }
    .vface:hover .vpic, .vface:focus-visible .vpic, .vface.lit .vpic { transform: scale(1.14); box-shadow: 0 0 0 3px var(--accent) }
    .venn.dim .vface:not(.lit), .venn.dim .vmore:not(.lit) { opacity: .3 }
    .vmore { position: absolute; z-index: 1; display: grid; place-items: center; padding: 0; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--card); color: var(--chalk); font: 600 11px 'IBM Plex Mono', monospace; cursor: pointer }
    .vmore:hover, .vmore.lit { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent) }
    .vnone { position: absolute; transform: translate(-50%, -50%); font: 500 12px 'IBM Plex Mono', monospace; color: var(--chalk-dim) }
    .vt { display: flex; justify-content: space-between; gap: 18px; margin-top: 4px; font-size: 12.5px }
    .vt.no { color: var(--chalk-dim) }
    .vt .yes, .vt .no { color: inherit }
    .venn-list { margin-top: 12px; border-top: 1px solid var(--line); padding-top: 10px }
    .venn-list-head { display: flex; justify-content: space-between; align-items: start; gap: 12px; font-size: 13px }
    .venn-list-head i { font-style: normal; color: var(--chalk-dim) }
    .venn-list-head button { flex: none; width: 28px; height: 28px; border: 0; background: transparent; color: var(--chalk-dim); font-size: 18px; cursor: pointer }
    .venn-list-body { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 4px 12px; max-height: 320px; overflow: auto; margin-top: 6px }
    .vrow { display: flex; align-items: center; gap: 9px; padding: 4px; color: var(--chalk); text-decoration: none; font-size: 13px; font-weight: 600; border-radius: var(--radius) }
    .vrow:hover { background: var(--hover) }
    .vrow .vpic { margin: 0; flex: none; box-shadow: none }
    .vrow small { display: block; font-weight: 500; font-size: 11px; color: var(--chalk-dim) }
    /* chart bar */
    #chart-container { margin-top: 16px; background: var(--card); padding: 12px 16px 14px; border: 1px solid var(--line); border-radius: var(--radius) }
    .chart-bar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 8px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--chalk-dim) }
    .chart-bar .hint { margin-left: auto }

    /* grid: frozen columns, leaders, windowing sentinel */
    .results { position: relative }
    .results th.fz, .results td.fz { position: sticky; z-index: 2; background: var(--card) }
    .results thead th.fz { z-index: 4; background: var(--thead) }
    .results thead th.fz.sort-desc, .results thead th.fz.sort-asc { background: var(--accent) }
    .results .fz0 { left: var(--fz0, 0) } .results .fz1 { left: var(--fz1, 0) } .results .fz2 { left: var(--fz2, 0) } .results .fz3 { left: var(--fz3, 0); box-shadow: 4px 0 8px -4px rgba(0, 0, 0, .25) }
    .results tbody tr:nth-child(even) td.fz { background: var(--card) }
    .results tbody tr:hover td.fz { background: var(--hover-solid) }
    .results tbody td.fz.sorted { background: var(--sorted-solid) }
    :root { --hover-solid: #e9f3ec; --sorted-solid: #e1efe6 }
    :root[data-theme="dark"] { --hover-solid: #163527; --sorted-solid: #1b3b2b }
    td.lead { font-weight: 700; color: var(--chalk) }
    td.lead::after { content: "•"; color: var(--accent); font-size: 9px; vertical-align: top; margin-left: 2px }
    .sentinel { height: 1px }
    .more { margin-top: 10px; font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--chalk-dim); text-align: center }
    .more button { font: inherit; color: var(--accent); background: transparent; border: 0; border-bottom: 1px dashed var(--accent); cursor: pointer; padding: 0 }

    /* hover card */
    .tip { position: fixed; z-index: 50; max-width: 320px; background: var(--card); color: var(--chalk); border: 1px solid var(--line-strong); border-radius: var(--radius); box-shadow: 0 10px 30px rgba(0, 0, 0, .28); padding: 10px 12px; font-size: 13px; line-height: 1.45; pointer-events: none }
    .tip-f { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--accent); margin-top: 4px }
    .tip-s, .tip-k { font-size: 11.5px; color: var(--chalk-dim); margin-top: 4px }

    /* player page tabs + bio */
    .tabs { display: flex; gap: 6px; flex-wrap: wrap; margin: 22px 0 8px }
    .tabs button { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--chalk-dim); background: var(--card); border: 1px solid var(--line-strong); border-radius: var(--radius); padding: 0 12px; cursor: pointer }
    .tabs button:hover { color: var(--chalk); border-color: var(--accent) }
    .tabs button.on { background: var(--accent); color: var(--on-accent); border-color: var(--accent) }
    .player-chart .chart-bar span:first-child { color: var(--chalk); font-weight: 600 }
    .bio { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; margin: 0; padding: 14px 16px; background: var(--card); border: 1px solid var(--line); border-radius: var(--radius) }
    .bio dt { font-family: 'IBM Plex Mono', monospace; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--chalk-dim) }
    .bio dd { margin: 2px 0 0; font-size: 15px; font-weight: 600; color: var(--chalk) }

    /* phones (#13): the key columns only, unless asked for all */
    @media (max-width: 640px) {
      .phone-only { display: inline-flex }
      .results:not(.all) th:nth-child(n+9), .results:not(.all) td:nth-child(n+9) { display: none }
      .results .fz3 { box-shadow: none }
      header { padding-top: 60px } .theme { top: 12px }
      #meta { display: flex; flex-wrap: wrap }
      .toolbar .tools { width: 100% }
      .chart-bar .hint, .venn-bar .hint { display: none }
    }
"""

def main():
    src = open(SRC, encoding="utf-8").read()
    head_end = src.index("<body>")
    head = src[:head_end]
    # the page title says what it is now
    head = re.sub(r"<title>.*?</title>", "<title>Gridiron Den — NFL stat engine</title>", head, count=1, flags=re.S)
    head = head.replace("</style>", EXTRA_CSS + "  </style>", 1)
    if 'rel="icon"' not in head:
        head = head.replace("</title>", "</title>\n  <meta name=\"description\" content=\"Gridiron Den: ask for NFL player-seasons in plain English — box score, EPA, CPOE, QBR, pressures, blitzes, coverage, Next Gen Stats — 2000 to now.\">\n  <link rel=\"icon\" href=\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='12' fill='%230a1f14'/><text x='32' y='47' font-size='40' text-anchor='middle'>🏈</text></svg>\">", 1)
    out = head + BODY.replace("__V__", VERSION).lstrip("\n")
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(out)
    print(f"wrote {OUT} ({len(out):,} bytes, version {VERSION})")

if __name__ == "__main__":
    main()
