# Design spec: MA SÓI RACE on phones and tablets (WI-20261204-05), version 2

2026-12-15 · status: **accepted** by Virgo at P3 on 2026-12-15 (v1 accepted by Virgo at P3 on 2026-12-11 and kept as `design-spec.v1.md`) · addendum to `../design-spec.md` v3 (direction B · Làn bơi); anything not named here stays as v3 says. Where this spec and `../../wi-20261204-05/requirements-delta.md` (v6 delta, version 2) differ, the delta wins. **The one exception** is A-341: the ID sits in the standings overlay in phone landscape, not in the top bar as the delta's A-322 and FR-84 say. Q-41 asks Virgo about it.

**Summary.** On phones the race keeps the top of the screen, and the clock and the followed runner's ID stay visible at all times, with one exception. **NFR-34 fails at 800x360 with the delta's 300 px keyboard:** the ID is hidden, and the race is 23.3% of the visual viewport, under the 25% floor. It passes with a 180 px landscape keyboard (74.4%) and in every portrait case. That is Q-42; if Virgo keeps 300 px, phone landscape cannot meet NFR-34 with any layout, since only 60 px remain. In portrait, a progress strip, a one-row standings and a 56 px band stack below the race. In landscape, one 46 px top bar holds every control, and a standings overlay (the leader row and the ID) floats at the right. Tablets are as v1. All five sizes meet their race-area targets with the Top 10 and the search panel closed.

Open questions:
- for Virgo in this spec: Q-34;
- in the delta's table: Q-36 to Q-38, and Q-40 to Q-42, which this spec raised;
- Brief Q-35 (NFR-31 judged with the list collapsed) is kept and extended to the search panel, as the delta has it.

### Changes in version 2

1. One tappable leader row replaces the top 3 plus followed (A-340, replacing A-265).
2. The "Đang theo dõi {tên}" line stays visible on phones only (A-341).
3. The "Tìm người chơi" panel replaces the find bar on phones (A-342, replacing A-271).
4. Re-based on WI-20261210-01 rows 33 to 37 (A-343, A-344, A-267, A-280, Tokens).
5. Tablets unchanged from v1 (A-285, delta A-320).
6. Race area re-measured: it rises on phones.
7. New questions Q-40 to Q-42. Q-32 and Q-33 are superseded by the delta.

**Key.** Classes (A-239): **pp** phone portrait, **pl** phone landscape, **tp** tablet portrait, **tl** tablet landscape. Board files in `boards/` are named `<size>-<state>-<lang>.png`: `pp640` and `pp800` are 360x640 and 360x800, `pl` is 800x360, `tp` 768x1024, `tl` 1024x768 and `w320` 320x640. A-176, A-189 and A-190 are v3's; A-231 to A-249, A-320 to A-329, Q-28, Q-30 and Q-36 to Q-38 are the delta's. Measured figures come from `measures.json`: 220 renders over 6 sizes and 2 languages, up to 22 states per size, one engine frame per state, with V060 and a 40-code-point name in the samples. Figures marked "computed" do not come from that file. The keyboard is simulated by shrinking the visual viewport by 300 CSS px, as delta A-331 says. At 800x360 that leaves 60 px, so landscape is also rendered at 180 px (Q-42).

## Design need

The host may run the whole flow from a phone or tablet (A-232), on one device in one room (NG-10). The race screen must answer the room's three questions (where is my runner, who is winning, was it fair) and must fit a thumb. Virgo's amendment of 2026-12-11 adds a fourth need for phones: the timer, the followed runner's ID and the race stay visible at all times, and the keyboard opens only on purpose.

