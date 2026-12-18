# Design spec: MA SÓI RACE, the race as a journey (WI-20261211-01), version 1

2026-12-15 · status: **proposed** for P3, not accepted by Virgo · addendum to direction B "Làn bơi" (design spec v3 plus the DC errata, branch `feat/WI-20261210-01-dc`) as built on `feat/WI-20261210-01-fe` at `7ab0a87`. Anything not named here stays as v3, its errata and handoff rows 29 to 41 say. Where this spec and `../../wi-20261211-01/requirements-delta.md` (requirements v7 delta, re-based on `7ab0a87`) differ, the delta wins, except for one named departure: A-355, the leader's tag colours, raised as Q-54. This is an unattended run: standard-practice choices are A-350 to A-369, and the forks are Q-50 to Q-54. The footer and bar are designed on `7ab0a87` (the participant count on the top row, V-03 label placement).

**Summary.** The course becomes five places that the viewer reads from the sky and the green strip above the fence. The running surface, the rows and the tags stay as built. Settings change by the camera's course position, with a 4% blend that enters from the right, so it arrives in the direction of travel. The leader's tag gets a crown and a number, and the followed runner's tag gets a triangle, a number and a pointer. When the two are the same runner, one tag carries both. The header names the place. On the footer bar (the `7ab0a87` layout), a bridge marks 50% and a flag marks 100%, with the leader's label above the bar and the followed runner's below.

**Evidence.** The board is `board.html`, `board.css` and `board.js`, rendered and measured by `tools/shoot.mjs` into `boards/` (16 PNG) and `measures.json`. Contrast comes from `tools/contrast.py`. The board draws real engine positions from `../wi-20261204-05/race-data.js`: seed 20261210, 60 s clock, 200 runners. Only the 6%, 50%, 90% and finish frames exist. FinalStretch and Finishing use the real 90% and finish frames. Scenes at 30%, 40%, 50% and 70% shift the 50% frame by a constant so the followed runner sits there (A-365). The board also uses the shipped role sprites in `public/art/sprites`. The board is a still: no motion was seen.

| Board | Shows |
|---|---|
| `boards/s1-1920-vi.png`, `s1-1280-en.png` | S1 Village square, Ready on the start line, starting arch, no leader |
| `boards/s2-1920-vi.png`, `s2-1280-en.png` | S2 Rice fields, a found runner followed persistently (1.0x, ring, pointer), 50 tags, the egret |
| `boards/s3-1920-vi.png`, `s3-1280-en.png` | S3 Riverside, the halfway bridge and its "50%" banner, a found runner followed, crown and triangle close on the bar |
| `boards/s4-1920-vi.png`, `s4-1280-en.png` | S4 Bamboo grove under reduced motion (layers still, no leaves, frame 0), the leader followed: combined nameplate |
| `boards/fs-1920-vi.png`, `fs-1280-en.png` | S5 at 90%, FinalStretch from the real frame: the "Nước rút" panel over the lantern strip, the top-bar clock hidden, the location label kept |
| `boards/s5-1920-vi.png`, `s5-1280-en.png` | S5 Lantern festival, Finishing, finish arch, confetti after a real crossing, the followed runner's place and time |
| `boards/blend-1920-vi.png`, `blend-1280-en.png` | The S2-to-S3 blend at 40%, with the find list open on many matches |
| `boards/directions-1920.png` | The three directions on the same frame at 1280x720 |
| `boards/parts-1920.png` | Find list with none, one and many matches; the four tag kinds; three bar cases; the header label in both languages; follow status lines |

## Design need

On the WI-20261210-01 screen the viewer can tell how far the race has gone only from the progress bar. Viewers also misread who leads and who is followed (proposal §2). The job of this item is to let a viewer in the room, at 1920x1080 on a projector or the reference Mac:

1. tell which of the five places the race is in, from the scenery alone, with the bar covered (NFR-48);
2. find their own runner in a 200-runner pack during an overtake (NFR-48), and never confuse it with the leader (FR-99 to FR-101);
3. find a runner by number or name and keep watching that runner (FR-104 to FR-110).

Constraints that bind the look:
- Brownfield. Direction B's layout, tokens, type and the 50-tag rule stay (Virgo, 2026-12-11).
- Most detail goes above the fence. The running surface stays quiet (FR-93).
- Scenery is presentation only and draws no randomness (BR-15, BR-16).
- All text is HTML (R-010).
- Signal yellow is for key information only (R-019).
- The art is original: no publisher card art (BR-19, R-005).

The subject world is a Vietnamese village journey: a village square with a đình-style communal roof, tiled houses and shop awnings; rice paddies with dikes, a channel and a waterwheel; a river under karst hills with a sampan and a wooden footbridge; a bamboo grove; a street lantern festival. The rut for this kind of screen is a generic parallax meadow with a minimap. Its opposite is a busy theme-park backdrop that fights the runners.

## Directions considered

Brownfield: the existing design system (direction B "Làn bơi") is the direction for layout, tokens and type. Three directions were dealt for how the journey and the markers read on it (A-350). Seven candidates went to `deal.py`, ranked: Đường làng, Cột cây số, Cờ hiệu, Ngày sang đêm, Bản đồ hành trình, Tranh Đông Hồ, Múa rối nước. The deal gave Đường làng (lead), Ngày sang đêm (dealt) and Bản đồ hành trình (wildcard). Ngày sang đêm was swapped for Cờ hiệu because day and night is non-goal NG-29 (A-351). The deal log is `design-deal-log.json`. Side by side: `boards/directions-1920.png`.

