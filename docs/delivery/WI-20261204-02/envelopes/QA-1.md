## Stage return: WI-20261204-02/QA attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-09T10:50Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-01 | S2-high | README.md; docs/discovery/werewolf-chase/design/design-spec.md | AC-DC-01 and AC-DC-02 are not delivered on 3da12d7: README has no `## Arena` section (grep exit 1) and design-spec.md has 0 `Erratum (2026-12` lines (expected 2) | DC lane writes both and runs doc_audit.py | AC-DC-01, AC-DC-02, TC-18 |
| F-02 | S3-medium | src/engine/qa/gap.test.ts | AC-FE-06 f check `git diff --quiet $(merge-base) -- index.html src/main.ts src/engine` exits 1: a WI-01 test was edited for the new runtime deps (commit 0c590f4, FE1-01, Virgo-approved). Product code under src/engine is unchanged | Amend AC-FE-06 f to except this test file, or accept the deviation in the gate | AC-FE-06, TC-07 |
| F-03 | S3-medium | handoff.md | "Task 3.a gate" headings exist only in the uncommitted working copy of handoff.md in the main checkout; the feat branch has none, so the TC-17 grep fails and commit-order cannot be checked | Commit handoff.md before merge | AC-FE-10, TC-17 |
| F-04 | S4-low | package.json | `@axe-core/playwright` is not a dependency, so the automated axe scan (TC-Q21) was not run. Not added, per instruction. Contrast is covered by FE's own overlay spec | Add it (exact pin) if an axe scan is wanted, as a decision | NFR-09, TC-Q21 |
| F-05 | S4-low | test-cases.md | Brief AC-FE-14 c says "first cycle"; the orchestrator ruling changed it to cycle 10. TC-16 was executed against the ruling | Brief text to follow the ruling | AC-FE-14 |

Product defects: none beyond the above. Failures are documentation/record gaps (owner DC lane for F-01; FE/orchestrator for F-02, F-03). No test or environment failures.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| QA branch head SHA ed17efb7211552a8316ac52368198662fcdb0cac (branch feat/WI-20261204-02-qa, based on FE 3da12d7) | commit | worktree /private/tmp/claude-502/s/481336860969/scratchpad/wi02-qa-wt |
| e2e/qa-harness.spec.ts (on QA branch) | spec | 12 tests; FE's e2e specs kept unchanged |
| docs/delivery/WI-20261204-02/qa/test-cases.md | doc | 43 cases |
| docs/delivery/WI-20261204-02/qa/tc-report/testcase-report.md, testcase-results.xml, results.json, run-report.md | doc | 36/43 passed |
| /private/tmp/claude-502/s/481336860969/scratchpad/qa-run/ | report | run_suite.py output: run-report.md, results.json |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Install | `npm ci` | 0 | ok |
| Typecheck | `npm run typecheck` | 0 | ok |
| Unit | `npm test` | 0 | 25 files, 199 tests passed |
| Build | `npm run build` (also run by Playwright webServer) | 0 | ok |
| Pins, lockfile | AC-FE-01 node check; `git ls-files pnpm-lock.yaml` empty | 0 | phaser 4.2.1, exact pins |
| Checker | check_sprites --self-test, `public/art/fallback --fallback`, `public/art/sprites --totals` | 0, 0, 0 | N=195 |
| Seam | AC-FE-06 grep for Game commands | 0 | none outside harness/tests |
| Seam | `git diff --quiet merge-base -- index.html src/main.ts src/engine` | 1 | gap.test.ts changed (F-02) |
| Full e2e suite | `run_suite.py . --skip-preflight --rerun-failed 1` (config starts its own vite preview on 4173; headed Chrome via channel chrome) | 0 | 30 passed, 0 failed, 0 flaky |
| Dist checks | arena.html, .nojekyll, no absolute paths; sizes | 0 | initial 1,784,361 B; art 6,388,246 B |
| Docs | README `## Arena` grep; erratum count | 1; count 0 | not delivered (F-01) |
| Handoff | grep "Task 3.a gate" on branch | 1 | F-03 |

