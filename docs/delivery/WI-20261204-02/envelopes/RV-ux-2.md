## Stage return: WI-20261204-02/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-09T12:43Z

Scope: re-review at 7520dc1 of my attempt-1 findings (RV-UX-01 and 04 to 11) and of the new natural movement, from `review/round1-delta.diff`, `overlay.ts`, `arena.css`, `animation.ts` (Motion), `arena.ts` (draw), `FE-7.md` and the retaken screenshots in `evidence/fe/`. **Not rendered by me:** the worktree has no `node_modules` and I did not run `npm ci`; visual checks are the lane's new screenshots (`find-success-cut`, `find-success-many` not re-opened, `arena-stage-success-finish`, `arena-stage-success-en`, `arena-stage-loading-countdown`), marked "seen, not rendered by RV". No keyboard walk, axe or screen reader.

### Round 1 findings, one by one
- **RV-UX-01 (was S2): fixed.** `.ar-find-live:empty { display:none }` is gone (`arena.css`, replaced by a comment), and `e2e/arena-find.spec.ts:45` now asserts the region's computed `display` is not `none`. An empty block has no height, so nothing shows when it is empty.
- **RV-UX-02: closed by Virgo's ruling** (rail only, no chip over heads). Spec DA-05 should get an erratum in the DC lane.
- **RV-UX-03: closed by Virgo's ruling** (the 3-2-1 overlay moves to WI-03).
- **RV-UX-04: fixed in part, remainder accepted.** The listbox is named (`aria-labelledby` the visible label, asserted by `getByRole('listbox', { name: 'Tìm tên' })`, e2e line 80) and the input has `aria-autocomplete="list"`. The list stays above the field. I accept the ruling: the field ends at stage y 626, 94 px of stage remain, ten options need about 300 px, and the only other fix is to move the whole find band up and break the spec's band layout. The cost is that the list covers caption plates 1 to 3 while the host picks, which lasts a few seconds. Please record "opens above the field" in the spec's Find paragraph.
- **RV-UX-05: fixed.** The faction name is now visually hidden text inside `.ar-fac` (`.ar-sr-only`), the symbol stays `aria-hidden`, and `title` is gone.
- **RV-UX-06: fixed.** `.ar-ends` and `.ar-find-live` moved to `top: 698px`, the legend to `top: 594px` on the Find row. In `find-success-cut.png` the pin label sits above "Xuất phát" with a clear gap, and in `arena-stage-success-finish.png` the bracket and "Đích" no longer touch. English labels fit on the Find row (`arena-stage-success-en.png`: Follow leader ends near stage x 797, the legend starts near 973).
- **RV-UX-07: fixed in part, still open as S4** (see the findings table).
- **RV-UX-08: fixed.** `clockText` pads minutes ("00:42", "15:00"); the unit test is updated and the screenshots show it.
- **RV-UX-09: fixed.** `aria-label` on the leaderboard and the caption rail, `role="status"` on the status chip, `aria-current` on the focused plate; Escape and arrows are ignored while Find is disabled. The optional "reason for disabled" text was not added; I withdraw it.
- **RV-UX-10: fixed.** `maxLength = 40` on the input.
- **RV-UX-11: unchanged, still S4** for WI-05.

