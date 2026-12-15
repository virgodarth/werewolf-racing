# Design spec: MA SÓI RACE (version 3)

2026-12-10 · ui-ux-designer-agent, design step of the shape phase for WI-20261210-01 (race-screen redesign and race flow) · status: accepted by Virgo at P3, 2026-12-10, direction B (handoff.md, "Design direction picked at P3", rows 22 to 25) · version 2 with its errata is kept as `design-spec.v2.md`

**Source of truth:** `discovery-package.md` version 5, accepted by Virgo on 2026-12-10 (Epic-6, FR-51 to FR-70, NFR-18 to NFR-24, A-137 to A-166, D19, SR-1 to SR-4). Where this spec and the package differ, the package wins.
**Build errata:** the errata of 2026-12-11 at the end of this file record what the build changed (rows 33 to 38 of `handoff.md` and the Task 6.a re-measure) and supersede the body where they say so.
**Run mode:** unattended. Nobody could answer questions during this run, so each standard-practice choice is recorded as an assumption (A-167 to A-189, below).

**Chosen: B · Làn bơi, picked by Virgo at P3 on 2026-12-10 (row 22).** Ten shared rows at the 0.5x floor, each name tag riding in its runner's row behind the figure. Measured on the built engine's frames at 200 runners, B draws the most of the top 10 (9.0 to 9.3, against 6.9 to 7.6 for A and 8.2 to 8.7 for C) and shows the most tags. A and B keep the race area at 75% or more in every racing state (B lowest 75.5%, A 75.1%, both in Finishing); C falls below 75%.

**Judged by:** race area at least 75% and one ranked list on screen (NFR-18); figures overlapping more than 20% in at most 5% of frames, never more than 50% (NFR-19); 0 tag collisions, the leader's and the followed runner's tags always visible (NFR-20); the followed runner at 35% to 45% of the width (NFR-21); cells at 0.5x to 1.0x (NFR-15); clock digits at least 48 px and text at 4.5:1 (NFR-09); names at least 12 px (NFR-10); no clipped string (NFR-14); paste to race in at most 5 actions (NFR-07). Frame rate (NFR-01, NFR-02) is proven only by Task 6.a, not here.

**Virgo's P3 answers (handoff.md rows 22 to 25, 2026-12-10):**
1. **Direction:** B · Làn bơi (row 22).
2. **Draw rule A-169:** accepted (row 23). NFR-19 gains an exception: the leader and the followed runner may overlap above 50% in up to about 1% of frames when the host follows someone other than the leader. A found runner outside the top 10 replaces the 10th drawn figure (A-186).
3. **Start line:** names only before GO (row 24). Ready and Countdown list the first 10 names in lane order without rank numbers, and there is no leader marker; ranks appear at GO. NFR-18 is amended for READY and START_COUNTDOWN. A-174 is replaced by A-190.
4. **Accent colour and labels (row 25):** the built #FFD23F and the built purples stay, and SR-3 and A-156 use the built values (A-168 confirmed). The new Vietnamese labels of A-178 are accepted; the writer may tune wording in build.

**Assumptions that departed from an accepted requirement**, now settled by rows 23 to 25: A-168, A-169 and A-186 (rule and requirement texts follow them), and A-174 (replaced by A-190).

## Design need

One host runs the game on one projected screen and the room watches (A-20). Version 5 of the package changes what the room watches:

- The race now fills the screen: the race area is at least 75% of the viewport, and there is one list of ranked names (NFR-18).
- Every drawn character has a floating name tag and its own track row (FR-16, FR-52).
- The flow has ten steps, from the Rules card to Final results, plus Cancelled after a stop (D19, SR-1).
- The race runs on after the winner, so 2nd and 3rd are real crossings (FR-67, FR-68).
- The room sees a referee's Verification beat, a Podium and Final results (FR-58 to FR-60).

The external review's nine checklist items (`ui-review-2026-12-10.md`) are all in scope.

Every spectator still wants three answers: where is my runner, who is winning, and was the result fair. The design problem is geometry. Up to 200 runners share a camera that draws at most 10 characters (FR-17, A-144). Each drawn character needs a readable tag, its own row and at least 0.5x of the art cell (NFR-15). The followed runner sits at 35% to 45% of the width (NFR-21). On top of all that, figures may overlap by at most 20% in 95% of frames (NFR-19).

### What the measurements showed before any drawing

The positions come from the built engine: three seeded races at 19 and at 200 runners, sampled every 100 ms (`wi-20261210-01/race-frames.json`, `tools/dump-frames.mjs`). The figure box is the median of the shipped run sprites: 50 x 104 px inside the 128 px cell (`tools/measure-sprites.mjs`). `tools/geometry.mjs` replays every frame for each direction.

- At 200 runners the top 10 run within 1.3% to 4% of the track of each other for the whole race.
- FR-16 fixes each runner's row from its lane. Any fixed lane-to-row rule with 10 rows or fewer therefore puts two of the top 10 in one row in nearly every frame (10 runners in at most 10 rows).
- Without a draw rule, figures overlap by more than 20% in 32% to 100% of frames, depending on the geometry (NFR-19 allows 5%). The best case in the sweep was 12 rows at 0.5x with a 5% span: 32% to 50%. Every row count (4 to 12), camera span (5% to 15%) and scale (0.5x to 0.6x) in the sweep fails NFR-19 (`node tools/geometry.mjs sweep`, which prints the share of frames per seed and the same-row share).

The cause is row sharing, not scale. In B's geometry, same-row pairs alone exceed 20% in 45% to 60% of frames, against 46% to 62% for all pairs. NFR-19 is therefore met in every direction by a **draw rule** (A-169). The followed runner and the leader are always drawn. Every other figure, in rank order, is not drawn in a frame where it would cover an already drawn figure by more than 20% of the smaller box; a skipped figure returns only once its overlap falls below 15%. An undrawn runner stays in the leaderboard and on the progress bar. With the rule, overlap above 20% falls to 0 frames while the leader is followed. When the host follows another runner, the leader and the followed runner are both exempt and can overlap each other: up to 1.1% of frames above 50% in B, 3.2% in C (decision 2 above). The directions then differ on how many of the 10 they manage to draw, at what size, and how they name them.

### Errata of version 2, folded or superseded

| Erratum in v2 | Content | In v3 |
|---|---|---|
| 2026-12-09, "Art cell and sizes" | every animation has 8 frames in a 1024 x 128 strip | Folded: Tokens, `art.cell` and `art.frames` |
| 2026-12-09, "Asset and manifest rules" | strips 1024 x 128; role strips loaded on demand, at most 48 resident, replace atlas pages | Folded: the atlas-page bullet is gone. Strips load on demand, at most 48 resident (ADR-003, R-011) |
| 2026-12-10, screens (WI-20261204-03), 7 bullets | 3-2-1 overlay as built; placeholder badge on every Reveal; find list opens above the field; stop scrim below the top bar; times on the Winner rankings; `decided_finish` key; 360 px layouts moved to WI-05 | Folded: overlay (now with Restart countdown), badge, find list above the field, scrim below the top bar. Superseded: the Winner screen, its rankings and `decided_finish` give way to Verification, Podium and Final results (FR-58 to FR-60). 360 px stays in Epic-5 (A-175) |
| 2026-12-10, DA-19 and DA-05 | Start the race waits for no art (A-135); no rank chip over heads, caption rail kept | DA-19 superseded by A-135, kept. DA-05 and the caption rail are superseded: floating name tags (FR-52) replace the chip and the rail, and the leaderboard is the one list (FR-17) |

