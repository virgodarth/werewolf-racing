## Stage return: WI-20261210-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261210-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-15T09:00:00Z

Re-review at head b369d63 (worktree wi10-int-wt), reading commits 8a91f42, 935f13b, 4da7b8c and the e2e diff since 6622c87. No tests were run. Virgo's 2026-12-11 amendments (rows 29 to 41) override the Brief. RVQ-01 (sleeps in app-start.spec.ts replaced by waits for the countdown digit "2" and for the race clock to read 0:27) and RVQ-02 (`:visible` replaced by `getByTestId('name-tag').and(':not([hidden])')`, the set the in-page counter reads) are closed and have no rows below.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RVQ-03 | S3-medium | e2e/app-setup.spec.ts:6,106-214; app-reveal.spec.ts (about 27 uses of `.card`, `.band`, `.band-head .fchip`); app-start.spec.ts:69-102,136-143; app-stop.spec.ts:76; race-layout.spec.ts (`.ar-progress`, `.ar-course`, `.ar-find-label`) | Partly fixed: 4da7b8c moved app-qa, app-race, app-results, app-finish, app-cycles and app-language to test IDs. The files listed still use class and id selectors, so a restyle can break them. Not a flake source today. | Convert in a follow-up debt item, starting with `.countdown-digit` and `#setup-names`, which several specs share. Not a G3 blocker. | AC-FE-18, 19, 25 |
| RVQ-04 | S4-low | e2e/app-start.spec.ts:44,82-86 | FE8-02 reasoning stands, so this stays S4 (it was never S2). The bounds are measured in the page with `performance.now()`, and the upper bounds leave 500 to 600 ms of slack over the requirement. Widening them would weaken TC-09. | Keep. If it flakes on CI, run these two tests serially rather than widening. | AC-FE-19, AC-FE-27 a |
| RVQ-05 | S3-medium | e2e/arena-overlay.spec.ts (`rowWatch`, AC-FE-12 c test, 15 s window) | The row-41 test needs `faded: true` within 15 s of real time at seed 1, so it passes only if a rank change happens in that window. A pacing change (option D recalibration) could turn it red with no defect. The reduced-motion half is sound. | Drive a known rank change (a seeded harness hook, or poll until the first lead change, then sample). | AC-FE-12 c |
| RVQ-06 | S4-low | e2e/race-layout.spec.ts (V-02 band tests) | New tests have no sleeps, use `expect.poll` and a scaled 4 px margin. They depend on class selectors (see RVQ-03) and on the fixed name `Người chạy 148` from `names(200)`, which is stable. | None beyond RVQ-03. | AC-FE-25 d |
| FE8-04 | S3-medium | e2e/app-cycles.spec.ts TC-13; arena frame loop | Product risk, not a test defect. One run stalled in Finishing after 9 minutes: engine FINISHED but arena frames stopped, no page error, finish beat never fired. Alone it passed (12.4 min, heap ratio 1.013) and again in the full run. Same symptom as FE3-01; the cause was never isolated, so headless rAF throttling versus a real frame-loop stall cannot be told apart. TC-13 caught it, so no test hides it. Not a G3 blocker: it did not reproduce in two later runs and the AC is met. If it recurs on a headed run it becomes S2 and blocks launch. | Carry into the launch checklist: run TC-13 headed on the target browser once; on a recurrence record `__arenaTest.trace().ticks` at the stall. | AC-FE-24 |

Checked, no finding: audit_suite shows no waitForTimeout, no `:visible`, no test.only/skip; no credentials; the Brief's budgets are still asserted.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| commits 8a91f42, 935f13b, 4da7b8c | code | reviewed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| AC-FE-02 tests | `pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts` (wi10-int-wt at b369d63) | 0 | 19 of 19 passed |
| audit_suite | `python3 scripts/audit_suite.py e2e` (wi10-int-wt at b369d63) | 0 | 0 Critical, 0 High, 0 Medium, 0 Low; 21 files |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 | met | `pnpm exec vitest run src/engine/places.test.ts src/engine/winner.test.ts` at b369d63: exit 0, 2 files, 19 tests passed; tests read against (a) to (g): (a) to (f) each have a named test (places.test.ts a, b x2, c, d, e, f; winner.test.ts tie and step cases); (g) is proven by AC-FE-08 d, outside this command, and here only by the lane-order indexing in the (b) and (c) tests |

### Assumptions
- FE-8's full run (112 of 112 at 3ec5712) is taken as reported; I did not re-run it.

### Open questions
- None

### Handoff notes for next lane
- S1/S2 open: 0. Carry RVQ-03 to the debt list, RVQ-05 to the next e2e pass, FE8-04 to the launch checklist (headed TC-13 run).
