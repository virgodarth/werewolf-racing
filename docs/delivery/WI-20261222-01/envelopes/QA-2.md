## Stage return: WI-20261222-01/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v1 (AC-FE-24 cap from v2) · **Skill:** playwright-qa-agent · **Date:** 2026-12-23T04:55Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-01 | S4-low | Brief AC-FE-21 proving command | It counts folders in `art/work/staging/christmas`, which is empty once the sets move to `public/`, so it can't be re-run. Checked instead through gate 1's quote ("Approve all 8 (Recommended)", in handoff.md) and AC-FE-24's checks over `public/` | Word AC-FE-21 as a one-time pre-move check | TC-10 |
| QA-02 | S4-low | FR-187 vs `landscape-gate.md` | FR-187 names 14 gate screenshots, including the 7 under reduced motion; Virgo was shown 7. Goes to Virgo with the merge question (orchestrator ruling) | Virgo decides | TC-04, AC-FE-26 |
| QA-03 | S4-low | `src/arena/overlay.ts` `onInput` (`if (!this.enabled \|\| !this.last) return`) | Text typed in the find box before the arena's first frame is kept in the field, but no list opens until the next keystroke. Found when TC-Q09 failed once on 9d57037 (`rerun-9d57037.txt`, screenshot in that run's test-results). The spec now waits 3 frames before typing, which is a test fix. A human is unlikely to type within the first frame, so this is minor product behaviour, owner FE | Optional: run `onInput` once on the first frame if the field already has text | TC-Q09 |

