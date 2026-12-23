# Launch checklist: WI-20261222-01

**Work item:** WI-20261222-01 · **Run:** RUN-WI-20261222-01-20261222T1640
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/arena/assets.ts, src/arena/scenery-draw.ts, src/arena/arena.ts, src/app/shell.ts, src/app/options.ts, src/styles/themes.ts, e2e/journey-budget.spec.ts) and owns the change | open | | |
| L3 | L1: AC-FE-04 b's 7 Normal hashes match on the merge commit (DRV-01) | open | | |
| L4 | L2: gzipped JS of the merge commit ≤ base + 10,240 B, and `docs/delivery/WI-20261222-01/merge-js-<sha>.json` recorded the same day as the next item's base (NFR-83) | open | | |
| L5 | L3: the frame-rate report of AC-FE-13 shows median ≥ 55 fps and 1% low ≥ 45 fps for each seed (DRV-04) | open | | |
| L6 | L4: on the live Pages site, a fresh load requests `art/themes/christmas/index.json` with 200 and no listed role's strip fails | open | | |
| L7 | L5: the closing report names every role and landscape part shipped in its Normal look (FR-181, FR-187), or says none | open | | |
| L8 | L6: Virgo runs one race under each theme on the event machine | open | | |
| L9 | Exposure step `Christmas is the default from the deploy`: errors and alerts watched before the next step | open | | |
| L10 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |
