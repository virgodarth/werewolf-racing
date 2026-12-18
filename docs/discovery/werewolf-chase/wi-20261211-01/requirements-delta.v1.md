# Requirements version 7 delta for WI-20261211-01

2026-12-11 · ba-discovery stage 2 entry with a retroactive one-block frame (shape phase, discovery step) · Stage reached: 5 · Status: **proposed**, not accepted by Virgo · Addendum to `discovery-package.md` version 5 and to the WI-05 version 6 delta (`wi-20261204-05/requirements-delta.md`). It is written against the end state of WI-20261210-01 after its fix round (handoff rows 1 to 40), not against today's main, and is folded into `discovery-package.md` after WI-20261210-01 merges.

## 1. Executive summary

WI-20261211-01 (Epic-7, "the race as a journey") turns the track into a five-place journey, from the village square to a lantern festival, and makes the leader and the followed runner unmistakable. The source is Virgo's proposal and his scope answers of 2026-12-11 (`ui-proposal-2026-12-11-journey.md`).

**Retroactive frame.** Problem: on the WI-20261210-01 screen the viewer reads race distance only from the progress bar. Viewers also misread who leads and who is followed, because the yellow followed label sat under "Dẫn đầu 15%". Goal: a viewer finds their runner, sees who leads, and recognises how far the race has gone from the scenery alone (G-04, measured by NFR-48). Non-goals: NG-20 to NG-29 (§3.4). Constraints: steering R-001 to R-020, with no engine randomness or odds change.

**Much of it is already built.** WI-20261210-01 already ships code-drawn parallax scenery, a marker every 10%, the followed runner's ground ring and triangle icon, the 40% follow point, the 400 ms pan, the pressed "Theo dõi dẫn đầu" button and reduced-motion handling (§2). The new work is:

- the five settings, their blends and landmarks, and ambient effects;
- the crown, the runner number and the anchored pointer;
- the header location label and the footer landmarks;
- search by number;
- persistent following of a found runner;
- the followed runner's place and time.

**Recommendation.**
- Keep the scenery code-drawn, as AC-FE-13 b and WI-04's 195 sets are. That adds 0 image bytes and 0 texture against a measured peak of 54.4 of 64 MB (A-349, Q-42).
- Build WI-20261204-05 first and this item on top of it (Q-40).
- Gate the work on Task 7.a: the rice fields, riverside and halfway bridge, measured with 200 runners before the other three settings are drawn.

**Two changes to accepted requirements, which Virgo decides.**
- A found runner stays followed until the host changes it. This replaces the 3 s find of FR-26, FR-27, A-32 and A-67 (Q-45).
- The find list shows each match's rank, which amends A-187 for that list only (A-340).

**Biggest risk.** The fix round of WI-20261210-01 still reworks the leader and followed markers, the footer and the camera easing, and this item builds on top of all three. Shaping is against intent, not against final code. The Solution Brief must be re-based on the merged fix round (RK-25).

## 2. As-built inventory (WI-20261210-01 baseline)

Read from worktree `.claude/worktrees/agent-afe963da704c2abd2`, branch `feat/WI-20261210-01-fe` at `5d104fc`, plus its uncommitted fix-round edits to `board.ts`, `board.test.ts` and `overlay.ts` (A-330, A-331). **Moving** means the fix round is still changing that part.

| In-scope item | State | Evidence in the baseline | What this item adds or changes |
|---|---|---|---|
| Scenery layers and parallax | **changed** | `scenery.ts`: `PARALLAX_FAR` 0.15, `PARALLAX_MID` 0.3, `PARALLAX_NEAR` 0.5, `PARALLAX_FORE` 1; `planScenery` reads only the camera `View`; `SCENERY_TEXTURE_BYTES = 0`; AC-FE-13 a to e; row 34 "more surrounding landscape" | One generic landscape becomes five settings by course position (FR-90). The fence moves at track speed, parallax 1.0 instead of 0.5 (FR-93, A-335) |
| Five recognisable places | **new** | none; `arena.ts:244` draws one roof and tree set | FR-90, FR-94, FR-95 |
| Blends between settings | **new** | none | FR-91, NFR-43 |
| Quiet running surface | **already built** | `ditherSpecks` (world-fixed hash dither), lane lines, a white start line and a checkered finish (AC-FE-13 a) | Kept as is. FR-93 forbids tall props on the track |
| Distance markers every 10% | **already built** | `planScenery` markers k = 1 to 9; HTML chips in `overlay.ts` `renderMarkers` (A-182) | The 50% marker gains the bridge and its banner (FR-94) |
| Leader crown ♛ on the track | **changed** | AC-FE-10 e: the leader's tag is signal yellow, name only (A-187); row 33: the leader is drawn at 0.5x | The crown and runner number go in the leader's tag (FR-99). The 0.5x scale stays |
| Followed triangle ▲ and ground ring | **changed** (ring built) | the ring: `arena.ts:597-601`, a white ellipse with a plate edge under the followed runner; the triangle icon in the tag: AC-FE-10 e | The runner number in the tag, and the pointer from the tag to the sprite, are new (FR-100) |
| Anchored pointer | **new** | tags sit behind the figure at 55% of its height, or above the head (`tags.ts` `place`) | FR-100. The pointer counts in the tag's box for collisions (FR-111) |
| Combined nameplate | **changed** | `tags.ts`: when leader equals followed, the tag kind is `leader` and the followed style is lost; when they meet, the leader's tag stacks above the followed tag. `progress.ts` drops the followed marker when it equals the leader. **Moving:** the fix round resolves "conflicting leader/followed markers" | One tag carries ♛ and ▲ (FR-101), built on whatever the fix round lands |
| Progress-bar markers | **changed** | `progress.ts`: a leader diamond, the followed triangle, the camera window, a pin and ticks; "Dẫn đầu {p}%" kept between 8% and 88% of the bar (`overlay.ts` `renderProgress`); design v3 line 214 | The diamond becomes a crown; the leader label goes above the bar and the followed label below (FR-102) |
| Header location label | **new** | `overlay.ts` top bar: brand, clock box, status chip, controls | FR-98, FR-112 |
| Footer halfway landmark and finish flag | **new** | bar end labels `start_line` "Xuất phát" and `finish_line` "Đích" (`arena/strings.ts`). **Moving:** "clipped footer" is in the fix round | FR-103 |
| Search by runner number | **new** | `find.ts` `findRunners`: name prefix only, after fold (A-66), up to 10 matches. The product has no runner number: "Người chạy NNN" exists only in `harness.ts:92` and `e2e/app-helpers.ts:24` | FR-104, FR-105 |
| Search by "Người chạy N" | **new** | as above. A typed name "Người chạy 148" already matches by prefix, but that is a name, not a number | FR-105, Q-43 |
| Search by custom name | **already built** | `findRunners` prefix match, ranked order, `MAX_MATCHES` 10 | Kept |
| Sprite and rank in search results | **changed** | `overlay.ts` `showOptions`: name only; `data-rank` is a test hook; RV-UX-SA-01 and A-187 allow no rank outside the leaderboard | FR-106, A-340 |
| "Theo dõi dẫn đầu" persistent mode | **already built** (pressed state) | `overlay.ts`: the follow button with `aria-pressed`; `FindCut.following`; AC-FE-20 d | It becomes the only way back to the leader once a found runner is followed persistently (FR-108) |
| "Đang theo dõi N" confirmation | **new** | the cut notice shows "Người chơi đã chọn: {name}" for the 3 s cut | FR-108 |
| Following a found runner | **changed** | `find.ts` `CUT_MS` 3000; FR-26, FR-27, A-32, A-67: the leader returns after 3 s; row 33: a found runner is drawn at 1.0x | Persistent until the host changes it (FR-107, Q-45) |
| Camera eases, followed runner slightly behind centre | **already built** | `camera.ts`: `FOLLOW_AT` 0.4, `PAN_MS` 400, `SPAN_EASE_MS` 600; AC-FE-11 a to c; NFR-21. **Moving:** the fix round reworks camera easing and the finish camera (row 39 "follow to the line") | Kept; FR-109 reuses it on a lead change |
| Followed runner's place and time at the finish | **new** | the snapshot carries `rankings[].crossedAtMs` only at FINISHED (`engine/types.ts:87-125`); during RACING only `finishedCount` and `top10`. R-004: the arena calls only `advance` and `snapshot` | FR-110, Q-46 |
| Leaderboard fixed rows and crossfade | **already built in the fix round** (moving) | uncommitted `board.ts` and `board.test.ts`: "handoff row 41, Fixed rows, crossfade, V-01". Row 41 is not yet in `handoff.md` | Not in this item (NG-24) |
| Reduced motion | **changed** | parallax still and the track stepped (`REDUCED_STEP` 64, AC-FE-13 d); pans cut (AC-FE-11 c); run frames held (AC-FE-12 e) | Particles and ambient motion off, confetti static or off (FR-97) |
| Ambient effects (egret, wolf silhouette, leaves, confetti) | **new** | none | FR-95, FR-96, BR-15, BR-17 |

