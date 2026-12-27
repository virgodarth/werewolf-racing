**Observer report: requirements-delta.md — FAIL**

Round 2, Gate 2. Open: 0 Critical, 3 Major, 6 Minor. Of the 15 r8 findings, 12 are confirmed fixed and 3 are open (M-01 reopened, m-04, m-05). Verdict: fix then ship.

| ID | Status | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|---|
| C-01 | Fixed | Critical | FR-263 | F3 | The fence is now on the fence layer only. | |
| C-02 | Fixed | Critical | FR-277, A-740 | R4 | The lion dance x is in stage coordinates. | |
| M-01 | Reopened | Major | §2 "Kit" vs FR-216 and A-754 | R2, R3 | FR-216 restores 4/3/6/3, but the term still lists 3 headwear, one "áo dài collar", 2 held items and a Goat pet: the cut set. A drawer reading §2 builds that. | Update the term, or point it to FR-216. |
| M-02 | Fixed | Major | Q-187, FR-285 | S2 | Virgo was asked and chose finish fireworks; P2 accepted with the rest retired. | |
| M-03 | Fixed | Major | Q-188, FR-286, NG-94 | F5 | Asked and answered. | |
| M-04 | Fixed | Major | Q-189, FR-283 | S2 | Asked and answered (see N-05). | |
| M-05 | Fixed | Major | NFR-135 | R5 | Active windows are measured. | |
| M-06 | Fixed | Major | §3 | F2 | Built work listed with keep, drop, redo. Commit, file and line counts match git. | |
| M-07 | Fixed | Major | §3 "Where this item meets other items" | F3 | Restated for revision 2. | |
| m-01 | Fixed | Minor | §2 M1, M2 | R2 | Defined. | |
| m-02 | Fixed | Minor | Q-186 (b) | R4 | "75 sheets". | |
| m-03 | Fixed | Minor | NFR-134, RK-85 | F5 | Shift stated; ΔE 2.7 checked by recomputation. | |
| m-04 | Open | Minor | §0 before §1 | F1, R1 | The first screen is still ID bookkeeping. | Move §0 below the Summary. |
| m-05 | Open | Minor | FR-262, FR-267, FR-280 | R5 | Several testable statements per ID. The vague FR-281 clause is gone. | Split. |
| m-06 | Fixed | Minor | §6 | S1 | Em dashes removed. | |
| N-01 | New | Major | FR-285, A-755, NFR-130 vs FR-262, FR-264, A-749, NFR-111 | R4, F3 | S1 and S5 far layers are now a sky and roofs pair with bursts between. FR-264 still writes `{far,mid,fence,near}.webp`, FR-262's draw order has no sky, fireworks, roofs or dusk tint, and the counts still say 20 layers (22 files). Whether sun and clouds draw over or under the roofs is also undefined. | Name the two files and their place in the draw order; update the counts. |
| N-02 | New | Major | FR-220 (unchanged), FR-267, FR-286 | O4, R5 | No gate shows Virgo the celebrate clip: FR-220 contact sheets show idle and run only, yet NFR-113 ships the clips. The background gate captures "each animation" (FR-270 to FR-280), which does not name the fireworks. | Add the clip to the sprite gates and FR-285 to the background gate. |
| N-03 | New | Minor | FR-286, FR-217, FR-221, NFR-103 | R5 | A jump with rows 0 to 7 empty has no rig-scale allowance, though 171 roles have 8 px or less above the head. It is not said whether extras and mounts appear in the clip, or that the pilot sets and byte projection include it. | State the three. |
| N-04 | New | Minor | §1 "Which ones and how many: Q-180"; §10 Story 12.7 row | R4 | Q-180 is answered but shown as open. The row omits FR-285, FR-286 and NFR-139. | Update both. |
| N-05 | New | Minor | FR-283 step 5 "halved, then off"; Q-189 | S2 | Q-189 allows cutting "petal density" without asking. Turning petals off goes further. | Stop at halved, or gate "off". |
| N-06 | New | Minor | FR-285 vs FR-267 last fallback | R5 | If S1 is not approved there is no far layer to tint or split, and FR-267's list of what stays on omits the fireworks. FR-285 still reads as on. | Say on or off in FR-267. |

NFR-139: the thresholds and window arithmetic (21,824 px) match revision 1's NFR-109; no finding.

**Fix first:** N-01, because it decides which layer files the forge calls must produce.
**Open for the owner:** none new.
