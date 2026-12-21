# Design spec: MA SÓI RACE on phones and tablets (WI-20261204-05)

2026-12-11 · status: **proposed**, not accepted by Virgo · addendum to `../design-spec.md` v3 (direction B · Làn bơi); anything not named here stays as v3 says. Where this spec and `../../wi-20261204-05/requirements-delta.md` (v6 delta) differ, the delta wins.

**Summary.** On phones the race keeps the top of the screen. In portrait, a progress strip, a list collapsed to the top 3 and a 56 px band stack below it. In landscape, one 46 px top bar holds every control and the list floats at the right. All five sizes meet their race-area targets with the list collapsed (A-265). In the race states, every class shows fewer tags than drawn figures in some renders (A-280). Four questions are open for Virgo: Q-32 to Q-35.

**Key.** Classes (A-239): **pp** phone portrait, **pl** phone landscape, **tp** tablet portrait, **tl** tablet landscape. Board files in `boards/` are named `<size>-<state>-<lang>.png`: `pp640` and `pp800` are 360x640 and 360x800, `pl` 800x360, `tp` 768x1024, `tl` 1024x768 and `w320` 320x640. A-176 (race area net of opaque overlays), A-189 (runners pass behind panels) and A-190 (names only before GO) are v3's; A-231 to A-249, Q-28 and Q-30 are the delta's. Measured figures come from `measures.json` (202 renders: 6 sizes, 2 languages, up to 19 states per size, one engine frame per state, V060 and a 40-code-point name in the samples); figures marked "computed" do not.

## Design need

The host may run the whole flow from a phone or tablet (A-232), on one device in one room (NG-10). The race screen must still answer the room's three questions (where is my runner, who is winning, was it fair) and must fit a thumb.

- **Sizes (A-239):** 360x640, 360x800, 800x360, 768x1024 and 1024x768, plus reflow at 320 px.
- **Screens:** the 12 of the v5 flow (Rules, Setup, Reveal, Ready, Countdown with Restart, Racing, FinalStretch, Finishing, Verification, Podium, Final results, Cancelled), plus the stop dialog, the find list and the standings at stop.
- **Sound:** no new screen. Specify the sound toggle's states, and give every cue a visual twin (FR-77).

| Constraint | 360x640 | 800x360 |
|---|---|---|
| Race area (NFR-31) | ≥ 45% of the height | ≥ 70% of the area, net |
| Control band | ≤ 56 px | ≤ 56 px |
| Ranked lists | exactly one; may collapse to top 3 + followed | the same |
| Figures drawn (FR-80) | up to 5 | up to 10 |
| Targets, inputs (NFR-29) | 44 px, 16 px | the same |

At 800x360, a 52 px top bar plus a 56 px band leaves exactly 70% before any list, so landscape cannot frame the race with two bars.

## Directions considered

No new directions are dealt (A-260). Direction B's system is the direction. The rut for a phone race view is the desktop screen shrunk to fit, as in v3's 360 px renders: a 132 px band, 11 px tags and no toggles. Its opposite is a rotate-your-device wall, which A-233 rules out.

Three strategies for the phone race screen:

| | 1 · Stacked portrait (**chosen**) | 2 · Race-max with a list drawer | 3 · Landscape-first |
|---|---|---|---|
| Idea | race at full width, then progress strip, compact list, band | race below the top bar; the list is a bottom sheet opened by a tab | full layout only in landscape; portrait asks to rotate |
| One list on screen | always (top 3 + followed) | only while the sheet is open, against NFR-31 | landscape only |
| Thumb reach | every action in the bottom band | band plus sheet tab | top bar only |
| Verdict | race area 46.2% to 60.4% at 360x640 | rejected on NFR-31's one-list rule alone (not rendered) | rejected by A-233 |

## Chosen direction

**Stacked portrait, single top bar in landscape (A-261).** The race keeps the top of the screen. Secondary things stack below it in portrait and ride in the top bar in landscape. Sizes are in Tokens.

| Region | pp | pl | tp | tl |
|---|---|---|---|---|
| Top bar | status line over clock; toggles | clock box, progress bar, find, follow, state actions, toggles | as pp | brand, clock + status chip, state actions, toggles (desktop order) |
| Race | full width, flex | full width | full width, flex | full width |
| Progress (FR-25) | own strip under the race | in the top bar | own strip | in the band |
| List (FR-17) | compact (top 3 + followed) under the strip, "Top 10" disclosure beside it | compact overlay at the right, 300 px, icon-only disclosure | full Top 10 in two columns of 5 (A-285) | Top 10 overlay at the right, 208 px |
| Band | find, follow, spacer, state actions (A-263) | none | find field, follow, spacer, state actions | find field, follow, progress |
| Drawn (FR-80) | up to 5 | up to 10 | up to 10 | up to 10 |

