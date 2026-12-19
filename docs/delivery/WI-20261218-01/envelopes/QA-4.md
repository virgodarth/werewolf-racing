## Stage return: WI-20261218-01/QA attempt 4

**Verdict:** PASS
**Brief:** SB-WI-20261218-01-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-19T00:00:00Z

Confirmation on `cc15a27` (feature head after the QA report merge), carrying attempt 3's results. Attempt 3 was a re-run on `5fbd4a1` as ruled: the AC-DC-01 cases, the install/typecheck/build/unit commands, and the affected specs. No full suite and no timing pair. The rest of attempt 1's results (QA-1.md) stand, because `ec94db8` to `5fbd4a1` changed only comments, docs and QA specs (6 files changed in src, e2e and docs outside the QA folder).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-02 | S4-low | journey-budget.spec.ts | The bound has no headroom: added JS is exactly 64,213 B. It was measured on ec94db8; the later changes are comments only. | Q-102 (b) | AC-FE-06 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA under test: `cc15a27` (feat/WI-20261218-01); results from `5fbd4a1` carried forward | ref | production build, vite preview started by Playwright's webServer, Chrome |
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

### Confirmation on cc15a27
| Check | Command | Exit code | Result |
|---|---|---|---|
| only QA files changed | `git diff --stat 5fbd4a1 cc15a27` | 0 | 4 files, all under docs/delivery/WI-20261218-01/qa/ (results.json, run-report-rerun-5fbd4a1.md, tc-report/testcase-report.md, testcase-results.xml) |
| code unchanged | `git diff --exit-code 5fbd4a1 cc15a27 -- src e2e package.json pnpm-lock.yaml` | 0 | no difference |
| typecheck | `pnpm typecheck` | 0 | ok |
| unit | `pnpm test` | 0 | 63 files, 610 tests |
| AC-DC-01 | `doc_audit.py README.md && ! grep -n '4\.2\.1' README.md && grep -q 4.3.0 README.md CLAUDE.md context-scan.md && grep -q WI-20261218-01 ADR-001` | 0 | met |

No specs, previews or commits in this attempt. Nothing is running.

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | attempt 1: `git diff --exit-code 3b4f32c 675120a -- src e2e package.json pnpm-lock.yaml` exit 0; `git diff --exit-code 7e9c106 -- docs/delivery/WI-20261211-01` exit 0; `spike/measure-baseline2.json` has 12 races, 4 stable views, Chrome 159.0.8154.112 |
| TC-02 | met | `qa-hide-show.spec.ts` and `arena-race-reset.spec.ts` pass on 5fbd4a1 |
| TC-03 | met | install, typecheck and `pnpm test` exit 0 on 5fbd4a1; typecheck and `pnpm test` (610 tests) exit 0 again on cc15a27, with src, e2e, package.json and lock identical (diff exit 0) |
| TC-04 | met | `qa-handlers.spec.ts` and `arena-cycles.spec.ts` pass on 5fbd4a1 |
| TC-05 | met | Re-run on 5fbd4a1: `grep -nE 'sdfShapes:\s*false' src/arena/arena.ts` exit 0 (arena.ts:220) and `grep -nE 'miterLimit:\s*1' src/arena/arena.ts` exit 0 (arena.ts:184, on the `bar` Graphics); the lines moved by one from :219 and :183 because of the comment-only change. Pixels: my stdlib PNG decoder (scratchpad recompute.py, independent of `measure.mjs`) compared RGBA bytes of `evidence/fe/shapes-baseline2-<view>.png` against `shapes-after2-<view>.png`: shadows, ring, trees 1920x1080 and bar 1920x96, 0 differing pixels in all 4 (the PNGs are the FE lane's committed files, unchanged on 5fbd4a1) |
| TC-06 | met | `journey-budget` and `audio-budget` pass on 5fbd4a1 |
| TC-07 | met | attempt 1: my own script over `spike/measure-baseline2.json` and `measure-after2.json` (recompute.py and an inline check) recomputed from the JSON, NOT-WORSE PASS; no timing re-run, as ruled |
| TC-08 | met | attempt 1 full suite (237 passed) on ec94db8; the affected specs and unit tests re-pass on 5fbd4a1 |
| TC-09 | met | the AC-DC-01 command line exits 0 on cc15a27 (and on 5fbd4a1), doc_audit exit 0 |
| TC-Q25 | met | `! grep -n '4\.2\.1' README.md` exits 0 on cc15a27 |

### Assumptions
- The full-suite result of attempt 1 carries over to 5fbd4a1 on the orchestrator's ruling, since only comments, docs and specs changed.
- The previews I started were Playwright's own and exited with the run; none were stopped by name.

### Open questions
- None

### Handoff notes for next lane
- QA-01 from attempt 1 (DC docs unmerged) is closed on 5fbd4a1.
- The last QA commit before the merge on feat/WI-20261218-01-qa is bced942 (report files only).
- TC-Q26 (event-laptop tab-switch check) and TC-Q27 (eye check at 4x) remain for Virgo at G4; the first is a post-merge launch check.
