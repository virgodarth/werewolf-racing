## Stage return: WI-20261223-02/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-02-v3 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-25T08:46:48Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-ux-1-01 | S2-high | src/arena/layer-draw.ts:20 (BANDS.mid); src/arena/arena.ts:402 | [spec] Owner FE. The street is drawn at 88% of its size, so the sprites hung on it miss it. The placed mid.webp is 164 px tall (1080p y 108 to 272, as check_layers.py and the fence-gap ruling say), but BANDS.mid is 72 to 168, 144 px. The tile becomes 2,397.7 stage px wide while anchors.json is laid out for 2,730.67. On screen: peach and mai canopies float over roofs while bare trunks stand elsewhere, lanterns and awnings miss their eaves and stalls, and at each tile join 5 of 40 crowd groups, 6 of 45 lanterns and 1 of 8 awnings land on the next tile's (A-794 says groups never overlap). The art also stops at y 252, so navy bare canvas shows through the fence (1080p y 259 to 262 and 270). The board behind "Approve as is", evidence/s1-race-street-1080p-r2.png, has the trees on their trunks and a closed fence. The later motion still, bg-gate-1-motion/s1-vi.png, already had the fault. Proof: with the mid layer served at 144 rows, so drawn 1:1, trees, lanterns and stalls line up (harness-1920-mid-layer-shipped-vs-1to1.png) | Set BANDS.mid.bottom to LOW_TRACK_TOP (181.33), which makes the 164 px art 1:1 and fills the fence gap. Correct layer-draw.test.ts:49, which asserts 168. Add a test that the tile width drawn from the placed mid.webp equals anchors.json tileWidth. Retake the race stills | AC-FE-42, AC-FE-43 |
| RV-ux-1-02 | S2-high | src/styles/app.css:838 (.still-btn[aria-checked='true']) | [spec] Owner FE. On and off look nearly the same: the only change is the fill, #3A2F7A for on against #241B5E, computed 1.34:1. WCAG 2.2 SC 1.4.11 needs 3:1 for what identifies a control's state, and the binding spec says "filled signal when on". VI/EN and Sound beside it use signal for on, so a lit Still switch reads as off. It is the control that meets SC 2.2.2. aria-checked is right, so screen readers are fine | background: var(--color-signal); border-color: var(--color-signal); color: var(--color-plate). That is 10.44:1 against the bar. Reuse the pressed focus rule at app.css:80 so the ring stays visible | AC-FE-47 |
| RV-ux-1-03 | S3-medium | src/arena/market.ts:242 (FW); src/arena/arena.ts:466 | [spec] Owner FE. The finish fireworks are hard to notice. The mid house roofs start at stage y 72, so clear sky is only about y 48 to 72, while bursts are placed down to y 113 behind the roofs. In the harness at 0.86, 0.90, 0.94 and 0.99 the code counts 2, 2, 3 and 3 bursts; about 6 of the 10 can be seen, most cut by a roof or tree. None is noticeable in the 5 EN 1080p final-stretch and finish stills. The spec shares the cause: A-762 limits only the far roofline | Decide with the "Bigger finish show" request already queued for after 30 Dec: raise the burst band into the clear sky, or draw bursts in front of the roofs. Until then don't count fireworks as a visible feature | AC-FE-46 |
| RV-ux-1-04 | S3-medium | src/styles/app.css:1428 to 1436; app.css:224 (.setup-form) | [spec] Owner FE. With both Setup notices, Deal ends at y 674.2 and the form ends at 670, so the button's bottom edge is cut (error-1280-vi-setup-both.png). The spec has 664. With one notice it ends at 655 and 657, against 643 and 633. The form scrolls and the button works | Take 11 px or more from the both state, for example names box 74 px, or tighter notice margins | AC-FE-14 |
| RV-ux-1-05 | S3-medium | src/app/dom.ts:73 (fitStage) | [quality] pre-existing. Owner FE. At 375 x 812 the whole 1280 x 720 stage shrinks to 375 x 211. axe reports target-size on Setup and the race; the new Still switch is 27 x 13 px, like its neighbours (12.9 px). SC 2.5.8 needs 24 px, and text is about 4 px high. The new switch inherits this, it does not cause it | A separate item: a phone layout, or a "turn your phone" message | AC-FE-47 |
| RV-ux-1-06 | S3-medium | src/styles/app.css:375 (.chips) | [quality] pre-existing. Owner FE. axe: the scrollable name list on Setup can't be focused by keyboard once names are in it (SC 2.1.1) | tabindex="0", role="group" and a label on the list | - |
| RV-ux-1-07 | S4-low | src/styles/arena.css:662 (padding-bottom: 26px) | [spec] Owner FE. The open Top 10 point (FE-code-5-05). The box measures y 56 to 333.3. It harms nothing: no row or tag is covered and it is far below the fireworks. It only leaves an empty navy strip over the first two lanes. The spec should win on intent ("same size as today's box"), but its 300 is wrong for 10 rows: with the shipped 6 px padding and the new border the box ends near 313 | Drop the 26 px padding and correct AC-FE-48 and the spec to about 313. Accepting it as built is also fine | AC-FE-48 |
| RV-ux-1-08 | S4-low | src/styles/app.css:937 | [spec] Owner FE. The banner uses the panel's animate-in (scale from 0.92). A-767 has it slide down from -8 px | A second keyframe for .ar-banner: translate(-50%, -8px) to translate(-50%, 0) | AC-FE-48 |
| RV-ux-1-09 | S4-low | src/app/screens/arena.ts:109 | [quality] Owner FE. Under reduced motion the switch does nothing when pressed, and the reason shows only as a hover tooltip and to screen readers. Touch and sighted keyboard users see no reason | Show the note as a short visible line when the switch is pressed or focused | AC-FE-47 |
| RV-ux-1-10 | S4-low | public/art/themes/newyear/bg/s1/near.webp, far-sky.webp | [quality] Owner FE (art). Against Virgo's plate, the bánh chưng and whole melons in the near strip are green on green and read as crates, and the visible sky is purple because the orange part sits behind the houses. Virgo approved this art, so this is polish | With the S2 to S5 art: lighter leaf green and wider ties on the bánh chưng, and move the orange band up to stage y 55 to 72 | AC-FE-42 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/ | screenshots | a: 1280 VI; b: 1920 EN; c: 1920 VI reduced motion; d: 375 VI; e: 375 EN reduced motion; f: 1280 EN with the switch on; error-*: the notices and the fallback scene |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/harness-1920-mid-layer-shipped-vs-1to1.png | screenshot | RV-ux-1-01: rows 1 and 3 as shipped, rows 2 and 4 with the street at 1:1 |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/crop-still-switch-off-on.png | screenshot | RV-ux-1-02: off above, on below |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/harness-1920-fireworks-still-4-views.png | screenshot | RV-ux-1-03 |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/crop-plate-vs-race.png | screenshot | Virgo's plate above, the race below |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| build at addb110a | pnpm exec vite build --outDir <scratchpad>/ux-dist --emptyOutDir | 0 | served on 127.0.0.1:4191, stopped after |
| six 60 s races, seed 3 | node ux.mjs a to f (Playwright, headless Chrome) | 0 | Setup, start, race, final stretch, finish, Podium and Results captured; no page error and no failed request in any |
| axe 4.14, WCAG 2.2 A and AA tags | in the same runs | 0 | 1280 and 1920: only .chips (RV-ux-1-06). 375: target-size and .chips. Podium and Results clean |
| keyboard | Tab on Setup and the start line, Space on the switch, Enter on Try again | 0 | order follows the screen, 3 px ring on every stop, Space toggles, focus moves to the theme select after a retry that works |
| boxes | measured in stage px | 0 | panel 52 to 116, banner 122 to 154.7, switch 44 high, greeting right edge x 1248; all as specified |
| contrast | WCAG ratio from the shipped tokens | 0 | switch on against off 1.34; clock on plate 10.44; greeting 13.57; chip 8.83 |
| mid layer at 1:1 | node mid.mjs, the layer routed at 144 rows | 0 | trees, lanterns and stalls align |

