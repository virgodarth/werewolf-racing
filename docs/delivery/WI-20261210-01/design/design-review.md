# Design review: MA SÓI RACE

2026-12-04 · independent review in critique and audit mode (ui-ux-designer-agent rubric, WCAG 2.2 AA checklist) · reviewer did not make this design

**Scope**: the design canvas source (`design-canvas/project/`, 8 boards: Main, LeadPack, PhotoFinish, Setup, Reveal, Winner, Characters, Char), `design-spec.md`, read against `discovery-package.md` version 2 (accepted), `handoff.md` (answers of 2026-12-04), `role-roster-195.json` and `reference/run-cycle-reference.png`. Markup was read and the reference sheet was inspected and measured; the boards were not rendered (see section 4).
**Job of the product**: a host turns up to 200 pasted names into a race on one shared screen in at most 4 actions, and every spectator can see their character and find their name until one winner is shown.

## 1. Verdict

**Rework before build.** The flow skeleton (Setup, Reveal, Arena, Winner) and the token set are usable, but the design predates requirements version 2 and the art reference. Its proposed arena contradicts five accepted requirements, its characters are a flat shared-body system that the user's reference replaces, and the four things version 2 added for the 195-role roster (faction colour, full role names, placeholder art with a badge, the unofficial credit) are absent from every board.

The three changes that matter most:

1. **Settle the arena against version 2.** Either Virgo accepts Tốp đầu and the package gets version 3 of FR-16, FR-17, FR-25, FR-26, FR-27 (and A-05, A-32), or the arena is redrawn as lanes. Tốp đầu is the only direction that can show the reference art legibly (sprites at 78 to 128 px), so it is the one to take forward, with a top-10 board.
2. **Replace the character system with the reference pipeline.** One distinct raster character per role, 8-frame run in fixed 128 px cells, faction-coloured placeholder runner and portrait for roles without art, and the "placeholder art" badge. Retire the Char SVG and the "one shared body" text in the spec.
3. **Make faction the organising element and add the version 2 obligations.** Four faction tokens with checked ink colours, faction shown by text and symbol as well as colour, the Reveal regrouped for 200 runners and 195 roles, role names in full on at most two lines, and the FR-38 credit on Setup.

Findings: 2 Critical, 8 High, 11 Medium, 5 Low.

## 2. Findings

Severity follows the rubric (user impact times frequency). In this review a Critical also blocks the build: a builder working from the canvas today would build something the accepted requirements reject.

### [CRITICAL] C1: The proposed Race Arena contradicts accepted requirements and the choice is still open

- **Where**: LeadPack board (Tốp đầu), marked "Build" on the canvas; design-spec.md "Chosen direction".
- **Rule**: FR-16, FR-17, FR-25, FR-26, FR-27, A-05, A-32 (version 2, accepted); heuristic 4 (consistency between spec and design).
- **Impact**: WI-20261204-02 (Epic-3) and Task 3.a cannot start: the requirements ask for virtualised 24 px lanes with sprite and name per visible lane, scroll-to-lane with a 3 s highlight and a Follow leader toggle; the board builds a camera on the lead pack, a caption rail and a dot strip. Version 2 was accepted after the design spec asked Virgo for the three deviations, and it did not adopt them, so the accepted baseline still says lanes. LeadPack also shows "Lead pack, 6 of 200" where FR-17 requires a live top-10 leaderboard.
- **Evidence**: LeadPack has no lanes (runners placed at free y 396 to 428 px on one road), the leaderboard list is the 6-runner `pack`, no Follow leader control (FR-27 is "the camera's default" per the spec), and "Cut to this runner" replaces scroll and highlight. design-log.md: "Chosen: pending Virgo".
- **Fix**: put the choice to Virgo as a requirements change, not a design note: version 3 rewrites FR-16 (each runner keeps a fixed depth slot, so "own lane" means draw order and y offset), FR-17 (clock, status, top-10, lead-pack sprites with names in the caption rail), FR-25 (course strip replaces scrolling lanes), FR-26 (search pins the runner on the strip and the camera cuts to them for 3 s), FR-27 (camera follows the leader by default; a "Follow leader" toggle stays so the host can return after a cut). Raise the LeadPack board to a top-10 board. If Virgo declines, redraw the arena as Số đeo and accept that the art is not legible there (see the arena table below).

