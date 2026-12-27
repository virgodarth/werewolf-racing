# Requirements version 17 delta for WI-20261225-03: Normal in Virgo's chibi dark-fantasy design

2026-12-25 · Requirements delta, accepted by Virgo on 2026-12-26 ("Accept the plan"); revision 1 (running poses, tags, found runner) and revision 2 (painted parts, six directions) accepted by Virgo the same day with Brief version 3 ("Accept the plan") · Stage reached: 5 · A delta on version 16, written against `main` at 40eb35d5. New IDs start above the highest in `docs/`: FR-350, NFR-180, BR-70, NG-115, A-890, Q-230, RK-155, G-23, Epic-14.

## 1. Summary

```mermaid
---
title: "Code and artwork are built side by side and join main after 30 December"
config:
  layout: dagre
  theme: neutral
---
flowchart LR
    C["Code on a branch: road, camera, movement, dark HUD"] --> L{"Virgo's look gate: game beside his picture"}
    A1["The witch, then 7 more, painted like her"] --> G1{"Virgo approves?"}
    G1 -- yes --> A2["Other 187 in 4 batches, each approved"] --> L
    G1 -- "change it" --> A1
    S["Five scenes: his village, and four painted to match"] --> L
    L -- yes --> M["Merge after 30 December, on Virgo's word"]
```

**The ask.** Virgo, 2026-12-25: a 2.5D isometric, chibi, dark-fantasy look for all 195 roles, "apply for normal first" (`request-2.md`), "use exactly my design" (`virgo-answers.md`). His design is four pictures in `reference/` and the rules in `request-3.md` and `request-4.md`.

**Goal. G-23: under Normal, the race looks like Virgo's picture, with 175 roles as the characters he drew and I141 to I160 in the same style, and the result of a race is untouched.** Measures: Virgo approves 195 of 195 characters, five of five places and the game beside his picture; crowding at most 65% (NFR-181); NFR-01 holds.

**What changes, under Normal only.** The characters, the road and camera, the five places along the course, and the frames around the race HUD. Virgo's village is the first place, "Quảng trường làng"; the other four are painted in its style ("Keep five places"). Christmas and New Year keep today's look, pixel for pixel.

**Recommendation.** Build all of it as one work item, released together, as Virgo chose ("Together (Recommended)"). The id WI-20261225-04, noted for the race view, is not used. The code does not wait for the artwork: until a role's picture is approved, a converted version of today's character stands in.

**The strongest case against it.** Normal is not the default look until 21 February 2027, because New Year's runs to 20 February. Until then only a host who picks Normal sees this work.

## 2. Terms

| Term | Meaning |
|---|---|
| Virgo's pictures | `reference/style-catalogue.webp` (the characters), `style-rotation.webp` (their finish), `race-view.webp` (the race) and `race-background.webp` (the empty scene) |
| Standing view | One picture of one role standing, seen from one of the six directions (192 px), transparent, without tile or shadow. "Still" in older text means the SE view, or a stand-in's one picture (256 px) |
| Run strip | The 8 running poses of one role side by side, each 104 px; a larger one of 256 px serves a found runner |
| Stand-in | A still made by converting today's drawing of the same role (`samples/upgrade/upgrade2.py`), used until that role's pictures are approved |
| Row | One of the 5 strips of the road; a runner keeps its row for the whole race |
| Gap factor | How much wider the distance between runners is drawn than at today's scale |
| Crowding | The share of runners in view whose body box overlaps another's by more than half (measure of WI-20261225-02). The box is the figure's height by 0.65 of it, the mean of 19 converted characters |
| Stage px | Pixels of the 1280 x 720 drawing area |

## 3. As-is and what was measured

