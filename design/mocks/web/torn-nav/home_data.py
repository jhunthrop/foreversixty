"""The real figures the review mock shows on Home and BiS, from the committed build data (owner 2026-12-08).

Run from the repo root: python3 design/mocks/web/torn-nav/home_data.py
Writes home-data.json beside this file; build.py reads it. Sources:
- data/builds/<build>/bis/<spec>.json, band 60, raid, the character's faction: the BiS gap, Where to go,
  the stat weights with their error, Hit to cap;
- the same files at the build's activation commit (BEFORE): the tier moves and new BiS items since the
  build went live (the overnight nightly runs);
- data/builds/<build>/items/<class>.json: item icons and quality.
The BiS gap needs the character's equipped gear, which the mock has no capture of: it assumes the
character wears the dungeon route (the band's own `by_kind.dungeon` picks), so "slots not yet BiS" and
the three upgrades are that route's real figures (README: example gear).
"""
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).parent
REPO = HERE.parents[3]
BUILD = "1.60.1.71309"
DATA = REPO / "data" / "builds" / BUILD
BIS = DATA / "bis"
BEFORE = "0cbbcb628"  # chore(client): activate build 1.60.1.71309, 2026-12-07
SINCE = "7 Dec"
SPEC = "warrior-fury"
FACTION = "alliance"  # the character is a Night Elf
NOT_DAMAGE = ("restoration", "holy", "discipline", "protection", "feral-bear")
WEIGHT_ROWS = ("hit", "crit", "agility", "strength")  # the rows the BiS page shows, in its order
STAT_LABELS = {"hit": "Hit rating", "crit": "Crit rating", "agility": "Agility", "strength": "Strength"}
KIND_LABELS = {"dungeon": "Dungeon", "crafted": "Crafted", "rep": "Reputation", "vendor": "Vendor", "quest": "Quest",
               "world": "World drop", "pvp": "PvP", "raid": "Raid"}
SPEC_WORDS = {"beast-mastery": "Beast Mastery", "feral-bear": "Feral (bear)"}


def spec_name(slug: str) -> str:
    cls, _, spec = slug.partition("-")
    return f"{SPEC_WORDS.get(spec, spec.replace('-', ' ').title())} {cls.title()}"


def band(doc: dict) -> dict:
    for b in doc.get("bands", []):
        if b["band"] == 60 and b["preset"] == "raid" and b["faction"] == FACTION:
            return b
    raise SystemExit(f"{doc.get('spec')}: no band 60 raid {FACTION}")


def items() -> dict[int, dict]:
    out = {}
    for f in sorted((DATA / "items").glob("*.json")):
        for it in json.loads(f.read_text())["items"]:
            out.setdefault(it["id"], {"icon": it["icon"], "quality": it["quality"], "name": it["name"]})
    return out


def item(catalogue: dict[int, dict], item_id: int, name: str | None = None) -> dict:
    it = catalogue.get(item_id)
    if it is None:
        raise SystemExit(f"item {item_id} ({name}) has no icon in items/")
    return {"id": item_id, "name": name or it["name"], "icon": it["icon"], "quality": it["quality"]}


def bis_gap(b: dict, catalogue: dict) -> dict:
    behind = [s for s in b["slots"] if s["source_kind"] != "dungeon" and (s.get("by_kind") or {}).get("dungeon")]
    ups = sorted(behind, key=lambda s: s["by_kind"]["dungeon"]["dps_delta"])[:3]
    return {
        "count": b["filtered_set_dps"]["dungeon"]["changed_slots"],
        "route_dps": b["filtered_set_dps"]["dungeon"]["dps"],
        "set_dps": round(b["set_dps"], 1),
        "upgrades": [{**item(catalogue, s["item_id"], s["item_name"]), "slot": s["slot"],
                      "gain": round(-s["by_kind"]["dungeon"]["dps_delta"], 1)} for s in ups],
    }


def stop(slot: dict) -> str:
    kind, source = slot["source_kind"], slot["source"]
    return source.split(":")[0] if kind == "dungeon" else source


