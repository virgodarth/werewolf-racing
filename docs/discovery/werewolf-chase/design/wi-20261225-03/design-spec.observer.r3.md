**Observer report: design-spec.md — FAIL**

**Observer report: design-spec.md, Gate 2, round 3** · 4 findings: 0 Critical, 1 Major, 3 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-09 | Major | "The HUD", Top centre: "x 560 to 1060, y 54 to 104" | R4 | The strip clears the road surface but not the runners standing on it. By the spec's own numbers a found runner in row 1 stands at x about 730 with feet at y 147 to 233 and is 108 px tall. The strip then covers part of the head or body at 12 of the 16 depths, and part of the tag at 12. The final stretch keeps the strip up to the end, about 16 s of a 60 s race. The leader's tag in row 1 (x about 935) is partly covered at 4 of 16 depths. NFR-20 wants both tags visible in every racing frame | Say how row 1 stays clear: move or shrink the strip, or make tags avoid it and give the found runner's place in row 1 |
| m-14 | Minor | "The HUD", Top centre, final stretch halves | F2 | Each half is 250 px wide with no type size. The lead message holds a name of up to 40 characters plus "vươn lên dẫn đầu", and today has up to 620 px at 20 px type. The label "Nước rút", which FR-371 keeps, has no place | Give the type sizes and the longest-name case, and place the label |
| m-15 | Minor | "The HUD", Bottom row | R4 | The triangle with its number and the labels "Xuất phát" and "Đích" all sit under the bar, so they meet when a followed runner is near either end. The number of runners has x values but no y | Say which gives way, and add the y |
| m-16 | Minor | "Screens and states", Final stretch | R4 | The row limits the camera to keep 95% in view. In the delta the camera moves closer as today and the gap factor is lowered instead (FR-362, RK-162). "Not measured yet" also omits RK-162's calculation: 121 to 148 in view at factor 2; all 200 at factor 1, with 64 to 70% crowding against the 65% target | Say the gap factor gives way, and cite RK-162 |

**Round 2 findings**

| ID | State |
|---|---|
| C-03 clock runs out | Resolved; matches `animFor` in `src/arena/animation.ts` |
| M-07 final-stretch panel and lead message | Resolved as raised: both are placed, 6 px above the far kerb at x 560. The place chosen covers runners in row 1 (M-09) |
| M-08 messages without a place | Resolved: status line, count and end labels are placed. The left stack does not overlap itself and lies below the near kerb. Details in m-15 |
| m-09 list of differences | Resolved |
| m-10 distance signs | Resolved |
| m-11 gap factor for a found runner | Resolved |
| m-12 shares, blends, approval | Resolved; a fifth each matches `src/arena/journey.ts` |
| m-13 Racing row | Resolved |

**Fix first:** M-09. The host's found runner can lose its face or name behind the strip for the whole final stretch.

**Open for the owner:** none.
