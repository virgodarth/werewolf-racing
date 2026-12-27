# Design spec: WI-20261223-02, the Happy New Year theme

2026-12-23 · Design check of requirements version 14 (`../../wi-20261223-02/requirements-delta.md`, accepted by Virgo at P2 with Q-160 to Q-165) · Base: `main` at 8f6256a · Canvas: spec-first, with a code-drawn board (`ny-board.html`, SVG and HTML, no image file) rendered by Playwright. Unattended run: every choice is an assumption, A-650 to A-672. Date wording follows the delta's FR-211 and is not restated here.

Files beside this spec:

| Path | What it is |
|---|---|
| `ny-board.html` | The board. `?d=A\|B\|C&v=race\|course\|cast\|setup&lang=en\|vi&rm=1&err=1\|retry`. Mockup code, not application code |
| `tools/shoot.mjs` | Renders the 20 shots below and prints where the Deal button ends |
| `tools/contrast.py`, `tools/contrast-report.txt` | WCAG contrast of every New Year scene colour against the tag plate (at 92%), the arch chip and the greeting chip, or their rim; CIEDE2000 distance from the signal yellow; red share of each burst colour. 0 failures |
| `design-deal-log.json` | The sibling's deal log with this deal appended |
| `design-log-entry.md` | The design log entry for this step |
| `shots/` | `{A,B,C}-race-en.png` (finish, S5), `{A,B,C}-course-en.png` (S1 to S5), `{A,B,C}-cast.png` (silhouettes), `{A,B,C}-setup-en.png`, `{A,B,C}-setup-error-vi.png`; for A also `A-race-vi.png`, `A-race-still-en.png` (reduced motion), `A-setup-vi.png`, `A-setup-error-en.png`, `A-setup-retrying-en.png` |

## Design need

Under the New Year theme the race should read as one night that holds both New Years, Western midnight and Tết giao thừa (G-20), in Virgo's own direction: "festive ceremonial warmth against crisp winter midnight darkness", gold, crimson and jade on dark silhouettes. The design check (delta §6, "Design check needed") must settle four things: the landscape composition, which setting carries which props (A-640), the burst colours against the tags, and the mount scale on the contact sheet. This step also fixes how the theme reads on Setup, Podium and Results, and the Setup notice for CR-02 (FR-232).

Who looks at it: a host at an event, driving Setup on a laptop mirrored to a big screen, and a room watching the arena from a distance. The landscape is a backdrop. It must never compete with 200 runners, their name tags, the leader's signal yellow or the panels.

Constraints from the delta that shape every direction:

- Code-drawn on the scenery graphics, below sprites, tags, chips and panels, outside the track rows (FR-229, NFR-106: 0 image files).
- 15 switchable parts (FR-227), and a fixed cut order if the frame floor is missed (FR-222): (1) fireworks at most 3 on screen, (2) mist, (3) drum stage, mortar crates, braziers, wish tree, (4) market stalls and koi pond, (5) clocktower or bell pavilion.
- Fireworks in the sky band only, at most 6 on screen, from burst index, world position and wall-clock phase; fully open and still under reduced motion (FR-223, NFR-108); no flash hazard by WCAG 2.2 SC 2.3.1's area rule (NFR-109).
- Every scene colour, burst colours included: tag, chip and mark plates or their rim at 3:1 or better; nothing within CIEDE2000 10 of `#FFD23F` (NFR-107).
- Screens get the greeting line only: no button wording and no screen décor (A-626, NG-76). The midnight clock shows no running digits (A-636).
- The stage geometry as shipped, in stage px: top bar 0 to 48, sky band 48 to 133, strip to the fence at 248, track 261 to 619, foreground 619 to 656, bottom band 656 to 720; ranked list x 1053 to 1269 from y 56; lead banner centred from y 56, up to 620 px wide; arch chip row at y 74.67; version 13's finish greeting chip at y 128 to 146.

Material inventory. Real: Virgo's brief and answers, the shipped stage and its five settings (Village square, Rice fields, Riverbank, Bamboo forest, Lantern festival), the tokens in `src/styles/tokens.css`, `themes.ts`, `scene.ts`, FR-232's notice wording. Pictured: every shape on the boards is drawn by `ny-board.html`. Absent: the concept sheets and the real sprites (the cast is rough silhouettes, labelled so), the real app with a New Year entry (the boards are a drawn stage, not the live build). Names in the shots are sample data.

## Directions considered

**The rut.** A New Year skin usually ships gold-and-black glitter, confetti over everything and a ticking countdown, or for Tết, red and gold on every surface with a lì xì in each corner. The opposite rut is one greeting banner and nothing else. The first fights the runners and the leader's yellow, and the ticking digits would compete with the race clock (A-636). The second ignores "All of it".

