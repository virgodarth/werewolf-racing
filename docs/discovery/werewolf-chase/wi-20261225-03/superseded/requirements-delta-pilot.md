# Requirements version 17 delta for WI-20261225-03: chibi characters and the angled road

2026-12-25 · Requirements delta, proposed · Stage reached: 5 · A delta on version 16, written against `main` at 40eb35d5. New IDs start above the highest in `docs/` (FR-346, NFR-175, BR-67, NG-112, A-888, Q-225, RK-152, G-22, Epic-13): FR-350, NFR-180, BR-70, NG-115, A-890, Q-230, RK-155, G-23, Epic-14.

## 1. Summary

```mermaid
---
title: "A pilot decides whether the new look replaces every old one"
config:
  layout: dagre
  theme: neutral
---
flowchart LR
    A["Today: side view, pixel art, 3 looks"] --> P["Phase 1, pilot: 8 characters, one night scene, 200 runners"]
    P --> G{"Virgo approves the look?"}
    G -- yes --> R["Phase 2: other 187 roles, phone view, all scenery"]
    G -- "change it" --> P
    G -- no --> K["Keep today's game"]
    R --> S["Phase 3: the new look replaces Normal, then Christmas and New Year"]
```

**The ask.** Virgo, 2026-12-25: a "2.5D Isometric, Stylized Chibi + Dark Fantasy" look "optimized to render characters simultaneously on Web + Mobile" (`request.md`, in full). His choices (`virgo-answers.md`): "Replace everything", "Whole race", "Small pilot first", camera "B. Wide road", characters "In code, this style", "Pilot Jan, rest later".

**Goal. G-23: the room sees 200 chibi gothic characters race down a moonlit road, with faces that can be read and fewer runners hidden than today, and the result is untouched.** Measures: Virgo approves all 8 pilot characters and the race; crowding at most 70% (NFR-181); NFR-01 holds.

**Recommendation.** Build phase 1 only. It answers the three things nobody knows yet: whether jointed chibi drawings run well, whether 200 stay readable in motion, and what one character really costs. Phases 2 and 3 get their own Briefs.

**The strongest case against it.** It replaces 195 approved characters and two finished seasonal looks. The pilot costs little of that, because the public game does not change until phase 3.

## 2. Terms

| Term | Meaning |
|---|---|
| Wide road | Camera B: the road seen from above at a gentle angle, running left to right with a slight downward slope (`samples/views/view-B.png`) |
| Chibi | A character 2.5 heads tall with a large round head and big bright eyes, turned toward the viewer's lower right |
| Row | One of the parallel strips of the road; a runner keeps its row for the whole race |
| Gap factor | How much wider the distance between runners is drawn than at today's scale |
| Crowding | The share of runners in view whose body box overlaps another's by more than half (measure of WI-20261225-02). The body box is the figure's height by 0.72 of it |
| Pilot | Phase 1: 8 roles, one night scene, a test page that the public cannot reach |
| Stage px | Pixels of the 1280 x 720 drawing area, as in today's arena |

## 3. As-is and what was measured

| Area | Today | New look | Source |
|---|---|---|---|
| Camera | Side view, 5 rows | Wide road, 9 rows | `src/arena/draw.ts`, `camera.ts` |
| Leader's place | 40% of the width | About two thirds | `camera.ts` `FOLLOW_AT`; `views.py` |
| Character | 64 px drawing scaled 2x, about 52 stage px tall | Smooth drawing, 54 stage px tall | `draw.ts`; `samples/code/` |
| Art files | 6.36 MB Normal, 7.05 MB Christmas, 8.55 MB New Year | About 1.2 KB a role as drawing source; about 33 MB for all as pictures | file sizes; `bench/README.md` |
| Crowding, 60 s, 200 runners | Normal 72 to 86%, New Year 61 to 81% | 61 to 75% with gap factor 2 and 58 px figures; 81 to 92% with no wider gaps | WI-20261225-02 `options.md`; `samples/README.md` |
| Frame rate, 200 characters | Median 120.5, 1% low 106 fps (New Year, headed) | 59.9 and 59.5 fps in a bare test page capped at 60 | `frame-rate-m1.md`; `bench/README.md` |

## 4. Requirements register

