**Observer report: requirements-delta.md (WI-20261223-03), Gate 2, round 4** · 6 findings: 0 Critical, 3 Major, 3 Minor · Verdict: fix then ship

Round 3: C-01 (closed by Virgo's decision, NFR-120 window and trigger-driven Vitest), C-02, M-01 to M-05, m-01 and m-02 are closed.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | §1 (trade-off), §2 "Final stretch", NFR-120 | F1, S2 | The stretch trigger is time-based (remaining ≤ 0.1 C + 10 s). At 30 s it fires at about 17 s of a 27 s race, so about 37% is ungated (about 19% at 60 s), not the "last 15%" the decision names. A-681 alone says 8 and 10 runners run +26% to +96% over the 180 s stretch there. §1 says only "reported, not gated", so Virgo would expect the speed to hold for most of every race. | In §1, state the ungated share at 30 s and 60 s and the measured excess. The decision stays. |
| M-02 | Major | §3a last row, Story 13.1 Trunk list, A-689 | S2, R4 | "`harness.ts` ... Not touched by 13" is false: the version 13 arena worktree (`feat/WI-20261223-01-arena`, uncommitted) modifies `harness.ts`, `arena.ts`, `scenery-draw.ts` and `decor.ts`. This item also needs `arena.ts` (`viewTarget` call, k from the snapshot) and `scenery-draw.ts` (it calls `planJourney` and `drawFlakes`). Neither appears in §3a, the trunk list or A-689. | Add those files to §3a as overlaps and to the module list. |
| M-03 | Major | §3a JS base row, NFR-123, Task 13.a, 13.b, A-688 | R4 | Version 13 (NFR-90) adds a gated CSS check, 4,096 B, to `journey-budget.spec.ts`; its worktree spec requires exactly one `merge-base-css-*.json` in `BASE_DIR`. The draft says no CSS check exists and Task 13.a records only a CSS "figure". Merging after 13, repointing `BASE_DIR` fails the test. | Record `merge-base-css-<sha>.json` in 13.a; state whether CSS is gated once 13 is merged. |
| m-01 | Minor | A-681 | R4 | "10 runners +1% to +1.3%": `s5.mjs` gives +0.5% to +1.3%. | "+0.5% to +1.3%". |
| m-02 | Minor | A-686 source | S2 | "34% to 41%" comes from `s4.mjs` (mode `whole`), not the A-681 script. | Cite `s4.mjs`. |
| m-03 | Minor | NFR-121 | R2 | "7 arena view hashes" is not defined here. | "(S1 to S5, bridge, finish)". |

**Fix first:** M-01.

**Open for the owner:** none beyond Q-170 to Q-172.

Evidence: `s5.mjs` and `s4.mjs` re-run with `node --import ./hook.mjs`; other A-681 and Q-172 figures match.

VERDICT FAIL Critical=0 Major=3
