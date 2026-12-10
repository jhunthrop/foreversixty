# Backfilling a live report's fights

`api backfill-report` parses a live report again from the raw chunks its companion uploaded
and writes the fights through the live path's own fight writer (`parse.Backfill`, the same
`writeFight`/`writeReport` the whole-file parse uses). It exists because from 10 Nov 2026 the
API answered 400 "the bundle has no summary part" to every companion fight bundle
(`reports.partBytes` read form fields with `FormFile`; fixed at `0ed1abe86`), so that week's
live reports completed with no fights while their raw chunks landed intact.

What it does, per report:

- streams the stored raw chunks from R2 in offset order, decoded, as one log; stops at the
  first chunk that does not continue the one before it and reports `gap_at`;
- runs the engine over the stream with the layout the report's health record names, from
  the report's own creation time as the clock seed;
- **dry run (default)**: counts fights, encounters, kills, lines and parse errors; writes
  nothing, not even the status;
- **`--apply`**: writes every fight (files, `fights` row, rankings), sets the status
  `complete` with the engine's health, writes the final `report.json`, and runs the
  completion hook (log zone, guild attribution, raid match, site feed line);
- never announces: no notifier is wired and the guilds hook has no event router, so no
  Discord post, push or in-app notification follows a backfill;
- `--layout <name>` parses with a named layout (`retail-v22`, `retail-v16`, `classic-wiki`)
  instead of the one the report's health record names, for a report whose live parse inferred
  its layout because its companion started mid-file and saw no header; an unknown name is
  refused with the list;
- refuses a report that already holds fights, a report with no raw chunks, and a run without
  `--report`. One report per run; there is no sweep.

## Safety rules

1. **Only the deployed API migrates.** The command connects without running migrations, and
   it is still run from a worktree checked out at the deployed image's sha, so the binary
   reads the schema production has (incident 2026-10-04, migration 0029).
2. **Through the Cloud SQL proxy**, as `foreversixty_app`, with every `pool_*` query
   parameter dropped from `DATABASE_URL` (one connection needs none of them).
3. **Never print a secret.** The URL and the R2 keys go from Secret Manager straight into the
   environment of the one command.
4. **Dry run first, always**, and read the counts against the report's line count before
   `--apply`. Stop if the dry run shows zero fights on a large log, parse errors above a few
   percent, or a `gap_at`.
5. The owner approves each `--apply` (production write), the same as a grant.

## The commands

```bash
# 1. The deployed sha is the api service's image tag; the worktree sits at it.
gcloud run services describe api --region us-east1 --project foreversixty \
  --format 'value(spec.template.spec.containers[0].image)'          # ...:<sha>
git -C ~/code/forever worktree add /tmp/forever-deployed <sha>

# 2. The proxy, in its own terminal, if it is not already up on 6543.
cloud-sql-proxy --gcloud-auth --port 6543 trycommish:us-east1:commish-pg

# 3. The data directories the image carries, laid out the same way (api/Dockerfile).
D=/tmp/forever-deployed-data && mkdir -p $D/trees $D/curated/raids
ln -s /tmp/forever-deployed/data/builds/* $D/trees/
cp /tmp/forever-deployed/web/src/data/active-build.json $D/trees/
cp /tmp/forever-deployed/data/curated/instance-levels.json $D/curated/
cp /tmp/forever-deployed/data/curated/raids/first-tier.json $D/curated/raids/

# 4. One report, dry run. The URL's host becomes the proxy and its pool_* params go.
cd /tmp/forever-deployed/api
secret() { gcloud secrets versions access latest --secret "$1" --project foreversixty; }
# R2_ACCOUNT_ID and R2_BUCKET are plain values on the service, not secrets.
svcenv() { gcloud run services describe api --region us-east1 --project foreversixty --format json |
  python3 -c "import json,sys; print(next(e['value'] for e in json.load(sys.stdin)['spec']['template']['spec']['containers'][0]['env'] if e['name']=='$1'))"; }
env -i PATH="$PATH" HOME="$HOME" \
  DATABASE_URL="$(secret DATABASE_URL | sed -E 's#@[^/@]+/#@127.0.0.1:6543/#; s/[?&]pool_[a-z_]+=[^&]*//g')" \
  RESEND_API_KEY=unused PUBLIC_BASE_URL=https://foreversixty.gg API_BASE_URL=https://api.foreversixty.gg \
  R2_ACCOUNT_ID="$(svcenv R2_ACCOUNT_ID)" R2_BUCKET="$(svcenv R2_BUCKET)" \
  R2_ACCESS_KEY_ID="$(secret R2_ACCESS_KEY_ID)" R2_SECRET_ACCESS_KEY="$(secret R2_SECRET_ACCESS_KEY)" \
  TREE_DATA_DIR=$D/trees CURATED_DIR=$D/curated \
  go run ./cmd/api backfill-report --report <id>

# 5. The same command with --apply, once the dry run's counts read right and the owner said so.
  ... go run ./cmd/api backfill-report --report <id> --apply
```