| Area | Today (Normal) | This design | Source |
|---|---|---|---|
| Characters | 195 pixel-art roles, 4 strips each; every role has a drawing with the same 14 joints, none missing | six standing views, 8 running poses and a victory view a role | `manifest.json` |
| Virgo's character picture | - | 175 characters about 45 px tall, in role order. I141 to I160 are missing. The numbers printed on it are often wrong | counted, `samples/cut-from-picture.png` |
| Size needed on screen | about 78 px at full HD | 81 px at full HD, 162 px for a runner found by name | `draw.ts`, `views.py` |
| Art files | 6.36 MB in the folder, 1.03 MB of it loaded by the game | about 35 MB in the folder; 5.8 MB loaded before a race, 8.1 MB in the background | measured on the witch, times 195 |
| Texture memory for characters | 57 MiB cap | about 68 MB of running poses at 104 px, where an adult is 81 px tall as drawn at full HD, and 29 MB of stills at 192 px; a found runner uses the 256 px files | `residency.ts`; calculated |
| Crowding, 60 s, 200 runners | 72 to 86% | 54 to 68%, mean 58%, with gap factor 2 and 5 rows; 75 to 89% with true gaps | WI-20261225-02 `options.md`; `views.py` |
| Runners in view | 200 until the last stretch | at least 197 at the measured points | the same |
| Frame rate, 200 runners | median 120.5, 1% low 106 fps (New Year, headed) | median 59.9, 1% low 59.5 fps, capped at 60, in a throwaway copy of the game with Virgo's background and 200 smooth characters, one 30 s race, headless. The background stood still, and fog, moving light and the new HUD were not in it | `samples/game-copy-test.png` |

## 4. Requirements register

### 4.1 Characters

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-350 | WHILE Normal is picked, THE SYSTEM SHALL draw each of the 195 roles by role id from its own pictures: the run strip while it runs, a standing view everywhere else (start line, finish, find list, podium) | FR | "All 195 existing roles"; "apply for normal first" | G-23 |
| FR-351 | THE SYSTEM SHALL use for the 175 roles in Virgo's catalogue picture pictures painted in the finish of the approved witch: the same character, clothes, colours and item as the role's figure in the catalogue, passing the gate of the style guide, with the tile, the background, labels and any generator mark left out | FR | "Yes, use her"; "follow the image as sample, with more detail"; `request-5.md`, `request-6.md` | G-23 |
| FR-352 | THE SYSTEM SHALL use for I141 to I160 pictures painted in the same finish from today's design of the role | FR | the same answers | G-23 |
| FR-353 | IF a role's pictures are not approved, or its still or run strip does not load, THEN THE SYSTEM SHALL show that role's stand-in for both, kept in a folder of its own; IF that fails too, THEN THE SYSTEM SHALL show today's placeholder. Under Christmas and New Year a missing file SHALL fall back to today's sprite, never to a still or a stand-in | FR | `request-2.md` rule 4; the New Year session, 2026-12-25 | G-23 |
| FR-354 | THE SYSTEM SHALL show a running character with 8 poses in which the legs run, built from its painted parts, at today's pace (one cycle 640 ms at base speed, shorter for a faster and longer for a slower runner), each runner starting at its own pose. THE SYSTEM SHALL move the standing views by code for the other states: a slow breath while idle, a jump for victory, a slump for defeat | FR | "why it jump? I need it runner?"; "use Modular Character / Equipment System to re-use"; "Yes, use her" | G-23 |
| FR-358 | THE SYSTEM SHALL keep the same character, clothes, colours and item in all six directions, the 8 running poses and the victory view of a role | FR | `request-5.md`, `request-6.md` | G-23 |
| FR-359 | WHILE Normal's new look is on, THE SYSTEM SHALL show name tags for the Top 10 and the followed runner only, and SHALL draw a found runner, its ring and its tag in front of every other runner | FR | "Top 10 only (Recommended)"; "Yes, always in front (Recommended)" | G-23 |
| FR-375 | WHILE Normal is picked, THE SYSTEM SHALL turn the characters: SE while waiting and in the find list; E while running; SE for the winner after the line; SW for the other finishers; NE for runners still on the road when the race ends; and all six in turn (SE, SW, W, NW, NE, E) for places 1 to 3 on the podium. Under reduced motion the podium SHALL show SE | FR | "All 6 in the game" | G-23 |
| FR-355 | THE SYSTEM SHALL pin a soft contact shadow to the road under every runner; it SHALL stay on the road when the runner leaves the ground | FR | `request-2.md` rule 1 | G-23 |
| FR-356 | THE SYSTEM SHALL keep `manifest.json` with one row for each role: role id, picture source, status (stand-in, drawn, approved), file hash and open points | FR | `request-2.md`, execution 1 | G-23 |
| FR-357 | THE SYSTEM SHALL take the pictures of the roles in batches: the witch (approved 2026-12-26), then 7 roles, then 4 batches of 46 or 47, each used only after Virgo approves its contact sheet | FR | "a first batch of about 8"; "Yes, use her"; R-013 | G-23 |