### 4.1 Phase 1: the pilot (this work item)

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-350 | WHILE the pilot look is on and a race is shown, THE SYSTEM SHALL draw the road, its row lines, the start and finish lines, the distance marks and the scenery on one ground plane at the wide road's angle, so that nothing standing on the road is drawn at another angle | FR | "Whole race"; "B. Wide road" | G-23 |
| FR-351 | WHILE the pilot look is on, THE SYSTEM SHALL place each runner in one of 9 rows, at one of 16 fixed depths inside it, from the lane number alone, and SHALL keep it there for the whole race (Q-230) | FR | FR-16; `views.py` | G-23 |
| FR-352 | WHILE the pilot look is on, THE SYSTEM SHALL draw a runner whose feet are lower on the screen in front of one whose feet are higher, ties by lane | FR | `draw.ts` `pickDrawn` | G-23 |
| FR-353 | WHILE the pilot look is on and the leader is followed, THE SYSTEM SHALL draw the distances between runners with the largest gap factor from 1 to 2 that keeps at least 95% of the field in the race area, changing it by at most 0.2 per second, and SHALL draw every runner in the true order at every moment (Q-231) | FR | crowding measurements; "200 laptop" | G-23 |
| FR-354 | WHILE the pilot look is on and the leader is followed, THE SYSTEM SHALL keep the leader at 60% to 70% of the race-area width; WHILE a found runner is followed, THE SYSTEM SHALL keep that runner at 40% to 60%. The place is measured along the road, before the slant of the runner's row is added | FR | FR-27, changed; Q-231 | G-23 |
| FR-355 | WHEN the leader reaches the finish line, THE SYSTEM SHALL hold the camera there and SHALL draw each later runner on the line at the moment it crosses | FR | FR-241 row 39 rule | G-23 |
| FR-356 | THE SYSTEM SHALL draw the 8 pilot roles of Q-232 as chibi characters 2.5 heads tall, facing the viewer's lower right, with dark gothic clothes, large bright eyes, hand-drawn dark lines and a pale moonlit edge from the upper left, each telling its role apart by outline and one signature item | FR | request; "In code, this style" | G-23 |
| FR-357 | THE SYSTEM SHALL give each pilot role idle, run, victory and defeat animations of 8 frames, made from one jointed drawing per role | FR | FR-49; "8 frames" (Virgo) | G-23 |
| FR-358 | WHILE the pilot runs with more runners than pilot roles, THE SYSTEM SHALL repeat the 8 characters across the field by role id, and the test page SHALL say that they repeat | FR | A-892 | G-23 |
| FR-359 | WHILE the pilot look is on, THE SYSTEM SHALL draw one night scene: a gothic village with lit windows, lanterns, bare trees, gravestones, moonlight from the upper left, and slow mist that lies behind name tags and never hides a runner's face | FR | request ("mist, high-contrast moonlight") | G-23 |
| FR-360 | THE SYSTEM SHALL offer the pilot look only on a test page of its own, on a branch that is not released, and SHALL offer no control, theme entry, link or text for it in the public game | FR | "Small pilot first"; A-893 | G-23 |
| FR-361 | THE SYSTEM SHALL show Virgo at one pilot gate: the 8 characters large and at race size, each animation in motion, and a 60 s race with 200 runners, with the measured figures of NFR-180 to NFR-186 | FR | "Small pilot first" | G-23 |
| FR-362 | WHILE reduced motion is asked for, THE SYSTEM SHALL draw the mist still and SHALL cut instead of panning | FR | FR-27, WCAG 2.2 SC 2.3.3 practice | G-23 |
| BR-70 | The new look decides appearance only. The engine's positions, timing, order, odds, seed, deal and winner are identical with it on or off, and the drawing reads no name and uses a role only to choose its picture | BR | BR-01, BR-60, R-001 | G-23 |
| NFR-180 | With 200 runners on this Mac (Apple M4 Pro) at 1920 x 1080 over a 60 s race with the pilot look, the median frame rate is ≥ 55 fps and the 1% low ≥ 45 fps, 1 race | NFR | NFR-01; "smoke test on laptop" | G-23 |
| NFR-181 | At 60 s with 200 runners, crowding averaged over the leader at 10, 30, 50, 70 and 90% and seeds 1, 2 and 3 is ≤ 70%, and no single one of the five averages is above 80% | NFR | `samples/README.md` (66% and 75%) | G-23 |
| NFR-182 | In the same races at those five points, at least 190 of 200 runners are in view | NFR | "200 laptop"; mockup lowest 195 | G-23 |
| NFR-183 | The 8 pilot roles' art files total ≤ 80,000 B as sent, and the figure scaled to 195 roles is ≤ 2,000,000 B | NFR | `bench/README.md` | G-23 |
| NFR-184 | All 8 pilot roles are ready to draw ≤ 2 s after the test page starts on this Mac, no single step blocks the page for more than 50 ms, and the report gives the time scaled to 195 roles | NFR | `bench/README.md`; NFR-17 | G-23 |
| NFR-185 | Peak texture memory in the pilot race is ≤ 128 MB on this Mac, and the report gives the figure for 195 roles | NFR | `residency.ts`; R-011 covers phones | G-23 |
| NFR-186 | Name tags keep a text contrast of ≥ 4.5:1 and the followed runner's ring ≥ 3:1 against the road, in the night scene | NFR | WCAG 2.2 SC 1.4.3, 1.4.11 | G-23 |
| NFR-187 | The pilot changes 0 files of the shipped game (`src/engine`, `src/arena`, `src/app`, `src/styles`, `public`) against the merge base, so Normal, Christmas and New Year have 0 changed pixels | NFR | R-025 | G-23 |

