import argparse
import logging
import sys
from pathlib import Path

import httpx

_FULL_HELP = (
    "read the whole hotfix push by the full crawl instead of only what is new over "
    "raw/wago-push/entries.json (also HOTFIX_PUSH_FULL=1)"
)


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="pipeline", description="Forever Sixty data pipeline")
    sub = p.add_subparsers(dest="command", required=True)

    f = sub.add_parser(
        "fetch",
        help="read the build's client tables off Blizzard's CDN (pipeline.cdn_tables) into "
        "raw/<Table>.csv, save the hotfix push Raidbots' DBCache.bin carries for the build into "
        "raw/raidbots/push.json (pipeline.raidbots_hotfixes) and layer the saved push",
    )
    f.add_argument("--product", default="wowf", help="TACT product, e.g. wowf")
    f.add_argument("--build", help="build string like 1.60.1.70938; default: the newest")
    f.add_argument(
        "--offline-push",
        action="store_true",
        help="layer the push already saved under raw/ without reading Raidbots' cache "
        "(the nightly ranking and the engine follow: data.yml owns the push read)",
    )
    f.add_argument(
        "--wago-tables",
        action="store_true",
        help="download the tables from wago.tools' CSV export instead of the CDN; wago.tools "
        "has refused this pipeline since 2026-11-17, so only with their agreement",
    )

    lhp = sub.add_parser(
        "layer-hotfix-push",
        help="layer the build's hotfix push from wago.tools into raw/<Table>.csv (the file as "
        "fetched is kept in raw/shipped/); `fetch` already does this",
    )
    lhp.add_argument("--build", required=True)
    lhp.add_argument(
        "--offline",
        action="store_true",
        help="re-layer from the push cached in raw/wago-push/ instead of fetching it; "
        "fails when there is no cache",
    )
    lhp.add_argument("--full", action="store_true", help=_FULL_HELP)

    fip = sub.add_parser(
        "fetch-item-push",
        help="read the build's ItemSparse push from wago.tools' hotfix page, every locale, "
        "into raw/wago-push/items.json; the hotfix merge layers it last; `fetch` already does this",
    )
    fip.add_argument("--build", required=True)
    fip.add_argument("--full", action="store_true", help=_FULL_HELP)

    pc = sub.add_parser(
        "push-check",
        help="whether Raidbots' DBCache.bin holds a hotfix push for the build other than "
        "the one committed in raw/raidbots/push.json; prints moved=true|false and writes "
        "it to GITHUB_OUTPUT when set",
    )
    pc.add_argument("--build", required=True)

    cp = sub.add_parser(
        "cdn-prune",
        help="drop every cached build's encoding and root from the CDN cache "
        "(FOREVER_CDN_CACHE) but the named builds'; the workflows run it before saving it",
    )
    cp.add_argument("--build", action="append", required=True)

    fw = sub.add_parser(
        "fetch-wowhead",
        help="download wowhead's Forever gear planner, the items the client's ItemSparse lacks",
    )
    fw.add_argument("--build", required=True, help="the build whose raw/ receives the payload")

    fwh = sub.add_parser(
        "fetch-wago-hotfixes",
        help="download wago.tools' record of the item hotfix pushes on the build's patch "
        "line into raw/wago-hotfixes/; the hotfix merge layers it over raw/hotfixes/",
    )
    fwh.add_argument("--build", required=True, help="the build whose raw/ receives the rows")
    fwh.add_argument("--product", required=True, help="wago.tools product key, e.g. wowf")

    fwt = sub.add_parser(
        "fetch-wowhead-talents",
        help="download wowhead's live Forever talent payload, which carries the hotfixed "
        "talent changes the client's DB2 tables lack; normalize overlays it onto the trees",
    )
    fwt.add_argument("--build", required=True, help="the build whose raw/ receives the payload")

    fcq = sub.add_parser(
        "fetch-classic-quest-levels",
        help="ONE-TIME (or occasional, when SOURCE_COMMIT is repinned): download "
        "cmangos/classic-db's quest_template table and merge it into the committed "
        "raw/quests/quest-levels.json `loot` reads, tagged source: classic-db",
    )
    fcq.add_argument("--build", required=True, help="the build whose raw/ receives the file")

    fcs = sub.add_parser(
        "fetch-classic-sources",
        help="ONE-TIME (or occasional, same pinned commit as fetch-classic-quest-levels): "
        "download cmangos/classic-db's loot/vendor/quest tables and write the committed "
        "raw/classicdb/sources.json `loot`/`loot-merge` read, tagged source: classic-db",
    )
    fcs.add_argument("--build", required=True, help="the build whose raw/ receives the file")

    qlv = sub.add_parser(
        "quest-levels",
        help="THE NIGHTLY STEP (.github/workflows/bis.yml, before `make bis`): fetch "
        "wowhead pages ONLY for quest ids classic-db does not cover, politely and capped "
        "at --max-pages, and merge them into quest-levels.json tagged source: wowhead",
    )
    qlv.add_argument("--build", required=True, help="the build to fill in quest levels for")
    qlv.add_argument(
        "--engine",
        required=True,
        help="path to the wowsims-forever checkout, for the quest ids loot.json will need",
    )
    qlv.add_argument(
        "--max-pages",
        type=int,
        default=200,
        help="cap on live wowhead requests this run sends (default 200); remaining ids "
        "stay missing (item_level_proxy fallback) for a later run to pick up",
    )

    vwq = sub.add_parser(
        "verify-wowhead-quests",
        help="SPOT-CHECK ONLY, never run in CI: fetch a sample of wowhead's Forever quest "
        "pages (politely, with backoff -- wowhead throttles this address) and report how "
        "often their min_level/level agree with the committed quest-levels.json",
    )
    vwq.add_argument("--build", required=True, help="the build to verify against")
    vwq.add_argument(
        "--engine",
        required=True,
        help="path to the wowsims-forever checkout, for the quest ids to sample from",
    )
    vwq.add_argument(
        "--sample",
        type=int,
        default=20,
        help="how many quest ids to fetch and compare (default 20)",
    )

    pls = sub.add_parser(
        "planner-sources",
        help="fold the drop rows wowhead's gear-planner payload states (raw/wowhead-gear-"
        "planner.js, from fetch-wowhead) into raw/items/item-sources.json for every item it "
        "does not cover yet, before `loot` reads it; offline (pipeline.planner_sources)",
    )
    pls.add_argument("--build", required=True)

    ivs = sub.add_parser(
        "item-sources",
        help="THE NIGHTLY STEP (.github/workflows/bis.yml, before `fetch`/`loot`): fetch "
        "wowhead item pages ONLY for real (non-placeholder) item ids the COMMITTED "
        "loot.json names no source for at all, politely and capped at --max-pages, and "
        "merge them into the committed raw/items/item-sources.json `loot` reads. Needs "
        "no raw/ CSVs and no engine checkout -- items/<class>.json and loot.json are "
        "both already committed for the active build.",
    )
    ivs.add_argument("--build", required=True, help="the build to fill in item sources for")
    ivs.add_argument(
        "--max-pages",
        type=int,
        default=200,
        help="cap on live wowhead requests this run sends (default 200); remaining ids "
        "stay unsourced for a later run to pick up",
    )
    ivs.add_argument(
        "--only-new",
        action="store_true",
        help="fetch ONLY Forever-new item ids (id >= pipeline.loot.wowhead."
        "FOREVER_NEW_ID_THRESHOLD) -- for measuring or resuming just this lane's actual "
        "target without spending the page budget on Classic ids first",
    )

    hf = sub.add_parser(
        "hotfixes",
        help="decode a copied DBCache.bin ('XFTH' hotfix cache) into raw/hotfixes/"
        "{ItemSparse,Item}.csv for `normalize` to merge over the shipped tables -- "
        "never fetches the cache itself; the controller copies it from the client",
    )
    hf.add_argument("--build", required=True)
    hf.add_argument("--cache", required=True, help="path to the copied DBCache.bin")

    bf = sub.add_parser(
        "build-floors",
        help="refuse a build whose committed items fall below another build's floors "
        "(item count, wowhead-sourced count; pipeline.build_floors); "
        "tools/activate-build.sh runs it against the active build before a move",
    )
    bf.add_argument("--build", required=True, help="the build to check")
    bf.add_argument("--against", required=True, help="the build it must not fall below")

    n = sub.add_parser("normalize", help="normalize raw CSVs into JSON")
    n.add_argument("--build", required=True)
    n.add_argument(
        "--allow-shrink",
        action="store_true",
        help="skip the ItemSparse-completeness and items/<class>.json-shrink gates "
        "(csvio.check_item_sparse_completeness / normalize._check_class_items_not_shrunk) "
        "for a deliberate re-baseline; logs loudly when used",
    )
    n.add_argument(
        "--engine",
        help="path to a wowsims-forever checkout; an item the client states no icon "
        "for falls back to the fork's own assets/database/db.json before the wowhead "
        "gear-planner payload's. Optional: without it, only the wowhead payload is tried",
    )

    inm = sub.add_parser(
        "itemnames", help="write itemnames.json from a build's committed items (no raw/ needed)"
    )
    inm.add_argument("--build", required=True)

    i = sub.add_parser("icons", help="download and convert the icons a build refers to")
    i.add_argument("--build", required=True)
    i.add_argument(
        "--engine",
        help="path to a wowsims-forever checkout; before downloading art, rewrites any "
        "items/<class>.json row still on the placeholder icon using the fork's own "
        "assets/database/db.json and the build's wowhead gear-planner payload (in that "
        "order). Optional: without it, only the wowhead payload is tried",
    )

    a = sub.add_parser("tree-art", help="download and process each talent tree's background")
    a.add_argument("--build", required=True)

    gt = sub.add_parser("gametables", help="fetch the client's GameTables for a build")
    gt.add_argument("--build", required=True)

    ft = sub.add_parser(
        "forever-talents",
        help="build Forever talent files from a Wowhead snapshot (pre-beta only)",
    )
    ft.add_argument(
        "--snapshot",
        default="data/raw-forever/wowhead-talents-2026-09-14.json",
        help="the saved Wowhead payload; see data/raw-forever/README.md",
    )
    ft.add_argument(
        "--from-build", required=True, help="the build whose class and tree tables to reuse"
    )
    ft.add_argument("--build", required=True, help="the build directory to write")

    d = sub.add_parser("diff", help="diff two normalized builds")
    d.add_argument("--from", dest="from_build", required=True)
    d.add_argument("--to", dest="to_build", required=True)

    wd = sub.add_parser(
        "wowhead-diff", help="diff a build's talent trees against the Wowhead snapshot"
    )
    wd.add_argument(
        "--snapshot",
        default="data/raw-forever/wowhead-talents-2026-09-14.json",
        help="the saved Wowhead payload; see data/raw-forever/README.md",
    )
    wd.add_argument("--build", required=True)

    g = sub.add_parser("simproto", help="re-vendor the engine protos and regenerate bindings")
    g.add_argument(
        "--engine",
        required=True,
        help="path to the wowsims-forever checkout, e.g. $FOREVER_ENGINE_PATH",
    )

    sc = sub.add_parser("simconst", help="write per-class spell constants for a build")
    sc.add_argument("--build", required=True)

    tr = sub.add_parser(
        "trainables",
        help="write per-class trainable abilities (builds/<build>/trainables/) from the "
        "client's SkillLineAbility; needs raw/ from `fetch`",
    )
    tr.add_argument("--build", required=True)

    es = sub.add_parser(
        "equip-skills",
        help="write builds/<build>/equip-skills.json (who equips which weapon and armour, "
        "from what level) from SkillLine, SkillLineAbility and SkillRaceClassInfo; needs raw/ "
        "from `fetch`",
    )
    es.add_argument("--build", required=True)
    es.add_argument("--raw", type=Path, default=None, help="the three tables' directory")

    rb = sub.add_parser(
        "raid-bosses",
        help="write builds/<build>/raid-bosses.json (the first raid tier's bosses and loot, "
        "tied to the client's Map, DungeonEncounter and Journal rows by name); needs raw/ "
        "from `fetch`, items.json and loot.json",
    )
    rb.add_argument("--build", required=True)
    rb.add_argument("--raw", type=Path, default=None, help="the client tables' directory")
    rb.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if the committed file has drifted",
    )
    rb.add_argument(
        "--fetch",
        action="store_true",
        help="download the client tables raw/ lacks first (activate-build.sh without data.yml)",
    )

    st = sub.add_parser(
        "spelltips",
        help="write the game's own spell tooltips (builds/<build>/spelltips/) for the site's "
        "hover cards; needs raw/ from `fetch`, then `trainables` and `loot`",
    )
    st.add_argument("--build", required=True)

    stc = sub.add_parser(
        "spelltext-check",
        help="fail when a shipped description (talents, spelltips, items, sets) still holds "
        "an unrendered token or an empty substitution (pipeline.spelltext_lint); run after "
        "normalize and spelltips",
    )
    stc.add_argument("--build", required=True)

    lv = sub.add_parser(
        "levels",
        help="write levels.json (per-level base stats) and spellranks.json (rank "
        "chains) for a build; run after simconst",
    )
    lv.add_argument("--build", required=True)

    sd = sub.add_parser("simdb", help="build the engine's SimDatabase for a build")
    sd.add_argument("--build", required=True)

    lt = sub.add_parser("loot", help="build the Droptimizer and Top Gear data for a build")
    lt.add_argument("--build", required=True)
    lt.add_argument(
        "--engine",
        required=True,
        help="path to the wowsims-forever checkout, e.g. $FOREVER_ENGINE_PATH",
    )
    lt.add_argument(
        "--allow-shrink",
        action="store_true",
        help="skip the ItemSparse-completeness gate (csvio.check_item_sparse_completeness) "
        "for a deliberate re-baseline; logs loudly when used",
    )

    lm = sub.add_parser(
        "loot-merge",
        help="THE NIGHTLY FALLBACK when raw/ CSVs are not available (night-fetch-guard): "
        "re-derive loot.json ALONE from committed inputs -- engine fork, zones.json, "
        "items.json, quest-levels.json, item-sources.json, classicdb/sources.json -- "
        "no raw/ItemSparse.csv or raw/Map.csv needed. Run the full `loot` command instead "
        "whenever raw/ is healthy; this never writes enchants/suffixes/simbuffs/items "
        "columns, only loot.json.",
    )
    lm.add_argument("--build", required=True)
    lm.add_argument(
        "--engine",
        required=True,
        help="path to the wowsims-forever checkout, e.g. $FOREVER_ENGINE_PATH",
    )
    lm.add_argument(
        "--buffs-only",
        action="store_true",
        help="write simbuffs.json ALONE (name the buff ids IDS.md gained), leaving the "
        "nightly-owned loot.json untouched; for a lane that changed the engine's buff ids",
    )

    sp = sub.add_parser(
        "specs", help="generate the Go, TypeScript and JSON spec lists and their icon map"
    )
    sp.add_argument("--go", default="../sim/specs/specs.go")
    sp.add_argument("--ts", default="../web/src/lib/sim/specs.ts")
    sp.add_argument("--json", default="../web/src/data/specs.json")
    sp.add_argument(
        "--build",
        help="the build whose client data the icons come from (default: web's active build)",
    )
    sp.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if a generated file has drifted",
    )

    ge = sub.add_parser(
        "guild-events",
        help="write the guild calendar's dungeon runs and guild events "
        "(curated/raids/events.json and its Go twin) from the client's Group Finder tables",
    )
    ge.add_argument("--build", required=True, help="the client build the tables are read for")
    ge.add_argument("--raw", required=True, help="a directory of its own for the fetched CSVs")
    ge.add_argument("--fetch", action="store_true", help="download the tables into --raw first")
    ge.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if either output has drifted",
    )

    il = sub.add_parser(
        "instance-levels",
        help="write each loot.json dungeon's and raid's level range "
        "(curated/instance-levels.json) from the client's Group Finder tables",
    )
    il.add_argument("--build", required=True, help="the client build the tables are read for")
    il.add_argument("--raw", required=True, help="a directory of its own for the fetched CSVs")
    il.add_argument("--fetch", action="store_true", help="download the tables into --raw first")
    il.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if the committed file has drifted",
    )

    ph = sub.add_parser("phases", help="emit the phase calendar for the web")
    ph.add_argument("--web", default="../web/src/data/phases.json")
    ph.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if the emitted file has drifted",
    )

    w = sub.add_parser("weights", help="emit a build's copy of the curated stat weights")
    w.add_argument("--build", required=True)
    w.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if the emitted file has drifted",
    )

    ad = sub.add_parser("addon-data", help="emit addon-data.json and the addon's Data.lua")
    ad.add_argument("--build", required=True)
    ad.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if either emitted file has drifted",
    )

    cb = sub.add_parser(
        "carry-bis",
        help="carry builds/<from>/bis/ onto a new client build until the ranking reruns "
        "(tools/activate-build.sh): restamps each file and drops every pick or alternative "
        "the new build's items.json lacks, and re-keys each band's talents onto the new trees "
        "by name, one report line per dropped candidate or talent",
    )
    cb.add_argument("--from", dest="from_build", required=True)
    cb.add_argument("--to", dest="to_build", required=True)

    cr = sub.add_parser(
        "coach-rules",
        help="restamp the log coach's 28 spec rule files (curated/coach) for a build",
    )
    cr.add_argument("--build", required=True)
    cr.add_argument(
        "--check",
        action="store_true",
        help="write nothing; exit non-zero if any rule file has drifted",
    )

    cc = sub.add_parser(
        "client-check",
        help="ask Blizzard's version service for the newest World of Warcraft: Forever build "
        "(curated/client.json says which products and versions are Forever) and compare it "
        "with web/src/data/active-build.json; prints JSON, and writes step outputs when "
        "GITHUB_OUTPUT is set",
    )
    cc.add_argument("--active", help="override the active build (default: active-build.json)")
    cc.add_argument(
        "--builds-json",
        help="read a saved {product: [{version, created_at}]} answer from this file instead",
    )
    cc.add_argument(
        "--no-blizzard",
        action="store_true",
        help="do not ask Blizzard's version service (us.version.battle.net) as well",
    )

    rc = sub.add_parser(
        "recorder",
        help="fit the addon recorder's measurements (/fs record on in game): energy tick, "
        "white-hit rates, the Eviscerate attack-power term, Windfury procs, mana regeneration "
        "and the Shadowfiend cadence, from the SavedVariables ForeverSixty.lua",
    )
    rc.add_argument("saved_variables", help="path to WTF/.../SavedVariables/ForeverSixty.lua")

    au = sub.add_parser(
        "audit",
        help="THE ACCURACY-AUDIT INSTRUMENT (tenet 8, docs/tenets.md): compare every "
        "published fact -- items, quests, drops, vendors, crafted recipes, leveling BiS, "
        "the addon and the curated specs -- against its primary source (client tables, "
        "classic-db, the engine). Read-only over data/builds; always exits 0, the caller "
        "reads audit.json/audit.md to decide.",
    )
    au.add_argument("--build", required=True)
    au.add_argument(
        "--engine", help="path to a wowsims-forever checkout, reserved for a future check"
    )
    au.add_argument(
        "--classicdb-dump",
        help="path to the pinned cmangos/classic-db mysqldump (.sql or .sql.gz) for the "
        "checks that need raw tables `raw/classicdb/sources.json` does not carry (boss spawn "
        "maps, vendor item_template rep columns, crafted-item recipe spells); omit to skip "
        "just those sub-checks",
    )
    au.add_argument(
        "--out",
        default=None,
        help="directory to write audit.json/audit.md into (default: a scratch dir under "
        "the system temp directory, never data/builds)",
    )
    return p