**Measured, list collapsed** (box = race height ÷ viewport height; net = A-176):

| Size | Lowest race area (state) | Target | Band / top bar | Drawn | Tagged (A-280) |
|---|---|---|---|---|---|
| 360x640 | 46.2% box and net (Finishing + find at rank 60) | ≥ 45% height | 56 / 56 | 3–5 | 2–5 |
| 360x800 | 57.0% (Finishing + find) | ≥ 45% height | 56 / 56 | 4–5 | 3–5 |
| 800x360 | 70.6% net (Finishing + find; the same with a 47 px notch each side) | ≥ 70% area | – / 46 | 8–10 | 5–8 |
| 768x1024 | 58.0% box (Finishing) | ≥ 55% height (A-247) | 56 / 69 | 9–10 | 6–9 |
| 1024x768 | 76.1% net (Finishing) | ≥ 75% (NFR-18) | 56 / 52 | 9–10 | 7–9 |

- **Margins:** 1.2 points at 360x640, 0.6 at 800x360, 3.0 at 768x1024, 1.1 at 1024x768. A role name longer than V060 or a longer winner name would break the thin ones.
- **Tags:** 0 tag–tag collisions, and 0 tags under the banner, the FinalStretch panel or a floating list (A-278). The leader's and the followed runner's tags show in every render.
- **Behind the list:** in pl, some drawn figures run behind the floating list, as on desktop (A-189).
- **List expanded:** see A-265.

The signature carries over unchanged: the name rides in the runner's lane, the leader's tag is yellow, the followed runner is ringed.

## Screens and states

States are v3's unless a cell changes them. Every screen keeps the toggles (FR-28) and puts the primary first, in the thumb zone.

**Race screens.** Boards: `pp800-racing-vi`, `pl-racing-vi`, `tp-racing-vi`, `tl-racing-vi`, `w320-racing-vi`.

| Screen | Phone (pp / pl) | Tablet (tp / tl) | Loading · empty · error · success deltas |
|---|---|---|---|
| Ready | List titled "Vạch xuất phát", names in lane order, no ranks (A-190). Actions Bắt đầu đua (primary, focused) and Cuộc đua mới. pl draws 5 of 10, because 10 runners at 0 share 5 rows (Q-33) (`pp800-ready-vi`) | tp: 10 names in two columns; tl as desktop | Loading: faction placeholders until strips load (v3) |
| Countdown | Digits centred at min(40% of race height, 180 px); actions Đếm lại and Dừng đua (`pp800-countdown-en`) | as phone; tl as desktop | Restart after race time 0 is ignored (FR-56) |
| Racing | Lead-change banner at the top of the race, wrapping; on pl it stays left of the list (A-278). Find and follow as icons; Dừng đua. Find opens a bar above the keyboard (A-271) | find field and labelled follow; find-result chip in the top bar (`tl-find60-vi`) | Empty find: nothing. Error: no match, or up to 10 matches listed above the find bar. Success: one match is followed for 3 s (A-288) (`pp640-find60-vi`, `pp640-finfind60-vi`, `pl-finfind60-vi`) |
| FinalStretch | Top-bar clock hides; "Nước rút" panel at the top centre with the enlarged clock (`pp640-finalstretch-vi`) | as phone; tl as desktop | as Racing |
| Finishing | Winner block heads the list; status line shows the finished count; Dừng đua withdrawn; Xem kết quả as primary after 3rd (A-266) (`pp640-finishing-vi`, `pl-finishing-en`) | tp as phone; tl keeps the count chip (`tl-finishing-vi`) | A stop in the deciding step is discarded (FR-41) |
| Stop dialog | `alertdialog`, 12 px from the edges, max 560 px; Tiếp tục đua (focused) above "Dừng, không có người thắng", full width; scrim below the top bar (`pp800-stopdialog-vi`) | centred, 560 px | Escape and the back gesture cancel |
| Verification | Dimmed still with no tags; the referee panel takes the list and band region (pp) or the right 60% (pl); title 28 px; rows of rank, name, time (`pp800-verification-vi`, `-en`, `pl-verification-vi`) | tp as pp; tl as desktop | Time-ran-out variant as v3: **not rendered, unverified**. No controls during the 2.5 s |
| Cancelled | `role="alert"` panel centred over the dimmed still, title wrapping (`pp800-cancelled-vi`, `-en`) | as phone | Within 1 s of the confirm (NFR-16) |