Version 2's design assumptions DA-01 to DA-20 stand except: DA-02, DA-03 and DA-04 (superseded by A-169 to A-171 and the direction geometry), DA-05 and DA-06 (by FR-52 and the progress bar, FR-25), DA-11 (times are now to 0.01 s, FR-58), DA-17 (by Final results, FR-60) and DA-19 (by A-135). DA-01 still holds: the stage is authored at 1280x720 and scaled by 1.5 at 1920x1080. **Every size in this spec is given at 1920x1080**; divide by 1.5 for the 1280 stage.

## Directions considered

**The rut, set aside.**
- The category default is the built screen: a race strip, a big side leaderboard, a caption rail and a minimap. The review scored it 6.5/10.
- The predictable opposite is the esports "full HUD": every runner in a dense grid of rows, with stats everywhere.
- Standing exit: the built Tốp đầu screen, tidied to the nine checklist items and played straight.

**Seven candidates** from the audience's world, ranked by fit, then dealt by `deal.py`. The deal log is `wi-20261210-01/design-deal-log.json`, seeded from `docs/design/design-deal-log.json`.
1. TV race graphics: callout tags on stems, depth rows, lead-pack camera
2. Swimming broadcast lane graphics: one flat lane per row, the name rides in the lane
3. Horse-racing rail camera: saddle-cloth numbers, gate numbers
4. Dragon-boat river race: water lanes, flag tags at the bow
5. Cờ cá ngựa board: the track as numbered squares, tokens stacked per square
6. Lantern procession at a hội làng: name lanterns on poles
7. Station departure board: one row per runner

**Dealt:** LEAD 1, DEALT 2, WILDCARD 5.

**Lineage.**
- A is an evolution of the built Tốp đầu.
- B shares the idea of lanes with Số đeo, which Virgo did not choose on 2026-12-07 (the 2026-12-07 entry of `docs/design/design-log.md`: "never re-offered"). B differs on the point that sank Số đeo: Số đeo drew 200 lanes with 24 px sprites, while B draws 10 rows for at most 10 drawn characters, at 0.5x to 1.0x of the cell (NG-08). His 2026-12-10 answer ("runners run in separate lanes") reopened that axis.
- C takes cờ cá ngựa's logic (numbered squares, a token for every player), not its costume.

All three keep the brand: purple plate, yellow signal (A-168), Barlow Condensed for display, Be Vietnam Pro for the UI (A-156, FR-63). The brownfield rule applies: the existing system is the direction. So the three directions differ in structure (rows, scale, where tags live, camera span, leaderboard and progress form), not in palette.

| | A · Tầng tên (name tiers) | B · Làn bơi (swim lanes) | C · Bàn cờ (board) |
|---|---|---|---|
| Idea | Broadcast callouts: the track keeps depth, and names lift into the sky on stems | Swimming TV: 10 flat rows shared by lane mod 10, and the name swims in its runner's row behind it | Board game: the ground is numbered squares, and every one of the 200 runners is a token on the board path |
| Rows (lane mod R) | 5 depth rows; baselines 600 to 936 px, 84 px apart | 10 flat rows; baselines 232 to 970 px, 82 px apart | 6 flat rows; baselines 426 to 906 px, 96 px apart |
| Scale (followed runner 1.0x) | back row 0.6x to front row 0.8x | 0.5x everywhere | 0.6x |
| Tags | in a sky tier per row (y 150 + 40 per row), with a 2 px stem to the head | inside the lane, behind the figure at 55% of its height; above the head when there is no room behind | centred on the head |
| Camera span, minimum (A-171) | 7% of the track | 5% | 6% |
| Leaderboard | one column, top right, 344 px | one column, top right, 324 px | two columns of 5, top right, 816 px |
| Progress (FR-25) | bar with 200 ticks, in the bottom band | bar with 200 ticks, in the bottom band | board path of 100 squares, every runner a stacked token; find and follow move to the top bar |
| Signature | the stems: names hang in the sky like broadcast callouts | the lane light: the name travels with the runner, in its lane | the numbered squares ("square 51") and the token board |
| Expressiveness | balanced: the stems move with the runners | calm: flat, legible, one motion moment at the finish | balanced: big square numerals scroll past |
| Honest risk | fewest drawn; stems cross over the pack | smallest figures (0.5x = 96 px cell); 60% of the width ahead of the leader is empty track | square numerals at 2.08:1 are decoration only; the token board is dense at the start line, where all 200 tokens share one square |

**Measured on the engine's frames** (3 seeded races each, 1920x1080, `tools/geometry.mjs`; the draw rule with its 15% return threshold is simulated):

| | A | B | C |
|---|---|---|---|
| Frames over 20% overlap without the draw rule, 200 runners | 85% to 98% | 46% to 62% | 70% to 88% |
| Figures drawn of 10, mean (min), 200 runners, leader followed | 6.9 to 7.6 (2) | **9.0 to 9.3** (5) | 8.2 to 8.7 (3) |
| Figures drawn of 10, mean, 19 runners, leader followed | 7.9 to 8.3 | **9.7 to 9.8** | 9.1 to 9.4 |
| Visible tags, mean, 200 runners, leader followed | 5.4 to 6.3 | **7.3 to 7.7** | 6.3 to 7.3 |
| Followed = 5th-ranked runner, 200: drawn; frames over 20%; over 50% | 6.4 to 7.3; up to 1.1%; up to 1.1% | 8.8 to 9.1; up to 1.1%; up to 1.1% | 7.9 to 8.5; up to 3.2%; up to 3.2% |
| Followed = a found runner outside the top 10 (rank 60 of 200): drawn; over 50% | 7.4 to 8.0; up to 0.5% | 9.2 to 9.4; up to 0.5% | 8.4 to 9.0; up to 0.5% |
| Leader's and followed runner's tags visible, every mode | 100% | 100% | 100% |

These are properties of the rules, replayed on engine positions, not measurements of a build. Tag widths in `geometry.mjs` are estimated at 8.6 px per code point. The overlap figures above 20% come only from the exempt leader–followed pair. In every sampled race the rank-60 runner stayed within 15% of the leader, so the leader was never off camera; the edge tag for that case (A-186) is specified, not exercised.

**Race area by state** (DOM, 1920x1080, every opaque panel over the race area subtracted: leaderboard, lead-change banner, FinalStretch clock, winner card, referee and Cancelled panels; `measures.json`). NFR-18 covers the start line, Countdown and RACING (Racing, FinalStretch, Finishing).

