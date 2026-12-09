## Stage return: WI-20261204-02/QA attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-09T13:00Z

Head SHA: 9a09e9a (detached checkout /private/tmp/claude-502/s/481336860969/scratchpad/wi02-qa-wt2; `npm ci` re-run). The head adds the RV-FE-23 fix: src/arena/animation.ts, src/arena/arena.ts, animation.test.ts, e2e/arena-finish.spec.ts, e2e/helpers.ts. Nothing committed in this attempt.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-07 | S4-low | design-spec.md | `doc_audit.py` on design-spec.md exits 1 on 4 warnings (curly quotes lines 151, 174, 235; future tense 245; 0 errors), none on the erratum lines 114 and 127, all present at 3da12d7. Ruling on AC-DC-02: stays S4 | none needed; the AC-DC-02 comparison against 3da12d7 is clean | AC-DC-02, TC-18 |

No product defects. No test failures at this head.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| Head SHA 9a09e9a | commit | tested; no QA commit |
| /private/tmp/claude-502/s/481336860969/scratchpad/qa-run3b/ | report | clean full run: run-report.md, results.json |
| /private/tmp/claude-502/s/481336860969/scratchpad/qa-run3/ | report | first run, voided by an environment fault (see Assumptions) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Install | `npm ci` | 0 | ok |
| Typecheck | `npm run typecheck` | 0 | ok |
| Unit | `npm test` | 0 | 25 files, 215 tests passed |
| Pins | AC-FE-01 node check | 0 | phaser 4.2.1, exact pins |
| Lockfile | `test -z "$(git ls-files pnpm-lock.yaml)"` | 0 | untracked |
| Seam grep | AC-FE-06 grep for Game commands | 0 | none |
| Seam diff | `git diff --quiet merge-base -- index.html src/main.ts src/engine ':!src/engine/qa/gap.test.ts'` | 0 | unchanged |
| Full e2e suite | `run_suite.py . --skip-preflight --rerun-failed 1` (config builds and serves vite preview on 4173, headed Chrome) | 0 | 35 passed, 0 failed, 0 flaky |
| Dist | arena.html, .nojekyll, no absolute paths | 0 | ok; initial 1,786,832 B, art 6,388,246 B |
| Docs | `grep -q '^## Arena$' README.md` | 0 | present |
| Docs | `grep -c 'Erratum (2026-12' design-spec.md` | 0 | prints 2 |
| Docs | `grep -c "Task 3.a gate" handoff.md` | 0 | prints 4 |
| Docs | `doc_audit.py README.md` | 0 | ok |
| Docs | AC-DC-02 comparison: doc_audit warnings of design-spec.md at 3da12d7 vs 9a09e9a, line numbers stripped, `diff` | 0 | identical; raw `doc_audit.py design-spec.md` exits 1 on the same 4 pre-existing warnings (F-07) |

Perf (qa-harness, 1920x1080, n=200 clock=60, Apple M4 Pro, not reference), seeds 1/2/3: median 59.9 fps, 1% low 59.5 fps, longFrames 0, uploadLongFrames 0, peak texture 27.3 MB, artBytes 1.04 MB, popInFrames 1/2/2, finishPlaceholderFrames 1/1/1. Phone NOT MEASURED, no iPhone.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | npm ci, typecheck, npm test (215), pin check, lockfile check exit 0; build run by the e2e webServer |
| TC-02 | met | qa-harness spec; assets.test.ts |
| TC-03 | met | check_sprites runs exit 0 at e1507c1; no change to tools or art since |
| TC-04 | met | camera.test.ts; Q14 plates <= 10 in the full run |
| TC-05 | met | camera.test.ts; Q13 and Q14 |
| TC-06 | met | strip.test.ts |
| TC-07 | met | vitest loop and boundary in npm test; grep exit 0; diff with the FE1-01 exception exit 0 |
| TC-08 | met | residency.test.ts; arena-cycles spec |
| TC-09 | met | arena-overlay spec in the 35 passed |
| TC-10 | met | all ten perf fields at 3 seeds; "Apple M4 Pro, not reference" row |
| TC-11 | met | arena-find specs in the full run |
| TC-12 | met | arena-find specs |
| TC-13 | met | arena-finish spec after the RV-FE-23 fix; timeout-pick unit-proven only (FE5-02, Virgo) |
| TC-14 | met | arena-language spec |
| TC-15 | met | reduced-motion spec in arena-finish |
| TC-16 | met | arena-cycles: cycle 20 vs 10 within 10%, 2 s from RACING |
| TC-17 | met | handoff.md has the "Task 3.a gate" headings (count 4); order clause per ledger ruling 08:42Z, before 4fbcb3c |
| TC-18 | met | README Arena section; 2 errata; doc_audit README exit 0; AC-DC-02 comparison exit 0 |
| TC-Q01 | met | harness range spec |
| TC-Q02 | met | qa-harness |
| TC-Q03 | met | dist checks exit 0 |
| TC-Q04 | met | clock and status specs |
| TC-Q05 | met | overlay spec |
| TC-Q06 | met | arena-find |
| TC-Q07 | met | arena-find |
| TC-Q08 | met | arena-find |
| TC-Q09 | met | arena-find |
| TC-Q10 | met | arena-find |
| TC-Q11 | met | qa-harness |
| TC-Q12 | met | qa-harness |
| TC-Q13 | met | qa-harness |
| TC-Q14 | met | qa-harness |
| TC-Q15 | met | animation.test.ts (215 tests pass, incl. the new RV-FE-23 cases) |
| TC-Q16 | met | arena-finish spec |
| TC-Q17 | met | arena-cycles setActive |
| TC-Q18 | met | arena-cycles destroy |
| TC-Q19 | met | qa-harness |
| TC-Q20 | met | initial 1,786,832 B; art 6,388,246 B, both under 15 MB |
| TC-Q21 | n/a | axe not added (ruling F-04) |
| TC-Q22 | n/a | manual visual check not performed |
| TC-Q23 | n/a | Firefox, Safari, iPhone not performed; no iPhone |
| TC-Q24 | n/a | manual hidden-tab check not performed |
| TC-Q25 | met | qa-harness |

### Assumptions
- The first full run at 9a09e9a (qa-run3) was voided: 20 tests failed with net::ERR_CONNECTION_REFUSED on 127.0.0.1:4173, the preview server went away mid-run (environment). I re-ran the whole suite once more from a clean state (qa-run3b): 35 passed, 0 failed, 0 flaky. The verdict rests on qa-run3b.
- TC-03 was not re-run at this head: tools/ and public/art are unchanged since e1507c1, where it exited 0.
- "Met via spec" rows rest on specs passing in the full run, mapped by name.
- TC-17 order comes from the coordinator's ledger ruling, which I did not open.

### Open questions
- None

### Handoff notes for next lane
- F-06 closed by ledger ruling (TC-17).
- Manual checks Q22 to Q24, phone fps and texture memory, Firefox and Safari remain for Virgo's launch step.
