**Observer report: requirements-delta.md (WI-20261223-03), Gate 2, round 5 (narrow)** · 4 findings: 0 Critical, 0 Major, 4 Minor · Verdict: ship

Round 4: M-01, M-02 and M-03 are closed.
- M-01: §1, §2, NFR-120, A-681 and Q-173 state the time-based share (37% / 18-19% / 6% / 2%) and the measured excess.
- M-02: §3a, Story 13.1 and A-689 list `harness.ts`, `arena.ts`, `scenery-draw.ts` and `decor.ts` as overlaps; line counts match the v13 arena worktree.
- M-03: NFR-123, §3a, Task 13.a/13.b and A-688 record a CSS base and say when CSS is gated; this matches the worktree's `journey-budget.spec.ts`.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | §1 "Correction to the share" bullet; Q-173 recommendation | R4 | "faster than the gated part at every clock" is false for small fields at 180 s: `s5.mjs` gives a stretch of 118 px/s against 150 (8 runners) and 146 against 156 (10). "The finish tightening the room already sees at 180 s" therefore holds for 200 runners only. | Scope both statements to 200 runners; say 8 and 10 runners slow down in the 180 s stretch. |
| m-02 | Minor | Q-173 recommendation | R4 | "only 30 s and 60 s have more than a tenth of the race in it" is false: 90 s is 12% to 13% (`s6.mjs`). | "30, 60 and 90 s". |
| m-03 | Minor | A-689 | S2 | "version 13 changed four of them": its screens worktree also changes `setup.ts` and `strings.ts`, so six (§3a already lists both). | "six of them". |
| m-04 | Minor | §3a; Task 13.b | R4 | v13's screens worktree also edits `e2e/app-setup.spec.ts`, which Task 13.b edits; §3a has no row for it. | Add it to the §3a overlaps. |

**Open for the owner:** none beyond Q-170 to Q-173.

Evidence: `s5.mjs` and `s6.mjs` re-run with `node --import ./hook.mjs`; the other figures in §1, A-681 and Q-173 match. They are approximations, not the harness. Q-172's `s4.mjs` figures were not re-run this round.

VERDICT PASS Critical=0 Major=0