The `sed` keeps the user, password and database and swaps only the host and port. Check the
result's shape by piping it through `sed -E 's#//[^@]+@#//…@#'`, never with a bare `echo`. If
`DATABASE_URL` in Secret Manager carries the host in another form, fix the expression, not the
secret. The secret and env names above are the api service's as of 2026-11-12; confirm them
with `gcloud run services describe api --region us-east1 --project foreversixty` before a run.

## Reading the dry run

The one `backfill-report` line carries `chunks`, `bytes`, `fights`, `encounters`, `kills`,
`lines`, `parse_errors`, `layout`, `missing_header` and, when the stream broke, `gap_at`.

- `fights` of zero on a log of thousands of lines means the engine saw no combat worth a
  fight, or read it with the wrong layout: look at `layout` and `parse_errors` before anything
  else.
- `parse_errors` of more than a few percent of `lines` is a layout problem (a report whose
  companion started mid-file, so no `COMBAT_LOG_VERSION` header reached the engine, infers its
  layout; companion 0.2.45 reads the header back out of the file for that case). Dry-run it
  again with `--layout retail-v22` (what every Forever log of the week was written in) and
  apply only if the errors fall to the level of the others.
- `gap_at` means a raw chunk never arrived. The fights before the gap are whole and are
  written; the night after it is not recoverable from the bucket.

- `held` is a pull still running where a live report's stream (or a gapped one) stopped. It
  is not written: the rest of it is not in the bucket yet, and a pull cut there reads as a
  short wipe with no ENCOUNTER_END (report intw7rravd2v pull 19, backfilled mid-raid).

## Refreshing named fights

A report that already holds fights is refused, except for the fights named with
`--refresh 19,28`: each is derived again from the raw stream and rewritten through the same
writer, and the report's status, its other fights and its completion are left alone. A named
fight is rewritten only when the stored one starts at the same millisecond; one that does not
is listed under `mismatched` and left as it was (an older companion may number the night's
fights differently from the engine). Dry-run first: `refreshed` and `mismatched` say what
`--apply` would do.

An older companion can also store the right fight a millisecond off the engine's start
(report intw7rravd2v fights 34 and 53: `03:11:37.828` stored, `.829` derived). For those,
add `--start-tolerance 5ms` (at most `1s`, and only with `--refresh`): a named fight whose
stored start is within the tolerance is rewritten and listed under `shifted`; anything
further off is still `mismatched`. Two pulls never start within a second of each other, so
a match that close is the same fight. Name only the mismatched fights in that run, and read
`shifted` in the dry run before `--apply`.

```bash
# the repair of report intw7rravd2v after engine 0.6.4 deploys (dry run, then --apply);
# expect refreshed 60, mismatched [], shifted [34,53]:
go run ./cmd/api backfill-report --report intw7rravd2v \
  --refresh "$(seq 1 60 | paste -sd, -)" --start-tolerance 5ms
```

## Verifying afterwards, read-only