Perf (qa-harness, 1920x1080, n=200 clock=60, Apple M4 Pro, not reference): seeds 1/2/3 median 59.9 fps, 1% low 50.8/50.5/50.3, longFrames 0, uploadLongFrames 0, peak texture 27.3 MB, artBytes 1.04 MB, popInFrames 2/1/2, finishPlaceholderFrames 1/1/1. Phone (DRV-02): NOT MEASURED, no iPhone.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | npm ci, typecheck, test, build, pin check all exit 0 |
| TC-02 | met | qa-harness spec; assets.test.ts |
| TC-03 | met | check_sprites three runs exit 0, N=195 |
| TC-04 | met | camera.test.ts (199 unit tests pass); browser plates <= 10 (Q14) |
| TC-05 | met | camera.test.ts; Q13/Q14 |
| TC-06 | met | strip.test.ts |
| TC-07 | not met | git diff on src/engine exits 1 (F-02); other parts met |
| TC-08 | met | residency.test.ts; FE cycles spec |
| TC-09 | met | FE arena-overlay spec, 4 variants |
| TC-10 | met | all ten perf fields at 3 seeds; report row says "not reference" |
| TC-11 | met | FE arena-find specs |
| TC-12 | met | FE arena-find specs |
| TC-13 | met | winner path e2e; timeout-pick cut unit-proven only (unreachable at clock >= 22, FE5-02, Virgo) |
| TC-14 | met | FE arena-language spec |
| TC-15 | met | FE reduced-motion spec |
| TC-16 | met | cycle 20 vs 10 within 10% (ruling, F-05) |
| TC-17 | not met | grep exit 1 on branch (F-03) |
| TC-18 | not met | README no Arena section; 0 errata (F-01) |
| TC-Q01 | met | FE harness range spec |
| TC-Q02 | met | qa-harness |
| TC-Q03 | met | dist checks |
| TC-Q04 | met | FE clock/status specs |
| TC-Q05 | met | FE overlay spec |
| TC-Q06 | met | FE find specs |
| TC-Q07 | met | FE find specs |
| TC-Q08 | met | FE find specs |
| TC-Q09 | met | FE find specs |
| TC-Q10 | met | FE find specs |
| TC-Q11 | met | qa-harness: 195 unique warnings, popIn 0 |
| TC-Q12 | met | qa-harness |
| TC-Q13 | met | qa-harness |
| TC-Q14 | met | qa-harness |
| TC-Q15 | met | animation.test.ts (unit) |
| TC-Q16 | met | FE finish spec |
| TC-Q17 | met | FE cycles spec |
| TC-Q18 | met | FE cycles spec |
| TC-Q19 | met | qa-harness |
| TC-Q20 | met | sizes <= 15 MB each |
| TC-Q21 | n/a | blocked: axe not a dependency (F-04) |
| TC-Q22 | n/a | manual visual check not performed |
| TC-Q23 | n/a | Firefox/Safari/iPhone not performed; no iPhone |
| TC-Q24 | n/a | manual hidden-tab check not performed |
| TC-Q25 | met | qa-harness |

### Assumptions
- Ran the suite from the repo root (run_suite.py needs the project dir, not `e2e`) with --skip-preflight, because the Playwright config starts its own preview server on 4173.
- "Met via FE spec" rows rest on FE's specs having passed in the full run, mapped by test name; I did not re-read each FE assertion.
- My drafted Part 1 specs were replaced by the non-clashing e2e/qa-harness.spec.ts, adapted to FE's harness (default lang en, harness-status).
- Reference docs opened: none beyond the prompt's.

### Open questions
- Is a missing README/design-spec erratum (F-01) expected to land after QA, from the DC lane, or is it a miss? Verdict stays FAIL until it lands.
- Accept the gap.test.ts edit as an AC-FE-06 f exception? (F-02)

### Handoff notes for next lane
- Re-run on a re-request: TC-07, TC-17, TC-18 only.
- Manual checks (Q22 to Q24, phone fps/texture, Firefox/Safari) remain for Virgo's launch step.
