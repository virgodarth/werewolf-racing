# Design spec: MA SÓI RACE

2026-12-04 · canvas: https://claude.ai/artifact/HqBhL914Ai1fhbAiu6un1u · status: direction proposed

**Asked of Virgo:** pick the arena direction, accept or reject the three deviations from the accepted package listed under Proposed direction, and say whether the eight named characters are the first role set.
**Judged by:** the package's targets. A host gets from paste to a running race in at most 4 actions and under 60 s (G-01, A-21). 200 runners hold a median of at least 55 fps and a 1% low of at least 45 fps on the reference desktop (NFR-01, A-22). Text contrast is at least 4.5:1 and clock digits at least 48 px (NFR-09, A-28). Runner names are at least 12 px (NFR-10, A-29).

## Design need

A host runs the game on one shared screen and spectators watch it without interacting (A-20). Each spectator wants to find their own name and see their character. The discovery package (accepted 2026-12-04) adds four screens that did not exist: Race Setup, Character Reveal, Race Arena and Winner Celebration, plus a set of runner characters. The spec asks for a bright cartoon fantasy look, game-show presentation, large type and high contrast.

Constraints carried in: up to 200 runners (FR-25, NFR-01), roles decide appearance only (BR-01), original character art only (C-02), WCAG 2.2 AA (NFR-09).

## Directions considered

Seven candidates were ranked and three were dealt (log: `docs/design/design-log.md`). All three are on the canvas as the same Race Arena screen.

| Direction | Idea | Signature | Weakest at |
|---|---|---|---|
| Số đeo (race day) | Lanes on a road, a gantry carrying the clock | The name is a race bib | 200 runners: lanes shrink to 24 px and scroll |
| Tốp đầu (broadcast) | Camera on the lead pack, caption rail | A course strip with all runners as dots | Runners at the back are a dot until they move up |
| Ảnh về đích (photo finish) | A flip scoreboard is the screen | The finish freezes into a finish-line photo | Characters are small during the race |

Số đeo is the direction closest to the package as written, since it keeps scrolling lanes.

## Chosen direction

Proposed: Tốp đầu, under assumption A-51. A-51 is new in this document: it assumes Virgo picks Tốp đầu, and his pick is pending. Reason for proposing it: it is the only one of the three that shows characters at 78 to 112 px and places every runner on screen at once, as a dot on the course strip. The other two stay on the canvas untouched.

Tốp đầu deviates from the accepted package in three ways. Each needs Virgo's yes, and a yes means a new version of the affected requirements:

1. **Arena shape.** The package requires a scrolling lane view with lanes of at least 24 px, each visible lane showing sprite and name (FR-16, FR-17, FR-25, A-05). Tốp đầu replaces it with a camera on the lead pack, a caption rail and a course strip. The 200-runner test (Task 3.a) can still overturn either shape (RC-2).
2. **Find a name.** The package scrolls to the runner and highlights the lane for 3 s (FR-26, A-32). Tốp đầu pins the name on the course strip and offers "Cut to this runner". Follow leader (FR-27) is the camera's default and has no button.
3. **Button wording.** The spec puts a "Start Race" button on Setup and names the winner actions Restart Race and New Race. This design labels Setup's button "Deal the roles", Reveal's "Start the race" and the restart "Race again", because two start buttons in a row would mislead the host.

Decisions inside it:

- Captions sit in a fixed rail under the pack, in rank order, so name plates never cover a runner or each other. Each runner carries only a rank chip. Caption names are 24 px and role names 12 px (NFR-10 asks for at least 12 px).
- The course strip is always visible. A found name gets a pin on the strip and a "Cut to this runner" action.


## Screens and states

