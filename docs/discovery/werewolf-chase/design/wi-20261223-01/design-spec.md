# Design spec: WI-20261223-01, the Christmas full suite

2026-12-23 · Design check of requirements version 13 (`../../wi-20261223-01/requirements-delta.md`, accepted at P2 with Q-132, Q-133, Q-134) · Base: `main` at 8f6256a, seen in the running app (dev server) · Canvas: spec-first, with HTML/SVG mockups injected into the live screens and rendered with Playwright (no Design canvas was opened; time is short). Unattended run: choices are recorded as assumptions A-583 to A-596.

Files beside this spec:

| Path | What it is |
|---|---|
| `tools/decor-mock.js` | The screen décor as inline SVG plus the greeting line and the 5 wording overrides, injected into the live screens. Directions A, B, C. Mockup code, not application code |
| `tools/shoot.mjs` | Drives the app (VI and EN, 12 names, 30 s clock, reduced motion) and captures every screen shot below; writes `shots/checks.json` |
| `arena-board.html`, `tools/arena-shoot.mjs` | The new arena parts drawn in SVG over screenshots of the shipped Christmas arena; renders `shots/arena-*.png` |
| `tools/contrast.py` | WCAG contrast of every new colour against every chip plate and the rim |
| `design-deal-log.json` | The dealt directions (copied from WI-20261211-01's log, this deal appended) |
| `shots/now-*.png` | The screens as they ship at 8f6256a, for comparison |

## Design need

Under the Christmas theme the race should read as Christmas Eve from setup to results (G-18). The design check (requirements §6) has to settle six things: the décor of setup, podium and results at 1920 × 1080 and 375 × 812, clear of every control (NFR-95); where each screen's greeting line goes and its size; the final EN and VI wording of the 5 keys (Q-132, BR-32); the sleigh's size, height, direction and team, and the moon and bright star; the track banners, the finish greeting and the spacing of the props; and the reduced-motion stills.

Who looks at it: a host at an event, driving setup on a laptop that mirrors to a big screen, and a room that watches the arena and the podium from a distance. The décor is a backdrop. It must never compete with the names, the winner or the buttons, and Normal must stay exactly as it is (NFR-87).

Facts from the running app that shape the design:

- Every screen is a 1280 × 720 stage scaled to fit (`fitStage`). At 1920 × 1080 the scale is 1.5. At 375 × 812 the stage is letterboxed to 375 × 211 at a scale of 0.29, as it ships today. All positions below are in stage px, so one layout serves both sizes (A-586).
- The setup header is a plate band (y 0 to 64) with the brand and title on the left and nothing on the right. Podium and results sit on the plate. The podium's three action buttons end at x 771 with the Christmas wording in VI (x 669 in EN), and the results buttons end at x 593. The results list ends at y 620.
- In the arena the sky band runs from y 48 to 133. The arch chip row (`ARCH_TOP`) is at y 74.67, the 10% marker chips at y 148, the fence at y 248, the track from 261 to 619 and the foreground from 619 to 656. The ranked list covers x 1053 to 1269 from y 56, and the lead banner is centred at the top, from y 56, up to 620 px wide.

## Directions considered

**The rut.** A Christmas skin on a web app usually ships a red-and-green corner garland, falling-snow confetti over everything, a Santa hat on the logo and a script "Ho ho ho". The opposite rut is a single tasteful line of text and nothing else. Both were set aside. The first covers controls and fights the podium's confetti. The second doesn't deliver the "full suite" Virgo asked for.

**Seven candidates from the users' own world** (the race's Vietnamese village settings, Vietnamese street Christmas and the game's werewolf moon), ranked and dealt by `scripts/deal.py` (log: `design-deal-log.json`):

1. Đêm làng: the arena's Christmas Eve village (moon, bright star, snow-capped roofs with lit windows) as a low skyline. **Lead**
2. Dây đèn: the fence's string lights and garland along the top edge, with a wreath by the greeting
3. Hang đá phố: a Vietnamese street-Christmas star lantern hanging on a cord. **Dealt**
4. Vệt xe tuần lộc: Santa's sleigh parked or flying across the header
5. Thẻ quà: the greeting as a gift tag, with the screen wrapped like a present. **Wildcard**
6. Quả cầu tuyết: each screen vignetted as the inside of a snow globe
7. Trăng ma sói: one huge full moon behind the title, with a wolf howling at it

**A, Đêm làng (lead).** The village the runners raced through, at night, sits low in the corner of each screen: snow-capped houses and the communal house (đình) with lit amber windows, a small decorated fir, the full moon and the bright star above them. It is the arena's Christmas Eve sky carried onto the screens, so arena and screens read as one place. The moon, star, window and tree colours are the arena's own tokens, so there is nothing new to learn and little new code. On podium and results the band sits at the bottom right, beside the buttons. On setup it sits inside the header band, to the right of the title. Risk: quiet. It whispers rather than shouts, which suits the podium, where the winner must stay the loudest thing. Mockup: `shots/dir-A-podium-1920-vi.png`.

**B, Hang đá phố (dealt).** A big red five-point star lantern hangs on a cord from the top edge at the right, with a string of small stars dipping across the top and a soft glow pooling on the greeting line. It is unmistakably Vietnamese street Christmas. Risk: it lives in the title row, where the podium confetti already falls, so the two pile up. On results the cord and glow cross the third top card (measured: overlaps "Người Giữ Sự Thật" and its time). Mockups: `shots/dir-B-podium-1920-vi.png`, `shots/dir-B-results-1920-vi.png`.

**C, Thẻ quà (wildcard).** The screen is a wrapped present: a red ribbon runs down the right edge with a bow at the top right, and the greeting is written on a cream gift tag hanging from the bow. It is bold and very readable. Risk: the ribbon and tag need room that the results list doesn't have (measured: the tag overlaps the third top card and the list), and a tilted text card reads like a control. Mockups: `shots/dir-C-podium-1920-vi.png`, `shots/dir-C-results-1920-vi.png`.

## Chosen direction (cite the A-nn)

**A, Đêm làng** (A-583). It is the dealt lead, and in this unattended run the lead is built. It is also the only direction that measured 0 overlaps with any control or text on all three screens, in both languages and at both sizes (`shots/checks.json`). It reuses the arena's moon, star, window and tree tokens, which keeps it inside NFR-90's CSS budget, and it leaves the title row to the confetti and the greeting.
Runners-up: B, Hang đá phố, is the most local and the best second pick if Virgo wants louder, but it must leave the results top cards alone. C, Thẻ quà, is the boldest, but its tag collides with the results list and reads like a button.

Direction fidelity: every element of A's plan is in the hi-fi shots: the village band, the đình, the lit windows, the tree, the moon, the bright star, the still flakes and the greeting line.

## Screens and states (loading, empty, error, success per screen)

One rule for all three screens: the décor is one `aria-hidden` layer with `pointer-events: none`, drawn as inline SVG in stage px on a 4 px pixel grid (`shape-rendering: crispEdges`, like the sprites). It sits in a zone that holds no control and no text. It is fully static, with no animation under any motion setting, so FR-203 holds by construction (A-584). The greeting line is real text (a `<p lang>`), read once by a screen reader. Picking Normal removes the layer, the greeting and the overrides together (FR-198, FR-204).

Each screen below has a loading, empty, error and success row for the décor and the greeting line.

### Setup (`shots/A-setup-empty-1920-vi.png`, `A-setup-12-1920-vi.png`, the same in `-en`, and `-375-` for 375 × 812)

| Part | Place (stage px) | Notes |
|---|---|---|
| Village band | Inside the header band, x 880 to 1280, y 4 to 64, clipped to the header (`overflow: hidden`) | 3 low houses, a đình 72 px wide, a fir of 3 tiers, lit windows, no ground strip (the header is the ground) |
| Moon, bright star | Moon centre (1234, 30), r 16. Star centre (1180, 16) | The moon sits in the header's top right corner |
| Greeting line | In the header, right edge at x 876, top 16 | Ends 4 px left of the village band and about 32 px left of its first house. The VI title ends at x 458, so the gap on the left is more than 250 px |
| Title, Deal button | Wording overrides (see Wording table) | The Deal button grows to 277 px wide in VI. Its reason text moves right on its own (flex), as measured |

States:

| State | Christmas décor and greeting line |
|---|---|
| loading | Roster still loading (Rules card or setup with the roster check pending): décor and greeting show from setup's first paint, since the picker already holds Christmas. Nothing is drawn over the Rules card |
| empty | No names (0 / 200): décor and greeting unchanged, shown as in success. Deal stays disabled with its reason |
| error | Roster load failed (error panel), or name issues listed: décor and greeting unchanged. Every error surface is in the left column below the header, so the header décor never covers one |
| success | Names entered, chips listed (up to 200, scrolling in their column): décor in the header only, greeting at the header's right |
| Normal picked | Décor, greeting and the 2 overrides removed in the same frame; the screen matches `now-setup-1920.png` (FR-198) |

### Podium (`shots/A-podium-1920-vi.png`, `-en`, `-375-`)

| Part | Place (stage px) | Notes |
|---|---|---|
| Village band | x 816 to 1280, ground strip from y 704, houses rising to about y 650 | Starts 45 px right of the widest action row (VI ends at x 771). Below place 3's text, which ends at y 500 |
| Moon, bright star | Moon centre (1200, 590), r 26, with a 2-ring halo at 8% and 10%. Star centre (1092, 566) | Low over the village, like a moonrise |
| Flakes | 18 still flakes in x 816 to 1280, y 540 to 700 | Still in every motion setting |
| Greeting line | Title row, right edge at x 1248, top 22 | The confetti falls over it as it falls over the title today. The confetti is unchanged (FR-199) |
| Winner's signal block, poses, confetti | Unchanged | The décor sits below the block's z-order and outside its box |

States:

| State | Christmas décor and greeting line |
|---|---|
| loading | Sprite strips still arriving (the tinted placeholder shows): décor and greeting unchanged, shown as in success. They don't depend on the sprites (A-578) |
| empty | 1 or 2 runners, so 1 or 2 places: décor and greeting unchanged at their fixed positions |
| error | CR-02 fallback (a failed Christmas index shows Normal sprites), a failed strip (the placeholder stays) or a random pick: décor and greeting unchanged, since they follow the theme pick, not the sprite load or how the race ended |
| success | As shown. The winner's block, poses and confetti are unchanged, and focus lands on Final results |

### Results (`shots/A-results-1920-vi.png`, `-en`, `-375-`)

| Part | Place (stage px) | Notes |
|---|---|---|
| Village band | x 816 to 1280, ground from y 712, low houses to about y 670 | Below the list, which ends at y 620, and right of the buttons, which end at x 593 |
| Moon, bright star | Moon centre (1206, 648), r 18. Star centre (1120, 640) | |
| Flakes | 14 still flakes in x 816 to 1280, y 628 to 712 | |
| Greeting line | Title row, right edge at x 1248, top 22 | The title keeps "Kết quả chung cuộc" / "Final results" (key `final`, unchanged) |

States:

| State | Christmas décor and greeting line |
|---|---|
| loading | None on this screen: results render from the finished snapshot. Décor and greeting show at once |
| empty | Not reachable (at least 1 row): décor and greeting unchanged, shown as in success |
| error | None on this screen. The CR-02 sprite fallback has no effect here (no sprites): décor and greeting unchanged |
| success | Up to 200 rows, scrolling inside `results-rest`, which ends at y 620 above the band, so no row passes under the décor. Focus lands on Race again |

**Measured** (`shots/checks.json`, 21 shots, VI and EN, 1920 × 1080 and 375 × 812): in direction A, 0 controls were missed by `elementFromPoint` at their centre, 0 décor shapes overlap any text or control, the greeting overlaps no text or control (the only hits are the empty confetti spans), there are 0 duplicate button names, and no screen scrolls sideways.

## Wording table

The polish keeps Virgo's accepted table word for word (A-585). Each label keeps its Normal action words and adds "Christmas" / "Giáng Sinh" (BR-32). No two buttons on one screen share a name in either language (MV-07, NFR-94; checked in `checks.json`). Every override still fits on one line in the display type at its current size.

| Key | Where | Normal EN | Christmas EN | Normal VI | Christmas VI | Width check (1080p) |
|---|---|---|---|---|---|---|
| `setup_title` | Setup header h1 | Race setup | Christmas race setup | Thiết lập cuộc đua | Thiết lập cuộc đua Giáng Sinh | VI ends at x 687 of 1920 |
| `deal` | Setup primary button | Deal the roles | Deal the Christmas roles | Chia vai | Chia vai Giáng Sinh | Button grows to 416 px VI; reason text follows |
| `podium` | Podium h1 | Podium | Christmas podium | Bục trao giải | Bục trao giải Giáng Sinh | Ends at x 518 |
| `race_again` | Podium and results buttons | Race again | Race again for Christmas | Đua lại | Đua lại mừng Giáng Sinh | Podium row ends at x 1157 VI, 1004 EN |
| `new_race` | Podium and results buttons | New race | New Christmas race | Cuộc đua mới | Cuộc đua Giáng Sinh mới | Results row ends at x 889 VI |
| `final` | Results h1, podium button | Final results | unchanged | Kết quả chung cuộc | unchanged | |
| greeting (not a key, theme entry) | Setup, podium, results line; arena chips | | Merry Christmas | | Giáng Sinh an lành | Arena chip 91 px EN, 100 px VI (stage, with padding) |

Buttons on each screen under Christmas: setup has the 6 presets ("30 s" to "300 s") and "Chia vai Giáng Sinh". The podium has "Kết quả chung cuộc", "Đua lại mừng Giáng Sinh" and "Cuộc đua Giáng Sinh mới". Results has "Đua lại mừng Giáng Sinh" and "Cuộc đua Giáng Sinh mới". All are distinct. The e2e helper `dealButton` matches `^(Chia vai|Deal the roles)$` exactly, so the build must widen it, or pick Normal in the specs that use it.

## Arena layout

All values are in stage px on the 1280 × 720 stage (× 1.5 at 1080p). `px` is the scenery pixel, 2.67 stage px. Boards: `shots/arena-finish-en.png` and `-vi`, `shots/arena-banner-en.png` and `-vi`, `shots/arena-still-en.png`.

**Draw order** (FR-196: every part is on the scenery graphics, below the sprites, tags, chips and panels):

```mermaid
flowchart LR
  sky[sky bands] --> stars --> moon[moon + bright star] --> upper[far, strip, tall-prop layers<br/>with lit windows on S1 houses, đình and S5 roofs] --> details --> sleigh --> trees[fir trees] --> props[props behind fence<br/>+ big tree by the finish] --> fence --> track --> fore[foreground<br/>+ presents, candy canes] --> markers --> bridge --> arches[arches + track banners] --> flakes
```

The moon and star are drawn behind the far layers, so S3's karst towers and S5's lantern strings can pass in front of them. The sleigh is drawn in front of the far layers and behind the arch and banner boards, so a board, and its chip, is never covered by the sleigh.

**Sleigh** (FR-189, FR-190, A-588).
- Group: Santa in a red sleigh with a sack at the back (left), and a team of 4 reindeer in single file ahead, on reins. The box, from Santa's hat to the lowest hoof and the lead reindeer's nose, is 47 × 11 sleigh pixels, each 4 stage px (1.5 scenery px), so **188 × 44 stage px**, or 282 × 66 at 1080p. The drawing origin (`arena-board.html` `sleigh()`) is 8 stage px below the box top. At the old 1-scenery-px size Santa was 7 px tall at 1080p and didn't read from the back of a room.
- No red nose and no name on any reindeer (BR-33: no named trademarked character). Santa is a generic Father Christmas in red and white with no brand cues.
- Direction: left to right, the race's direction, so it never reads as fleeing the field.
- Path for a pass of 8 s starting at `t0`: with `u = (elapsed − t0) / 8 s` in [0, 1], box left edge `x = −188 + 1468·u`, box top `y = 54 − 4·sin(π·u)` (54 at the edges, 50 mid-pass). The box stays in y 50 to 98, so the hat never reaches the top bar (48) and the hooves stay inside the sky band (133). Speed is 183.5 stage px/s. Legs alternate on `floor(elapsedMs / 150) % 2`, which is still a pure function of elapsed time (FR-190).
- It passes under the ranked list and the lead banner. Both are HTML above the canvas, which is accepted by FR-196.
- **Reduced motion still** (FR-197, A-570): the box is at x 8 to 196, top 54, legs on phase 0, for the whole of RACING. That leaves 24 px of sky between the lead reindeer and the moon's disc (x 220) and 15 px to its halo (x 211). Board: `shots/arena-still-en.png`.

**Moon and bright star** (FR-191, A-571, A-589).
- Moon: centre (236, 76), r 16, fill `#F4EFD8`, a halo at r 25 at 8% opacity, and 3 crater pixels in `#D9D2B4`.
- Bright star: centre (340, 58), a plus of 1 × 7 and 7 × 1 scenery px with a 2 × 2 core, `#FFF6D6`.
- Both are fixed on the stage, steady, and never blink. Both sit left of the lead banner's usual span (centred at 640) and well left of the ranked list. The widest lead banner (620 px, x 330 to 950) may cover the star while it shows, which is accepted: it is a panel.

**Lit windows** (FR-192). The settings that draw buildings are S1 (village square) and S5 (lantern festival town roofs). S2 to S4 draw none.
- S1: the strip houses get 2 windows of 2 × 2 px on the wall below the awning, either side of the door. The far-layer communal house gets 3 openings under its roof.
- S5: each block of the front town-roof row (`far[1]`, step 6 px, drawn after `far[0]` so nothing paints over it) gets one window of 1 × 1 px, centred, 1.5 px below the block's top edge. It is lit when `k % 3 ≠ 0` for the block's world cell `k`, so the pattern never jumps. It sits behind the lantern strings. It is specified, not drawn on the boards.
- All windows use `#F2A54A` (never `#FFD23F`), steady.

**Track banners** (FR-193, A-572, A-590).
- At course 25% and 75%. A board 128 × 13.3 (5 px) at `ARCH_TOP`, built like the arch board (plate outline, rim, gold edge `#E8B04A`) but with a green board, `#1E5A36`, on two posts at x ± 60 running from the board down to the fence.
- A 2 × 2 px bow in `#D93A3A` (the arch's bow) at each top corner.
- The greeting chip is centred on the board at `ARCH_TOP`. Plate `#1E5A36`, white text, Barlow Condensed 700 13.33 / 18, padding 0 6, the 1 px `#C9C3EE` rim (`tagRim`). Measured widths: 91 px in EN, 100 px in VI, so the board shows at least 14 px either side.
- **Hide rule, the same for all three greeting chips** (FR-193, FR-194): a chip is hidden in any frame where its box overlaps a runner figure box (followed or found runners at their enlarged size included), a tag, any other chip (arch, marker, greeting), a mark, or a panel (the ranked list, the lead banner, the final-stretch panel, the winner card, and any other overlay). This extends the shipped `renderArches` check, which tests panels only. The scenery drawing stays. Estimate, computed and not measured: with a 216 px list and a chip of about 100 px, the chip shows for about 77% of its board's on-screen time (EN about 78%). NFR-96 (b) counts only the frames clear of panels.

**Finish greeting** (FR-194, A-587). Observer round 5, finding m-02: directly below the FINISH chip, the greeting would hide the four lanterns (y 93 to 104) and the wreath (y 109 to 125).
- The chip sits on the arch post at **y 128 to 146**, centred on the post and clamped inside the stage like the arch chips. FINISH, the lanterns and the wreath all stay visible, and the chip ends 2 px above the 10% marker row (148).
- Same chip look as the track banners. It is on its own line below the FINISH chip, and above the fence. FR-194's "directly below" is read as "the next free line below": the chip sits 35 px below the FINISH chip rather than touching it, so the lanterns and the wreath show (A-587).

**Big tree** (FR-195, A-591). Left of the finish arch, centred at arch x − 96, standing on the fence line. It has a trunk of 4 × 3 px and 6 tiers 5 px tall, 24 down to 4 px wide (x from −128 to −64 of the arch), with ornaments in `#C42B2B`, `#F4F8FF`, `#6FC0FF` and `#C9A24A`, and the bright-star shape on top, at about y 150. It is clear of the board (± 40) and the greeting chip (± 50) by at least 14 px. Left of the arch, the camera shows it as the finish comes into view. It is drawn whenever the arch is.

**Props** (FR-195, A-592, RK-75).
- Behind the fence: on the tall-prop layer, one prop every 240 px at offset 180, midway between the fir trees (offset 60). The kind comes from a hash of the cell: reindeer (9 × 9 px with antlers), snowman (4 × 7 px, with a coal face, carrot nose and red scarf) or bell post (a pair of brass bells with a red bow on a 1 px post). Tops are at y 224 or lower, at most 24 stage px tall.
- In the foreground strip: on the foreground layer's 200 px cell at x + 150, clear of the bush (x) and the grass tuft (x + 100). The kind comes from the hash: a present (5 × 6 px in red, green or blue with a white ribbon) or a candy cane (`#F4F8FF` and `#C42B2B`). Tops are at y 637 or lower, entirely below TRACK_END (619), so no prop can touch a runner figure.
- Not runners: props are at most 24 px tall against 64 px runners, stand on the fence line or in the foreground and never on a lane, and use no plate-coloured blocks and no `#FFD23F`. Row-0 runners' tags float over the props behind the fence. That pair is covered by the contrast table.

## Tokens

These are DTCG-style names. The build puts the arena values in `themes.ts` (the Christmas entry's new colours, FR-204) and the screen values in CSS custom properties under the theme's data attribute. Normal defines none of them.

| Token | Value | Use |
|---|---|---|
| `xmas.moon` | `#F4EFD8` | Moon (arena and screens), greeting line text on plate |
| `xmas.moon-shade` | `#D9D2B4` | Moon craters |
| `xmas.star-bright` | `#FFF6D6` | Bright star, tree-top star |
| `xmas.window` | `#F2A54A` | Lit windows (arena and screens) |
| `xmas.night` | `#140E38` | Screen village silhouettes and ground strip |
| `xmas.snow` | `#F4F8FF` | Snow caps, flakes, trim, ribbons (the version 12 snow colour) |
| `xmas.green` | `#1E5A36` | Fir trees, big tree, banner board, greeting chip plate (version 12 tree colour) |
| `xmas.trunk` | `#4A3222` | Tree trunks (version 12) |
| `xmas.red` | `#C42B2B` | Santa's suit, candy cane stripes, ornaments |
| `xmas.sleigh` | `#B3262B` | Sleigh body |
| `xmas.brass` | `#C9A24A` | Sleigh runners, bells, ornaments |
| `xmas.reindeer` | `#8A5A3C` / antler `#D8C3A0` / harness `#3A1E14` | Sleigh team and reindeer props |
| `xmas.face` | `#E8B89A` | Santa's face |
| `xmas.carrot` | `#A8521A` | Snowman's nose |
| `xmas.coal` | `#2A2233` | Snowman's eyes |
| `xmas.sack` | `#5A3A26` | Santa's sack |
| `xmas.present` | `#C0392B`, `#2E7D4F`, `#3A5BA0` | Present boxes |
| `xmas.ornament-blue` | `#6FC0FF` | Ornaments |
| `xmas.bow` | `#D93A3A` | Banner bows (version 12 bow) |
| `type.greeting-line` | Barlow Condensed 700, 24 stage px (36 px at 1080p), line 1.15, `xmas.moon` | Screen greeting line |
| `type.greeting-chip` | Barlow Condensed 700, 13.33 / 18 stage px (20 at 1080p), white on `xmas.green` | Arena greeting chips (= arch chip type) |
| `size.sleigh-px` | 4 stage px | One sleigh pixel |
| `size.decor-grid` | 4 stage px | The screen décor's pixel grid |

The first picks for the suit and cane (`#D93A3A`), carrot (`#E07A2E`) and ornament (`#4AA8FF`) failed the plate-or-rim 3:1 rule, and were changed to the values above (A-593). `tools/contrast.py` now reports 0 failures.

## Accessibility (WCAG 2.2 AA target and notes)

Target: WCAG 2.2 AA for every new element on setup, podium, results and the arena.

- **Contrast, arena (SC 1.4.11, NFR-92).** Every new colour was checked against the tag and marker plate `#241B5E`, the arch chip `#8E3B2E`, the greeting chip `#1E5A36` and the rim `#C9C3EE`. For each pair the plate or the rim reaches 3:1, with 0 failures. The weakest pairs: the green present against the rim is 3.01:1, the carrot against the rim 3.22:1, the red present against the rim 3.24:1, and the suit and cane red against the rim 3.36:1. Text on the greeting chips, white on `#1E5A36`, is 8.17:1.
- **Contrast, screens (SC 1.4.3).** The greeting line `#F4EFD8` on the plate is 13.05:1 (setup header, podium, results). The décor is `aria-hidden` and decorative, so SC 1.4.11 doesn't apply to it. It is still clear: windows on the plate are 7.36:1 and snow caps 14.15:1. The village silhouette `#140E38` on the plate is deliberately low, carried by its caps and windows.
- **Name in the label (SC 2.5.3).** Each button's accessible name is its visible text, with no `aria-label` override. Known trade-off: "New Christmas race" and "Cuộc đua Giáng Sinh mới" don't contain "New race" / "Cuộc đua mới" as one phrase, so a speech user who says the Normal words may need the full label. The words were accepted at Q-132 and kept.
- **Non-text and reading order (SC 1.1.1, 1.3.2).** The décor layer is `aria-hidden="true"` with no focusable content. The greeting line is one `<p lang>` placed after the h1 in DOM order, so it is read once per screen (FR-202).
- **Focus not obscured (SC 2.4.11) and target size (SC 2.5.8).** The décor's nearest edge is 45 px from a button, beyond any focus ring, and no target changes size except by its longer words. The Deal button grows.
- **Motion (SC 2.3.3, FR-197, FR-203).** The screen décor never moves. The arena sleigh parks beside the moon under reduced motion, and nothing new blinks.
- **Vietnamese gate.** The display type (Barlow Condensed 600/700/800) and text type (Be Vietnam Pro) ship with their Vietnamese subsets (`src/styles/fonts.css`). New strings with stacked marks render without clipping at their real sizes in the shots: "Thiết lập cuộc đua Giáng Sinh" (ế, ậ, ộ) in the 64 px header, "Đua lại mừng Giáng Sinh" (ạ, ừ) on buttons, and "Giáng Sinh an lành" (á, à) in the 20 px arena chip. No new string is set in all caps, so no capital carries a stacked mark. The existing "ĐÍCH" is unchanged.
- **375 × 812.** The app letterboxes the 16:9 stage, so the greeting line is about 7 px tall on a phone, as every other text on these screens is today. This design adds no new problem there and doesn't fix the existing one (A-586).
- **Not official, not copied (BR-33, FR-38).** All art is original code-drawn shapes. The setup credit line is untouched, and no string calls a role official.

**Known trade-offs.**
- The arena boards are SVG drawn over screenshots of the shipped scene, not canvas output. The build must re-check the exact pixels.
- Chip visibility under the ranked list is an estimate, not a measurement.
- The screen mockups are injected into the live dev build, so `checks.json` measures the mockup's boxes, not the final CSS.