### Acceptance criteria status
None

### Assumptions
- RV-ux-1-01 is S2 because the main screen differs from the picture Virgo approved and breaks A-794, which AC-FE-43 cites. RV-ux-1-02 is S2 because a required state in the binding spec cannot be told apart by eye.
- Direction fidelity:

| Plan element | Present | Evidence |
|---|---|---|
| Market street, lanterns, trees behind a wooden fence | partly | present but misaligned, with gaps in the fence (RV-ux-1-01) |
| Cheering crowd, lion dance behind the fence | yes | b-1920-en-stretch-3.png |
| Lowered horizon, terracotta track, ivory lines, petals | yes | b-1920-en-race-12s.png |
| Compact panel, banner, flower-framed Top 10 | yes | b-1920-en-stretch-1.png; Top 10 is 33 px taller than specified (RV-ux-1-07) |
| Dusk and fireworks beside the panel | dusk yes, fireworks weak | RV-ux-1-03 |
| Finish burst and greeting chips | yes | a-1280-vi-finish.png |
| Still scenery and reduced motion | scene yes, switch look no | f and c shots, RV-ux-1-02 |
| Setup notices, fallback scene, celebrate, greeting lines | yes | error-* and podium shots; RV-ux-1-04 |

- Craft: no T1 to T12 tell that the spec didn't ask for. Vietnamese marks render without clipping in the panel, banner, tags, Top 10 and greeting.

### Open questions
- None

### Handoff notes for next lane
- Virgo's "Tết background doesn't like my suggest image": the race has the same ingredients (yellow houses, tile roofs, red lanterns, striped awnings, peach and mai trees, a crowd at a wooden fence, a terracotta track), so it is recognisably the same idea but not a close match. His plate has bigger, more detailed houses, trees rooted in the street, smiling faces, a pink and orange sky and clear bánh chưng; the race is flatter, smaller, busier and more purple. RV-ux-1-01 costs the most likeness and is a small fix. The shorter scene is his lowered-horizon choice.
- Virgo's "has a lot of overlap chars": at 200 runners the first seconds are still a dense crowd (a-1280-vi-race-3s.png). By 12 s the leaders are clear and the final stretch reads well. Name tags also cover runners in the pack. He accepted the measured pack result, so this is not a finding.
- After RV-ux-1-01, show Virgo one corrected race still: the motion he approved was captured on the misaligned street.
- Not checked: a real projector, a screen reader, 200% zoom, headed frame rate.