### 4.2 Race view

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-360 | WHILE Normal is picked, THE SYSTEM SHALL draw the road, rows, start line and finish line on the slanted road of `race-background.webp`, running left to right | FR | `request-4.md` | G-23 |
| FR-361 | THE SYSTEM SHALL keep today's 5 rows, place each runner at one of 16 depths in its row from the lane number alone, and draw a runner whose feet are lower on the screen in front, ties by lane, except a found runner (FR-359) | FR | "existing layout structure"; "depth sort" | G-23 |
| FR-362 | WHILE the leader is followed, THE SYSTEM SHALL draw the distances between runners with the largest gap factor from 1 to 2 that keeps at least 95% of the field in the race area; IF even factor 1 leaves more than 5% out of view, THEN THE SYSTEM SHALL use factor 1. The factor SHALL rise by at most 0.2 per second and SHALL fall as fast as the camera closes in. WHEN a found runner is followed, THE SYSTEM SHALL bring the gap factor to 1 during the camera's move to that runner. THE SYSTEM SHALL draw every runner in the true order at every moment | FR | "Keep the dense pack-to-leader spread" of the picture | G-23 |
| FR-363 | WHILE the leader is followed and has run less than 85% of the course, THE SYSTEM SHALL keep the leader at 60 to 70% of the race-area width, measured along the road before the slant of the row; from 85% to the finish THE SYSTEM SHALL ease the leader's place to 50% | FR | the picture; changes FR-27 | G-23 |
| FR-374 | WHILE a found runner is followed, THE SYSTEM SHALL keep that runner at 40 to 60% of the race-area width, measured the same way | FR | changes FR-27 | G-23 |
| FR-364 | WHEN the followed runner (the leader by default) reaches the finish line, THE SYSTEM SHALL hold the camera with the line at 50% of the race-area width; until then the camera SHALL stay with a found runner, also after the leader has finished. THE SYSTEM SHALL draw every runner on the line at the moment it crosses; finishers SHALL run on past the line, as today, and stop within 15% of the race-area width | FR | today's rule; the line at mid-screen and the shorter run-on keep finishers clear of the Top 10 (calculated for every row and depth) | G-23 |
| FR-365 | WHILE Normal is picked, THE SYSTEM SHALL draw the first place, "Quảng trường làng", from pieces made from `race-background.webp`: road with raised kerbs, houses with lamps and fire bowls behind it, fence and roof in front, and slow fog. The pieces SHALL repeat along the road without a visible seam and SHALL carry no generator mark | FR | `request-4.md`; "Yes, use them" | G-23 |
| FR-368 | WHILE Normal is picked, THE SYSTEM SHALL draw the other four places (rice fields, riverside, bamboo grove, lantern festival) at night in the style of the first, on the same road, at today's shares of the course and with today's blends between them, each used only after Virgo approves it | FR | "Keep five places" | G-23 |
| FR-369 | WHILE Normal is picked, THE SYSTEM SHALL draw the start arch, the bridge with its 50% banner and the finish arch in the same style | FR | FR-94; "Keep five places" | G-23 |
| FR-366 | THE SYSTEM SHALL let window and fire light vary slowly in brightness by at most 10%, and SHALL hold light and fog still under reduced motion | FR | "warm flickering amber windows"; WCAG 2.2 SC 2.3.1 | G-23 |
| FR-367 | THE SYSTEM SHALL mark the leader with a golden ring on the road and a followed runner who is not the leader with today's white ring | FR | `request-4.md`; FR-52 | G-23 |

### 4.3 Race HUD

