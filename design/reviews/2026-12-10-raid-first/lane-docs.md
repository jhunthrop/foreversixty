# Lane X (docs and tenets): report

Branch `raid-first/docs`, from `raid-first/phase0` at 8a9aef6ab.

## Commits

- `docs(coach): hand-written personas cite raid-builds.json, not the guide` (ledger: lane K's persona note, given to this lane)
- `docs(tenets): raid first; tenet 3 retired` (X1)
- `docs: archive the specs, plans and reports of removed features` (X2)
- `docs: runbooks, strategy, READMEs and reviewer agents are raid first` (X3)
- `docs(raid-first): lane X rulings and report`

## Tests run

| Command | Exit |
|---|---|
| `make simdb` then `cd api && go test ./internal/coach -run Persona` | 0 |
| `node tools/slop/scan.mjs docs/tenets.md` | 0 |
| `node tools/slop/scan.mjs docs/archive/README.md` | 0 |
| `node tools/slop/scan.mjs docs .claude/agents web/README.md api/README.md data/README.md design/DESIGN-SYSTEM.md` | 0 |

## P3 over `docs/` (excluding `docs/archive`, `docs/superpowers`), keeps

- `docs/runbooks/landing.md:81`: names `/planner` and `/b/...` as the old URLs the smoke checks redirect. Keep.
- `docs/ledger/2026-09-16-retail-v22.md:70`: a dated ledger entry (history). Keep.
- `docs/contracts/addon-v2.md`, `docs/contracts/app-v1.md`, `docs/contracts/fixtures/{inbox-v2.json,fs1-messages.txt,app/cdn.guides.*.json}`: owned by A7, K2 and K8 (ledger ruling X). Not this lane's.
- `docs/contracts/fixtures/app/cdn.classes.json` (an outside site's URL containing "guide") and `guild.raid*.json` `notes_html` (a raid note's strat link): not removed features. Keep.
- `docs/contracts/fixtures/rating-per-percent.json:3`: names `sim/cmd/level...` tooling of S2. S2's.

Outside `docs/`: links into archived files left for their lanes are listed in the ledger (ruling X2); `web/README.md`'s Lighthouse prose is W2's (ruling X3).
