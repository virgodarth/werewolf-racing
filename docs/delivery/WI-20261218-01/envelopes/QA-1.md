## Stage return: WI-20261218-01/QA attempt 1

**Verdict:** NEEDS-DECISION
**Brief:** SB-WI-20261218-01-v2 (the slice said v1; the repo holds v2, accepted, which governs AC-FE-06 b and AC-FE-08 a) · **Skill:** playwright-qa-agent · **Date:** 2026-12-19T00:00:00Z

TC-01 to TC-08 are met on `ec94db8`. TC-09 is not met on that head: the DC docs are on `feat/WI-20261218-01-dc` (e7972f3), not merged into it. Merge DC and re-run TC-09; no other re-run is needed.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-01 | S2-high | README.md:34 and CLAUDE.md, context-scan.md, ADR-001 on `ec94db8` | The DC lane's doc changes are not in the merged head. README still says phaser 4.2.1, so AC-DC-01's `! grep '4\.2\.1' README.md` exits 1 on this head. Run against `git show e7972f3:<file>` instead: 0 hits for 4.2.1 in README, 4.3.0 present in README, CLAUDE.md and context-scan.md, ADR-001 cites WI-20261218-01. | Merge `feat/WI-20261218-01-dc` into `feat/WI-20261218-01`, then re-run TC-09 on the new head. | AC-DC-01, TC-09, TC-Q25 |
| QA-02 | S4-low | journey-budget.spec.ts, Brief v2 | Added JS is 64,213 B, exactly at the bound (spec bound 64,213 B; the Brief's "62.7 KB" is read as 64,213 B, ruling in the run ledger). Zero headroom. | None for this item; Q-102 (b) records a new base at merge. | AC-FE-06, TC-06 |
| QA-03 | S4-low | full suite | 1 test skipped: `app-perf.spec.ts:17` TC-17, gated by `PERF=1`. It was skipped in the FE lane's run too. | None. | AC-FE-08 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| head SHA under test: `ec94db8` (feat/WI-20261218-01) | ref | production build, vite preview, Chrome 159.0.8154.112, reference Mac |
| feat/WI-20261218-01-qa @ aacf85e (cut from ec94db8) | ref | lane branch, not merged or pushed; worktree `.claude/worktrees/wi-20261218-01-qa` |
| e2e/qa-hide-show.spec.ts, e2e/qa-handlers.spec.ts | spec | TC-02, TC-Q01 to Q04, Q28; TC-04, TC-Q08 |
| docs/delivery/WI-20261218-01/qa/test-cases.md | doc | 9 Brief cases and 28 TC-Q cases |
| docs/delivery/WI-20261218-01/qa/results.json, tc-report/testcase-report.md, tc-report/testcase-results.xml | doc | testcase_report.py: 31 of 37 passed; the other 6 are TC-09, TC-Q25 to Q27 (blocked) and TC-Q16, TC-Q18 (n/a) |
| docs/delivery/WI-20261218-01/qa/run-report.md, junit.xml | doc | full suite: 237 passed, 0 failed, 0 flaky, 1 skipped |
| docs/delivery/WI-20261218-01/qa/specs/ | spec | the Part 1 drafts, copied to the new folder |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| install | `pnpm install --frozen-lockfile` | 0 | ok |
| typecheck | `pnpm typecheck` | 0 | ok |
| build | `pnpm build` | 0 | ok |
| unit | `pnpm test` | 0 | 63 files, 610 tests |
| affected specs first | `run_suite.py . --skip-preflight -- qa-hide-show qa-handlers arena-race-reset arena-cycles journey-budget audio-budget` | 0 | 15 passed |
| whole suite | `run_suite.py . --skip-preflight --rerun-failed 1 --timeout 9000` (config starts its own `vite preview` on 4173 and 4174) | 0 | 237 passed, 1 skipped, 0 flaky |
| audit | `audit_project.py .` | 0 | no findings |
| engine/app guard | `git diff --exit-code 3b4f32c -- src/engine src/app ':!src/engine/qa/gap.test.ts'` | 0 | only the one-line pin change in gap.test.ts |
| baseline equals 3b4f32c | `git diff --exit-code 3b4f32c 675120a -- src e2e package.json pnpm-lock.yaml` | 0 | baseline2 head is clean |
| after head | `git diff --exit-code 3b4f32c b629bdb -- src/app src/engine ':!src/engine/qa/gap.test.ts'` | 0 | ok; b629bdb to ec94db8 has no src, e2e, package.json or lock change |
| journey folder | `git diff --exit-code 7e9c106 -- docs/delivery/WI-20261211-01` | 0 | unchanged |
| bundle grep | `grep window.on(blur\|focus)= phaser.esm.js` and `grep onblur\|onfocus src/arena/arena.ts` | 1, 1 | 0 hits each, as required; the file exists |
| levers | grep `sdfShapes: false` (arena.ts:219), `miterLimit: 1` (arena.ts:183, on `bar`) | 0 | present |
| docs (DC branch) | `git show e7972f3:<file>` greps | 0 | met there; not met on ec94db8 (QA-01) |
| docs (merged head) | `grep -n '4\.2\.1' README.md` | 0 (hit at :34) | not met |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | `3b4f32c` equals `675120a` in src, e2e, package.json and lock (exit 0). Journey folder is unchanged against `7e9c106` (exit 0), per the orchestrator's ruling. `measure-baseline2.json` has 12 races, 4 views all stable, Chrome 159.0.8154.112, boot time, and base 8c2f911 at 411,341 B. I did not re-run `measure.mjs`, as instructed. The first baseline run was superseded by baseline2. |
| TC-02 | met | `qa-hide-show.spec.ts` and `arena-race-reset.spec.ts` pass. Counters go 0,0,0,0 to 1,1,1,1; `phaserLoopRunning` stays false and `ticks` advance at every step; `setActive(false)` adds 0 draws over 60 frames; 0 page errors. |
| TC-03 | met | `"phaser": "4.3.0"` exact; frozen install, typecheck and `pnpm test` exit 0; no `@ts-ignore`, `@ts-expect-error`, `: any` or `as any` in the added src lines; the only lockfile edits are phaser's specifier, version and snapshot lines. |
| TC-04 | met | `qa-handlers.spec.ts` and `arena-cycles.spec.ts` pass: handlers are the same functions (identity check) after destroy, after remount and destroy. Both greps find 0. |
| TC-05 | met | Greps present. I decoded the 8 PNGs with my own stdlib PNG reader and compared RGBA bytes: shadows, ring, trees and bar are 0 px each. |
| TC-06 | met | `journey-budget` and `audio-budget` pass in the full suite. My gzip sum is 475,554 B, which is +64,213 B over 411,341 B, equal to the bound (QA-02). |
| TC-07 | met | From the two JSON files, not from `measure.mjs`: same Chrome and boot time. A-460 min median 120.5, min 1% low 106.4, texture 54.4 MB. A-461 passes in all 4 settings (lowest after 1% low 106.4 against a bound of 104.5). A-462 gives 0 windows at or above 33 ms, longest run 0, worst 16.3 ms (baseline 1, 1 and 58.4). Report line is `NOT-WORSE: PASS`. |
| TC-08 | met | Full suite 237 passed, 0 failed, 1 skipped (QA-03); `audit_project.py` exit 0; engine and app diff clean. The named guards (`journey-follow`, `audio-unlock`, `arena-cycles`, `arena-race-reset`, `app-cycles`, `journey-scenery`, `race-layout`, `journey-budget`, `audio-budget`) all pass in that run, along with `src/app/audio/unlock.test.ts` in `pnpm test`. |
| TC-09 | not met | `ec94db8` still shows 4.2.1 in README:34 (QA-01). Met on DC branch e7972f3 by `git show` greps. `doc_audit.py` not run: the technical-writer script path was not given. |
| TC-Q01 to Q04, Q28 | met | `qa-hide-show.spec.ts`. |
| TC-Q05 to Q15, Q17, Q19 to Q23 | met | See `qa/results.json` and `qa/tc-report`. |
| TC-Q24 | met | `arena-overlay.spec.ts` (WEBGL_UNAVAILABLE) passes in the full suite; no dedicated spec written. |
| TC-Q08 | met | `qa-handlers.spec.ts`. |
| TC-Q16, TC-Q18 | n/a | Same sitting, and the verdict is PASS. |
| TC-Q25 | not met | Same as TC-09. |
| TC-Q26 | not run | Event-laptop launch check, after merge. |
| TC-Q27 | not run | No eyeball 4x pair; 0 differing pixels stands in. |

### Assumptions
- Brief v2 governs (bound 64,213 B; the one-line `gap.test.ts` exception), not the v1 slice in the prompt.
- The playwright config starts its own vite preview on 4173 and 4174, so I ran `run_suite.py --skip-preflight` with no `--base-url`. My first full run died at my own too-short 3000 s timeout; the suite takes about 90 minutes. A second run was blocked by two orphan previews from the first run, which I killed (both in my worktree); I then re-ran and it passed. I also ran `pkill -f "vite preview"` once, which could have hit another worktree's preview; I saw no sign of that.
- My two specs duplicate coverage the FE lane already added to `arena-race-reset.spec.ts` and `arena-cycles.spec.ts`. They are kept as independent QA specs under `e2e/qa-*.spec.ts` and add the counters-start-at-0 check, the override cleanup and the storage check.
- Gap rulings G1 to G11 were applied as sent in the Part 2 message; I did not re-read them, and I read the A-462 run-length rule over the whole race.
- Part 2 used the FE lane's measurement files (`measure-baseline2*`, `measure-after2*`, `evidence/fe/shapes-*2-*.png`) as instructed; no new timing pair. Reduced-motion and `viewAt` settings are recorded by `measure.mjs`, which I did not re-read.
- Preview servers on 4173 and 4174 are stopped (no listeners remain).

### Open questions
- QA-01: merge the DC branch into `feat/WI-20261218-01`, then re-run the AC-DC-01 command line on that head, with `doc_audit.py` (I need its path). Is that the intended order?

### Handoff notes for next lane
- None. The suite is green on `ec94db8`; only TC-09 depends on the DC merge.