The picture leaves out some of today's information. Virgo decided the tags (FR-372) and the five places. The plain progress bar (FR-370) follows his picture (A-898), and the 10% signs are an assumption (A-894).

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-370 | WHILE Normal is picked, THE SYSTEM SHALL draw the race HUD in the frames of `race-view.webp`: the title and clock at the top left, the Top 10 in a dark steel frame, and the progress bar filled in gold to the leader, whose marker is the golden skull with the percent above it. The bar SHALL show no marks for other runners, no camera window, and no bridge or flag sign, except a white triangle with the number of a followed runner who is not the leader | FR | `request-4.md` | G-23 |
| FR-372 | WHILE Normal is picked, THE SYSTEM SHALL show only the name on a runner's tag. The leader's tag SHALL also carry the crown and the role name on a golden plate with a soft glow, and the followed runner's tag the triangle and the role name; a leader who is followed SHALL have one tag with both signs | FR | "Picture, plus role on two (Recommended)" | G-23 |
| FR-373 | WHILE Normal is picked, THE SYSTEM SHALL keep the name of the current place in the top bar and a small distance sign on the far kerb at every 10% of the course (A-894) | FR | "Keep five places" | G-23 |
| FR-371 | THE SYSTEM SHALL keep every control and message of today's race screen that FR-370 to FR-373 do not change (find a runner, follow the leader, stop, sound, language, status, the lead message), with its wording in both languages, in the same dark style, without covering the runners' road | FR | "No Unrequested Rewrites" | G-23 |

### 4.4 Rules and limits

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| BR-70 | The design decides appearance only. The engine's positions, timing, order, odds, seed, deal and winner are identical with it on or off. The drawing uses a role only to choose its picture | BR | R-001, BR-60 | G-23 |
| NFR-180 | With 200 runners on this Mac (Apple M4 Pro) at 1920 x 1080 over a 60 s race, the median frame rate is ≥ 55 fps and the 1% low ≥ 45 fps, 1 race | NFR | NFR-01; "only smoke test on laptop" | G-23 |
| NFR-181 | At 60 s with 200 runners, crowding averaged over the leader at 10, 30, 50, 70 and 90% and seeds 1, 2 and 3 is ≤ 65%, and none of the five averages is above 75% | NFR | measured 58% and 68% | G-23 |
| NFR-182 | In the same races, at least 190 of 200 runners are in view at each of the five points, with the final stretch's closer camera in use at 90% | NFR | measured 197 with a camera that did not move closer | G-23 |
| NFR-183 | The character files loaded before a race total ≤ 8,000,000 B; a role's files are ≤ 240,000 B and all roles' together ≤ 45,000,000 B; all scene pieces total ≤ 3,500,000 B; only the first place's pieces load before a race, so the first download stays ≤ 15 MB (R-011) | NFR | measured on the witch: 30 KB before a race, 180 KB in all; New Year's image cap for the scenes | G-23 |
| NFR-184 | Peak texture memory in the race is ≤ 192 MB on this Mac, and ≤ 64 MB in a phone-size window, where the race is drawn at 1280 x 720 with 64 px poses | NFR | calculated: on this Mac poses 68 MB, stills 29 MB, scenes 65 MB, 162 MB in all; on a phone 26, 7 and 29 MB, 62 MB in all; R-011 | G-23 |
| NFR-185 | Name-tag, clock and Top 10 text has a contrast of ≥ 4.5:1, and both rings ≥ 3:1 against the road | NFR | WCAG 2.2 SC 1.4.3, 1.4.11 | G-23 |
| NFR-186 | Christmas and New Year have 0 changed pixels against the drawings of `main` at 40eb35d5; five arena records that were out of date there are taken again from it on Virgo's word (2026-12-26). A later change to New Year's own pictures (WI-20261225-01, WI-20261224-01) updates those records in its own work item | NFR | "apply for normal first"; R-025 | G-23 |
| NFR-187 | JavaScript grows by ≤ 10,240 B and CSS by ≤ 4,096 B, both compressed | NFR | the allowance of earlier themes | G-23 |

## 5. Non-goals

| ID | Non-goal | Reason |
|---|---|---|
| NG-115 | Any change to the 30 December 2026 release | "Build now, merge later" |
| NG-116 | Christmas and New Year in this design | "apply for normal first" |
| NG-117 | Running poses for the five directions other than E; the cast pose, the glow and the 2x files of the sheets in the race | the road only runs right, so nobody would see them; a race has no casting |
| NG-118 | A frame-rate promise for phones or other computers | "This Mac only" |
| NG-119 | A new design for the setup, reveal, podium and results screens. The podium shows the new characters in today's frames; the others draw no race characters | The design shows the race |
| NG-120 | Deleting today's drawings | They are the source of the stand-ins and of the other two looks |
| NG-121 | Changing role names, ids, rules or odds | `request-2.md` guardrails |