### 4.2 Phases 2 and 3 (later work items, listed so nothing is lost)

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-370 | THE SYSTEM SHALL draw all 195 roles as chibi characters, each approved by Virgo on a contact sheet before it is used | FR | "Replace everything"; R-013 | G-23 |
| FR-371 | WHILE a race is shown on a phone, THE SYSTEM SHALL draw the group around the followed runner large enough to read and SHALL show the rest on the progress bar | FR | "Option A, fewer phone" | G-23 |
| FR-372 | WHEN Virgo approves the change-over, THE SYSTEM SHALL replace Normal's characters, track and scenery with the new look in one release (Q-233) | FR | "Replace everything" | G-23 |
| FR-373 | THE SYSTEM SHALL offer Christmas and New Year in the new look before their next seasons (Q-233) | FR | "Replace everything" | G-23 |

## 5. Non-goals

| ID | Non-goal | Reason |
|---|---|---|
| NG-115 | Any change to the 30 December 2026 release or to WI-20261224-01 (20 January 2027) | Virgo: "Pilot Jan, rest later" |
| NG-116 | A free or turning camera, zoom by the viewer, or 3D models | The request is 2.5D pictures at one fixed angle |
| NG-117 | Image-model art | "In code, this style" |
| NG-118 | A frame-rate promise for phones or other computers | "This Mac only" |
| NG-119 | Christmas or Tết outfits on chibi characters in the pilot | "Small pilot first" |
| NG-120 | Deleting today's characters or looks | They stay until the change-over is approved |
| NG-121 | Changes to setup, reveal, podium or results screens in phase 1 | The pilot tests the race |

## 6. Stories (Epic-14, chibi and the angled road)

| Story | Covers | Phase | Size |
|---|---|---|---|
| Story 14.1 Wide-road camera, rows and gaps | FR-350 to FR-355, BR-70, NFR-181, NFR-182 | 1 | L |
| Story 14.2 Eight chibi characters with four animations | FR-356 to FR-358, NFR-183 to NFR-185 | 1 | L |
| Story 14.3 Night scene and mist | FR-359, FR-362, NFR-186 | 1 | M |
| Story 14.4 Test page, checks and the pilot gate | FR-360, FR-361, NFR-180, NFR-187 | 1 | S |
| Story 14.5 The other 187 roles | FR-370 | 2 | XL |
| Story 14.6 Phone view and the remaining scenery | FR-371 | 2 | L |
| Story 14.7 Change-over, then the seasonal looks | FR-372, FR-373 | 3 | L |

```gherkin
Feature: Chibi pilot on the wide road

  Scenario: Same race, new picture
    Given a 60 s race with 200 runners and seed 3
    When it runs once with the pilot look and once with Normal
    Then every position at every step, every place and the winner are the same

  Scenario: The pack is easier to see
    Given 60 s races with 200 runners on seeds 1, 2 and 3 with the pilot look
    When the leader is at 10, 30, 50, 70 and 90% of the course
    Then crowding averages 70% or less
    And at least 190 runners are in view each time

  Scenario: The finish is true
    Given the leader has reached the finish line
    When another runner crosses
    Then it is drawn on the line at that moment and in the engine's order

  Scenario: The public game does not change
    Given the pilot branch
    Then no file of the shipped game differs from the merge base
    And setup shows no new theme
```

## 7. Assumptions

