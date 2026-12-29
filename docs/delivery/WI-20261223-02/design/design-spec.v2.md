# Design spec: WI-20261223-02, the Happy New Year theme (revision 2: Chợ Tết)

2026-12-23 · Revision 2 of the design check, against requirements version 14 revision 2 (`../../wi-20261223-02/requirements-delta.md`, §0 lists the changes; accepted at P2 subject to its observer) · Base: `main` at 8f6256a · Canvas: spec-first, with a board (`ny-board-v2.html`, canvas and HTML) rendered by Playwright. Revision 1 (directions A, B and C) is kept as `design-spec.v1.md` with its observer record `design-spec.observer.v1.md`. Unattended run: every choice I made is an assumption, A-760 to A-784.

Files beside this spec:

| Path | What it is |
|---|---|
| `reference/virgo-tet-market-mockup.webp` | Virgo's mockup, the target, UI included |
| `reference/virgo-tet-market-plate.webp` | His clean plate, a style reference only (FR-265). Never shipped, never an edit base, never traced |
| `reference/tet-adventure-prompt.md` | His art prompt, verbatim |
| `ny-board-v2.html` | The board. `?v=race&scene=s1\|finish&lang=en\|vi&rm=1`, `?v=ui`, `?v=layers`, `?v=celebrate`, `?v=setup&err=1\|2\|both`. Mockup code, not application code. **The race views paint the plate as a stand-in for the four layers, labelled on every shot**; everything else is drawn by code |
| `tools/shoot-v2.mjs`, `tools/shoot-v2-output.txt` | Renders the 14 `shots/v2-*.png` and prints what it measured: the tag-band share on the stand-in, the banner size, where Deal ends |
| `tools/contrast-v2.py`, `tools/contrast-v2-report.txt` | NFR-134 for every colour New Year adds in code; text pairs of the race UI. 0 failures |
| `tools/sample-mockup.mjs` | Samples the mockup's colours that seeded the tokens |
| `shots/v2-*.png` | `v2-race-s1-{en,vi}`, `v2-race-finish-dusk-{en,vi}`, `v2-race-finish-still-en`, `v2-ui-states-{en,vi}`, `v2-layers`, `v2-celebrate`, `v2-setup-{en,vi}`, `v2-setup-errors-{en,vi}`, `v2-setup-scenery-en` |

## Design need

Under New Year the race runs through an animated Tết market at sunset, as in Virgo's mockup: Vietnamese Tết dress on the runners, painted image layers made with agent-sprite-forge, more animation ("base on it, generate to make more animation on game"), and a New Year race UI (G-20, revision 2). Normal and Christmas stay exactly as they are (NFR-100, NFR-101, NFR-136).

This revision must settle:
- the four-layer Chợ Tết composition at 1280 × 720 with parallax, and how S2 to S5 vary at M2 (at M1 all five use the Chợ Tết layers, Q-186);
- the anchors and timing of the seven animations Virgo kept and the three built but off (Q-180), the lion-dance lane on the race clock, the finish fireworks at dusk (Q-187), the lì xì and petal burst, and the celebrate clip on the podium (Q-188);
- the New Year race UI (NƯỚC RÚT panel, lead-change banner, Top 10) in EN and VI, the Setup greeting and the two Setup notices;
- tokens from the mockup, with the prompt's Golden Yellow moved away from the signal yellow (NFR-134), and name tags at 3:1 or better against the warm layers;
- guidance for the forge layer prompts.

Who looks at it: a host at an event, on a laptop mirrored to a big screen, and a room watching from a distance. The scenery is a warm, busy backdrop. The runners, their tags, the leader's signal yellow and the panels must stay the loudest things on screen.

Facts that shape it:
- The mockup's geometry matches the shipped stage. Scaled to 1280 wide, its fence bottom sits at y 244 to 261, its track runs to about y 618, and its flower strip sits from 619 to 656. Its top bar, find bar and timeline are today's UI (A-750).
- The mockup's sky is thin: rooftops reach y 50 to 85 almost everywhere. At the finish, the NƯỚC RÚT panel (x 535 to 745) and the Top 10 (x 1053 to 1269) also cover the sky band. Fireworks need room the plate does not have (A-762).
- The mockup's clock digits (`#F9D02F`) and its Top 10 title are the shipped signal colour, unchanged. The prompt's Golden Yellow `#FFCA3A` is ΔE 2.7 from the signal and is not used.

Material inventory. Real: the mockup, the plate, the prompt, Virgo's answers, the shipped stage and strings. Pictured: the plate as a stand-in for the layers (labelled), code-drawn rough runners in Tết dress, the lion dance, the burst, the fireworks and the UI. Absent: the real forge layers and animation sheets, the real sets. Names in the shots are sample data.

## Directions considered

**Decided by Virgo, not dealt.** On 2026-12-23 Virgo replaced the dealt directions with his own mockup: "Replace A with the mockup" (A-760). There was no deal this round. The rut of revision 1 (gold-and-black glitter, or red-and-gold everywhere) is answered by his market at sunset.