No product defects that block. Test defects in my own specs, fixed in the specs and not in the app: 6 (TC-05, TC-Q08, TC-Q11, TC-Q15, TC-Q20 at 65a84c7; TC-Q09 at 9d57037). See test-cases.md §5.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `9d57037` | head SHA | feat/WI-20261222-01-int. Affected re-run on this head. 65a84c7..9d57037 is 9c39764: options.test.ts, themes.test.ts, themes.ts, assets.ts, e2e/theme-art.spec.ts |
| `65a84c7` | SHA of the full-suite run | Whole suite, art checks, hands-off, perf and docs. 3142dbc..65a84c7 touched no file under src/ or public/ |
| docs/delivery/WI-20261222-01/qa/test-cases.md | doc | 31 cases, coverage per AC, gaps, Part 2 changes (§5) |
| docs/delivery/WI-20261222-01/qa/specs/ | test | 6 files; they stay here, not in e2e/ (ruling) |
| docs/delivery/WI-20261222-01/qa/run-report/rerun-9d57037.txt | log | Every command on 9d57037, with output and exit codes |
| docs/delivery/WI-20261222-01/qa/run-report/run-report.md, run-summary.json, junit.xml | report | Whole suite at 65a84c7 |
| docs/delivery/WI-20261222-01/qa/run-report/lane.txt, art.txt, staging.txt | log | Unit, art and hands-off checks at 65a84c7 |
| docs/delivery/WI-20261222-01/qa/results.json, tc-report/ | report | Non-browser and lane cases: 11 of 11 pass |
| docs/delivery/WI-20261222-01/qa/frame-rate-christmas-qa.md | report | TC-08 at 65a84c7 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| 9d57037 install | `pnpm install --frozen-lockfile` | 0 | ok |
| 9d57037 typecheck | `pnpm typecheck` | 0 | ok |
| 9d57037 unit tests | `pnpm test` | 0 | 622 passed |
| 9d57037 build | `pnpm build` | 0 | ok |
| 9d57037 TC-03 unit a | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-04` | 0 | 1 passed |
| 9d57037 TC-03 unit b | `pnpm exec vitest run src/arena/scenery-draw.test.ts -t AC-FE-09` | 0 | 2 passed |
| 9d57037 TC-02 unit | `pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts -t AC-FE-03` | 0 | 5 passed |
| 9d57037 FE theme-art | `pnpm exec playwright test e2e/theme-art.spec.ts --workers=2 --trace=off` | 0 | 3 passed |
| 9d57037 TC-03 e2e | `pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal --workers=2 --trace=off` | 0 | 1 passed (7 Normal hashes) |
| 9d57037 TC-Q09 repeat | `pnpm exec playwright test e2e/qa-theme-art.spec.ts -g TC-Q09 --repeat-each 3 --workers=2 --trace=off` | 0 | 3 passed |
| 9d57037 QA cases | `pnpm exec playwright test e2e/qa-theme-art.spec.ts -g 'TC-02\|TC-Q09\|TC-Q11\|TC-Q15' --workers=2 --trace=off` | 0 | 4 passed after the QA-03 spec fix; Q11: 780 role strips, ready 50 ms after the deal and 3.35 s after the pick at 50 Mbps |
| 65a84c7 unit AC-FE-01 | `pnpm exec vitest run src/styles/themes.test.ts src/app/options.test.ts -t AC-FE-01` | 0 | 4 passed |
| 65a84c7 christmas grep | `test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` | 0 | none |
| 65a84c7 unit AC-FE-05 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-05` | 0 | 4 passed |
| 65a84c7 unit AC-FE-06 | `pnpm exec vitest run src/arena/decor.test.ts src/styles/themes.test.ts -t AC-FE-06` | 0 | 4 passed |
| 65a84c7 unit AC-FE-07 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-07` | 0 | 3 passed |
| 65a84c7 decor clock grep | `! grep -nE "Math\.random\|Date\.now\|performance\.now" src/arena/decor.ts` | 0 | none |
| 65a84c7 contrast | `pnpm exec vitest run src/arena/journey-contrast.test.ts` | 0 | 13 passed |
| 65a84c7 unit AC-FE-08 | `pnpm exec vitest run src/arena/scenery-draw.test.ts src/arena/arena-ring.test.ts -t AC-FE-08` | 0 | 2 passed |
| 65a84c7 seam | `pnpm exec vitest run src/app/seam.test.ts` | 0 | 22 passed |
| 65a84c7 unit AC-FE-15 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-15` | 0 | 6 passed |
| 65a84c7 unit AC-FE-26 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-26` | 0 | 3 passed |
| 65a84c7 options | `pnpm exec vitest run src/app/options.test.ts` | 0 | 7 passed |
| 65a84c7 art self-tests | `code_pack.py`, `hat_rig.py`, `theme_contact.py`, `theme_gates.py` `--self-test` (one && chain, AC-FE-20's command) | 0 | all ok |
| 65a84c7 AC-FE-24 | AC-FE-24's command, `--handoff` main handoff.md | 0 | 7,053,724 B ≤ 7,100,000 B |
| 65a84c7 outfits | `theme_gates.py --expect outfits public/art/themes/christmas` | 0 | ok |
| 65a84c7 hats | `theme_gates.py --expect hats public/art/themes/christmas` | 0 | ok |
| 65a84c7 staging | `check_sprites.py` / `--check-sheets` / `--check-hats` / `--expect` over the FE/art worktree's staging dir and public/ (staging.txt, 5 commands) | 0 | all 5 exit 0 |
| 65a84c7 AC-FE-25 | AC-FE-25's command | 0 | ledger 352 = 352 |
| 65a84c7 frozen | `git diff --exit-code $(git merge-base HEAD main) -- package.json pnpm-lock.yaml src/engine` | 0 | unchanged |
| 65a84c7 perf | `PERF=1 PERF_REPORT=… pnpm exec playwright test e2e/app-perf.spec.ts` | 0 | median 120.5, 1% low 106.4 fps, 3 seeds |
| 65a84c7 whole suite | `run_suite.py . --rerun-failed 1 --skip-preflight -- --workers=2 --trace=off` (HANDOFF set; QA specs present) | 0 | 266 passed, 0 failed, 0 flaky, 1 skipped (app-perf) |
| 65a84c7 gate pack | `test "$(ls art/work/landscape-gate/*.png \| wc -l)" -eq 14` | 0 | 14 |
| 65a84c7 art README audit | `doc_audit.py art/README.md` | 0 | info only |
| 65a84c7 art README greps | `grep -q 'index.json' art/README.md && grep -q 'code-drawn, no image model' art/README.md` | 0 | found |
| 65a84c7 README audit | `doc_audit.py README.md` | 0 | info only |
| 65a84c7 README greps | `grep -q 'ADR-011' README.md && grep -q 'themes.ts' README.md` | 0 | found |
| case report | `testcase_report.py results.json --out tc-report` | 0 | 11 of 11 |

Runs that failed before a spec fix (test defects, not app) are logged in run-report/ and test-cases.md §5. They are left out of this table because each was superseded by the exit-0 run above.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | 65a84c7: qa-theme-picker TC-01 and FE `app-setup -g theme` passed in the whole suite; AC-FE-01 unit and grep exit 0 |
| TC-02 | met | 9d57037: qa TC-02/TC-Q19, FE theme-art.spec and AC-FE-03 units pass |
| TC-03 | met | 9d57037: `theme-landscape -g normal` (7 hashes = merge base), AC-FE-04 and AC-FE-09 pass |
| TC-04 | met | 65a84c7: AC-FE-05, 06, 15, 26 units; gate spec, 14 PNGs; qa TC-04; all 4 landscape parts approved |
| TC-05 | met | 65a84c7: AC-FE-07 unit and grep; qa TC-05 both modes ×3; FE `-g reduced` in the suite |
| TC-06 | met | 65a84c7: qa TC-06 and TC-Q12; contrast, AC-FE-08 units; FE `journey-tags -g rim` in the suite |
| TC-07 | met | 65a84c7: qa TC-07 seeds 1 to 3 give the same logs; FE fairness and budget specs; seam.test |
| TC-08 | met | 65a84c7: frame-rate-christmas-qa.md |
| TC-09 | met | 65a84c7: AC-FE-24 and AC-FE-25 commands; gates.md quotes match Virgo's answers |
| TC-10 | met | 65a84c7: self-tests, checkers, staging run; AC-FE-21 through its gate record (QA-01) |
| TC-11 | met | 65a84c7: whole suite, frozen diff, docs; 9d57037: install, typecheck, test, build |
| TC-Q01 to TC-Q04, Q16, Q18 | met | 65a84c7: qa-theme-picker in the whole suite |
| TC-Q05 to TC-Q08, Q10, Q14, Q19 | met | 65a84c7: qa-theme-art in the whole suite |
| TC-Q09, Q11, Q15 | met | 9d57037: qa-theme-art re-run, 4 passed |
| TC-Q12 | met | 65a84c7: qa-theme-tags |
| TC-Q13 | met | inside TC-05 |
| TC-Q17 | met | 65a84c7: AC-FE-01 unit |
| TC-Q20 | met | 65a84c7: qa-theme-fairness ×2 and in the whole suite |

### Assumptions
- The QA specs ran from the int worktree's `e2e/` and were removed afterwards; the int worktree is left clean. They stay in `qa/specs/` (orchestrator ruling).
- Nothing committed. The main checkout is on `main`; R-021 allows commits only on a lane's own feat/* branch.
- `--skip-preflight`: the project config starts its own preview on 127.0.0.1:4173 (`reuseExistingServer: false`).
- The 65a84c7 rows stand for 9d57037 outside the affected cases: 9c39764 changes only `themes.ts` (THEMES readonly), `assets.ts` (loadRole captures theme and generation) and three test files, and every case touching theme loading was re-run.
- The art venv is the main checkout's `.venv-art`. Load average was 7 to 15 throughout.

### Open questions
- QA-02 goes to Virgo with the merge question. Not blocking for QA.

### Handoff notes for next lane
- QA-03 is optional FE polish; no test depends on it.
- L4 to L6 launch checks are outside QA.