## 6. Stories (Epic-14, Normal in the chibi dark-fantasy design)

| Story | Covers | Size |
|---|---|---|
| Story 14.1 Running poses and a still for each role | FR-350, FR-353 to FR-355, NFR-184 | L |
| Story 14.2 The 195 characters | FR-351, FR-352, FR-356 to FR-358, NFR-183 | XL |
| Story 14.3 The slanted road and camera | FR-359 to FR-364, FR-375, FR-367, FR-374, BR-70, NFR-181, NFR-182 | L |
| Story 14.4 The five scenes and the HUD | FR-365, FR-366, FR-368, FR-369, FR-370 to FR-373, NFR-185 | XL |
| Story 14.5 Checks and the look gate | NFR-180, NFR-186, NFR-187 | S |

```gherkin
Feature: Normal in Virgo's design

  Scenario: Same race, new picture
    Given a 60 s race with 200 runners and seed 3
    When it runs under Normal and under Christmas
    Then every place and the winner are the same

  Scenario: Every role has its own picture
    Given Normal is picked
    When all 195 roles are loaded
    Then each shows its own still or its own stand-in, and none shows the placeholder

  Scenario: The pack is easier to see
    Given 60 s races with 200 runners on seeds 1, 2 and 3
    When the leader is at 10, 30, 50, 70 and 90% of the course
    Then crowding averages 65% or less and at least 190 runners are in view

  Scenario: The scene and HUD match the design
    Given Normal is picked
    When the race runs
    Then Virgo approves the village, road, fog and dark frames beside his picture at the look gate
    And every control of today's race screen still works

  Scenario: The other looks are untouched
    Given Christmas or New Year is picked
    Then every existing hash check still matches
```

## 7. Assumptions

| ID | Assumption | Used by |
|---|---|---|
| A-890 | Virgo made all four pictures and allows their characters and scenery in the public game: "Yes, use them", said once for the two character pictures and once for the two race pictures | FR-351, FR-365 |
| A-891 | Places in the catalogue picture follow the role order once I141 to I160 are skipped: 175 figures for 175 roles, and all 10 sampled match | FR-351 |
| A-892 | (settled) "Characters first" was his answer before he sent the race view. Asked again, he chose "Together (Recommended)" | §1 |
| A-893 | The picture leaves out some controls only because it is a mockup. Removing them would stop the host finding a runner or stopping a race | FR-371 |
| A-894 | He did not remove today's place names or 10% marks: to the question naming both he answered "Keep five places". Both stay, small and in the dark style | FR-373 |
| A-895 | (settled) Name tags: "Picture, plus role on two (Recommended)" | FR-372 |
| A-896 | One sheet of 8 figures a role is enough: 194 more, made by Virgo, and about 16 scene pieces from the image tool (weekly quota resets 2026-12-27 at 07:16), and retakes | FR-357 |
| A-899 | (settled) Virgo makes the character sheets: "I will design and send you what you need". The scene pieces come from the image tool unless he says otherwise | FR-351, FR-365 |
| A-900 | The witch's sheets say "W042 / A019". She stands for V018 Phù Thủy, the role the test was made for; told to Virgo twice, he answered "Yes, use her" | FR-351 |
| A-898 | The progress bar shows only the leader, and a followed runner, because his picture shows a plain bar. Shown to him with the Brief | FR-370 |
| A-897 | WI-20261224-01 (planned 2027-01-20) and WI-20261225-01 (Tết outfits, planned for early February 2027) also build on `main`. The outfits are cut from today's drawings, so `public/art/sprites` does not change here. Whichever item merges second takes in the other first | §1, NFR-186 |

## 8. Questions for Virgo

| ID | Question | Recommendation | Affects | Answer |
|---|---|---|---|---|
| Q-230 | Four questions: rights to the race pictures, scope, name tags, course | - | FR-365 to FR-373 | answered 2026-12-25, in that order: "Yes, use them"; "Together (Recommended)"; "Picture, plus role on two (Recommended)"; "Keep five places" (`virgo-answers.md`, "Review round") |