def _log_layer(summary: dict) -> None:
    """The layer's counts go to the log, never stdout: data.yml reads the
    fetched build from the last line `fetch` prints."""
    moved = {
        t: c for t, c in summary["tables"].items() if c["changed"] or c["added"] or c["removed"]
    }
    logging.getLogger("pipeline.hotfix_push").info(
        "hotfix push layered into %d tables: %s", len(moved), sorted(moved)
    )


def _fetch(args: argparse.Namespace) -> None:
    """`fetch`: the tables, then the build's hotfix push, from what is saved for it."""
    from pipeline import cdn_tables, hotfix_push, raidbots_hotfixes

    if args.wago_tables:
        from pipeline import wago

        build_dir = wago.fetch_build(args.product, args.build)
    else:
        build_dir = cdn_tables.fetch_build(args.product, args.build)
    build = build_dir.name
    if not args.offline_push:
        raidbots_hotfixes.save_push(build)
    layered = raidbots_hotfixes.layer(build)
    if layered is None and (build_dir / "raw" / hotfix_push.PUSH_DIR / "entries.json").exists():
        # A build layered from wago.tools' push before 2026-11-18 (1.60.1.70938).
        layered = hotfix_push.layer_hotfix_push(build, offline=True)
    if layered is None:
        logging.getLogger("pipeline.raidbots_hotfixes").warning(
            "no hotfix push saved for %s; its tables are the shipped client's", build
        )
        return
    _log_layer(layered)