### [CRITICAL] C2: The character system contradicts the user's art reference and the frame count

- **Where**: Characters board, Char component, design-spec.md "Runner characters" and "Sizes"; every board that imports Char.
- **Rule**: handoff.md answers of 2026-12-04 ("8 frames per role", reference sheet "supersedes the flat concept characters ... as the style target"); spec §14 via Story 4.2 (shared frame height); C-02.
- **Impact**: the asset manifest (WI-02, WI-03) and the art work item (WI-04) have no frame size, frame count, anchor or packing rule to build to. Building the Char SVG system would give the user the look he has replaced.
- **Evidence**: Char is one SVG body (viewBox 80x96) with 8 swappable headwear and chest items, 4 poses as single static frames. The reference is 1536x1024 px, 16 distinct characters (knight, wizard, werewolf, skeleton, demon, goblin, paladin, ranger, blood mage, vampire, angel, ice spirit, reaper, assassin, frost wraith and one more), on a 128 px row pitch, figures 90 to 105 px wide. It shows **7** frames per character, not the 8 Virgo stated. It is raster illustration, not grid pixel art: 320,017 distinct colours and only 0.1% of opaque pixels repeat their right neighbour. It has no shared body, which puts the parts-based default (A-54) in doubt, as handoff.md already notes.
- **Fix**: adopt the pipeline in section 3 (E-03 to E-08). Mark the Characters board and Char as superseded concept art. Ask Virgo one question: 8 frames as stated, or 7 as drawn.

### [HIGH] H1: The unofficial-roster credit is missing

- **Where**: Setup board (no credit anywhere); Winner shows "Sứ Giả, The Herald" with no credit.
- **Rule**: FR-38, C-03, Story 2.2 acceptance criterion 5.
- **Impact**: the only legal/positioning obligation in version 2 has no place in the layout; a builder will drop it or bolt it into a footer nobody reads.
- **Evidence**: Setup markup has header, form, preview and a "start position" note; no credit string.
- **Fix**: a persistent one-line credit under the names field or in the Setup header's right slot: "Vai trò: Ma Sói: The Grand Grimoire, bộ vai không chính thức lấy cảm hứng từ Ultimate Deluxe" (or the English equivalent, per the UI language decision, M3). At least 15 px, ink on white 15.27:1. Never the word "official" alone or "chính thức" without "không".

### [HIGH] H2: Placeholder runner, placeholder portrait and the "placeholder art" badge are not designed

- **Where**: Reveal, LeadPack, Winner; design-spec.md states "Reveal ... lacks the badge".
- **Rule**: FR-31, FR-36, FR-37, UC-02 extension 2a, Story 4.1 (no role-name badge).
- **Impact**: under Option B the MVP ships with every one of the 195 roles on placeholder art until Epic-4 batches land, so the placeholder is the character spectators will see first, at every size, and it is undrawn. The spec also still plans the badge for placeholder role labels, which Story 4.1 forbids (role names are real).
- **Evidence**: no placeholder state on any board; spec "MVP ships these looks under placeholder labels with the placeholder badge".
- **Fix**: E-06 and E-07. Draw: the placeholder runner at 96 px and 24 px on sky and road, the placeholder portrait at 100 px and 56 px for each of the 4 factions, the Winner with a placeholder, and the Reveal header with the badge ("Hình tạm" / "Placeholder art", text plus icon, not colour only).

### [HIGH] H3: Faction colour is absent; the design uses eight arbitrary cloak colours and the faction colours fail common pairs

- **Where**: Char (8 cloak colours), LeadPack course strip (7 random dot colours), PhotoFinish field (7 colours), Main lane figures; design-spec.md tokens.
- **Rule**: FR-31, FR-36 (faction colour), role-roster-source.txt §3 ("Faction: identifiable by color and symbol"); WCAG 2.2 SC 1.4.1, 1.4.3, 1.4.11.
- **Impact**: 195 roles cannot each get a memorable colour; the 4 factions can, and they are what the placeholder art is defined by. Without them the room loses the only visual grouping that survives at small sizes. The sample data also hides the spread: all eleven sample roles are N184 to N195, faction SPECIAL, which should all be one teal.
- **Evidence** (computed WCAG 2.x ratios):