**Flow screens** are one scrolling column (max 720 px) with a sticky action bar: primary first and full width below 600 px wide, right-aligned at 600 px and up (A-276). Boards: `pp800-rules-vi`, `pp800-setup-vi`, `pp800-results-vi`, `w320-setup-en`.

| Screen | Phone | Tablet | Loading · empty · error · success deltas |
|---|---|---|---|
| Rules | Card full width, three statements with icons, credit line; Tiếp tục | card in the 720 px column | static |
| Setup | Presets as a 3×2 radiogroup with a check icon on the selected one; window line (polite); fixed-rules line; rules checkbox on a 44 px row; names textarea at 16 px, min 34% of the height; counter; credit; Chia vai | presets in one row of 6: **not rendered, unverified** | Empty: Chia vai `aria-disabled`, reason under the counter. Error: v2 issue list above the textarea |
| Reveal | Faction bands; cards in 2 columns (3 in pl) with the "Hình tạm" badge; actions Ra vạch xuất phát, find icon, Cuộc đua mới (`pp800-reveal-vi`, `-en`) | 3 columns | Loading as v3 ("Đang chia vai…", "Đang tải nhân vật a/b"): **not rendered**. Find highlights the card for 3 s |
| Podium | pp: places stacked 1, 2, 3; place 1 in signal with the victory sprite at 128 px, places 2 and 3 at 64 px; names and roles wrap. pl: 2-1-3 columns at 96 / 64 px. Confetti `aria-hidden`. Actions Kết quả chung cuộc, Đua lại, Cuộc đua mới (`pp800-podium-vi`, `-en`) | 2-1-3, winner at 192 px | Fewer than 3 runners: as many places as runners (**not rendered**) |
| Final results | Rows of rank, name over role, time; top 3 on plate-2, sticky at 200 runners; DNF last, muted (`pp800-results-vi`) | two columns at 1024 (**not rendered**) | none |
| Standings at stop | As Final results without ranks, distance as a percentage, the "Không phải kết quả" mark; one action, Cuộc đua mới | as phone | **not rendered, unverified** |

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

**Rotation (FR-79, A-287).** Rotation re-lays out the screen without a reload and keeps state, the followed runner, the names and the toggles. The camera cuts. A rotation stays within one class, so rows do not change (A-267).

### String table delta at phone width

| Key | Tiếng Việt | English | Status |
|---|---|---|---|
| `restart_short` | Đếm lại | Restart | new: visible label at phone width; the accessible name stays "Restart countdown" (SC 2.5.3) |
| `close` | Đóng | Close | new: closes the phone find bar (A-271) |
| `finished` | Đã về đích {n} / {N} | Finished {n} / {N} | text unchanged; it is the status line in Finishing (A-266) |
| `fullscreen_unavailable` | (built) | (built) | text unchanged; now also shown in the toast (A-275) |
| `find_selected`, `participants`, `time_left` | (v3) | (v3) | text unchanged; see A-288, A-289 |

There are 0 clipped strings in the 202 renders. Tags are cut at 18 code points on purpose (FR-52).

## Tokens

New or changed tokens only.

| Token | Value |
|---|---|
| bp.phone / phone-landscape | `(max-width: 599.98px), (max-height: 599.98px)` / `(max-height: 599.98px) and (orientation: landscape)` |
| bp.tablet-portrait / tablet-landscape | `(min-width: 600px) and (max-height: 1279.98px) and (orientation: portrait)` / `(min-height: 600px) and (max-width: 1279.98px) and (orientation: landscape)` |
| size.target, size.input-text | 44 px hit area on every class; inputs at 16 px or more |
| space.pad / gap | 8 / 8 px on phones, 16 px on tablets, plus `env(safe-area-inset-*)` |
| bar | 56 pp, 46 pl, 69 tp, 52 tl |
| band | 56 px (pp, tp, tl) |
| prog.strip | 44 pp, 52 tp |
| size.clock / clock-final | 40 pp, 32 pl, 52 tp, 40 tl / 48 phone, 64 tablet; NFR-09's 48 px digits stay a desktop figure (proposed) |
| tag.text | 12 px phone, 14 px tablet; padding 2 x 5 |
| list.row | 26 pp, 20 pl (12 px names), 22 tl, 30 tp; names wrap, never shortened |
| row.count | 5 phone, 10 tablet (A-267) |
| art.scale | pack cell 64 px (0.5x), followed 128 px (1.0x); the phone figure for NFR-15 that A-248 asks for (proposed) |
| scene.pixel / race.sky | 2 px phone, 3 px tablet / 44 px phone, 64 px tablet |
| motion.disclose | 200 ms chevron; a cut under reduced motion |

