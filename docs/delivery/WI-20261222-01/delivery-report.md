# Delivery report: WI-20261222-01, Christmas outfits and landscape

**State:** merged into `main` on this Mac as `965105f`, not pushed, **not launched**. Launch checklist: `launch.md`, 10 rows, all open.
**For:** Virgo · **Brief:** SB-WI-20261222-01-v2 · **Tier:** trunk · **Flag:** none (the theme picker is the switch)

## What shipped

A theme picker on Setup with Normal and Christmas, Christmas by default. Christmas dresses the 75 concept-sheet roles in their outfits and the other 120 in a Santa hat (195 code-drawn sets, no image model), and changes the landscape: snowy settings, a night sky with stars, trees, lights and a dressed finish arch, and falling snow. Normal is today's look, unchanged. The engine and the winner are untouched.

## Targets, measured

| Target | Result | Evidence |
|---|---|---|
| All 195 roles and 4 landscape parts approved | 195 and 4, none in Normal | `launch-evidence.md` L7 |
| JS ≤ base + 10,240 B gzipped | +2,743 B at 965105f | `merge-js-965105f.json` |
| Christmas folder ≤ 7,100,000 B | 7,053,724 B | QA-2.md |
| 200 runners ≥ 55 fps median, 1% low ≥ 45 | 120.5 and 106.4 on 3 seeds (M4 Pro, at 3142dbc) | `perf/frame-rate-christmas.md` |
| Normal unchanged | 7 view hashes match the merge base at 965105f | `launch-evidence.md` L3 |
| Browser suite | 266 passed, 0 failed (65a84c7); affected cases re-run at 9d57037 | `qa/run-report/` |

Gates (G1 to G4 are the run's build gates, G5 is launch): G1 to G4 PASS. Code review: two reviewers PASS, 53 break-it attempts, 0 S1/S2.

## Your approvals (all quoted in `handoff.md`)

P2 "Accept delta", G0 "Accept Brief v1", gate 1 "Approve all 8", gate 2 "Approve all 71", gate 3 "Approve all 116", landscape "Approve all 4 parts", reduced-motion views "Approved, same parts", cap "Raise cap to 7.1 MB", merge "Merge, unread" (2026-12-22 to 23). The Brief's assumptions A-556 to A-567 stand as accepted at G0, except A-563: the landscape gate was shown on its own, after gate 1 (orchestrator ruling in `run-ledger.md`).

## Before you launch

1. **Documents commit (mine, covered by your merge answer).** `main` at 965105f fails `themes.test.ts -t AC-FE-26` on a clean checkout until `handoff.md` with the gate quotes is committed. I commit this item's documents next.
2. **The 7 trunk files were not read** (`review/human-read.md`). Launch row L2 is open for that.
3. Push and deploy to gh-pages are your steps. All 10 rows of `launch.md` are open; L3, L4, L5 and L7 have evidence in `launch-evidence.md`, and L1, L6, L8 (one race per theme on the event machine), L9 and L10 follow the deploy.

## Open findings (none blocks)

- **CR-02 (S3):** if `index.json` fails once, that session shows every role in Normal, with no warning. Workaround at the event: pick Normal, then Christmas again (a reload also works but loses the typed names).
- **QA-03 (S4):** text typed in the find box before the race's first frame is ignored.
- **CR-04, CR-05 (S4):** one test asserts only string literals; the added-image guard checks nothing on a merge commit (a direct diff found no stray image).
- **OB-07 (S3):** `art/README.md` lines 188-189: both contact-sheet commands write the same `GATE.png`; name the file per gate.
- **S3/S4 record notes:** DC-01, DC-02 (requirement trace in the user docs), OB-01 to OB-03 on FE-6 (envelope wording, QA run-report title), QA-01 (AC-FE-21's command counts the emptied staging folder). See the envelopes in the run inbox.
- Fixed in 9c39764: RV-fe-1-01 to 05 and CR-03. QA-02 answered by you.

## Follow-ups

CR-02 retry and warning; QA-03; the WI-20261221-02 art-tool review points (they gate new concept sheets only); the New Year theme. Details: `delivery-report.generated.md`, `run-ledger.md`.
