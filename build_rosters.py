"""Build static/game/teams.json and players.json from THIS season.

Who is on the team: nflverse weekly rosters (cut, retired and practice-squad
players are out; injured starters stay, by the owner's rule). Who starts:
season snap share, the current depth chart, then rating. Numbers: Madden's own
when data/madden_ratings.json is this year's game, otherwise last year's Madden
moved toward what the player has done this season. Rookies start from their
draft slot. Quarterbacks: qb_starters.py has the last word.

    python fetch_madden_ratings.py   # optional, needs drop-api.ea.com
    python build_rosters.py [folder of already downloaded csv files]

Standard library only. It refuses to write anything that looks wrong, so the
twice-daily job can run it unattended.
"""
import collections
import csv
import io
import json
import sys
import urllib.request
from pathlib import Path

import qb_starters

YEAR = 2026
HERE = Path(__file__).parent
OUT = HERE / "static" / "game"
BASE = "https://github.com/nflverse/nflverse-data/releases/download/"
FILES = {
    "roster": f"weekly_rosters/roster_weekly_{YEAR}.csv",
    "depth": f"depth_charts/depth_charts_{YEAR}.csv",
    "snaps": f"snap_counts/snap_counts_{YEAR}.csv",
    "stats": f"stats_player/stats_player_reg_{YEAR}.csv",
}
TEAMS = ("ARI ATL BAL BUF CAR CHI CIN CLE DAL DEN DET GB HOU IND JAX KC LA LAC LV MIA MIN NE NO NYG "
         "NYJ PHI PIT SEA SF TB TEN WAS").split()
ON_TEAM = {"ACT", "RES", "INA", "EXE"}
OWNER_SAYS = {"De'Von Achane": 85}   # the owner knows these men better than the formula does
ATTRS = ["str", "jump", "spd", "hands", "agi", "arm", "acc", "tkl", "stam", "stiff"]
MADDEN_NOW = 1785542400   # 1 Aug 2026: ratings fetched before this are last year's game
GROUP = {"QB": "QB", "RB": "RB", "HB": "RB", "FB": "RB", "WR": "WR", "TE": "TE", "K": "K",
         "LT": "OL", "LG": "OL", "C": "OL", "RG": "OL", "RT": "OL", "G": "OL", "OT": "OL", "T": "OL", "OL": "OL",
         "LDE": "DL", "RDE": "DL", "LDT": "DL", "RDT": "DL", "NT": "DL", "DE": "DL", "DT": "DL", "DL": "DL", "EDGE": "DL", "LE": "DL", "RE": "DL",
         "LEDG": "DL", "REDG": "DL", "LEDGE": "DL", "REDGE": "DL",
         "MLB": "LB", "LILB": "LB", "RILB": "LB", "ILB": "LB", "OLB": "LB", "LB": "LB", "WLB": "LB", "SLB": "LB", "WILL": "LB", "MIKE": "LB", "SAM": "LB", "LOLB": "LB", "ROLB": "LB",
         "LCB": "DB", "RCB": "DB", "CB": "DB", "NB": "DB", "SS": "DB", "FS": "DB", "S": "DB", "SAF": "DB", "DB": "DB"}


def norm(name):
    from fetch_madden_ratings import norm_name
    return norm_name(name)


def num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def load(key, folder):
    if folder:
        f = Path(folder) / FILES[key].split("/")[1]
        return csv.DictReader(io.StringIO(f.read_text(encoding="utf-8")))
    with urllib.request.urlopen(BASE + FILES[key], timeout=180) as r:
        return csv.DictReader(io.StringIO(r.read().decode("utf-8")))