## Accessibility

Target **WCAG 2.2 AA** at every class in both languages. Colours are v3's. Computed: the dashed fullscreen edge (#C9C3EE on #241B5E) is 8.99:1; the disabled glyph (white at 75% on plate) is 8.98:1.

- **1.4.10 Reflow.** No horizontal scroll and no element outside the viewport in all 202 renders, including 320x640. At 320 px the bars may wrap and NFR-31 does not apply (NG-13); the lowest race area is 32.3% (Finishing with a find, Vietnamese).
- **2.5.8 Target size.** Every button, input and radio is at least 44x44 px, and the checkbox row is 44 px. Icon-only buttons carry `aria-label`. Pressed Follow shows a signal border and a filled centre dot (SC 1.4.1).
- **1.3.4 Orientation.** No lock and no rotate prompt (A-233).
- **Sound-only information (1.1.1, 1.3.3).** See the FR-77 table. Reduced motion does not mute (FR-75).
- **2.4.11 Focus not obscured.** The action bar and the find bar sit above the keyboard (`interactive-widget=resizes-content`, falling back to `visualViewport`); `scroll-padding-bottom` equals the bar height.
- **Names and live regions.** The compact list is an `<ol>` named "Top 10" or "Vạch xuất phát". The disclosure carries `aria-expanded` and `aria-controls` and comes after the list in tab order. The winner block, the finished count and the find result are polite; Cancelled is `role="alert"`.
- **Safe areas (FR-81).** At 800x360 with 47 px side insets and a 21 px home indicator (`pl-finsafe-vi`), nothing clips and every control stays inside. The progress bar shrinks to 109 to 131 px (Ready 109–115, Finishing 127–131), and the race area stays at 70.6%. The canvas bleeds under the insets; text and controls clamp inside them; the viewport meta gains `viewport-fit=cover` (A-244).
- **Vietnamese gate.** Stacked diacritics show unclipped at 12 px tags, 12 to 15 px list names and 18 to 32 px display. Checked by eye on the PNGs.

### Assumptions