**Seven candidates** from the users' world (a Vietnamese event room, giao thừa in a Vietnamese town, the Western midnight countdown), ranked and dealt by `scripts/deal.py` (log: `design-deal-log.json`):

1. Phố giao thừa: one town at midnight, Tết streets along the course, the Western midnight at the finish. **Lead**
2. Bến sông pháo hoa: a riverside of wet stone, every burst mirrored in water. **Dealt**
3. Hai nửa đêm: the course crosses from Western midnight at the start to Tết at the finish
4. Đèn trời: sky lanterns instead of fireworks
5. Chợ hoa Tết: the night flower market along the whole fence
6. Tranh Đông Hồ đêm: the landscape as a night woodblock print. **Wildcard**
7. Mặt đồng hồ: the course as a clock dial, the finish at midnight

All three share the same parts (FR-227), the same runners and tags, the same Setup notice, and the same safe-colour rule (A-659). They differ in sky, ground, finish dressing, placement and how the bursts look.

### A, Phố giao thừa (lead)

The runners cross one village on the evening of giao thừa. Tết fills the road (lanterns, stalls, blossom trees, braziers, the koi pond), and at the finish, in the lantern-festival town, both New Years meet at midnight: a clocktower whose hands close on 12, a champagne coupe tower, the Goat of Đinh Mùi, and the densest fireworks. Shots: `shots/A-race-en.png`, `shots/A-course-en.png`, `shots/A-cast.png`, `shots/A-setup-en.png`.

- **Sky and fireworks.** Indigo bands `#0B0E2A`, `#10143A`, `#171C4A` (luminance at most 0.015), sparse stars, the moon at (236, 76), r 16, as Christmas places it. Bursts are 12 rays of 3 sparks, 2 × 2 px each, radius 14 to 24. Density rises along the course: at most 1 on screen in S1, 2 in S2 to S4, 6 in S5. Colours: gold `#EBA94A`, crimson `#C8323A`, jade `#4FCB95`, silver `#E6E9F5`, with white inner sparks.
- **Ground.** Frost and wet stone (A-638). The track is light moonlit slate `#A6AEC6` and `#A0A8C0`, with frost specks `#C8D0E4` and short sheen streaks `#C0C8DC`. The strip behind the fence is darker plaza stone `#3A4066` with frost `#AEB6D2`. The foreground is a frosted curb `#5A6286` with pots of hoa mai and hoa đào every 150 px.
- **Placement** (A-651): see the course table under Chosen direction.
- **Greeting banner and finish arch.** The finish is a cổng chào: two crimson pillars, a crimson-deep board with gold edges, two large lanterns. The FINISH chip is unchanged. The greeting chip is version 13's, on plate `#8E1F2A`. Track banners at 25% and 75% use the same board colours with a lantern at each end in place of version 13's bows.
- **Clock and champagne.** The clocktower stands at arch x + 125 with a dial at midnight and a "2027" sign. The coupe tower sits at arch x + 76 and the Goat at arch x − 173.
- **Mist.** A low band over the strip, just above the fence (y 232 to 248): two stacked translucent bands, composite at most 26% at the core (30% in S3).
- **Name tags.** As shipped, plate at 92% with the 1 px rim. Every scene colour passes A-659.
- **Risk.** It is the busiest at the finish, where the runners bunch, and the clocktower adds a new tall shape into the sky band.

### B, Bến sông pháo hoa (dealt)

The night is wet. A stone quay runs behind the fence with a canal below it that mirrors the lantern strings, and the foreground strip is a dark water mirror (`#0F2238`) where every burst drops a vertical streak of its colour. The finish has a bronze bell pavilion, the midnight dial on its gable, instead of a clocktower, and a wet-stone gate with bronze lanterns. The sky is teal-navy (`#081426` to `#122640`), and the track is cool slate (`#A2B0C4`, `#9AA8BC`). Its greeting banners and chips are A's crimson-deep plate on stone boards. Mist is A's band in blue-white `#BFD0E2`. The midnight dial sits on the bell pavilion's gable with the "2027" sign under the bell, and the champagne stands on the quay. Tags pass the same colour rule (B's weakest pair is 3.09:1). Placement: stalls and puddles in S1, flooded paddies mirroring bursts in S2, the koi bridge and mist in S3, pines, drum and wish tree in S4, the bell pavilion, champagne, Goat and crates in S5. Shots: `shots/B-race-en.png`, `shots/B-course-en.png`, `shots/B-cast.png`, `shots/B-setup-en.png`. Risk: the water mirror is a 16th landscape part that FR-227 does not list, so it needs a requirements change and its own switch. The reflections add drawing to the fireworks part, and in the shot the quay crowds the strip props.

### C, Tranh Đông Hồ đêm (wildcard)