| Direction | Idea | Where place lives | Markers | Signature | Honest risk |
|---|---|---|---|---|---|
| A · Đường làng (lead) | Each place owns the sky and the strip above the fence | Sky colour, far silhouette, strip ground and props, tall props beyond the fence, one moving detail per place | As FR-99 to FR-103 ask: crown and triangle tags, pointer, ring, bridge and flag on the bar | The halfway bridge over the river with its "50%" banner, aligned with the 50% line | Five code-drawn settings cost frame time (RK-26); busy scenery could hurt tag legibility (checked below) |
| B · Cờ hiệu (marker-led) | Markers carry the race, scenery stays calm | The built meadow with only a sky tint and the three landmarks | Pennants on 2 px poles above the leader and followed runner, a gold ring for the leader, five place ticks on the bar | Two pennants rising out of the pack | Scenery alone cannot say where the race is, so NFR-48's covered-bar test fails. Poles rise across the upper rows and compete with 50 tags |
| C · Bản đồ hành trình (wildcard) | The footer bar becomes a route map of the five places | The band: five illustrated segments with place names; the scenery stays built | Crown and ticks on the map | The route map in the band | Find and follow must move to the top bar to give the map the band's width. The map carries the place, so the covered-bar test fails by design |

The standing exit, the category standard played straight, would be the built meadow plus a minimap. It was not taken.

## Chosen direction

**A · Đường làng, chosen in this unattended run (A-350, A-351).** It is the only one of the three that meets NFR-48 by construction: place lives in the scenery, not in the bar. It also keeps the band and the track exactly as built. Runners-up, one line each:
- B · Cờ hiệu: pennants are the strongest marker, but they add tall shapes over the pack and leave the place unreadable without the bar. Its idea of five place ticks on the bar is not adopted: FR-103 asks only for the bridge and the flag.
- C · Bản đồ hành trình: a good phone idea where the bar is short, but on desktop it moves find and follow out of the band and puts the place back on the bar.

The chosen direction, in one plan:
- **Palette.** Each setting has a sky, ground and prop palette (Tokens). The track, rows, tags and UI keep the built tokens.
- **Type.** Built: Barlow Condensed for numbers and display, Be Vietnam Pro for UI.
- **Layout.** Built direction B: top bar 0 to 72, race area 72 to 984, band 984 to 1080 at 1080p.
- **Principles.**
  1. The place is above the fence and the race is below it.
  2. Every landmark sits at track speed on its exact percentage.
  3. The leader is gold and the followed runner is white, each with a shape cue.
  4. Nothing new is drawn on the running surface.
- **Expressiveness.** Balanced: expressive sky and strip, calm track and UI.

## Screens and states

Only the race screen changes. Rules, Setup, Reveal, Verification, Podium, Results, Cancelled and the stop dialog are unchanged; the location label does not show on them (A-347).

| Race screen state | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Ready (start line) | Scenery is code-drawn, so nothing loads. Runners show faction placeholders until their strips load (built) | Not reachable: a race has at least 1 runner | A WebGL failure is caught on Setup (built) | S1 sky and strip, starting arch with "XUẤT PHÁT" / "START", label "Quảng trường làng". No crown or leader label. The list is titled "Vạch xuất phát". Find is offered (`s1-*`) |
| Countdown | As Ready | - | Built | As Ready with the 3-2-1 digits |
| Racing | As Ready | An empty find field shows no list | Find with no match: "Không tìm thấy “{q}”" (`parts-1920`) | Settings by position, crown and triangle tags, pointer and ring, bar markers (`s2-*`, `s3-*`) |
| FinalStretch | As Racing | As Racing | As Racing | The built "Nước rút" panel sits at the top centre over the sky and strip; the top-bar clock and its caption hide (built); the location label stays (`fs-*`) |
| Finishing | As Racing | No crossing yet: no confetti, no finish text (FR-96, FR-110) | A stop confirmed in the deciding step is discarded (built) | Finish arch over the checkered line and confetti at the arch (real crossing only). The followed runner's "Về đích thứ {k} · {t} giây" beside the status (`s5-*`) |
| Time ran out, nobody across | - | No confetti (BR-17) | - | The followed runner shows "Chưa về đích"; Verification as built |