| State | A | B | C |
|---|---|---|---|
| Ready, Countdown | 78.2% | 78.5% | 76.1% |
| Racing, with the lead-change banner showing | 76.3% | 76.7% | **74.2%, below 75%** |
| FinalStretch | 75.5% | 75.9% | **73.4%, below 75%** |
| Finishing (winner card) | 75.1% | 75.5% | **71.8%, below 75%** |
| Verification (outside NFR-18's states) | 74.4% | 74.4% | 74.4% |
| Bottom band; ranked lists; followed runner x | 8.9%; 1; 40% | 8.9%; 1; 40% | 8.9%; 1; 40% |

C fails NFR-18 in three racing states as drawn; it would need a smaller leaderboard and winner card. A and B pass with thin margins in Finishing. The stop dialog (71.9%) is a modal, not counted.

## Chosen direction

**B chosen by Virgo at P3 (handoff.md rows 22 to 25, 2026-12-10).** It was recommended for measured reasons, not for its deal slot:

- B draws the most of the top 10 (9.0 to 9.3 at 200 runners, against 6.9 to 7.6 for A) and shows the most tags (A-169, A-173).
- Like A, it keeps the race area at 75% or more in every NFR-18 state, with the wider margin; C does not.
- Its tag rule is the simplest to explain to the room: your name is in your lane.
- It answers Virgo's own words of 2026-12-10: "every runner gets a floating name tag" and "runners run in separate lanes".
- It keeps the progress bar the review asked for (FR-25), unchanged in kind from the built one.

Its cost is the smallest figures: 0.5x, a 96 px cell at 1080p, the floor that A-154 accepted. The followed runner is drawn at 1.0x (NFR-15).

### Race flow

The flow is D19's race flow. Flow states are app states laid over the engine's states (A-137). Beats are timed on the app's wall clock.

```mermaid
stateDiagram-v2
    [*] --> Rules: load (the option is on after every load)
    Rules --> Setup: Tiếp tục / Continue
    Setup --> Reveal: Chia vai / Deal the roles
    Reveal --> Ready: Ra vạch xuất phát / To the start line
    Ready --> Countdown: Bắt đầu đua / Start the race
    Ready --> Rules: Cuộc đua mới / New race
    Countdown --> Ready: Đếm lại / Restart countdown, same seed
    Countdown --> Racing: 3 s
    Countdown --> Cancelled: Dừng đua confirmed
    Racing --> FinalStretch: D20-2
    Racing --> Finishing: first crossing
    FinalStretch --> Finishing: first crossing
    Racing --> Verification: clock at zero, nobody crossed
    FinalStretch --> Verification: clock at zero, nobody crossed
    Racing --> Cancelled: Dừng đua confirmed
    FinalStretch --> Cancelled: Dừng đua confirmed
    Finishing --> Verification: every runner stopped, or Xem kết quả after 3rd place
    Verification --> Podium: 2.5 s
    Podium --> Results: Kết quả chung cuộc
    Podium --> Ready: Đua lại
    Results --> Ready: Đua lại
    Podium --> Rules: Cuộc đua mới
    Results --> Rules: Cuộc đua mới
    Cancelled --> Standings: 2 s
    Standings --> Rules: Cuộc đua mới
```

"Setup" and "Reveal" together are D19's Assembly. "Standings" is D19's Results after Cancelled, marked "Không phải kết quả" / "Not a result". New race lands on Setup when the host has switched the Rules card off; a load always shows it, since options reset on reload (A-152). When the clock reaches zero with nobody across, FINISHED follows in the same step: there is no winner card or "finished n / N", and Verification shows the random picks (A-179).

### Race screen layout (B, 1920x1080)

| Region | Box | Holds |
|---|---|---|
| Top bar | y 0 to 72 | Brand plate. "Thời gian còn lại" with the clock: m:ss, 76 px Barlow Condensed 800, digits about 53 px tall, signal yellow, `role="timer"`. Status chip ("Đang diễn ra"). In Finishing, the "Đã về đích n / N" chip (polite live region). During a find, "Người chơi đã chọn: {name}" (the FR-26 find result, no rank, A-187). At the right: Đếm lại (Countdown only), Dừng đua (Countdown, Racing, FinalStretch), Xem kết quả (once 3 places are decided), then VI/EN, sound and fullscreen |
| Race area | y 72 to 984, full width | Scenery canvas, 10 rows, the drawn figures, tags, the followed-runner ring, the lead-change banner (top centre). The leaderboard floats over the top right, x 1580 to 1904 and y 84 to about 455, over the track ahead of the followed runner. After the camera stops at the finish, runners who cross run on to the right and pass behind the leaderboard and winner card; the "finished n / N" count accounts for them (A-189). Race area by state: see "Race area by state" |
| Bottom band | y 984 to 1080 (8.9%) | Tìm người chơi field (240 px, also on the start line, FR-26) and Theo dõi dẫn đầu (racing only) (pressed while following, `aria-pressed`), then the progress bar across the rest |

**Track rows (A-170).** Row = lane mod 10, with row 0 at the top. Baselines are 82 px apart, from y 232 to y 970. Alternate rows carry a faint darker band and each row ends in a 1-pixel light lane line. The rule reads only the lane, so the lane fairness tests cover it (A-143).

**Who is drawn (A-169).**
1. Candidates: the top 10 by rank (FR-17). A followed runner outside the top 10 (a find, FR-26) replaces the 10th (A-186).
2. Order: the followed runner, then the leader, then by rank. The followed runner and the leader are never skipped.
3. Any other figure whose box would cover an already drawn box by more than 20% of the smaller box is not drawn in that frame; once skipped, it returns only below 15%.
4. Figures outside the race area are not drawn and have no tag.
5. Back rows are drawn first.

**Camera (A-171, A-172).**
- The followed runner sits at 40% of the race-area width.
- The span is 5% of the track at least. It widens, up to 15%, until every candidate fits, behind and ahead of the followed runner, with 3% of the width to spare. If the leader still falls outside (a found runner more than 15% behind), its tag shows at the right edge of the race area with a forward arrow, so NFR-20 holds (A-186). Span changes ease over 600 ms and never change anyone's x order.
- A change of followed runner pans in 400 ms (FR-27), or cuts under reduced motion.
- FinalStretch tightens the minimum span to 70% of the direction's minimum (FR-57).
- Once the followed runner is within 10% of the finish, the camera stops at the finish line with the line at 40%, and runners pass it (NFR-21's exemption).

**Figures.** 0.5x of the 128 px cell (96 px at 1080p; figure about 37 x 78 px); the followed runner at 1.0x (192 px).
- Idle on the start line and in the Countdown; run while racing; victory for the winner from its crossing; idle for later finishers; defeat at FINISHED for those that did not cross (FR-50).
- A plate-tinted shadow ellipse sits under each figure.
- The followed runner also has a white ring with a 2 px plate edge under its feet: a shape, not colour alone (FR-52, SC 1.4.1).

**Name tags (FR-52, A-145, A-146, A-173).**
- HTML over the canvas (R-010), names set through `textContent` (R-016), `lang="vi"`. 15 px Be Vietnam Pro 600 (NFR-10 asks 12 px). Plate fill at 92% opacity, 6 px radius, padding 4 x 7 px.
- Content: the name only. Rank numbers live only in the leaderboard, the one ranked list (FR-17, A-187).
- Names are cut at 18 code points of the NFC string (`Array.from`); trailing spaces are trimmed before "…".
- Position: inside the lane, to the left of (behind) the figure, at 55% of the figure's height. If that would leave the race area, the tag moves above the head; it never flips ahead of the figure. Tags stay inside the race area.
- Hide rule: walk the tags with the followed runner and the leader first, then by rank. A tag that would overlap a shown tag is hidden. The leader's and the followed runner's tags never hide; when they meet, the leader's tag stacks directly above the followed runner's.
- The leader's tag is signal yellow with plate text. The followed runner's tag carries a 2 px white outline and a triangle marker icon.

**Leaderboard (FR-17, FR-47, FR-61).**
- Titled "Top 10" from GO (before GO see Ready, A-190), in an `<ol>`. Rank in display face: muted lavender, the leader's yellow. The name in 15 px UI face shrinks to 13 px, then wraps, and is never shortened.
- The followed runner's row has a 2 px white inset outline.
- Rows move to their new places within 300 ms; under reduced motion they move without animation.
- A lead change shows a banner, "{name} vươn lên dẫn đầu", in display face 30 px on plate with a signal border, at the top centre of the race area. It holds 3 s, at most once every 3 s, never in the first 2 s of racing. The same text goes to a polite live region (A-157).

**Progress bar (FR-25).**
- A 4 px track line in `color.density` across the band, with "Xuất phát" and "Đích" at its ends.
- One 3 x 16 px white tick at 55% opacity per runner, at its distance.
- The leader is a 16 px signal diamond with a 2 px plate ring. The followed runner is a white triangle under the line.
- The camera span is a translucent window with a 2 px white border, named "Vùng quan sát" for assistive tech.
- "Dẫn đầu {p}%" sits in signal above the diamond and stays clear of the end labels. "{n} người tham gia" sits under the line.
- A found runner (FR-26) gets a pin labelled with the full name under the line, as in v2's strip pin (`states/b-find.png`).

**Scenery (FR-62, A-155, A-182).** Code-drawn on one canvas at 1 scenery pixel = 4 screen px at 1080p (`image-rendering: pixelated`):
- sky in `color.sky` with a few flat pixel clouds;
- far layer: warm hills, parallax 0.15;
- near layer: round pixel trees and a fence, parallax 0.5;
- the track in `color.road` with world-fixed dither specks;
- lane lines;
- distance markers every 10%: a plate post and a full-height light line, with an HTML label chip ("50%");
- a checkered finish line two scenery pixels wide;
- a white start line.

It changes nothing in the race and adds no download (it is drawn by code), well inside NFR-22.

### State notes (B)

- **Ready (start line, FR-55; Virgo row 24, A-190).** All runners at 0, so the first 10 by lane are drawn: lanes 0 to 9 land in rows 0 to 9 and all 10 show. The leaderboard panel is titled "Vạch xuất phát" / "On the start line" and lists those 10 names in lane order with no rank numbers. There is no leader yet: no yellow tag, no leader diamond, no "Dẫn đầu" percentage. Tags carry names; the followed runner keeps its ring, tag outline and triangle, on the figure and on the progress bar (FR-25, FR-52). Bottom band: Tìm người chơi (FR-26 lists READY), Bắt đầu đua (primary, focused), Cuộc đua mới, then the progress bar with every tick at 0.
- **Countdown.** As Ready (names only, no ranks, no leader marker; A-190), with the 3-2-1 digits, 300 px display in signal with a plate drop, over the start line. At GO the panel becomes "Top 10" with ranks and the leader turns yellow. The top bar shows Đếm lại and Dừng đua. Đếm lại returns to Ready with the same seed and announces nothing (FR-56).
- **Racing.** As laid out above.
- **Find (FR-26, A-186).** A single match follows that runner for 3 s: it is drawn at 1.0x at 40%, the leader stays drawn, the top bar shows the find result, the progress bar pins the name, and Theo dõi dẫn đầu shows as not pressed (`states/b-find.png`).
- **FinalStretch (FR-57).** The top-bar clock hides. A panel at the top centre holds "Nước rút" (34 px) and the clock at 120 px display in signal, `role="timer"`. The camera tightens. Nothing else changes.
- **Finishing (FR-65).**
  - A winner card sits under the leaderboard (same right edge, at least 420 px wide, 3 px signal border): "Người thắng · Về đích sau 54,21 giây", the name at 34 px display, the role name.
  - The "Đã về đích n / N" chip sits in the top bar. Stop race is withdrawn.
  - The card shows the winner only, so the leaderboard stays the one ranked list (FR-17, NFR-18, A-188). 2nd and 3rd appear first in Verification.
  - Once 3 places are decided by crossings, Xem kết quả appears in the top bar as the primary (focused, FR-70).
- **Verification (FR-58, A-179).** The race still is drawn from the deciding-step snapshot (FR-69), dimmed by a 35% plate scrim, with no tags and a 4 px signal line on the finish. A white referee panel sits at the right, 700 px wide, `role="status"`:
  - "Trọng tài kiểm tra" with a check icon;
  - the title "Xác nhận về đích" (44 px);
  - places 1 to 3 with names and times to 0.01 s;
  - the note "Hình chụp từ vị trí đã ghi tại bước quyết định. Không quyết định lại.";
  - a 6 px line that fills over 2.5 s.

  When time ran out, the panel is titled "Chọn ngẫu nhiên" with a dice icon, and each random place reads "Chọn ngẫu nhiên, cơ hội như nhau trong {m} người chưa có hạng". It shows no finish line and no times for random places (state `verification-timeout`).
- **Podium (FR-59).**
  - Places 2, 1 and 3 left to right. Place 1 is a signal block with the victory sprite at 2.0x of the stage cell (384 px at 1080p). Places 2 and 3 are plate-2 blocks with idle sprites at 1.0x.
  - Each place shows its number, the name (full, display face, 2 lines at most), the role name (2 lines at most, FR-35) and the time or "Chọn ngẫu nhiên".
  - Confetti in the top band, `aria-hidden`.
  - Buttons: Kết quả chung cuộc (primary, focused), Đua lại, Cuộc đua mới.
- **Final results (FR-60, A-163, A-183).** Titled "Kết quả chung cuộc".
  - Two columns of rows: rank, name, role and time.
  - The top 3 rows sit on plate-2. Later finishers follow by time. DNF runners come last by distance, with a plain muted "Chưa về đích" and no time.
  - At 200 runners the list scrolls for the host with the top 3 pinned.
  - Buttons: Đua lại (primary, focused), Cuộc đua mới.
- **Stop dialog (kept, FR-39).** The v2 alertdialog, with the v3 strings: "Dừng đua?". Tiếp tục đua is focused; the confirm "Dừng, không có người thắng" uses the error fill. The scrim starts below the top bar.
- **Cancelled (FR-40).** A white panel, `role="alert"`: "Đã dừng đua, không có người thắng" (48 px display), with "Vị trí lúc dừng…" under it, over the dimmed still. It holds 2 s and appears within 1 s of the confirm (NFR-16).
- **Standings at stop (A-142).** Titled "Vị trí lúc dừng", with the "Không phải kết quả" mark (error ink, 2 px error border). Rows show no rank numbers, only the distance as a percentage. One action: Cuộc đua mới (primary, focused).
- **Rules (FR-53, A-138).** A white card on plate, 880 px wide:
  - the title "Cách cuộc đua diễn ra" (60 px display);
  - three statements at 22 px, each with an icon: an eye (looks only), a check (first over the line, then 2nd and 3rd), dice (a fair random pick at zero);
  - Tiếp tục (primary, focused);
  - the credit line (FR-38).
- **Setup (FR-01, FR-54, FR-66).**
  - The clock is a radiogroup of six 44 px preset buttons, 30 to 300 s. 60 s is selected: plate fill and a check icon, so the choice is not colour alone.
  - Under it: "Người về đích đầu tiên dự kiến sau 51 đến 57 giây" (a polite live region that changes with the preset), and the fixed-rules line "Ba giải: nhất, nhì, ba. Tốc độ được canh theo đồng hồ, như nhau cho mọi người." There is no pacing or prize control (FR-34, FR-68).
  - The "Hiện thẻ luật chơi khi bắt đầu" checkbox; the names field as in v2; Chia vai.
  - The v2 issue list, disabled reasons and registry panels are unchanged.
- **Reveal (FR-12, FR-48).** As v2: faction bands with counts, cards sorted by name, the "Hình tạm" badge. The primary is now **Ra vạch xuất phát** (focused), with Cuộc đua mới as the secondary (A-139).

### If Virgo picks A or C

The flow, states, strings, tokens, the draw rule, the hide rule and the accessibility rules stay as written. The changes are these:

| Item | A · Tầng tên | C · Bàn cờ |
|---|---|---|
| Rows | 5 rows; baselines 600 + 84r; scale 0.6 + 0.05r | 6 rows; baselines 426 + 96r; scale 0.6 |
| Sky and track | sky band y 72 to 520 holds the tag tiers; track y 520 to 968; dashed lane lines | track y 352 to 972, crossed by a light line every 1% and a plate line every 10%; square numbers (display 52 px) on the front edge |
| Tags | at y 150 + 40r in the sky; 2 px plate stem (75% opacity) down to the head; clamped inside the race area | centred above the head, 6 px gap |
| Camera minimum span | 7% | 6% |
| Leaderboard | one column, x 1556, 344 px wide | two columns of 5, x 1084 to 1900, y 84 to about 295. The FinalStretch panel moves to x 560 |
| Progress | as B | board path in the bottom band: 100 squares, each runner a 2 px token stacked on its 1% square (top 10 white, leader yellow, others lavender), at most 18 per stack with a white hairline for more, plus the camera window and leader %. Find and Follow the leader move into the top bar. C must add the followed-runner marker and start and finish labels to the path, as B's bar has them (review) |
| Accessibility delta | stems are decorative (`aria-hidden`) | square numbers are decoration at 2.08:1; if C is picked they become plate numerals on light chips (needs a contrast retune) |
| Measured | 6.9 to 7.6 of 10 drawn at 200; race area 75.1% in Finishing | 8.2 to 8.7 of 10 drawn at 200; race area below 75% in Racing with the banner (74.2%), FinalStretch (73.4%) and Finishing (71.8%) |

## Screens and states

Every screen keeps the v2 top-right toggles: VI/EN, sound and fullscreen, each a `<button aria-pressed>` (FR-28, FR-45). The language switch changes strings in place within 200 ms.

| Screen / flow state | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Rules | No loading: static card, usable at once. The registry is checked behind it (FR-43) | Not reachable: the card is fixed text | A registry failure shows on Setup, as v2 (FR-43, FR-44) | Card shown, Tiếp tục focused (`states/b-rules.png`) |
| Setup | Usable at once; art loads in the background (A-68) | Empty names field, "0 / 200", Chia vai `aria-disabled` with its reason; 60 s preset selected; window "51 đến 57 giây" | v2 issue list and registry panels. A clock value that is not a preset disables Chia vai and shows the presets (FR-02) | Valid list, preset chosen, window shown, Chia vai focused (`states/b-setup.png`) |
| Reveal (Assembly) | "Đang chia vai…", then face-down cards with "Đang tải nhân vật a/b", as v2 | Not reachable: Chia vai needs at least 1 name | Find: not found, or several matches listed (v2). Art failure falls back to the placeholder with the badge | All cards face-up; Ra vạch xuất phát focused (`states/b-reveal.png`) |
| Ready (start line) | Start the race waits for no art (A-135); faction placeholders draw until strips load | Not reachable: a race has at least 1 runner | A WebGL failure is caught on Setup (v2 `webgl_unavailable`) | All drawn runners idle in their rows with name tags, ticks at 0, clock at the preset, Tìm người chơi offered, Bắt đầu đua focused (`states/b-ready.png`) |
| Countdown | Digits are timed from the press on the wall clock (FR-13) | - | Đếm lại pressed at or after race time 0 is ignored, silently (FR-56) | 3-2-1 with Đếm lại and Dừng đua (`states/b-countdown.png`) |
| Racing | A strip still loading draws its faction placeholder | Find with an empty field shows nothing | Find not found or several matches: list of up to 10 opens above the field (v2 erratum); stop dialog (`states/b-stopdialog.png`) | Racing with tags, leaderboard and lead-change banner (`direction-b-race-200-1920.png`, `direction-b-race-19-1920.png`); a found runner followed for 3 s (`states/b-find.png`) |
| FinalStretch | as Racing | as Racing | as Racing | Enlarged clock, camera tighter (`states/b-finalstretch.png`) |
| Finishing | as Racing | - | A stop confirmed in the step that records the winner is discarded; the dialog closes (FR-41) | Winner card and "Đã về đích 1 / 200" (`states/b-finishing.png`); after 3rd place, Xem kết quả (`states/b-skip.png`) |
| Verification | The still comes from the snapshot, so nothing loads | - | No error path: nothing is decided here | Finish (`states/b-verification.png`) and time-ran-out (`states/b-verification-timeout.png`), 2.5 s |
| Podium | If the winner's art is not loaded, the placeholder victory pose shows | Fewer than 3 runners: as many places as runners (FR-59) | No error path | Top 3, confetti, Kết quả chung cuộc focused (`states/b-podium.png`) |
| Final results | - | - | No error path | Ranked list, DNF last (`states/b-results.png`) |
| Cancelled | - | - | Shown within 1 s of the confirm (NFR-16) | "Đã dừng đua, không có người thắng" for 2 s (`states/b-cancelled.png`), then the standings at stop with Cuộc đua mới (`states/b-standings.png`) |

The A and C race states are drawn in `states/a-*.png` and `states/c-*.png` and on their sheets. Rules, Setup, Reveal, Podium and Final results are the same in every direction.

### String table, version 3

The v2 table (`design-spec.v2.md`, String table) stands except for the keys below. ★ marks the nine strings Virgo accepted (A-158, FR-64). The English of those nine is proposed, as A-158 says. The other new Vietnamese strings are proposals (A-178).

| Key | Tiếng Việt | English | Status |
|---|---|---|---|
| `time_left` | Thời gian còn lại ★ | Time left | changed |
| `st_racing` | Đang diễn ra ★ | In progress | changed |
| `stop` | Dừng đua ★ | Stop race | changed |
| `stop_title` | Dừng đua? | Stop the race? | changed (follows ★) |
| `top10` | Top 10 ★ | Top 10 | changed |
| `course` → `participants` | {n} người tham gia ★ | {n} participants | changed |
| `find_label` | Tìm người chơi ★ | Find a participant | changed |
| `follow` | Theo dõi dẫn đầu ★ | Follow the leader | changed |
| `legend_found` | Người chơi đã chọn ★ | Selected participant | changed |
| `on_line` | Vạch xuất phát | On the start line | new (A-190) |
| `find_selected` | Người chơi đã chọn: {name} | Selected participant: {name} | new (find result, FR-26) |
| `camera` | Vùng quan sát ★ | View area | changed |
| `rules_title` | Cách cuộc đua diễn ra | How the race works | new |
| `rule_looks` | Vai chỉ đổi hình dáng nhân vật, không đổi tốc độ hay cơ hội thắng. | A role changes how a character looks, never its speed or its chance to win. | new |
| `rule_first` | Người đầu tiên chạm vạch đích là người thắng. Hạng 2 và 3 là hai người về đích tiếp theo. | The first runner over the finish line wins. 2nd and 3rd are the next two over the line. | new |
| `rule_random` | Nếu đồng hồ về 0 mà chưa đủ người về đích, mỗi hạng còn trống được chọn ngẫu nhiên, mọi người chưa có hạng có cơ hội như nhau. | If the clock reaches zero first, each open place goes to a runner picked at random; every runner not yet placed has the same chance. | new |
| `continue` | Tiếp tục | Continue | new |
| `clock_label` | Đồng hồ cuộc đua | Race clock | changed (presets replace free entry) |
| `preset` | {t} s | {t} s | new |
| `window` | Người về đích đầu tiên dự kiến sau {a} đến {b} giây | First finish expected at {a} to {b} s | new |
| `fixed_rules` | Ba giải: nhất, nhì, ba. Tốc độ được canh theo đồng hồ, như nhau cho mọi người. | Three prizes: 1st, 2nd and 3rd. Pace is set by the clock, the same for everyone. | new |
| `show_rules` | Hiện thẻ luật chơi khi bắt đầu | Show the rules card at the start | new |
| `to_line` | Ra vạch xuất phát | To the start line | new (A-139) |
| `st_ready` | Sẵn sàng | Ready | new |
| `st_final` | Nước rút | Final stretch | new |
| `st_finishing` | Đang về đích | Finishing | new |
| `restart` | Đếm lại | Restart countdown | new |
| `lead_change` | {name} vươn lên dẫn đầu | {name} takes the lead | new |
| `leader_pct` | Dẫn đầu {p}% | Leader {p}% | new |
| `finished` | Đã về đích {n} / {N} | Finished {n} / {N} | new (FR-65) |
| `crossed` | Về đích sau {t} giây | Crossed after {t} s | replaces `decided_finish` |
| `skip` | Xem kết quả | Skip to results | new (A-150) |
| `ref` | Trọng tài kiểm tra | Referee check | new |
| `ref_title` | Xác nhận về đích | Finish confirmed | new |
| `ref_random` | Chọn ngẫu nhiên, cơ hội như nhau trong {m} người chưa có hạng | Random pick, equal chance among the {m} runners not yet placed | new (FR-58) |
| `ref_note` | Hình chụp từ vị trí đã ghi tại bước quyết định. Không quyết định lại. | Still from the positions recorded at the deciding step. Nothing is decided again. | new |
| `podium` | Bục trao giải | Podium | new |
| `final` | Kết quả chung cuộc | Final results | changed (FR-60, R-002) |
| `dnf` | Chưa về đích | DNF | new (FR-60) |
| `cancelled` | Đã dừng đua, không có người thắng | Race stopped, no winner | new (FR-40) |
| `standings` | Vị trí lúc dừng | Positions at stop | new |
| `not_result` | Không phải kết quả | Not a result | new |
| Removed | `stopped` notice, `legend_density`, `cut`, `to_go`, `decided_timeout`, `final_note` | | superseded by the flow above |

No string says "chính thức" or "official" except the credit's negation, "không chính thức" / "unofficial" (FR-38). An automated copy check must allow that one negated form.

## Tokens

These are the built tokens (`src/styles/tokens.css`) plus the v3 additions. Sizes are given at 1920x1080. A-168 keeps the built colour values.

| Token | Value | Role |
|---|---|---|
| color.plate | #241B5E | Base, top bar, bottom band, tag fill (at 92%), primary on light screens |
| color.plate-2 | #3A2F7A | Status chip, podium places 2 and 3, the top 3 rows of results |
| color.signal | #FFD23F | Only: the clock, the leader (tag, rank numeral, diamond), the winner (card border, podium place 1), the primary action on dark grounds, focus on dark grounds, pressed Follow (FR-63, SR-3) |
| color.sky / field / road | #FFD9B0 / #6DBE8B / #C98B5A | Scenery ground (unchanged) |
| color.surface, ink, muted-on-plate, error, density | as v2 | Panels and cards, text on light, secondary text on plate, stop confirm and the "not a result" mark, the progress line |
| scene.hill | #E6B08F | Far parallax layer (0.15) |
| scene.tree / tree-shade / tree-light | #4F9C6E / #3D7F57 / #78BF8F | Near parallax layer (0.5) |
| scene.fence / trunk | #8A5A3A / #7A4D2F | Near layer |
| scene.speck | #D69C6C / #B37548 | Track dither, world-fixed |
| scene.lane | #FFF0DC at 80% | Lane lines |
| scene.pixel | 4 px (2 px at 360) | One scenery pixel |
| tag.bg | #241B5E at 92% | Name tag fill |
| tag.text | 15 px Be Vietnam Pro 600, line 1.2 | Name tag |
| tag.max | 18 code points, then "…" | FR-52, A-145 |
| tag.radius / padding | 6 px / 4 x 7 px | |
| font.display | Barlow Condensed 600/800 | Brand, clock, countdown, announcements, winner, headings, ranks, primary buttons (FR-63) |
| font.text | Be Vietnam Pro 400/600 | Everything else |
| size.clock | 76 px, line 0.9; digits about 53 px | Top-bar clock (NFR-09 asks at least 48 px) |
| size.clock-final | 120 px | FinalStretch clock |
| size.countdown | 300 px | 3-2-1 |
| size.banner | 30 px display | Lead-change banner |
| size.name-min | 13 px | List names after shrinking (FR-47) |
| size.target | 44 px | Every control (SC 2.5.8) |
| row.count / pitch (B) | 10 / 82 px | A-170 |
| art.cell / art.frames | 128 px, baseline 120, bottom-centre anchor / 8 frames per animation in a 1024 x 128 strip | Folded errata (FR-49) |
| art.scale | 0.5x (B), followed 1.0x; podium winner 2.0x of the stage cell | NFR-15 |
| draw.overlap-max | 20% of the smaller figure box | A-169, NFR-19 |
| camera.focus | 40% of the race-area width | NFR-21 |
| camera.span | at least 5% (B), up to 15%, fitted to the top 10 | A-171 |
| motion.pan | 400 ms ease-out; a cut under reduced motion | FR-27, A-160 |
| motion.span | 600 ms ease-in-out | A-171 |
| motion.rank | 300 ms | FR-61 |
| motion.banner | 3 s hold, at most 1 per 3 s | FR-61, A-157 |
| motion.verify | 2.5 s | FR-58, A-148 |
| motion.cancel | 2 s | A-151 |
| radius.control / card / panel / tag | 12 / 14 / 18 / 6 px | Different radius per nesting level |
| icon | one set, 24 px grid, 2 px stroke, round caps | FR-63: stop, sound, fullscreen, find, follow, restart, triangle marker, eye, check, dice |

## Accessibility

Target: **WCAG 2.2 AA** in every state and both languages. The ratios were computed by script from the token values. A colour with alpha is composited over its real ground.

| Pair | Ratio | Need | Result |
|---|---|---|---|
| White on a tag over road | 13.6 | 4.5 | pass |
| Plate on a yellow tag, a button or podium place 1 | 10.44 | 4.5 | pass |
| Signal on plate (clock, leader rank, banner border) | 10.44 | 4.5 / 3 | pass |
| White on the leaderboard over sky | 13.22 | 4.5 | pass |
| Muted lavender on the leaderboard over sky | 7.89 | 4.5 | pass |
| Muted lavender on plate (labels, DNF) | 8.99 | 4.5 | pass |
| White on error (stop confirm) | 8.02 | 4.5 | pass |
| Plate on sky (light screens, light-surface focus ring) | 11.34 | 3 | pass |
| Signal on sky | 1.09 | - | never used: on light screens the focus ring is plate with a white inner ring (review H4) |
| Progress tick (white 55% on plate); line (density on plate) | 5.45; 4.70 | 3 | pass |
| Camera-window border (white 70% on plate) | 8.02 | 3 | pass |
| Followed ring: white on road; its plate edge on road | 2.87; 5.26 | 3 | the plate edge carries contrast |
| Lane line on road | 2.56 | - | decorative: rows are also told apart by position and alternate shading |
| C only: square numbers on road | 2.08 | - | decorative; see "If Virgo picks A or C" |

- **Not colour alone (SC 1.4.1).** The followed runner has three cues: a ring shape, a triangle icon in its tag and an outline in the leaderboard. The leader has a yellow tag and also rank "1". The selected preset has a check icon. DNF is text. "Not a result" is text with a border.
- **Text over the canvas (R-010, SC 1.3.1).** Every tag, label and banner is HTML.
  - The canvas is `aria-hidden`.
  - The leaderboard is the accessible list of the race: an `<ol>` named "Top 10".
  - The progress bar is `role="img"`, its name the leader's percentage.
  - Lead changes, the finished count, find results, Verification and Cancelled use polite live regions, except Cancelled, which uses `role="alert"`.
  - The clock is `role="timer"` and is not announced every second.
- **Focus (SC 2.4.3, 2.4.7, 2.4.11).** Each state's primary takes initial focus: Tiếp tục, Chia vai, Ra vạch xuất phát, Bắt đầu đua, Xem kết quả, Kết quả chung cuộc, Đua lại, and Cuộc đua mới on the standings. In the stop dialog it is Tiếp tục đua, and Escape cancels.
  - Focus ring: signal 3 px with a 3 px offset on dark grounds; plate with a white inner ring on light grounds.
  - When a control is withdrawn (Dừng đua after the winner, Đếm lại after race time 0), focus moves to the next control in the top bar, never to the page body.
- **Targets (SC 2.5.8).** Every control is at least 44 px.
- **Motion (SC 2.3.1, 2.2.2).** Under `prefers-reduced-motion`:
  - camera pans and span changes become cuts;
  - leaderboard rows move without animation;
  - the lead-change banner appears and disappears without sliding, and the live region still announces;
  - characters hold frame 0 of their animation;
  - parallax layers stay still and the track scrolls in steps;
  - confetti is static, and the Verification line shows its time as text.

  No element flashes more than once in any second.
- **Timing (SC 2.2.1).** The 2.5 s Verification and 2 s Cancelled beats hold no controls and lose no information: Podium and the standings repeat everything they show.
- **Language (SC 3.1.1, 3.1.2).** The page `lang` follows the toggle. Names carry `lang="vi"`; role names carry the active language.
- **Vietnamese gate.** Both faces are self-hosted with the Vietnamese subset. The mockups load them from `node_modules/@fontsource`, with no CDN. Stacked diacritics in tags (15 px, line 1.2), list names (13 to 15 px) and display headings (30 to 120 px, line 1.15) rendered without clipping in the PNGs, for example "Trương Thị Mỹ Xuân…" and "Kết quả chung cuộc". This was checked by eye on the renders, not by a pixel test.
- **Reflow (SC 1.4.10).** The 360 px renders reflow without horizontal scroll. They are direction evidence only (A-175).

**Design record**
- Direction: B · Làn bơi (the dealt pick; recommended in an unattended run, picked by Virgo at P3, row 22). A · Tầng tên and C · Bàn cờ are drawn on their sheets.
- Signature: the name rides in the runner's own lane, behind the figure, with the leader's tag in yellow and the followed runner ringed.
- Floor: pass on the rendered states.
  - Contrast was computed for every pair above.
  - The draw and hide rules give 0 tag collisions and no overlap above 20% while the leader is followed, by construction (rule properties replayed on engine positions, not build measurements). With another runner followed, up to 1.1% of frames go above 50% (decision 2).
  - Race area at least 75.5% in every racing state for B, measured in the DOM; bottom band 8.9%, one ranked list, followed runner at 40%.
  - 0 clipped list or card names in the DOM checks.
  - Reduced motion is specified for every state. Every colour, size and radius goes through a token.
  - The clock was raised from 56 to 76 px during verification to meet NFR-09.
- Reflexes kept: the brand plate in yellow. The game-show palette is the brand (v2) and the logo is key information on every screen. No other reflex is kept.
- Finish: tabular figures on the clock, counts, times and percentages, yes; focus ring per surface, yes; selection colour (signal on plate), yes; scrollbars, not specified.
- Material still needed: one real 200-runner race recorded at the 60 s preset with the version 5 pacing (Task 6.b). The mockups use today's unpaced engine, about 22 s from start to first finish, so the pack spread at the true pace is unproven.
- Open trade-offs:
  - (High, unmeasured) Frame rate. Ten HTML tags repositioned every frame, the per-frame draw and hide rules, an animated leaderboard and the scenery canvas all add work that WI-02's 120.5 fps never included. Task 6.a must measure this screen before the rest is built (R-11, A-161); SR-4 (canvas tags) is the fallback.
  - (Medium) On average 0.7 to 1.0 of the top 10 are not drawn at 200 runners, by the draw rule (A-169).
  - (Medium) C is below 75% race area in three racing states as drawn.
  - (Medium) About 60% of the race width ahead of the leader is empty track by NFR-21's 35% to 45% placement; the leaderboard and winner card use part of it.
  - (Medium) Final results at 200 runners are specified (scroll, top 3 pinned) but drawn only at 19 runners.
  - (Low) Motion was not seen: every render is a still.
  - (Low) 1280x720 relies on uniform scaling (DA-01) and was not rendered.
  - (Low) The 360 px phone renders show only 2 to 9 tags. Phone layouts are Epic-5.
- Status: DONE, revised after P3 observer round 1.

### Assumptions

| ID | Assumption | Basis | Relation |
|---|---|---|---|
| A-167 | This run's design-log entry and deal log are kept in `design/wi-20261210-01/` (`design-log-entry.md`, and the deal log, a copy seeded from `docs/design/design-deal-log.json`), because this step may write only under `design/`. Merging them into `docs/design/` is an open question | brief's write scope | adds (process) |
| A-168 | The built colour values (#241B5E, #3A2F7A, #FFD23F) stay. A-156 and SR-3 quote the review's palette (#241B58, #3B3078, #FFD43B), which differs by a few units per channel. The built values are the ones WI-02 and WI-03 shipped in `src/styles/tokens.css`; Virgo kept the built set (row 25) | `src/styles/tokens.css`; A-156 | **confirmed** by Virgo, row 25: SR-3 and A-156 use the built values |
| A-169 | Draw rule: candidates are the top 10 (A-186 for a found runner). The followed runner and the leader are never skipped; every other figure, in rank order, is not drawn in a frame where it would cover a drawn figure by more than 20% of the smaller box, and returns only below 15%. Figures outside the race area are not drawn. An undrawn runner stays in the leaderboard and on the progress bar. Without the rule, NFR-19 fails in every direction (measured above) | NFR-19, FR-17, A-154; `tools/geometry.mjs` | **confirmed** by Virgo, row 23: NFR-19 gains the leader–followed exception (about 1% of frames) |
| A-170 | Track row = lane mod R, with row 0 at the top (R = 10 for B, 5 for A, 6 for C) | FR-16, A-143 | within FR-16, A-143 |
| A-171 | Camera span: at least the direction's minimum (B 5%), widened up to 15% until every candidate fits behind and ahead of the followed runner with 3% of the width to spare. Changes ease over 600 ms and never reorder x. FinalStretch uses 70% of the minimum | FR-27, FR-57; review H2 | adds (FR-27 sets no span) |
| A-172 | The followed runner sits at 40% (the middle of 35% to 45%). Within 10% of the finish, the camera stops with the finish line at 40% | NFR-21 | within NFR-21 |
| A-173 | Tags: inside the lane behind the figure at 55% of its height; above the head when there is no room behind, never ahead of the figure; the name only (A-187); the leader's tag yellow and stacked above the followed tag when they meet; the followed runner's tag outlined with a triangle marker | FR-52, A-145, A-146 | within FR-52 |
| A-174 | ~~Ranks in lane order on the start line~~ | - | **replaced** by A-190 (Virgo row 24) |
| A-175 | The 360 px renders are direction evidence only. Phone layouts stay in Epic-5, and NFR-18 is not applied at 360 px | Epic-6 scope; SR-2 (desktop only) | within (Epic-5 scope) |
| A-176 | Race area = the camera view's box minus every opaque panel laid over it (leaderboard, banner, FinalStretch clock, winner card, referee and Cancelled panels), as a share of the viewport, measured with `getBoundingClientRect` | NFR-18 | adds (measurement rule) |
| A-177 | The clock shows m:ss (FR-51), 76 px Barlow Condensed 800, digits about 53 px at 1080p. This replaces v2's "00:42" and 56 px | FR-51, NFR-09 | within FR-51, NFR-09 |
| A-178 | The new Vietnamese strings outside A-158's nine (Đếm lại, Nước rút, Trọng tài kiểm tra, Xác nhận về đích, Bục trao giải, Vị trí lúc dừng, Không phải kết quả, {name} vươn lên dẫn đầu and the rest marked "new") | FR-64 covers only the nine | **confirmed** by Virgo, row 25; wording may be tuned in build |
| A-179 | Verification: the dimmed deciding-step still, a signal finish line, and a referee panel at the right with a 2.5 s fill line. The time-ran-out version shows no finish line and no times | FR-58, FR-69, A-148 | within FR-58 |
| A-180 | Podium: places 2-1-3, winner victory pose at 2.0x of the stage cell (384 px at 1080p, the v2 E-03 exception), places 2 and 3 idle at 1.0x | FR-59; v2 | within FR-59 |
| A-181 | Lead-change banner: display 30 px, top centre of the race area, 3 s hold, the same text in a polite live region | FR-61, A-157 | within FR-61 |
| A-182 | Scenery is drawn on one canvas at 4 screen px per scenery pixel (1080p) with the scene tokens; markers have HTML labels | FR-62, A-155, R-010 | within FR-62 |
| A-183 | Final results at 200 runners scroll for the host with the top 3 pinned. DNF rows show a plain muted "Chưa về đích" and no time | FR-60, A-163; review M2, M3 | within FR-60 |
| A-184 | Standings at stop show distance as a percentage and no rank numbers, so they cannot read as a result | A-142, FR-40 | adds |
| A-185 | The Rules card's second statement also says that 2nd and 3rd are the next two over the line | FR-53, A-138, FR-68 | adds (FR-53 names three statements; the prize rule is folded into the second) |
| A-186 | A followed runner outside the top 10 (a find) replaces the 10th candidate, is drawn at 1.0x at 40%, and the leader stays drawn. If the leader falls outside the 15% span, its tag shows at the right edge with a forward arrow | FR-26, FR-27, NFR-20 | **departs** from FR-17's "the lead pack" during a 3 s find |
| A-187 | Name tags carry no rank number; the leaderboard is the only ranked list | FR-17, NFR-18 | within |
| A-188 | The Finishing winner card shows the winner only (name, role, crossing time); 2nd and 3rd appear first in Verification | FR-65, FR-17, NFR-18 | within |
| A-189 | After the camera stops at the finish, runners who cross run on behind the leaderboard and winner card; the finished count covers them | FR-65, A-172 | adds |
| A-190 | Ready and Countdown: the leaderboard panel, titled "Vạch xuất phát", lists the first 10 names in lane order without rank numbers; no leader tag, diamond or percentage; ranks and the leader appear at GO | Virgo row 24; FR-55, NFR-18 as amended | **confirmed** by Virgo, row 24 |

### Open questions

Virgo answered the P3 decisions on 2026-12-10 (rows 22 to 25, first screen). Still open:
- **Find on the start line.** FR-26 lists READY but speaks of reveal cards. The start line now offers Tìm người chơi; confirm that reading.
- **The design log (A-167).** Merge `wi-20261210-01/design-log-entry.md` and the deal log into `docs/design/`? That is outside this step's write scope.
- **Not done in this run (stated plainly).**
  - No motion was rendered; the frame-rate cost is unknown until Task 6.a.
  - 1280x720 was not rendered; English only for B racing (`states/b-racing-en.png`).
  - The pack spread was not checked under the version 5 pacing (Task 6.b data).
  - The leader edge tag (A-186) is specified but never triggered in the sampled races.
  - The C board path still lacks the followed-runner marker and the start and finish labels.
  - The design canvas artifact was not updated: the mockups are local HTML and PNG.

### Errata of the build, 2026-12-11 (WI-20261210-01)

"Row" below means a numbered row of Virgo's answers in `docs/discovery/werewolf-chase/handoff.md`. A-200 to A-204 are assumptions of the Solution Brief `docs/delivery/WI-20261210-01/solution-brief.md`. These lines supersede the body where it says: the camera "draws at most 10 characters" and the draw rule (A-169, row 23); "Ten shared rows" and the leader at 1.0x (direction B); and the NFR-19 gate on overlap. Every other statement above stands.

- 2026-12-11, NFR-19 gate (A-200): the only gated overlap was the leader-followed pair, at up to 1.1% of frames.
- 2026-12-11, NFR-19 measured: on the paced engine that pair measured 0.19% to 1.02% (Task 6.a, before rows 33 to 36).
- 2026-12-11, NFR-19 after rows 33 and 34: every runner in view is drawn, in 5 rows, so overlap is reported, not gated (`docs/delivery/WI-20261210-01/spike/task-6a-report.md`).
- 2026-12-11, find on the start line (A-201): a single match is followed for 3 s on the start line as in Racing, and highlights the card on the Reveal. Find is offered from the start line through Finishing, not in the countdown or after FINISHED.
- 2026-12-11, lead changes (A-202): the lead-change banner shows only while no winner is recorded (Racing and Final stretch).
- 2026-12-11, Finishing with nobody across (A-203): the race enters FINISHED at the clock's zero; Finishing shows no winner card or count, the camera does not cut to a picked runner, and Verification names the random picks.
- 2026-12-11, finish beat (A-204): the beat starts at the first FINISHED frame and lasts 1,500 ms, then Verification shows for 2.5 s.
- 2026-12-11, drawn figures at 300 s (row 31): the means of 7.9 to 9.1 of 10 are superseded by row 34.
- 2026-12-11, leader size (row 33): the leader is drawn at 0.5x like the pack; only a found runner is drawn at 1.0x.
- 2026-12-11, everyone in view (row 34): every runner inside the camera window is drawn, in 5 rows (lane mod 5), with more scenery. Task 6.a re-measure on the final engine (row 40): drawn 80 to 200 of 200 per frame on average, median 120.5 fps, 1% low 96.2 to 107.5 fps, peak texture 53.4 to 54.4 MB.
- 2026-12-11, stagger depth (row 35): each runner has a lane-derived offset inside its row and draw order follows on-screen y across rows.
- 2026-12-11, track tags (row 36): tags for up to 50 runners in view, at least 12 px, 0 collisions in the re-measure (mean 17.2 to 24.6 shown, up to 34).
- 2026-12-11, strips and start line (row 37): 0.5x runners use 512x64 strips and a found runner the full strips; the start line waits for the drawn runners' art, so `popInFrames` is 0 in every race of the final-engine re-measure (1 to 2 before the hold).
- 2026-12-11, unreachable parts (row 38): a race ending at the clock with nobody across, an all-random Verification and a non-preset clock are proven by unit tests (`finishing.test.ts`, `results-text.test.ts`, `setup-parse.test.ts`), not in the shipped app.
- 2026-12-11, start-line buttons (design review RV-UX-SA-04): **Bắt đầu đua** and **Cuộc đua mới** sit in the top bar, not in the bottom band. Accepted by the design review as built.
- 2026-12-11, final stretch chip (RV-UX-SA-05): the status chip keeps its racing label while the panel says "Nước rút". Accepted as built.
- 2026-12-11, winner card (RV-UX-SA-06): the winner card sits at the bottom right, not under the leaderboard. Accepted as built.
- 2026-12-11, follow to the line (row 39, Virgo): the camera follows the followed runner until it reaches the finish line, then holds with the line at 40% of the width. This supersedes the stop once the followed runner is within 10% of the finish.
- 2026-12-11, speed model (row 40, option D): the engine adds mild catch-up, wider speed draws and a wider final stretch, with no role, name or lane input. The pack stays tighter and the lead changes more often (at 200 runners and 60 s, 33 to 46 leader changes per race on screen), which the "Judged by" overlap and pack-spread figures above did not measure.
- 2026-12-11, leaderboard rows (row 41): each rank is a fixed row (22 px at 1280x720) with an aligned rank column, and no row slides. A changed name crossfades within its row from half opacity, and a slot that changed within the last 500 ms swaps at once; reduced motion is instant.
- 2026-12-11, bottom band (V-02, V-03): the participant count sits in the band's top row, ending 4 px before the bar. When the leader's and the followed runner's bar labels would overlap, they go to opposite sides of their markers.