| Pair | Ratio | Needed | Result |
|---|---|---|---|
| white on Village #D4AC67 | 2.12 | 4.5 text | fail |
| plate #241B5E on Village #D4AC67 | 7.10 | 4.5 | pass |
| white on Werewolf #A94A48 | 5.58 | 4.5 | pass |
| plate on Werewolf #A94A48 | 2.70 | 4.5 | fail |
| white on Independent #8062A8 | 4.96 | 4.5 | pass |
| white on Neutral #57969B | 3.36 | 4.5 | fail |
| plate on Neutral #57969B | 4.48 | 4.5 | fail by 0.02 |
| ink #2A2233 on Neutral #57969B | 4.54 | 4.5 | pass, no margin |
| black on Neutral #57969B | 6.24 | 4.5 | pass |
| Village fill on sky #FFD9B0 | 1.60 | 3 non-text | fail |
| Neutral fill on sky #FFD9B0 | 2.53 | 3 | fail |
| any faction fill on road #C98B5A | 1.17 to 1.95 | 3 | fail |
| Werewolf dot on plate #241B5E | 2.70 | 3 | fail |
| Independent dot on plate | 3.04 | 3 | pass, no margin |

- **Fix**: E-04. Four faction tokens with a fixed ink each (Village and Neutral take dark ink #1A1A1A or plate where the table passes, Werewolf and Independent take white). Placeholder runners carry a 2 px plate outline (plate on sky 11.34:1) so the fill colour never has to carry the contrast. Faction appears as text and a symbol beside colour on Reveal and Winner. Course-strip dots: faction colour with a 1 px white ring on plate, or neutral white dots and faction only on the found pin.

### [HIGH] H4: Reveal does not scale to 200 runners or to a 195-role deal

- **Where**: Reveal board.
- **Rule**: FR-12, FR-35, FR-37, NFR-07 (≤ 10 s of screen waiting), BR-05, Story 1.1, Story 2.2; heuristic 1 (visibility).
- **Impact**: the room's moment of "who am I?" works for 12 people. At 200 the 4-column grid of 152 px cards shows 12 cards and needs 50 rows; nobody on a shared screen can find a name in it within the 10 s budget, and the host has no tool to help.
- **Evidence**: grid `repeat(4, ...)`, card height 152 px, `hint-placeholder-count="12"`. The header claims "12 runners, 8 roles. The deck was reshuffled once." and the sample deals duplicates (Người Giữ Lời Thề, Đứa Con Mặt Trăng, Kẻ Đánh Cược, Sứ Giả twice each). With 195 roles a deck reshuffles only above 195 runners and at most 5 roles repeat (Story 1.1), so the copy and sample are false for every race of 195 or fewer.
- **Fix**: E-09. Three densities by count (≤ 12 large cards, 13 to 60 medium, 61 to 200 dense), dense grid grouped into four faction bands with counts, sorted by name inside each band, plus a "Find a name" field that scrolls and highlights as in the arena. Header copy from real data ("200 runners, 195 roles, 5 roles dealt twice"), shown only when a reshuffle happened.

### [HIGH] H5: Long role and participant names are truncated, overflow or break the layout

- **Where**: LeadPack caption rail and leaderboard, Main lane bibs, PhotoFinish rows, Setup preview chips, Winner h1.
- **Rule**: FR-35 (role name in full, at most 2 lines, never truncated), FR-06 (participant names up to 40 characters), A-53; SC 1.4.10 (reflow) on the content side.
- **Impact**: the longest role, "Người Tạo Bằng Chứng Ngoại Phạm" (V060, 31 characters), and any 30 to 40 character participant name lose their end on the screens where spectators look for themselves. 10 roles in the roster are over 20 characters; the median is 13.
- **Evidence**: caption rail columns are about 197 px; after the 38 px rank chip and 20 px padding about 139 px remain. At 12 px Be Vietnam Pro (estimate about 6.6 px per character) that is about 21 characters before `text-overflow: ellipsis`, so V060 is cut. Caption names at 24 px Barlow Condensed (estimate about 10 px per character) cut at about 13 characters. The LeadPack leaderboard name has `white-space: nowrap` with no overflow rule inside a 250 px panel, so a long name spills out of the panel. Main bibs and PhotoFinish role cells are `nowrap`. The Winner h1 is 136 px at line-height 0.95: a 40-character name (estimate 2,280 px wide) wraps to 4 lines and pushes the Race again button out of the 720 px board.
- **Fix**: E-10. Role names: 2-line clamp with no ellipsis, sized so V060 fits in 2 lines at each place it appears (measure with the real font; reserve at least about 160 px of text width at 14 px). Participant names: allow 2 lines in caption plates and cards; in single-line lists (leaderboard, final order) shrink-to-fit down to a floor (16 px at 1280, NFR-10's 12 px at 1080) before an ellipsis, and show the full name in the find result. Winner h1: fit-text between 64 and 136 px, at most 2 lines. Put V060 and a 40-character name in the sample data of every board.

### [HIGH] H6: Fullscreen and mute are missing from most screens

- **Where**: Setup, Reveal, Winner (neither control); LeadPack, Main, PhotoFinish (mute only).
- **Rule**: FR-28 ("a fullscreen toggle and a mute toggle on every screen"), UC-07; SC 4.1.2 for the toggle state.
- **Impact**: the host projects the game; without fullscreen on Setup he starts every event in a browser frame, and he cannot silence a fanfare on Winner.
- **Evidence**: grep of all boards: no fullscreen control; mute button only on the three arena boards, with a static `aria-label="Mute sound"` and no pressed state.
- **Fix**: E-11. One fixed control pair in the same corner on every screen (SC 3.2.3 consistent navigation), `<button aria-pressed>` with a stable label ("Sound", "Fullscreen"), 44 px targets.

### [HIGH] H7: Setup has no invalid states, though invalid input is the common path

- **Where**: Setup board.
- **Rule**: FR-02, FR-04 to FR-07, FR-09, INV-1 of Epic-2, Story 2.1; SC 3.3.1, 3.3.3, 4.1.3; heuristic 9.
- **Impact**: pasted lists of 200 names routinely contain duplicates, blanks and stray long lines. The board shows only the valid case: no disabled "Deal the roles", no per-line marks, no "201 / 200", no clock range message, no registry error. A builder will invent all of it.
- **Evidence**: one textarea with static helper text; the count "12 of 200" is a plain span, not a live region; the button has no disabled state.
- **Fix**: E-12. A textarea cannot mark individual lines, so add a line-numbered issue list under it ("Dòng 14 và 87 trùng tên: An", "Dòng 31 dài 46 ký tự, tối đa 40"), each item focuses its line. Disabled button keeps contrast and gets a reason line beside it. Count in a polite live region. Registry error as a blocking panel naming the faulty ids (FR-09).

### [HIGH] H8: Find a name has no outcome states

- **Where**: LeadPack course strip, Main aside, PhotoFinish field.
- **Rule**: FR-26, A-32, UC-06; SC 4.1.3; heuristics 1 and 9.
- **Impact**: "where am I?" is the spectator's main question during a 200-runner race; the host has no feedback when the name is misspelt, matches several runners ("Linh" in a 200-name list) or is accented differently ("Thu Ha" against "Thu Hà").
- **Evidence**: every board shows only the found case with a prefilled value. Main's copy tells the host to "Scroll to her lane", the opposite of FR-26's automatic scroll.
- **Fix**: E-13. Diacritic-insensitive matching (NFC plus case fold, as FR-05 already does), a suggestion list for several matches, a "Không tìm thấy 'Thu Ha'" state, a polite live region with the result, Enter to cut, Escape to clear, and the 3 s highlight drawn.

### [MEDIUM] M1: Clock semantics are mixed and the size targets are not specified at the target resolution

- **Where**: LeadPack, Main, PhotoFinish clock; Winner "First over the line at 00:47 of 01:00"; Winner final order times.
- **Rule**: FR-17 (clock remaining), NFR-09 (clock digits ≥ 48 px tall at 1920x1080), NFR-10; heuristic 4.
- **Impact**: the arena shows time remaining ("00:42 of 01:00") while the Winner shows elapsed time in the same format, so "00:47 of 01:00" reads as 47 s left. Size targets are stated at 1920x1080 but the boards are 1280x720 with no scaling rule: 64 px Barlow Condensed digits are roughly 45 px tall (cap height estimate 0.7 em), under 48 px if a builder lays out at 1920 CSS px without scaling.
- **Fix**: E-14. Label the arena clock "Còn lại 00:42" and the winner time "về đích sau 47,2 giây". State one rule: the stage is authored at 1280x720 and scaled by width (factor 1.5 at 1920), or give every size at 1920. Specify the clock by digit height, not font size.

### [MEDIUM] M2: Actions are links and toggles have no state

- **Where**: Reveal "Start the race" and "Back to setup", Winner "Race again" and "New race" (all `<a href>`); Main "Follow leader" (no `aria-pressed`); all mute buttons.
- **Rule**: SC 4.1.2, 2.1.1 (Space does not activate a link); heuristic 1.
- **Impact**: links are fine in a prototype, but the spec does not say these are buttons, and a build copying the markup gets state changes announced as navigation and not triggered by Space.
- **Fix**: spec them as `<button>`; toggles as `<button aria-pressed>`; one primary action per screen gets initial focus on screen entry so the host can press Enter.

### [MEDIUM] M3: Page language and UI language are undecided

- **Where**: all boards are `lang="en"`, English UI copy, Vietnamese names and role names.
- **Rule**: SC 3.1.1, 3.1.2; role-roster-source.txt asks for "bilingual Vietnamese-English" for the card game. The package does not state the app's UI language.
- **Impact**: screen readers read Vietnamese role names with English phonetics; the copy may need to be rewritten in Vietnamese late, changing line lengths on every board.
- **Fix**: ask Virgo the UI language. Until then, mark role names and Vietnamese copy `lang="vi"`, and test the layouts with Vietnamese copy, which runs longer than the English.

### [MEDIUM] M4: No reduced-motion or flash rules

- **Where**: LeadPack camera pan and background scroll, run cycle, 3-2-1 countdown, Winner confetti and victory jump, PhotoFinish "develops" effect.
- **Rule**: SC 2.3.1 (three flashes), 2.2.2 (the race itself is essential and exempt, the decoration is not), WCAG 2.2 technique C39 (`prefers-reduced-motion`).
- **Impact**: a constantly panning camera on a large projected screen is the strongest vestibular trigger in the product; the spec only notes confetti and stride.
- **Fix**: E-15. Under reduced motion: camera cuts instead of pans, background static, runners slide on the strip and the pack holds frame 0, confetti static, countdown as numbers without zoom, no white flash on the finish photo. Any flash at most once.

### [MEDIUM] M5: Winner lacks the timeout-pick variant and a usable 200-row final order

- **Where**: Winner board.
- **Rule**: FR-19, FR-22 ("how the winner was decided"), A-14 (picked winner first and marked); heuristic 1.
- **Impact**: a timeout pick is the moment spectators are most likely to suspect unfairness; it has no design. The final order "scrolls when there are more", but spectators cannot scroll a shared screen.
- **Evidence**: one finish variant; final order hint count 12; Winner shows "Sứ Giả, The Herald" (English added) where FR-22 asks for the Vietnamese name and no other board shows English.
- **Fix**: draw the timeout variant ("Hết giờ. Chọn ngẫu nhiên 1 trong 200 người chạy." with the picked marker in the final order). Final order: top 10 always visible plus the find field; full order as a host-scrollable list. Decide on bilingual role names once (M3) and apply everywhere.

### [MEDIUM] M6: Main (Số đeo) fails two contrast pairs that matter only if it is chosen

- **Where**: Main aside input focus ring; Main track.
- **Rule**: SC 2.4.7, 1.4.11.
- **Evidence**: focus ring #FFD23F on aside #FFFDF5 = 1.42:1. The reference sprites are dark: median relative luminance of opaque pixels per row 0.018 to 0.06 (one row 0.31); the track #2B303B has luminance about 0.028, so most sprites sit near 1.1:1 on it.
- **Fix**: if Main is kept, focus ring plate on light surfaces, and a lighter track (or a light rim light on sprites).

### [MEDIUM] M7: Button wording deviates from the package and is inconsistent within the design

- **Where**: Setup "Deal the roles", Reveal "Start the race" and "Back to setup", Winner "Race again" and "New race".
- **Rule**: FR-13, FR-23, FR-24 (Start Race, Restart Race, New Race); heuristic 4.
- **Impact**: the design's wording is clearer than two "Start" buttons in a row, but it is not accepted, so test cases written from the package (qa-manual-agent) will not match the UI. "Back to setup" on Reveal and "New race" on Winner are the same FR-24 action under two names.
- **Fix**: one wording table accepted with C1's version 3: Setup "Chia vai" (Deal the roles), Reveal "Bắt đầu đua" (Start race), Winner "Đua lại" (Race again) and "Cuộc đua mới" (New race), and use "New race" on Reveal too.

```mermaid
flowchart LR
  S["Setup<br/>primary: Deal the roles"] --> R["Reveal (READY)<br/>primary: Start race<br/>secondary: New race"]
  R --> C["Start countdown 3-2-1"] --> A["Arena (RACING)<br/>no exit control"]
  A --> W["Winner<br/>primary: Race again<br/>secondary: New race"]
  W -- "Race again (same runners, new seed)" --> R
  W -- "New race (names kept)" --> S
  R -- "New race (names kept)" --> S
```

### [MEDIUM] M8: The course strip does not hold 200 runners as drawn

- **Where**: LeadPack course strip.
- **Rule**: FR-25 intent (every runner findable), heuristic 1; SC 1.4.11.
- **Impact**: 200 dots of 8 px need 1,600 px laid end to end; the strip is about 1,232 px wide with a 26 px jitter band, so a bunched field becomes one smear. Colours are random, so they mean nothing; the "Camera" label and the found pin label can collide.
- **Fix**: a density strip (bar height or a heat band per 1% of distance) with dots only for the top 10 and the found runner; the camera bracket labelled at a fixed position; pin label with collision rules (flip side near the ends).

### [MEDIUM] M9: Lead pack framing and overlap rules are undefined

- **Where**: LeadPack main stage.
- **Rule**: FR-16 (each runner in its own lane), A-15 (sprites never overlap lanes).
- **Impact**: the board spaces six runners 130 to 160 px apart; in a real race the pack bunches and sprites of 78 to 112 px will overlap, and the camera has no rule for which runners it frames when the top 6 spread over a third of the course.
- **Fix**: give each runner a depth slot from its start position (y offset and draw order), a camera rule (frame the leader plus everyone within N metres, zoom limits 0.6 to 1.0 of native art size), and the rank chip only on the sprite nearest the camera bracket when chips would overlap.

### [MEDIUM] M10: Loading and shuffling states are planned in text and not drawn

- **Where**: Reveal (face-down cards, atlas progress), arena start countdown.
- **Rule**: FR-08, FR-13, NFR-07, NFR-11; heuristic 1.
- **Impact**: with 195 distinct characters the art download becomes the largest wait in the product (estimate in E-08); the face-down state is when the host most needs to know if he can press Start.
- **Fix**: draw face-down cards with a progress line ("Đang tải nhân vật 112/195"), and let Start race wait on the run art only for roles in the first camera frame, not all 195.

### [MEDIUM] M11: Vietnamese stacked diacritics at tight line-heights are unverified

- **Where**: Winner h1 (Barlow Condensed 800, 136 px, line-height 0.95), caption plates (line-height 1.15), Reveal names (line-height 1.05).
- **Rule**: skill operating rule 8 (Vietnamese gate); design-spec.md says the check could not load web fonts.
- **Impact**: two-line names (H5 makes them common) put stacked marks such as Ộ, Ữ, Ẫ into the line above at line-height under 1.1.
- **Fix**: render "NGUYỄN ĐỨC LỘC / TRƯƠNG THỊ HỒNG NHUNG" and V060 at the real sizes; raise line-height to at least 1.1 for any text that may wrap.

### [LOW] L1: Focus token drift

- **Where**: Winner and Reveal style `#C8401C` focus on every element; on the Winner plate that is 3.02:1, where the spec's token says #FFD23F on plate (10.44:1).
- **Rule**: SC 2.4.7, 1.4.11; token discipline.
- **Fix**: use `color.focus` per surface as the spec defines.

### [LOW] L2: Yellow focus ring on the yellow "Cut to this runner" button

- **Where**: LeadPack.
- **Rule**: SC 2.4.7 passes (ring on plate 10.44:1), but the ring reads as a thicker button rather than focus.
- **Fix**: plate inner ring plus yellow outer ring on filled yellow buttons.

### [LOW] L3: Size statements disagree

- **Where**: Characters board "lead pack at 72 to 104 px, reveal grid at 56 px"; design-spec.md "lead pack 78 to 112 px, reveal grid 100 px (56 px dense)"; LeadPack markup 78 to 112.
- **Fix**: one size table in the spec, re-based on the 128 px art cell (E-03).

### [LOW] L4: Decorative borders carry no contrast and are fine, but the preview chip number is the only start-position cue

- **Where**: Setup preview chips (border #E9B98A on sky 1.34:1; white chip on sky about 1.3:1).
- **Rule**: SC 1.4.11 does not apply to non-interactive decoration; noted so nobody "fixes" it into an interactive look.
- **Fix**: none needed unless the chips become interactive.

### [LOW] L5: Sample data teaches the wrong roster

- **Where**: every board's sample: only N184 to N195 (all SPECIAL), no V-, W- or I- roles, all names 7 to 11 characters.
- **Rule**: heuristic 2 (match the real world); direction fidelity.
- **Fix**: sample a seeded deal from `role-roster-195.json` across factions, including V060 and a 40-character participant name.

### The three arena directions against 200 runners and the reference art

| Direction | Runners on screen at once | Character size during the race | Reference art legible? | Fit with version 2 |
|---|---|---|---|---|
| Số đeo (Main) | 24 lanes at 1280x720 (580 px / 24 px), about 37 at 1080p; the rest scroll | 48 px lanes in the sample; 24 px lanes at 200 (FR-25), so a sprite of about 22 px | No at 24 px: a 128 px painterly sprite scaled to about 1/5 keeps only a dark blob, and dark sprites sit near 1.1:1 on the dark track. Yes only under about 12 runners (48 px lanes is still a 0.4x scale, borderline) | Closest: lanes, scroll, follow leader. The bib (19 px name plus 12 px role) does not fit a 24 px lane; NFR-10 leaves room for the 12 px name only |
| Tốp đầu (LeadPack) | About 6 to 10 as characters, all 200 on the strip | 78 to 112 px, 0.6x to 0.9x of a 128 px cell | Yes. The only direction that shows the art at near-native size | Contradicts FR-16, FR-17, FR-25 to FR-27 (C1) |
| Ảnh về đích (PhotoFinish) | All 200 as 14x5 px dashes | none during the race; characters only in the finish photo and on Winner | No during the race | Contradicts FR-17 (no sprites), FR-25 (no scroll); the finish photo is a good Winner idea |

Recommendation: Tốp đầu for the arena, at 1.0x native (128 px) for the leader and no smaller than 0.6x (about 77 px) for anyone with a caption; keep the finish photo idea from Ảnh về đích as the Winner's "how it was decided" panel for close finishes.

## 3. Enhancement list

Ordered by dependency. must = blocks build, should = do before WI-03 ships, could = when there is room.

| # | Tag | Change | Closes |
|---|---|---|---|
| E-01 | must | Put the arena choice and its requirement rewrites (FR-16, FR-17, FR-25 to FR-27, A-05, A-32) and the wording table (M7) to Virgo as package version 3; nothing in WI-02 starts before his yes | C1, M7 |
| E-02 | must | Redraw LeadPack with a top-10 leaderboard, a "Follow leader" toggle and the depth-slot and camera rules | C1, M9 |
| E-03 | must | Fix the art cell: 128x128 px per frame, figure up to about 112 px tall, feet on a baseline at y = 120, anchor bottom-centre, facing right (towards the finish). Treat the art as raster (linear filtering, mipmaps), since the reference is not grid pixel art; display between 0.6x and 1.0x, never as a lane sprite under about 48 px | C2 |
| E-04 | must | Add four faction tokens (Village #D4AC67, Werewolf #A94A48, Independent #8062A8, Neutral #57969B) with fixed inks: dark #1A1A1A on Village and Neutral, white on Werewolf and Independent; a faction symbol and name beside every faction colour; retire the 8 cloak colours | H3 |
| E-05 | must | Frames: run 8 per role (as Virgo stated; confirm against the 7 drawn). Portrait for Reveal is a static frame (run frame 0 or a supplied card), so Reveal needs no idle animation. Victory 6 frames, loaded only for the winner. Idle and defeat animations are spec §14 items that no screen in the design needs; ask Virgo to drop them, which cuts 195 x 2 animations | C2 |
| E-06 | must | Role without art: one shared generic runner, 8 run frames drawn once in greyscale with a 2 px dark outline, tinted with the faction colour at runtime; portrait is the faction fill with the role name in the faction ink (2 lines, FR-35) and the faction symbol | H2, H3 |
| E-07 | must | "Placeholder art" badge on Reveal when any dealt role uses E-06: text plus icon, in the Reveal header, not a colour-only marker; no badge on role names | H2 |
| E-08 | must | Packing and loading: one strip per role, 8 frames x 128 px = 1024x128 px, lossless WebP with PNG fallback, listed in the asset manifest by role id (FR-30, FR-32). For the arena build faction-grouped atlas pages at a 96 px tier (2048x2048 holds 21 x 21 = 441 frames = 55 roles; 4 pages hold all 195). A 200-runner race deals all 195 roles, so all pages can be needed: about 64 MB of GPU memory uncompressed at 4 pages (estimate), which Task 3.a must measure on the reference phone (NFR-02). Fetch pages behind Setup (NFR-11), clean alpha at export (the reference has stray alpha 1 to 3 on about a quarter of its pixels and body pixels at alpha 249 to 252) and re-slice to fixed cells (reference frames are 90 to 105 px wide at irregular spacing, some touching) | C2, M10 |
| E-09 | must | Reveal for 200: three densities, dense grid in four faction bands with counts, sorted by name, find field, honest reshuffle line | H4 |
| E-10 | must | Name rules: role names 2-line clamp, no ellipsis, at least about 160 px text width at 14 px; participant names 2 lines in plates and cards, shrink-to-fit floor in lists; Winner fit-text 64 to 136 px; V060 and a 40-character name in all sample data | H5, L5 |
| E-11 | must | Fullscreen and sound toggles, same corner, every screen, `aria-pressed` | H6 |
| E-12 | must | Setup invalid states: issue list with line numbers, disabled button with reason, live count, registry error panel; the FR-38 credit line | H1, H7 |
| E-13 | should | Find a name: diacritic-insensitive match, several-matches list, not-found state, live region, 3 s highlight, Enter and Escape | H8 |
| E-14 | should | Clock: "time left" on the arena, elapsed "after 47.2 s" on Winner; one scaling rule from 1280 to 1920; clock specified by digit height | M1 |
| E-15 | should | Reduced-motion spec for camera, stride, confetti, countdown and photo effect; no flash more than once | M4 |
| E-16 | should | Winner timeout variant and top-10 plus find on the final order | M5 |
| E-17 | should | Actions as buttons, initial focus on each screen's primary action, focus tokens per surface | M2, L1, L2 |
| E-18 | should | Decide UI language with Virgo; `lang="vi"` on Vietnamese text; rerun layouts with Vietnamese copy | M3 |
| E-19 | should | Course strip as a density band with dots for top 10 and the found runner | M8 |
| E-20 | should | Draw face-down Reveal with art progress; Start waits only on the first camera frame's art | M10 |
| E-21 | should | Vietnamese gate at real sizes, line-height at least 1.1 on wrapping text | M11 |
| E-22 | could | Compressed GPU textures (KTX2/Basis) for the atlas pages if E-08's measured memory is too high on the phone; verify Phaser support in the version chosen (Q-04) before relying on it | E-08 risk |
| E-23 | could | Finish-photo panel from Ảnh về đích on Winner for close finishes | M5 |
| E-24 | could | 360 px layout for the phone (NFR-02): caption rail collapses to the top 3, strip stays | NFR-02 |

Two facts the pipeline depends on that only Virgo can give: whether the 16 reference characters may be used as assets or are style only (C-02 requires original art; handoff.md lists this as open), and 8 frames versus the 7 drawn.

## 4. What this review could not check

- The boards were not rendered. `support.js`, which the boards load, is not in `design-canvas/project/`, and no canvas viewer was run, so layout, overlaps, text wrapping and font loading are inferred from markup. Text widths in H5 and M1 are estimates from average character widths, not measurements with Barlow Condensed or Be Vietnam Pro.
- Keyboard order, focus visibility and screen-reader output were not tested; findings come from the markup (element types, ARIA, focus styles).
- Contrast was computed for flat colour pairs. Sprite contrast uses the median luminance of the reference's opaque pixels, not a per-pixel check against each background.
- The GPU memory and download figures in E-08 are arithmetic estimates; actual sizes depend on compression and must come from Task 3.a and Task 4.a.
- The reference sheet's source and rights are unknown; nothing here assumes they may be shipped.
- 360 px and 1920x1080 layouts do not exist on the canvas, so reflow (SC 1.4.10) and the 1080p targets (NFR-09, NFR-10) could not be checked against drawn boards.
