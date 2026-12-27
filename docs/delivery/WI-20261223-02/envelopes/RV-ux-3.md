## Stage return: WI-20261223-02/RV attempt 3

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v4 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-25T13:56:53Z

Final design review of the merge candidate at 0989c005. No S1 or S2. One new S4 (RV-ux-3-01). The rest are the earlier findings, still open as already ruled.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-ux-3-01 | S4-low | src/styles/arena.css:644 (.ar-banner, top 122); src/arena/scenery-draw.ts:34 (MARKERS_TOP, 148) | [quality] Owner FE. When a distance marker scrolls under the lead-change banner, the banner covers the top half of its chip, so a sliced "90%" sticks out below it. The banner ends at y 155 and the chips start at 148. Seen at 90% in EN and VI (r3-c-1920-vi-rm-stretch-2.png). It lasts while the marker passes, and the progress bar still gives the percentage | Later: hide a marker chip that meets the banner, as the greeting chips already do. Not needed for 30 Dec | AC-FE-48 |
| RV-ux-1-03 | S3-medium | src/arena/market.ts:241 (FW) | [spec] Owner FE. Finish fireworks are still small and often behind a roof or tree | Goes to WI-20261224-01 (ruled) | AC-FE-46 |
| RV-ux-1-05 | S3-medium | src/app/dom.ts:73 (fitStage) | [quality] pre-existing. Owner FE. At 375 x 812 the stage shrinks to 375 x 211, so controls are about 13 px high (SC 2.5.8); axe reports it again | Follow-up item (ruled) | AC-FE-47 |
| RV-ux-1-06 | S3-medium | src/styles/app.css:376 (.chips) | [quality] pre-existing. Owner FE. The scrollable name list on Setup can't be focused by keyboard (SC 2.1.1); axe reports it again | Follow-up item (ruled) | - |
| RV-ux-1-07 | S4-low | src/styles/arena.css:662 | [spec] Owner FE. The Top 10 box ends at y 333.3 with an empty strip | Stays as built (ruled) | AC-FE-48 |
| RV-ux-1-08 | S4-low | src/styles/app.css (.ar-banner animate-in) | [spec] Owner FE. The banner scales in instead of sliding from -8 px | Not for this release (ruled) | AC-FE-48 |
| RV-ux-1-09 | S4-low | src/app/screens/arena.ts:94 | [quality] Owner FE. Under reduced motion, pressing the switch shows no visible reason | Not for this release (ruled) | AC-FE-47 |
| RV-ux-1-10 | S4-low | public/art/themes/newyear/bg/s1/near.webp, far-sky.webp | [quality] Owner FE (art). Near-strip bánh chưng read as crates; the visible sky is mostly purple | Not for this release (ruled) | AC-FE-42 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/ | screenshots | r3-a: 1280 VI; r3-b: 1920 EN; r3-c: 1920 VI reduced motion; r3-d: 375 VI; r3-f: 1280 EN with the still switch on; each from Setup to Results |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r3-harness-1920-setting-changes.png | screenshot | the street at the start, around 20% and 80%, at 40% and 60%, and at the finish |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r3-crop-final-stretch-4.png | screenshot | four moments of the final stretch, EN |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r3-crop-pack-hats-ears.png | screenshot | mid-race characters, enlarged |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r3-error-1280-vi-setup-both.png | screenshot | both Setup notices, VI; the EN one is r3-error-1280-en-setup-both.png |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| build at 0989c005 | pnpm exec vite build --outDir <scratchpad>/ux-dist3 --emptyOutDir | 0 | served on 127.0.0.1:4191, stopped after |
| five 60 s races, seed 3, 200 runners (60 at 375 px) | node ux3.mjs a, b, c, d, f | 0 | no page error and no failed request; panel, banner, Top 10, switch and greeting boxes same as in attempt 2 |
| fireworks through the camera zoom, in the app, 200 runners, 1280 x 720 | node zoomapp.mjs: every frame of the final stretch, still switch on and off, 672 frames each | 0 | the view narrows in both runs. Bursts drift 0 to 2 px a frame with the sky, during the zoom as before it, with no jump. One frame pair with the switch on matched at 5 px: a burst half hidden behind a tree, where the match is unreliable |
| fireworks, still switch and reduced motion, harness | node zoom.mjs | 0 | switch on: 0 to 2 px a frame, no 16 px hop. Reduced motion: 16 px steps with the scenery, as designed |
| setting changes | node set.mjs, 14 views | 0 | no gap, blink or bare canvas; trees, lanterns, awnings and crowd stay on the street; dusk comes in at the last setting |
| Setup notices | node err3.mjs, 1280 x 720 | 0 | text correct in VI and EN from the theme entry; with both, Deal ends at y 663.2, inside 670. The seven clock presets fit on one row, Marathon included |
| still switch | screenshots and Space key | 0 | yellow when on, outline when off; on under reduced motion; the race runs on |
| hats and ears | race stills at 1920 x 1080, enlarged | 0 | hats read as flat bands and ears show on the wolves and animals in view. Only what these races showed, not all 47 sets |
| axe, WCAG 2.2 A and AA tags | in the same races | 0 | only RV-ux-1-05 and RV-ux-1-06 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- Against Virgo's plate: the race now shows the same street, with yellow tiled houses, red lanterns, striped awnings, rooted peach and mai trees and a crowd at a wooden fence, so it is clearly the same place. It is still flatter, smaller and more purple than his plate, with simpler faces and a plainer near strip.
- Not checked: a projector, a screen reader, headed frame rate, any clock other than 60 s.