## 3. Requirements register (D6 format)

### 3.1 The five settings

| Setting | Course position of the camera's subject | Header label vi | Header label en | Landmark | Moving detail (FR-95) |
|---|---|---|---|---|---|
| S1 | 0% to 20% | Quảng trường làng | Village square | starting arch at 0% | villagers waving behind the fence |
| S2 | 20% to 40% | Cánh đồng lúa | Rice fields | distant waterwheel | a white egret lifts off beyond the fence |
| S3 | 40% to 60% | Bờ sông | Riverside | wooden bridge with a "50%" banner at 50% | a fishing boat with reflections |
| S4 | 60% to 80% | Rừng tre | Bamboo grove | bamboo frame on the far side | drifting leaves above the fence; a wolf silhouette on a distant ridge |
| S5 | 80% to 100% | Lễ hội đèn lồng | Lantern festival | finish arch at 100% | swaying lanterns; confetti only at the actual finish (FR-96) |

Bands and the vi label of S1 come from the proposal (§1, §3 header). The other labels and every en label are A-332.

### 3.2 Register

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| FR-90 | WHILE the start line, START_COUNTDOWN, RACING, FinalStretch or Finishing shows, THE SYSTEM SHALL draw the scenery of the setting in §3.1 whose band holds the course position of the camera's subject, that is the eased camera centre `view.center` (A-334) | FR | proposal §1; brief; FR-62 | G-04 |
| FR-91 | WHEN the camera's subject is within 2% of track of a setting boundary (20%, 40%, 60% or 80%), THE SYSTEM SHALL blend the two adjacent settings, with a weight that is a function of course position only, so that no layer changes all at once | FR | proposal §1 "blend over a short stretch"; A-333 | G-04 |
| FR-92 | THE SYSTEM SHALL compute the scenery (setting, blend weight, landmarks, layer offsets and the header label) as a pure function of `view.center`, `view.span` and the reduced-motion flag, so that switching from a subject at 41% to one at 38% moves the scenery back through the riverside blend into the rice fields during the pan | FR | proposal §1; BR-16 | G-04 |
| FR-93 | THE SYSTEM SHALL put most scenery detail in the sky and in the green strip above the fence, move distant hills at parallax 0.15 and fence posts at track speed (parallax 1.0), keep the running surface to the built dither, lane lines and markers, and SHALL NOT draw a prop that covers a runner, a name tag or the track rows | FR | proposal §1; AC-FE-13 a; A-335 | G-04 |
| FR-94 | WHILE the camera window holds 0%, 50% or 100% of the track, THE SYSTEM SHALL draw that point's landmark: the starting arch at 0%, the wooden bridge with a "50%" banner at 50%, and the finish arch over the checkered line at 100% | FR | proposal §1 table | G-04 |
| FR-95 | WHILE a setting is on screen and reduced motion is off, THE SYSTEM SHALL show that setting's one moving detail of §3.1. The detail SHALL be triggered by course position, through a hash of world position as `ditherSpecks` does, and SHALL be animated by wall-clock phase only | FR | proposal §1 "one distinctive moving detail"; A-336; BR-15 | G-04 |
| FR-96 | WHEN the snapshot first shows a winner with `method` `finish`, THE SYSTEM SHALL play confetti at the finish arch until Verification starts; IF the place is filled by a random pick, or the race is stopped, or no runner has crossed, THE SYSTEM SHALL show no confetti | FR | proposal §1 "confetti only at the actual finish"; BR-17; A-337 | G-02, G-04 |
| FR-97 | WHILE `prefers-reduced-motion: reduce` is set, THE SYSTEM SHALL keep the parallax layers still and step the track (as built), cut camera pans (as built), draw the moving details of FR-95 in a still pose, show no confetti particles (a static banner instead), and keep blends and the header label, because both follow position | FR | proposal §4; AC-FE-11 c; AC-FE-13 d | G-04, G-08 |
| FR-98 | WHILE the start line, START_COUNTDOWN, RACING, FinalStretch or Finishing shows, THE SYSTEM SHALL show the name of the current setting next to the race clock and status in the header. The label SHALL switch when `view.center` passes the boundary by more than 0.5% of track in the direction of travel, so it does not flicker | FR | proposal §3 header; A-341, A-347 | G-04, G-08 |
| FR-99 | WHILE RACING or later, THE SYSTEM SHALL mark the leader's track tag with a gold crown ♛ and the leader's runner number (FR-104) before the name, in `color.signal` #FFD23F, and SHALL keep drawing the leader's figure at 0.5x (row 33) | FR | proposal §2; Virgo row 33; R-019 | G-04 |
| FR-100 | WHILE a runner is followed and drawn, THE SYSTEM SHALL mark its track tag with a white triangle ▲ and its runner number before the name, keep the built ground ring under its feet, and draw a short pointer from the tag to the figure. The pointer SHALL point at the figure even where the tag moves above the head | FR | proposal §2; AC-FE-10 e; `arena.ts:597` | G-04 |
| FR-101 | WHEN the followed runner is the leader, THE SYSTEM SHALL show one tag carrying ♛, ▲, the number and the name, and SHALL NOT draw a second tag or a second progress-bar label for that runner | FR | proposal §2 | G-04 |
| FR-102 | WHILE RACING, THE SYSTEM SHALL draw a crown at the leader's distance on the progress bar in place of the diamond, with the label "♛ {number} · {p}%" above the bar. It SHALL draw the white triangle at the followed runner's distance with the label "▲ {number}" below the bar, so the two labels are always on opposite sides. Neither label SHALL be clipped or cover the participant count or the pin | FR | proposal §2, §3 footer; A-342; FR-25 | G-04 |
| FR-103 | WHILE the progress bar shows, THE SYSTEM SHALL draw a bridge landmark at 50% and a finish flag at 100% on the bar, each with an accessible name ("Nửa đường" / "Halfway", "Đích" / "Finish"), inside R-018's band | FR | proposal §3 footer; NFR-49 | G-04, G-08 |
| FR-104 | THE SYSTEM SHALL give each runner a runner number equal to its lane plus 1, which is its line in the names list, and SHALL show it only in the leader's and the followed runner's tags, the progress-bar labels, the find results and "Đang theo dõi {n}" | FR | proposal §2, §4; `game.ts:253` (lane = list index); A-338; Q-44 | G-04 |
| FR-105 | WHEN the host submits a find query, THE SYSTEM SHALL match a query that is only the digits of a number from 1 to N, or "Người chạy {n}" or "Runner {n}" after A-66 folding, to that runner number. It SHALL also match names by prefix as built (A-66), list number matches first and then name matches by rank, and show at most 10 | FR | proposal §4; FR-26; A-339; Q-43 | G-04 |
| FR-106 | WHEN find lists matches, THE SYSTEM SHALL show each match's sprite (its idle frame, or the faction placeholder while the art loads), name and runner number, and in RACING its current rank as text. On the start line no rank SHALL show | FR | proposal §4; brief "with sprite and rank"; amends A-187 for the find list (A-340) | G-04 |
| FR-107 | WHEN the host selects a match, THE SYSTEM SHALL close the list, make that runner the followed runner in the same frame, and pan the camera to it as built (400 ms, followed runner at 40%). It SHALL keep that runner followed until the host selects another match or "Theo dõi dẫn đầu", replacing the 3 s hold of FR-26 and FR-27 (Q-45) | FR | proposal §4 "continuous following"; FR-26, FR-27, A-67 restated | G-04 |
| FR-108 | WHILE a found runner is followed, THE SYSTEM SHALL show "Đang theo dõi {n}" / "Following {n}" beside the find field and show "Theo dõi dẫn đầu" not pressed; WHEN the host presses "Theo dõi dẫn đầu", THE SYSTEM SHALL follow whoever is first until another runner is selected, and show the button pressed | FR | proposal §2 table, §4; AC-FE-20 d | G-04 |
| FR-109 | WHILE following the leader, WHEN `top10[0]` changes, THE SYSTEM SHALL move the crown to the new leader in the same frame and pan the camera to it as built (400 ms; a cut under reduced motion); the lead-change banner of FR-61 is unchanged | FR | proposal §4; FR-27, FR-61 | G-04 |
| FR-110 | WHEN the followed runner crosses the finish, THE SYSTEM SHALL show its finishing order and crossing time ("Về đích thứ {k} · {t} giây" / "Finished {k}th · {t} s") beside the follow status within 100 ms and keep it until Verification. IF time runs out before it crosses, THE SYSTEM SHALL show "Chưa về đích" / "Did not finish", or the results' "picked" wording for a randomly filled place | FR | proposal §4; results-text.ts; Q-46; A-348 | G-02, G-04 |
| FR-111 | THE SYSTEM SHALL count the crown, the triangle, the runner number and the pointer inside their tag's box when it lays out tags, keep at most 50 tags (row 36, `TAG_CAP`), and never hide the leader's or the followed runner's tag | FR | Virgo rows 33, 36; FR-52; AC-FE-10 d | G-04 |
| FR-112 | THE SYSTEM SHALL set the location labels, "Đang theo dõi {n}", the finish line text and the landmark names from the arena string table in both languages, with a missing key failing `pnpm typecheck` | FR | R-010; AC-FE-25 a | G-08 |
| FR-26 | (restated) WHEN the host searches during CHARACTER_REVEAL, READY or RACING, THE SYSTEM SHALL match by FR-105, list matches by FR-106, and on a selection in RACING follow that runner by FR-107. In CHARACTER_REVEAL and READY the built behaviour stands | FR | FR-26 version 5; Q-45 | G-04 |
| FR-27 | (restated) WHILE RACING, THE SYSTEM SHALL keep the followed runner (the leader by default) at 35% to 45% of the race-area width with a pan of at most 400 ms when the followed runner changes (a cut under reduced motion), and SHALL return to the leader only when the host presses "Theo dõi dẫn đầu" | FR | FR-27 version 5; Q-45 | G-04 |
| NFR-40 | With 200 runners, all five settings, the ambient effects and the new markers, on the reference MacBook Pro M4 Pro (Chrome, headed, 1920x1080), at the 60 s and 300 s presets, with the leader followed and with a found runner followed: median ≥ 55 fps and 1% low ≥ 45 fps (NFR-01). Against the WI-20261210-01 baseline (median 120.5, 1% low 96.2 to 107.5): median ≥ 108 fps and 1% low ≥ 86 fps (A-344) | NFR | NFR-01; Task 6.a report; A-344 | G-04 |
| NFR-41 | With 200 runners on the reference iPhone in Safari, median ≥ 30 fps with the scenery. NOT PROVEN unless Virgo names a phone (WI-05 Task 5.a); emulation does not count | NFR | NFR-02; handoff row 27; A-245 | G-04 |
| NFR-42 | Code-drawn route (A-349): 0 bytes of image files added under `public/` and ≤ 40 KB gzipped of added JavaScript. Image route (only if Q-42 chooses it): ≤ 1 MB of scenery images, loaded behind Setup, ≤ 6 MB of scenery texture, and peak texture ≤ 62 MB of R-011's 64 MB in Task 7.a. NFR-22's 16 MB no longer fits beside the measured 54.4 MB peak (A-346) | NFR | NFR-11, NFR-22, R-011; Task 6.a peak 53.4 to 54.4 MB | G-01, G-04 |
| NFR-43 | Each blend spans 4% ± 0.5% of the track, centred on its boundary; the header label switches with 0.5% hysteresis; over 1,000 sampled views, two calls with equal (`center`, `span`, reduced) return equal scenery plans (0 differences) | NFR | FR-91, FR-92, FR-98; A-333 | G-04 |
| NFR-44 | At 1920x1080: the header location label ≥ 18 px; runner numbers and bar labels ≥ 12 px (NFR-10); every label's text contrast ≥ 4.5:1 against its own plate (WCAG 1.4.3); the crown, triangle, ring, pointer, bridge and flag ≥ 3:1 against the scenery behind them in sampled frames of all five settings (WCAG 1.4.11); the followed runner keeps three cues that are not colour (shape, triangle, ring) | NFR | NFR-10; WCAG 2.2 SC 1.4.1, 1.4.3, 1.4.11; R-019 | G-04, G-08 |
| NFR-45 | Over 3 seeded 200-runner races at the 60 s preset at 1920x1080, with the leader followed and with a found runner followed: 0 frames with two visible tags overlapping, glyphs and pointer included; the leader's and the followed runner's tags visible in 100% of RACING frames; at most 50 tags (restates NFR-20 for row 36) | NFR | NFR-20; rows 33, 36 | G-04 |
| NFR-46 | In the same races, the followed runner's centre is at 35% to 45% of the race-area width in ≥ 95% of frames from 2 s after GO until it is within 10% of the finish, and also for a found runner followed persistently; a selection or lead change completes its pan in ≤ 400 ms (NFR-21) | NFR | NFR-21; FR-107, FR-109 | G-04 |
| NFR-47 | Over 100 seeded 200-runner races, each run four ways (scenery on, scenery stubbed, reduced motion on, reduced motion off): places, crossing times, DNF lists and a hash of every step's positions are identical. A source guard finds 0 occurrences of `Math.random`, `crypto`, an engine command or a seed function in the scenery and ambient modules | NFR | BR-15; R-001, R-003, R-004; NFR-28 pattern | G-03 |
| NFR-48 | Viewer test (Task 7.a, then Task 7.b): of 5 viewers, at least 4 point to their own runner within 3 s of an overtake that involves it, and at least 4 say "halfway" within 3 s of the camera passing 50% while the progress bar is covered | NFR | proposal "Build order" step 3; A-343 | G-04 |
| NFR-49 | At 1280x720 and 1920x1080, in both languages, on the start line, in Countdown, Racing, FinalStretch and Finishing: race area ≥ 75%, the bottom band ≤ 10% with the landmarks and labels in it, one ranked list, and 0 clipped strings (R-018, NFR-18, AC-FE-25 d) | NFR | R-018; NFR-18 | G-04, G-08 |
| BR-15 | Scenery, the ambient effects (egret, wolf silhouette, leaves, lanterns, confetti), markers, runner numbers, search and follow mode are presentation. None reads role, name or lane to pick a place, draws from or reads the engine's seed stream, reads time inside the engine, or changes speed, movement, odds or places. They read the snapshot only, through `src/engine/index.ts` | BR | R-001, R-003, R-004, R-017; BR-09 | G-03 |
| BR-16 | Scenery position follows the course position of the camera's subject, never elapsed race time or wall time; wall time only sets the animation phase of a moving detail | BR | proposal §1; brief | G-04 |
| BR-17 | Confetti plays only after a real finish crossing (winner `method` `finish`): never for a random pick, never after a stop, never before the first crossing | BR | proposal §1; BR-04, BR-10 | G-02 |
| BR-18 | The runner number is display only, derived from list order (lane + 1). It feeds no draw, row, rank or place (BR-06) | BR | BR-06; A-338 | G-03 |
| BR-19 | Scenery art is original. It never copies, traces or recreates the publisher's card art; the wolf silhouette is a generic shape, not a roster role or a card. Any scenery image passes R-013's contact-sheet approval before it enters `public/` | BR | R-005, R-013, C-02, NG-04 | G-04 |

