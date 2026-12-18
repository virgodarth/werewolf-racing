# Design spec: MA SÓI RACE, the race as a journey (WI-20261211-01), version 5

2026-12-16 · version 5 · direction A accepted by Virgo at P3 on 2026-12-16 (answers Q-50) · amendment 1 (role line) settled by Brief v3; amendment 2 (track band, at the end) is **proposed**

This spec adds to direction B "Làn bơi" as built at `7ab0a87` (design spec v3 and its errata; "row n" below means a numbered row of Virgo's answers in `handoff.md`). Anything not named here stays as built. Where this spec and the requirements v7 delta (`../../wi-20261211-01/requirements-delta.md`) differ, the delta wins, except for three named departures, each raised for Virgo:

- **A-355:** the leader's crown and number are plate ink on the built gold tag, not gold glyphs (FR-99). Raised as Q-54.
- **A-357:** the crown and triangle are SVG icons from the icon set, not the characters ♛ and ▲ that FR-99, FR-100 and FR-102 write. Raised with Q-54. Everywhere below, "[crown]" and "[triangle]" mean the icon.
- **A-360:** "Đang theo dõi {n}" sits under the find field, not beside it (FR-108). Raised as Q-53.
- **Small wording differences (no question):** the English finish text uses the correct ordinal suffix ("1st", "2nd", "3rd", "37th") where FR-110 writes "{k}th"; and when the leader is followed, the status line starts with [triangle] and the runner number ("[triangle] {n} · …"), which FR-110 does not specify.

**Summary.** The course reads as five places, from the village square to the lantern festival. The places live in the sky and the green strip above the fence, and the track and rows stay as built; tags gain markers and, for the leader, the followed runner and the top 10, a role line (amendment at the end). The leader's tag carries a crown and a number. The followed runner's tag carries a triangle, a number and a pointer. When the leader is the followed runner, one tag carries both. The header names the place. The footer bar marks halfway with a bridge and the finish with a flag.

**How we know it works.**
- NFR-48 viewer test: with the progress bar covered, at least 4 of 5 viewers say "halfway" within 3 s of the camera passing 50%. At least 4 of 5 also point to their own runner within 3 s of an overtake.
- NFR-40 frame-rate gate (Task 7.a): rice fields, the blend and riverside with 200 runners must hold median ≥ 108 fps and 1% low ≥ 86 fps before the other three settings are drawn.
- The boards already meet the floor checks below. Neither target is measured yet.

**Evidence.** The board is `board.html`, `board.css` and `board.js`, with 17 renders in `boards/` (the amendment added `dense-1920-vi`; `s3-*`, `fs-1920-vi` and `parts-1920` were re-rendered with role lines, the others still show name-only tags) and measurements in `measures.json`. It draws seeded 200-runner positions (seed 20261210, 60 s clock) and the shipped role sprites.

| Board | Frame | Shows |
|---|---|---|
| `s1-1920-vi`, `s1-1280-en` | start line, everyone at 0 | S1 Village square, Ready: starting arch, no leader |
| `s2-*` | 50% frame shifted to 30% | S2 Rice fields: a found runner followed (1.0x, ring, pointer), 50 name-only tags (before the amendment), the egret |
| `s3-*` | 50% frame | S3 Riverside: the halfway bridge, a found runner followed, crown and triangle close on the bar |
| `s4-*` | 50% frame shifted to 70% | S4 Bamboo grove under reduced motion; the leader followed (combined nameplate) |
| `fs-*` | real 90% frame | S5, FinalStretch: the "Nước rút" panel over the lantern strip |
| `s5-*` | real finish frame | S5, Finishing: finish arch, confetti after a real crossing, the followed runner's place and time |
| `blend-*` | 50% frame shifted to 40% | The S2-to-S3 blend, with the find list open on many matches |
| `directions-1920` | 50% frame | The three directions on the same frame at 1280x720 |
| `parts-1920` | - | Find list with none, one and many matches; tag kinds; three bar cases; location labels; status lines |

The boards use three seeded frames (50%, 90% and finish); `s1` is the start line with every runner at 0, and the 30%, 40% and 70% scenes shift the 50% frame by a constant. Every board is a still.

## Design need

On the built screen, race distance shows only on the progress bar, and viewers misread who leads and who is followed. The viewer in the room, at 1920x1080 on a projector or the reference Mac, must be able to:

1. tell which of the five places the race is in from the scenery, with the bar covered (G-04, NFR-48);
2. find their own runner in a 200-runner pack and never confuse it with the leader (FR-99 to FR-101);
3. find a runner by number or name and keep watching that runner (FR-104 to FR-110).

Constraints:
- Direction B's layout, tokens, type and the 50-tag rule stay (Virgo, 2026-12-11).
- Detail goes above the fence, and the running surface stays quiet (FR-93).
- Scenery reads only the camera and draws no randomness (BR-15, BR-16).
- All text is HTML (R-010).
- Signal yellow marks key information only (R-019).
- All art is original (BR-19).

## Directions considered

The existing design system (direction B) fixes layout, tokens and type. Three directions vary only how the journey and the markers read (`boards/directions-1920.png`).

| Direction | Where the place lives | Markers | Weakness |
|---|---|---|---|
| A · Đường làng | Sky colour, far silhouette, strip ground and props, tall props beyond the fence, the moving details | As FR-99 to FR-103 ask | Five code-drawn settings cost frame time (RK-26) |
| B · Cờ hiệu (marker-led) | The built meadow, a sky tint and the three landmarks | Pennants on poles above the leader and the followed runner, a gold ring for the leader, five place ticks on the bar | The scenery alone cannot say where the race is, so NFR-48 fails. The poles rise across the upper rows |
| C · Bản đồ hành trình (route map) | The band: five illustrated segments with place names | Crown and ticks on the map | Find and follow move to the top bar. The map carries the place, so the covered-bar test fails by design |

## Chosen direction

**Recommended direction: A · Đường làng (A-350; Virgo picks at P3, Q-50).** It is the only one of the three that can pass NFR-48 by construction, and it keeps the band and the track as built.
- B's pennants are the strongest marker, but they put tall shapes over the pack.
- C suits a short phone bar, but on desktop it moves the place back onto the bar.

Principles of A:
1. The place is above the fence; the race is below it.
2. Every landmark sits at track speed on its exact percentage.
3. The leader is gold and the followed runner is white, each with a shape cue.
4. Nothing new is drawn on the running surface.

## Screens and states

Only the race screen changes. The location label does not show on Rules, Setup, Reveal, Verification, Podium, Results or Cancelled (A-347).

| Race screen state | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Ready (start line) | Scenery is code-drawn, so nothing loads; runners show faction placeholders until their strips load (built) | Not reachable: a race has at least 1 runner | A WebGL failure is caught on Setup (built) | S1, starting arch, label "Quảng trường làng", no crown, list titled "Vạch xuất phát" (`s1-*`) |
| Countdown | as Ready | - | built | as Ready, with 3-2-1 |
| Racing | as Ready | An empty find field shows no list | Find with no match shows the 0-match line | Settings by position, marked tags, bar markers (`s2-*`, `s3-*`) |
| FinalStretch | as Racing | as Racing | as Racing | The built "Nước rút" panel at the top centre; the top-bar clock and its caption hide (built); the location label stays (`fs-*`) |
| Finishing | as Racing | Before the first crossing: no confetti and no finish text | A stop confirmed in the deciding step is discarded (built) | Finish arch, confetti at the arch after a real crossing, the followed runner's place and time (`s5-*`) |
| Time runs out before the followed runner crosses | - | No confetti if nobody crossed (BR-17) | - | "Chưa về đích". If the runner fills a place by random pick: "Hạng {p} · Chọn ngẫu nhiên". See "Follow status" |

| Part or mode | State | What shows | Board |
|---|---|---|---|
| Find list | 0 matches | One line: "Không tìm thấy “{q}”" | `parts-1920` |
| Find list | 1 match | The row alone, selected; Enter follows it | `parts-1920` |
| Find list | many matches | "{k} người khớp. Chọn một:" (k = rows listed, at most 10, as built) | `blend-*`, `parts-1920` |
| Find list | "201" with 200 runners | No number match; only names starting "201", else the 0-match line | not drawn |
| Find list | on the start line | Rows without rank | not drawn |
| Leader followed | button pressed | No "Đang theo dõi"; the leader carries the combined nameplate | `s4-*`, `fs-*`, `blend-*` |
| Found runner followed | button not pressed | "Đang theo dõi {n}"; 1.0x figure, ring and pointer | `s2-*`, `s3-*` |
| Reduced motion | on | See "Reduced motion" | `s4-*` |
| Leader and followed close on the bar | within a label width | Labels on opposite sides of their own markers (built V-03); at an end, both on the side with room | `s3-*`, `parts-1920` |
| Runner marker on a landmark | crown or triangle at 50% or 100% | Drawn over the bridge or flag (see "Footer and bar") | `s3-*`, `s5-*` |

### Layout (1920x1080; 1280x720 is the same layout scaled uniformly, as the build scales its stage)

| Region | Change | Box |
|---|---|---|
| Top bar | Location label after the status chips: a 22 px pin icon in muted lavender, then the place name in 20 px Be Vietnam Pro 600 white, behind a 2 px plate-2 rule | y 0 to 72 |
| Sky | The setting's sky, in three 32 px bands | y 72 to 168 |
| Strip | Setting ground and props, the moving details, the upper parts of landmarks | y 168 to 296 |
| Tall props | Rise from the fence line into the sky, never below y 296 | y 72 to 296 |
| Fence | The setting's fence | y 272 to 296 |
| Track | Unchanged | y 296 to 928 |
| Foreground | Built grass and bushes, one setting accent each, the arches' near posts | y 928 to 984 |
| Band | `7ab0a87` layout, plus "Footer and bar" | y 984 to 1080 |

### The five settings

Setting = the band (§3.1 of the delta) holding `view.center`, the eased course position of the followed runner. **Moving details (A-362).** Each setting has one moving detail (S4 has two, as FR-95 lists). Its instances sit on fixed anchors of the strip layer, one anchor per 300 scenery px (1,200 px at 1080p), placed by a hash of world position. A 1920 px view therefore holds at most 2 instances of a detail. Wall-clock time sets only the animation phase, which is render-only: it never touches the seed stream, the engine or race state (BR-15, BR-16). Under reduced motion each instance is drawn in its still pose.

| Setting | Sky (top, middle, bottom) | Far layer | Strip | Tall props / landmark | Fence | Moving detail (still pose) |
|---|---|---|---|---|---|---|
| S1 Quảng trường làng / Village square, 0 to 20% | #FFC9A0, #FFD3AA, #FFDDB6 | hills #E6B08F, a communal-house roof #C98A70 / #B0705E | earth #E2BE8C; houses (wall #F3D9B8, roof #A8524A) with striped awnings #C0503F / #FFF1E0 | a banyan; starting arch at 0% | brick #B5654F | villagers waving behind the wall (arms down) |
| S2 Cánh đồng lúa / Rice fields, 20 to 40% | #B8DCE8, #C6E3EC, #D6ECEE | mountains #A9C9B8, #86AE9E | paddies #9CCB5B / #86B84A, dikes #B8A26A, a channel #6FA8C8; the distant waterwheel #7A4D2F | areca palms | bamboo rail #B08850 | an egret lifting off (standing in the paddy) |
| S3 Bờ sông / Riverside, 40 to 60% | #A6D2EC, #B5DAEF, #C6E2F1 | karst towers #B4C6D4, #8FA6BC | banks #6DBE8B / #8FBF6A, the river #4F8FB8 with ripples #8EC3DA | a lone tree; the bridge at 50% | wood #8A5A3A | a sampan with a shimmering reflection (reflection still) |
| S4 Rừng tre / Bamboo grove, 60 to 80% | #D6E5B5, #DFEBC4, #E8F0D2 | ridge #8FA585, #6F8E6C | dense culms #5A9A42 / #4E8A3A, nodes #3E6E2E | the bamboo frame: tall culms #6FAE4E on the far side, up into the sky | bamboo #8AA04A | (1) a cluster of leaves #A9D16A drifting above the fence (the same leaves drawn still); (2) a wolf silhouette #2A2233 on the ridge: its animation cycle is 8 s of wall-clock phase, visible for 2 s of it (drawn still, visible, under reduced motion) |
| S5 Lễ hội đèn lồng / Lantern festival, 80 to 100% | #F29E7A, #F6B48A, #FBCB9C | town roofs #A65A55, #8E4A50 | a street #C9845A with a crowd in six shirt colours, none signal yellow | lantern poles #5A3A2A with red #D94A3A and orange #F29A3A lanterns hanging still along the road; the finish arch at 100% | wood | the crowd behind the fence, arms raised (arms down) |

The wolf is a generic sitting-wolf shape, 8 by 7 scenery px, not a roster role (BR-19). S5 is a warm dusk, not night (A-361, NG-29).

### Blend, layers and the label

- **Blend (FR-91).** It spans 4% of the track, centred on 20%, 40%, 60% and 80%, with weight w = smoothstep((c − (b − 2%)) / 4%) of course position c.
  - **Sky:** the bands lerp by w.
  - **Far, strip and tall-prop layers:** the next setting enters from the right (the direction of travel). Its front stands at x = (0.4 + (0.5 − w) × 1.2) × width, so at the boundary (w = 0.5) it is at the followed runner. The front has a 48-scenery-px edge of 2 x 2 blocks that switch by a hash of layer position, with no randomness (`blend-*`).
  - **Track-speed layers:** each 8-px run of fence, landmark and foreground takes its own world position's setting.
  - Panning back from 41% to 38% runs the same function backwards (FR-92).
- **Layer speeds (parallax factor k, the share of track speed).** Sky 0; far 0.15; strip 0.3; tall props 0.5 (the built near layer); fence, landmarks, track and foreground 1.0 (A-335).
  - The sky, far, strip and tall-prop layers follow `view.center`.
  - The fence, arches, bridge, 10% lines and chips, checkered line and foreground are world-anchored.
- **Header label (FR-98, NFR-43).** It switches when `view.center` passes a boundary by more than 0.5% of track in the direction of travel. At exactly 40% it still reads "Cánh đồng lúa" (`blend-*`).
- **Reduced motion (FR-97).**
  - Layer offsets are 0, so each setting is a fixed backdrop chosen by position.
  - The track steps (built), pans cut (built) and figures hold frame 0 (built).
  - Moving details take their still poses, and no confetti shows.
  - Blends and the label still follow position.

### Landmarks (FR-94), world-anchored

| Landmark | Drawing | HTML chip |
|---|---|---|
| Starting arch, 0% | Side-on: a far post #7A3328 from the fence up to y 112, a 120 px banner board #C0503F edged #E8B04A, and a near post stub in the foreground. The white start line is the crossbar seen side-on | "XUẤT PHÁT" / "START", 20 px display, white on #8E3B2E |
| Halfway bridge, 50% | A side-view wooden footbridge #9A6A40 (rails #6E4A2C) arching 208 px over the river, plus two posts and a crossbar above it | "50%" (22 px display, on #8E3B2E), hung from the crossbar. It replaces the built 50% chip. Accessible name "Nửa đường" / "Halfway" |
| Finish arch, 100% | As the starting arch, plus four lanterns, over the checkered line | "ĐÍCH" / "FINISH" |
| Confetti (FR-96) | Shown at the arch, in the strip and sky only, from the first crossing (winner `method` `finish`) until Verification. Colours #D94A3A, #F29A3A, #5AA0D0, #FFFFFF, #8062A8 | none; `aria-hidden` |

Panels win over chips. A landmark or 10% chip under the leaderboard, the "Nước rút" panel, the lead-change banner or the winner card is not shown, though its drawing stays (0 such chips on the boards). The bridge and arches move at track speed over a 0.3 strip, so they slide along the bank as the camera pans; the river is continuous, so the bridge always stands over water.

### Markers on the track (FR-99 to FR-101, FR-111)

| Tag | Content | Fill and ink | Pointer | Other cues |
|---|---|---|---|---|
| Leader | crown icon, number (17 px display), name (15 px) | signal fill, plate ink (A-355) | 7 px triangle in signal, 1.5 px plate edge | rank 1 in signal in the list |
| Followed | triangle icon, number, name | plate 92%, white ink, 2 px white outline with a 1 px plate edge | 7 px triangle in white, plate edge | ground ring (white, 2 px plate edge); outlined row in the list; 1.0x figure when found |
| Combined | crown and triangle icons, number, name | signal fill, plate ink, white outline | as the leader's | the ring; one bar label above: [crown][triangle] {n} · {p}%, and none below |
| Plain | name only; ranks 1 to 10 also carry the role line (two lines, amendment) | plate 92%, white; 12 px before hiding (row 36) | none | - |

- The crown and triangle are 14 px icons from the 24 px icon set (A-357).
- The pointer counts inside the tag's box: 8 px wider when the tag sits behind the figure, 8 px taller when it sits above the head.
- Layout order is built: the followed runner's tag first, then the leader's, then by rank, up to 50, each kept 2 px apart.
  - A plain tag that hits anything tries 12 px, then hides.
  - Key tags never hide. On a clash the leader's tag stacks above the followed runner's, and below a panel a key tag drops under it.
- Measured before the amendment: 0 overlapping tag pairs in 14 race renders, with up to 50 name-only tags and a 12 px minimum. Two-line tags are measured in the amendment.

### Footer and bar (FR-102, FR-103), on `7ab0a87`

| Element | Where (1080p) | Content |
|---|---|---|
| Find field | x 16, label then a 240 x 44 input, y 1006 | built |
| Theo dõi dẫn đầu | 12 px after the input | pressed while following the leader (FR-108) |
| Follow status | under the input, y 1056 to 1073 (A-360) | see "Follow status" |
| Participant count | top row, ending 6 px before the bar | built |
| Bar | line x 705 to 1860, y 1026 | built line, ticks and camera window |
| Bridge | on the line at 50% | 24 x 10 px arch, muted lavender with a plate edge |
| Flag | at 100% | 3 x 26 px white pole, 15 x 10 px cloth (3 x 2 cells of 5 px) pointing back. "Đích" starts 13 px after the bar end, clear of a crown at 100% |
| Leader | crown on the line (20 px, signal with a 2 px plate edge), replacing the diamond | label above the bar: [crown] {n} · {p}%, 16.5 px display, signal; for the combined runner [crown][triangle] {n} · {p}% |
| Followed | built triangle under the line | label below: [triangle] {n}, white. It replaces the built pin, because the found runner is now the followed runner (FR-107) |
| Draw order | - | line, window, ticks, bridge and flag, triangle, crown |

Measured in both languages at both sizes:
- the band is 8.9% of the viewport;
- every band text is inside it with a 6 px margin;
- 0 text-on-text and 0 mark-on-text overlaps;
- marks overlap only by the draw order.

### Follow status (FR-108, FR-110)

| Situation | Vietnamese | English |
|---|---|---|
| Found runner followed | Đang theo dõi {n} | Following {n} |
| …and it crossed | Đang theo dõi {n} · Về đích thứ {k} · {t} giây | Following {n} · Finished {k}{st/nd/rd/th} · {t} s |
| …time ran out first | Đang theo dõi {n} · Chưa về đích | Following {n} · Did not finish |
| …it fills a place by random pick | Đang theo dõi {n} · Hạng {p} · Chọn ngẫu nhiên | Following {n} · Place {p} · Picked at random |
| Leader followed (any of the three outcomes) | [triangle] {n} · (the outcome text) | [triangle] {n} · (the outcome text) |

- The finish text shows within 100 ms of the crossing and stays until Verification.
- The random-pick text appears at the FINISHED frame. "Chọn ngẫu nhiên" / "Picked at random" is the results' existing `picked` string.
- {t} uses `timeText`: two decimals, with a decimal comma in Vietnamese.
- The line is a polite live region (`parts-1920`).

### Find and follow (FR-104 to FR-109)

- **The list.** It opens above the find field while the host types: a 460 px panel of up to 10 rows, each 56 px.
  - Each row shows idle frame 0 at 48 px (or the faction placeholder), the name at 16 px, and "Người chạy {n} · Hạng {r}" / "Runner {n} · Rank {r}". No rank shows on the start line.
  - The first row is selected, with a 3 px signal inset.
  - Number matches come first, then names by rank. The row's sub-line is itself a valid query.
- **Selecting.** The list closes; the triangle, ring and pointer move to the runner in the same frame; the camera pans as built. The runner stays followed until another selection or Theo dõi dẫn đầu (FR-107).
- **Lead change.** The crown moves in the same frame and the camera pans (FR-109).
- **Race area.** With the list closed: 76.8% to 78.6%. While the list is open: 65.1% (Q-52).

### Strings (new or changed, FR-112)

| Key | Vietnamese | English |
|---|---|---|
| loc_s1 to loc_s5 | Quảng trường làng · Cánh đồng lúa · Bờ sông · Rừng tre · Lễ hội đèn lồng | Village square · Rice fields · Riverside · Bamboo grove · Lantern festival |
| loc_prefix (screen reader) | Vị trí: | Location: |
| arch_start, arch_finish | XUẤT PHÁT, ĐÍCH | START, FINISH |
| halfway | Nửa đường | Halfway |
| leader_label (replaces leader_pct) | {n} · {p}% after the crown icon | same |
| leader_sr | Dẫn đầu: người chạy {n}, {p}% | Leader: runner {n}, {p}% |
| followed_label | {n} after the triangle icon | same |
| following, finished_as, dnf, place_picked | see "Follow status" | see "Follow status" |
| runner (find row and query) | Người chạy {n} | Runner {n} (both patterns accepted in both languages) |
| rank (find row) | Hạng {r} | Rank {r} |

## Tokens

The built tokens stay. New tokens:

| Token | Value | Role |
|---|---|---|
| scene.sN.sky, .far, .ground, .props, .fence | see "The five settings" | per-setting scenery |
| scene.landmark.post, .board, .board-edge, .chip | #7A3328, #C0503F, #E8B04A, #8E3B2E | arches and the bridge banner |
| scene.bridge, .bridge-rail | #9A6A40, #6E4A2C | halfway bridge |
| scene.confetti | #D94A3A, #F29A3A, #5AA0D0, #FFFFFF, #8062A8 | finish confetti, never signal |
| scene.blend | 4% of track, smoothstep; front edge 48 scenery px, 2 x 2 blocks | FR-91 |
| scene.parallax | 0, 0.15, 0.3, 0.5, 1.0 | see "Blend, layers and the label" |
| scene.detail-anchor | 300 scenery px of strip layer (1,200 px at 1080p) | at most 2 instances of a detail in view |
| loc.size, loc.icon | 20 px Be Vietnam Pro 600, 22 px | header label |
| mark.icon | 14 px in tags, 13 px in bar labels, 20 px crown on the bar line | crown and triangle |
| tag.pointer | 7 px, 1.5 px plate edge, 8 px in the box | FR-100, FR-111 |
| tag.gap | 2 px | tag clearance |
| tag.role | 12 px Be Vietnam Pro 400, line 14 px; muted #C9C3EE on plate, plate on gold | role line (amendment) |
| tag.height-two | 41 px (4 + 19 + 14 + 4) | two-line tag (amendment) |
| tag.role-max | 22 code points, then "…" (fallback 18) | FR-115 |
| tag.role-hold | 2,000 ms | role-line show or hide after a rank change |
| bar.bridge, bar.flag | 24 x 10 px arch; 3 x 26 px pole and 15 x 10 px cloth | FR-103 |
| status.size | 14 px Be Vietnam Pro 600, line 1.2 | follow status |
| find.row, find.sprite | 56 px, 48 px | find list |

## Accessibility

Target: **WCAG 2.2 AA** in every race state, in both languages. Alpha colours are composited over every colour each setting draws.

| Ground | White text on a 92% plate tag, chip or list (worst) | Plate text on a signal tag | Plate alone (worst) | White mark with plate edge (ring, followed pointer) | Signal mark with plate edge (leader pointer) |
|---|---|---|---|---|---|
| S1 Village square | 12.23 | 10.44 | 1.01 | 3.94 | 3.26 |
| S2 Rice fields | 12.04 | 10.44 | 2.10 | 4.53 | 3.43 |
| S3 Riverside | 12.47 | 10.44 | 1.01 | 4.27 | 3.23 |
| S4 Bamboo grove | 12.04 | 10.44 | 1.01 | 4.13 | 3.26 |
| S5 Lantern festival | 12.04 | 10.44 | 1.01 | 3.93 | 3.26 |
| Track: road #C98B5A, #B87C4D, speck #9C6A42, lane #E8C39A | 12.89 | 10.44 | 3.27 (worst, the #9C6A42 speck; 5.26 on road #C98B5A) | 4.33 | 3.27 |

How to read the table:
- Text passes SC 1.4.3 everywhere, because every tag, chip and list carries its own plate.
- Two-tone marks pass SC 1.4.11 everywhere: one side of a light fill with a plate edge is always above 3:1.
- Plate alone fails over dark scenery, so no mark relies on it.

| Pair | Ratio | Need |
|---|---|---|
| Location label, bar followed label and triangle, follow status: white on plate | 15.07 | 4.5 |
| Bar leader label and crown: signal on plate | 10.44 | 4.5 |
| Bar ends, participant count, find sub-line: muted on plate | 8.99 | 4.5 |
| Bar bridge icon: muted on plate | 8.99 | 3 |
| Find selected row: white on plate-2 | 11.24 | 4.5 |
| Landmark chip: white on #8E3B2E | 7.46 | 4.5 |
| World bridge over the river: deck #9A6A40 on river #4F8FB8; rails #6E4A2C on sky #B5DAEF | 1.32; 5.32 | decorative scenery, no minimum; its meaning is carried by the "50%" chip (7.46) and the bar bridge icon (8.99) |
| Leaderboard muted rank on its 92% plate, worst over S1 to S5 | 7.18 | 4.5 |
| Followed ring on road: white 2.87, plate edge 5.26 | 5.26 | 3 |
| Leader pointer on road: signal 1.99, plate edge 5.26 | 5.26 | 3 |

- **Not colour alone (SC 1.4.1).**
  - Leader: crown shape, number, gold fill, and rank 1 in the list.
  - Followed runner: triangle shape, number, white outline, ring, pointer, and the outlined row.
  - On the bar, crown and triangle differ in shape and in side (above or below the bar).
- **Screen-reader text.**
  - The location label reads "Vị trí: Bờ sông" through a hidden prefix. It is not a live region (A-341).
  - The bar is `role="img"`, named for example "Dẫn đầu: người chạy 10, 50%, 200 người tham gia, Nửa đường 50%, Đích 100%".
  - Tags carry the same hidden text. The canvas is `aria-hidden`, and the Top 10 list stays the accessible ranking.
  - The find list is a `listbox`; its 0-match line is `role="status"`.
- **Motion (SC 2.3.1, 2.2.2).** See "Blend, layers and the label". Nothing flashes.
- **Targets (SC 2.5.8).** Every control is at least 44 px; find rows are 56 px.
- **Language (SC 3.1.2).** Names carry `lang="vi"`; place names follow the language toggle.
- **Vietnamese gate.** Both faces are self-hosted with the Vietnamese subset. Stacked diacritics render without clipping on the boards ("Quảng trường làng", "Lễ hội đèn lồng", "XUẤT PHÁT", and tags at 12 to 15 px), with 0 clipped strings in 14 race renders. This was checked by eye and by measuring DOM overflow, not by a pixel test.
- **Text over the canvas (R-010, R-016).** Every word is HTML, and names go in through `textContent`.

### Assumptions

| ID | Assumption | Basis |
|---|---|---|
| A-350 | Direction B is the system; of three journey-and-marker directions, A · Đường làng is recommended | Virgo 2026-12-11 (direction B stays) |
| A-355 | The leader's tag keeps its gold fill, with plate crown and number (10.44:1). Gold glyphs on the gold fill would be invisible. **Departs from FR-99** (Q-54) | built leader tag |
| A-357 | Crown and triangle are SVG icons, not the Unicode ♛ and ▲, so they render the same on every machine and in every font | icon set (FR-63) |
| A-360 | The follow status sits under the find field, because no room is left beside it before the bar's count. **Departs from FR-108's "beside"** (Q-53) | `7ab0a87` band |
| A-361 | S5 is a warm dusk; lantern and confetti colours avoid signal yellow | NG-29; R-019 |
| A-362 | One anchor per 300 strip-layer scenery px (1,200 px at 1080p) for each moving detail, so at most 2 instances of each detail are in view; placed by a hash of world position, animated by a render-only wall-clock phase | A-336; BR-16 |

The design assumes the delta's recommended answers to Q-40, Q-42, Q-43, Q-44, Q-45 and Q-46. The finish time in "Follow status" depends on Q-46: a read-only crossing time in the snapshot.

### Open questions

| ID | Question | Recommended answer |
|---|---|---|
| Q-50 | Which direction for the journey: A · Đường làng, B · Cờ hiệu or C · Bản đồ hành trình? This is the P3 decision | **A.** It is the only one that can pass NFR-48 with the bar covered |
| Q-51 | How often should a setting's moving detail appear? | **One anchor per 1,200 px at 1080p, so at most 2 of each detail in view (A-362).** Cut it first if Task 7.a misses NFR-40 |
| Q-52 | With the find list open, the race area is 65.1%. A-176's panel list does not name the find list. Is R-018's 75% read with the list closed? | **Yes.** The list is a transient overlay while the host types, as the built one is |
| Q-53 | "Đang theo dõi {n}" goes under the find field, not beside it (FR-108). Accept? | **Yes.** Beside it would push the bar or the count; under it stays inside the band |
| Q-54 | Leader tag: plate glyphs on the gold tag, or gold glyphs on a plate tag (FR-99)? And do the crown and triangle ship as SVG icons rather than the ♛ and ▲ characters FR-99, FR-100 and FR-102 write (A-357)? | **Plate on gold, as icons.** The yellow tag is the built leader cue; a plate tag would read like every other tag from the back of the room. Icons render the same on every machine. FR-99, FR-100 and FR-102 should follow |

### Design record

- **Direction:** A · Đường làng, recommended (Q-50).
- **Signature:** the halfway bridge over the river with its "50%" banner, on the 50% line (`s3-*`).
- **Floor, on 14 race renders:** pass.
  - 0 tag overlaps, at most 50 tags (name-only boards; two-line boards in the amendment).
  - Race area 76.8% to 78.6% on the scene boards; the two blend boards measure 65.1% because the find list is open in them.
  - Band 8.9%, with 0 band-text or mark-on-text overlaps.
  - 0 chips under a panel; 0 clipped strings.
  - Contrast computed for every pair.
- **Still needed:**
  - Task 7.a frame-rate measurement.
  - Real 30% and 70% frames.
  - The NFR-48 viewer test.
- **Open trade-offs:**
  - (High, unmeasured) Frame-rate cost of five code-drawn settings (RK-26).
  - (Medium) No motion seen: the blend sweep, the details and the wolf's cycle are specified, not watched.
  - (Medium) The start line stacks all 200 runners at one x, as built.
  - (Medium) The "50%" banner is text a viewer can read, so NFR-48's halfway part may pass on the banner rather than the scenery. FR-94 requires the banner.
  - (Low) The leader pointer relies on its plate edge (3.23:1, worst case) over the darkest strip colours.
  - (Low) A runner marker covers the bridge or flag on the bar while it sits on it.
  - (Low) The bridge and arches slide along the river bank.

## Role line on tags (amendment of 2026-12-16)

Virgo, 2026-12-16: "display roles with name on chars". The player name stays on top, and the role name sits below it in smaller text, for example "Lan" / "Sói Alpha". The requirements are §11 of the requirements delta: FR-113 to FR-119, NFR-50 to NFR-54, BR-20 to BR-22, A-400 to A-409. Coverage, the hold and the cap follow Brief v3 as accepted by Virgo on 2026-12-16 (decisions 19 and 21).

This section supersedes these earlier statements for any tag that carries a role line:
- the tag height of 27 px (now 41 px);
- "Plain: name only" in "Markers on the track" (ranks 1 to 10 also carry a role);
- the tag counts on the name-only boards.

Baseline: main `267ef30` (`src/arena/tags.ts`: TAG_MAX 18, TAG_CAP 50, the 12 px small size).

### The two-line tag

| Item | Rule |
|---|---|
| Coverage (FR-113, FR-117; Brief v3 decision 19) | The leader, the followed runner and ranks 1 to 10 carry a role line. Before GO (start line and Countdown), there is no rank, so it goes on the first 10 names in list order (lanes 0 to 9) plus the followed runner. All other tags are one line, name only |
| Hold (Brief v3) | A role line that a rank change shows or hides switches only once 2,000 ms have passed since that tag's last rank-driven change. Leader and followed changes apply at once, because those tags always carry the line |
| Line 1 | As in "Markers on the track": [crown] and/or [triangle], number, name. 15 px Be Vietnam Pro 600, line 19 px |
| Line 2 (role) | The role name in the active UI language (`name_vi` or `name_en`), as A-401 and FR-114 say. A language switch rewrites every shown role line in the next frame. 12 px Be Vietnam Pro 400, line 14 px (NFR-53) |
| Role colour | Muted lavender #C9C3EE on plate tags (plain and followed). Plate #241B5E on the gold leader and combined tags |
| Alignment | Left-aligned at the tag padding, under the line-1 icons. The tag is as wide as its wider line |
| Height | 4 + 19 + 14 + 4 = **41 px** at 1080p, up from 27 px. Collisions use the full box (FR-118) |
| Truncation (FR-115; Brief v3 decision 20) | The role is cut at **22 code points** of the NFC string, trailing spaces trimmed, then "…". This cuts 6 of 195 Vietnamese and 0 of 195 English role names. The fallback is 18 code points (21 Vietnamese and 3 English cut). It applies if Brief v3's AC-FE-17 (d) dense-frame check at 22 shows any overlapping visible tag or fewer than 48 of 50 tags (A-421); NFR-51 and NFR-52 are checked in Task 7.b as the Brief says. **Every board below was measured at 18**, so the figures at 22 are not yet known |
| Pointer | Unchanged: 7 px with a plate edge, 8 px inside the box. It points from the middle of the 41 px tag, or down from its bottom edge when the tag sits above the head |
| Small size (12 px) | One line, name only, with no role line (FR-116, NFR-53) |
| Order | Placement stays by rank as built. A role never changes priority, place or the race (R-001, BR-20 to BR-22) |
| Not shown | No role in the find list or the Top 10 list (FR-119) |

**Ladder for plain tags (FR-116).** A plain tag that collides first drops its role line, then takes the 12 px small size, then hides. Key tags keep both lines and never hide.

**Screen-reader text (FR-119).** Each tag's accessible text is "{name}, {role}". The name carries `lang="vi"`, and the role carries the UI language. The existing leader and followed prefixes stay.

### Contrast

| Pair | Ratio | Need |
|---|---|---|
| Role line, muted #C9C3EE on a 92% plate tag, worst over S1 to S5 and the track | 7.18 | 4.5 (NFR-53) |
| Role line, plate on the gold leader or combined tag | 10.44 | 4.5 |

These are contrast figures only. Legibility of 12 px regular-weight text from the back of a room on the projector is not tested.

### Measured (role names cut at 18; longest names dealt first in tag order)

All five boards carry real registry role names: `s3-1920-vi`, `s3-1280-en`, `fs-1920-vi`, `dense-1920-vi` (new) and `parts-1920`. On `parts-1920` the tag kinds are shown for review only and not measured. Every board was measured with a role line on every full-size tag, the rule before Brief v3. The settled coverage (leader, followed runner, top 10) was measured on the dense frame only and not rendered. Overlaps count tag against tag only. Tags covering figures or the ring are not counted.

| Board | Tags shown, roles on every tag | Tags shown, name only | Two-line / one-line / small | Overlaps | Clipped | Smallest text |
|---|---|---|---|---|---|---|
| `s3-1920-vi` | 14 | 14 | 14 / 0 / 0 | 0 | 0 | 12 px |
| `s3-1280-en` | 14 | 14 | 14 / 0 / 0 | 0 | 0 | 12 px (1080p scale) |
| `fs-1920-vi` | 14 | 15 | 13 / 0 / 1 | 0 | 0 | 12 px |
| `dense-1920-vi` | 41 | 50 | 38 / 1 / 2 | 0 | 0 | 12 px |
| dense, settled coverage (measured, not rendered) | **48** | 50 | 11 / 35 / 2 | 0 | 0 | 12 px |

How to read the table:
- **The worst case is one seeded frame:** the S2 pack at 30%, with 92 runners drawn.
- **Roles on every tag:** 9 tags hide to keep 0 overlaps (41 of 50).
- **Settled coverage:** 48 tags show. Eleven carry the role line, not twelve, because the leader is also rank 1: the found runner plus ranks 1 to 10.
- **Normal density:** on `s3` and `fs`, the role line costs at most one tag (`fs`: 14 against 15).
- **Still to measure:** NFR-52's visible mean is the Task 7.b measurement, over seeded races at 22 code points.

### Assumptions (amendment)

| ID | Assumption |
|---|---|
| A-411 | The role line is 12 px Be Vietnam Pro 400 on a 14 px line, muted on plate tags and plate on gold tags |
| A-414 | Line 2 is left-aligned at the tag padding, and the tag is as wide as its wider line |
| A-416 | A tag's accessible text is "{name}, {role}" |

The coverage, hold and cap rows (A-410, A-413, A-415 and A-417 in version 4) are now settled by Brief v3 and FR-113 to FR-119. A-412, A-418 and A-419 are unused.

### Open questions (amendment)

Q-63 (role language) and Q-64 (coverage) were answered by Virgo on 2026-12-16 (Brief v3 decisions 19 and 21; delta Q-60 and Q-61). The role follows the UI language, and the role line goes on the leader, the followed runner and the top 10. No amendment question is open.

## Track band and scenery proportions (amendment 2, 2026-12-16)

Virgo, 2026-12-16: "reduce the race lane, more surrounding space". The track band (the running surface with its 5 rows) gets narrower, and the scenery around it gets the room. Brief v4 carries it; Virgo's acceptance of Brief v4 is pending. It amends "Layout" and "Blend, layers and the label" for heights only. Nothing else in the body changes. Baseline: main `267ef30` and `feat/WI-20261211-01-fe` at `8210b92` (T-FE-01 to T-FE-04).

### Current proportions (built)

| Part | 1920x1080 | 1280x720 (stage px) | Share of the race area (912 px at 1080p) |
|---|---|---|---|
| Sky | y 72 to 168: 96 px | 64 | 10.5% |
| Strip above the fence (fence included, last 24 px) | y 168 to 296: 128 px | 85.3 | 14.0% |
| Track band, 5 rows | y 296 to 928: 632 px; baselines 380 + 125 × row; stagger ±38.5 px | 421.3; pitch 83.3 | 69.3% |
| Foreground below the track | y 928 to 984: 56 px | 37.3 | 6.1% |

The band is the 4 row pitches, plus 84 px above row 0's baseline (figure height and tag room), plus 48 px below row 4's (stagger depth).

### Options

In every option:
- the race area box, the top bar, the bottom band, the foreground and row 4's baseline (y 880) stay where they are, and the band shrinks from the top;
- the 84 px and 48 px margins stay;
- figures stay at 0.5x (96 px cell, about 37 x 78 px), the found runner at 1.0x;
- the row-35 stagger scales with the pitch;
- the freed height goes one third to the sky and two thirds to the strip (A-431).

| | O1 · modest cut | O2 · strong cut | O3 · tilted band (wildcard) |
|---|---|---|---|
| Idea | Same 5 even rows, a shorter pitch | Same, much shorter | The same height as O1, with the rows compressed toward the horizon: back rows closer together, front rows wider apart, reading as depth |
| Band height (1080p) | 536 px (−15.2%) | 444 px (−29.7%) | 536 px (−15.2%) |
| Row pitch | 101 px | 78 px | 80, 94, 108, 122 px (back to front) |
| Stagger | ±31.1 px | ±24.0 px | per row by A-432: ±24.6, ±28.9, ±33.3, ±37.6 and ±37.6 px (rows 0 to 4; row 4 uses the last pitch) |
| Sky / strip after | 128 / 192 px | 160 / 252 px | 128 / 192 px |
| Scenery gained (sky + strip) | +96 px (224 → 320, +43%) | +188 px (+84%) | +96 px (+43%) |
| Share: band / sky + strip | 58.8% / 35.1% | 48.7% / 45.2% | 58.8% / 35.1% |
| Figure scale | 0.5x (the floor) | 0.5x; a 78 px figure now fills a 78 px pitch | 0.5x |
| Frame-rate risk | Low: the same prop counts at fixed spacing, larger sky and strip fills | Low to medium: the largest fills; overlap raises overdraw in the pack | Low, plus per-row pitch code in `baselineY` and `laneOffset` |

### Measured (dense frame and s3; role line on key tags and top 10; role names cut at 18 as in amendment 1)

| Board | Band | Tags shown (two-line / one-line / small) | Tag overlaps | Figure pairs over 20% overlap | Clipped | Smallest text | Race area (R-018 ≥ 75%) |
|---|---|---|---|---|---|---|---|
| dense (92 drawn) | built | 48 (11 / 35 / 2) | 0 | 31 | 0 | 12 px | 78.6% |
| dense | **O1** | **50** (10 / 27 / 13) | 0 | 42 (+35%) | 0 | 12 px | 78.6% |
| dense | O2 | 41 (8 / 24 / 9) | 0 | 49 (+58%) | 0 | 12 px | 78.6% |
| dense | O3 | 49 (9 / 30 / 10) | 0 | 40 (+29%) | 0 | 12 px | 78.6% |
| s3 (16 drawn) | built | 14 | 0 | 3 | 0 | 12 px | 78.6% |
| s3 | **O1** | 13 (9 / 3 / 1) | 0 | 3 | 0 | 12 px | 78.6% |
| s3 | O2 | 12 | 0 | 3 | 0 | 12 px | 78.6% |
| s3 | O3 | 12 | 0 | 3 | 0 | 12 px | 78.6% |

What the numbers show:
- Race area and the bottom band (8.9%) do not change in any option. The race area includes the scenery, and only the inner split moves.
- **O1** keeps every tag in the worst-case frame (50, up from 48), though `s3` shows 13 tags instead of 14, at the cost of more 12 px small tags (13 against 2) and one top-10 role line that gives way on each frame. Pairs of figures overlapping by more than 20% rise by 35%.
- **O2** loses 7 tags and raises overlap 58%: the pack becomes one block.
- **O3** is close to O1 on numbers. Its back rows are tighter, so back-row tags drop to small sooner, and it alone needs per-row code.

The worst case is one seeded frame, so these are estimates (A-365). The frame rate is not measured.

Boards:
- `boards/band-o1-s3-1920-vi.png` and `boards/band-o1-dense-1920-vi.png`: the recommended option.
- `boards/band-options-1280.png`: the three options side by side on the dense frame.
- `band-o1-s3-1280-en` and the other options' rows are measured only (`measures.json`, amendment "2026-12-16 amendment 2, track band").

### Recommendation

**O1, the modest cut (A-430).** It gives the scenery 43% more height and keeps the tag count and the 0-overlap rule. It also changes the fewest built pieces: five edits, listed below (`baselineY`, `laneOffset`, `SKY_END` and the values derived from it, and the 10% chips' top). None of them is per-row code. O2 trades too many tags and too much overlap for scenery. O3 is a real alternative if Virgo wants the band to read as depth, but it adds per-row geometry for no measured gain.

### Built pieces that change (O1)

The list follows the FE lane's inventory at `8210b92` (values in 1280x720 stage px unless marked 1080p).

| File and place | Now | O1 |
|---|---|---|
| `src/arena/draw.ts:27` `baselineY` | (380 + 125 × row) × H / 1080 | (476 + 101 × row) × H / 1080: row 4 stays at 880 |
| `src/arena/draw.ts:34` `laneOffset` (1080p px, scaled to the stage by `footY`) | step 11 px (±38.5) | step 8.9 px (±31.1), that is 11 × 101 / 125 |
| `src/arena/draw.ts:6, 10-13` `ROWS`, `SCALE_CELL`, `SCALE_FOLLOWED`, `CELL_PX` | 5, 0.5, 1, 128 | unchanged |
| `src/arena/scenery-draw.ts:18` `SKY_END` | 112 | 133.3 (200 px at 1080p) |
| `src/arena/scenery-draw.ts:20-22` `TRACK_TOP`, `TRACK_END`, `ROW_PITCH` | derived; pitch 125 px at 1080p | `TRACK_TOP` follows `baselineY(0)` (261.3; 392 px at 1080p); `TRACK_END` unchanged; `ROW_PITCH` 101 px at 1080p |
| `src/arena/scenery-draw.ts:49` `FENCE_TOP` | TRACK_TOP − 5 scenery px | unchanged rule (moves down with `TRACK_TOP`) |
| `src/arena/scenery-draw.ts:172-176, 211, 220, 235-236` strip fractions (S3 banks and river, egret, sampan, bridge deck) | fractions of the strip height | unchanged fractions; they grow with the 192 px strip. The bridge span (208 px) stays |
| `src/styles/arena.css:512` `.ar-markers` top 84 | the 10% chips' row | follows the new track top: about 148 stage px. Better derived from `TRACK_TOP` than fixed |
| `src/arena/tags.ts:9-10` `AT_HEIGHT`, `GAP` | 0.55, 4 | unchanged. Row-0 tags above the head now sit in the strip, as before |
| `src/arena/camera.ts` | horizontal framing only | unchanged |
| `src/arena/arena.ts:126, 642`; `overlay.ts:31-33`; `arena.css:41, 406, 529, 532, 242, 335, 361, 563`; `e2e/race-layout.spec.ts:45-56` | race area, bottom band and bar geometry | unchanged: the race area box and the bottom band do not move, so R-018's checks hold as written |

T-FE-03 and T-FE-04 re-run on the new constants, and T-FE-05 measures the frame rate (NFR-40).

### Assumptions (amendment 2)

| ID | Assumption |
|---|---|
| A-430 | O1 is recommended: 5 even rows at a 101 px pitch, band 536 px, with row 4's baseline, the track bottom and the foreground fixed |
| A-431 | The freed height goes one third to the sky and two thirds to the strip above the fence, where FR-93 puts most detail |
| A-432 | The row-35 stagger scales with the pitch, keeping 8 depths per row |
| A-433 | Figures stay at 0.5x, the floor accepted in rows 20 and 33, so the cut comes from spacing, not size |
| A-434 | The 10% chips follow the track top, not a fixed y |

A-435 to A-439 are unused.

### Open questions (amendment 2)

| ID | Question | Recommended answer |
|---|---|---|
| Q-70 | Which band option: O1 (−15%), O2 (−30%) or O3 (tilted)? | **O1.** It adds 43% scenery height and keeps 50 tags with 0 overlaps in the worst-case frame |
| Q-71 | How should the freed height split between the sky and the strip? | **One third sky, two thirds strip**, because the place cues (paddies, river, bridge, crowd) live in the strip |
| Q-72 | O1 raises figure pairs overlapping by more than 20% by about 35% in the densest frame. Figure overlap has been reported, not gated, since row 34. Accept? | **Yes**, and keep reporting it in T-FE-05. The followed runner is drawn at 1.0x with its ring, and tags stay at 0 overlaps |


## As built, 2026-12-18

FE departed from the spec in the rows below. The design review (RV-ux-4) accepted each one and none needs a redesign. The text above is unchanged; where it differs from a row here, the row is what shipped. Sources: `envelopes/RV-ux-4.md` and `envelopes/FE-11.md`.

| # | Item (review ID) | The spec said | Built | Why |
|---|---|---|---|---|
| 1 | Wolf (Sa-09) | A sitting-wolf silhouette 8 by 7 scenery px, visible for 2 s of an 8 s cycle | 9 by 8 scenery px, with a 300 ms fade in and out | The wolf fades instead of popping in and out |
| 2 | Confetti (Sa-10) | Colours #D94A3A, #F29A3A, #5AA0D0, #FFFFFF, #8062A8, no stated size | 2 scenery px wide, with no white | White on the dusk sky measured 1.49:1; the other four stay. There is no first-second burst, because the draw has no finish-time input |
| 3 | S5 crowd (Sa-03) | A crowd in six shirt colours behind the fence | A continuous crowd strip along the fence, shirt colour chosen by a hash of the world cell. The finish board's solid crowd was fixed to match | Review item Sa-03 asked for a crowd along the fence |
| 4 | Finish board and lanterns (Sa-04) | A 120 px banner board #C0503F edged #E8B04A; four lanterns | A plate outline on the board and on the finish lanterns. The board's y is unchanged and poles near it are not suppressed | The "ĐÍCH" chip hangs from the board's y, and a suppression zone would pop as the layers slide |
| 5 | S5 lanterns (Sa-06) | Lanterns hang still on poles along the road | A lantern string between S5 poles at the crossbar's y. No S3 reeds were added | Review item Sa-06 asked for it. No S3 reeds were added |
| 6 | Bamboo culms (Sa-08) | Dense culms #5A9A42 / #4E8A3A, nodes #3E6E2E, no spacing | Culms 12 px apart, nodes every 20 px | Review item Sa-08 asked for a regular culm rhythm |
| 7 | Bridge (Sa-05) | A footbridge #9A6A40 arching 208 px over the river | Deck 3 scenery px, a rail post every 3 px. The tree and sampan are not cut out near it; the bridge draws in front | A cut-out zone would pop as the layers slide at different speeds. The 208 px span is unchanged |
| 8 | Layout table (Sc-03, decision 38) | Follow status 14 px; find row and find line without set offsets | Find row lifted 7 px. Find line right above the field, 18 px at 1080p. Follow status at stage top 696, 20 px at 1080p, 12 px clear of the bottom edge | The status stays readable and clear of the edge, and the find list stays directly above its field |
| 9 | Leader line (decision 39) | The leader followed reads "[triangle] {n} · (outcome text)" | The line reads "[triangle] {n}" for the leader, then the outcome | Decision 39 |
| 10 | Sub-lines (decision 39) | Find sub-line and count at the sizes above | Sub-lines 14 px. The tag role line stays 12 px | Decision 38 and 39: the status grows to 20 px and the sub-lines follow at 14 px |
| 11 | Palettes (Sa-12) | Palettes listed in the Tokens table | Scene palettes live in `scene.ts` | A doc note only; the values match the tables above |

**Brief v7 changes (decisions 36 to 39).** Four decisions changed the spec, and the build follows them:

- **36:** the reduced-motion blend is a cut, made at w = 0.5 for sky, far, strip and props. No frame shows both settings.
- **37:** the follow is kept on "Đếm lại".
- **38:** the follow status is 20 px, with the outcome in signal; sub-lines are 14 px.
- **39:** the leader line is "[triangle] {n}".

Brief v7 also records decision 40: one 33.2 ms frame in 1 of the lead windows of Task 7.b is accepted (AC-FE-20).