| ID | Assumption | Used by |
|---|---|---|
| A-890 | The pilot starts after WI-20261224-01 merges (planned 2027-01-20) and is shown to Virgo by 2027-01-29 | §1 |
| A-891 | The pilot is cut from `main` in its own worktree and is not merged; phase 2 decides what is kept | FR-360 |
| A-892 | A role outside the pilot shows one of the 8 pilot characters in the pilot race | FR-358 |
| A-893 | "Small pilot first" means Virgo sees it before the public does | FR-360 |
| A-894 | Drawing the other 187 characters takes about 8 to 11 hours of Claude session time, from the 2.5 to 3.5 minutes a role measured for today's simpler characters (ADR-002), plus Virgo's review. The pilot measures the real figure | FR-370 |
| A-896 | Each role can be sent as one jointed drawing whose frames the browser makes (measured on still samples, `bench/README.md`) | NFR-183, NFR-184 |
| A-895 | Virgo's "only smoke test on laptop" means one measured race for frame rate and no long test runs; the engine and pixel checks are quick and stay | NFR-180 |

## 8. Questions for Virgo

| ID | Question | Recommendation | Affects | Answer |
|---|---|---|---|---|
| Q-230 | Today the track has the 5 rows you chose. May the angled road have 9? | **Yes, 9 rows**, as in the picture you picked. With 5 rows the wider road would stay half empty | FR-351 | open |
| Q-231 | May gaps between runners be drawn up to twice as wide, with the leader at two thirds of the width? The order is always true, but a runner behind looks further back than it is | **Yes**, as in the picture. Without it the new view is as crowded as today | FR-353, FR-354 | open |
| Q-232 | Which 8 roles go in the pilot? | **The five samples (Seer, Plague Doctor, Alpha Wolf, Little Girl, Bloodhound) plus Falcon, Sasquatch and Ghost**: they test flying, very large and floating bodies | FR-356 | open |
| Q-233 | When does the new look go public? | **All 195 together, after New Year's look ends on 20 February 2027.** Christmas and New Year are redrawn before their next seasons, so the game never mixes two styles in one race | FR-372, FR-373 | open |

## 9. Risks

| ID | Risk | Response |
|---|---|---|
| RK-155 | Chibi bodies are wide and hide each other | NFR-181 is checked in the pilot; the next step is 48 px figures, about 13 points less crowding |
| RK-156 | Smooth drawings look stiff when their joints move | The pilot shows all four animations before any other role is drawn |
| RK-157 | Wider gaps mislead the room about how close the race is | The progress bar and Top 10 show true places; Q-231 asks Virgo |
| RK-158 | Texture memory for 195 roles at four animations is far above the phone limit | Frames are made when needed, as today; phase 2 sets the phone budget |
| RK-159 | Dark clothes vanish on a night road | Moonlit edge on every character; NFR-186; gate at race size |
| RK-160 | Art for the old characters is thrown away | Outfit pilot and runner spreading are paused ("Pause both"); nothing is deleted |

## 10. Traceability

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-23 | the race is seen from above on one road | AG-03 | UC-03 | Race Spectacle | B wide road | Epic-14 / Story 14.1 |
| G-23 | the characters have the asked style | AG-03 | UC-03 | Role Catalog | B wide road | Epic-14 / Story 14.2 |
| G-23 | the mood is moonlit and misty | AG-03 | UC-03 | Race Spectacle | B wide road | Epic-14 / Story 14.3 |
| G-23 | Virgo decides from a real race, the public game is untouched | AG-01 | UC-01 | Race Setup | B wide road | Epic-14 / Story 14.4 |
| G-23 | the look replaces every old one | AG-03 | UC-03 | Role Catalog | B wide road | Epic-14 / Story 14.5, 14.6, 14.7 |

## 11. Discovery items in this delta

**Changed for the pilot look only:** FR-16 (9 rows, FR-351), FR-27 (leader at 60 to 70%, FR-354), FR-300 (New Year's horizon does not apply), FR-49 (the 8-frame rule stays; the file format is the Brief's choice). Everything else in version 16 stands.

Changed: D1 (§1, §5), D5 (§2), D6 (§4), D16 and D17 (§1; the three camera options are in `samples/README.md`) and D18 (Epic-14, §6).

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's answers of 2026-12-25, the repository and the measurements in `samples/` and `bench/`.
- D4: not applicable - AG-01 and AG-03 keep their goals.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-23 is in §1.
- D9: not applicable - no new game event.
- D10: not applicable - Virgo picked camera B from three options on 2026-12-25.
- D11, D12: not applicable - the host and viewer flows are unchanged.
- D13, D14: not applicable - no context change.
- D15: not applicable - no stored data.
- D19, D20: not applicable - no flow or decision table change.