### 3.3 Steering proposals

| ID | Proposal | Why |
|---|---|---|
| SR-6 | Extend R-003's spirit to `src/arena` scenery and ambient modules: they use no `Math.random` or `crypto`, and pick variation by a hash of world position (Should) | NFR-47 makes it checkable; the dither already works this way |
| SR-7 | R-005 and R-013 cover scenery images as well as role art (Must) | BR-19; the image route of Q-42 |

### 3.4 Non-goals and proposal items not in either scope list

| ID | Item | Why it is out | Recommended answer |
|---|---|---|---|
| NG-20 | Overlapping ranks, clipped footer, conflicting leader and followed markers | Virgo 2026-12-11: WI-20261210-01 fix round | none needed |
| NG-21 | Small-screen layouts: standings collapsed to a tappable leader row, and the "Tìm người chơi" panel | Virgo 2026-12-11: amend WI-20261204-05 before its build | none needed; see Q-41 for how the new elements fit WI-05's classes |
| NG-22 | Persistent nameplates for the leader and followed only, others on hover, focus or tap | **Rejected** by Virgo 2026-12-11: up to 50 tags stay on the track (row 36) | stays rejected |
| NG-23 | Generated names shown as IDs on the track | Not in either list. The product generates no names (A-338), and row 36 shows names | Do not adopt: plain tags keep the name; numbers show only on the leader's and followed runner's tags (FR-104) |
| NG-24 | Changed names crossfading within a leaderboard row | Already in the WI-20261210-01 fix round (uncommitted `board.ts`, "row 41, V-01") | Do not repeat here; confirm row 41 into `handoff.md` with the fix round |
| NG-25 | Followed runner's rank pinned below a Top-10 divider | Not in either list. On desktop it adds a second rank display beside FR-17's one list; WI-05's phone list already shows top 3 plus the followed runner | Do not adopt now. FR-106 shows the rank in find, and FR-110 shows the finish order. Revisit after the viewer test |
| NG-26 | Full text of truncated names on focus or tap | Not in either list. List names shrink, then wrap (FR-47), so only the 18-code-point tags truncate | Do not adopt now; tags are not focusable, and making 50 tags focusable costs tab stops |
| NG-27 | "Thời gian còn lại" grouped closer to the time | Not in either list (proposal §3 header) | Adopt only if Virgo says so at P2. It is a small CSS change in the header the item already touches |
| NG-28 | Ambient sound for the egret, wolf or lanterns, and any music change | Sound is WI-05's (cue map C1 to C15) | none needed |
| NG-29 | More than five settings, day and night, weather, or per-race random scenery | Not proposed; random scenery would also need randomness (BR-15) | none needed |