- **Sizes (A-239):** 360x640, 360x800, 800x360, 768x1024 and 1024x768, plus reflow at 320 px.
- **Screens:** the 12 of the v5 flow (Rules, Setup, Reveal, Ready, Countdown with Restart, Racing, FinalStretch, Finishing, Verification, Podium, Final results, Cancelled), plus the stop dialog, the search panel and the standings at stop.
- **Sound:** no new screen. Specify the sound toggle's states, and give every cue a visual twin (FR-77).
- **Out of scope (delta NG-14):** the crown and triangle markers, the location in the header, the scenery journey and camera behaviour.

| Constraint | 360x640 | 800x360 |
|---|---|---|
| Race area (NFR-31 v2), Top 10 and panel closed | ≥ 45% of the height | ≥ 70% of the area, net |
| Control band | ≤ 56 px | ≤ 56 px |
| Ranked lists | exactly one: the leader row | the same |
| Always visible (FR-84) | clock, followed runner's ID, part of the race | the same |
| Targets, inputs (NFR-29) | 44 px, 16 px | the same |

At 800x360, a 52 px top bar plus a 56 px band leaves exactly 70% before any list, so landscape cannot frame the race with two bars.

## Directions considered

No new directions are dealt (A-260). Direction B's system is the direction. The rut for a phone race view is the desktop screen shrunk to fit, as in v3's 360 px renders: a 132 px band, 11 px tags and no toggles. Its opposite is a rotate-your-device wall, which A-233 rules out.

Three strategies for the phone race screen:

