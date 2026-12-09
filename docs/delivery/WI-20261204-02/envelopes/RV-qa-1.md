## Stage return: WI-20261204-02/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-02-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-09T11:00Z

Review of the e2e diff (5 specs, `playwright.config.ts`). 9 fixed sleeps (audit High) and several spec gaps. No credentials, no data created through the UI (the suite only reads the harness page, so run-id teardown does not apply), no plan files (this is a component suite, not a journey suite; not required by the Brief). The suite passes in the lane's own runs; the findings are about flake risk and ACs not fully proven.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-01 | S2-high | arena-overlay.spec.ts:78; arena-finish.spec.ts:30; arena-find.spec.ts:97,100 | `waitForTimeout` used to wait for a state (race progress 3 s; defeat reaching frame 7 after 1100 ms; find cut still holding after 2 s). Audit rule `wait-for-timeout`, High. 1100 ms vs an 8 x 120 ms animation (960 ms) leaves 140 ms slack on a loaded Mac. | overlay:78: `expect.poll` until the leaderboard shows more than 0 rank movement or `plates` reaches its racing value. finish:30: `await expect.poll(() => shown non-winner frames).toEqual(all 7)`. find:97,100: replace with `expect.poll(...)` on `focusName` plus the `aria-pressed` state until a fixed deadline, or assert from the harness trace clock instead of wall time. | AC-FE-08, AC-FE-12 b, AC-FE-11 b |
| QA-02 | S2-high | arena-cycles.spec.ts:16,58; arena-finish.spec.ts:34,51,54 | Same rule, "nothing changes" checks (draws stay equal, ticks stay equal, exactly one onFinishShown, frame 0 held). A fixed sleep proves absence only for that window and fails the audit. | Keep the intent but sample with `expect.poll` over a bounded window, or read a counter from `__arenaTest.trace()` that the harness increments on every drawn frame and every onFinishShown, then assert the counter after the race has been in the end state for N engine ticks (tick count is already exposed). Remove the reduced-motion loop's `waitForTimeout(150)` by polling `trace().ticks`. | AC-FE-14 a,d; AC-FE-12 d,e |
| QA-03 | S3-medium | arena-cycles.spec.ts:37 | `expect(await page.locator('canvas').count()).toBe(1)` checks once, no retry (audit `non-retrying-assertion`). | `await expect(page.locator('canvas')).toHaveCount(1)`. | AC-FE-14 b |
| QA-04 | S3-medium | arena-find.spec.ts:36-37 | `held = Date.now() - t0` is taken after the earlier assertions and must exceed 2000 ms of a 3000 ms cut. If those assertions plus a screenshot take over 1 s, the test fails with no defect. | Record `t0` immediately before the `fill`, assert `held >= 3000` and `< 4500` (the cut is 3,000 ms wall clock), or read the cut start from the harness trace. | AC-FE-11 b |
| QA-05 | S3-medium | arena-find.spec.ts:46-47 | Misunderstood: AC-FE-11 a says several matches are listed in rank order. The test sorts `listed` and compares to a sorted list, so rank order is never checked; the only rank-order proof is in vitest (`find.test.ts`), which is not part of this e2e. | Assert the displayed order against the leaderboard/rank order from the harness (`__arenaTest` rank of each lane), not a sorted copy. | AC-FE-11 a |
| QA-06 | S3-medium | arena-finish.spec.ts:44-57 | AC-FE-12 e says camera moves are cuts under prefers-reduced-motion; the test only checks frames hold at 0. Camera cut is not asserted. Also AC-FE-12 a (150 ms idle, 80 ms run) is checked by animation name only, not timing. | Add a reduced-motion assertion that the lead plate / stage offset jumps (e.g. trace camera mode or two samples with no intermediate x) and a frame-interval check from the trace, or state in the Brief that vitest owns them. | AC-FE-12 a,e |
| QA-07 | S3-medium | arena-cycles.spec.ts (b test) | AC-FE-14 b requires reuse of "pooled sprites and resident textures". The test proves one arena instance, one canvas and non-zero resident strips, not that sprites are pooled. The heap bound changed from cycle 1 to cycle 10 (Virgo, 2026-12-09, FE5-01; recorded in handoff.md, so accepted) but the Brief AC text still says first cycle. | Expose a pool-created counter in `__arenaTest.created` and assert it does not grow after cycle 1. Update the Brief's AC-FE-14 c wording to the amended rule. | AC-FE-14 b,c |
| QA-08 | S3-medium | arena-overlay.spec.ts:24,86; arena-find.spec.ts:13; arena-cycles.spec.ts:19,40; arena-finish; arena-language.spec.ts | Locator rule: many selectors are CSS classes (`.ar-root`, `.ar-name`, `.ar-rank`, `.ar-row-rank`, `.ar-row-name`, `.ar-stage`, `canvas`, `#harness`, `ol >` child) rather than test IDs. A class rename breaks 20+ assertions. | Add `data-testid` for the root, stage, rank, name and row rank and use `getByTestId`; keep the class selectors only inside `page.evaluate` measurements. | all |
| QA-09 | S3-medium | playwright.config.ts:5-14 | No `retries`, `trace`, `screenshot` or JUnit reporter, and no `forbidOnly`. The Brief's QA lane wants run report, JUnit and traces; a failure here leaves only a list line. A 200-runner heap test with no retry or trace is hard to triage. | Add `forbidOnly: !!process.env.CI`, `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`, `reporter: [['list'], ['junit', { outputFile: 'e2e-results/junit.xml' }]]`. | QA lane |
| QA-10 | S4-low | arena-overlay.spec.ts:30-39 | Contrast check ignores text alpha and only walks `backgroundColor`, so text over the canvas or a gradient is judged against white. The spec states the rule (nearest opaque background), so it matches the Brief. | Note the limit in a comment; check the canvas-overlap case by eye at the gate. | AC-FE-08 e |
| QA-11 | S4-low | arena-cycles.spec.ts:44 | Heap ratio is one sample per run. Recorded ratios 0.974 to 1.003 leave 10% headroom, fine now. | Log ratio to the run report; if it flakes, take the median of cycles 18 to 20. | AC-FE-14 c |
| QA-12 | S4-low | e2e/ (all) | Pre-existing/process: no `specs/*.md` plans. Not required for a component suite; AC tags in file headers serve as the trace. | None needed. | n/a |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-02/review/qa.diff | diff | reviewed |
| /private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt/e2e | code | audited at 3da12d7 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_suite.py | `python3 <skill>/scripts/audit_suite.py /private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt/e2e` | 1 | 5 files, High 9 (all `wait-for-timeout`), Medium 1 (`non-retrying-assertion`) |
| Credentials, UI data creation, run-id teardown | read of diff | n/a | none found; no data created; teardown not applicable |
| Budgets (200 ms language swap, 1:00 clock, 1,500 ms onFinishShown, 48/12/13 px, 4.5:1) | read of diff vs Brief | n/a | match the Brief |
| Suite re-run | not run | n/a | per instructions |

### Acceptance criteria status
| AC | Status |
|---|---|
| AC-FE-08 | Covered; QA-01 sleep at line 78, QA-08 locators |
| AC-FE-11 | Covered except rank order of several matches (QA-05); timing flake (QA-04) |
| AC-FE-12 | a, b, d covered; timing of a and cut of e not proven here (QA-06); c proven in vitest per the file header |
| AC-FE-13 | Proven |
| AC-FE-14 | a, c, d covered; b partly (QA-07) |

### Assumptions
- The amended AC-FE-14 c (cycle 20 vs cycle 10) is accepted by Virgo per handoff.md and the FE envelope; I did not re-read handoff.md.
- Vitest files (find.test.ts, animation.test.ts) cover the unit halves of AC-FE-11 and AC-FE-12 as the Brief says; not reviewed here.
- CodeGraph impact was unavailable (qa.impact.md lists only the changed files).

### Open questions
- None

### Handoff notes for next lane
- Fix QA-01 and QA-02 (audit exit 1) and QA-03; then re-run `audit_suite.py` and the five specs once. QA-04 to QA-09 are S3 and can be batched in the same pass.