## 4. Stories (Epic-7)

Epic-7 "The race as a journey": FR-90 to FR-112, restated FR-26 and FR-27, NFR-40 to NFR-49, BR-15 to BR-19.

**Story 7.1: Journey scenery.** As a spectator, I want the course to look like a journey so that I know how far the race has gone without reading the bar.

```gherkin
Feature: Journey scenery
  Scenario: Setting follows the camera's subject, not time
    Given a seeded 200-runner race, the leader at 41% and runner 148 at 38%
    When the host selects runner 148
    Then during the 400 ms pan the scenery plan passes through the riverside blend into the rice fields
    And the header label reads "Cánh đồng lúa" once the camera centre is below 39.5%

  Scenario: Blends are position only
    Given 1,000 sampled views
    Then each blend spans 4% ± 0.5% of the track centred on its boundary
    And equal (center, span, reduced) inputs give equal plans (NFR-43)

  Scenario: Landmarks
    Given the camera window holds 50% of the track
    Then the wooden bridge with the "50%" banner is drawn
    And given the window holds 100%, the finish arch stands over the checkered line

  Scenario: Confetti only at a real finish
    Given a race whose first place is a crossing
    Then confetti plays at the finish arch from the first crossing until Verification
    And given a race where time ran out with nobody across, no confetti shows
    And given a stopped race, no confetti shows

  Scenario: Reduced motion
    Given prefers-reduced-motion is reduce
    Then parallax layers stay still, the egret, leaves and lanterns are drawn still, no confetti particles move, and blends and the header label still follow position

  Scenario: Scenery never changes the race
    Given 100 seeds
    When each race runs with scenery on, stubbed, and with reduced motion on and off
    Then places, crossing times, DNF lists and per-step position hashes are identical
    And the source guard finds no Math.random, crypto, engine command or seed call in the scenery modules (NFR-47)
```