| ID | Assumption | Relation |
|---|---|---|
| A-260 | Direction B's system is the direction; no new directions are dealt | within |
| A-261 | Stacked portrait with a single landscape top bar (Chosen direction) | within NFR-31 |
| A-262 | Merged into Tokens (bp.*) | – |
| A-263 | State actions go in the band on pp and tp, and in the top bar on pl; there the top bar is the control band NFR-31 measures. tl keeps desktop placement | adds |
| A-264 | The portrait progress strip counts as neither race area nor control band. On pl the bar has no start or finish words, and its accessible name carries the percentage and the runner count | adds (measurement rule) |
| A-265 | Phone lists (pp and pl) start collapsed after every load, and NFR-31 is judged collapsed. Expanded, the pp list scrolls inside a cap that keeps the race box at 45% or more, but the net race area falls to 39.8% (360x640) and 41.9% (360x800); the pl list overlays the race (59.7%). NFR-31 is not met while the host has the list expanded. The pl collapse rests on NFR-31's parenthesis, since the delta restates FR-17's collapse for phone portrait only (the same family as the delta's Q-30) | **departs** while expanded; Q-35 |
| A-266 | On phones and tablets the Finishing winner card is the list's header block. The finished count is the status line, except on tl | departs from v3's separate card |
| A-267 | Track row = lane mod 5 on phones and lane mod 10 on tablets; only a resize across the class boundary changes it | within FR-16, A-143 |
| A-268 | Merged into Tokens (art.scale) | – |
| A-269 | NFR-19 to NFR-21 keep v3's thresholds at phone sizes; a build run must prove them | proposes |
| A-270 | Merged into Tokens (size.clock) | – |
| A-271 | Phone find: an icon opens a find bar pinned above the keyboard; Đóng closes it and returns focus | adds |
| A-272 | Merged into Accessibility (2.5.8) | – |
| A-273 | Merged into Screens and states (Toggles) | – |
| A-274 | No visible "not yet unlocked" sound state (A-231) | within |
| A-275 | Touch has no hover title, so a tap on the disabled fullscreen toggle shows the reason | adds |
| A-276 | Flow screens use a scrolling column and a sticky action bar | adds |
| A-277 | Merged into the string table (`restart_short`) | – |
| A-278 | The banner, the FinalStretch panel and a floating list are obstacles in the tag hide rule; the leader's and the followed runner's tags move clear of them | within FR-52, FR-61 |
| A-279 | Merged into the Key and the Measured table | – |
| A-280 | FR-80's "each with its floating name tag" (and A-247's "10 tagged" for tablet portrait) is read as subject to FR-52's hide rule. Counted over the race states only (Racing, with and without a find and with the stop dialog open; FinalStretch; Finishing, with and without a find), in both languages, list collapsed, renders with fewer tags than drawn figures: 360x640 6/12, 360x800 4/12, 800x360 12/14, 768x1024 12/12, 1024x768 10/12. Ranges: pp 2–5 tags of 3–5 drawn; pl 5–8 of 8–10; tp 6–9 of 9–10; tl 7–9 of 9–10. In Ready and Countdown, tags equal drawn in every class | **departs** in every class; Q-32 |
| A-281 | Merged into Accessibility (safe areas) | – |
| A-282 | Merged into Accessibility (1.4.10) | – |
| A-283 | Under reduced motion, the disclosure, list expansion and rotation re-layout are cuts | within SC 2.3.3 |
| A-284 | tl is re-laid out, not scaled: scaling the 1280 stage by 0.8 would give 35 px targets (computed) | within NFR-18 |
| A-285 | tp shows the full Top 10 because it fits (58.0% at worst) | within NFR-31 |
| A-286 | Merged into `design-log-entry.md` | – |
| A-287 | No rotate prompt; the camera cuts on rotation | within FR-79, A-233 |
| A-288 | On phones the find result has no visible chip: the outlined list row, the ring and the tag carry it, and `find_selected` goes to a live region. The phone pin is the followed triangle without a name | departs from v3 at phone width; Q-34 |
| A-289 | On phones the visible clock label and runner count are dropped and kept as accessible names. Tablets show the count beside "Xuất phát" | departs; Q-34 |

### Design record

- Direction: B · Làn bơi adapted (brownfield); layout strategy 1.
- Signature: unchanged.
- Floor: pass on the rendered states. Every check came back clean (0 horizontal scroll, clipped strings, small targets, small inputs, tag collisions or hidden tags), and reduced motion is specified. NFR-31 with the list expanded: A-265.
- Reflexes kept: the yellow brand plate, as in v3.
- Finish: tabular figures, a focus ring per surface, radius per nesting level and safe areas, yes; scrollbars, not specified.
- Material still needed: a real phone (Q-28); emulation is layout evidence only (A-245).
- Open trade-offs: (Medium) thin margins (see Measured); (Medium) A-288, A-289; (Low) the states marked "not rendered, unverified" above; (Low) one frame per state, so motion was not seen.
- Status: DONE, proposed.

### Open questions

- **Q-32 (tags).** FR-80 (each drawn character tagged on pp) and A-247 (10 tagged on tp) clash with FR-52's hide rule (counts in A-280). Should FR-80 and A-247 say "subject to FR-52" for every class, or should fewer figures be drawn when tags would collide? Recommended: add "subject to FR-52".
- **Q-33 (pl rows).** Five rows in phone landscape draw 5 of 10 at the start line (8 to 10 while racing). Ten rows in the 270 px of track (314 px race less the 44 px sky) would be 27 px each, giving cells of about 32 px (0.25x, below NFR-15's 0.5x floor; computed). Accept 5 rows? Recommended: accept.
- **Q-34 (visible strings).** On phones, "Thời gian còn lại", "{n} người tham gia" and the find-result chip are not visible (A-288, A-289). Does that meet FR-78? Recommended: accept, because each fact stays visible in another form.
- **Q-35 (expanded list).** Is NFR-31 judged with the list collapsed (phone portrait and phone landscape lists start collapsed, the default after each load), accepting that it is not met while the host expands the list (figures in A-265)? Recommended: yes, collapsed. Not blocking.
