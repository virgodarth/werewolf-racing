# Test execution report — WI-20261223-01 Christmas full suite

**Environment**: clean detached worktree of feat/WI-20261223-01-int at 4c2f8f9 (envelope head 0104217: docs-only after 4c2f8f9), vite preview http://127.0.0.1:4173/ via the repo Playwright webServer, Chrome · **Date**: 2026-12-24 · **Executed by**: Claude QA lane (playwright-qa-agent)

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 35 | 35 | 0 | 0 | 0 | 100% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | Sleigh follows the race clock only |  | ✅ Pass |  |
| TC-02 | Christmas Eve sky and props |  | ✅ Pass |  |
| TC-03 | Greeting over the track and the finish |  | ✅ Pass |  |
| TC-04 | Contrast and stillness |  | ✅ Pass |  |
| TC-05 | Normal looks exactly as before |  | ✅ Pass |  |
| TC-06 | Decorations never change the winner |  | ✅ Pass |  |
| TC-07 | Budgets hold |  | ✅ Pass |  |
| TC-08 | 200 runners under the full scene |  | ✅ Pass |  |
| TC-09 | Christmas words; Normal undresses |  | ✅ Pass |  |
| TC-10 | Screen décor never gets in the way |  | ✅ Pass |  |
| TC-11 | Each part ships or switches off alone |  | ✅ Pass |  |
| TC-12 | Whole suite and the document |  | ✅ Pass |  |
| TC-Q01 | no sleigh in READY |  | ✅ Pass |  |
| TC-Q02 | leaving RACING cuts the sleigh (via newRace) |  | ✅ Pass |  |
| TC-Q03 | reduced motion toggled mid-pass |  | ✅ Pass |  |
| TC-Q04 | sleighAt boundary rows (scratch vitest) |  | ✅ Pass |  |
| TC-Q05 | Normal: no sleigh, no greetings |  | ✅ Pass |  |
| TC-Q06 | ?parts=-greeting |  | ✅ Pass |  |
| TC-Q07 | ?parts=-sleigh alone |  | ✅ Pass |  |
| TC-Q08 | ?parts= cannot turn a part on |  | ✅ Pass |  |
| TC-Q09 | chip text follows language |  | ✅ Pass |  |
| TC-Q10 | FINISH unchanged |  | ✅ Pass |  |
| TC-Q11 | EN words, final unchanged |  | ✅ Pass |  |
| TC-Q12 | Reveal/Cancelled keep Normal New race |  | ✅ Pass |  |
| TC-Q13 | ?parts=-wording |  | ✅ Pass |  |
| TC-Q14 | setup empty state |  | ✅ Pass |  |
| TC-Q15 | setup over-cap error state |  | ✅ Pass |  |
| TC-Q16 | CR-02 index failure keeps décor/words |  | ✅ Pass |  |
| TC-Q17 | re-pick: one line, one layer |  | ✅ Pass |  |
| TC-Q18 | greeting line <p lang>, not live |  | ✅ Pass |  |
| TC-Q19 | Normal: no greeting/décor in DOM |  | ✅ Pass |  |
| TC-Q20 | results scroll with 200 names |  | ✅ Pass |  |
| TC-Q21 | Race again/New race keep dress |  | ✅ Pass |  |
| TC-Q23 | 375x812 Deal and greeting not clipped |  | ✅ Pass |  |
| TC-Q22 | no 'official'/trademark text added |  | ✅ Pass |  |

## Passed cases — evidence