**Task 7.a: First scenery pass and early gate.** Draw S2 rice fields, the S2-to-S3 blend, S3 riverside and the halfway bridge only. Use the Task 6.a harness on the MacBook Pro M4 Pro (Chrome, headed, 1920x1080): 3 seeded 200-runner races each at the 60 s and 300 s presets, with the leader followed and with `find=5`. Report:

- median and 1% low fps against NFR-40;
- peak texture and scenery bytes against NFR-42;
- tag collisions and key-tag visibility against NFR-45.

Then run the halfway part of the viewer test (NFR-48) on one of those races, with the progress bar covered. The lane returns NEEDS-DECISION. Virgo's go is required before S1, S4 and S5 are drawn. A miss on NFR-40 stops the work, and the fix is to cut ambient detail before the settings.

```gherkin
Feature: First scenery pass gate
  Scenario: Frame rate with scenery
    Given rice fields, riverside and the halfway bridge drawn, and 200 runners
    When the 12 Task 7.a races run on the MacBook Pro M4 Pro
    Then every race has median >= 108 fps and 1% low >= 86 fps, and NFR-01's 55 and 45 hold
    And peak texture is <= 62 MB, and with the code-drawn route 0 image bytes are added under public/

  Scenario: Halfway without the bar
    Given 5 viewers, a 60 s race and the progress bar covered
    When the camera centre passes 50%
    Then at least 4 viewers say "halfway" within 3 s
```

**Story 7.2: Leader and followed runner unmistakable.** As a spectator, I want the leader and my runner marked differently so that I never confuse them.

