# Requirement changes: spread the pack (WI-20261227-01)

**Date:** 2026-12-27 · **Status:** accepted with the Brief (Virgo, 2026-12-27, "Accept the Brief") · **Base:** `main` at `a647a12f` · **Changes:** FR-27, FR-107 and NFR-46 as restated in `wi-20261211-01/requirements-delta.md`

With 200 runners on a 60 s clock, 81% of the runners on screen (Normal) are more than half covered by, or covering, another. The pack uses the left 40% of the track and the rest is empty (`docs/delivery/WI-20261227-01/options.md`). Virgo chose "A: spread the pack" and "Smooth start" on 2026-12-25, and on 2026-12-27 "don't depend on chibi, the Tet completed".

**Spread race:** 50 or more names, clock 180 s or less, leader followed. **Back of the pack:** the runner with 5% of the field behind it. **Today's view:** the race drawn as at `a647a12f`. **Crowding:** share of runners on screen whose body box overlaps another's by more than half. Christmas was not measured on its own; it stands on Normal's rows, so its figures should match, and Normal's limits apply.

| ID | Requirement | Source |
|---|---|---|
| FR-27 (changed) | WHILE RACING, THE SYSTEM SHALL keep the followed runner (the leader by default) at 35% to 45% of the race-area width, except as FR-417 and FR-420 place the leader of a spread race, with a pan of at most 400 ms when the followed runner changes (a cut under reduced motion), and SHALL return to the leader only when the host presses "Theo dõi dẫn đầu" | Virgo, "A" |
| FR-417 | WHILE a spread race is READY, counting down or RACING with the leader before 85% of the course, THE SYSTEM SHALL draw the leader at 65% of the race-area width | Virgo, "A" |
| FR-418 | WHILE a spread race is RACING with the leader before 85% of the course, THE SYSTEM SHALL draw the gaps to the leader at one factor for all runners. The factor aims at the smaller of 1.5 × 180 ÷ clock and the factor that puts the back of the pack at 2% of the width, and is never below 1; it settles over about 1 s, as the design sets. Scenery scale and run speed SHALL NOT change | Virgo, "A" |
| FR-419 | WHILE the factor of FR-418 grows, THE SYSTEM SHALL let the back of the pack fall back on screen at no more than half the speed of the ground | Virgo, "Smooth start" |
| FR-420 | WHILE the leader of a spread race goes from 85% to 97% of the course, THE SYSTEM SHALL ease FR-417 and FR-418 back smoothly, and from 97% to the end of the race SHALL draw today's view, with true distances | Virgo, "A" |
| FR-421 | WHEN the host follows a found runner, THE SYSTEM SHALL draw today's view within 400 ms (in one frame under reduced motion) and keep it, also if that runner takes the lead, until the host presses "Theo dõi dẫn đầu"; the pack SHALL then spread again by FR-419 | A-970 |
| FR-422 | WHERE a race has fewer than 50 names or a clock above 180 s, and on the Verification still, THE SYSTEM SHALL draw today's view | A-971 |
| FR-423 | WHILE RACING, THE SYSTEM SHALL keep true positions on the progress bar; its window SHALL mark the part of the track the scenery shows | FR-25, FR-102 |

All figures below: 200 runners, seeds 1 to 3, race area 1,280 px wide, 60 frames a second, calculated with the real engine and camera.

| ID | Quality | Measure |
|---|---|---|
| NFR-210 | Crowding, mean of 8 samples a race, at 10%, 20% … 80% of the course | Normal ≤ 60% and New Year ≤ 50% at 60, 90, 120 and 180 s; ≤ 65% and ≤ 55% at 30 s |
| NFR-211 | Share of all runners on screen, over all frames of a phase, that move back over the ground faster than 10 px/s. Phases: 0 to 1 s, 1 to 3 s, 3 to 6 s, 6 s to 85% of the course | In each phase ≤ 8% at 60 to 180 s; ≤ 15% at 30 s |
| NFR-212 | Pairs of runners drawn in the wrong order, checked twice a second in the same races | 0 |
| NFR-213 | Fewest runners on screen in any sample of NFR-210 | ≥ 180 of 200 |
| NFR-46 (changed) | From 2 s after GO until the followed runner is within 10% of the finish, its centre is within 5 points of its place: 65% for the leader of a spread race (the eased value from 85%), else 40%. A selection or lead change completes its pan in ≤ 400 ms | ≥ 95% of frames |

**Rule:** BR-81: spreading changes only where runners are drawn. Seed, positions, places, odds and clock never change.

**Not included:** NG-135 smaller sprites (option B); NG-136 clocks above 180 s; NG-137 the last stretch, which stays as crowded as today; NG-138 the slanted road of WI-20261225-03, whose own Brief decides whether it spreads.

**Assumptions, confirmed by Virgo with the Brief:**

- A-970: a followed runner keeps today's view. Spreading around that runner left as few as 1 runner on screen at 30 and 180 s (calculated on `40eb35d5`, `options.md`).
- A-971: spreading starts at 50 names. At 8 names crowding is 4% today and at 20 names 15% (`options.md`).