def _log_item_push(counts: dict[str, int]) -> None:
    """Logged, like the layer: stdout's last line is the build data.yml reads."""
    for table, count in counts.items():
        logging.getLogger("pipeline.item_push").info("item push %s: %d records", table, count)


def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    args = build_parser().parse_args(argv)
    if args.command == "fetch":
        _fetch(args)
    elif args.command == "fetch-item-push":
        from pipeline import item_push
        from pipeline.hotfix_push_store import full_requested

        _log_item_push(item_push.fetch_item_push(args.build, full=full_requested(args.full)))
    elif args.command == "cdn-prune":
        from pipeline.blizzard_cdn import CdnClient, prune, resolve_build

        client = CdnClient()
        try:
            keep = [resolve_build(client, version).build_config for version in args.build]
        finally:
            client.close()
        for dropped in prune(client.cache, keep):
            logging.getLogger("pipeline.blizzard_cdn").info("cdn-prune: dropped %s", dropped)
    elif args.command == "push-check":
        import os

        from pipeline import raidbots_hotfixes

        line = f"moved={'true' if raidbots_hotfixes.push_moved(args.build) else 'false'}"
        print(line)
        if github_output := os.environ.get("GITHUB_OUTPUT"):
            with open(github_output, "a", encoding="utf-8") as f:
                f.write(line + "\n")
    elif args.command == "layer-hotfix-push":
        from pipeline import hotfix_push
        from pipeline.hotfix_push_store import full_requested

        full = full_requested(args.full)
        _log_layer(hotfix_push.layer_hotfix_push(args.build, offline=args.offline, full=full))
    elif args.command == "fetch-wowhead":
        from pipeline.wowhead_items import fetch_wowhead

        print(fetch_wowhead(args.build))
    elif args.command == "fetch-wago-hotfixes":
        from pipeline.wago_hotfixes import fetch_wago_hotfixes

        for table, count in fetch_wago_hotfixes(args.build, args.product).items():
            print(f"fetch-wago-hotfixes {table}: {count} rows")
    elif args.command == "fetch-wowhead-talents":
        from pipeline.wowhead_talents import fetch_wowhead_talents

        fetch_wowhead_talents(args.build)
    elif args.command == "fetch-classic-quest-levels":
        from pipeline.quest_levels import merge_classic_db

        stats = merge_classic_db(args.build)
        print(
            f"fetch-classic-quest-levels: merged {stats.added} classic-db entries "
            f"({stats.total} total)"
        )
    elif args.command == "fetch-classic-sources":
        from pipeline.classic_sources import fetch_and_write_classic_sources

        path = fetch_and_write_classic_sources(args.build)
        print(path)
    elif args.command == "quest-levels":
        import json
        from pathlib import Path

        from pipeline.forkdb import load_fork_database
        from pipeline.loot.sources import quest_ids_for_build
        from pipeline.quest_levels import fetch_missing_from_wowhead

        build_dir = Path("builds") / args.build
        item_rows = json.loads((build_dir / "items.json").read_text(encoding="utf-8"))
        build_items = {int(row["id"]) for row in item_rows}
        fork = load_fork_database(Path(args.engine))
        ids = quest_ids_for_build(fork, build_items)
        stats = fetch_missing_from_wowhead(args.build, ids, max_pages=args.max_pages)
        print(
            f"quest-levels: {stats.fetched}/{stats.needed} ids classic-db lacked were filled "
            f"from wowhead ({stats.still_missing} still missing; item_level_proxy fallback "
            "applies until a later run picks them up)"
        )
    elif args.command == "verify-wowhead-quests":
        import json
        from pathlib import Path

        from pipeline.forkdb import load_fork_database
        from pipeline.loot.sources import quest_ids_for_build
        from pipeline.quest_levels import load_quest_levels
        from pipeline.wowhead_quests import compare_with_classic_db, fetch_quest_levels

        build_dir = Path("builds") / args.build
        item_rows = json.loads((build_dir / "items.json").read_text(encoding="utf-8"))
        build_items = {int(row["id"]) for row in item_rows}
        fork = load_fork_database(Path(args.engine))
        all_ids = sorted(quest_ids_for_build(fork, build_items))
        sample = all_ids[:: max(1, len(all_ids) // args.sample)][: args.sample]
        result = fetch_quest_levels(args.build, sample, root=build_dir.parent)
        quest_levels = load_quest_levels(build_dir)
        stats = compare_with_classic_db(result.levels, quest_levels)
        print(
            f"verify-wowhead-quests: fetched {len(result.levels)}/{len(sample)} sample ids "
            f"({len(result.missing)} missing); compared {stats.compared} against "
            f"quest-levels.json: min_level {stats.min_level_agrees}/{stats.compared}, "
            f"level {stats.level_agrees}/{stats.compared}, both {stats.both_agree}/{stats.compared}"
        )
        for quest_id, w_min, w_level, c_min, c_level in stats.mismatches:
            print(
                f"  mismatch quest {quest_id}: wowhead min={w_min} level={w_level}, "
                f"classic-db min={c_min} level={c_level}"
            )
    elif args.command == "planner-sources":
        from datetime import UTC, datetime
        from pathlib import Path

        from pipeline.planner_sources import fold_planner_sources

        added = fold_planner_sources(Path("builds") / args.build, datetime.now(UTC).isoformat())
        print(f"planner-sources: {added} items take their drop rows from the gear planner")
    elif args.command == "item-sources":
        from pathlib import Path

        from pipeline.item_sources import fetch_missing_from_wowhead
        from pipeline.loot.wowhead import (
            FOREVER_NEW_ID_THRESHOLD,
            load_class_item_rows,
            named_items_in_committed_loot,
            unsourced_real_item_ids,
        )

        build_dir = Path("builds") / args.build
        named = named_items_in_committed_loot(build_dir)
        # Ordered Forever-new-then-Classic, ascending required_level within
        # each bucket (see pipeline.loot.wowhead._crawl_priority_key);
        # --only-new narrows to just the Forever-new bucket.
        ids = unsourced_real_item_ids(load_class_item_rows(build_dir), named)
        if args.only_new:
            ids = [item_id for item_id in ids if item_id >= FOREVER_NEW_ID_THRESHOLD]
        stats = fetch_missing_from_wowhead(args.build, ids, max_pages=args.max_pages)
        print(
            f"item-sources: wowhead resolved a page for {stats.fetched}/{stats.needed} "
            f"unsourced real item ids ({stats.with_source}/{stats.fetched} fetched pages "
            f"named any source; {stats.still_missing} still missing; rerun later to resume "
            "from the warm cache)"
        )
    elif args.command == "itemnames":
        from pipeline.normalize.itemnames import write_item_names_from_build

        write_item_names_from_build(args.build)
    elif args.command == "hotfixes":
        from pathlib import Path

        from pipeline.hotfix_merge import write_build_hotfix_tables

        for result in write_build_hotfix_tables(args.build, Path(args.cache)):
            print(
                f"hotfixes {result.table}: {result.valid} valid, {result.removed} removed, "
                f"{result.invalid} invalid, {result.not_public} not_public records "
                f"({result.new_ids} new ids, {result.overriding_ids} overriding shipped "
                f"rows) -> {result.path}"
            )
    elif args.command == "normalize":
        from pathlib import Path

        from pipeline.normalize import normalize_build

        engine = Path(args.engine) if args.engine else None
        result = normalize_build(args.build, allow_shrink=args.allow_shrink, engine=engine)
        if result.skipped:
            # The build directory is incomplete. Exiting non-zero stops the CI
            # job before it can commit and push a build the site cannot render.
            for reason in result.skipped:
                logging.getLogger("pipeline").error("build %s is missing %s", args.build, reason)
            return 1
    elif args.command == "icons":
        from pathlib import Path

        from pipeline.icons import icons_for_build
        from pipeline.icons_fix import fix_icons_for_build

        engine = Path(args.engine) if args.engine else None
        for result in fix_icons_for_build(args.build, engine=engine):
            if result.before_placeholder:
                print(
                    f"icons: {result.class_slug} {result.before_placeholder} -> "
                    f"{result.after_placeholder} placeholder icons "
                    f"({result.fixed_by_fork} fixed via fork db, "
                    f"{result.fixed_by_wowhead} via wowhead)"
                )
        icons_for_build(args.build)
    elif args.command == "tree-art":
        from pipeline.art import backgrounds_for_build

        backgrounds_for_build(args.build)
    elif args.command == "gametables":
        from pipeline.gametables import write_game_tables

        print(write_game_tables(args.build))
    elif args.command == "forever-talents":
        from pipeline.forever import write_forever_talents

        write_forever_talents(args.snapshot, args.from_build, args.build)
        from pipeline.forever import fetch_missing_icons

        fetch_missing_icons(args.build)
    elif args.command == "diff":
        from pipeline.diff import diff_builds

        diff_builds(args.from_build, args.to_build)
    elif args.command == "wowhead-diff":
        from pipeline.wowhead_diff import write_snapshot_diff

        write_snapshot_diff(args.snapshot, args.build)
    elif args.command == "simconst":
        from pipeline.simconst import write_spell_constants

        print(write_spell_constants(args.build))
    elif args.command == "trainables":
        from pipeline.trainables import write_trainables

        print(write_trainables(args.build))
    elif args.command == "equip-skills":
        from pipeline.equip_skills import write_equip_skills

        print(write_equip_skills(args.build, raw=args.raw))
    elif args.command == "raid-bosses":
        from pipeline.raid_bosses import write_raid_bosses

        print(write_raid_bosses(args.build, raw=args.raw, check=args.check, fetch=args.fetch))
    elif args.command == "spelltips":
        from pipeline.spelltips import write_spell_tips

        print(write_spell_tips(args.build))
    elif args.command == "spelltext-check":
        from pipeline.spelltext_lint import check_build

        sys.exit(check_build(args.build))
    elif args.command == "levels":
        from pipeline.levels import write_levels
        from pipeline.spellranks import write_spell_ranks

        levels_path = write_levels(args.build)
        if levels_path is None:
            # No wowhead payload for this build (Classic Era, or fetch-wowhead
            # has not run yet): levels.json needs a source it has no other
            # one for, so it is skipped rather than written empty or stale.
            logging.getLogger("pipeline").warning(
                "levels.json not written for build %s: no wowhead payload in raw/",
                args.build,
            )
        else:
            print(levels_path)
        print(write_spell_ranks(args.build))
    elif args.command == "simdb":
        from pipeline.simdb import write_sim_database

        print(write_sim_database(args.build))
    elif args.command == "loot":
        from pathlib import Path

        from pipeline.loot import write_loot_files

        for path in write_loot_files(args.build, Path(args.engine), allow_shrink=args.allow_shrink):
            print(path)
    elif args.command == "loot-merge":
        from pathlib import Path

        from pipeline.loot import merge_loot_files, merge_simbuffs_file

        merge = merge_simbuffs_file if args.buffs_only else merge_loot_files
        for path in merge(args.build, Path(args.engine)):
            print(path)
    elif args.command == "simproto":
        from pathlib import Path

        from pipeline.genproto import refresh

        print(refresh(Path(args.engine), Path("proto"), Path("pipeline/simproto")))
    elif args.command == "specs":
        from pathlib import Path

        from pipeline.specs import active_build_dir, check_specs, write_specs

        build_dir = Path("builds") / args.build if args.build else active_build_dir()
        outputs = (Path(args.go), Path(args.ts), Path(args.json))
        if args.check:
            stale = check_specs(Path("curated"), build_dir, *outputs)
            for path in stale:
                logging.getLogger("pipeline").error(
                    "%s does not match curated/specs.json and %s's icons; "
                    "run `python -m pipeline specs`",
                    path,
                    build_dir,
                )
            return 1 if stale else 0
        for path in write_specs(Path("curated"), build_dir, *outputs):
            print(path)
    elif args.command == "guild-events":
        import json
        from pathlib import Path

        from pipeline import guild_events

        raw = Path(args.raw)
        if args.fetch:
            guild_events.fetch(args.build, raw)
        loot = json.loads(Path("builds", args.build, "loot.json").read_text(encoding="utf-8"))
        items = json.loads(Path("builds", args.build, "items.json").read_text(encoding="utf-8"))
        doc = guild_events.build_events(raw, args.build, loot, items)
        if args.check:
            drifted = guild_events.stale(doc)
            for path in drifted:
                logging.getLogger("pipeline").error("%s has drifted; run guild-events", path)
            return 1 if drifted else 0
        for path in guild_events.write(doc):
            print(path)
    elif args.command == "instance-levels":
        import json
        from pathlib import Path

        from pipeline import guild_events
        from pipeline.loot import instance_levels

        raw = Path(args.raw)
        if args.fetch:
            guild_events.fetch(args.build, raw)
        loot = json.loads(Path("builds", args.build, "loot.json").read_text(encoding="utf-8"))
        doc = instance_levels.build_instance_levels(raw, args.build, loot)
        if args.check:
            if instance_levels.stale(doc):
                logging.getLogger("pipeline").error(
                    "%s has drifted; run instance-levels", instance_levels.OUT_JSON
                )
                return 1
            return 0
        print(instance_levels.write(doc))
    elif args.command == "phases":
        from pathlib import Path

        from pipeline.phases import check_phases, write_phases

        if args.check:
            if check_phases(Path("curated"), Path(args.web)):
                logging.getLogger("pipeline").error(
                    "%s does not match curated/phases.json; run `python -m pipeline phases`",
                    args.web,
                )
                return 1
            return 0
        print(write_phases(Path("curated"), Path(args.web)))
    elif args.command == "weights":
        from pipeline.weights import check_weights, write_weights

        if args.check:
            if check_weights(args.build):
                logging.getLogger("pipeline").error(
                    "builds/%s/stat-weights.json does not match curated/stat-weights.json; "
                    "run `python -m pipeline weights --build %s`",
                    args.build,
                    args.build,
                )
                return 1
            return 0
        print(write_weights(args.build))
    elif args.command == "addon-data":
        from pipeline.addonbis import unconfirmed_skips_line
        from pipeline.addondata import build_addon_data, check_addon_data, write_addon_data
        from pipeline.addonlua import lua_has_drifted, write_lua

        # Built once and handed to every writer and checker, so one run
        # parses the bis files once.
        data = build_addon_data(args.build)
        # Task L1.4's audit line, on both paths so the nightly --check shows it.
        logging.getLogger("pipeline").info(
            unconfirmed_skips_line(args.build, data.bis_unconfirmed_skips)
        )
        if args.check:
            log = logging.getLogger("pipeline")
            stale = False
            if check_addon_data(args.build, data=data):
                log.error("builds/%s/addon-data.json has drifted", args.build)
                stale = True
            if lua_has_drifted(args.build, data=data):
                log.error("addon/ForeverSixty/Data.lua has drifted")
                stale = True
            if stale:
                log.error("run `python -m pipeline addon-data --build %s`", args.build)
                return 1
            return 0
        print(write_addon_data(args.build, data=data))
        print(write_lua(args.build, data=data))
    elif args.command == "carry-bis":
        from pathlib import Path

        from pipeline.bis_carry import carry_bis

        lines = carry_bis(Path("builds"), args.from_build, args.to_build)
        for line in lines:
            print(f"carry-bis: {line}")
        print(
            f"carry-bis: {len(lines)} candidate(s) or talent(s) dropped carrying "
            f"{args.from_build} -> {args.to_build}"
        )
    elif args.command == "coach-rules":
        from pipeline.coachrules import drifted_rule_files, write_rule_files

        if args.check:
            drifted = drifted_rule_files(args.build)
            for path in drifted:
                logging.getLogger("pipeline").error("%s has drifted", path)
            if drifted:
                logging.getLogger("pipeline").error(
                    "run `python -m pipeline coach-rules --build %s`", args.build
                )
                return 1
            return 0
        for path in write_rule_files(args.build):
            print(path)
    elif args.command == "client-check":
        import json
        import os
        from pathlib import Path

        from pipeline.clientwatch import (
            ClientWatchError,
            check,
            fetch_blizzard_versions,
            fetch_builds,
            load_config,
            read_active_build,
            report,
        )

        try:
            config = load_config()
            products = tuple(dict.fromkeys((*config.products, *config.blizzard_products)))
            builds = (
                json.loads(Path(args.builds_json).read_text(encoding="utf-8"))
                if args.builds_json
                else fetch_builds(products)
            )
            active = args.active or read_active_build()
            blizzard = None
            if not args.no_blizzard and args.builds_json:
                blizzard = fetch_blizzard_versions(config.blizzard_products)
            out = report(check(builds, active, config, blizzard_versions=blizzard))
        except (ClientWatchError, OSError, httpx.HTTPError) as error:
            logging.getLogger("pipeline").error("client-check: %s", error)
            return 1
        print(json.dumps(out, indent=2))
        github_output = os.environ.get("GITHUB_OUTPUT")
        if github_output:
            with open(github_output, "a", encoding="utf-8") as fh:
                for key, value in out.items():
                    if isinstance(value, list):
                        value = json.dumps(value)
                    fh.write(f"{key}={str(value).lower() if isinstance(value, bool) else value}\n")
    elif args.command == "recorder":
        from pathlib import Path

        from pipeline.recorder import RecorderError, run

        try:
            print(run(Path(args.saved_variables)))
        except (OSError, RecorderError) as error:
            logging.getLogger("pipeline").error("recorder: %s", error)
            return 1
    elif args.command == "build-floors":
        from pathlib import Path

        from pipeline.build_floors import floor_problems

        problems = floor_problems(Path("builds") / args.build, Path("builds") / args.against)
        for problem in problems:
            logging.getLogger("pipeline").error("build-floors: %s", problem)
        if problems:
            return 1
        print(f"build-floors: {args.build} holds {args.against}'s floors")
    elif args.command == "audit":
        import tempfile
        from pathlib import Path

        from pipeline.audit import run_audit, summary_line, write_report

        out_dir = Path(args.out) if args.out else Path(tempfile.mkdtemp(prefix="forever-audit-"))
        dump = Path(args.classicdb_dump) if args.classicdb_dump else None
        engine = Path(args.engine) if args.engine else None
        results = run_audit(args.build, engine=engine, classicdb_dump=dump)
        json_path, md_path = write_report(results, out_dir, args.build)
        print(f"audit: wrote {json_path} and {md_path}")
        print(summary_line(results))
    return 0


if __name__ == "__main__":
    sys.exit(main())