def production(g, s):
    """One number for a season's work, comparable inside a position group only."""
    if g == "QB":
        return num(s["passing_yards"]) + 60 * num(s["passing_tds"]) - 55 * num(s["passing_interceptions"]) + num(s["rushing_yards"]) + 40 * num(s["rushing_tds"]) + 3 * num(s["passing_epa"])
    if g in ("RB", "WR", "TE"):
        return num(s["rushing_yards"]) + num(s["receiving_yards"]) + 40 * (num(s["rushing_tds"]) + num(s["receiving_tds"]))
    if g in ("DL", "LB"):
        return num(s["def_tackles_solo"]) + 0.5 * num(s["def_tackle_assists"]) + 5 * num(s["def_tackles_for_loss"]) + 14 * num(s["def_sacks"]) + 3 * num(s["def_qb_hits"]) + 12 * num(s["def_fumbles_forced"]) + 6 * num(s["def_pass_defended"])
    if g == "DB":
        return num(s["def_tackles_solo"]) + 0.5 * num(s["def_tackle_assists"]) + 9 * num(s["def_pass_defended"]) + 24 * num(s["def_interceptions"]) + 10 * num(s["def_sacks"]) + 10 * num(s["def_fumbles_forced"])
    return None


def build(folder=None):
    roster = {}
    last_week = 0
    for r in load("roster", folder):
        week = int(num(r["week"]))
        last_week = max(last_week, week)
        old = roster.get(r["gsis_id"])
        if r["gsis_id"] and (not old or week >= old["wk"]):
            roster[r["gsis_id"]] = dict(r, wk=week)
    # a team's bye drops a week, so allow a little lag before calling a man gone
    roster = {k: r for k, r in roster.items() if r["wk"] >= last_week - 1 and r["status"] in ON_TEAM and r["team"] in TEAMS}
    by_pfr = {r["pfr_id"]: k for k, r in roster.items() if r["pfr_id"]}

    latest, depth = {}, {}
    for d in load("depth", folder):
        t = d["team"]
        if d["dt"] > latest.get(t, ""):
            latest[t] = d["dt"]
            for k in [k for k, v in depth.items() if v["team"] == t]:
                del depth[k]
        if d["dt"] != latest[t] or d["pos_abb"] not in GROUP and d["pos_abb"] != "PK":
            continue
        k, rank = d["gsis_id"], int(num(d["pos_rank"]) or 9)
        if k and (k not in depth or rank < depth[k]["rank"]):
            depth[k] = {"team": t, "rank": rank, "pos": d["pos_abb"]}

    snaps = collections.defaultdict(list)
    for s in load("snaps", folder):
        k = by_pfr.get(s["pfr_player_id"])
        if k:
            snaps[k].append(max(num(s["offense_pct"]), num(s["defense_pct"])))
    stats = {s["player_id"]: s for s in load("stats", folder)}

    mad = json.loads((HERE / "data" / "madden_ratings.json").read_text(encoding="utf-8"))
    # EA's public feed still served last season's final ratings on 25 Dec 2026, so
    # a new download date proves nothing. This year's rookies have to be in it.
    fresh = mad["fetched"] >= MADDEN_NOW and any(p["key"] == "fernando mendoza" for p in mad["players"])
    idx = collections.defaultdict(list)
    pool = collections.defaultdict(list)
    for p in mad["players"]:
        idx[p["key"]].append(p)
        if p.get("ovr"):
            pool[GROUP.get(p["pos"], "?")].append(p)

    men = {}
    for k, r in roster.items():
        d = depth.get(k)
        g = GROUP.get((d and d["pos"] in GROUP and d["pos"]) or r["depth_chart_position"], GROUP.get(r["position"]))
        if not g:
            continue
        sn = snaps.get(k, [])
        men[k] = {"id": k, "name": r["full_name"], "team": r["team"], "g": g, "slot": d["pos"] if d else r["depth_chart_position"],
                  "rank": d["rank"] if d else 9, "snap": sum(sn) / len(sn) if len(sn) >= 3 else 0.0, "games": len(sn),
                  "pick": int(num(r["draft_number"])) or 260, "rookie": r["rookie_year"] == str(YEAR), "st": stats.get(k),
                  "age": YEAR - int(r["birth_date"][:4]) if r["birth_date"][:4].isdigit() else 0}
    # this season's work as a percentile inside the position, among men who play
    for g in ("QB", "RB", "WR", "TE", "DL", "LB", "DB"):
        have = sorted((production(g, m["st"]), m["id"]) for m in men.values() if m["g"] == g and m["st"] and m["snap"] > 0.2)
        for i, (_, k) in enumerate(have):
            men[k]["pct"] = i / max(1, len(have) - 1)

    taken = {norm(m["name"]) for m in men.values()}
    by_last = collections.defaultdict(list)
    for p in mad["players"]:
        by_last[p["key"].split()[-1]].append(p)

    def same_group(p, m):
        return GROUP.get(p["pos"], "?") == m["g"] or {GROUP.get(p["pos"]), m["g"]} == {"DL", "LB"}

    def nickname(m):
        """Pat and Patrick Surtain, Riq and Tariq Woolen: one last name, one job, first names that fit."""
        first, last = norm(m["name"]).split()[0], norm(m["name"]).split()[-1]
        out = []
        for p in by_last[last]:
            f = p["key"].split()[0]
            if p["key"] not in taken and same_group(p, m) and (f[:2] == first[:2] or f.endswith(first) or first.endswith(f)):
                out.append(p)
        return out

    def rate(m):
        c = [p for p in idx.get(norm(m["name"]), []) if same_group(p, m)] or ([] if m["rookie"] else nickname(m))
        p = max(c, key=lambda q: q.get("ovr") or 0) if c else None
        base = p["ovr"] if p and p.get("ovr") else max(62, round(79 - 2.1 * m["pick"] ** 0.42)) if m["rookie"] else 64
        ovr = base
        if not (fresh and p) and m["games"] >= 4:
            if "pct" in m:                      # 50th percentile starter = 76, the very best = 97
                want = 66 + 20 * m["pct"] + 11 * m["pct"] ** 6
                ovr = base + (want - base) * (0.45 if p and not m["rookie"] else 0.6) * min(1, m["games"] / 12)
            elif m["g"] == "OL":                # nothing is counted for linemen: a full-time job is worth something
                ovr = max(base, 66 + 8 * m["snap"])
        ovr = OWNER_SAYS.get(m["name"]) or int(round(min(99, max(base - 8, min(base + 14, ovr)))))
        if p:
            a, d = {f: p.get(f) for f in ATTRS}, ovr - base
        else:                                   # a man Madden has not met: the average of his position at that rating
            near = sorted(pool[m["g"]], key=lambda q: abs(q["ovr"] - ovr))[:14]
            a = {f: round(sum(q.get(f) or 50 for q in near) / len(near)) for f in ATTRS}
            h = sum(ord(ch) * (i + 3) for i, ch in enumerate(m["name"]))
            for i, f in enumerate(ATTRS):
                a[f] += (h >> i) % 7 - 3
            d = 0
            a["blk"] = ovr
        skill = {"QB": ("acc",), "RB": ("agi", "stiff"), "WR": ("hands", "agi"), "TE": ("hands",), "DL": ("tkl", "str"), "LB": ("tkl",), "DB": ("hands", "agi")}.get(m["g"], ())
        for f in ATTRS:
            v = a.get(f) or 50
            a[f] = int(max(6, min(99, v + (round(d * 0.7) if f in skill else 0))))
        if m["g"] == "OL":
            a["blk"] = (p or {}).get("blk") or ovr
        m["ovr"] = ovr
        return dict(a, ovr=ovr)

    for m in men.values():
        m["r"] = rate(m)
        m["score"] = m["snap"] + {1: 0.3, 2: 0.06}.get(m["rank"], 0) + (m["ovr"] - 75) / 90

    teams, everyone = {}, []
    for t in TEAMS:
        mine = sorted((m for m in men.values() if m["team"] == t), key=lambda m: -m["score"])

        def take(ok, n, used=set()):
            out = [m for m in mine if ok(m) and m["id"] not in used][:n]
            used.update(m["id"] for m in out)
            return out
        used = set()

        def card(m, pos, role=None, keys=()):
            c = {"name": m["name"], "pos": pos}
            if role:
                st = m["st"] or {}
                c.update(role=role, stats={k2: int(num(st.get(src))) for k2, src in keys} if st else {})
            c.update(m["r"])
            if m["age"]:
                c["age"] = m["age"]
            return c
        PASS = [("passing_yards", "passing_yards"), ("passing_tds", "passing_tds"), ("interceptions", "passing_interceptions")]
        RUSH = [("rushing_yards", "rushing_yards"), ("rushing_tds", "rushing_tds"), ("receptions", "receptions")]
        REC = [("receiving_yards", "receiving_yards"), ("receiving_tds", "receiving_tds"), ("receptions", "receptions")]
        boss = norm(qb_starters.APPROVED[t])
        qb = take(lambda m: m["g"] == "QB" and norm(m["name"]) == boss, 1, used)
        if not qb:
            print(f"{t}: {qb_starters.APPROVED[t]} is no longer on the team; the next man starts")
            qb = take(lambda m: m["g"] == "QB", 1, used)
        off = [card(m, "QB", "QB", PASS) for m in qb]
        off += [card(m, "RB", "RB", RUSH) for m in take(lambda m: m["g"] == "RB" and m["slot"] != "FB", 2, used)]
        off += [card(m, "WR", "WR", REC) for m in take(lambda m: m["g"] == "WR", 3, used)]
        off += [card(m, "TE", "TE", REC) for m in take(lambda m: m["g"] == "TE", 1, used)]
        line = [card(m, "OL") for m in take(lambda m: m["g"] == "OL", 5, used)]
        # a 3-4 team's fourth lineman is an outside rusher, listed as a linebacker
        three4 = any(m["slot"] in ("NT", "LILB", "RILB") and m["rank"] == 1 for m in mine)
        front = take(lambda m: m["g"] == "DL", 3 if three4 else 4, used)
        if three4:
            front += take(lambda m: m["slot"] in ("WLB", "SLB"), 1, used)
        front += take(lambda m: m["g"] in ("DL", "LB"), 4 - len(front), used)
        backs = take(lambda m: m["slot"] in ("LCB", "RCB", "CB"), 2, used) + take(lambda m: m["slot"] in ("SS", "FS", "S", "SAF"), 1, used)
        lbs = take(lambda m: m["g"] == "LB", 3, used)
        backs += take(lambda m: m["g"] == "DB", 4 - len(backs), used)
        dfn = [card(m, "DL") for m in front] + [card(m, "LB") for m in lbs] + [card(m, "DB") for m in backs]
        ks = [m for m in mine if m["g"] == "K"] or [{"name": "Ptero Legsly"}]
        kp = next(iter(idx.get(norm(ks[0]["name"]), [])), {})
        men11 = [c["ovr"] for c in off + line + dfn]
        teams[t] = {"offense": off, "oline": line, "defense": dfn, "ovr": round(sum(men11) / max(1, len(men11))),
                    "kicker": {"name": ks[0]["name"], "leg": kp.get("kickPower") or 86, "kacc": kp.get("kickAcc") or 80}}
        everyone += [dict(c, team=t) for c in off + line + dfn]
    data = {"season": YEAR, "statsSeason": YEAR, "week": last_week, "teams": teams, "players": everyone}
    return qb_starters.apply(data), men


def problems(data):
    out = []
    want = {"offense": 7, "oline": 5, "defense": 11}
    for t in TEAMS:
        for side, n in want.items():
            got = len(data["teams"].get(t, {}).get(side, []))
            if got != n:
                out.append(f"{t} {side}: {got} of {n}")
    names = [(p["name"], p["team"], p["pos"]) for p in data["players"]]
    seen = collections.Counter(n for n, _, _ in names)
    # two real men can share a name; the same man on two teams cannot be told apart, so only many repeats are a fault
    if sum(1 for v in seen.values() if v > 1) > 6:
        out.append("many repeated names")
    if any(not 40 <= p["ovr"] <= 99 for p in data["players"]):
        out.append("a rating outside 40-99")
    return out


def main():
    data, _ = build(sys.argv[1] if len(sys.argv) > 1 else None)
    bad = problems(data)
    if bad:
        sys.exit("Rosters NOT written: " + "; ".join(bad[:8]))
    players = data.pop("players")
    (OUT / "teams.json").write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")
    (OUT / "players.json").write_text(json.dumps({"players": players}, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {len(data['teams'])} teams, {len(players)} players, through week {data['week']}.")


if __name__ == "__main__":
    main()