```gherkin
Feature: Markers
  Scenario: Distinct markers on the track
    Given runner 169 leads and runner 148 is followed
    Then 169's tag starts with ♛ and "169" in #FFD23F, and its figure is drawn at 0.5x
    And 148's tag starts with ▲ and "148", the ground ring is under 148's feet, and a pointer joins the tag to the figure

  Scenario: One nameplate when they coincide
    Given the followed runner leads
    Then exactly one tag carries ♛, ▲, the number and the name, and the bar shows one label for it

  Scenario: Bar labels on opposite sides
    Given the leader at 15% and the followed runner at 15% of the bar
    Then the label "♛ 169 · 15%" is above the bar and "▲ 148" is below, neither clipped, neither over the participant count

  Scenario: Tags still fit
    Given 3 seeded 200-runner races at 60 s, with the leader followed and with a found runner followed
    Then 0 frames show two visible tags overlapping, glyphs and pointer included, the key tags are visible in 100% of RACING frames, and at most 50 tags show (NFR-45)

  Scenario: Legible over every setting
    Given sampled frames in each of the five settings at 1920x1080
    Then NFR-44's sizes and contrasts hold
```

**Story 7.3: Where the race is.** As a spectator, I want the header and footer to name the place and mark halfway and the finish so that I can tell the stage of the race at a glance.

```gherkin
Feature: Location and landmarks
  Scenario Outline: Header label by position
    Given the camera centre at <pos>
    Then the header shows "<vi>" in Vietnamese and "<en>" in English
    Examples:
      | pos | vi               | en               |
      | 5%  | Quảng trường làng | Village square   |
      | 30% | Cánh đồng lúa     | Rice fields      |
      | 50% | Bờ sông           | Riverside        |
      | 70% | Rừng tre          | Bamboo grove     |
      | 95% | Lễ hội đèn lồng   | Lantern festival |

  Scenario: Footer landmarks within the band
    Given 1280x720 and 1920x1080 in both languages, from the start line to Finishing
    Then the bar shows the bridge at 50% and the flag at 100% with accessible names
    And the race area is >= 75%, the band <= 10%, and no string is clipped (NFR-49)
```

**Story 7.4: Find by number or name.** As a host, I want to find a runner by number or name and see who they are and where they stand so that I can answer "where is mine?".

```gherkin
Feature: Find
  Scenario Outline: Number and name queries
    Given 200 runners, runner 148 named "Lan Anh"
    When the host types "<q>"
    Then runner 148 is listed <where>
    Examples:
      | q              | where                    |
      | 148            | first                    |
      | Người chạy 148 | first                    |
      | nguoi chay 148 | first                    |
      | Runner 148     | first                    |
      | lan a          | among name matches       |

  Scenario: Match rows
    Given RACING and several matches
    Then each row shows the sprite or faction placeholder, the name, the number and the current rank
    And on the start line no rank shows

  Scenario: Out of range
    Given 200 runners
    When the host types "201"
    Then only name matches starting with "201" are listed, or "not found"
```

**Story 7.5: Continuous following.** As a spectator, I want the camera to stay with the runner I picked so that I can watch them all the way.

```gherkin
Feature: Following
  Scenario: A found runner stays followed
    Given RACING, following the leader
    When the host selects runner 148
    Then the list closes, 148 has ▲ and the ring in the next drawn frame, the pan completes in <= 400 ms with 148 at 35% to 45% of the width
    And "Đang theo dõi 148" shows, "Theo dõi dẫn đầu" is not pressed, and 148 is still followed 30 s later

  Scenario: Back to the leader
    Given runner 148 followed
    When the host presses "Theo dõi dẫn đầu"
    Then the button is pressed and the camera follows whoever is first
    And when the lead changes, the crown moves in the same frame and the camera pans to the new leader

  Scenario: Followed runner's finish
    Given runner 148 followed
    When 148 crosses the finish as the 37th runner at 52.40 s
    Then "Về đích thứ 37 · 52,40 giây" shows beside the follow status within 100 ms and stays until Verification
    And given time runs out before 148 crosses, "Chưa về đích" shows, or the picked wording if 148 fills a place by random pick
```

**Task 7.b: Full measurement and viewer test.** With all five settings drawn, re-run the Task 7.a measurement (NFR-40, NFR-42, NFR-45, NFR-46) and NFR-47's 100-seed suite. Run the whole viewer test:

1. Each of 5 viewers finds a runner through search.
2. During a 60 s race, each viewer points to that runner within 3 s of an overtake involving it. An overtake is a change in the followed runner's rank while another drawn figure is within one figure width.
3. With the bar covered, each viewer says "halfway" within 3 s of the camera passing 50%.

Pass is at least 4 of 5 on each part (NFR-48). NFR-41 stays NOT PROVEN unless a phone is named.

## 5. Assumptions

| ID | Assumption | Source | Status |
|---|---|---|---|
| A-330 | CodeGraph unavailable: the as-is was read with grep and by reading the WI-20261210-01 worktree files | ba-discovery tool fallback | adopted |
| A-331 | Baseline is the worktree at `5d104fc` plus its uncommitted fix-round edits. The parts marked "moving" in §2 may change before merge | baseline.md | adopted |
| A-332 | Setting labels other than "Quảng trường làng", and all English labels, are the BA's translations of the proposal's setting names | proposal §1 | proposed |
| A-333 | Blend of 4% of track: at the minimum span of 3.5% to 5% one blend fills about one screen, so the change is gradual for runners near a boundary | `camera.ts` `MIN_SPAN`, `MIN_SPAN_FINAL` | proposed |
| A-334 | "Course position of the camera's subject" is the eased `view.center`, so the scenery moves with the pan and holds when the camera holds at the line (row 39) | `camera.ts`; proposal §1 | proposed |
| A-335 | Fence posts move at track speed (parallax 1.0) per the proposal; distant hills keep 0.15 and the mid layer 0.3 | proposal §1; `scenery.ts` | proposed |
| A-336 | Ambient effects trigger by a hash of world position, so each shows once per pass even at the 30 s preset. Wall time sets only the animation phase | `ditherSpecks`; R-003 spirit | proposed |
| A-337 | Confetti shows only at the finish arch, which is on screen because the camera holds the line at 40% (row 39) | row 39 | proposed |
| A-338 | The runner number is lane + 1, the line of the names list, shown without padding. The product generates no names; "Người chạy 001" exists only in the harness and e2e helpers | `game.ts:253`; `harness.ts:92` | proposed (Q-44) |
| A-339 | A number query must be the whole query (digits, or the "Người chạy"/"Runner" pattern). Number matches are listed before name matches | standard practice | proposed |
| A-340 | The find list may show rank. This amends A-187 and RV-UX-SA-01 for the find list only; tags still carry no rank | brief "with sprite and rank" | proposed |
| A-341 | The header location label is not a live region: five changes per race need no announcement, and the lead-change live region stays the only race announcement | FR-61 | proposed |
| A-342 | The leader label is always above the bar and the followed label always below, which meets "opposite sides when they coincide" without a proximity rule | proposal §2 | proposed |
| A-343 | The viewer test uses 5 people Virgo picks, on the reference Mac at 1920x1080 or a projector, moderated by Virgo or the QA lane | proposal build order step 3 | proposed |
| A-344 | NFR-01's 55 and 45 fps are already met at the 120 Hz display cap, so a 90% regression bound against the Task 6.a numbers is what detects a scenery cost | Task 6.a report | proposed |
| A-345 | No NG or RK block was reserved. This delta uses NG-20 to NG-29 and RK-25 to RK-29, above main's highest (NG-15, RK-20) | baseline.md id table | adopted |
| A-346 | Texture headroom is about 9.6 MB (64 − 54.4 MB), so the image route gets 6 MB with 2 MB spare; NFR-22's 16 MB is superseded for this item | Task 6.a report; R-011 | proposed |
| A-347 | The location label shows from the start line ("Quảng trường làng") to Finishing, and not on Verification, the Podium or Results | proposal §3 | proposed |
| A-348 | The followed runner's "finishing order" k is the crossing order among all N; official places stay 1 to P (FR-68) | FR-68; BR-10 | proposed |
| A-349 | The scenery is code-drawn into the one canvas, as built (0 texture, no image under `public/`), unless Q-42 chooses images | AC-FE-13 b; C-02; WI-04 code-drawn sets | proposed |