| Part or mode | State | What shows | Board |
|---|---|---|---|
| Find list | 0 matches | One line, "Không tìm thấy “{q}”" (`role="status"`) | `parts-1920` |
| Find list | 1 match | The row alone, selected; Enter follows it | `parts-1920` ("148", "Người chạy 148") |
| Find list | many matches | "{k} người khớp. Chọn một:", up to 10 rows, number match first | `blend-*`, `parts-1920` |
| Find list | out of range ("201" with 200 runners) | No number match; only names starting "201", else the 0-match line | spec only |
| Find list | on the start line | Rows show "Người chạy {n}" with no rank | spec only |
| Follow-leader mode | leader followed | Theo dõi dẫn đầu pressed; no "Đang theo dõi"; the leader's tag is the combined nameplate | `s4-*`, `fs-*`, `blend-*` |
| Found runner followed | persistent | Not pressed; "Đang theo dõi {n}" under the field; 1.0x figure, ring, pointer | `s2-*`, `s3-*` |
| Reduced motion | on | Layers still, track stepped, frame 0, still details, no confetti particles | `s4-*` |
| Combined nameplate | leader = followed | One signal tag with crown and triangle, white outline, pointer, ring; one bar label above | `s4-*`, `s5-*`, `parts-1920` |
| Bar markers coinciding | leader and followed within a label width | Labels on opposite sides of their own markers (built V-03); at an end, both on the side with room | `s3-*`, `parts-1920` rows 1 and 3 |
| Bar marker on a landmark | crown or triangle at 50% or 100% | Drawn over the bridge or flag (draw order in "Footer and bar") | `s3-*` (crown on the bridge), `s5-*` (crown on the flag) |

### Race screen layout changes (1920x1080; 1280x720 is the same layout scaled, A-366)

| Region | What changes | Box |
|---|---|---|
| Top bar | Location label after the status chip(s): a 22 px pin icon in muted lavender, then the place name, 20 px Be Vietnam Pro 600 white. A 2 px plate-2 rule separates it from the chips. Visually hidden prefix "Vị trí:" / "Location:" (A-363) | inside y 0 to 72, after the chips; about 200 to 260 px wide |
| Sky | Setting sky in three 32 px bands (8 scenery px each) | y 72 to 168 |
| Strip above the fence | Setting ground and props, the moving detail, the landmarks' upper parts | y 168 to 296 |
| Tall props beyond the fence | Trees, palms, bamboo culms, lantern poles. They rise from the fence line into the sky and never go below y 296 (FR-93) | y 72 to 296 |
| Fence | The setting's fence at track speed | y 272 to 296 |
| Track | Unchanged: road, row bands, lane lines, world-fixed dither, 10% lines, start line, checkered finish | y 296 to 928 |
| Foreground | Built grass and bushes; one setting accent per bush. The near post of each arch shows here | y 928 to 984 |
| Band | `7ab0a87` layout. The follow status line goes under the find field. The bar gets the bridge, flag, crown and the two labels | y 984 to 1080 |

### The five settings

Course position is the eased `view.center`, which is the followed runner's position (A-334). Each moving detail is anchored on the strip layer and placed by world position (A-336). It animates by wall-clock phase only. One instance shows per about 150 scenery px of layer, so at most two are on screen at once (A-362).

| Setting | Band | Sky (top, middle, bottom) | Far layer (0.15) | Strip (0.3) | Tall props beyond the fence (0.5) | Fence (1.0) | Moving detail | Under reduced motion |
|---|---|---|---|---|---|---|---|---|
| S1 Quảng trường làng / Village square | 0 to 20% | #FFC9A0, #FFD3AA, #FFDDB6 (dawn peach) | low hills #E6B08F with a communal-house roof #C98A70 / #B0705E | beaten earth #E2BE8C; tiled houses (wall #F3D9B8, roof #A8524A, ridge #8E4540) with striped shop awnings (#C0503F / #FFF1E0) | a big banyan (#3F7F56, #4F9C6E) | low brick wall #B5654F | villagers behind the wall, one arm waving | arms down |
| S2 Cánh đồng lúa / Rice fields | 20 to 40% | #B8DCE8, #C6E3EC, #D6ECEE (clear) | soft mountains #A9C9B8, #86AE9E | paddies #9CCB5B with rice dots #86B84A, dikes #B8A26A, a channel #6FA8C8; a distant waterwheel #7A4D2F | areca palms | bamboo rail #B08850 | a white egret lifts off beyond the fence | the egret stands in the paddy |
| S3 Bờ sông / Riverside | 40 to 60% | #A6D2EC, #B5DAEF, #C6E2F1 (river blue) | karst towers #B4C6D4, #8FA6BC | far bank #6DBE8B, the river #4F8FB8 with ripples #8EC3DA, near bank #8FBF6A | a lone tree | wooden rail #8A5A3A | a fishing sampan with a shimmering reflection | reflection still |
| S4 Rừng tre / Bamboo grove | 60 to 80% | #D6E5B5, #DFEBC4, #E8F0D2 (filtered green) | ridge #8FA585, #6F8E6C with a wolf silhouette #2A2233 on the crest | dense culms #5A9A42 / #4E8A3A with nodes #3E6E2E | tall culms #6FAE4E reaching the sky | bamboo posts #8AA04A | leaves #A9D16A drifting above the fence; the wolf silhouette appears briefly | no drifting leaves; the wolf drawn still |
| S5 Lễ hội đèn lồng / Lantern festival | 80 to 100% | #F29E7A, #F6B48A, #FBCB9C (warm dusk, not night: A-361) | town roofs #A65A55, #8E4A50 | a street #C9845A with a crowd (shirts in six colours, none signal yellow) | lantern poles #5A3A2A with strings of red #D94A3A and orange #F29A3A lanterns | wooden rail | lanterns sway | lanterns hang straight; no confetti particles |

The wolf silhouette is a generic sitting-wolf shape, 8 by 7 scenery px. It is not a roster role or a card (BR-19).

### Blend, parallax and what follows position