| Screen | Primary action | Drawn | States still to draw |
|---|---|---|---|
| 1 Race Setup | Deal the roles | Filled, valid | Empty, blank lines skipped (FR-04), duplicate name error, name over 40 characters (FR-06), over 200 names, clock out of range, invalid role registry (FR-09) |
| 2 Character Reveal | Start the race | 12 runners | Shuffling, more than 12 runners (scrolling grid), 200 runners, the placeholder-roles badge (Story 2.2), a New race control (FR-24). The drawn board has "Back to setup" and lacks the badge |
| 3 Race Arena | none during the race | Mid-race with a found name | Start countdown 3-2-1, name not found, timeout pick, 360 px width |
| 4 Winner Celebration | Race again | Finish win | Timeout pick ("Picked at random when the clock ran out"), 200-row final order |

Loading: Setup is usable at once and the sprite atlas loads behind it, so NFR-11 (setup interactive within 5 s) does not wait on art. If the atlas is not ready when the host deals, Reveal shows face-down cards with a progress line. Reveal also shows face-down cards while roles shuffle. Neither is drawn yet.

Runner characters: eight original concept characters, one per slot of the MVP's placeholder registry (P01 to P08, A-02). On the canvas they carry names from Virgo's role file fragment (Sứ Giả, Kẻ Lữ Hành, Đứa Con Mặt Trăng, Người Phân Xử, Kẻ Bắt Chước, Người Giữ Lời Thề, Kẻ Đánh Cược, Người Dệt Thời Gian) as sample labels. The package does not use the fragment (A-02) and the authoritative role list is still open (Q-01), so the MVP ships these looks under placeholder labels with the placeholder badge unless Virgo confirms the names. No sprite production starts from these names before Q-01 is answered. One shared body, face and cloak shape; a role differs by headwear, one chest or back item and cloak colour. Four poses: idle, run, victory, defeat. Portrait is the idle pose at 200 px or more. The drawn set is concept art; final sprites come from agent-sprite-forge and replace it through the asset manifest.

Sizes: winner and portrait 200 px and up, lead pack 78 to 112 px, reveal grid 100 px (56 px when the grid is dense), course strip dot 8 px.

## Tokens

| Token | Value | Role |
|---|---|---|
| color.plate | #241B5E | Graphics plates, primary buttons, text on light |
| color.signal | #FFD23F | Rank chips, title plate, camera bracket |
| color.sky | #FFD9B0 | Scene and screen ground |
| color.field | #6DBE8B | Grass band |
| color.road | #C98B5A | Road |
| color.surface | #FFFFFF | Cards, inputs |
| color.ink | #2A2233 | Secondary text on light |
| color.accent-text | #4A3F8F | Role names on white |
| color.focus | #C8401C on light, #FFD23F on plate | Focus ring, 3 px, 2 px offset |
| font.display | Barlow Condensed 700/800 | Clock, names, headings, buttons |
| font.text | Be Vietnam Pro 400/500/600 | Labels, body, role names |
| radius.control | 12 to 14 px | Inputs, buttons |
| radius.card | 16 px | Cards, panels |
| radius.plate | 6 to 12 px | Caption plates, chips |
| size.clock | 64 px | Race clock digits |
| size.target | 44 px minimum | Every button and input |

Role cloak colours: #C8401C, #147A6B, #4B3BC9, #8A6100, #B02E63, #1D5FBF, #2E7D3A, #7A3FB8.

## Accessibility

Target: WCAG 2.2 AA on every screen.

Measured contrast pairs: plate on white 15.07:1, plate on signal 10.44:1, plate on sky 11.34:1, accent-text on white 8.75:1, ink on sky 11.49:1, focus on sky 3.76:1, focus on white 4.99:1.

- Role is never carried by colour alone: headwear and the role name carry it too.
- Rank is a number in every place it appears.
- Buttons, links, inputs and labels are real elements in the mockups; every input has a label.
- The winner screen's confetti and the running animation need a reduced-motion fallback (static confetti, runners slide without the stride cycle). Not drawn.
- Not verified: the two typefaces with Vietnamese capitals at real sizes (the check could not load web fonts), keyboard order, and the 360 px layouts.