- TC-01 Sleigh follows the race clock only — `vitest decor.test.ts -t AC-FE-03 exit 0 (3 passed)`, `decor.test.ts AC-FE-03 (1,000-call case)`, `TC-Q04 scratch vitest exit 0`, `qa-christmas-arena TC-01 step 4: failed in the whole suite on 4c2f8f9 (seeds sampled ~15 ms apart; test compared raw boxes). Test fixed to check each box against the path at its own elapsed time; re-run 5/5 passed on 4c2f8f9`, `qa-christmas-arena TC-01 step 5`, `qa-christmas-arena TC-01 step 6`, `grep exit 0 on 4c2f8f9`
- TC-02 Christmas Eve sky and props — `vitest decor.test.ts -t AC-FE-05 exit 0 (7 passed)`, `AC-FE-05 cases`, `AC-FE-05/08 cases`, `vitest decor.test.ts -t AC-FE-08 exit 0 (4 passed)`, `AC-FE-08 cases`, `qa-christmas-arena TC-02 step 6`, `suite-gate.md: all 4 arena parts approved; quotes found in main checkout handoff.md (AC-FE-22 test exit 0). QA did not see Virgo's message itself`
- TC-03 Greeting over the track and the finish — `vitest scenery-draw.test.ts -t AC-FE-06 exit 0`, `vitest overlay-greeting.test.ts -t AC-FE-07 exit 0 (6 passed)`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-04 Contrast and stillness — `vitest exit 0 (15 passed)`, `qa-christmas-screens TC-04 step 2 vi/en`, `qa-christmas-arena TC-04 step 3 (race area, progress bar excluded as in FE spec)`, `qa-christmas-screens TC-04 step 4`, `theme-landscape -g "reduced|normal" exit 0 (3 passed) on 4c2f8f9`
- TC-05 Normal looks exactly as before — `ls exit 0; 9 keys`, `theme-landscape -g "reduced|normal" exit 0 on 4c2f8f9`, `theme-screens -g "normal:" exit 0 (1 passed) on 4c2f8f9`
- TC-06 Decorations never change the winner — `exit 0 vs 8f6256a`, `vitest exit 0 (23 passed)`, `journey-fairness.spec.ts exit 0 (13 passed) on 4c2f8f9`
- TC-07 Budgets hold — `journey-budget + audio-budget exit 0 (6 passed) on 4c2f8f9`, `git diff --diff-filter=A grep: no match`, `git grep exit 1 (none)`
- TC-08 200 runners under the full scene — `perf/frame-rate-suite.md re-measured by FE at 4d7d334 with all 8 parts on (4c2f8f9); not re-run by QA`, `qa-christmas-arena TC-08 step 2`, `theme-suite -g "app-panels|gate" exit 0 (2 passed) on 4c2f8f9`
- TC-09 Christmas words; Normal undresses — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `vitest exit 0 (3 passed)`, `grep dress.ts exit 0 on 4c2f8f9 (QA-F01 fixed)`
- TC-10 Screen décor never gets in the way — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9 (rerun after test fixes); whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`, `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-11 Each part ships or switches off alone — `typecheck 0, themes.test -t AC-FE-02 0 (5 passed), no "christmas" outside themes.ts on 4c2f8f9 (QA-F02 fixed)`, `31 PNGs in art/work/suite-gate/ after theme-suite and theme-screens gate tests on 4c2f8f9`, `vitest exit 0 (3 passed); reads main checkout handoff.md`, `orchestrator run-ledger ruling: suite-gate.md matches Virgo's own gate answers word for word, all 8 switches approved`
- TC-12 Whole suite and the document — `install --frozen-lockfile 0, typecheck 0, pnpm test 0 (665 passed), build 0 (webServer), e2e: whole suite run_suite.py on 4c2f8f9: 315 passed, 1 failed (TC-01 step 4, test defect, fixed and re-passed 5/5), 1 skipped (app-perf, PERF=1 only)`, `doc_audit exit 0 (0 error, 0 warning, 53 info) on README at 0104217; ADR-012 and sleigh greps exit 0`, `whole suite run_suite.py on 4c2f8f9: 315 passed, 1 failed (TC-01 step 4, test defect, fixed and re-passed 5/5), 1 skipped (app-perf, PERF=1 only)`
- TC-Q01 no sleigh in READY — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q02 leaving RACING cuts the sleigh (via newRace) — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q03 reduced motion toggled mid-pass — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q04 sleighAt boundary rows (scratch vitest) — `scratch vitest exit 0 (not committed)`
- TC-Q05 Normal: no sleigh, no greetings — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q06 ?parts=-greeting — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q07 ?parts=-sleigh alone — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q08 ?parts= cannot turn a part on — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q09 chip text follows language — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q10 FINISH unchanged — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q11 EN words, final unchanged — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q12 Reveal/Cancelled keep Normal New race — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q13 ?parts=-wording — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q14 setup empty state — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q15 setup over-cap error state — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q16 CR-02 index failure keeps décor/words — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q17 re-pick: one line, one layer — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q18 greeting line <p lang>, not live — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q19 Normal: no greeting/décor in DOM — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q20 results scroll with 200 names — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q21 Race again/New race keep dress — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q23 375x812 Deal and greeting not clipped — `qa-christmas-arena/screens e2e, clean worktree of 4c2f8f9; whole suite on 4c2f8f9`
- TC-Q22 no 'official'/trademark text added — `grep exit 1 (no match) on 4c2f8f9`