| | 1 · Stacked portrait (**chosen**) | 2 · Race-max with a list drawer | 3 · Landscape-first |
|---|---|---|---|
| Idea | race at full width, then progress strip, leader row, band | race below the top bar; the list is a bottom sheet opened by a tab | full layout only in landscape; portrait asks to rotate |
| One list on screen | always (the leader row) | only while the sheet is open, against NFR-31 | landscape only |
| Thumb reach | every action in the bottom band | band plus sheet tab | top bar only |
| Verdict | race area 53.1% to 63.3% at 360x640 | rejected: the ranking is hidden until the sheet opens, while strategy 1 always shows the leader row (NFR-31's one list on screen); not rendered | rejected by A-233 |

Virgo's amendment of v2 keeps strategy 1. It shrinks the list to one row, which is strategy 2's main advantage, without hiding the ranking.

## Chosen direction

**Stacked portrait, single top bar in landscape (A-261).** The race keeps the top of the screen. Secondary things stack below it in portrait and ride in the top bar in landscape. Sizes are in Tokens.

| Region | pp | pl | tp | tl |
|---|---|---|---|---|
| Top bar | status line over the clock; toggles; second line "Đang theo dõi {tên}" (A-341) | clock box, progress bar, Tìm, follow, state actions, toggles | status over clock; toggles | brand, clock + status chip, state actions, toggles (desktop order) |
| Race | full width, flex | full width | full width, flex | full width |
| Progress (FR-25) | own strip under the race | in the top bar | own strip | in the band |
| List (FR-17) | leader row under the strip; tapping it opens the Top 10 (A-340) | overlay at the right: leader row, then the ID line | full Top 10 in two columns of 5 (A-285) | Top 10 overlay at the right, 208 px |
| Band | Tìm (44 px), follow (icon), spacer, state actions (A-263) | none | find field, follow, spacer, state actions (as v1) | find field, follow, progress (as v1) |
| Drawn (FR-80 v2) | every runner in the camera window | the same | the same | the same |

**Measured, Top 10 and search panel closed** (box = race height ÷ viewport height; net = A-176):

| Size | Lowest race area (state) | v1 | Target | Band / top bar | Drawn (racing states) | Tagged |
|---|---|---|---|---|---|---|
| 360x640 | 53.1% box, 53.2% net (Finishing; 340 ÷ 640 = 53.125) | 46.2% | ≥ 45% height | 56 / 81 | 13–181 | 6–14 |
| 360x800 | 62.5% (Finishing) | 57.0% | ≥ 45% height | 56 / 81 | 13–181 | 8–19 |
| 800x360 | 72.3% net (Finishing; the same with a 47 px notch each side) | 70.6% | ≥ 70% area | – / 46 | 10–177 | 7–19 |
| 768x1024 | 58.0% box (Finishing) | 58.0% | ≥ 55% height | 56 / 69 | 10–178 | 9–27 |
| 1024x768 | 76.1% net (Finishing) | 76.1% | ≥ 75% (NFR-18) | 56 / 52 | 10–177 | 9–25 |

- **Drawn and tagged** cover the racing states only (Racing with and without a find and with the stop dialog open, FinalStretch, Finishing with and without a find), in both languages. The upper ends come from a found runner at rank 60 inside the main pack, where up to 181 figures meet the camera window. They are reported, not gated (delta NFR-33).
- **Tags:** 0 tag–tag collisions; 0 tags touching or under the banner, the FinalStretch panel, a floating list or a distance chip, with 3 px of clearance (A-278). Distance chips paint above every figure and below the tags, and a chip that would sit under the banner, the FinalStretch panel or a floating list is not drawn. A second check tests whether anything (a figure, a tag or a panel) is topmost over a chip, the banner or the FinalStretch panel, outside modal states. Run on the previous board, it catches the figure that covered the "50%" chip; every tag is 12 px or more; at most 27 in any render. The leader's and the followed runner's tags show in every render.
- **Margins:** 8.1 points at 360x640, 2.3 at 800x360, 3.0 at 768x1024, 1.1 at 1024x768.
- **Sheet and panel open** (reported, not gated; delta A-322 asks for at least 25% of the visual viewport). The keyboard is 300 px (delta A-331):

  | Size | Top 10 open: net / box | Search panel, no keyboard | Panel + 300 px keyboard: race px, share of the visual viewport |
  |---|---|---|---|
  | 360x640 | 36.0% / 43.9% | 58.9% | 97 px, 28.5% |
  | 360x800 | 38.8% / 45.1% | 67.1% | 257 px, 51.4% |
  | 800x360 | 58.2% / – (the race box does not change) | 87.2% | 14 px, 23.3%. **Fails:** the field, Đóng and the match fall under the keyboard, and the ID is hidden (Q-42) |
  | 800x360, 180 px keyboard | – | – | 134 px, 74.4%; every control and the ID visible |

  Apart from the 800x360 row at 300 px, the clock and the ID stay visible in every one of these states (FR-84).

The signature carries over unchanged: the name rides in the runner's lane, the leader's tag is yellow, the followed runner is ringed.

## Screens and states

States are v3's unless a cell changes them. Every screen keeps the toggles (FR-28) and puts the primary first, in the thumb zone.

**Race screens.** Boards: `pp640-racing-vi`, `pp800-racing-vi`, `pp800-racing-en`, `pl-racing-vi`, `pl-racing-en`, `tp-racing-vi`, `tl-racing-vi`, `w320-racing-vi`.

| Screen | Phone (pp / pl) | Tablet (tp / tl) | Loading · empty · error · success deltas |
|---|---|---|---|
| Ready | Leader row titled "Vạch xuất phát", showing the first lane's name with no rank or percentage (A-190). The ID line shows the runner the camera follows before GO: lane 1 by default, the same name the leader row shows (delta A-330). Reveal has no race screen and no ID line. Actions Bắt đầu đua (primary, focused) and Cuộc đua mới (`pp800-ready-vi`) | tp: 10 names in two columns; tl as desktop | Loading: Ready waits until the drawn runners' strips are loaded (row 37, delta A-327) |
| Countdown | Digits centred at min(40% of race height, 180 px); actions Đếm lại and Dừng đua (`pp800-countdown-en`) | as phone; tl as desktop | Restart after race time 0 is ignored (FR-56) |
| Racing | Lead-change banner at the top of the race, wrapping; on pl it stays left of the overlay (A-278). Band: Tìm, follow (icon, `aria-pressed`), Dừng đua | as v1: find field and labelled follow; find-result chip in the top bar (`tl-find60-vi`) | Search panel states (A-342): open (`pp800-findpanel-vi`), keyboard open with matches (`pp800-findpanelkb-vi`, `-en`, `pp640-findpanelkb-vi`, `w320-findpanelkb-vi`, `pl-findpanelkb180-vi`, `-en`; the 300 px landscape failure is `pl-findpanelkb-vi`). Empty field: no list. No match: "not found" in the panel. One match selected: the panel closes and the ID line changes |
| Top 10 open | pp: the leader row opens the Top 10 in place; the list scrolls above the band, the clock and ID stay (`pp800-boardopen-vi`). pl: the overlay grows downwards and scrolls (`pl-boardopen-vi`) | – | Tapping the row again, tapping outside, Escape or Đóng closes it and returns focus to the row (FR-85) |
| FinalStretch | Top-bar clock hides; "Nước rút" panel at the top centre with the enlarged clock (`pp640-finalstretch-vi`) | as phone; tl as desktop | as Racing |
| Finishing | Winner block above the leader row; status line shows the finished count; Dừng đua withdrawn; Xem kết quả as primary after 3rd (A-266) (`pp640-finishing-vi`, `pp640-finfind60-vi`, `pl-finishing-en`) | tp as phone; tl keeps the count chip (`tl-finishing-vi`) | A stop in the deciding step is discarded (FR-41) |
| Stop dialog | pp: `alertdialog`, 12 px from the edges, scrim below the top bar so the clock and ID stay clear (`pp800-stopdialog-vi`). pl: the dialog takes the left of the race and the scrim spares the standings overlay (A-345, `pl-stopdialog-vi`) | centred, 560 px | Escape and the back gesture cancel |
| Verification | Dimmed still with no tags; the referee panel takes the list and band region (pp) or the right 60% (pl) (`pp800-verification-vi`, `-en`, `pl-verification-vi`) | tp as pp; tl as desktop | Time-ran-out variant as v3: **not rendered, unverified** |
| Cancelled | `role="alert"` panel centred over the dimmed still (`pp800-cancelled-vi`, `-en`) | as phone | Within 1 s of the confirm (NFR-16) |

**Flow screens** are unchanged from v1: one scrolling column (max 720 px) with a sticky action bar, primary first (A-276). Boards: `pp800-rules-vi`, `pp800-setup-vi`, `pp800-reveal-vi`, `-en`, `pp800-podium-vi`, `-en`, `pp800-results-vi`, `w320-setup-en`.

| Screen | Phone | Tablet | Loading · empty · error · success deltas |
|---|---|---|---|
| Rules | Card, three statements with icons, credit line; Tiếp tục | card in the 720 px column | static |
| Setup | Presets as a 3×2 radiogroup with a check icon; window line (polite); fixed-rules line; rules checkbox on a 44 px row; names textarea at 16 px; counter; credit; Chia vai | presets in one row of 6: **not rendered, unverified** | Empty: Chia vai `aria-disabled`, reason under the counter. Error: v2 issue list above the textarea |
| Reveal | Faction bands; cards in 2 columns (3 in pl) with the "Hình tạm" badge; actions Ra vạch xuất phát, Tìm, Cuộc đua mới. Tìm opens the same search panel | 3 columns | Loading as v3: **not rendered**. One match highlights its card for 3 s |
| Podium | pp: places stacked 1, 2, 3, winner sprite at 128 px, others at 64 px. pl: 2-1-3 at 96 / 64 px. Actions Kết quả chung cuộc, Đua lại, Cuộc đua mới | 2-1-3, winner at 192 px | Fewer than 3 runners: **not rendered** |
| Final results | Rows of rank, name over role, time; top 3 sticky at 200 runners; DNF last | two columns at 1024 (**not rendered**) | none |
| Standings at stop | As Final results without ranks, distance as a percentage, "Không phải kết quả"; Cuộc đua mới | as phone | **not rendered, unverified** |

**Toggles** (`pp800-toggles-vi`): VI\|EN, sound and fullscreen as 44 px buttons on every class, with no overflow menu; the brand plate is dropped on phone race screens only.

| Toggle | On | Off | Not available |
|---|---|---|---|
| Sound | speaker with waves, `aria-pressed="true"` | speaker with a cross, `aria-pressed="false"`: the glyph changes, not just the colour | no "locked" state (A-274) |
| Fullscreen | `aria-pressed` follows `fullscreenchange` | – | iPhone (FR-82): `aria-disabled`, dashed edge, glyph at 75%; a tap shows the reason for 3 s (A-275) |

**Sound-only information (FR-77).** Every cue has a visual twin.

| Cue | Visual twin |
|---|---|
| C1, C2, C3 | 3-2-1 digits; Restart back to Ready; the overlay ends and the status reads "Đang diễn ra" |
| C4, C6 | running figures, moving progress ticks |
| C5 | "Nước rút" panel |
| C7 | winner block (1st); rising "Đã về đích n / N" (2nd, 3rd); places in Verification |
| C9 | clock at 0:00, then Verification titled "Chọn ngẫu nhiên" |
| C10 to C12, C14 | screen change; referee panel and its 2.5 s line; Podium; Final results |
| C13, C15 | Cancelled panel; Rules card or start line |

**Rotation (FR-79, A-287).** Rotation re-lays out the screen without a reload and keeps state, the followed runner, the names, the toggles and an open sheet or panel. The camera cuts. Rows are lane mod 5 on every class, so no rotation or resize changes a runner's row (A-267).

### String table delta at phone width

| Key | Tiếng Việt | English | Status |
|---|---|---|---|
| `restart_short` | Đếm lại | Restart | v1: visible label at phone width; the accessible name stays "Restart countdown" (SC 2.5.3) |
| `following` | Đang theo dõi {tên} | Following {name} | **new in v2**: the ID line (A-341); `{tên}` is the tag text (Q-40) |
| `find_panel` | Tìm người chơi | Find a player | **new in v2**: the phone control's accessible name and the panel title (delta A-329) |
| `close` | Đóng | Close | built string, reused by the panel and the Top 10 sheet |
| `finished` | Đã về đích {n} / {N} | Finished {n} / {N} | text unchanged; it is the status line in Finishing (A-266) |
| `fullscreen_unavailable` | (built) | (built) | text unchanged; also shown in the toast (A-275) |
| `participants`, `time_left` | (v3) | (v3) | text unchanged; see A-289 |

There are 0 clipped strings in the 220 renders. Tags are cut at 18 code points on purpose (FR-52).

## Tokens

New or changed tokens only.

| Token | Value |
|---|---|
| bp.phone / phone-landscape | `(max-width: 599.98px), (max-height: 599.98px)` / `(max-height: 599.98px) and (orientation: landscape)` |
| bp.tablet-portrait / tablet-landscape | `(min-width: 600px) and (max-height: 1279.98px) and (orientation: portrait)` / `(min-height: 600px) and (max-width: 1279.98px) and (orientation: landscape)` |
| size.target, size.input-text | 44 px hit area on every class; inputs at 16 px or more |
| space.pad / gap | 8 / 8 px on phones, 16 px on tablets, plus `env(safe-area-inset-*)` |
| bar | **v2:** 81 pp (two lines: clock row and ID line), 46 pl, 69 tp, 52 tl |
| band | 56 px (pp, tp, tl) |
| prog.strip | 44 pp, 52 tp; hidden in pp while the keyboard is open |
| size.clock / clock-final | 40 pp, 32 pl, 52 tp, 40 tl / 48 phone, 64 tablet; NFR-09's 48 px digits stay a desktop figure (proposed) |
| tag.text | 12 px phone (no smaller step); 14 px tablet with a 12 px step before hiding (row 36) |
| list.row | **v2:** leader row 44 px on phones (the whole row is the disclosure); opened Top 10 rows 26 pp, 20 pl; 30 tp; 22 tl |
| row.count | **v2:** 5 on every class (row 34) |
| row.stagger | lane offset ((⌊lane / 5⌋ × 3) mod 8 − 3.5) × 11 px × (row pitch / 125); paint order by on-screen y (row 35) |
| art.scale | **v2:** every runner 64 px (0.5x, the half-size 512x64 strip at 1:1 CSS px, row 37), the followed leader included (row 33); only a found runner at 128 px (1.0x) |
| scene.pixel / race.sky | 2 px phone, 3 px tablet / 44 px phone, 64 px tablet |
| motion.disclose | 200 ms chevron; a cut under reduced motion |
| keyboard.sim | 300 px (delta A-331); 180 px also rendered in landscape (Q-42). Mock only; the build reads `visualViewport` |

## Accessibility

Target **WCAG 2.2 AA** at every class in both languages. Colours are v3's. Computed: the dashed fullscreen edge (#C9C3EE on #241B5E) is 8.99:1; the disabled glyph (white at 75% on plate) is 8.98:1.

- **1.4.10 Reflow.** No horizontal scroll and no element outside the viewport in all 220 renders, including 320x640. At 320 px the bars may wrap and NFR-31 does not apply (NG-13). The lowest race area there is 42.0% (Finishing, Vietnamese).
- **2.5.8 Target size.** Every button, input and radio is at least 44x44 px, and none is cut by a scrolling box or lies under the keyboard (checked in every render; the only failure is the 300 px keyboard at 800x360, Q-42), including the leader row and Đóng; the checkbox row is 44 px. Icon-only buttons carry `aria-label` (Tìm carries "Tìm người chơi"). Pressed Follow shows a signal border and a filled centre dot (SC 1.4.1).
- **1.3.4 Orientation.** No lock and no rotate prompt (A-233).
- **Sound-only information (1.1.1, 1.3.3).** See the FR-77 table. Reduced motion does not mute (FR-75).
- **2.4.3 and 2.4.11 Focus.**
  - The search panel opens with its field focused (FR-86). The keyboard appears only after the host taps Tìm, and no race-screen field holds focus while the panel is closed.
  - With the keyboard open, the panel collapses to one row (field and Đóng), the ID (landscape) and a match window of exactly 2 rows (1 in landscape). Matches 3 to 10 scroll inside that window, so no row is ever shown cut. The progress strip yields, so the clock, the ID and the race stay above the keyboard (`interactive-widget=resizes-content`, falling back to `visualViewport`).
  - Closing the panel or the sheet returns focus to the control that opened it.
- **Names and live regions.**
  - The leader row is a `<button aria-expanded aria-controls>` whose accessible name includes "Top 10" (delta A-323); the list it opens is an `<ol>` named "Top 10" or "Vạch xuất phát".
  - The ID line is a polite live region, so a change of followed runner is announced once.
  - The search panel is `role="dialog"`, named by its title.
  - The winner block and the finished count are polite; Cancelled is `role="alert"`.
- **Safe areas (FR-81).** At 800x360 with 47 px side insets and a 21 px home indicator, nothing clips and every control stays inside. The progress bar shrinks to 109 to 131 px (Ready 109–115, Finishing 127–131), and the race area stays at 72.3%. The canvas bleeds under the insets; text and controls clamp inside them (A-244).
- **Vietnamese gate.** Stacked diacritics show unclipped at 12 px tags, 12 to 15 px list names and 18 to 32 px display. Checked by eye on the PNGs.

### Assumptions

| ID | Assumption | Relation |
|---|---|---|
| A-260 | Direction B's system is the direction; no new directions are dealt | within |
| A-262, A-268, A-270, A-272, A-273, A-277, A-279, A-281, A-282, A-286 | Merged into Tokens, Accessibility, the string table, the Key and the design log; kept as IDs because the Brief cites them | – |
| A-261 | Stacked portrait with a single landscape top bar (Chosen direction) | within NFR-31 |
| A-263 | State actions go in the band on pp and tp, and in the top bar on pl; there the top bar is the control band NFR-31 measures. tl keeps desktop placement | adds |
| A-264 | The portrait progress strip counts as neither race area nor control band. On pl the bar has no start or finish words, and its accessible name carries the percentage and the runner count | adds (measurement rule) |
| A-265 | **Superseded in v2** by A-340 | – |
| A-266 | On phones and tablets the Finishing winner card is a block above the list. The finished count is the status line, except on tl | departs from v3's separate card |
| A-267 | **v2:** track row = lane mod 5 on every class (row 34), with row.stagger (row 35) | within FR-16, FR-80 v2 |
| A-269 | NFR-19 to NFR-21: superseded by FR-80 v2 and NFR-33; overlap is reported, not gated (row 37) | – |
| A-271 | **Superseded in v2** by A-342 on phones; tablets keep the find field | – |
| A-274 | No visible "not yet unlocked" sound state (A-231) | within |
| A-275 | Touch has no hover title, so a tap on the disabled fullscreen toggle shows the reason | adds |
| A-276 | Flow screens use a scrolling column and a sticky action bar | adds |
| A-278 | The banner, the FinalStretch panel, a floating list and the distance chips are obstacles in the tag rule; the leader's and the followed runner's tags move clear of them. Chips paint above figures, and a chip under a panel or the banner is not drawn | within FR-52, FR-61 |
| A-280 | **v2:** tags follow row 36 at the device's size (delta FR-80 v2, A-326): up to 50, 12 px or more, 0 collisions, priority by rank, leader and followed always. Phones have no smaller step because 12 px is already the floor. The v1 departure is closed | within FR-80 v2 |
| A-283 | Under reduced motion, the disclosure, the sheet, the panel and the rotation re-layout are cuts | within SC 2.3.3 |
| A-284 | tl is re-laid out, not scaled: scaling the 1280 stage by 0.8 would give 35 px targets (computed) | within NFR-18 |
| A-285 | tp shows the full Top 10 in two columns because it fits (58.0% at worst); kept in v2 (delta A-320, Q-36) | within NFR-31 |
| A-287 | No rotate prompt; the camera cuts on rotation | within FR-79, A-233 |
| A-288 | **Superseded in v2** by A-341: on phones the find result now shows as the visible ID line | – |
| A-289 | On phones the visible clock label and runner count are dropped and kept as accessible names. Tablets show the count beside "Xuất phát" | departs; Q-34 |
| A-340 | On phones the standings are one 44 px leader row, which is the disclosure itself: rank 1, the leader's tag text, its percentage, "Top 10" and a chevron. Tapping it opens the Top 10. In pp the list opens in place and scrolls inside a cap above the band; in pl the overlay grows downwards and scrolls. The row starts closed after each load (delta FR-85, A-322, A-323) | within the delta |
| A-341 | On phones only, the followed runner's ID is the line "Đang theo dõi {tên}", a polite live region. In pp it is the top bar's second line (the bar grows from 56 to 81 px), never covered by the sheet, the panel or the stop dialog's scrim. In pl it sits in the standings overlay under the leader row (A-345). Tablets have no ID line (delta A-320) | pp within the delta; **pl departs** from delta A-322 and FR-84's "top bar"; Q-41 |
| A-342 | Phone search: Tìm (44 px, icon with the name "Tìm người chơi") opens a panel with its field focused (delta FR-86, A-324). In pp the panel replaces the leader row and the band while open. In pl it floats where the standings overlay is and repeats the ID line. With the keyboard open, the panel collapses to one row (field and Đóng), the ID line in pl, and a match window of exactly 2 rows (1 in pl); matches 3 to 10 scroll inside the window, and the pp progress strip yields. Selecting a match or Đóng closes the panel | within the delta |
| A-343 | Every runner whose figure meets the camera window is drawn, painted by on-screen y. The camera span still fits the top 10 (5% to 15%, followed at 40%) (rows 34 and 35, delta FR-80 v2) | within the delta |
| A-344 | 0.5x figures use the half-size 512x64 strips, drawn 1:1 at 64 CSS px on phones and tablets; only a found runner loads the full strip at 128 px (row 37, delta A-327) | within the delta |
| A-345 | In pl the stop dialog sits in the left of the race and its scrim stops short of the standings overlay, so the clock and the ID stay visible behind a modal (FR-84) | adds |
| A-346 | Withdrawn | – |

### Design record

- Direction: B · Làn bơi adapted (brownfield); layout strategy 1, with v2's leader row, ID line and search panel.
- Signature: unchanged.
- Floor: pass on 218 of 220 renders. Those 218 have 0 horizontal scroll, clipped strings, small or cut targets, small inputs, tag collisions or tags on chips and panels. The 2 failures are the 300 px keyboard at 800x360 (Q-42). Reduced motion is specified.
- Reflexes kept: the yellow brand plate, as in v3.
- Finish: tabular figures, a focus ring per surface, radius per nesting level and safe areas, yes; scrollbars, not specified.
- Material still needed: a real phone (delta Q-28); emulation is layout evidence only (A-245). Phones now draw up to 181 figures in a dense frame, so the frame rate matters more (delta A-328).
- Open trade-offs: (Medium) a thin margin at 1024x768; (Medium) A-289; (Low) the states marked "not rendered, unverified"; (Low) one frame per state, so motion was not seen; (Low) the keyboard is simulated, not real.
- Status: DONE, proposed (v2), with one known failure: NFR-34 at 800x360 with a 300 px keyboard (Q-42).

### Open questions

- **Q-32, Q-33:** superseded by the delta's v2 (FR-80 v2, A-326; row 34).
- **Q-34 (visible strings):** narrowed in v2. The find result is now visible as the ID line (A-341), so only "Thời gian còn lại" and "{n} người tham gia" are reachable through accessible names alone on phones (A-289). Does that meet FR-78? Recommended: accept.
- **Q-35 (expanded list):** kept and extended to the search panel, as the delta has it: NFR-31 is judged with the Top 10 and the panel closed. The open figures are reported in the Measured section.
- **Q-40 (what the ID shows; in the delta's table).** Virgo's example is "Đang theo dõi 148". A runner with a custom name has no number, so the ID line shows the runner's tag text: the name cut at 18 code points, which for a generated name is "Người chạy 148". Is that right, or should every runner carry a start number? Recommended: the tag text. A start number would be a new data field. Two runners whose names share the first 18 code points show the same line.
- **Q-41 (ID in landscape; in the delta's table).** Delta A-322 puts the ID in the top bar. At 800x360 the 46 px top bar has no room for it, and none at all with a notch: the progress bar is already down to 109 px. So in pl the ID sits in the standings overlay, under the leader row, and stays clear of the sheet, the panel and the stop dialog (A-341, A-345). Accept? Recommended: accept. Moving it to the top bar would cost the progress bar or the 70% race area.
- **Q-42 (keyboard size in landscape; in the delta's table).** Delta A-331 emulates the keyboard as 300 CSS px. At 800x360 that leaves 60 px: the top bar alone takes 46 px, and the field, Đóng and the ID cannot all show (`pl-findpanelkb-vi`). A phone keyboard in landscape is typically about 160 to 200 CSS px, and at 180 px everything fits (`pl-findpanelkb180-vi`). Should A-331 use 300 px in portrait and 180 px in landscape? Recommended: yes.
