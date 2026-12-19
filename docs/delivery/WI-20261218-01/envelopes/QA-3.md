## Stage return: WI-20261218-01/QA attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261218-01-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-19T00:00:00Z

Re-run on `5fbd4a1` as ruled: the AC-DC-01 cases, the install/typecheck/build/unit commands, and the affected specs. No full suite and no timing pair. The rest of attempt 1's results (QA-1.md) stand, because `ec94db8` to `5fbd4a1` changed only comments, docs and QA specs (6 files changed in src, e2e and docs outside the QA folder).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-02 | S4-low | journey-budget.spec.ts | The bound has no headroom: added JS is exactly 64,213 B. It was measured on ec94db8; the later changes are comments only. | Q-102 (b) | AC-FE-06 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA under test: `5fbd4a1` (feat/WI-20261218-01) | ref | production build, vite preview started by Playwright's webServer, Chrome |
| feat/WI-20261218-01-qa, fast-forwarded to 5fbd4a1 plus one commit | ref | holds the re-run results; not pushed or merged |
| docs/delivery/WI-20261218-01/qa/run-report-rerun-5fbd4a1.md | doc | 15 passed, 0 failed |
| docs/delivery/WI-20261218-01/qa/results.json, tc-report/ | doc | updated: 33 of 37 passed; the other 4 are TC-Q16, Q18 (n/a) and TC-Q26, Q27 (not run) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| AC-DC-01 | `doc_audit.py README.md && ! grep -n '4\.2\.1' README.md && grep -q '4\.3\.0' README.md CLAUDE.md context-scan.md && grep -q WI-20261218-01 ADR-001` | 0 | 0 error, 0 warning, 41 info from doc_audit |
| install | `pnpm install --frozen-lockfile` | 0 | ok |
| typecheck | `pnpm typecheck` | 0 | ok |
| build | `pnpm build` | 0 | ok |
| unit | `pnpm test` | 0 | 63 files, 610 tests |
| affected specs | `run_suite.py . --skip-preflight --rerun-failed 1 -- journey-budget audio-budget qa-hide-show qa-handlers arena-race-reset arena-cycles` | 0 | 15 passed, 0 flaky |
| previews | `lsof` on 4173 and 4174 | - | no listeners after the run; no `pkill` used |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | attempt 1 (QA-1.md); unchanged |
| TC-02 | met | `qa-hide-show.spec.ts` and `arena-race-reset.spec.ts` pass on 5fbd4a1 |
| TC-03 | met | install, typecheck and `pnpm test` exit 0 on 5fbd4a1 |
| TC-04 | met | `qa-handlers.spec.ts` and `arena-cycles.spec.ts` pass on 5fbd4a1 |
| TC-05 | met | Re-run on 5fbd4a1: `grep -nE 'sdfShapes:\s*false' src/arena/arena.ts` exit 0 (arena.ts:220) and `grep -nE 'miterLimit:\s*1' src/arena/arena.ts` exit 0 (arena.ts:184, on the `bar` Graphics); the lines moved by one from :219 and :183 because of the comment-only change. Pixels: my stdlib PNG decoder (scratchpad recompute.py, independent of `measure.mjs`) compared RGBA bytes of `evidence/fe/shapes-baseline2-<view>.png` against `shapes-after2-<view>.png`: shadows, ring, trees 1920x1080 and bar 1920x96, 0 differing pixels in all 4 (the PNGs are the FE lane's committed files, unchanged on 5fbd4a1) |
| TC-06 | met | `journey-budget` and `audio-budget` pass on 5fbd4a1 |
| TC-07 | met | attempt 1: recomputed from the JSON, NOT-WORSE PASS; no timing re-run, as ruled |
| TC-08 | met | attempt 1 full suite (237 passed) on ec94db8; the affected specs and unit tests re-pass on 5fbd4a1 |
| TC-09 | met | the AC-DC-01 command exits 0 on 5fbd4a1, doc_audit exit 0 |
| TC-Q25 | met | no 4.2.1 left in README on 5fbd4a1 |

### Assumptions
- The full-suite result of attempt 1 carries over to 5fbd4a1 on the orchestrator's ruling, since only comments, docs and specs changed.
- The previews I started were Playwright's own and exited with the run; none were stopped by name.

### Open questions
- None

### Handoff notes for next lane
- QA-01 from attempt 1 (DC docs unmerged) is closed on 5fbd4a1.
- The last QA commit on feat/WI-20261218-01-qa is bced942 (report files only).
- TC-Q26 (event-laptop tab-switch check) and TC-Q27 (eye check at 4x) remain for Virgo at G4; the first is a post-merge launch check.