def where(b: dict, catalogue: dict) -> list[dict]:
    rows: dict[tuple[str, str], list[dict]] = {}
    for s in b["slots"]:
        rows.setdefault((stop(s), s["source_kind"]), []).append(item(catalogue, s["item_id"], s["item_name"]))
    ordered = sorted(rows.items(), key=lambda kv: (-len(kv[1]), kv[0][0]))
    return [{"source": src, "kind": KIND_LABELS.get(kind, kind.title()), "items": its} for (src, kind), its in ordered]


def weights(b: dict) -> dict:
    by = {w["stat"]: w for w in b["weights"]}
    top = by[WEIGHT_ROWS[0]]["weight"]
    return {
        "rows": [{"stat": s, "label": STAT_LABELS[s], "value": round(by[s]["weight"] / top, 2),
                  "error": round(by[s]["error"] / top, 2)} for s in WEIGHT_ROWS],
        "unit_dps": round(by[WEIGHT_ROWS[0]]["dps_per_point"], 3),
        "hit_to_cap": b["hit_to_cap"],
    }


def old_doc(name: str) -> dict | None:
    r = subprocess.run(["git", "show", f"{BEFORE}:data/builds/{BUILD}/bis/{name}"], cwd=REPO, capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 else None


def week(catalogue: dict) -> dict:
    now, then, new_bis = {}, {}, []
    for f in sorted(BIS.glob("*.json")):
        slug = f.stem
        b, old = band(json.loads(f.read_text())), old_doc(f.name)
        if old is None:
            continue
        ob = band(old)
        if not slug.endswith(NOT_DAMAGE):
            now[slug], then[slug] = b["set_dps"], ob["set_dps"]
        was = {s["slot"]: s.get("item_id") for s in ob["slots"]}
        for s in b["slots"]:
            if "item_id" in s and was.get(s["slot"]) != s["item_id"]:
                new_bis.append({**item(catalogue, s["item_id"], s["item_name"]), "spec": spec_name(slug),
                                "cls": slug.split("-")[0], "slot": s["slot"], "source": s["source"]})

    def ranks(scores: dict) -> dict:
        return {k: i + 1 for i, k in enumerate(sorted(scores, key=lambda k: -scores[k]))}

    rn, ro = ranks(now), ranks(then)
    moves = sorted(({"spec": spec_name(k), "cls": k.split("-")[0], "from": ro[k], "to": rn[k],
                     "dps": round(now[k], 1), "was": round(then[k], 1)} for k in rn if rn[k] != ro[k]),
                   key=lambda m: -abs(m["from"] - m["to"]))
    mine = [n for n in new_bis if n["spec"] == spec_name(SPEC)]
    return {"since": SINCE, "moves": moves[:5], "new_bis": (mine + [n for n in new_bis if n not in mine])[:5],
            "new_bis_total": len(new_bis)}


def picker() -> list[dict]:
    classes: dict[str, list[dict]] = {}
    for f in sorted(BIS.glob("*.json")):
        cls, _, spec = f.stem.partition("-")
        classes.setdefault(cls, []).append({"slug": f.stem, "name": SPEC_WORDS.get(spec, spec.replace("-", " ").title())})
    return [{"cls": c, "name": c.title(), "specs": s} for c, s in classes.items()]


def main() -> None:
    catalogue = items()
    b = band(json.loads((BIS / f"{SPEC}.json").read_text()))
    out = {"build": BUILD, "spec": SPEC, "faction": FACTION, "gap": bis_gap(b, catalogue), "where": where(b, catalogue),
           "weights": weights(b), "week": week(catalogue), "picker": picker()}
    (HERE / "home-data.json").write_text(json.dumps(out, indent=1) + "\n")
    print(f"home-data.json: {len(out['where'])} stops, {len(out['week']['moves'])} moves, {out['week']['new_bis_total']} new BiS")


if __name__ == "__main__":
    main()