## 6. Open questions for Virgo

None of these stops P2. Each has a recommended answer.

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-40 | Build order with WI-20261204-05. Both are trunk work in the same files (`overlay.ts`, `arena.css`, `screens/arena.ts`), and WI-05 lays out the header, footer and search for phones. Which goes first? | **WI-05 first, then this item.** WI-05 is accepted with its design done, and its amendment for the collapsed standings and the find panel is small. Its phone containers (56 px band, landscape top bar) are where this item's label, landmarks and markers must fit. Going first, this item would force a redo of WI-05's accepted design. Task 7.a's scenery touches `scenery.ts` only, so it can run while WI-05 builds | Brief sequencing | Virgo | open |
| Q-41 | On WI-05's phone and tablet classes, what do the header label, footer landmarks, bar markers and search do? | **Tablet in both orientations: as desktop.** **Phone landscape:** the bar lives in the top bar at 109 to 131 px wide, so the bridge and flag become 8 px marks with no text, and labels become symbol plus number only. **Phone portrait:** the location label is a chip at the top left of the race area at ≥ 12 px; the progress strip gets the bridge, flag and symbol-plus-number labels. Search works the same inside WI-05's find bar (A-271), with 44 px rows. The WI-05 design step confirms all of it | WI-05 design amendment | Virgo | open |
| Q-42 | Scenery art route: code-drawn like WI-04's 195 sets and the built scenery, or images from agent-sprite-forge (allowed inside a Brief)? | **Code-drawn.** It adds 0 bytes and 0 texture against a measured 54.4 of 64 MB and needs no R-013 contact sheet. AC-FE-13 b's "no image under `public/`" guard stays true. Use sprite-forge only if Task 7.a shows the code-drawn look falls short, then within NFR-42's 1 MB and 6 MB. Never the publisher's card art | NFR-42 route | Virgo | open |
| Q-43 | The "Người chạy N" pattern in English? | **"Runner N".** Both patterns are accepted in both languages, so a Vietnamese host on the English UI can still type "Người chạy 148" | FR-105 strings | Virgo | open |
| Q-44 | Runner number: is lane + 1 (the line in the names list) the number, and where do spectators learn theirs? | **Yes, lane + 1.** Show it only in find results, the leader and followed tags, the bar labels and "Đang theo dõi N". Do not add it to the Reveal or the start line in this item; spectators find themselves by name, and the result shows their number | FR-104 | Virgo | open |
| Q-45 | A found runner stays followed until the host changes it. This replaces the accepted 3 s find hold (FR-26, FR-27, A-32, A-67), and keeps that runner drawn at 1.0x (row 33) for longer, which changes Task 6.a's overlap figures. Accept? | **Yes.** "Continuous following" and "Đang theo dõi 148" assume it. NFR-45 and NFR-46 re-measure the overlap, and "Theo dõi dẫn đầu" is the way back | restates FR-26, FR-27 | Virgo | open |
| Q-46 | The followed runner's crossing time "as soon as they cross" is not in the snapshot during RACING (`rankings` comes only at FINISHED). Add a read-only per-runner crossing time to the snapshot (an engine change through `index.ts`, no new randomness or time), or approximate it from the frame in the arena? | **Add it to the snapshot.** The engine already computes `crossedAt` per lane. Exposing it read-only gives the same time the results show, without a second clock. It is an engine-boundary change, so the strategist records it in an ADR. The arena approximation can disagree with Final results by a step | FR-110; engine boundary | Virgo | open |

## 7. Risks

| ID | Risk | Mitigation |
|---|---|---|
| RK-25 | The fix round reworks the markers, footer and camera easing this item builds on (§2 "moving"); the Brief could target code that no longer exists | Re-base the Solution Brief on the merged WI-20261210-01; record row 41 and the fix-round outcomes in `handoff.md` first |
| RK-26 | Five settings plus ambient effects cost frame time, invisible under the 120 Hz cap | NFR-40's regression bound; the Task 7.a gate before S1, S4 and S5; cut ambient detail first |
| RK-27 | A wider leader or followed tag (symbol plus number) pushes plain tags to the small size or hides them, lowering the visible tag count | FR-111 counts glyphs in the box; NFR-45 reports the visible tag mean against Task 6.a's |
| RK-28 | Busy scenery behind tags and markers lowers legibility | FR-93 keeps detail above the fence; NFR-44 contrast checks in all five settings |
| RK-29 | Same-file conflicts with WI-05 if both build at once | Q-40 sequencing |