### New motion (Virgo, "Overlap and natural movement")
Checked in `animation.ts` `Motion` and `arena.ts` `draw`; no AC or spec line forbids it, and the Brief's section 8 has no row for it.
- Reduced motion (WCAG 2.3.3 intent, spec Accessibility): x snaps to its target (`m.x = d.x` when `opts.reduced`), frame is 0, bob is 0, and cuts stay cuts. `arena-finish.spec.ts:81-88` asserts frame 0 and `bob === 0` with `emulateMedia({ reducedMotion: 'reduce' })`. Fine.
- Cuts are never eased (`cut` snaps), so the 3 s Find cut still reads as a cut.
- No randomness and no speed of its own: lane phase is `(lane*3) % 8`, leg speed comes from engine position deltas, and the clamp keeps a runner from being drawn ahead of the one ranked above. R-001 and R-003 are not touched.
- Bob is at most 3 px at 1.0x, only while running, so it adds no flashing. Leg frame time 60 to 120 ms is slower than the 2.3.1 threshold would need to worry about.
- The 400 ms ease-out camera pan in the spec's motion token is still not built (cuts only), as I accepted at attempt 1.
- Seen in the new shots: with camera A the pack stacks almost on one spot early in the race (`arena-stage-success-en.png`, `find-success-cut.png`: five runners in one column). That is the free overlap Virgo chose, and the rail names every runner, so it is a legibility cost, not a defect (S4 below).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-UX-07 | S4-low | `src/arena/overlay.ts` constructor (`document.fonts?.ready.then`) and `fitListName` | Owner FE. The font re-fit hook is probably a no-op. `document.fonts.ready` is already resolved when the overlay is built (no face is loading until text is laid out), so the callback clears the board key before the first fit, and the fit that follows can still run on fallback metrics. The risk is small: the arena is hidden until WI-03 shows it, `fitListName` retries while the width is 0, and Setup will already have loaded the faces. I did not reproduce it | Use `document.fonts.load('600 15px "Be Vietnam Pro"', 'ễ')` and then clear the key, or give `.ar-row-name` `overflow-wrap:anywhere` as a base so a late swap wraps instead of spilling | AC-FE-08 c, R-010 |
| RV-UX-12 | S4-low | camera A with free overlap (Virgo's ruling), `arena-stage-success-en.png`, `find-success-cut.png` | Owner Virgo, no fix needed. In the first seconds the ten drawn runners stand on one spot (x within a few px), so the characters hide each other and only the rail identifies them; the pack opens up as positions diverge. Recorded as a known trade-off of camera A | None. If it reads badly in Task 3.a on the phone, revisit B (minimum gap) | FR-16, NFR-15 |
| RV-UX-11 | S4-low | `arena.ts` `fit()`, spec DA-01 | Owner WI-05. Unchanged from attempt 1: the stage scales to the window, so browser zoom does not enlarge text (1.4.4), and there is no 320 px reflow (1.4.10); deferred by Brief A-112 | Carry into WI-05's 360 px work | 1.4.4, 1.4.10 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `evidence/fe/*.png` (five named above) | screenshot | The lane's retake on camera A and natural movement, seen by RV, not re-rendered |
| `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-02-20261209T0502/RV-ux-2.md` | envelope | This file |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Delta read | read of `round1-delta.diff` UI files (`overlay.ts`, `arena.css`, `animation.ts`, `arena.ts`, `strings.test.ts`) and `FE-7.md` | n/a | Findings above |
| Spot greps in the review worktree | grep of `e2e/arena-find.spec.ts`, `arena-finish.spec.ts`, `placeholder.ts` at 7520dc1 | 0 | The live-region display assertion (line 45), the named listbox (line 80), `aria-hidden` on the symbol svg and the reduced-motion bob and frame assertions exist |
| App render, keyboard walk, axe, screen reader | not run | n/a | not rendered: no `node_modules` in the review worktree |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | n/a | Not a UI AC; not reviewed by RV-ux |
| AC-FE-02 | n/a | Not a UI AC; not reviewed by RV-ux |
| AC-FE-03 | n/a | Not a UI AC; not reviewed by RV-ux |
| AC-FE-04 | n/a | Camera plan; not reviewed by RV-ux (rank chip over heads dropped by Virgo, RV-UX-02) |
| AC-FE-05 | n/a | Strip drawing; the pin label collision (clause c) is fixed, RV-UX-06, but the plan logic was not reviewed |
| AC-FE-06 | n/a | Frame loop and seam; not reviewed by RV-ux |
| AC-FE-07 | n/a | Residency; not reviewed by RV-ux |
| AC-FE-08 | met | UI side, clauses a to e: mm:ss clock, names, lang, landmarks and faction text read from the code; contrast unchanged from attempt 1 (text at least 4.96:1) |
| AC-FE-09 | n/a | Harness and perf; not reviewed by RV-ux |
| AC-FE-10 | n/a | Task 3.a report; not reviewed by RV-ux |
| AC-FE-11 | met | Clauses a to e: the live region is always in the tree (RV-UX-01 fixed, e2e line 45), the listbox is named (e2e line 80) |
| AC-FE-12 | met | UI side, clauses a and e, with Virgo's amendment: run frame time follows speed (60 to 120 ms); reduced motion holds frame 0 with no bob (arena-finish.spec.ts:81-88) |
| AC-FE-13 | met | new aria-labels are set in applyStatic, so they follow setStrings |
| AC-FE-14 | n/a | Lifecycle; not reviewed by RV-ux |

Spec items outside the ACs: RV-UX-02 and 03 closed by Virgo's rulings, RV-UX-06 fixed.

### Assumptions
- `document.fonts.ready` resolves before first layout when no face is loading (RV-UX-07); I did not trace it in a browser.
- The retaken screenshots show the committed build at 7520dc1; I did not diff them against the code.

### Open questions
- None.

### Handoff notes for next lane
- No S1 or S2 is open. The three S4 items do not block G3.
- Ask the DC lane for a short spec erratum: the Find list opens above the field (RV-UX-04), and the rank chip over heads and the 3-2-1 overlay are not part of WI-02 (RV-UX-02, 03).