```sql
select r.id, r.status, r.engine_version, r.completed_at,
       (select count(*) from fights f where f.report_id = r.id) as fights
from reports r where r.id in ('<id>', ...);
```

Then open the report page: the fights list fills from `report.json`, which `--apply` rewrote.
No notification row, Discord post or push should exist for the report's completion.

## The reports of 10 to 12 Nov 2026

The five zero-fight live reports the bug left are the ids beginning `3sdrcw`, `edcgw6`,
`eygg26`, `ctxicu` and `4q5el2`. Dry-run each, then apply one at a time.

## Re-ranking a report wrongly flagged tampered

`api rerank-report` undoes a false positive of the raw-sample check (`parse.Sample`): it
clears `reports.flagged = 'tampered'` and writes the report's ranking rows again
(`parse.Rerank`). The tamper path called `Rank.RemoveReport`, which deleted the report's
`fight_metrics` and `coach_profiles` rows and appended a `removed` line to `moderation`; the
fights, their files and the bucket were never touched, so nothing needs re-parsing.

What it does:

- for every verified boss fight, reads the stored events Parquet and derives the ranking rows
  exactly as the ingest did when the bundle verified (`engine.Rebuild`, `metrics.Derive`);
- **dry run (default)**: prints `flag`, `fights` and `rows`; writes nothing;
- **`--apply`**: writes each fight's rows with `Folded` set, so the kills `RemoveReport` left
  in the percentile digests are not counted a second time, then clears the flag last (a run
  that fails partway leaves the report flagged, and every ranking read skips a flagged
  report; running it again is safe);
- refuses a report flagged anything but `tampered` (a `metrics_mismatch` clears itself when a
  re-sent bundle verifies), a private report, and a run without `--report`.

It also rates every fight again from its stored `summary.json` (`RateAndRollUp`, the same
rating the ingest writes), so a role or score the summary now carries reaches
`rating_scores`. Rating a kill writes its `coach_profiles` in the same transaction, from the
build data (`TREE_DATA_DIR`) and the coach rule files (`COACH_DATA_DIR`, default `/coach`);
without them the whole rating rolls back and the kill keeps its old rows. So:

- **`--apply` needs both directories.** The image has them (`/data`, `/coach`); a run from a
  checkout sets `TREE_DATA_DIR` as in step 3 and `COACH_DATA_DIR=../data/curated/coach`
  (from `api/`). An applied run without a readable one of them is refused before it starts.
- the run line carries `rated` and `rate_failed`; any failed rating is logged as
  `rerank_rate` with the fight and the command exits non-zero. Running it again is safe.
  (Report intw7rravd2v, 2026-12-10: a run with no `/coach` re-rated every fight but the two
  kills, 3 and 20, and logged success; that is why the preflight exists.)

It does not restore execution scores (the nightly validation job writes them again). The
`moderation` log keeps its `removed` line: it is append-only, and the run's own log line
(with `operator`) is the record of the reinstatement.

**Deploy the sample fix first.** Until the API carries it, a report whose fights contain any
event kind the Parquet reader could not name (`WORLD_MARKER_*`, `DAMAGE_SPLIT`,
`STAGGER_*`, `SPELL_EMPOWER_*`, `ARENA_MATCH_*`) fails the sample again on its next
completion. The command must also exist at the deployed sha the worktree sits at.

```bash
# Steps 1 to 3 of "The commands" above, then, from /tmp/forever-deployed/api with the same env:
  ... go run ./cmd/api rerank-report --report intw7rravd2v            # dry run
  ... COACH_DATA_DIR=../data/curated/coach \
      go run ./cmd/api rerank-report --report intw7rravd2v --apply    # owner approves
```

Verify, read-only:

```sql
select id, flagged, engine_version from reports where id = 'intw7rravd2v';   -- flagged null
select count(distinct fight_index), count(*) from fight_metrics where report_id = 'intw7rravd2v';
```

The fight count should equal the dry run's `fights` and the row count its `rows`.