- **Blend (FR-91, NFR-43).** It spans 4% of the track, centred on 20%, 40%, 60% and 80%. Its weight is w = smoothstep((c − (b − 2%)) / 4%), a pure function of course position c.
  - **Sky:** each band lerps between the two settings' colours by w, across the full width.
  - **Far, strip and tall-prop layers:** the next setting enters from the right edge (direction of travel), and its front sweeps left as w goes from 0 to 1: front x = (0.4 + (0.5 − w) × 1.2) × width, so at the boundary itself (w = 0.5) the front stands at the followed runner (40%). The front has a 48-scenery-px dithered edge: inside it, each 2 x 2 block belongs to the next setting with a probability that ramps across the edge. The block is picked by a hash of layer x and y, so the edge has no seam and draws no randomness (`blend-*`).
  - **Fence, landmarks, foreground (track speed):** each 8-px run takes the setting of its own world position, with the same 4% weight.
  - Panning back from a runner at 41% to one at 38% runs the same function backwards, through the riverside blend into the fields (FR-92).
- **Layer speeds (A-352, A-353).**

  | Layer | Speed |
  |---|---|
  | Sky | 0, still |
  | Far | 0.15 |
  | Strip | 0.3 |
  | Tall props beyond the fence | 0.5 (built near layer) |
  | Fence, landmarks, track and foreground | 1.0 (A-335) |

- **Keyed to `view.center`:** the sky colour, the far, strip and tall-prop layers, and the header label. **World-anchored at track speed:** the fence, the start and finish arches, the bridge and its banner, the 10% lines and chips, the checkered line and the foreground.
- **Reduced motion (FR-97).** Layer offsets are 0, so each setting shows as a fixed backdrop chosen by position. The track steps by 64 stage px (built). Blends and the label still follow position. Moving details take the still poses in the table above.
- **Quiet running surface.** Nothing in this item draws on the track except the built start line, the checkered finish and the 10% lines. Tall props never come below the fence line (y 296).

### Landmarks (FR-94), at track speed

