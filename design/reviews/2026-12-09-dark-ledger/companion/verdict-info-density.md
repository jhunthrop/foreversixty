# Info density: companion, dark ledger

The window's job: show upload health for this PC and lead to the site.

What it can reach: GET /api/status (companion/internal/api, with fixtures in companion/ui/testdata). It carries:
- the headline state and fight count;
- report rows: zone, start time, fights, credit, held or uploaded, and the URL;
- addon and data versions and the sync time;
- characters sent;
- installs: path, flavour, advanced logging and last played;
- the device: account, PC name, paired date, addon last seen and parser version.

All of these render. Nothing the payload carries is dropped.

Dead space: none at 800x620. Status fills with the hero, the facts and the folders. Reports lists rows to the fold. Device, when paired, fills with the facts plate.

Additions worth making soon:
1. The 4-up stats strip from board 01 (fights this week, reports, characters, last upload), placed under the hero and drawn from the same status fields.
2. Boss kills and wipes per report in the Reports rows, once the payload carries them.

Needs data:
- the class of the credited character, for its class colour;
- kills and wipes per report.

Verdict: DENSE WITH ADDITIONS
