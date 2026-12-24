# WI-20261223-01 merge question (G4), 2026-12-24

**Asked:** merge `feat/WI-20261223-01-int` at 04c323e into local `main`. Nothing is pushed and nothing is deployed. The work is not launched until G5.

## Evidence pack (pasted as the script printed it)

```text
Evidence pack: WI-20261223-01 (SB-WI-20261223-01-v1) · tier trunk · no flag (the repository has no flag client. The 8 part switches in the Christmas entry of `src/styles/themes.ts` are the kill switches, and the theme picker turns the whole look off for a host at once. The Normal entry has every part switch off and no greeting or wording) · head 04c323e
Acceptance criteria: 24/24 met · test cases: 13/13 pass
Merged build: NOT RUN (no build and test run recorded on the merged branch)
FE: PASS (attempt 7) · test seen failing first: yes · 2 screenshot/log artifact(s): /private/tmp/claude-502/s/131525403561/scratchpad/ac23-std-4c2f8f9.log, /private/tmp/claude-502/s/131525403561/scratchpad/ac23-4c2f8f9.log
RV[nextjs-reviewer-agent]: PASS (attempt 3) · tried to break it 3 way(s) · open S1/S2 0, S3/S4 5
RV[ui-ux-designer-agent]: PASS (attempt 1) · read-only review · open S1/S2 0, S3/S4 3
QA: PASS · `docs/delivery/WI-20261223-01/qa/tc-report/testcase-report.md`, `testcase-results.xml`
DC: PASS
Door: one-way (3 irreversible step(s): The suite gate: Virgo's own message, quoted in `handoff.md`, before any part ships switched on (FR-205). …)
Read these yourself before approving (trunk):
  `e2e/app-helpers.ts` (+15 −2)
  `e2e/journey-budget.spec.ts` (+32 −25)
  `src/app/context.ts` (+3 −0)
  `src/app/shell.ts` (+25 −5)
  `src/arena/arena.ts` (+21 −7)
  `src/arena/overlay.ts` (+94 −1)
  `src/arena/scenery-draw.ts` (+63 −3)
  `src/styles/themes.ts` (+74 −1)
After the merge: launch checklist (9 checks), `run_ledger.py launch docs/delivery/WI-20261223-01`
```

## What the evidence does and does not show

- **Test runs:** every test ran on 4c2f8f9. The 5 commits after it change only `README.md` and ADR-012. On 4c2f8f9 the AC-FE-23 suite exited 0: 665 unit tests passed, 273 e2e tests passed and 1 was skipped (PERF). QA passed 35/35 cases.
- **"Merged build: NOT RUN":** this means no separate merged-build row was recorded. The suite ran on the integration branch, which already holds both lanes.
- **QA workbook:** none exists. QA wrote `qa/tc-report/testcase-report.md` and `testcase-results.xml`, not the house `.xlsx`.
- **Budgets (measured at 4d7d334):** JS grew by 4,562 B gzipped, of the 10,240 B allowed. CSS grew by 92 B, of the 4,096 B allowed. No image files were added.
- **Frame rate:** the median is 120.5 fps, which is the display cap. The 1% low is 96 to 97 fps. Measured on this Mac with 200 runners and all 8 parts on, not on a phone.
- **Fairness:** `src/engine` is unchanged and the journey-fairness test passes.

## Open follow-ups (S3/S4, none block)

- RV-fe-1-04 (S3): the greeting visibility test takes its denominator from `clearOfPanels`.
- RV-ux F-01 (S3): with 200 runners, the banner greeting chips are visible for about 0.7 s and 1.2 s. The finish chip is visible for 4.7 s.
- RV-ux F-03 (S3, pre-existing): the theme select is too small a touch target at 375 px.
- RV-fe-1-05 (S4): the tree pops in.
- RV-fe-1-08 (S4): the panel list is duplicated.
- RV-fe-2-01 (S4): the 60 s `raceToPodium` wait can time out under load.
- RV-fe-3-01 (S4): `BUDGET_DIST` is not tied to the build that was served.
- RV-ux F-02 (S4): `dress.ts` has hard-coded colours.
- Rename `nastelbom-jingle-bells-647253.mp3` to a clean label.
- README clean-up: "Further reading" and "Engine API" still name older ADRs.
- Switching `sleigh` or `wording` off needs two test edits, as the README states.

## What the merge commits

- **Code:** a `--no-ff` merge of `feat/WI-20261223-01-int` into `main`.
- **Records (QA-F03):** a second commit holds this work item's shape and delivery records. That is Virgo's gate quotes in `handoff.md`, `shape-ledger.md`, `docs/discovery/werewolf-chase/wi-20261223-01/`, `docs/discovery/werewolf-chase/design/wi-20261223-01/` and `docs/delivery/WI-20261223-01/`. Other work items' untracked files (ADR-013 to 015, WI-20261223-02/03 and others) are left as they are.

## Trunk files to read before approving

`src/styles/themes.ts`, `src/arena/overlay.ts`, `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `src/app/shell.ts`, `src/app/context.ts`, `e2e/app-helpers.ts`, `e2e/journey-budget.spec.ts`. The reviewer suggests reading these lines first: `overlay.ts:820-850`, `arena.ts:745-753`, `scenery-draw.ts:564-620` and `666-677`, and `themes.ts:146-154`.
