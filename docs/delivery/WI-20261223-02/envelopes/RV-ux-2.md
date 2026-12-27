## Stage return: WI-20261223-02/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-25T09:34:03Z

Re-review at e322682a. RV-ux-1-01, RV-ux-1-02 and RV-ux-1-04 are fixed, checked on screen. No new finding. The findings below stay open under the coordinator's rulings; none blocks G3.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-ux-1-03 | S3-medium | src/arena/market.ts:242 (FW) | [spec] Owner FE. Finish fireworks are still small and often cut by a roof or tree. Aligning the street did not change this | Goes to WI-20261224-01 (ruling) | AC-FE-46 |
| RV-ux-1-05 | S3-medium | src/app/dom.ts:73 (fitStage) | [quality] pre-existing. Owner FE. At 375 x 812 the stage shrinks to 375 x 211, so controls are about 13 px high (SC 2.5.8). Not re-run in this attempt | Follow-up item (ruling) | AC-FE-47 |
| RV-ux-1-06 | S3-medium | src/styles/app.css:376 (.chips) | [quality] pre-existing. Owner FE. The scrollable name list on Setup can't be focused by keyboard (SC 2.1.1); axe reports it again | Follow-up item (ruling) | - |
| RV-ux-1-07 | S4-low | src/styles/arena.css:662 | [spec] Owner FE. The Top 10 box ends at y 333.3 with an empty strip under row 10 | Stays as AC-FE-48 has it (ruling); correct the design spec's 300 | AC-FE-48 |
| RV-ux-1-08 | S4-low | src/styles/app.css (.ar-banner animate-in) | [spec] Owner FE. The banner uses the panel's scale-in, not A-767's slide from -8 px | Not for this release (ruling) | AC-FE-48 |
| RV-ux-1-09 | S4-low | src/app/screens/arena.ts:94 | [quality] Owner FE. Under reduced motion, pressing the switch does nothing and shows no visible reason | Not for this release (ruling) | AC-FE-47 |
| RV-ux-1-10 | S4-low | public/art/themes/newyear/bg/s1/near.webp, far-sky.webp | [quality] Owner FE (art). Near-strip bánh chưng read as crates, and the visible sky is mostly purple | Not for this release (ruling) | AC-FE-42 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r2-harness-1920-street-sweep-1.png | screenshot | the street at 0 to 48% of the course, every 4% |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r2-harness-1920-street-sweep-2.png | screenshot | the street at 52 to 100%, every 4% |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r2-crop-crowd-lion-fence.png | screenshot | crowd feet, lion dance and fence, enlarged |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r2-crop-still-switch-off-on.png | screenshot | the switch off with focus, on with focus, off without focus |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/r2-error-1280-vi-setup-both.png | screenshot | both notices, VI; the EN one is r2-error-1280-en-setup-both.png |
| /Users/devvirgo/Workspace/primetech/werewolf-racing/docs/delivery/WI-20261223-02/review/ux-shots/ | screenshots | the other r2-a, r2-b and r2-c files: Setup to Results at 1280 VI, 1920 EN and 1920 VI with reduced motion |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| build at e322682a | pnpm exec vite build --outDir <scratchpad>/ux-dist2 --emptyOutDir | 0 | served on 127.0.0.1:4191, stopped after |
| 01, the whole street | node sweep.mjs: 26 views, scenery held still | 0 | trees on their trunks, lanterns under the eaves, awnings over their stalls, crowd groups apart, in every view. Neighbouring views overlap and cover about 5 tiles, so every tile join, every setting change, the start, the bridge and the finish are in them |
| 01, navy behind the fence | count of #241B5E pixels at 1080p y 209 to 271, full width, in the 26 views | 0 | none from the canvas; what is left is the navy distance markers and 4 px of the finish line's checks |
| 01, crowd, lion dance, fence | 1080p race stills, enlarged | 0 | crowd feet end just behind the rail, the troupe passes in front of the crowd and behind the fence, and the fence sits on the track with brown street in its gaps |
| 02, the switch | Tab and Space at 1280; reduced motion at 1920 | 0 | on is yellow with navy text (10.44:1 for the fill on the bar and for the text), off is an outline. Focus shows a yellow ring, plus a navy line inside when on. Reduced motion shows it on |
| 04, Setup notices | node err2.mjs, 1280 x 720 | 0 | both notices: Deal ends at y 663.2 in VI and in EN, inside the form's 670, focus ring included, no scroll needed; names box 85 px. One notice: 655.2 and 657.2, as before |
| regressions | three 60 s races with 200 runners, seed 3 | 0 | panel, banner, Top 10, switch and greeting boxes are the same as in attempt 1; no page error, no failed request |
| axe, WCAG 2.2 A and AA tags | in the same runs | 0 | only .chips (RV-ux-1-06) |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- The street now matches the aligned board Virgo approved (evidence/s1-race-street-1080p-r2.png). The motion he approved was captured on the misaligned street, so show him one corrected still: r2-b-1920-en-race-30s.png or r2-a-1280-vi-finish.png.
- It is closer to his plate than before: the trees stand in the street and the orange sky shows between houses. It is still flatter and more purple than the plate.
- Not checked in this attempt: 375 x 812, a screen reader, a projector, headed frame rate.
