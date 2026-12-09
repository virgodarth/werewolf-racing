## Stage return: WI-20261204-02/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-09T13:00Z

Re-review of `e2e/` and `playwright.config.ts` at 7520dc1 after fix round 1. `audit_suite.py` now reports 0 findings on 8 files (was High 9, Medium 1). QA-01 to QA-09 are fixed; QA-10 and QA-11 stay open as S4 notes; QA-12 needs no action. No S1/S2 open.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| QA-10 | S4-low | e2e/arena-overlay.spec.ts:21-22 | Still open. The contrast check still skips non-opaque backgrounds and text alpha, and no comment states the limit. | One-line comment; judge text over the canvas by eye at the gate. | AC-FE-08 e |
| QA-11 | S4-low | e2e/arena-cycles.spec.ts:47 | Still open. Heap check is one sample of cycle 20 against cycle 10. Recent ratios 0.978 to 1.003, so 10% headroom holds. | If it flakes, use the median of cycles 18 to 20. | AC-FE-14 c |
| QA-13 | S4-low | e2e/arena-finish.spec.ts (reduced motion) | New note. The reduced-motion cut is proved by "x moves under 20 px over 2 frames", a loose bound. It would still catch a pan across the stage (hundreds of px). | None needed; tighten if a slow pan is ever introduced. | AC-FE-12 e |

### Status of round-1 findings
| ID | Status | Evidence |
|---|---|---|
| QA-01 | Fixed | No `waitForTimeout` left; helpers.ts `waitFrames` and `expect.poll` used; audit clean |
| QA-02 | Fixed | "Nothing changes" windows measured in frames (`waitFrames(30)`), plus a GL draw counter (`countGlDraws`) proving no canvas render while inactive |
| QA-03 | Fixed | cycles:39 `toHaveCount(1)` |
| QA-04 | Fixed | find: cut timed in the page from release to re-press, asserted 2980 to 3300 ms |
| QA-05 | Fixed | find: `data-rank` of listed results asserted ascending |
| QA-06 | Fixed | finish: idle 135-165 ms and run 55-125 ms measured from sampled frames; reduced-motion cut asserted (see QA-13) |
| QA-07 | Fixed | cycles:40 `spritesCreated` is 10 after 20 races; AC-FE-14 c wording is Virgo's recorded amendment |
| QA-08 | Fixed | Selectors are test IDs (`arena-root`, `arena-stage`, `caption-*`, `find-*`); the remaining `querySelector` calls are inside `page.evaluate` and use test IDs or `[role=timer]` |
| QA-09 | Fixed | config: `forbidOnly`, `retries` 1 on CI, JUnit reporter, `trace: retain-on-failure`, `screenshot: only-on-failure` |
| QA-10 | Open (S4) | see above |
| QA-11 | Open (S4) | see above |
| QA-12 | No action | component suite, no plans required |

New file `qa-harness.spec.ts` (8 tests) and `arena-race-reset.spec.ts` read: test IDs or `canvas` counts, web-first assertions, no credentials, no data created, no sleeps.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261204-02/review/round1-delta.diff | diff | e2e/ and config parts read |
| /private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt/e2e | code | audited at 7520dc1 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_suite.py | `python3 <skill>/scripts/audit_suite.py /private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt/e2e` | 0 | 8 files, 0 findings |
| Suite re-run | not run | n/a | per instructions; FE-7 reports a full e2e run with heap ratio 1.001 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-08 | met | e2e half; unit half rests on vitest, not reviewed here |
| AC-FE-11 | met | e2e half; unit half rests on vitest, not reviewed here |
| AC-FE-12 | met | e2e half; unit half rests on vitest, not reviewed here |
| AC-FE-13 | met | e2e half; unit half rests on vitest, not reviewed here |
| AC-FE-14 | met | e2e half; unit half rests on vitest, not reviewed here |
| AC-FE-01 | n/a | outside the e2e diff |
| AC-FE-02 | n/a | outside the e2e diff |
| AC-FE-03 | n/a | outside the e2e diff |
| AC-FE-04 | n/a | outside the e2e diff |
| AC-FE-05 | n/a | outside the e2e diff |
| AC-FE-06 | n/a | outside the e2e diff |
| AC-FE-07 | n/a | outside the e2e diff |
| AC-FE-09 | n/a | outside the e2e diff |
| AC-FE-10 | n/a | outside the e2e diff |

### Assumptions
- The suite passes as the FE lane reports; I did not run it. Head 7520dc1 is a merge of 4984e77, which FE-7 describes.

### Open questions
- None

### Handoff notes for next lane
- QA-10, QA-11, QA-13 are S4 notes and do not block.