The landscape becomes a night woodblock print. The sky is one flat ink `#15131C` with gold dots for stars, and every prop is a flat shape with a 1 px gold cut line on its top edge. The fireworks are chrysanthemum stamps that print in three steps (half, full, gone), with no glow and no fade. The gate is flat ink with a crimson roof. Placement keeps A's logic but swaps the S2 wish tree for a printed koi motif and moves the wish tree to S4. The greeting chips and banners are flat crimson with gold cut lines, mist is three thin paper-white lines at 35%, the clock and champagne are flat shapes in the same idiom, and tags pass the same colour rule (C's weakest pair is 3.15:1). Shots: `shots/C-race-en.png`, `shots/C-course-en.png`, `shots/C-cast.png`, `shots/C-setup-en.png`. Risk: the flat style fights the detailed pixel-art sprites, the Western clocktower and champagne look foreign in the idiom, and a woodblock motif can drift toward a known print (BR-41). The darker track (`#6E6878`) also lowers the runners' contrast.

## Chosen direction (cite the A-nn)

**A, Phố giao thừa** (A-650). It is the dealt lead, and in this unattended run the lead is built. It is also the only direction that uses exactly FR-227's 15 parts with no new part, it keeps Christmas's moon position and version 13's chip mechanics, and it tells "both in one theme" as a story the room can read: the road is Tết, and the finish is midnight.

Runners-up, one line each:
- B, Bến sông pháo hoa: the most atmospheric night and the best second pick, but its water mirror needs a 16th part and a requirements change.
- C, Tranh Đông Hồ đêm: the boldest and the cheapest to draw, but the flat print clashes with the pixel-art runners, and Western midnight sits awkwardly in a Vietnamese woodblock idiom.

Direction fidelity: the hi-fi shots show every element of A's plan: indigo sky, moon, bursts rising toward the finish, lantern strings, mortar crates, mai and đào trees with envelopes, the Goat, the cổng chào with lanterns, the FINISH chip and the greeting chip, the clocktower at midnight with "2027", the champagne tower, low mist, frosted wet-stone track, the potted foreground, and the four sample runners with tags.

### Course placement (A-651, reworks A-640)