The direction now:
- **Chợ Tết at sunset (Virgo's mockup).** A Vietnamese Tết market seen side-on: ochre plaster houses with terracotta roofs and teal shutters, red lanterns on strings, a peach tree and a mai tree, striped stall awnings, kumquat pots, a cheering crowd behind a wooden fence, a terracotta track with ivory lanes, and a flower strip with bánh chưng and watermelons. The race UI is today's, with the NƯỚC RÚT panel, the banner and the Top 10 dressed in navy, gold and blossoms.

Retired, one line each:
- A, Phố giao thừa (night village with a midnight finish): replaced by the mockup; its night sky, clocktower, champagne and mist are non-goals now (NG-90).
- B, Bến sông pháo hoa (water mirror): retired with A; the riverside survives only as the S3 subject at M2.
- C, Tranh Đông Hồ đêm (woodblock print): retired; Đông Hồ survives only as pattern inspiration in the prompt.

## Chosen direction (cite the A-nn)

**Chợ Tết at sunset, decided by Virgo** ("Replace A with the mockup", 2026-12-23; recorded as A-760). The sections below turn the mockup into layers, anchors, timings and UI that the build and the forge can follow.

### Composition: four layers at 1280 × 720 (A-761, `shots/v2-layers.png`)

All values in stage px (×1.5 at 1080p). The track, lane lines, arches, bridge and markers stay code-drawn (FR-263).

| Layer | Stage y | 1080p height (NFR-131 cap) | Content | Parallax (A-740) | Alpha |
|---|---|---|---|---|---|
| Far | 48 to 196 | 222 (432) | Sunset sky, distant roofs and gables. S1 and S5 come as a pair: a **sky** image (48 to 196) and a **roofs** image, so fireworks can sit between them (A-755). The roofline keeps y 48 to 112 clear over at least 60% of the width (A-762) | 0.25 | Roofs image transparent above the roofline |
| Mid | 96 to 248 | 228 (324) | House fronts, shutters, stall frames, tree trunks, flower and kumquat pots. Leaves the crowd strip (y 196 to 246) as a flat shadowed wall so the crowd sprites read in front of it. Carries no fence, lantern bodies, sun, swaying canopies or awnings: those are separate sprites (A-745) | 0.6 | Transparent above the rooflines |
| Fence | 218.3 to 261 | 64 (64) | The wooden fence. Bottom edge on the track's top edge at y 261 (FR-263) | 1.0 | Transparent between the rails |
| Near | 619 to 656 | 56 (56) | Grass and flowers (peach pink, mai), bánh chưng and watermelons | 1.0 | Opaque |

Each layer tiles seamlessly within its setting, up to 2,731 stage px wide (4,096 px at 1080p). The 4% setting blends cross-fade the layers (A-740). The sun is fixed on the stage at (640, 84), r 22, above the far roofline. It is a sprite, not tiled.

Draw order, back to front, as FR-262. In S2 to S4: far, then sun and clouds. In S1 and S5: far sky, the dusk tint when that setting is the last one, sun and clouds, fireworks, then far roofs. Then, in every setting: mid, lanterns, branches, awnings, crowd, lion dance, fence, track and lane lines, petals and sparkles, finish burst, runners, near, then tags, chips and panels. The sun's anchor sits above the highest roofline (FR-262), so the roofs never cover it, and fireworks show in front of the sky and sun.

### Settings at M1 and M2 (A-744)

| Setting | Header name VI / EN (FR-268) | M1, 30 Dec | M2, 4 Feb: own four layers |
|---|---|---|---|
| S1 | Chợ Tết / Tết market | Its own layers, as the mockup | Same |
| S2 | Chợ hoa / Flower market | Chợ Tết layers, own header name | Peach, mai and kumquat pots on tiered stands, flower carts, fewer stalls; far as one image |
| S3 | Bến sông / Riverside | Chợ Tết layers | River in the mid layer behind a low bank, a bamboo bridge, flower boats; crowd on the bank; far as one image |
| S4 | Làng quê / Village fields | Chợ Tết layers | Rice fields and bamboo groves, terracotta houses spaced out, a thinner crowd; far as one image |
| S5 | Phố đèn lồng / Lantern street | Chợ Tết layers, with the dusk tint and fireworks | Lantern-lined eaves, the densest crowd at the finish; far as a sky and roofs pair, dusk and fireworks |

Each M2 setting gets its own anchor list (`anchors.json`), approved with its layers (FR-262).

### Animations: anchors and timing

Seven on at M1 (Q-180), three built but off, plus the finish fireworks on their own switch. Phases come from wall-clock time and the index, except the lion dance (race clock) and the finish burst (`finishedCount`) (FR-280, BR-50). Anchor y values are for S1. Other settings carry their own lists.

| Part (FR) | M1 | Anchor | Timing and motion | Reduced motion | Cut step (FR-283) |
|---|---|---|---|---|---|
| Crowd (FR-270) | on | Groups of 3 to 5 villagers, 48 to 64 px wide, feet at y 246 (hidden by the fence), every 56 to 72 px of the mid layer, ≤ 24 on screen | 6-frame cheer and flag loop at 125 ms a frame. Group k starts on frame (2k mod 6), so 3 phases (A-770) | Frame 0 | 7 (gate) |
| Lanterns (FR-271) | on | Pivot at the cord top, y 112 to 150, ≤ 30 on screen | Angle = 6° · sin(2π t / P + φ), P = 2, 3 or 4 s by hash(k), φ by hash (A-771) | Upright | 9 (gate) |
| Petals (FR-272) | on | Spawn across y 48 to 640, over the scenery and track, under runners | ≤ 120, 2 or 3 px, two-thirds peach `#FFADBD`, one third `ny.gold`; fall 14 to 30 px/s, sway ±6 px over 3 s, wrap at y 640 (A-772) | Fixed places | 5 halved; 6 off (gate) |
| Sun and clouds (FR-276) | on | Sun at (640, 84); ≤ 6 clouds at y 52 to 84 | Sun alpha 0.85 to 1.0 over 6 s; clouds drift 4 to 8 px/s plus parallax 0.1 (A-773) | Fixed | 4 |
| Lion dance (FR-277) | on | Lane at the fence: feet at y 258, behind the fence, in front of the crowd. The fence art's top rail is at y 232, so the top 29 px of the troupe (y 203 to 232: the lân's head and back, the drummer's head) show above it. Troupe 110 × 55 px: lân 85 and drummer 22 (A-774). The lead-change banner (y 192 to 231) can cover the troupe while it crosses the centre; the banner is transient, so this is accepted | Stage x = −110 + 1,390 · (e − s) / 10 s for a pass starting at elapsed s = 8 + 40k, only if s + 10 ≤ the clock. 8-frame loop at 100 ms. Ignores the camera | World x = finish − 520, frame 0 (A-774) | 8 (gate) |
| UI animate-in (FR-278) | on | NƯỚC RÚT panel and lead-change banner | Panel: scale 0.92 to 1 and opacity 0 to 1. Banner: translateY −12 px to 0 and opacity 0 to 1. Both 300 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)` (A-767), within NFR-137's 400 ms | Appear at rest | 11 (gate) |
| Finish burst (FR-279) | on | Origin at the finish arch x, y 250 | Once, at the first frame with `finishedCount` ≥ 1: 40 lì xì (6 × 8 px, `ny.red` with a gold band) and 20 petals (3 px). Speed 60 to 160 px/s at 27° to 153° upward, gravity 220 px/s², a 2-frame flip on the lì xì, fade over the last 0.3 s of 1.5 s (A-775) | Still scatter, positions at t 0.6 s, for 1.5 s | Not cut |
| Sparkles (FR-273) | off | Sky band y 52 to 128 | ≤ 40 gold 2 px dots drifting up 4 px/s, constant alpha (no blink) | Fixed | 1 |
| Branches (FR-274) | off | Pivot at each canopy's fork (peach, mai, kumquat), ≤ 12 | ±3° over 4 s | Upright | 2 |
| Awnings (FR-275) | off | Awning sprites at y 150 to 166, ≤ 8 | 4-frame flutter at 150 ms, offset per stall | Frame 0 | 3 |
| Finish fireworks (FR-285) | on | Last setting only, between the sky and roofs images, centres at y 70 to 104, so a burst of r ≤ 20 stays below the top bar (48) | Cells every 336 px on the far layer, scrolling with it at parallax 0.25, so at most 4 centres in the 1,328 px view. Cell k's phase is offset by hash(k) mod 4,000 ms. 12 rays × 3 sparks of 2 × 2 px, r 14 to 20, on a 4.0 s cycle (ring 0.3, open 0.6, fade 0.9, dark 2.2 s). Gold `#EBA94A`, crimson `#C8323A`, jade `#4FCB95`, silver `#E6E9F5` (A-763) | Open and still | 10 (gate) |