## 9. Risks

| ID | Risk | Response |
|---|---|---|
| RK-155 | A redrawn character differs from the picture | The picture's figure is given with every request; Virgo approves 8 before the rest; a rejected role is redrawn or keeps its stand-in |
| RK-156 | Virgo's sheets arrive slowly, or the image tool for the scenes is out of quota | Requests are ready ahead of him; code and stand-ins need neither |
| RK-157 | The running poses are built from one figure's parts, so they cannot flicker, but one leg movement does not suit every body | Joint tables per body kind; two wolves in the first 7; an odd body gets its own drawn poses |
| RK-158 | The painted scene shows a seam when it repeats | A seam check at every join, and a 10 s capture at the look gate |
| RK-162 | The final stretch's closer camera pushes runners out of view. Simulated with the real engine, 60 s, 200 runners, seeds 1 to 3: at 90% of the course 190 or 191 stay in view at a factor of 1.36 to 1.48; in the last moments before the finish the factor reaches 1 and as few as 174 stay in view | The factor falls together with the camera (FR-362); AC-FE-04 tests the 90% point with the real camera and reports the lowest count of the race. Today's view also loses runners in the last stretch |
| RK-159 | Wider gaps mislead the room about how close the race is | The order is always true; the progress bar and Top 10 show true places |
| RK-161 | Four of the five scenes have no picture from Virgo, so they may not match his village | Each scene is painted with his background as the reference and has its own approval |
| RK-160 | Stand-ins and redrawn characters look different side by side | Nothing merges until all 195 are approved |

## 10. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-23 | the room sees Virgo's characters | AG-03 | UC-03 | Role Catalog | Virgo's design | Epic-14 / Story 14.1, 14.2 |
| G-23 | the race runs on his road | AG-03 | UC-03 | Race Spectacle | Virgo's design | Epic-14 / Story 14.3 |
| G-23 | scene and HUD match his picture | AG-03 | UC-03 | Race Spectacle | Virgo's design | Epic-14 / Story 14.4 |
| G-23 | the result and the other looks stay as they are | AG-01 | UC-01 | Race | Virgo's design | Epic-14 / Story 14.5 |

## 11. Discovery items in this delta

**Changed, under Normal only:**

| Change under Normal | Older rule |
|---|---|
| rows lie on the slanted road (FR-361) | FR-16 |
| the bar shows the skull and percent, no other runners, no camera window, and no bridge or flag signs (FR-370) | FR-25, FR-102, FR-103 |
| the followed runner's place (FR-363, FR-374) | FR-27, FR-107, NFR-21, NFR-46 |
| a run strip and standing views in six directions instead of four strips (FR-350, FR-354, FR-375) | FR-49 |
| crown, triangle and role name on two tags only; the runner's number is not shown on tags; golden ring for the leader (FR-367, FR-372) | FR-52, FR-99 to FR-101, FR-113, FR-117 |
| painted scenery instead of code-drawn; distance signs and the three landmarks stay in the new style; the moving detail of each place is its light and fog (FR-365 to FR-369, FR-373) | FR-62, FR-94, FR-95 |
| the HUD's plate colours; type and signal gold stay | R-019 |
| Normal changes on Virgo's decision, "apply for normal first"; the rule still protects Christmas and New Year | R-025 |

FR-98 (place name) and everything else in version 16 stand.

The lines below record the standard discovery items (D1 to D20) for the project's checker. Changed: D1 (§1, §5), D5 (§2), D6 (§4), D17 (§1) and D18 (§6).

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's messages and pictures of 2026-12-25, the repository and the measurements in `samples/`.
- D4: not applicable - AG-01 and AG-03 keep their goals.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-23 is in §1.
- D9: not applicable - no new game event.
- D10: not applicable - Virgo supplied the design.
- D11, D12: not applicable - the host and viewer flows are unchanged.
- D13, D14: not applicable - no context change.
- D15: not applicable - no stored data; the manifest is an art record.
- D16: not applicable - one option, Virgo's design; doing nothing keeps 72 to 86% crowding.
- D19, D20: not applicable - no flow or decision table change.
