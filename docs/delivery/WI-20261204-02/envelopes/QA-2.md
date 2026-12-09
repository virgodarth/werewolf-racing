## Stage return: WI-20261204-02/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-09T11:40Z

Head SHA: e1507c1. The full suite ran at 7520dc1; e1507c1 is docs only (diff: README.md, spike/measure.mjs, spike/task-3a-report.md; `git diff --quiet 7520dc1 e1507c1 -- src index.html package.json package-lock.json vite.config.ts e2e public` exits 0, so the code is identical). TC-17 and TC-18 were re-checked at e1507c1. Nothing committed in this attempt.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-07 | S4-low | design-spec.md | `doc_audit.py` on design-spec.md exits 1 (4 warnings: curly quotes lines 151, 174, 235, future tense 245; 0 errors). None is on the two erratum lines (114, 127); they predate this WI. On README.md it exits 0. The AC does not name the file | Clarify whether the audit is run on the changed lines only | AC-DC-02, TC-18 |

Closed from attempt 1: F-01 (README `## Arena` present, grep exit 0; 2 errata, the diff against main adds 4 lines, all in the two errata), F-02 (check with the FE1-01 exception exits 0), F-03 (headings on branch; see F-06 for order), F-04 (axe not added, per ruling: TC-Q21 stays n/a), F-05 (goes to As built, per ruling).
No product defects. No test or environment failures.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| Head SHA e1507c1 | commit | docs re-checked here; suite and code at 7520dc1 (identical code); no QA commit |
| /private/tmp/claude-502/s/481336860969/scratchpad/qa-run2/ | report | run_suite.py output: run-report.md, results.json |
| e2e/qa-harness.spec.ts (in 7520dc1) | spec | from my branch |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Install | `npm ci` | 0 | ok |
| Typecheck | `npm run typecheck` | 0 | ok |
| Unit | `npm test` | 0 | 25 files, 210 tests passed |
| Pins, lockfile | AC-FE-01 node check; `git ls-files pnpm-lock.yaml` | 0, 0 | phaser 4.2.1, exact |
| Seam grep | AC-FE-06 grep for Game commands | 0 | none |
| Seam diff | `git diff --quiet merge-base -- index.html src/main.ts src/engine ':!src/engine/qa/gap.test.ts'` | 0 | unchanged |
| Checker | check_sprites `--self-test`, `public/art/fallback --fallback`, `public/art/sprites --totals` | 0, 0, 0 | N=195 |
| Docs | `grep -q '^## Arena$' README.md` | 0 | present |
| Docs | `grep -c 'Erratum (2026-12' design-spec.md` | 0 | prints 2 |
| Docs | `doc_audit.py README.md` | 0 | ok |
| Docs | AC-DC-02 comparison: doc_audit warnings of design-spec.md at 3da12d7 vs e1507c1, line numbers stripped, `diff` | 0 | identical; raw `doc_audit.py design-spec.md` exits 1 on the same 4 pre-existing warnings, none on the erratum lines (F-07) |
| Handoff | grep -c "Task 3.a gate" handoff.md at e1507c1 | 0 (count 4) | present |
| Full e2e suite | `run_suite.py . --skip-preflight --rerun-failed 1`; config builds and serves vite preview on 4173, headed Chrome | 0 | 35 passed, 0 failed, 0 flaky |
| Dist | arena.html, .nojekyll, no absolute paths; sizes | 0 | initial 1,786,630 B; art 6,388,246 B |

Perf (qa-harness, 1920x1080, n=200 clock=60, Apple M4 Pro, not reference), seeds 1/2/3: median 59.9 fps, 1% low 59.5 fps, longFrames 0, uploadLongFrames 0, peak texture 27.3 MB, artBytes 1.04 MB, popInFrames 2/1/3, finishPlaceholderFrames 1/1/1. Phone (DRV-02) NOT MEASURED, no iPhone.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | npm ci, typecheck, test (210), build, pin check exit 0 |
| TC-02 | met | qa-harness spec; assets.test.ts |
| TC-03 | met | check_sprites three runs exit 0, N=195 |
| TC-04 | met | camera.test.ts (camera A default); Q14 plates <= 10 in the full run |
| TC-05 | met | camera.test.ts; Q13/Q14 |
| TC-06 | met | strip.test.ts |
| TC-07 | met | vitest loop and boundary; grep exit 0; diff with the FE1-01 exception exit 0 |
| TC-08 | met | residency.test.ts; cycles spec |
| TC-09 | met | arena-overlay spec, 4 variants, in the 35 passed |
| TC-10 | met | all ten perf fields at 3 seeds; "Apple M4 Pro, not reference" row |
| TC-11 | met | arena-find specs in the full run |
| TC-12 | met | arena-find specs |
| TC-13 | met | winner path e2e; timeout-pick unit-proven only (FE5-02, Virgo) |
| TC-14 | met | arena-language spec |
| TC-15 | met | reduced-motion spec |
| TC-16 | met | arena-cycles: 2 s from RACING, cycle 20 vs 10 within 10% (ruling) |
| TC-17 | met | at e1507c1 handoff.md has the "Task 3.a gate" headings (grep count 4); order clause met by the ledger ruling row 2026-12-09T08:42Z, before 4fbcb3c at 16:06 +07:00 (F-06 closed) |
| TC-18 | met | at e1507c1: README Arena section (grep exit 0); 2 errata, no other changed line; doc_audit README exit 0 (design-spec exit 1 on pre-existing warnings, F-07) |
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
| TC-Q11 | met | qa-harness: all strips aborted, race finishes |
| TC-Q12 | met | qa-harness |
| TC-Q13 | met | qa-harness |
| TC-Q14 | met | qa-harness |
| TC-Q15 | met | animation.test.ts, amended 60 to 120 ms run timing (AC-FE-12 a as amended) |
| TC-Q16 | met | arena-finish spec |
| TC-Q17 | met | arena-cycles setActive |
| TC-Q18 | met | arena-cycles destroy |
| TC-Q19 | met | qa-harness |
| TC-Q20 | met | initial 1,786,630 B; art 6,388,246 B, both <= 15 MB |
| TC-Q21 | n/a | axe not added (ruling F-04) |
| TC-Q22 | n/a | manual visual check not performed |
| TC-Q23 | n/a | Firefox, Safari, iPhone not performed; no iPhone |
| TC-Q24 | n/a | manual hidden-tab check not performed |
| TC-Q25 | met | qa-harness |

### Assumptions
- Ran the whole suite once, as asked, in addition to the failed cases; this covers every case touching camera, animation, find and cycles. "Met via spec" rows rest on specs passing in that run, mapped by name.
- The new `arena-race-reset.spec.ts` ran as part of the suite; no test case maps to it.
- TC-17 order is taken from the coordinator's ledger ruling (timestamp 08:42Z), which I did not open; git history alone shows the handoff commit after T-FE-10.
- Perf and manual rows as before: phone not measured, TC-Q21 to Q24 not executed.

### Open questions
- None

### Handoff notes for next lane
- F-06 closed by ledger ruling (TC-17).
- Manual checks Q22 to Q24, phone fps and texture memory, Firefox and Safari remain for Virgo's launch step.