A-640 put Western props in S4 and S5. The shipped S4 is a bamboo forest, so a Western plaza there would read as a mistake. In A every Tết part runs along S1 to S5, and every Western part (clocktower, midnight clock, champagne) stands only at the finish, in S5. Props stand on the tall-prop layer, one every 240 px at offset 180 (Christmas's prop cells), with the kind from a hash of the cell over the setting's list. Tops stay at y 192 or lower, except the lantern strings, which hang from S5's poles and S1's eaves, and the clocktower.

| Setting | Parts (switch) | Fireworks on screen | Board |
|---|---|---|---|
| S1 Village square | lanterns on the house eaves, market stalls, đào trees with red envelopes | at most 1 | `A-course-en.png` row 1 |
| S2 Rice fields | sky-lantern braziers on the dikes, frosted pines, wish tree with tags | at most 2 | row 2 |
| S3 Riverbank | koi pond with arched stone bridge (one per 1280 px), mai trees, mist strongest here | at most 2 | row 3 |
| S4 Bamboo forest | drum stage, firework mortar crates, frosted pines | at most 2 | row 4 |
| S5 Lantern festival | lantern strings between the shipped poles, mai and đào trees with envelopes, firework mortar crates; by the finish only: clocktower with the midnight clock and "2027", champagne, the Goat | at most 6 | row 5, `A-race-en.png` |

Mist (all settings, A-661) and the greeting (track banners, arch, screens) are not tied to a setting. Parts drawn here that are not named in FR-227 each belong to one of its 15 switches, so Virgo can keep or cut them at the gate (A-672): the cổng chào pillars, board and lanterns belong to `greeting`; the potted mai and đào in the foreground to the blossom trees; the crimson and gold fence ties to `lanterns`. The S5 lantern poles are the shipped S5 scenery and stay in every theme.

### Arena layout at the finish (stage px; ×1.5 at 1080p)

- **Finish arch dressing** (replaces version 12's `arch` garland, which is off under New Year): pillars 6 × 180 at arch x ± 43 in `ny.crimson`, gold caps 10 × 4; board 112 × 20 from y 66.7 in `ny.crimson-deep` with 2 px `ny.gold` edges; two lanterns at arch x ± 36, y 96 to 112. The FINISH chip stays at `ARCH_TOP`. The greeting chip stays at y 128 to 146 (version 13, FR-224), on plate `ny.chip`. Measured widths with 6 px padding: 89.3 px EN, 112.4 px VI.
- **Track banners** (version 13 boards, 128 × 13.3 at `ARCH_TOP`): board `ny.crimson-deep`, edge `ny.gold`, a lantern of 6 × 8 at each top corner in place of the bow. The VI chip leaves 7.8 px of board each side. The version 13 hide rule is unchanged.
- **Clocktower** (part "clocktower or bell pavilion"): centre at arch x + 125, 34 wide, roof apex y 84, base on the fence line 248, lit slits `ny.glow`. Its left edge (arch x + 108) clears the greeting chip (arch x + 56 at most) by 52 px and the champagne by 6 px. On screen at the finish it sits between the lead banner's widest span (x 950) and the ranked list (x 1053). When the camera moves it can pass under the list, which is a panel (accepted, as version 13 accepts the sleigh).
- **Midnight clock** (part "midnight clock and champagne", A-666): a dial of r 11 with a 2 px `ny.gold` ring, 12 tick marks, both hands on 12, a crimson hub, and the "2027" sign (34 × 12, `ny.paper` on `ny.crimson-deep`) under the tower's top. No digits run. If step 5 of the cut order removes the clocktower, the dial and sign stand alone on a 2 px post beside the champagne table, top at y 192.
- **Champagne**: a draped table 32 × 10 centred at arch x + 76 (bottles reach x + 52 to + 102, clear of the right pillar at + 46), a 4-tier coupe tower to 27 px, and two bottles in `ny.jade-deep` with gold foil.
- **Goat** (Đinh Mùi, A-632): 26 × 26 with the horns, sitting, `ny.goat` with gold horns and a crimson scarf, at arch x − 173. It is not a runner: it stands behind the fence, uses no plate colour and no `#FFD23F`, and at 26 px is 0.4 of a 64 px runner's height.
- **Season data** (FR-212, A-643): the "2027" sign and the Goat are drawn only when the season row holds them.

### Fireworks rule (A-652, A-653)

- Burst cells sit every 256 px on the far layer, so at most 6 centres fall inside the 1280 px view widened by a burst radius each side (1,328 px). Which cells burst is a fixed pattern, not a probability: S1 bursts on cells with `k mod 6 = 0` (at most 1 in view, since 6 cells span 1,536 px), S2 to S4 on `k mod 6` in {0, 3} (at most 2), S5 on every cell (at most 6). Cut step 1 keeps only even cells, so at most 3 show anywhere (FR-222). The board's six bursts are placed by hand to show this maximum.
- Each burst runs on a 4.0 s cycle offset by `hash(k)`: ring 0.3 s (radius 0.6r, 2 sparks a ray), open 0.6 s, fade 0.9 s (sparks at 45% opacity, drooping 1.5 px per spark step), then 2.2 s dark. Phase comes from the wall clock, as the snow's does (BR-15, BR-16).
- Centre y is chosen so the burst stays inside the sky band: y − r ≥ 50 and y + r ≤ 131. Keep-out: no burst centre within r + 8 px of an arch board, a track banner board or a greeting chip.
- **Reduced motion**: every burst that the cell rule shows is drawn fully open, in place, every frame (`A-race-still-en.png`). Nothing fades, blinks or moves, and mist stands still, so two frames 1 s apart are identical (NFR-108).
- **Flash safety** (NFR-109): a fully open burst lights 12 × 3 × 4 + 9 = 153 px. A 341 × 256 window can hold parts of at most 3 bursts (centres 256 px apart, radius ≤ 24), so at most 459 px change in it, 2.1% of the 21,824 px a flash needs. The sky colour never changes with a burst. No burst colour reaches the saturated-red share 0.8 (crimson 0.65). No combination can count as a flash. The 60 s capture still runs at the landscape gate.
- **Cost**: at most 6 × 37 = 222 rectangles a frame (3 × 37 after cut step 1), about what Christmas's 200 flakes cost today.

### Cut order applied to A (FR-222)

| Step | What switches off in A | What stays |
|---|---|---|
| 1 | Fireworks capped at 3 on screen (even cells only) | Sky, moon, stars |
| 2 | Mist | |
| 3 | Drum stage (S4), mortar crates (S4, S5), braziers (S2), wish tree (S2) | Pines, lanterns, blossoms |
| 4 | Market stalls (S1), koi pond and bridge (S3) | |
| 5 | Clocktower | Midnight clock on its post, champagne, the Goat, the greeting |

### Sample outfits (rough silhouettes, `A-cast.png`, A-662, A-663)

Drawn on the 128 px cell as a 32 × 32 grid of 4 px, feet on y = 120, with rows 0 to 7 empty: the highest pixel, the mask or crown, starts at y 8.

| Sample | Family or kind | Shape | Fit |
|---|---|---|---|
| Seer (Village) | Eastern festival | Vermilion robe to the shin, ink sash and collar, gold-thread dots and hem, carved mask pushed up on the head (FR-214), jade pendant, crimson tassel at the hip; aura of 3 paper lanterns | 112 px wide with the aura |
| Alpha Wolf (Werewolf) | Western gala | Midnight velvet coat with a brass trim line and buttons, starlight cape behind, gold hourglass monocle, a champagne saber held forward with a crimson ribbon | Saber tip at x 124 |
| Villager (kit role) | Kit, A-630 | Own colours kept; red khăn vấn with a gold band (headwear), gold coin necklace with a jade bead (neck), sparkler wand (held, never in the signature-prop hand), lantern pet at the feet | Pet from x 4 |
| Shadow King (leader) | Mounted | Kirin in jade with gold mane, horn and hooves, a crimson saddle cloth, smoke trailing behind; rider at 0.75 of height, crown and cape kept | 116 px wide, rider's face at 1× is 5 × 5 grid cells |

On the contact sheet (FR-220) the mounted rider's face is 20 × 20 px at 1×, which A-631 expects to read. The pilot proves it (RK-83).

## Screens and states (loading, empty, error, success per screen)

New Year adds two things to the screens: the greeting line (A-625, FR-224), and on Setup only, the CR-02 notice (FR-232). There is no décor, and no wording changes (A-626). Picking Normal or Christmas swaps the greeting in the same frame. Normal shows none.

**Setup (`A-setup-en.png`, `A-setup-vi.png`, `A-setup-error-en.png`, `A-setup-error-vi.png`, `A-setup-retrying-en.png`)**

| Part | Place (stage px) | Notes |
|---|---|---|
| Greeting line | Header band, right edge at x 1248, vertically centred (A-655) | Barlow Condensed 700, 24 px, `ny.greet` `#F1EBD4`. With no setup décor under New Year, it takes the podium's right-edge position. The VI title ends near x 346, so more than 700 px stays free |
| Theme picker | Unchanged | The third option is "Happy New Year" / "Chúc Mừng Năm Mới". The box may widen (NFR-100 masks `#setup-theme`) |
| CR-02 notice | For any picked theme with an art folder (Christmas too, FR-232), not only New Year. Inside the setup form, directly under the Theme row, full form width (628 px, x 36 to 664), above the prizes line (A-656) | The shipped `.notice` row layout with the `.panel-error` colours: 2 px `#9E1B12` border on `#FFF1EE`, a code-drawn warning triangle (aria-hidden), the FR-232 text in 15 px Be Vietnam Pro 600, and the button "Try again" / "Thử lại" as `.btn-secondary.small` (44 px high). The EN text wraps to 2 lines and the VI text fits on 1; the block is 68 px high in both (44 px button, 20 px padding, 4 px border) |
| Names box | Height 170, or 110 while the notice shows (A-656) | Keeps Deal inside the form: Deal's bottom is at y 645 with the notice, 627 without, against the form's bottom at 670 (measured on the board) |

Setup states:

| State | Greeting line | CR-02 notice |
|---|---|---|
| loading | Shown from first paint, since the picker already holds New Year | Hidden while the theme's `index.json` is in flight and through FR-232's one retry after 2 s. The host can still deal; runners whose strips aren't loaded show their normal look (FR-174) |
| empty (0 names) | Shown | Unaffected: it depends only on the index load. Deal stays disabled with its reason, as shipped |
| error | Shown | After the retry fails: the notice appears with `role="alert"` and is read once. Focus doesn't move. Pressing Try again turns the button into "Trying again…" / "Đang thử lại…" with `aria-disabled="true"` (A-657, two new strings). If that fails, the button returns and the notice text is re-inserted so it is announced again. Picking another theme removes the notice and fetches that theme's index (Normal has none to fetch). A roster error panel, when present, stays above at the top of the form. Both can show, and Deal is disabled by the roster error anyway |
| success | Shown | Absent. After a successful Try again the notice is removed. If focus was on its button, it moves to the Theme select, so it never falls to the body |

**Podium**

| Part | Place | Notes |
|---|---|---|
| Greeting line | Title row, right edge at x 1248, top 22 (version 13) | `ny.greet`, Barlow Condensed 700 24 px. The confetti falls over it as over the title. No décor band under New Year (A-626) |

| State | Behaviour |
|---|---|
| loading | Strips still arriving (tinted placeholder): greeting unchanged |
| empty | 1 or 2 places: greeting unchanged |
| error | CR-02 fallback (normal sprites), a failed strip, or a random pick: greeting unchanged. It follows the theme pick, not the load |
| success | The winner's block, poses and confetti are unchanged, and focus lands on Final results |

**Results**

| State | Behaviour |
|---|---|
| loading | None (renders from the finished snapshot). Greeting shows at once |
| empty | Not reachable (at least 1 row) |
| error | None on this screen. Sprite fallback has no effect here |
| success | Greeting at the title row's right (x 1248, top 22), list and buttons unchanged. Focus lands on Race again |

**Arena**

| State | Behaviour |
|---|---|
| loading | Scenery draws at once (code-drawn, no fetch). Runner strips still loading show the tinted placeholder, as shipped |
| empty | Not reachable (at least 1 runner) |
| error | CR-02 fallback: runners in their normal look. The New Year landscape still draws, since it needs no files |
| success | As `A-race-en.png`. Under reduced motion as `A-race-still-en.png`. In VI as `A-race-vi.png` ("ĐÍCH", "Chúc Mừng Năm Mới") |

## Tokens

DTCG-style names. The build puts the arena values in the New Year entry of `themes.ts` (palettes, colours, decoration colours, FR-228) and the screen values in CSS under the theme's data attribute. Normal and Christmas define none of them. Every value below passes A-659 (`tools/contrast-report.txt`).

| Token | A (chosen) | B | C | Use |
|---|---|---|---|---|
| `ny.sky` (3 bands) | `#0B0E2A` `#10143A` `#171C4A` | `#081426` `#0C1C33` `#122640` | `#15131C` | Sky band, all 5 settings |
| `ny.star` | `#E9E6F5` | `#DCE8F2` | `#E0A548` | Stars |
| `ny.moon` / `ny.moon-shade` | `#F1EBD4` / `#D6CFB4` | `#EEF2F6` / `#C9D3DD` | `#EDE4D0` / `#C9BFA8` | Moon |
| `ny.far` (2) | `#2B2F55` `#20244A` | `#24344E` `#1A2840` | `#221E2C` `#1B1824` | Far layers |
| `ny.strip` / `ny.strip-frost` | `#3A4066` / `#AEB6D2` | `#2E3E58` / `#A8B8CE` | `#26222F` / `#E0A548` | Strip ground behind the fence |
| `ny.fence` | `#4A3226` | `#3E3A3A` | `#15131C` | Fence |
| `ny.track` (2) | `#A6AEC6` `#A0A8C0` | `#A2B0C4` `#9AA8BC` | `#6E6878` `#676170` | Track rows |
| `ny.lane-line` | `#B9C2D8` | `#AEBBD0` | `#BDB6C8` | Lane lines |
| `ny.frost` / `ny.sheen` | `#C8D0E4` / `#C0C8DC` | `#C4D0E0` / `#BCCADA` | `#E0A548` / none | Frost specks, wet-stone sheen |
| `ny.fore` | `#5A6286` | `#233248` | `#221E2C` | Foreground strip |
| `ny.water` | none | `#0F2238` | none | B's canal and mirror |
| `ny.pond` | `#1A2244` | uses `ny.water` | `#1A2244` | Koi pond |
| `ny.mist` | `#C9CCE6`, two bands, composite ≤ 26% (S3 30%) | `#BFD0E2` | `#EDE4D0` lines at 35% | Mist |
| `ny.crimson` / `ny.crimson-deep` | `#C8323A` / `#8E1F2A` | same | same | Lanterns, pillars, envelopes, table / boards, year sign |
| `ny.gold` | `#E0A548` (ΔE 13.6 from `#FFD23F`) | same | same | Edges, caps, horns, coupes |
| `ny.jade` / `ny.jade-deep` | `#4FCB95` / `#1E6B52` | same | same | Accents / pines, bottles |
| `ny.glow` | `#F2A54A` (version 13's window colour) | same | same | Lantern light, lit windows, braziers |
| `ny.dao` / `ny.mai` | `#F2A0B8` / `#F0A33A` | same | same | Hoa đào, hoa mai |
| `ny.bronze` / `ny.wood` | `#7A5226` / `#6A4430` | `#7A5226` / `#5A4030` | `#7A5226` / `#5A3A2A` | Braziers, bell / trunks, stalls, crates |
| `ny.stone` / `ny.paper` / `ny.ink` | `#545B80` / `#EFE6D2` / `#16121E` | `#4A5A74` / `#EAE6DA` / `#101822` | `#3A3546` / `#EDE4D0` / `#15131C` | Tower, bridge / dial, scrolls / cords |
| `ny.goat` | `#E8E2D2` | same | `#EDE4D0` | The Goat |
| `ny.burst` (4) | `#EBA94A` `#C8323A` `#4FCB95` `#E6E9F5`, white inner sparks | same | `#E0A548` `#C8323A` `#4FCB95` `#EDE4D0` | Fireworks |
| `ny.chip` | `#8E1F2A`, white text, `#C9C3EE` rim | same | same | Greeting chips (track banners, arch) |
| `ny.greet` | `#F1EBD4` | `#EEF2F6` | `#EDE4D0` | Screen greeting line on the plate |
| `type.greeting-line` | Barlow Condensed 700, 24 stage px, line 1.15 | same | same | Setup, podium, results |
| `type.greeting-chip` | Barlow Condensed 700, 13.33 / 18 | same | same | Arena greeting chips |
| CR-02 notice | Existing tokens only: `--color-error` `#9E1B12`, `--color-error-bg` `#FFF1EE`, `--radius-card`, `.btn-secondary.small`; disabled `--color-disabled-bg` / `--color-disabled-text` | same | same | Setup notice |

The first palette draft failed the plate-or-rim rule on mid-tone colours in all three directions, such as the slate track `#7D86A4`, jade `#2FA37A`, gold `#D9A441`, crimson burst `#E0453A` and bronze. It also had burst gold `#E8B04A` only 10.3 from the signal. The values above replace them (A-658 to A-660).

## Accessibility (WCAG 2.2 AA target and notes)

Target: WCAG 2.2 AA on Setup, Podium, Results and the arena.

- **Contrast, arena (SC 1.4.11, NFR-107).** Every scene colour of each direction was checked against the tag plate at 92% over that colour, the arch chip `#8E3B2E` and the greeting chip `#8E1F2A`, each with the `#C9C3EE` rim: 0 failures (`tools/contrast-report.txt`). The rule that makes this hold is A-659: every scene colour has relative luminance at most 0.157 (the rim side passes) or at least 0.37 (the plate side passes). The weakest pairs in A are 3.15:1 (crimson and the crimson burst, rim side; track `#A0A8C0`, plate side). In B the weakest is 3.09:1, track `#9AA8BC`. Every gold is at least 13.5 from `#FFD23F` in CIEDE2000. Sprite colours (outfits, kit, mounts) are held to NFR-107's strip rule at the sprite gate, not here.
- **Tags against bursts.** Bursts live in the sky band (y 48 to 133). Name tags sit below it (row-0 tags float no higher than about y 210), so a tag never overlaps a burst. The colour rule above covers the case anyway. The chips that do sit in the sky band (FINISH, greeting) are kept clear by the keep-out (A-653). The ranked list and lead banner are 92% plate panels over the sky.
- **Text.** Screen greeting line `#F1EBD4` on the plate: 12.61:1. White on the greeting chip: 8.83:1. White on the 92% tag plate over the A track: 13.14:1. Notice text `#9E1B12` on `#FFF1EE`: 7.28:1. Try again `#241B5E` on white: 15.07:1. Trying again `#3D3754` on `#E6E3EF`: 8.86:1. "2027" `#EFE6D2` on `#8E1F2A`: 7.11:1. The notice border on the setup ground: 6.03:1 (SC 1.4.11).
- **Flash (SC 2.3.1, NFR-109) and motion (SC 2.3.3, FR-223).** No flash possible by area (see Fireworks rule): at most 459 px of a 21,824 px threshold, no sky brightening, no saturated red. Under reduced motion bursts are fully open and still, and mist is still. Nothing on the screens moves.
- **Status and errors (SC 4.1.3, 3.3.1).** The CR-02 notice is `role="alert"` and states the result in words: runners show their normal look. Its warning icon is `aria-hidden` and the text carries the meaning, so colour is not the only cue (SC 1.4.1). Try again is a real `<button>` whose accessible name is its visible text (SC 2.5.3). While retrying it uses `aria-disabled`, not `disabled`, so it stays focusable.
- **Focus (SC 2.4.11) and target size (SC 2.5.8).** The notice pushes content down within the form and covers nothing. Try again is 44 px high. Deal stays inside the form's visible area (bottom at 645 of 670), so it never needs scrolling to reach.
- **Non-text and reading order (SC 1.1.1, 1.3.2).** The landscape is canvas scenery with no text, except the chips, which the shipped overlay already handles. The greeting line is one `<p lang>` after the h1, read once.
- **Vietnamese gate.** The display face (Barlow Condensed 700) and the text face (Be Vietnam Pro 400 and 600) are loaded with their Vietnamese subsets on the boards. "Chúc Mừng Năm Mới" renders without clipped marks in the 24 px header line and the 13.33 px chip (`A-race-vi.png`, `A-setup-vi.png`). So do "Không tải được hình chủ đề: nhân vật hiện dáng thường." and "Thử lại" (`A-setup-error-vi.png`). "ĐÍCH" is the shipped string. No new string is set in all caps.
- **Not official, not copied (BR-41).** Every shape is original code. No Ultimate Deluxe illustration, none of the 16 reference-sheet characters, no brand label. The kirin, mask and Goat are generic. The setup credit is unchanged.

**Known trade-offs.**
- The boards draw the stage from code, not the live build. The settings' far layers are simplified, so the build must re-check the exact pixels at the landscape gate (FR-230).
- Setup is a drawn mock with the shipped CSS values, not the live screen. Deal's position (645) is measured on the mock.
- Podium and Results have no New Year shots. They show only the greeting line in version 13's place, and version 13's shots apply.
- The flash figure is computed from the burst geometry. The 60 s capture of NFR-109 has not been run.
- Frame cost is estimated from rectangle counts, not measured. The pilot measures it (FR-221).

**Design record**
- Direction: A, Phố giao thừa (lead; picked unattended, A-650)
- Signature: the finish where both New Years meet: cổng chào, clocktower at midnight, champagne, the Goat, under the densest fireworks
- Floor: pass (contrast 0 failures, states for 4 screens, tokens, no invented facts; sample names marked)
- Reflexes kept: none
- Finish: Vietnamese gate yes; 1080p shots no (stage px, ×1.5)
- Material still needed: the pilot's real sprites and a live render of the New Year entry
- Open trade-offs: drawn stage rather than live build (Medium); no podium or results shots (Low); flash and frame figures computed, not measured (Medium)
- Status: DONE (budget: 1 look, 1 fix batch, 1 review, 1 confirm)

### Assumptions

| ID | Assumption |
|---|---|
| A-650 | Direction A, Phố giao thừa, is the pick: the dealt lead, built in an unattended run, and the only direction that needs no new part |
| A-651 | Placement reworks A-640: Tết parts along S1 to S5, Western parts (clocktower, midnight clock, champagne) only at the finish, because the shipped S4 is a bamboo forest; see the course table |
| A-652 | Burst geometry and timing: 12 × 3 sparks of 2 px, r 14 to 24, cells every 256 px with a fixed per-setting pattern (at most 1 / 2 / 2 / 2 / 6 on screen), even cells only at cut step 1, a 4.0 s cycle (0.3 / 0.6 / 0.9 / 2.2 s) |
| A-653 | No burst centre within r + 8 px of an arch board, track banner board or greeting chip; computed from world position |
| A-654 | The New Year greeting chips (track banners, arch) use plate `#8E1F2A`, white text and the rim; the banner boards use crimson deep and gold with corner lanterns in place of version 13's bows |
| A-655 | With no setup décor under New Year, the setup greeting line takes the right-edge position x 1248 that version 13 uses on podium and results |
| A-656 | The CR-02 notice sits in the setup form under the Theme row, and the names box shrinks from 170 to 110 px while it shows, so Deal stays in view |
| A-657 | Retrying shows "Trying again…" / "Đang thử lại…" with `aria-disabled` (two new strings, not in FR-232); after a successful retry the notice is removed and focus on its button moves to the Theme select |
| A-658 | "Frost and wet stone" reads as light moonlit slate on the track (luminance ≥ 0.37) and dark stone only in the strip and foreground, so the tags keep 3:1 |
| A-659 | Every New Year scene colour has relative luminance ≤ 0.157 or ≥ 0.37 |
| A-660 | Scenery gold is `#E0A548` and burst gold `#EBA94A`, both at least 13.5 from `#FFD23F` |
| A-661 | Mist is two translucent bands over the strip (y 232 to 248), never over the track rows, drifting with the far layer and still under reduced motion |
| A-662 | The Western gala sample is a wolf (Werewolf faction, Q-161 (a)); the Eastern sample a human (Village). Silhouettes are rough and do not prejudge the concept sheets |
| A-663 | The mounted sample is a kirin with the rider at 0.75 height; the cloud carriage is not drawn on the board |
| A-664 | The race view shows the finish in S5, the busiest view; S1 to S4 are shown as placement rows, not full race views |
| A-665 | Podium and Results under New Year are version 13's layout with the greeting line only, so no new shots are drawn |
| A-666 | If cut step 5 removes the clocktower, the midnight clock stands alone on a post beside the champagne, so the "midnight clock and champagne" part keeps working |
| A-667 | The burst colours are gold, crimson, jade and silver, from Virgo's "gold, crimson, and jade" plus the moonlight silver |
| A-668 | Track banners keep version 13's 128 px board; the VI chip (112.4 px) leaves 7.8 px each side |
| A-669 | The FINISH and greeting chips keep version 13's positions; the New Year arch dressing fits around them |
| A-670 | Setup's music select shows a shipped track (North Pole GP), since New Year adds no music (NG-73) |
| A-672 | The arch dressing belongs to the `greeting` switch, the foreground pots to the blossom trees, and the fence ties to `lanterns`; nothing outside FR-227's 15 parts is drawn |
| A-671 | B's water mirror would need a 16th switch in FR-227; that is why B is not chosen, not a defect of B's look |
