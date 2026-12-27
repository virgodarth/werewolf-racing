# RV-ux-1: design review of the built suite, WI-20261224-01

**Reviewed:** the playable build at `http://127.0.0.1:4210/index.html`, against `design/design-spec.md` and `requirements-delta.md` 16.1. I took it to be `feat/WI-20261224-01` at c20c482e, and did not check the served files against that commit.
**Date:** 2026-12-26
**Reviewer:** the designer who wrote the spec, so this is not an independent view of the spec itself
**Verdict:** fix before merge. No S1. **1 open S2**, one CSS line. 3 S4.

Method: about 100 screenshots and measurements in headless Chromium. No headed browser, no code edited. The fix for UX-01 was tried only by adding CSS to my own page.

## S2: breaks the spec

### UX-01. On the Podium, the marks under a name run into the role line below it

- **Pictures:** `RV-ux-1/ux-01-zoom.png` (built, enlarged), `RV-ux-1/ux-01-names.png` (top row built, middle row fix 1, bottom row fixes 1 and 2)
- **Spec:** NFR-206, "no text is clipped, cut short or overlapped, 40-character names included"
- **What happens:** the dot of ợ or ị and the tails of g and Q touch the letters of the role. In "Vượng An3" the dot sits on the S of "Sống Sót". Name and role have the same colour, so the marks merge.
- **How often:** 25 of 48 combinations (8 names, 2 roles, 3 places) share pixels at 1920 × 1080. Seven of the eight names were chosen because they have low marks, so this is not a rate for real lists. It does not need a long name: "Nguyễn Thị Phượng" touches in second and third place.
- **Where:** `src/styles/stand.css` is shared, so all five stands have it, Normal and Christmas included. I measured it on the bánh chưng stand.
- **Why the test misses it:** it checks that the text fits the plaque, not that two lines keep apart.
- **Smallest fix (1):** `[data-on-stand] .podium-step .podium-role { margin-top: 3px; }`. Tried with 72 combinations, the two-line role V060 included: none touch, and nothing leaves the plaque. 2 px still leaves 4 touching. Many two-line names go one font step down (29 to 24 px, 20 to 17 px).
- **Together with it (2), optional:** UX-03 below.

## S4: polish, none blocking

| ID | Picture | Spec | What | Smallest fix |
|---|---|---|---|---|
| UX-02 | `RV-ux-1/ux-02-still-dragon.png` | "Sky passes", Still; "Fireworks", Still; FR-317 | With Cảnh tĩnh or reduced motion, the standing dragon stays during the finale and covers most of three of its eight bursts (x 165, 270, 375). FR-317 limits sky passes to RACING | Draw no pass once the finale has begun |
| UX-03 | `RV-ux-1/ux-01-names.png` | "Victory stands"; NFR-206 | In a two-line name, the dot of the first line touches the second line ("Thị" over "Thảo") | Line height 1.14 for `.long` names, on top of UX-01. Tried: all 72 still fit |
| UX-04 | `RV-ux-1/ux-04-bridge.png` | "Props", câu đối | At mid-race the 50% bridge passes in front of a câu đối pair, and neither reads well for that moment. The two layers move at different speeds, so it passes | Accept, or leave out a câu đối while it is behind the bridge |

## What passed

| Part | Result |
|---|---|
| Podium, nine pairs | All right: places, halo, confetti areas, fireworks per scene and stand, stalls and boats (`RV-ux-1/podium-nine-pairs.png`) |
| Podium, 3, 2 and 1 places | Only the steps with a runner; 40-character names stay on the plaque. One stand for each count |
| Normal and Christmas Podium | As drawn. Second and third stand idle when checked about 8 s in; the winner goes on |
| Race | Dusk, night by 60%, dragon, lanterns, kites, câu đối, firecracker string, drum at the start, near props, finale by day and night |
| Setup, Rules, Results, Cancelled | As the spec's pictures. Every Tết label I saw, Vietnamese and English, is right |
| Still and reduced motion | Podium and Results with Cảnh tĩnh, and Rules with reduced motion: two frames 1 s apart are identical |
| Switches | Night race: `role="switch"`, 44 px high. Cảnh tĩnh: `aria-checked` true when on. In forced colours, on and off of Night race differ (CR-03, now seen) |
| Forced colours | Rules and Results: solid panels, readable text |
| axe, WCAG 2.2 A and AA | 0 violations on Rules, Setup, Podium and Results. It cannot judge contrast over pictures, hence the table below |
| Page errors | None in any run where I logged them |

**Contrast, lowest found** (brightest value per pixel over 24 to 40 moments, 1280 × 720; needed 4.5, ring 3):

| | Street | Porch | River |
|---|---|---|---|
| Text on glass | 5.31 | 5.31 | 5.07 |
| Podium title and greeting | 7.61 | 9.56 | above 10.44 |
| Control borders | 5.47 | 5.47 | 8.80 |
| Focus ring | 3.79 | 3.79 | 8.80 |

The Podium was measured with one stand per scene (đình, lacquer, bánh chưng). The badge "1" reads 3.66 in the raw output only because the measured box includes its red ring; the digit itself stands on the dark disc.

## Not checked

- Contrast at 1920 × 1080 and 375 × 812, with the other six pairs, and on Cancelled. Those I only looked at.
- Two-frame equality of the race in still mode, and of Rules and Cancelled with Cảnh tĩnh. Only looked at, or not at all.
- At 375 × 812: three Podium pairs, one scene each of Rules, Results and Cancelled, Setup, the Christmas Podium and one race. Not the other pairs, nor the Normal Podium.
- Each pair in one language only. Cancelled in English on the porch only. The race only in Vietnamese.
- Setup with both notices showing, the flash scan, speed, sound, and movement as film. I judged movement from still pictures and did not play the films of `check.html`.
- The finish hold and the start times of the sky passes were not timed.
- Tag contrast in the race was not measured again; the spec's numbers come from the mockup.