Sprites that are off stay drawn at rest (branches upright, awnings on frame 0). Sparkles that are off are not drawn (A-777). The cut steps are FR-283's: 1 to 5 automatic, 6 to 11 only with Virgo's quoted approval at a gate, and step 12 (far and mid layers scrolled as one) after them, also only with his quoted approval. If step 12 still misses, the choice goes to Virgo.

**Dusk at the finish (A-764).** In the last setting the far **sky** image gets a code-drawn gradient of `ny.dusk` `#2A1A5E`, 40% at y 48 down to 15% at y 196 (A-755's 40% cap). The tint sits directly over the sky image and under the sun, clouds, fireworks and roofs (FR-262). It fades in across the 4% blend into that setting. The roofs, mid layer, crowd, track and runners are not tinted, so they keep their warm light. Where the last setting falls back to the Normal scenery, the fireworks stay off (FR-285).

**Flash.** A burst lights at most 153 px. A 341 × 256 window holds parts of at most 2 bursts (centres 336 px apart, r ≤ 20), so at most 306 px change in it, 1.4% of the 21,824 px a flash needs (NFR-139). The tint never changes with a burst. The crimson burst's red share is 0.65, below 0.8. The burst and the petals cover far less than a window.

**Board findings, on the stand-in.** In `v2-race-finish-dusk-*.png` only 2 of the 4 bursts show: the plate's roofs fill the sky, and the panel and the Top 10 cover the rest. This is why A-762 asks for a clear sky over 60% of the last setting's far layer.

### Celebrate clip on the podium (FR-286, `shots/v2-celebrate.png`)

8 frames in the 1024 × 128 strip, at 100 ms, looped on the podium where `victory` plays today (A-769):

| Frame | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Pose | Crouch (squash) | Rise | Stretch | Apex, arms up | Cheer hold | Fall | Land (squash) | Settle |
| Rise (fraction of the rise r) | 0 | 0.25 | 0.75 | 1 | 1 | 0.5 | 0 | 0 |
| Height (squash, feet fixed on y 120) | ×0.94 | ×1 | ×1 | ×1 | ×1 | ×1 | ×0.94 | ×0.98 |

The rise r is min(12, headroom − 8) px, where headroom is the role's empty rows above its highest pixel, so rows 0 to 7 stay empty. Where that gives under 4 px, FR-286's floor applies: r = 4 px with the rig scaled to the factor that makes room, never below 0.90 (A-768). The squash frames shorten the figure toward its feet, which stay on y = 120. On the board's kit role (12 px of headroom) r = 4 px, and a pixel check finds 0 frames touching rows 0 to 7 (`shoot-v2-output.txt`, `rowsBreached 0`). Each role keeps its own outfit, extra and proportions (FR-261). Mounted roles cheer from the mount: the rider's arms rise and the mount stays planted.

### New Year race UI (FR-281, FR-282; `shots/v2-ui-states-{en,vi}.png`)

Same data, text and timing as Normal, from the existing overlay state. CSS and inline SVG only. Under Normal and Christmas these pieces render exactly as today (NFR-136).

| Piece | Today | Under New Year |
|---|---|---|
| FinalStretch panel | Plate, `--radius-card`, label 22.67 px uppercase, clock 80 px signal, at top 52, centred | Same box and type; a 2 px `ny.gold` border; a peach blossom corner (inline SVG 52 × 46) overhanging the top-left by 14 px and a mai corner overhanging the bottom-right by 14 px, each positioned by its own box; 22 px gold fret corners inside the padding, top-right and bottom-left. Label "NƯỚC RÚT" / "FINAL STRETCH" |
| Lead-change banner | Plate, 2 px signal border, 800 20 px, top 56 | Plate, 2 px `ny.gold` border, same type and wrap rule, at **top 192**, centred under the panel's place, whether or not the panel shows (A-765). It covers only the crowd strip and ends at about y 231, above the track (261). "{name} vươn lên dẫn đầu" / "{name} takes the lead" |
| Top 10 | Plate at 92%, 216 px wide, top 56, right 11 | Same width and rows; a 2 px `ny.gold` border inside the box, radius 10; the bottom padding grows from 8 to 26 px so the corners never cover a row. A peach corner (36 × 32) overhangs the bottom-left by 8 px, and a mai corner (36 × 32) the top-right by 8 px, within the list's 11 px right margin (A-766). Title and rank numbers stay signal, row text white |

Measured on the board: the banner is 254 × 39 px in EN and 275 × 39 in VI for "Người chạy 139". With a 40-code-point name it fits within the 620 px maximum in both languages and would wrap rather than be cut (NFR-137). At 375 × 812 the stage is letterboxed at the same proportions, so it fits there too.

### Generation guidance for the forge layer prompts (FR-262, FR-264 to FR-266, BR-41, BR-51, BR-52)

- **Inputs.** The setting's subject (A-744), the layer band and size from the composition table, the anchor list to leave space for, and the plate attached **as a style reference only** (A-751). Never use img2img, inpainting or an edit on the plate or the mockup, and never prompt for their composition. Each prompt describes its own street.
- **Style words.** "Pixel art, 2D side view, Vietnamese Tết market at golden-hour sunset, ochre plaster shophouses with terracotta tile roofs and teal wooden shutters, red paper lantern strings, peach blossom (hoa đào) and yellow apricot blossom (hoa mai), kumquat pots, striped stall awnings, bánh chưng and watermelons, warm light, clean 1 px dark-brown outline `#603B32`, limited palette, flat colour with soft cel shading, crisp pixels, seamless horizontal tile."
- **Per layer.** Far: sky gradient from violet to peach with a few clouds, distant gables, no sun (it is a sprite). For S1 and S5, two images: the sky alone, then the roofs on a transparent sky, keeping y 48 to 112 clear over 60% of the width. Mid: house fronts and stalls on a transparent sky, the crowd strip as a shadowed wall, no people, no fence, no lantern bodies (strings only), no awning canvas, no tree canopies that sway (trunks only). Fence: the fence alone on transparency. Near: flowers, bánh chưng and watermelons on grass.
- **Size.** Generate at 2× and downscale to the caps (A-742).
- **Negative prompt.** Virgo's, plus the layer rules: "photorealism, 3D rendering, realistic anatomy, dark atmosphere, horror, dull colours, excessive details, sharp angular shapes, inconsistent art styles, cluttered UI, heavy textures, cyberpunk, generic pan-Asian architecture, pagodas, torii gates, Chinese or Japanese signage, inaccurate Vietnamese costumes, watermarks, signatures, blurry assets, text, letters, numbers, UI elements, characters or animals in the layer, chibi figures, neon, night sky, darkening dusk-purple sky" (the golden-hour sunset of the style words stays; the dusk is a code tint, A-764, never painted).
- **Painted text.** None, except "Chúc Mừng Năm Mới" and "Tết" on banners and signs. Virgo checks those letter by letter at the background gate (FR-266, A-743), and any other legible text is painted out before the gate. The safer route is a blank red banner plus the code-drawn greeting.
- **Colours.** Keep large flat areas out of the luminance band that defeats the tag rim and plate (0.157 to 0.175 for tags). Keep the crowd strip and fence band either dark (wood, shadow) or clearly light (plaster), so tags pass on at least 99% of the tag band (NFR-134). Golds are judged at the gate. A gold may come close to the signal in a layer, since layers never sit behind a runner.
- **Provenance.** Each output's `provenance.json` names the image model, the prompt's sha256, the date, and that the plate was a style reference only (FR-264, BR-52).
- **Budget.** At most 88 calls for the 22 layer files (20 layers plus the sky and roofs split of S1 and S5) and 40 for the animation sheets (A-749).

**Animation sheets and single sprites** (A-745, A-749, §4a bytes; A-784). The layers' style words for rendering only (pixel art, outline `#603B32`, limited palette, cel shading, crisp pixels); the scene words (street, houses, stalls) are left out, so each sheet shows only its subject on transparency. The layers' negatives apply, except "characters or animals in the layer", plus the rules below. Every sheet is a horizontal strip of equal cells on transparency, generated at 2× and downscaled. Sizes are in stage px, ×1.5 at 1080p.

| Asset | Cell (stage px) | Frames | Facing and anchor | Prompt subject | Extra negatives | Bytes (§4a) |
|---|---|---|---|---|---|---|
| Crowd groups | 64 × 48 (3 to 5 villagers) | 6, looping, at 125 ms | Facing the track (front three-quarter); anchor bottom centre on the feet line, y 246 | Generic Vietnamese villagers in Tết dress (áo dài, áo bà ba, nón lá, children), cheering, waving blank red pennants or lì xì; none is a role or a runner (A-753) | Flags with text or emblems, logos, a recognisable person | ≤ 300,000 B for the variants |
| Lion dance troupe | 110 × 55 | 8, looping, at 100 ms | Facing right (race direction); anchor bottom centre at y 258 | Vietnamese múa lân: a red, gold and jade lân head with fur fringe and a mirror, two dancers under a cloth body with trousers showing; a drummer with a trống on a strap | Chinese dragon, long dragon body on poles, Japanese shishi | ≤ 150,000 B |
| Awnings | 48 × 16 | 4, at 150 ms | Front; anchor top centre on the stall frame | Red and white striped canvas awning edge, scalloped, fluttering | Text on the awning | ≤ 60,000 B |
| Lanterns | 16 × 22 | 1 (code sways it) | Pivot at top centre | Round red paper lantern with gold caps and a tassel | Characters on the lantern | ≤ 40,000 B |
| Branch canopies | Up to 80 × 70 | 1 (code sways it) | Pivot at the fork, bottom centre | Peach-blossom canopy, hoa mai canopy, kumquat canopy | | ≤ 150,000 B |
| Sun, clouds | Sun 44 × 44; 3 clouds 60 × 18 | 1 each | Sun at its centre; clouds at their centre | Soft sunset sun disc with a pixel halo; peach-pink pixel clouds | | ≤ 60,000 B |
| Petals, lì xì, sparkles | Petal 3 × 3, lì xì 6 × 8, sparkle 2 × 2 | 1 (lì xì 2-frame flip) | Centre | Peach and mai petals; red envelope with a gold band, blank | Text on the envelope | ≤ 35,000 B together |

## Screens and states (loading, empty, error, success per screen)

What New Year changes on the screens: the greeting line on Setup, Podium and Results; the two Setup notices; the race UI dressing in the arena; and the celebrate clip on the podium. Normal and Christmas keep every screen as it is today.

**Setup** (`v2-setup-{en,vi}.png`, `v2-setup-errors-{en,vi}.png`, `v2-setup-scenery-en.png`)

| Part | Place | Notes |
|---|---|---|
| Greeting line | Header, right edge x 1248 | Barlow Condensed 700 24 px, `ny.ivory` `#FFF2D5` (A-779), 13.57:1 on the plate |
| CR-02 notice (FR-232) | Under the Theme row, as revision 1 (A-656, A-657) | `.notice` layout in the `.panel-error` colours, warning icon, "Theme pictures could not load: runners show their normal look." / "Không tải được hình chủ đề: nhân vật hiện dáng thường.", and the "Try again" / "Thử lại" button; `role="alert"`. It applies to any theme with an art folder |
| Scenery notice (FR-284) | Under the CR-02 notice when both show | Same style with 6 px vertical padding (one line, 38 px), no button: the system has already retried once (A-776). "Some New Year scenery could not load: a simpler scene shows instead." / "Không tải được một phần cảnh Tết: cảnh đơn giản hơn sẽ hiện thay." |
| Names box | 170 px; 110 with the CR-02 notice; 130 with the scenery notice; 85 (3 lines) with both (A-776) | Deal ends at y 627, 643, 633 and 664 against the form's 670 (measured) |

| State | Greeting | Notices |
|---|---|---|
| loading | Shown from first paint | None. Layers and sheets fetch behind Setup (FR-269), with no spinner. Deal and Start never wait (FR-284) |
| empty (0 names) | Shown | Independent of names; Deal disabled with its reason, as shipped |
| error | Shown | CR-02 notice after the index retry fails; scenery notice after any layer, anchor list or sheet fails its retry; both can show, CR-02 first. Each is announced once by `role="alert"` and focus does not move |
| success | Shown | None |

**Arena (race)** (`v2-race-s1-{en,vi}.png`, `v2-race-finish-dusk-{en,vi}.png`, `v2-race-finish-still-en.png`)

| State | Behaviour |
|---|---|
| loading | A setting not yet decoded when the camera reaches it shows the FR-267 fallback there: the S1 layers, or if S1 is not ready, the Normal code-drawn scenery with the New Year track colours and only petals, lion dance, UI animate-in and the finish burst on (fireworks off, FR-285). As soon as the setting is decoded it replaces the fallback with a 300 ms cross-fade, or at once under reduced motion (A-781). Runner strips still loading show the tinted placeholder, as shipped |
| empty | Not reachable (at least 1 runner) |
| error | A failed layer or anchor list uses the same fallback; a failed animation sheet leaves that animation off (FR-284). CR-02 fallback: runners in their normal look; the scenery is unaffected |
| success | As the shots: S1 mid-race with the crowd, lanterns, petals, the lion dance and the banner; the finish at dusk with fireworks, the NƯỚC RÚT panel, the burst and the greeting chip. Reduced motion as `v2-race-finish-still-en.png` |

**Race UI pieces** (`v2-ui-states-{en,vi}.png`)

| State | Panel, banner, Top 10 |
|---|---|
| loading | Not applicable: they render from the overlay state, with no fetch |
| empty | Top 10 with fewer than 10 runners lists them all, as today. The banner shows only on a lead change, the panel only in the final stretch, as today |
| error | None of their own; with the scenery fallback they render the same |
| success | Panel and banner animate in (300 ms), or appear at rest under reduced motion |

**Podium**

| State | Behaviour |
|---|---|
| loading | Today's `victory` clip plays while the celebrate strip (≤ 4,000 B, at most 3 requests, NFR-104) loads; celebrate starts from frame 0 when it is ready (A-783). Greeting line at the title row, right edge x 1248, top 22 |
| empty | 1 or 2 places: celebrate plays for those runners |
| error | A celebrate strip that fails keeps `victory` for that runner (A-783); a CR-02 fallback runner shows its normal clips. Greeting unchanged |
| success | Podium runners play celebrate; reduced motion follows today's `victory` rule. Confetti and the winner's block unchanged; focus lands on Final results |

**Results**

| State | Behaviour |
|---|---|
| loading | None (renders from the finished snapshot); greeting shows at once |
| empty | Not reachable (at least 1 row) |
| error | None on this screen |
| success | Greeting at the title row's right (x 1248, top 22); list and buttons unchanged; focus on Race again |

## Tokens

DTCG-style names. Seeded from the mockup (`tools/sample-mockup.mjs`) and the prompt's palette, and checked by `tools/contrast-v2.py`. The build puts the arena values in the New Year theme entry and the UI values in CSS under the theme's data attribute (A-748). Normal and Christmas define none of them.

| Token | Value | Source | Use |
|---|---|---|---|
| `ny.gold` | `#F4A93A` | Prompt Golden Yellow `#FFCA3A` (ΔE 2.7 from the signal), shifted to ΔE 13.4 | UI borders, fret corners, mai blossoms, lì xì band |
| `ny.gold-dark` | `#E8902A` | | Mai corner shading |
| `ny.peach` / `ny.peach-dark` | `#FFADBD` / `#F27A9A` | Prompt Peach Pink | Blossom corners, petals, burst petals |
| `ny.red` | `#E63946` | Prompt Festive Red | Lì xì |
| `ny.ivory` | `#FFF2D5` | Prompt Warm Ivory | Lane lines, Setup greeting line |
| `ny.outline` | `#603B32` | Prompt Outline Brown | Blossom stems; the layers' outline colour (guidance) |
| `ny.track` (2) | `#C8704F`, `#C06A4A` | Mockup `#DB7B50`, darkened for the tag rule (A-741) | Track rows |
| `ny.track-speck` | `#B5603F` | | Track texture |
| `ny.dusk` | `#2A1A5E`, 40% to 15% | | Tint on the far sky image of the last setting |
| `ny.burst` (4) | `#EBA94A`, `#C8323A`, `#4FCB95`, `#E6E9F5` | Revision 1 | Finish fireworks |
| `ny.chip` | `#8E1F2A`, white text, `#C9C3EE` rim | Revision 1 | Greeting chips on the track banners and the arch |
| `type.greeting-line` | Barlow Condensed 700, 24 px | Version 13 | Setup, podium, results |
| `size.corner` | Panel 52 × 46, overhang 14; Top 10 36 × 32, overhang 8; fret 22 × 22 inside | | Panel and Top 10 corners |
| `motion.ui-in` | 300 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`, scale 0.92 or translateY −12 px | | Animate-in |

The mockup's leader tag, clock digits and Top 10 title are the shipped signal `#FFD23F`. They are not New Year colours and stay as they are. The UI plate stays `--color-plate` `#241B5E` (the mockup's navy samples `#1C1152` to `#281463` are that plate, rendered and compressed).

## Accessibility (WCAG 2.2 AA target and notes)

Target: WCAG 2.2 AA on Setup, the arena, Podium and Results.

- **Tags against the warm layers (SC 1.4.11, NFR-134).**
  - Track colours: the 92% tag plate or the rim reaches 3.88, 3.61 and 3.14:1 on the two track colours and the speck. The lane line reaches 11.02:1. The leader's tag passes by its better side: 4.22:1 on the track.
  - Layers, measured on the stand-in plate: 98.10% of tag-band pixels (y 150 to 261) pass at S1, and 97.94% at the dusk finish (`tools/shoot-v2-output.txt`). That is under NFR-134's 99%. The real layers must do better, which is why the guidance keeps the crowd and fence band out of the mid-luminance trap, and the background gate measures it (A-778).
- **Signal distance (NFR-134).** Every colour New Year adds in code is at least ΔE 13.4 from `#FFD23F` (`tools/contrast-v2-report.txt`, 0 failures).
- **Text (SC 1.4.3).** Panel label 15.07:1. Clock 10.44:1 (shipped). Banner 15.07:1. Top 10 rows on the 92% plate over the track 13.84:1. Top 10 title over a plaster wall 9.21:1. Greeting chip 8.83:1. Setup greeting 13.57:1. Notice text 7.28:1. The gold border reaches 7.59:1 against the plate. Against a plaster wall it is 1.03:1, so the plate behind it carries the panel's edge.
- **Flash (SC 2.3.1, NFR-139).** At most 306 px change in any 341 × 256 window (1.4% of a flash), with no sky brightening and no saturated red. The 60 s capture runs at the gate.
- **Motion (SC 2.3.3, FR-280, NFR-108).** Reduced motion stills every part as FR-280 lists. The animate-in takes 300 ms, and appears at rest under reduced motion.
- **SC 2.2.2 (known limit).** The decorative loops (crowd, lanterns, petals, clouds, lion dance) start on their own and run longer than 5 s, and the page offers no control to pause them. Stop race ends the race rather than pausing it, and reduced motion is an OS setting. I record this as a limit rather than a pass. A later item could add a "still scenery" toggle; this item adds none, because the requirements give no such control.
- **Status (SC 4.1.3).** Both Setup notices use `role="alert"` with words that state the result. The banner keeps today's live announcement. The decoration is `aria-hidden` canvas.
- **Name in label, target size, focus (SC 2.5.3, 2.5.8, 2.4.11).** Try again is a real 44 px button. The panel, banner and Top 10 have no new controls. The corners are `aria-hidden` and `pointer-events: none`. The panel's overhang by 14 px into open stage. The Top 10's overhang by 8 px, within its 11 px margin, and cover no row (`v2-race-s1-*.png`).
- **Vietnamese gate.** Barlow Condensed and Be Vietnam Pro load with their Vietnamese subsets on the board. "NƯỚC RÚT" (uppercase Ư and Ú), "Người chạy 139 vươn lên dẫn đầu", "Chúc Mừng Năm Mới", "Chợ Tết" and both Setup notices render without clipping in the VI shots. Painted text in the layers is held to FR-266.
- **Not official, not copied (BR-41, FR-265).** The board uses the plate only as a labelled stand-in. Every runner, the lion dance and the UI ornaments are original code drawings. No role is called official.

**Known trade-offs.**
- The race shots use the plate as a stand-in for the layers, so the contrast share and the fireworks room are measured on the stand-in, not the real layers (Medium).
- The runners are rough silhouettes; costumes come from the concept sheets (Low).
- Podium and Results have no shots: the greeting line follows version 13, and the celebrate clip is shown on its own board (Low).
- Frame costs are §4a budgets, not measured (the pilot measures them) (Medium).
- SC 2.2.2: there is no in-page pause for the decorative loops (Medium).

**Design record**
- Direction: Chợ Tết at sunset, Virgo's mockup (decided by Virgo, A-760)
- Signature: the cheering market behind the fence with the lion dance passing on the race clock, then dusk and fireworks at the finish
- Floor: pass for code colours, states, tokens; the tag-band share on the stand-in is 98.1% against a 99% target, carried to the background gate (A-778)
- Reflexes kept: none
- Finish: Vietnamese gate yes; 1080p shots no (stage px)
- Material still needed: the first forge S1 layers and the crowd and lion sheets
- Status: DONE (budget: 1 look, 1 fix batch, 1 review, 1 confirm)

### Assumptions

| ID | Assumption |
|---|---|
| A-760 | Virgo decided the direction himself ("Replace A with the mockup"), so no deal ran and A, B and C are retired |
| A-761 | Layer bands: far 48 to 196, mid 96 to 248, fence 218.3 to 261, near 619 to 656 (stage px), within NFR-131's 1080p caps |
| A-762 | In S1 and S5 the far roofline keeps y 48 to 112 clear over at least 60% of the width, so finish fireworks and the sun have sky; the plate has almost none |
| A-763 | Finish fireworks: cells every 336 px at parallax 0.25 (at most 4 centres), r 14 to 20, centres y 70 to 104, phase offset hash(k) mod 4,000 ms, revision 1's 4.0 s cycle and colours |
| A-764 | Dusk tint: `#2A1A5E`, 40% at the top to 15% at y 196, on the far sky image only, faded in over the 4% blend |
| A-765 | Under New Year the lead-change banner sits at top 192 whether or not the panel shows |
| A-766 | Ornaments: 2 px `ny.gold` border; panel corners 52 × 46 overhanging 14 px; Top 10 corners 36 × 32 overhanging 8 px, with 26 px bottom padding so no row is covered; 22 px gold fret corners inside the panel's padding |
| A-767 | Animate-in: 300 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`; the panel scales from 0.92, the banner slides 12 px, both fading in |
| A-768 | Celebrate rise r = min(12, headroom − 8) px; under 4 px, r = 4 px with the rig scaled down, never below 0.90 (FR-286) |
| A-769 | Celebrate: 8 frames at 100 ms, looped |
| A-770 | Crowd: 6 frames at 125 ms; group k starts on frame (2k mod 6) |
| A-771 | Lanterns: 6° · sin(2π t / P + φ), P of 2, 3 or 4 s by hash, pivot at the cord top |
| A-772 | Petals: ≤ 120, 2 to 3 px, two-thirds peach, 14 to 30 px/s, ±6 px sway over 3 s |
| A-773 | Sun at (640, 84), r 22, alpha 0.85 to 1.0 over 6 s; clouds 4 to 8 px/s |
| A-774 | Lion dance troupe: 110 × 55 px, feet at y 258 with the fence's top rail at y 232, 8 frames at 100 ms, linear pass left to right in 10 s; under reduced motion at world x finish − 520, left of where the usual banner sits when the finish is in view |
| A-775 | Finish burst: origin (arch x, 250), 40 lì xì and 20 petals, 60 to 160 px/s, gravity 220 px/s², 0.3 s fade |
| A-776 | The FR-284 scenery notice has no button, one line with 6 px padding, below the CR-02 notice; the names box is 170, 110, 130 or 85 px (never under 3 lines) so Deal stays in view |
| A-777 | Branches and awnings that are switched off draw at rest; sparkles that are off do not draw |
| A-778 | NFR-134's 99% tag-band share is measured on the real layers at the background gate; the stand-in gives 98.1% |
| A-779 | The Setup greeting line turns warm ivory `#FFF2D5` under revision 2 |
| A-780 | The header names follow A-744 in the interface language |
| A-781 | A setting decoded late replaces the fallback as soon as it is decoded, with a 300 ms cross-fade (none under reduced motion) |
| A-782 | Layers tile within at most 2,731 stage px (4,096 px at 1080p) per setting |
| A-783 | The podium plays `victory` until a celebrate strip is ready, and keeps it if that strip fails |
| A-784 | Animation sheet cell sizes, frame counts and anchors as in the sheet table; within §4a's bytes |
