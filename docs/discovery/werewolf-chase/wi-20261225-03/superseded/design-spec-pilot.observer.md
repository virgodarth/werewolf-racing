**Observer report: design-spec.md — FAIL**

**Observer report: design-spec.md, Gate 2** · 13 findings: 3 Critical, 4 Major, 6 Minor · Verdict: rework

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | "Design need" (whole section) | F1 | No target, here or later. The delta's G-23 measures are missing: Virgo approves all 8 characters and the race, crowding at most 70% (NFR-181), at least 190 of 200 in view (NFR-182) | Name the measures with their IDs in "Design need" |
| C-02 | Critical | "The ground", last line: "FR-354 measures the followed runner … so 66% holds for every row" | F3, R4 | FR-354 puts only the leader at 60 to 70%; a found runner is held at 40 to 60%. The sentence gives 66% to any followed runner, and the "Found runner" row under "Screens and states" gives no position | Limit 66% to the leader; state the found runner's place |
| C-03 | Critical | "Screens and states", Racing row; "Tokens", Signal yellow row; "Accessibility", bullets 2 and 3 | R4 | Ring colour conflicts. The leader has a yellow ring, "unchanged", but the followed runner's ring stays white, and by default the leader is the followed runner. Today's only ring is white with a dark edge, on the followed runner (`src/arena/draw.ts` `drawRing`; `arena.ts` line 783), so a yellow leader ring is new | State one ring rule for leader, found runner and both; mark any change from today |
| M-01 | Major | "The ground" table; "Directions considered", row B | F2, S2 | The gap factor (FR-353, 1 to 2) appears nowhere. Row B's "195 or more in view, least crowding" is the gap 2 result: 61 to 75% crowded, against 81 to 92% at gap 1 (`samples/README.md`). The final stretch "tightens as today" without saying how that works with the factor | Add the gap factor to the table, the condition to row B, and its behaviour in the final stretch |
| M-02 | Major | Metadata line; "The ground", Rows and Leader; "Pilot characters (Q-232)"; "Known limits" | F5, S2 | 9 rows (Q-230), the leader at two thirds and wider gaps (Q-231) and the 8 roles (Q-232) read as settled. The delta lists all three questions as open, and its version 17 is "proposed" | Mark version 17 as proposed; list the open questions beside the values they affect |
| M-03 | Major | "The characters", Proportions and Eyes | R4 | The rule does not match the samples Virgo picked. In `chibi.py` the Seer's hood and face span about 116 of 204 units (57%) and the Little Girl's hair and face about 106 of 214 (50%), so about 1.8 to 2 heads tall, not 2.5 with a 40% head. The eye figure of 30% fits only that larger head | Say what "head" includes, or say that the pilot drawings change from the samples |
| M-04 | Major | "The ground", Rows: "9, over 500 px across the road" | R4 | `views.py` places runners over 500 px but paints the road 540 px wide, with 9 painted rows of 60 px against runner rows of 55.6 px. The spec gives one width and no road edge, so painted rows and runner rows would not line up | Give the road width, the runner width and the row pitch; say that the lines match the rows |
| m-01 | Minor | "The scene", items 5 and 6; the picture caption | R4 | The picture differs from the text: its mist is painted over the runners, and its near side has gravestones but no trees. "Known limits" does not say so | List both differences in "Known limits" |
| m-02 | Minor | "Tokens", Signal yellow, "see below" | R4 | No ring contrast for yellow follows, only the tag's 12.57:1. By calculation yellow is 5.86:1 on the road and 4.40:1 on the lightest cobble | Add the figure, if the yellow ring stays (C-03) |
| m-03 | Minor | "Tokens", `night.rim` `#CDE4FF` | S2 | The value is not in the sources. `chibi.py` blends 86% of about `#CCE6FF`; `views.py` uses `#A9C3F0` on houses and `#C5D8F7` on gravestones. The 6.50:1 is right for the stated hex only | Say it is a new single value, or use the source value |
| m-04 | Minor | "The ground", Leader: "57 to 75%" | R4 | 850 less 113 px is 737 px, which is 57.6% and rounds to 58% | Write 58 to 75% |
| m-05 | Minor | "The characters", Height; pilot list | F2 | One height, 54 px, covers all, yet Sasquatch is "very large", Falcon flies and Ghost floats. No size, lift or shadow rule for the three roles chosen to test this | Give their size and lift, or say the pilot sets them |
| m-06 | Minor | "Design need", "from several metres away"; "Tokens", R-019 | S2, R2 | The viewing distance has no source. R-019 is neither defined nor linked | Drop or source the distance; link R-019 to `docs/steering/conventions.md` |

**Fix first:** C-03, the ring rule: it decides how the leader and a found runner are told apart on every frame, and the spec gives two answers.

**Open for the owner:**
- Virgo: Q-230 (9 rows), Q-231 (gaps up to twice as wide, leader at two thirds) and Q-232 (the 8 roles) are still open in the delta.
- Virgo: should the pilot keep the bigger heads of the samples he picked, or follow the 2.5-head proportion of his request?
- Virgo: should the leader get a yellow ring, or should today's white ring on the followed runner stay the only one?