## 8. Effect on other work

| Item | Change in version 7 |
|---|---|
| WI-20261210-01 | No change to its scope. The fix round should record row 41 (fixed rows, crossfade) in `handoff.md`, because NG-24 relies on it. This item re-bases on its merge |
| WI-20261204-05 | If Q-40 is answered as recommended, WI-05 builds first. Its design amendment (collapsed standings, find panel) should reserve room for Q-41's label, landmarks and markers. Its FR-80 "leader and followed always drawn" and FR-17 restated are unchanged |
| Version 5 FR-26, FR-27, A-32, A-67 | Restated (§3.2): a found runner is followed until the host changes it (Q-45) |
| Version 5 FR-25, FR-52, FR-62; AC-FE-10 e, AC-FE-12 a, AC-FE-13 a | The diamond becomes a crown; tags gain symbols and numbers; one scenery becomes five settings; the fence moves at parallax 1.0 |
| A-187, RV-UX-SA-01 | Amended for the find list only (A-340) |
| NFR-20, NFR-21, NFR-22 | Restated by NFR-45 and NFR-46; NFR-22's 16 MB is superseded by NFR-42 |
| Engine | None, unless Q-46 adds a read-only crossing time to the snapshot |
| Design (`design-spec.md` v3 and errata) | A design pass (ui-ux-designer-agent, P3) is needed for the five settings, the markers, the header label, the footer landmarks and the find rows |
| Delivery lanes | FE (and RV, QA); MO not applicable; DB and WF not applicable. BE not applicable unless Q-46 is answered as recommended, which makes it an engine change in the FE lane |

## 9. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-04 | viewer recognises how far the race has gone (proposal §1) | AG-13 | UC-03 | Race Spectacle | B | Epic-7 / 7.1, Task 7.a |
| G-04 | leader and followed runner unmistakable (proposal §2) | AG-06, AG-13 | UC-03, UC-06 | Race Spectacle | B | Epic-7 / 7.2 |
| G-04, G-08 | header location and footer landmarks (proposal §3) | AG-13 | UC-03 | Race Spectacle | B | Epic-7 / 7.3 |
| G-04 | find by number or name (proposal §4) | AG-06 | UC-06 | Race Spectacle | B | Epic-7 / 7.4 |
| G-02, G-04 | continuous following and the followed runner's finish (proposal §4) | AG-06, AG-13 | UC-03, UC-06 | Race Spectacle | B | Epic-7 / 7.5 |
| G-03 | scenery never changes the race | AG-03 | UC-03 | Race | B | Epic-7 / 7.1 |
| G-04 | measured end to end, viewer test | AG-13 | UC-03 | Race Spectacle | B | Epic-7 / Task 7.b |

| Proposal section | Requirements | Story |
|---|---|---|
| §1 Five places | FR-90 to FR-97, BR-15 to BR-17, BR-19, NFR-42, NFR-43, NFR-47 | 7.1, Task 7.a |
| §2 Leader and followed | FR-99 to FR-102, FR-111, NFR-44, NFR-45 | 7.2 |
| §3 Header and footer | FR-98, FR-103, FR-112, NFR-49 | 7.3 |
| §3 Race field, leaderboard, small screens | NG-21 to NG-27 | none |
| §4 Continuous following | FR-104 to FR-110, FR-26 and FR-27 restated, BR-18, NFR-46 | 7.4, 7.5 |
| §4 Reduced motion | FR-97 | 7.1 |
| Build order step 2, step 3 | NFR-40, NFR-41, NFR-48 | Task 7.a, Task 7.b |

## 10. Discovery items in this delta

A delta inherits every D-item of version 5 and the version 6 delta unchanged unless it is listed here as changed.

- D1: changed - a retroactive frame for this item (§1). G-04 gains "recognises the race's progress from the scenery" (NFR-48). Non-goals NG-20 to NG-29 (§3.4).
- D2: not applicable - no new stakeholder or actor; the host and spectators of version 5.
- D3: not applicable - no new elicitation; the sources are the proposal, Virgo's answers of 2026-12-11 and the WI-20261210-01 code.
- D4: not applicable - AG-06 (find one runner) and AG-13 (show the room a readable race) cover every goal.
- D5: changed - three terms: setting (one of the five places of §3.1, by course position), runner number (lane + 1, A-338) and course position of the camera's subject (`view.center`, A-334).
- D6: changed - section 3.
- D7: not applicable - Race Spectacle subdomain unchanged; scenery and markers sit in it.
- D8: not applicable - impact map unchanged; G-04 is the goal served.
- D9: not applicable - event timeline unchanged. FR-96 and FR-110 read the existing crossing and winner events.
- D10: not applicable - Option B stands; the only choice is the art route (Q-42).
- D11: not applicable - no new use case or actor; UC-03 and UC-06 gain behaviour.
- D12: changed - UC-06's spec: number queries (FR-105), match rows with rank (FR-106) and persistent following (FR-107). UC-03's spec: the location label and the followed runner's finish (FR-98, FR-110).
- D13: not applicable - context map unchanged, unless Q-46 adds a read-only snapshot field across the engine boundary (R-004 still holds).
- D14: not applicable - no core-context canvas change.
- D15: not applicable - no stored data. If Q-46 is answered yes, the snapshot gains a read-only `crossedAtMs` per runner during RACING, and no data is persisted.
- D16: not applicable - version 5 scores stand; Epic-7 is scored by the strategist with WI-05 for Q-40.
- D17: PO recommendation - build WI-20261211-01 after WI-20261210-01 merges and after WI-05 (Q-40). Draw the scenery in code (Q-42), gate on Task 7.a before drawing all five settings, and follow a found runner until the host changes it (Q-45).
- D18: backlog - Epic-7: Story 7.1 Journey scenery, Task 7.a First scenery pass gate, Story 7.2 Markers, Story 7.3 Location and landmarks, Story 7.4 Find by number or name, Story 7.5 Continuous following, Task 7.b Full measurement and viewer test.
- D19: changed - no new flow state or command. The follow mode becomes persistent, so the find cut's 3 s end leaves the arena's view logic (FR-107). The location label and confetti attach to the existing states.
- D20: not applicable - no decision table changes.
