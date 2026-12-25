"""The 32 starting quarterbacks, by hand. As of 23 Dec 2026 (Week 16).

The stat cache picks last season's leader, so it is wrong the moment a team
changes its mind. Owner's rule: a starter who is only INJURED keeps his job; a
man who was cut, traded or benched does not. Edit STARTERS, then run

    python qb_starters.py

to patch static/game/*.json. export_static_game_data.py applies it too. His
nickname and look live in QB_ID / QB_LOOK in static/game/game.js.
"""
import json
from pathlib import Path

F = ("str", "jump", "spd", "hands", "agi", "arm", "acc", "tkl", "stam", "stiff", "ovr")
STARTERS = {  # Madden ratings, except the rookie (no rating yet: our estimate)
    "ARI": ("Gardner Minshew", (62, 81, 80, 26, 78, 86, 82, 31, 80, 33, 70)),    # hurt; Beck fills in
    "ATL": ("Michael Penix", (57, 86, 84, 30, 78, 92, 84, 18, 89, 39, 75)),  # hurt; Daniel Jones fills in
    "IND": ("Anthony Richardson", (73, 93, 91, 39, 88, 96, 77, 33, 73, 79, 69)),
    "LV": ("Fernando Mendoza", (66, 76, 82, 36, 79, 91, 84, 24, 90, 46, 73)),    # rookie
    "MIA": ("Malik Willis", (72, 83, 90, 58, 92, 93, 75, 35, 84, 73, 65)),
    "MIN": ("Kirk Cousins", (52, 71, 69, 22, 69, 85, 87, 38, 89, 31, 78)),       # acc/ovr up: 25 TD season
    "NO": ("Tyler Shough", (56, 73, 84, 36, 77, 92, 79, 16, 82, 38, 68)),
    "PIT": ("Mason Rudolph", (66, 71, 74, 40, 67, 86, 80, 31, 67, 44, 66)),      # hurt; Howard fills in
    "SF": ("Brock Purdy", (63, 70, 78, 24, 81, 86, 94, 25, 89, 30, 90)),         # acc/ovr up: 71% passer
}


# The 32 the owner signed off. build_rosters.py keeps each of them while he is
# still on the team, hurt or not; only a man who is gone loses the job.
APPROVED = {
    "ARI": "Gardner Minshew", "ATL": "Michael Penix", "BAL": "Lamar Jackson", "BUF": "Josh Allen",
    "CAR": "Bryce Young", "CHI": "Caleb Williams", "CIN": "Joe Burrow", "CLE": "Shedeur Sanders",
    "DAL": "Dak Prescott", "DEN": "Bo Nix", "DET": "Jared Goff", "GB": "Jordan Love",
    "HOU": "C.J. Stroud", "IND": "Anthony Richardson", "JAX": "Trevor Lawrence", "KC": "Patrick Mahomes",
    "LA": "Matthew Stafford", "LAC": "Justin Herbert", "LV": "Fernando Mendoza", "MIA": "Malik Willis",
    "MIN": "Kirk Cousins", "NE": "Drake Maye", "NO": "Tyler Shough", "NYG": "Jaxson Dart",
    "NYJ": "Geno Smith", "PHI": "Jalen Hurts", "PIT": "Mason Rudolph", "SEA": "Sam Darnold",
    "SF": "Brock Purdy", "TB": "Baker Mayfield", "TEN": "Cam Ward", "WAS": "Jayden Daniels",
}


def _qb(name, vals):
    return dict({"name": name, "pos": "QB", "role": "QB", "stats": {}}, **dict(zip(F, vals)))


def apply(data):
    """Swap the starters into {"teams": ..., "players": ...}, in place."""
    for ab, (name, vals) in STARTERS.items():
        team = data.get("teams", {}).get(ab)
        if team:
            for i, p in enumerate(team["offense"]):
                if p.get("role") == "QB":
                    keep = p["stats"] if p["name"] == name else {}
                    team["offense"][i] = dict(_qb(name, vals), stats=keep, **({"age": p["age"]} if p["name"] == name and p.get("age") else {}))
                    break
            ovrs = [p["ovr"] for g in ("offense", "oline", "defense") for p in team.get(g, []) if p.get("ovr")]
            team["ovr"] = round(sum(ovrs) / len(ovrs))
    pl = data.get("players")
    if pl:
        out = {n: p.get("stats", {}) for p in pl for n in [p["name"]] if p.get("pos") == "QB"}
        gone = {n for n, _ in STARTERS.values()}
        pl[:] = [p for p in pl if not (p.get("pos") == "QB" and (p["team"] in STARTERS or p["name"] in gone))]
        pl.extend(dict(_qb(n, v), team=ab, stats=out.get(n, {})) for ab, (n, v) in STARTERS.items())
    return data


if __name__ == "__main__":
    here = Path(__file__).parent / "static" / "game"
    for f in ("teams.json", "players.json"):
        d = apply(json.loads((here / f).read_text(encoding="utf-8")))
        (here / f).write_text(json.dumps(d, separators=(",", ":")), encoding="utf-8")
    print("Patched", len(STARTERS), "starting quarterbacks.")
