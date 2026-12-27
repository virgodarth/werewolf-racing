**Observer report: design-spec.md — FAIL**

**Observer report: design-spec.md, Gate 2, round 2** · 8 findings: 1 Critical, 2 Major, 5 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-03 | Critical | "Screens and states", Clock runs out: "As today: the picked winner plays the victory movement where it stands" | S2, D2 | This is not what happens today. A runner placed by the random pick stands idle and every other runner that has not crossed plays defeat; victory is only for a winner who crossed the line (`src/arena/animation.ts`, `animFor`, citing FR-50). The delta does not change FR-50 | Write idle for the picked runner and defeat for the rest, or present victory as a proposed change to FR-50 |
| M-07 | Major | "The HUD", Top left: lead message "at the top centre"; "Screens and states", Final stretch | R4, F2 | The final-stretch panel is missing from the spec. Today it is centred at about y 52 to 181 and moves the lead message to y 188 (`src/styles/app.css`, `.stretch-panel`; `src/styles/arena.css`). On the new road the surface starts at y 130 at mid-width, so both would lie on the first rows, against FR-371 | Give the panel and the lead message a place and height that stay above the far kerb (y 118 at mid-width) in every state |
| M-08 | Major | "The HUD", Bottom row | F2 | FR-371 keeps every message that FR-370 to FR-373 do not change, but some have no place: the follow status line, the participant count, and the bar's start and finish labels. The status line sits at y 696 at the left today, where the follow button now goes (y 686 to 716) | Give each a place, or say which Virgo is asked to drop |
| m-09 | Minor | "Chosen direction": "The race differs from his pictures only here" | R4 | The list is not complete. The percent above the skull, the triangle under the bar and the three landmarks are not in his pictures either | Add them, or drop "only" |
| m-10 | Minor | "The scene, back to front"; "The HUD" | F2 | The 10% distance signs (FR-373, on the far kerb) appear only in the differences table, with no place in the drawing order, size or style | Add them to the scene list |
| m-11 | Minor | "The road", Gap factor and Found runner rows | R4 | FR-362 brings the gap factor back to 1 while a found runner is followed. The spec says only "up to 2" | Add the found-runner value |
| m-12 | Minor | "The scene, back to front", the five places | F2 | Nothing says how one place changes into the next. FR-368 keeps today's shares of the course and today's blends, and needs Virgo's approval of each place | Add one line with all three |
| m-13 | Minor | "Screens and states", Racing: "Virgo's picture" | F3 | True only in the first of the five places | Say first place, then the four others in its style |

**Round 1 findings**

| ID | State |
|---|---|
| C-01 precedence of the pictures | Resolved; the list of differences is short by three items (m-09) |
| C-02 controls under the bar | Resolved: controls sit left of the bar at 30 px. The status line that shared the space is now M-08 |
| M-01 20 missing roles, wrong numbers | Resolved |
| M-02 fog order | Resolved |
| M-03 final stretch and gap factor | Resolved; marked as not measured |
| M-04 contents of the bar | Partly resolved: percent and followed runner are placed, and FR-370 drops the other marks and the window. The count and labels remain (M-08) |
| M-05 crown and triangle | Resolved |
| M-06 open Q-230 | Resolved: Virgo answered, and the spec follows his answers |
| m-01 five samples | Resolved |
| m-02 far kerb | Resolved |
| m-03 reference row | Resolved |
| m-04 adult height in the cell | Resolved |
| m-05 generator mark | Resolved |
| m-06 "turn" | Resolved |
| m-07 missing states | Rows added; the clock row is wrong (C-03) |
| m-08 R-019 link | Resolved |

**Fix first:** C-03. It states a changed end of race as today's behaviour, so a builder would change it without anyone deciding to.

**Open for the owner:**
- Virgo: when the clock runs out, should the picked runner stand still as today, or celebrate?