| Landmark | Drawing | HTML chip |
|---|---|---|
| Starting arch at 0% | A far post (#7A3328) from the fence up to y 112, under a red banner board (#C0503F with #E8B04A edges) 120 px wide, plus a near post stub in the foreground. The white start line on the track is the crossbar seen side-on | "XUẤT PHÁT" / "START" on the board, display 20 px, white on #8E3B2E |
| Halfway bridge at 50% | A side-view wooden footbridge (#9A6A40, rails #6E4A2C) arching 208 px over the river in the strip, plus two posts carrying a crossbar above it. It replaces the plain 50% marker post | "50%" in display 22 px on #8E3B2E, hung from the crossbar. It **replaces** the built 50% chip (A-354). Accessible name "Nửa đường" / "Halfway" |
| Finish arch at 100% | As the starting arch, with four lanterns under the board, above the checkered line | "ĐÍCH" / "FINISH" |
| Confetti (FR-96) | From the first FINISHED frame with winner `method` `finish`, at the finish arch, in the strip and sky only, until Verification. Colours #D94A3A, #F29A3A, #5AA0D0, #FFFFFF, #8062A8 (no signal) | none; `aria-hidden` |

**Panels win over landmark chips.** The leaderboard, the "Nước rút" panel, the lead-change banner and the winner card sit above the scenery. A landmark or 10% chip that would fall under one of them is not shown; its drawing stays. Measured: 0 chips under a panel in every render.

**Known drift.** The bridge and arches move at track speed over a strip that moves at 0.3, so they slide along the river bank as the camera pans. The river is a continuous band, so the bridge is always over water. The motion was not watched (trade-off below).

### Markers on the track (FR-99 to FR-101, FR-111)

| Tag | Content | Fill and ink | Pointer | Other cues |
|---|---|---|---|---|
| Leader | crown icon, number (display 17 px), name (15 px) | signal fill, plate ink (built). This departs from FR-99's "crown and number in #FFD23F": gold glyphs on the built gold fill would be invisible (A-355, Q-54) | 7 px triangle in signal with a 1.5 px plate edge | rank 1 in signal in the list |
| Followed | triangle icon, number, name | plate 92%, white ink, 2 px white outline with a 1 px plate edge | 7 px triangle in white with a plate edge | ground ring (white, 2 px plate edge); the row outline in the list; 1.0x figure when found |
| Combined (leader = followed) | crown and triangle icons, number, name | signal fill, plate ink, plus the white outline | as the leader's | the ring; one bar label "♛▲ {n} · {p}%" above the bar, none below |
| Plain | name only (built) | plate 92%, white; 12 px small size before hiding (row 36) | none | - |

- **Icons, not glyphs.** The crown and triangle are 14 px SVG icons from the 24 px icon set, not the Unicode ♛ and ▲. Be Vietnam Pro has no ♛, and a fallback face would vary by machine (A-357). Text and screen-reader strings use words.
- **The pointer counts in the tag's box (FR-111).** A tag behind the figure has its pointer on the right edge, and the box is 8 px wider. A tag above the head has its pointer under the tag, and the box is 8 px taller.
- **Layout order (built, unchanged).** The followed runner's tag is placed first, then the leader's, then the rest by rank, up to 50. Each tag is laid out with a 2 px clearance. A plain tag that hits anything tries the small size, then hides. The two key tags never hide: on a clash the leader's stacks directly above the followed runner's. Below an obstacle (the list, the winner card, a chip), the key tag drops under it.
- **Measured on the boards:** 0 overlapping tag pairs, glyphs and pointer included, in all 14 race renders, with up to 50 tags (`s2-*`: 50, 2 of them key tags). Minimum tag size is 12 px at 1080p.

### Footer and bar (FR-102, FR-103; on `7ab0a87`)

| Element | Where (1080p) | Content |
|---|---|---|
| Find field | x 16, label then a 240 x 44 input, y 1006 | as built |
| Theo dõi dẫn đầu | 12 px after the input, 44 px tall | pressed (signal fill) while following the leader; not pressed while a found runner is followed (FR-108) |
| Follow status | under the input, y 1056 to 1073, 6 px clear of the bottom edge | "Đang theo dõi {n}". After the crossing it gains " · Về đích thứ {k} · {t} giây". In leader-follow mode, only the triangle, the number and the finish text show. Polite live region |
| Participant count | top row, ending 6 px before the bar (`7ab0a87`) | "{n} người tham gia" |
| Bar line | x 705 to 1860, y 1026 | built density line, ticks, camera window |
| Bridge | on the line at 50%: a 24 px arch in muted lavender with a plate edge | accessible name "Nửa đường" in the bar's label |
| Flag | at 100%: a white pole 26 px tall and a 3 x 2 checkered cloth pointing back along the bar, below the leader-label row; "Đích" stays as the end label, starting 13 px after the bar end so a crown at 100% (10 px half-width) never touches it | accessible name "Đích" |
| Leader | crown (20 px, signal with a 2 px plate edge) on the line, replacing the diamond | label above the bar, on the built leader-label row: crown icon, then "{n} · {p}%" in display 16.5 px signal |
| Followed | built white triangle under the line | label below the bar, on the built pin row: triangle icon, then "{n}" in white |
| Pin (built) | - | The built pin dot and its full-name label mark a found runner. With FR-107 the found runner is the followed runner, so the triangle and "▲ {n}" take its place; the full name stays in the find list, the list row and the status line |
| Draw order on the bar | - | line, camera window, ticks, bridge and flag, followed triangle, crown. A runner marker on a landmark covers it while it is there; the landmark's accessible name stays in the bar's label |
| When the labels would read as one | built V-03 (`barLabelLefts`, 2e2db74): each label moves to the opposite side of its own marker, and at an end both go on the side with room | `parts-1920` row 1 (47% and 47.1%) and row 3 (97%) |

Measured: the band is 8.9% of the viewport in every render. Every band text sits inside it with a 6 px margin. There are 0 overlaps between band texts, and 0 between a bar mark (crown, triangle, bridge, flag) and a band text, in both languages at both sizes. Mark-on-mark overlaps occur only by the draw order above (`s3-*` crown on the bridge, `s5-*` crown on the flag).

### Find and follow (FR-104 to FR-110)

- **The list** opens above the find field while the host types. It is a 460 px panel with up to 10 rows of 56 px (A-364). Each row shows the idle frame 0 of the sprite at 48 px (or the faction placeholder), the name at 16 px, and "Người chạy {n} · Hạng {r}" / "Runner {n} · Rank {r}". No rank shows on the start line. The first row is selected, with a 3 px signal inset.
  - **0 matches:** one line, "Không tìm thấy “{q}”".
  - **1 match:** the row alone, with no count line. Enter selects it.
  - **Many matches:** "{k} người khớp. Chọn một:", then up to 10 rows: number matches first, then names by rank.
  - Typing the row's sub-line ("Người chạy 148") is itself a valid query, so the list teaches the pattern.
- **Selecting** closes the list, moves ▲, the ring and the pointer to that runner in the same frame, pans as built, and shows "Đang theo dõi {n}". The runner stays followed until another selection or Theo dõi dẫn đầu (FR-107, Q-45 as recommended).
- **Following the leader:** on a lead change the crown moves in the same frame and the camera pans as built (FR-109).
- **Race area while the list is open:** 65.1%. A-176's list of subtracting panels does not name the find list; this board subtracts it anyway. It is a transient overlay while the host types, as the built find list is, so R-018's 75% is read with it closed: 76.8% to 78.6%.

### Strings (new or changed; arena string table, FR-112)

| Key | Vietnamese | English |
|---|---|---|
| loc_s1 … loc_s5 | Quảng trường làng · Cánh đồng lúa · Bờ sông · Rừng tre · Lễ hội đèn lồng | Village square · Rice fields · Riverside · Bamboo grove · Lantern festival |
| loc_prefix (screen reader) | Vị trí: | Location: |
| arch_start, arch_finish | XUẤT PHÁT, ĐÍCH | START, FINISH |
| halfway | Nửa đường | Halfway |
| leader_label (bar, replaces leader_pct) | {n} · {p}% after the crown icon | same |
| leader_sr (bar and leader tag) | Dẫn đầu: người chạy {n}, {p}% | Leader: runner {n}, {p}% |
| followed_label (bar) | {n} after the triangle icon | same |
| following | Đang theo dõi {n} | Following {n} |
| finished_as | Về đích thứ {k} · {t} giây | Finished {k}{st/nd/rd/th} · {t} s |
| dnf | Chưa về đích | Did not finish |
| runner (find row, query pattern) | Người chạy {n} | Runner {n} (Q-43 as recommended; both patterns are accepted in both languages) |
| rank (find row) | Hạng {r} | Rank {r} |
| find_many, find_none, follow, participants, start_line, finish_line | built | built |

Times use a comma in Vietnamese (52,40) and a point in English (52.40), with tabular figures.

## Tokens

The built tokens stay (`src/styles/tokens.css`; v3 Tokens). New tokens:

| Token | Value | Role |
|---|---|---|
| scene.s1.sky / s2 / s3 / s4 / s5 | three values each, as in "The five settings" | sky bands, lerped in a blend |
| scene.sN.far, .ground, .props, .fence | as in "The five settings" | far layer, strip ground, props, fence per setting |
| scene.landmark.post / board / board-edge / chip | #7A3328 / #C0503F / #E8B04A / #8E3B2E | arches and the bridge banner |
| scene.bridge / bridge-rail | #9A6A40 / #6E4A2C | halfway bridge |
| scene.confetti | #D94A3A, #F29A3A, #5AA0D0, #FFFFFF, #8062A8 | finish confetti (never signal) |
| scene.blend | 4% of track, smoothstep; front edge 48 scenery px, 2 x 2 dither | FR-91, NFR-43 |
| scene.parallax | sky 0, far 0.15, strip 0.3, tall props 0.5, fence and track 1.0 | A-352, A-353 |
| scene.detail-spacing | 150 scenery px of strip layer (600 px at 1080p) | at most 2 moving details on screen |
| loc.size / loc.icon | 20 px Be Vietnam Pro 600 / 22 px | header location label |
| mark.icon | 14 px (tags), 13 px (bar labels), 20 px crown on the bar line | crown and triangle |
| tag.pointer | 7 px triangle with a 1.5 px plate edge; 8 px inside the tag box | FR-100, FR-111 |
| tag.gap | 2 px clearance between tag boxes | 0 overlaps after rounding |
| ring.edge | 2 px plate | built, now a token |
| bar.bridge / bar.flag | 24 x 10 px arch, muted on plate / 3 px pole, 15 x 10 px checker | FR-103 |
| status.size | 14 px Be Vietnam Pro 600, line 1.2 | follow status and finish text |
| find.row / find.sprite | 56 px / 48 px | find list |

## Accessibility

Target: **WCAG 2.2 AA** in every race state and both languages. Ratios come from `tools/contrast.py`. Alpha is composited over every colour each setting draws: sky, far, strip, props and fence.

| Ground | White text on a 92% plate tag, chip or list (worst) | Plate text on a signal tag | Plate alone vs ground (worst) | Two-tone white + plate edge mark (ring, followed pointer): better of the two, worst ground | Two-tone signal + plate edge mark (leader pointer) |
|---|---|---|---|---|---|
| S1 Village square | 12.23 | 10.44 | 1.01 | 3.94 | 3.26 |
| S2 Rice fields | 12.04 | 10.44 | 2.10 | 4.53 | 3.43 |
| S3 Riverside | 12.47 | 10.44 | 1.01 | 4.27 | 3.23 |
| S4 Bamboo grove | 12.34 | 10.44 | 1.01 | 4.13 | 3.26 |
| S5 Lantern festival | 12.04 | 10.44 | 1.01 | 3.93 | 3.26 |
| Track (every setting) | 12.89 | 10.44 | 3.27 | 4.33 | 3.27 |

Reading the table:
- **Text over any setting passes 1.4.3 at 12.04 or more**, because every tag, chip and the list carry their own 92% plate.
- **Two-tone marks pass 1.4.11 everywhere**, at 3.23 or more against every drawn colour. A light fill with a plate edge always has one side above 3:1. That is why the pointer has a plate edge: signal alone on the road is 1.99:1.
- **A plain plate edge alone does not pass** over dark scenery (1.01 over the plate-dark crowd hair and wolf). No mark relies on it alone.

| Pair | Ratio | Need | Result |
|---|---|---|---|
| Location label: white on plate (top bar) | 15.07 | 4.5 | pass |
| Bar leader label and crown: signal on plate | 10.44 | 4.5 | pass |
| Bar followed label and triangle: white on plate | 15.07 | 4.5 | pass |
| Bar ends and participant count: muted on plate | 8.99 | 4.5 | pass |
| Bar bridge icon: muted on plate | 8.99 | 3 | pass |
| Bar flag: white cells on plate | 15.07 | 3 | pass |
| Find row sub-line: muted on plate | 8.99 | 4.5 | pass |
| Find selected row: white on plate-2 | 11.24 | 4.5 | pass |
| Find selected row outline: signal on plate | 10.44 | 3 | pass |
| Landmark chip: white on #8E3B2E | 7.46 | 4.5 | pass |
| Leader glyphs: plate on signal tag | 10.44 | 3 | pass |
| Followed glyphs: white on plate tag (92% over road) | 13.60 | 3 | pass |
| Followed ring: white on road; its plate edge on road | 2.87; 5.26 | 3 | the edge carries it |
| Leader pointer: signal on road; its plate edge on road | 1.99; 5.26 | 3 | the edge carries it |
| Follow status: white on plate | 15.07 | 4.5 | pass |
| Leaderboard muted rank on its 92% plate, worst over S1 to S5 | 7.18 | 4.5 | pass |

- **Crown and triangle are never colour alone (SC 1.4.1).**
  - The leader has a crown shape, a number, a signal fill and rank 1 in the list.
  - The followed runner has a triangle shape, a number, a white outline, the ground ring, the pointer and the list row outline.
  - The combined tag carries both shapes.
  - On the bar, the crown and the triangle differ in shape and in side: above and below the bar.
- **Screen-reader text.**
  - **Location label.** It reads as "Vị trí: Bờ sông" / "Location: Riverside" through a visually hidden prefix. It is not a live region: five changes a race need no announcement, and the lead-change live region stays the only race announcement (A-341).
  - **Bar.** The bar is `role="img"`. Its name is, for example, "Dẫn đầu: người chạy 10, 50%, 200 người tham gia, Nửa đường 50%, Đích 100%".
  - **Tags.** The canvas is `aria-hidden`. Tags carry the same "Dẫn đầu: người chạy {n}, {p}%" or "Đang theo dõi {n}" as hidden text. The list stays the accessible ranking.
  - **Find list.** A `listbox` with `option` rows. The 0-match line is `role="status"`.
  - **Follow status.** A polite live region, so "Đang theo dõi 148" and the finish text are announced once.
- **Motion (SC 2.3.1, 2.2.2).** Under `prefers-reduced-motion: reduce`:
  - parallax layers are still and the track steps (built);
  - pans are cuts (built);
  - figures hold frame 0 (built);
  - each moving detail takes its still pose;
  - no confetti particles: the finish arch board and the winner card are the static signal (A-367).

  Blends and the label still follow position. Nothing flashes more than 3 times a second: the lantern sway is at most 1 px at a slow phase.
- **Targets (SC 2.5.8).** Every control is 44 px or more: the find input, Theo dõi dẫn đầu, and the find rows at 56 px.
- **Focus (SC 2.4.7, 2.4.11).** Find rows use a 3 px signal inset on the selected row. The built focus rings stay.
- **Language (SC 3.1.2).** Names carry `lang="vi"`. Place names follow the toggle.
- **Vietnamese gate.** Both faces are self-hosted with the Vietnamese subset (`@fontsource` in `node_modules`, no CDN). Stacked diacritics render without clipping in the PNGs: "Quảng trường làng", "Lễ hội đèn lồng", "Đang theo dõi", "XUẤT PHÁT" at 20 to 22 px, and tags at 12 to 15 px. This was checked by eye on the renders and by the board's clipped-string check (0 clipped in 14 race renders), not by a pixel test.
- **Text over the canvas (R-010).** Every word is HTML: labels, chips, the "50%" banner, the arch boards and the bar labels. Names go in through `textContent` (R-016). The board uses `innerHTML` only for its static icons.

### Assumptions

| ID | Assumption | Basis |
|---|---|---|
| A-350 | Unattended, brownfield: direction B "Làn bơi" (layout, tokens, type, 50-tag rule) is the system. The three directions differ only in how the journey and the markers read, and A · Đường làng is picked as the lead | skill unattended mode; Virgo 2026-12-11 |
| A-351 | The dealt "Ngày sang đêm" is swapped for "Cờ hiệu" because day and night is non-goal NG-29. The swap is recorded in the deal log | skill swap rule (a factual reason) |
| A-352 | Layers slower than the track (sky, far, strip, tall props) take their setting from `view.center`. Track-speed layers (fence, landmarks, foreground) take it from their own world position, so landmarks stay on their percentage | FR-90, FR-92, FR-94 |
| A-353 | The built near layer (0.5) carries the tall props beyond the fence. The fence moves to 1.0 (A-335) | `scenery.ts` PARALLAX_NEAR; FR-93 |
| A-354 | Arches are drawn side-on: a far post with a banner above the fence and a near post stub in the foreground. The start line or checkered line is the only on-track part. The bridge crosses the river beyond the fence, and its "50%" banner chip replaces the built 50% marker chip | FR-93 "no prop covers a runner"; R-010 |
| A-355 | The leader's tag keeps its built signal fill. The crown and number are plate ink on it (10.44:1). FR-99's "gold crown and number in #FFD23F" is read as the gold tag, because gold glyphs on a gold fill would be invisible | built `.ar-tag.leader`; FR-99 |
| A-356 | The combined nameplate is the leader's tag with both icons, the followed runner's white outline, the pointer and the ring | FR-101 |
| A-357 | Crown and triangle are SVG icons, not the Unicode glyphs | Be Vietnam Pro has no ♛ |
| A-358 | The pointer is a 7 px triangle in the tag's fill with a 1.5 px plate edge, counted as 8 px inside the tag's box | FR-100, FR-111; contrast table |
| A-359 | The footer follows `7ab0a87`. The leader's label uses the built leader-label row above the bar. The followed runner's label uses the built pin row below it. Built V-03 handles the sideways move. The diamond becomes the crown | coordinator note 2026-12-15; FR-102 |
| A-360 | The follow status line sits under the find input, 6 px clear of the bottom edge, and the finish text is appended to it | FR-108, FR-110; `7ab0a87` margin |
| A-361 | S5 is a warm dusk, not night. Lantern and confetti colours avoid signal yellow | NG-29; R-019 |
| A-362 | One moving detail is placed per 150 strip-layer scenery px, so at most two show at once. Placement is a pure function of position; animation phase uses wall time only | A-336; BR-16 |
| A-363 | The location label is 20 px, white on plate, with a pin icon, after the chips. It has a visually hidden prefix and is not a live region | FR-98; A-341 |
| A-364 | Find rows are 56 px, with a 48 px idle frame, the name, and "Người chạy {n} · Hạng {r}". English uses "Rank {r}", not an ordinal, to keep rows short | FR-106 |
| A-365 | Board evidence shifts the seeded 50% frame by a constant for the 30%, 40%, 50% and 70% scenes. On the start line all 200 runners stand at 0, as built | only 4 frames exist |
| A-366 | 1280x720 is the 1920x1080 layout scaled uniformly (DA-01), as the build scales its stage | built |
| A-367 | Under reduced motion the finish arch board and the winner card stand in for confetti's "static banner" | FR-97 |
| A-368 | Scenery is code-drawn into the one canvas: 0 image bytes and 0 texture (Q-42 as recommended). The scene colours become `scene.*` tokens | A-349; NFR-42 |
| A-369 | This run's design-log entry and deal log are kept in this folder, as A-167 did | write scope |

### Open questions

| ID | Question | Recommended answer |
|---|---|---|
| Q-50 | Should the lantern festival be a dark evening sky, so the lanterns glow? | **No: warm dusk.** Night is NG-29. A dark sky would also put the plate-tinted leaderboard and chips on a near-plate ground |
| Q-51 | How often should each setting's moving detail appear: once per pass of a world position (A-336), or kept in view? | **Once per world position, at most two on screen (A-362).** It stays a surprise and costs little frame time. Cut it first if Task 7.a misses NFR-40 |
| Q-52 | Should rank 1 in the Top 10 list also get the crown icon? | **No for now.** Its signal numeral already marks it, and the list is owned by the fix round (row 41, NG-24). Revisit after the viewer test |
| Q-54 | FR-99 asks for the crown and number in #FFD23F, but the built leader tag is a #FFD23F fill. Which: plate glyphs on the gold tag, or gold glyphs on a plate tag? | **Plate glyphs on the gold tag (A-355).** The yellow tag is the leader's built cue and reads at a glance in the pack; plate on signal is 10.44:1. A plate tag with gold glyphs would look like every other tag from the back of the room. FR-99's wording should follow |
| Q-53 | On phones (WI-05), the top bar's "Đang theo dõi {tên}" shows a name, and this item shows a number. Which shows there? | **Both: "▲ {n} · {tên}"**, cut to fit. The WI-05 design amendment confirms it (Q-41) |

### Design record

- **Direction:** A · Đường làng. It was the lead, picked by an unattended run. B · Cờ hiệu (swapped in for the dealt pick) and C · Bản đồ hành trình (wildcard) are on `boards/directions-1920.png`.
- **Signature:** the halfway bridge over the river, with its "50%" banner on the 50% line (`s3-*`).
- **Floor:** pass on the 14 race renders.
  - 0 tag overlaps in 14 race renders, with glyphs and pointer in the box, and at most 50 tags.
  - 0 chips under a panel; 0 bar marks on a band text.
  - Race area 76.8% to 78.6% with the list closed; 65.1% while typing in find.
  - Band 8.9%, with every band text inside it and 0 band-text overlaps.
  - 0 clipped strings.
  - Every contrast pair above computed.
  - Reduced motion specified per setting.
  - Every colour is a token.
- **Reflexes kept:** none new. The built brand plate in yellow stays (v3).
- **Finish:** tabular figures on the bar labels, times and ranks, yes. Comma decimals in Vietnamese, yes. Focus rings, built.
- **Material still needed:**
  - Task 7.a's frame-rate run with S2, the S2-to-S3 blend, S3 and the bridge at 200 runners.
  - A real recording of the 30% and 70% packs, instead of the shifted 50% frame.
- **Open trade-offs:**
  - (High, unmeasured) The frame-rate cost of five code-drawn settings, the blend clip and the details (RK-26). The board draws a still only.
  - (Medium) Motion was not seen: the blend sweep, the egret and the lantern sway are specified, not watched.
  - (Medium) The start line stacks all 200 runners at one x, as built. The arch frames it but does not fix it.
  - (Low) The leader pointer relies on its plate edge (3.23:1 worst) over the darkest strip colours.
  - (Low) The find list covers the left of the pack while open.
  - (Low) Bridge and arches slide along the river bank (track speed over a 0.3 strip); unseen in motion.
  - (Low) A runner marker covers the bridge or flag on the bar while it is on it, by the draw order.
- **Status:** DONE. Budget: 1 batched look, 2 fix batches (first: tag rounding, font timing, blend seam, karst shape, pointer edge, V-03 end rule; second, after an advisor read: FinalStretch board, panel-over-chip rule, bar draw order and the end label, the front at the focus, Q-54), 0 independent fresh-eyes reviews (the P3 observer serves), 1 confirming look (`s3-1920-vi`, `parts-1920`, `fs-1280-en`).
