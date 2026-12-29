# Requirements version 16.1 delta for WI-20261224-01: more fireworks and the Tết suite under Happy New Year, and a victory stand in every theme

2026-12-26 · Requirements delta · Stage reached: 5 · **Version 16.1 is accepted by Virgo, 2026-12-26, with the Brief: "Accept and start (Recommended)", with two changes, "Add track décor,Night comes sooner", both written in here** (`virgo-answers.md`, "G0"). It is not a merge or release approval, and each part still needs his approval at the suite gate. It amends version 16, which he accepted on 2026-12-24 (kept as `requirements-delta.v16.md`), with his answers of 2026-12-26 (`virgo-answers.md`) and the game as it is live. A delta on version 14 (WI-20261223-02, the Happy New Year theme) and WI-20261225-01 (the Tết outfits), mirroring the Christmas suite of version 13. Base: `main` at 399b8c46, live since 2026-12-26. New IDs in 16.1 start above the highest in `docs/`: FR-412, NFR-205, A-932, Q-254, RK-173. **Scope:** everything is under Happy New Year, except the victory stand, its poses and the confetti fix, which change the Podium screen of all three themes. Assumptions marked "orchestrator" (A-937 to A-946, A-960 to A-969) are rulings, not Virgo's words; the Brief carried them, and he can still change them.

## Changes from version 16

Rows changed below carry "(changed 2026-12-26)".

| ID | Before | After | Reason |
|---|---|---|---|
| FR-320, FR-322, FR-312 | Look not chosen | Direction C (red stalls, bánh chưng and bánh tét, glowing lanterns) with direction A's round fireworks spread across the sky; this item adds the missing `skyLine` and prop slots to `anchors.json` | "C with A's fireworks (Recommended)"; `directions.md`, finding 4 |
| FR-312, FR-313, FR-315, NFR-174, RK-146 | Burst radius ≤ 20 | ≤ 24 in the race and finale, ≤ 40 on the podium (at most 4 in one window), ≤ 28 on results | "Bigger (Recommended)"; results: A-934 |
| FR-311, FR-318, NFR-169, A-874, RK-149 | Night darkens the scenery | Night also darkens the track; runners and tags keep their brightness; the tag rim gets lighter at night so that tags hold 3:1 at every tint step (§4f). Full night by 60% of the course on every clock; on 30 s the change starts at 28% (§4g) | "Darken the track too (Recommended)"; "Add track décor,Night comes sooner" |
| FR-310, §2 "Sky tint" | Dusk in A-755's colour, `#2A1A5E` in the design spec | Dusk in the live game's `#A02058` | It is what the game draws today and what the direction pictures showed |
| FR-317, NFR-172 | First pass at 18 s, then every 40 s, up to the clock's end; 1, 1, 2, 3, 4, 7, 15 passes | A start time per clock, clear of the NƯỚC RÚT panel and the lion dance; 1, 1, 2, 3, 4, 6, 13 passes. On 30 s the dragon flies from 0 to 8 s | "Change both (Recommended)"; "Fly at the start (Recommended)" |
| FR-319, NFR-175, BR-65 | 4,000 ms after FINISHED | 1,500 ms after FINISHED, or until a running 4 s finale ends, up to 4 s after FINISHED | "Change both (Recommended)"; "Let the show finish (Recommended)" |
| NFR-165 | Scan to the end of the 4 s hold | Scan to Verification; the flock and kites in 10 s captures | FR-319; test rule |
| FR-412, NFR-205 (new) | Rules, Podium, Results and Cancelled are plain dark blue | One of three Tết backgrounds on these four, picked at random per race, with its own switch | "design a new background for Tết , instead of dark blue background color only"; "random"; A-937 |
| FR-413, NFR-206 (new); FR-331, FR-315 | Podium stands on three plain blocks; only the winner celebrates | A drawn victory stand in every theme, one switch per theme: three stands picked at random under New Year, a plain one under Normal, its own under Christmas. Second and third celebrate: `celebrate` under New Year, `victory` under Normal and Christmas. The plain blocks are the fallback | "redesign Victory podium / Victory stand"; "Random, all three"; "All three themes"; "Yes, let them celebrate (Recommended)" |
| FR-416 (new) | White and coloured confetti falls behind the Podium title and greeting | It must leave them at 4.5:1 or better | Measured contrast gap; the designer picks the way |
| NFR-209 (new) | One full browser run before a merge (rule R-022) | A short set for this item; what is left out is listed as not tested | "Short set (Recommended)" |
| FR-414, NFR-207 (new) | Solid panels on Rules, Podium, Results and Cancelled | Dark glass, the clearer strength, no blur, with their own switch; solid when the device asks for it | "and the others, can apply glass or a small transparent, so that I can see the background with background animation"; "Clearer, no blur (Recommended)" |
| FR-415, NFR-208 (new); FR-316, NFR-165, NFR-166 | - | The three backgrounds move gently, with their own switch; the still toggle also shows on Rules and Cancelled | Same request; "Good as it is (Recommended)"; WCAG 2.2 SC 2.2.2 |
| FR-320, FR-323, §2 "Tết prop" | Props chosen by a hash; câu đối, firecracker strings and trees along the track | Each slot names its prop, with no hash; câu đối, unlit firecracker strings and more mai and đào trees stay along the track, at most 14 props a screen | "Add track décor,Night comes sooner"; A-939 |
| NFR-162, BR-65 | No random source in new modules | One exception, in the app layer: the background pick and the stand pick, each its own draw | "random"; "Random, all three"; A-937, A-960 |
| FR-345, FR-346, NG-107, NG-109, NG-111, §4a, §4b | 12 parts, 12 switches, New Year entry only | 16 of each; `victoryStand` is in all three theme entries, the other 15 change in New Year's only; cake stalls on Rules and Cancelled belong to `screenBackground` (A-940) | FR-412 to FR-415; "All three themes" |
| FR-322, FR-323, BR-67 | Art drawn in Claude Design | Original drawings made by the designer's code are allowed, with the same record, art rules and gate | "Yes, the same way (Recommended)" |
| FR-340, FR-341, FR-342, NFR-171, Story 13.5, A-872, A-883, RK-148, Q-221 | 52 changed held items, 56 carriers | Out of this item. Replaced by WI-20261225-01's FR-404; live | "Draw them with the outfits (Recommended)" |
| G-22, NFR-163 | Include the 52 held items | Goal without them; speed measured with all 195 outfits | As above |
| NFR-160, NFR-161 | Hashes of M1's merge; Normal and Christmas identical | Hashes recorded at this item's merge base, today 399b8c46; Normal and Christmas identical except their Podium screens | M1 and the outfits are live; "All three themes" |
| NFR-167 | 450,000 B new; total 3,950,000 B | 450,000 B, plus 400,000 B for the backgrounds, 60,000 B for moving parts and 90,000 B for three stands; the New Year total stays 3,950,000 B. One stand of 30,000 B each for Normal and Christmas | FR-412, FR-413, FR-415; A-966; 77,252 B used today |
| NFR-168, A-877 | Base: M1's merge | Base: this item's merge base, today JS 488,333 B and CSS 9,139 B; JS allowance 15,360 B in place of 10,240 B; the test needs a new base record | The test's old base has 737 B of JS left; Virgo accepted D-1 with the Brief |
| NFR-164, NFR-165, NFR-167, NFR-172, FR-345 | Some parts need a race over 60 s | No test race over 60 s; longer clocks by unit test or by a harness set to a race time | "just test on 1 mins, no need test over 60s" |
| NFR-173, A-871, RK-152 | 2027-01-20, moving if M1 slips | Planned for 2027-01-20, earlier on his word; one fallback, right after M2; the slip rule for M1 is gone | M1 went live on 2026-12-26 |

## 1. Summary

**The ask.** Virgo, 2026-12-24: "more fireworks and Tết suite" (`virgo-answers.md`). His answers, verbatim:
- Fireworks: "Through the whole race", "Bigger finish show", "On the podium/results", "Night race option".
- Tết suite: "Screens décor", "Tết wording", "Track-side props", "Sky passes".
- Clarification: "Hoa mai, hoa đào, bánh chưng, bánh tét"; where: "Scene, much more", "Screens", "Runners' items", "Finish and falling"; scope: "Add to it".
- When: "After 30 Dec (Recommended)".
- 2026-12-26, on pictures of three directions: "C with A's fireworks (Recommended)", "Bigger (Recommended)", "Darken the track too (Recommended)", "Change both (Recommended)"; then "design a new background for Tết , instead of dark blue background color only", "redesign Victory podium / Victory stand" and "and the others, can apply glass or a small transparent, so that I can see the background with background animation". Later the same day, on pictures: "random" (the background), "Let the show finish (Recommended)", "Fly at the start (Recommended)", "Random, all three" (the stands), "All three themes", "Yes, let them celebrate (Recommended)", "Clearer, no blur (Recommended)", "Good as it is (Recommended)" (the movement), "Yes, the same way (Recommended)" (art by the designer's code) and "Short set (Recommended)" (the tests).

**Goal. G-22: under Happy New Year, the room sees fireworks from 5% of the course to the podium, a bigger show when the winner crosses, a night option, and mai, đào, bánh chưng and bánh tét through the scene, the screens and the finish, plus moving Tết backgrounds and see-through panels on the dark blue screens; in every theme the first three stand on a drawn victory stand; and everything else in Normal and Christmas, and every result, stays as it is.** Measures: parts Virgo approved at the suite gate, out of 16 (§4b), with the stand approved for each theme; NFR-163 at 200 runners; 0 flash windows (NFR-165).

**What changes.**
- **Sky.** Fireworks need a dark sky, so the far layer's dusk tint (today only in the last setting) deepens with course position in every setting (FR-310, Q-215). A "Night race" switch on Setup takes the later settings, track included, on to full night by 60% of the course (FR-311, Q-216).
- **Fireworks.** At most 3 bursts in every setting through the race, 4 in the last (FR-312), a 4 s finale of up to 8 bursts with a burst of mai and đào petals, lì xì, bánh chưng and bánh tét when the first runner finishes, a 1.5 s hold after the race that stretches until a running finale ends (FR-313, FR-319), and fireworks behind the podium and results (FR-315).
- **Tết suite.** Track-side props drawn as extra sprites over the approved S1 layers: red stalls with bánh chưng and bánh tét, mai and đào pots, mâm ngũ quả, câu đối, unlit firecracker strings, more mai and đào trees, one drum stage (FR-320 to FR-323). Sky passes on the race clock, clear of the NƯỚC RÚT panel: dragon, paper lantern flock, kites (FR-317).
- **Screens.** Mai and đào branches and lanterns on Setup, Podium and Results; câu đối on Setup; lì xì on Setup and Results; a bánh chưng and bánh tét pair on all three (FR-330 to FR-333). Tết wording for five keys in EN and VI (FR-334). One of three Tết backgrounds, picked at random and gently moving, behind see-through panels on Rules, Podium, Results and Cancelled (FR-412, FR-414, FR-415).
- **Victory stand, every theme.** Three drawn stands under New Year, one picked at random per race and independently of the background, so 9 pairs; the plain version of stand 1 under Normal; its own stand under Christmas. Second and third celebrate too (FR-413), and confetti no longer weakens the title (FR-416).
- **Runners.** Nothing here: the Tết hand items came with the outfits of WI-20261225-01, live since 2026-12-26.
- **Petals.** Mai and đào petals fall through every setting (FR-325, changes FR-272).

**Targets.** Normal and Christmas pixel-identical except their Podium screens (NFR-160). New Year with every new switch off equals today's live New Year (NFR-161). NFR-01 at 200 runners with everything on (NFR-163). Flash: ≤ 3 flashes in any 1 s in any 10° window, and a structural cap that keeps bursts under the flash area (NFR-165). New images ≤ 450,000 B, plus ≤ 400,000 B for the backgrounds, ≤ 60,000 B for moving parts and ≤ 30,000 B for each of five stands (NFR-167). JS ≤ +15,360 B, CSS ≤ +4,096 B gzipped, over this item's merge base (NFR-168).

**Recommendation.** Ship it as one follow-up merge, planned for **2027-01-20** (Q-222), cut from `main` at 399b8c46 or later, before M2 (2027-02-04) and 17 days before Tết (2027-02-06), with every part behind its own switch and only gate-approved parts switched on. Virgo released the last two items early on his own word (2026-12-26: "Release it now", "Release now"), so it may go sooner if he says so; each push needs his own yes.

## 2. Terms

S1 to S5 (the five settings along the course), M1 (the New Year theme, live since 2026-12-26), M2 (the S2 to S5 layers, planned for 4 Feb), the burst sizes of A-763 and every version 14 term keep their meaning from `../wi-20261223-02/requirements-delta.md` §2 and its design spec rev 2.1.

```mermaid
---
title: "Fireworks start at 5% of the course and build to the finale and podium"
config:
  layout: dagre
  theme: neutral
---
flowchart LR
    A["Start line: S1 sunset"] --> B["5%: dusk 0.10, bursts begin"] --> C["20%: dusk 0.40"] --> D["From 40% (28% on 30 s): night deepens, full by 60% (Night race on)"] --> E["First finisher: 4 s finale"] --> F["Podium and results: fireworks, Tết background, victory stand"]
    P["Sky passes on the race clock, before NƯỚC RÚT opens"]
```

| Term | Meaning |
|---|---|
| Sky tint | A code-drawn overlay on a setting's far layer: dusk (the live theme's `#A02058`, alpha ≤ 0.40) or night (navy, A-874) |
| Night race | The host's Setup switch (Q-216 (a)) that takes S3 to S5, track included, on to night |
| Burst | One code-drawn firework: a round ring of particles that opens and fades. Its radius runs to the outer edge of its farthest particle: at most 24 stage px in the race, 40 on the podium, 28 on results (NFR-174) |
| NƯỚC RÚT panel | The FinalStretch panel over the middle of the sky (x 491 to 789, y 52 to 116). It opens when 10% of the clock plus 10 s remain and closes at the first finisher (`finalStretchDue`, `src/app/flow.ts`) |
| Dark blue screens | The four full screens on plain `#241B5E` today: Rules, Podium, Results, Cancelled (FR-412) |
| Finale | The finish show of FR-313, started by the first finisher |
| Sky pass | A dragon, a paper lantern flock or kites crossing the sky band on the race clock (FR-317), as the Christmas sleigh (FR-189) |
| Tết prop | An original drawn sprite placed on the course by anchors: stall, mai tree, đào tree, mai pot, đào pot, bánh chưng stack, bánh tét stack, mâm ngũ quả, câu đối pair, firecracker string, drum stage |
| Scene | One of the three Tết backgrounds (FR-412), a still picture in a wide and a tall file, with its moving parts (FR-415) |
| Victory stand | The drawn stand that replaces the three plain blocks on the Podium (FR-413): stand 1 "Bục sơn son thếp vàng", stand 2 "Bục bánh chưng", stand 3 "Sân đình ngày hội", Normal's plain version of stand 1, and Christmas's own |
| Pair | One scene with one New Year stand; there are 9 |
| Glass panel | A dark see-through panel, without blur, that lets the scene show behind its white text (FR-414) |
| Suite gate | Virgo's quoted approval of each new part (FR-345) |

## 3. As-is (live at `main` 399b8c46, 2026-12-26)

| Area | Today under New Year | Source |
|---|---|---|
| Sky | Sunset in S1 to S4; the last setting tints its far layer to dusk, `#A02058` at 35% down to 8% | `themes.ts`, `market.ts` |
| Fireworks | ≤ 4 bursts, last setting only, radius 20 to 28, between y 50 and the roofs at y 106; code-drawn; open and still under reduced motion | FR-285, `market.ts` |
| Finish | A 1.5 s burst of ≤ 60 lì xì and petals at the first finisher; Verification 1,500 ms after FINISHED under every theme | FR-279, `FINISH_SHOWN_MS` |
| Petals | ≤ 120 peach and mai petals falling | FR-272 |
| Passes | The lion dance on the fence line: 10 s passes at 8 s + 40k s | FR-277, NFR-138 |
| Screens | Greeting line only; no décor, no wording overrides. Rules, Podium, Results and Cancelled stand on plain dark blue `#241B5E`; Setup and Reveal on peach with a dark blue top bar; Verification over the dimmed race | FR-224, `src/app/screens/`, `app.css` |
| Podium, every theme | Three plain blocks, the winner's in signal yellow at twice the art size, second and third at once the art size; the winner plays celebrate or victory, second and third idle; 36 confetti pieces fall behind the title and greeting | `podium.ts`, `app.css` |
| Still | "Cảnh tĩnh" / "Still scenery" toggle in the arena top bar only | FR-293 |
| Runners | All 195 in approved Tết outfits, 65 with a Tết hand item | WI-20261225-01 `delivery-report.md` |
| S1 layers | Approved 2026-12-24 and live; S2 to S5 reuse S1 until M2. `anchors.json` has no `skyLine` and no prop slots | `handoff.md`; `directions.md`, finding 4 |
| Clocks | Presets 30, 60, 90, 120, 180, 300 and 600 s (Marathon) | `src/app/options.ts` |
| Christmas pattern | Sleigh on the race clock, props by world-position hash, setup, podium and results décor, five wording keys, one gate | version 13 FR-189 to FR-205 |

Measured at 399b8c46 on 2026-12-26:

| Figure | Today | Limit it counts against |
|---|---|---|
| New Year scenery images (`bg/` 5 files, 63,408 B; `anim/` 13 files, 13,844 B) | 77,252 B | 3,950,000 B (NFR-167) |
| New Year character images (975 files) | 1,749,168 B | none of their own; part of the next row |
| New Year character folders, all files | 5,425,975 B | 10,000,000 B (NFR-201) |
| Whole New Year folder | 5,524,908 B, of which 993 images are 1,826,420 B | - |
| Whole Christmas folder | 7,053,724 B | 7,100,000 B (NFR-77): 46,276 B left |
| Whole Normal art folder (`public/art/sprites/`) | 6,362,181 B | none set |
| Gzipped JS and CSS | 488,333 B and 9,139 B | NFR-168 |
| Speed, 60 s, 200 names, seed 1 | 120.5 fps median, 107.5 fps 1% low | 55 and 45 (NFR-163) |

## 4. Requirements register

### 4.1 Sky and fireworks

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-310 | (changed 2026-12-26) WHILE the New Year theme is picked and its `skyTint` switch is on, THE SYSTEM SHALL tint the far layer of the setting in view to dusk (the live `#A02058`) with a target set by the camera's course position: alpha 0 at the start line rising linearly to 0.40 at 20% of the course, and 0.40 from there to the finish (Q-215 (a)), the same on every clock; the drawn tint SHALL move toward its target by at most 0.10 per second, camera jumps (find runner, Race again) included, and SHALL never read race time (BR-16) | FR | "Through the whole race"; `themes.ts`; `directions.md` | G-22 |
| FR-311 | (changed 2026-12-26) WHILE the New Year theme is picked and its `nightRace` and `skyTint` switches are on, THE SYSTEM SHALL show on Setup a "Đua đêm" / "Night race" switch (`role="switch"`, `aria-checked`, off by default, held for the session, locked from Start the race like the other options); WHILE it is on, THE SYSTEM SHALL raise the tint target in a straight line from dusk to night (far layer ≤ 0.65 navy, mid, fence and near ≤ 0.30, track 0.30 to 0.50, A-874), from the start position that §4g gives for the clock (28% of the course on 30 s, 40% on every other clock) to 60%, and hold night to the finish. The drawn tint SHALL follow at no more than FR-310's 0.10 per second and SHALL be full by 60% of the course (tested to 60.5%) on every clock while the camera follows the leader. All layers and the track SHALL share one night weight, so they arrive together. The track's tint SHALL cover the ground, the road and the lane lines, and SHALL NOT darken runners, name tags, marks, chips, arch boards or panels. Every tag, chip and mark SHALL hold 3:1 against the ground at every step of the tint, ramp included (NFR-169); today's rim `#C9C3EE` does not, so WHILE Night race is on THE SYSTEM SHALL draw that rim in `#D4CFF2` or lighter, or use another fix that meets NFR-169 (§4f). At night the sun and its glow (FR-276) SHALL fade out with the tint, clouds SHALL take the tint, and sparkles (FR-273), lanterns and their glow SHALL be drawn above the tint (FR-318). Under Normal and Christmas the switch SHALL NOT show | FR | "Night race option"; Q-216 (a); "Darken the track too (Recommended)"; "Add track décor,Night comes sooner"; A-968 | G-22 |
| FR-318 | (changed 2026-12-26) WHILE the New Year theme is picked, with Night race on or off, THE SYSTEM SHALL apply the tint (FR-310, FR-311) to each layer and its moving parts as drawn, and SHALL draw in this order: far sky, bursts, far roofs (S1 and S5 pairs, roofs tinted as drawn; elsewhere bursts sit in the sky band over the tinted far layer), sky passes, mid, fence, near and track (each with its own tint), props' lanterns and sparkles, sprites, tags, chips and panels | FR | FR-285, FR-312, FR-317; observer M-01 | G-22 |
| FR-319 | (changed 2026-12-26) WHEN the race reaches FINISHED, THE SYSTEM SHALL keep the live arena on screen for 1,500 ms before Verification under every theme (`FINISH_SHOWN_MS`). WHILE the New Year theme is picked and its `finale` switch is on, IF a finale has started and 1,500 ms would cut it off, THEN THE SYSTEM SHALL wait until 4,000 ms after the first finisher instead (A-932); WHEN the host has pressed "Xem kết quả", or no runner finished, THE SYSTEM SHALL keep to 1,500 ms. Results, timing, places and the winner SHALL be the same with the finale on and off | FR | "Change both (Recommended)"; "Let the show finish (Recommended)"; A-932 | G-22 |
| FR-312 | (changed 2026-12-26) WHILE the New Year theme is picked, its `fireworksAll` and `skyTint` switches are on and the drawn tint is at least 0.10 (5% of the course), THE SYSTEM SHALL show at most 3 bursts on screen in every setting except the last (which keeps FR-285's 4), round, spread across the sky, of radius 20 to 24, each inside that setting's sky band (y 50 to its `skyLine`, at least 8 px clear of it) and clear of the NƯỚC RÚT panel and Top 10 as today, in code-drawn particles whose place, colour and timing come from burst index, world position and wall-clock phase; WHERE a setting shows the Normal scenery fallback (FR-267), its fireworks SHALL stay off. This item adds `skyLine` to S1's `anchors.json` (106, today's roofline in the code) | FR | "Through the whole race"; "C with A's fireworks (Recommended)"; "Bigger (Recommended)" | G-22 |
| FR-313 | (changed 2026-12-26) WHILE the New Year theme is picked and its `finale` switch is on, WHEN `finishedCount` first becomes at least 1, THE SYSTEM SHALL play a 4 s finale: up to 8 bursts of radius 20 to 24 on screen in the finish setting's sky band, and, in place of FR-279's burst, up to 120 mai petals, đào petals, lì xì and small bánh chưng and bánh tét from the finish arch for 2.5 s, below the sprites and tags; it SHALL play once per race and not again on Race again until a new race's first finisher. The bánh pieces are code-drawn (0 B). A race the clock decides has no finisher and no arena finale; the podium's fireworks (FR-315) are its show (A-887) | FR | "Bigger finish show"; "Finish and falling"; FR-279 | G-22 |
| FR-314 | WHILE reduced motion is set or the still toggle is on, THE SYSTEM SHALL draw every burst of FR-312, FR-313 and FR-315 fully open and still in fixed places, never fading or blinking, show the finale's pieces as a still scatter for 4 s, and set the tint at once to its course-position target, without FR-310's ramp (one step, never a pair of opposing changes) | FR | FR-280, FR-285, FR-293 | G-22 |
| FR-315 | (changed 2026-12-26) WHILE the New Year theme is picked and its `screenFireworks` switch is on, THE SYSTEM SHALL draw code-drawn bursts on a canvas behind the content of the podium (at most 6 on screen, radius up to 40, at most 4 open in any one 341 × 256 window, NFR-174) and results (at most 3, radius up to 28, in the header band, y 0 to 70), `aria-hidden`, under every control, text, panel and the podium's blocks or stand, for as long as the screen shows (Q-217 (a)). The places fit the scene behind them (FR-412, A-943): with scene 1 the podium's side bursts SHALL NOT overlap the lantern strings; with scene 2 the podium's two middle bursts SHALL have radius 24 and results SHALL show none. They also fit the stand: a burst that a stand's beam or roof would hide SHALL move or be left out, so some pairs show as few as two. On plain dark blue, with `screenBackground` off or the scene missing, scene 1's places apply on both screens | FR | "On the podium/results"; "Bigger (Recommended)" | G-22 |
| FR-316 | (changed 2026-12-26) WHILE the New Year theme is picked and `screenFireworks`, `podiumDecor`, `resultsDecor` or `sceneMotion` is on, THE SYSTEM SHALL show the still toggle of FR-293 on the podium and results screens too, WHILE `victoryStand` is on under New Year on the podium (three figures loop there, FR-413), and WHILE `sceneMotion` is on with a moving scene, on Rules and Cancelled as well, with the same label, state and session hold; WHILE it is on or reduced motion is set, the screen's scene, fireworks and décor SHALL be still, the confetti static and the celebrate and victory clips held on frame 0, as under reduced motion today | FR | WCAG 2.2 SC 2.2.2; Q-217 (a) | G-22 |
| FR-317 | (changed 2026-12-26) WHILE the New Year theme is picked, its `skyPass` switch is on and the race is in RACING, THE SYSTEM SHALL pass one sky pass across the sky band from one stage edge to the other at the start times of §4d, in 10 s (8 s on the 30 s clock); pass k, counted from 0, SHALL be the dragon when k mod 3 = 0, the paper lantern flock when 1 and the kites when 2 (Q-218 (a); 30 s and 60 s clocks see the dragon only, 90 s adds the flock, kites from 120 s); its stage position SHALL be a pure function of `clockSeconds` and `remainingMs`, ignore the camera, and be drawn above the far layer and bursts and below sprites, tags, chips and panels. WHILE reduced motion is set or the still toggle is on, the dragon SHALL stand still at a fixed point of the sky band for the whole of RACING, its whole box at least 8 px clear of the NƯỚC RÚT panel (x 491 to 789, y 52 to 116) and the Top 10 (x 1053 to 1269, y 56 to 300), and no pass SHALL move | FR | "Sky passes"; "Change both (Recommended)"; "Fly at the start (Recommended)"; version 13 FR-189; FR-277 | G-22 |

### 4.2 Scene, props and petals

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-320 | (changed 2026-12-26) WHILE the New Year theme is picked and its `tetProps` switch is on, THE SYSTEM SHALL draw Tết props along the course at prop slots listed per setting in `anchors.json` (this item adds S1's), in the look of direction C: red stalls carrying bánh chưng, bánh tét, mâm ngũ quả and mai and đào pots, with glowing lanterns; mai and đào trees besides those the S1 layers already hold; câu đối pairs; unlit firecracker strings; single props in the near strip; and one drum stage beside the start arch. Each slot SHALL name its prop, with no hash and no random choice (A-939); 6 to 14 props per 1,920 px of course, never more than 14 on a screen (A-885), with at least one mai or đào and one bánh chưng or bánh tét in every 1,920 px, and every prop kind at least once along the course. FR-321 places them, and tags, chips and panels SHALL stay readable over them (NFR-169) | FR | "Track-side props"; "Scene, much more"; "C with A's fireworks (Recommended)"; "Add track décor,Night comes sooner"; A-939 | G-22 |
| FR-321 | THE SYSTEM SHALL draw Tết props only behind the fence line or in the near strip below the last track row, never on a track row, never over the start or finish arch boards and chips, the lion dance's path or the track banners, and below sprites, tags, chips and panels | FR | Fairness: runner visibility; version 13 FR-195, FR-196 | G-22 |
| FR-322 | (changed 2026-12-26) THE SYSTEM SHALL use original drawings for the props, sky passes, screen décor, backgrounds and their moving parts (FR-412, FR-415; simple parts may be drawn by the game's code) and victory stands (FR-413), made in Claude Design or by the designer's own code through the ui-ux-designer-agent route, in the S1 layers' style and direction C for New Year. They SHALL be exported as WebP (transparent, except the backgrounds) under `public/art/themes/newyear/` in `props/`, `anim/`, `ui/` and `bg/screens/`, with one stand file under the Normal and one under the Christmas art folder, each folder with a `provenance.json` as FR-264's that names the tool; Virgo SHALL see every one at full size at the suite gate. The approved S1 layer pictures SHALL stay unchanged (Q-220 (a)) | FR | "Yes, the same way (Recommended)"; A-964; Q-220 | G-22 |
| FR-323 | (changed 2026-12-26) (changes FR-266) THE SYSTEM SHALL set the câu đối text as real type in Vietnamese in both interface languages (A-876), and FR-266's allowed painted text SHALL gain these two phrases, each checked by Virgo letter by letter at the suite gate; they appear along the track (FR-320), on Setup (FR-330) and as ornament on New Year's stand 3 (FR-413), `aria-hidden`. Firecracker strings SHALL be unlit, with no bang, smoke or flash | FR | FR-266; "Add track décor,Night comes sooner"; A-880, A-939, A-964 | G-22 |
| FR-325 | (adds to FR-272) WHILE the New Year theme is picked and its `petalsMore` switch is on, THE SYSTEM SHALL draw up to 160 falling petals in every setting through RACING in place of FR-272's 120, at least 40% mai (yellow) and at least 40% đào (pink), behind runners and tags; with `petalsMore` off, FR-272 is as today | FR | "Finish and falling" | G-22 |

### 4.3 Screens and wording

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-330 | WHILE the New Year theme is picked and its `setupDecor` switch is on, THE SYSTEM SHALL frame Setup with mai and đào branches, lanterns, a câu đối pair, lì xì and a bánh chưng and bánh tét pair; WHEN the host picks Normal or Christmas there, THE SYSTEM SHALL remove them at once and show that theme's Setup exactly | FR | "Screens décor"; "Screens" | G-22 |
| FR-331 | (changed 2026-12-26) WHILE the New Year theme is picked and its `podiumDecor` switch is on, THE SYSTEM SHALL show the Setup décor's branches and lanterns on the podium screen and bánh chưng and bánh tét beside the podium blocks or the victory stand, leaving out a part that the scene or stand already shows. The poses and clips follow FR-413 and the confetti FR-416; the winner's signal block stays only while the plain blocks show | FR | "Screens"; clarification; FR-413 | G-22 |
| FR-332 | WHILE the New Year theme is picked and its `resultsDecor` switch is on, THE SYSTEM SHALL show mai and đào branches, lanterns, lì xì and a bánh chưng and bánh tét pair on the results screen | FR | "Screens décor" | G-22 |
| FR-333 | THE SYSTEM SHALL mark all screen décor `aria-hidden` and non-interactive, place it where it covers no control and no text at 1920 × 1080 and 375 × 812, and show it still under reduced motion and the still toggle | FR | WCAG 2.2 SC 1.1.1, 2.5.3; version 13 FR-202, FR-203 | G-22 |
| FR-334 | WHILE the New Year theme is picked and its `wording` switch is on, THE SYSTEM SHALL override exactly `setup_title`, `deal`, `podium`, `race_again` and `new_race` with §4c's texts in the interface language, and show the Normal text for every other key, `final` included (A-875) | FR | "Tết wording"; version 13 FR-201 | G-22 |
| FR-412 | (new 2026-12-26) WHILE the New Year theme is picked and its `screenBackground` switch is on, THE SYSTEM SHALL show one of three Tết scenes in place of plain dark blue on the whole of the Rules, Podium, Results and Cancelled screens, side bars included, behind every fireworks canvas, décor, panel, text and control. The picture itself SHALL be a still file, `aria-hidden`, non-interactive and free of text; any movement over it comes from FR-415. **Stalls (A-940):** on Rules and Cancelled THE SYSTEM SHALL also draw two cake stalls over the scene, boats on scene 3, left and right of the card or panel, covering no text, panel or control; they are still, `aria-hidden`, belong to `screenBackground`, show only with a scene, and are left out with no error IF their file fails. **Pick (A-937):** THE SYSTEM SHALL pick a scene at random, each equally likely, when the app opens, and WHEN the host presses New race or Race again SHALL pick again between the two scenes not just shown, each equally likely. The first race keeps the opening pick, a restarted countdown keeps its race's pick, and every screen of one race SHALL show the same scene. The pick SHALL be made in the app layer only, never in `src/engine/`, never from or into the race seed, and SHALL NOT change the deal, winner, order or any result; a test SHALL be able to pin the scene. **Loading:** WHILE New Year is the theme, THE SYSTEM SHALL fetch only the picked scene's file for the current screen shape, and the other shape's only if the shape changes; it SHALL keep today's `#241B5E` under it, so that IF the file is slow or fails, THEN the screen SHALL look as it does today, with no error shown. WHEN the host picks Normal or Christmas, THE SYSTEM SHALL remove it at once | FR | "design a new background for Tết , instead of dark blue background color only"; "random"; A-937 | G-22 |
| FR-413 | (new 2026-12-26) WHILE a theme's `victoryStand` switch is on, THE SYSTEM SHALL show a drawn victory stand on the Podium in place of the three plain blocks. **Which:** under New Year one of three stands, picked as FR-412 picks the scene (at random, each equally likely, when the app opens; again between the two not just shown at each New race or Race again; app layer only, never from or into the race seed; a test can pin it) but by its own separate draw, so that each of the 9 pairs can come up; under Normal the plain version of stand 1; under Christmas its own stand, "Hiên gỗ phủ tuyết" (Snowy porch). **What it shows:** the same facts as today, namely the places, names, role names and the time or "Chọn ngẫu nhiên", plus the word "Người thắng" / "Winner" by the first place; 1st in the middle and highest, 2nd at its left, 3rd at its right, the winner the strongest thing on the screen. IF the race has two places or one, THEN it SHALL show only those steps. The drawing SHALL be still, `aria-hidden` and free of text (stand 3's two câu đối are ornament under FR-323's rules); place numbers and all other text stay HTML. **Poses (A-962):** the winner plays the clip it plays today. WHEN the Podium shows on a stand, THE SYSTEM SHALL load one clip each for second and third: under New Year `celebrate`, as the winner has today, or `victory` for a role that `celebrate.json` does not list (FR-286's rule, unchanged); under Normal and Christmas `victory`. Until its clip is ready, or IF it fails, each SHALL stand in idle as today; then it plays the clip from frame 0: under New Year in a loop, which the still toggle stops (FR-316); under Normal and Christmas, which have no such toggle, for at most 5 s from its first frame, after which it stands still (A-967). The winner loops as today. WHILE reduced motion is set or the still toggle is on, every figure SHALL hold frame 0. **Fallback:** THE SYSTEM SHALL fetch only the stand in use, when its theme is picked; IF the switch is off, or the picture is slow or fails to load, THEN it SHALL show today's blocks with second and third in idle, with no error | FR | "redesign Victory podium / Victory stand"; "Random, all three"; "All three themes"; "1. Snowy porch"; "Yes, let them celebrate (Recommended)"; A-944, A-960 to A-962, A-967 | G-22 |
| FR-414 | (new 2026-12-26) WHILE a scene of FR-412 shows and the `glassPanels` switch is on, THE SYSTEM SHALL draw these panels as dark see-through glass, at the designer's "clearer" strength and with no blur anywhere, so that the scene and its movement show behind them: the Results list and its top cards, the Rules card, and the Cancelled notice and standings. Their text SHALL be white; the white Rules and Cancelled cards become dark glass (A-963). Outline buttons and the still toggle, when off, SHALL have the same glass and a white border; the filled buttons stay solid (A-942). WHILE the device asks for reduced transparency (`prefers-reduced-transparency: reduce`), more contrast (`prefers-contrast: more`) or forced colours, or the browser cannot blend the glass, THE SYSTEM SHALL draw them as solid `#241B5E` (the system's own colours under forced colours). IF the switch is off while a scene shows, THEN they SHALL be solid `#241B5E` with white text; IF no scene shows, THEN they SHALL be today's. The race's Top 10, clock bar and every other race panel SHALL NOT change | FR | "and the others, can apply glass or a small transparent, so that I can see the background with background animation"; "Clearer, no blur (Recommended)"; A-945, A-963 | G-22 |
| FR-415 | (new 2026-12-26) WHILE a scene of FR-412 shows and the `sceneMotion` switch is on, THE SYSTEM SHALL move small parts over its still picture slowly and in a loop, as in the preview Virgo approved (`design/wi-20261224-01/preview.html`): lanterns sway and glow, petals fall, thin clouds pass, water ripples and floating lanterns drift; the parts SHALL be small images or code, `aria-hidden` and non-interactive, and their places SHALL be a pure function of the time passed in, with no random source. No part SHALL blink; a glow SHALL take at least 3 s from dim to bright and back. WHILE reduced motion is set or the still toggle is on, THE SYSTEM SHALL show the scene still, every part at a fixed place. IF a part's file fails, THEN that part SHALL be left out, with no error. WHILE none of the four screens shows, THE SYSTEM SHALL run no scene animation, so the race is not slowed | FR | "and the others, can apply glass or a small transparent, so that I can see the background with background animation"; "Good as it is (Recommended)"; A-946 | G-22 |
| FR-416 | (new 2026-12-26) WHILE a theme's victory stand shows, THE SYSTEM SHALL keep the Podium's confetti from lowering the title, the greeting or any other text there below 4.5:1 at any moment, whatever a piece's colour; today white and coloured pieces pass behind the white title. The designer picks the way, for example a clear lane or a plate behind the text (A-963); the confetti stays otherwise as it is, static under reduced motion. With the stand off, the confetti is today's | FR | WCAG 2.2 SC 1.4.3; design spec "Text on the backgrounds" | G-22 |

### 4.4 Runners' items (moved out)

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-340 | (changed 2026-12-26) Withdrawn. THE SYSTEM SHALL take runners' Tết hand items from the outfits of WI-20261225-01 (FR-404) as they are; nothing to build. The 195 outfits, 65 with a Tết hand item, are live since 2026-12-26 | FR | "Draw them with the outfits (Recommended)" | - |
| FR-341 | (changed 2026-12-26) Withdrawn. THE SYSTEM SHALL follow FR-340; nothing to build | FR | As FR-340 | - |
| FR-342 | (changed 2026-12-26) Withdrawn. THE SYSTEM SHALL follow FR-340; nothing to build | FR | As FR-340 | - |

### 4.5 Switches, gate and fairness

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-345 | (changed 2026-12-26) THE SYSTEM SHALL show Virgo at one suite gate: 1920 × 1080 screenshots of each setting with props (EN and VI); each sky pass kind mid-pass (from the harness at a set race time, no race over 60 s); fireworks in S1 to S5 with night race off and on; the finale; setup, podium and results with fireworks and décor in EN and VI and at 375 × 812; all three scenes on Rules, Podium, Results and Cancelled in EN and VI at both sizes, each with glass panels, with the solid panels, and as a 10 s capture of its movement; the New Year stands in all 9 pairs and on plain dark blue, and the Normal and Christmas Podiums, each with three, two and one places, a rider, a companion and 40-character names, in EN and VI at both sizes, with the fallback; the Christmas stand is the Snowy porch he picked on 2026-12-26; the same views under reduced motion and the still toggle; a 10 s capture of each moving part and the NFR-165 scan report. A part SHALL go into the merge switched on only after his approval is quoted in `handoff.md`; an unapproved part ships off, a stand in its own theme only, and is named in the closing report | FR | Version 13 FR-205; FR-267 | G-22 |
| FR-346 | (changed 2026-12-26) THE SYSTEM SHALL take every new part from the theme entries with one switch each, 16 in all (`skyTint`, `nightRace`, `fireworksAll`, `finale`, `screenFireworks`, `skyPass`, `tetProps`, `petalsMore`, `setupDecor`, `podiumDecor`, `resultsDecor`, `wording`, `screenBackground`, `victoryStand`, `glassPanels`, `sceneMotion`), with a `cutStep` where §4a gives one (`nightRace`, `wording` and the parts §4a marks "not cut" have none); `fireworksAll` and `nightRace` act only with `skyTint` on, `glassPanels` and `sceneMotion` only with `screenBackground` on; with `finale` off FR-279 plays as today; `victoryStand` SHALL be in all three theme entries, each turned on or off alone, and names its stands as data; the Normal and Christmas entries SHALL keep the other 15 as they are at the merge base: off, except the `setupDecor`, `podiumDecor`, `resultsDecor` and `wording` that Christmas already has on for its own village and words | FR | Version 13 FR-204; version 14 FR-280 | G-22 |
| BR-65 | (changed 2026-12-26) Every part of this item decides appearance only. None reaches the engine or changes speed, odds, seed, lane, places or the winner; the night race switch is not passed to the engine and not stored in the seed, the replay or the results. The sky pass reads only `clockSeconds` and `remainingMs`, the finale only `finishedCount`, the wait of FR-319 only that finale's start, FINISHED and a pressed skip, the tint only the camera's course position and the chosen clock preset (§4g); none reads a seed, random source, role, name, lane or runner position, except that the background pick and the stand pick each draw their own random number in the app layer (FR-412, FR-413, NFR-162), and the Podium reads the finished result to show it, as today. BR-16 gains this exception for the sky pass and the finale, as BR-50 did | BR | Fairness rule (CLAUDE.md); BR-50 | G-22 |
| BR-66 | A Tết label names the same action and object as its Normal label and may only add festive words; no two controls on one screen share a label in either language; no label, greeting, câu đối or prop calls a role official, and the setup credit (FR-38) stays | BR | MV-07; BR-32; FR-38 | G-22 |
| BR-67 | (changed 2026-12-26) Props, passes, décor, the backgrounds and the victory stands are original drawings, made in Claude Design or by the designer's code; none copies, traces or recreates publisher art, the 16 reference-sheet characters, Virgo's plate or mockup, or a trademarked character | BR | CLAUDE.md art rules; BR-33; FR-265 | G-22 |

### 4.6 Non-functional

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| NFR-160 | (changed 2026-12-26) Under Normal and Christmas everything except the Podium screen stays pixel-identical: the arena, screen and race UI hashes of NFR-100, NFR-101 and NFR-136, re-recorded at this item's merge base (today 399b8c46), match at merge. With `victoryStand` off in that theme's entry, its Podium hash matches too. With it on, only the stand, the poses and clips of second and third (at most 5 s, FR-413) and the confetti fix (FR-416) change there; the winner's clip plays as today. No existing file changes under `public/art/sprites/` and `public/art/themes/christmas/`; each gains only its stand and its record. No Night race switch, no still toggle, no Tết background and no glass panel shows on any of their screens | NFR | Version 16's scope (New Year only, accepted by Virgo at P2), narrowed by "All three themes"; Virgo's own exception to rule R-025 | G-22 |
| NFR-161 | (changed 2026-12-26) Under New Year with every new switch off and night race off, the arena, screen and race UI hashes recorded at this item's merge base (today 399b8c46, with all 195 outfits; fixed seed, reduced motion, EN and VI) match. No New Year record exists yet: today's records in `docs/delivery/WI-20261223-02/records/` cover Normal and Christmas only, so the first task takes one before any code changes | NFR | Regression guard | G-22 |
| NFR-162 | (changed 2026-12-26) 0 lines change under `src/engine/`; the seeded-race tests give the same winners and order in 100% of cases under every theme with night race on and off; the sky pass function returns the same position for the same elapsed time on 1,000 calls; new modules make 0 calls to `Math.random`, `performance.now` or `Date` (time comes from the frame loop's argument). One exception, for the scene pick of FR-412 and the stand pick of FR-413: a function in `src/app/` makes one call of its own for each to `crypto.getRandomValues`, the platform source `drawSeed` uses, passed in so that a test can pin either. These are separate calls: they never read, set, derive from or advance the race seed or the engine's streams, `?seed=` does not fix them, and no value goes to the engine or the replay. Checks: with one seed and each of the 9 pairs pinned, the deal, winner, order and times are identical; over 3,000 simulated picks no scene and no stand repeats back to back, each has a share of 33.3 ± 3 points, and each pair 11.1 ± 2 points | NFR | BR-65; NFR-88; A-937, A-960 | G-22 |
| NFR-163 | (changed 2026-12-26) Under New Year with every live part and every new part on, night race off and on, 200 runners in their outfits and the finale in view, NFR-01 passes on the reference desktop (A-752): median ≥ 55 fps and 1% low ≥ 45 fps, 60 s race, each of 3 seeds (one seed today: 120.5 and 107.5); the Podium and Results keep NFR-208's rates | NFR | NFR-01; NFR-102 | G-22 |
| NFR-164 | (changed 2026-12-26) Each new part keeps to its line in §4a, measured by NFR-135's method; the new parts together add at most 1.6 ms to the median frame time (all new on minus all new off), on 60 s races; the flock and the kites are measured by setting the pass kind in the harness | NFR | NFR-135 | G-22 |
| NFR-165 | (changed 2026-12-26) NFR-139's scan and thresholds (≤ 3 general or red flashes in any 1 s in any 341 × 256 window stepped every 32 px; flash area 21,824 px) pass on 1280 × 720 captures of: a 60 s race with night race off and on; the finale from 2 s before the first finisher to Verification (FR-319), 3 seeds; one 10 s pass each of the flock and the kites, from the harness; the Podium for 10 s from its first frame, confetti included, for each of the 9 pairs and under Normal and Christmas; and 10 s each of Results, Rules and Cancelled on each of the three scenes with movement and glass on (the fireworks loop is 2.4 s); the caps of NFR-174 hold as well | NFR | WCAG 2.2 SC 2.3.1; NFR-139 | G-22 |
| NFR-174 | (changed 2026-12-26) With reduced motion off and the still toggle off, by construction, for the bursts of FR-312, FR-313 and FR-315: radius ≤ 24 px in the race and finale with at most 8 open in any one window, ≤ 40 px on the podium with at most 4, ≤ 28 px on results with at most 3 (none with scene 2), so the open circles cover at most 66.3%, 92.1% and 33.9% of the flash area (§4e); at most 2 burst starts per 1 s in any one window; tint alpha changes by at most 0.10 per second with motion on, on every clock (§4g); no full-sky or full-screen brightening. Under reduced motion or still, bursts are open and still and the tint is set to its course-position target (FR-314), so it changes only as the camera moves; the flash scan of NFR-165 is also run under reduced motion with a find-runner jump away and back | NFR | WCAG 2.2 SC 2.3.1; "Bigger (Recommended)"; A-934; observer M-01, m-01 | G-22 |
| NFR-175 | (changed 2026-12-26) The time from FINISHED to the Verification screen is 1,500 ± 100 ms under Normal, Christmas and New Year with `finale` off. Under New Year with `finale` on it is the larger of 1,500 ms and 4,000 ms less the time since the first finisher, ± 100 ms, so never above 4,100 ms; after "Xem kết quả" and with no finisher it is 1,500 ± 100 ms. Unit tests cover gaps of 0, 1, 2.5 and 5 s, a skip and a clock-decided race; one 30 s race confirms it on screen. Seeded-race results (places, winner, finish times) are identical with the finale on and off | NFR | FR-319; A-932; BR-65 | G-22 |
| NFR-166 | (changed 2026-12-26) Under reduced motion, and with the still toggle on, two frames 1 s apart are identical pixel for pixel in READY, in RACING with the camera held (a sky pass, bursts and props in view), during the finale, and on Rules, Podium, Results and Cancelled with each scene and stand; under reduced motion the Normal and Christmas Podiums too; NFR-93 and NFR-108 still pass | NFR | FR-314; SC 2.2.2 | G-22 |
| NFR-167 | (changed 2026-12-26) New image files total at most 450,000 B as WebP (props ≤ 215,000 B, extra petal frames ≤ 5,000 B, sky passes ≤ 150,000 B, of which the dragon ≤ 110,000 B, screen décor ≤ 80,000 B), each file ≤ 150,000 B; on top, the three backgrounds at most 400,000 B together: six pictures (each scene wide and tall) and the sheet with the stalls and boats of Rules and Cancelled, each file ≤ 120,000 B (A-938, A-940; if the podium and results décor use the same sheet, it counts once, here), their moving parts at most 60,000 B for all three scenes (A-946), and the three New Year stands at most 30,000 B each, 90,000 B together (A-966). New Year's images outside the character folders still total at most 3,950,000 B: 77,252 today + 450,000 + 400,000 + 60,000 + 90,000 = 1,077,252 B, leaving 2,872,748 B for M2. Christmas's stand is at most 30,000 B, record included, so its folder reaches at most 7,083,724 B of NFR-77's 7,100,000 B; Normal's stand is at most 30,000 B on 6,362,181 B; every role's four strips stay ≤ 15,000 B (NFR-103); resident textures stay ≤ 64 MB (NFR-131) and NFR-132's 0 decode long tasks holds with the new sheets, checked over a 60 s race only; `theme_gates.py` enforces the bytes. NFR-133's folders gain `props/` and `ui/`, and one stand file each for Normal and Christmas, which `e2e/journey-budget.spec.ts` must allow; `theme_gates.py` counts New Year's `props/` and `ui/` here, not in the 10,000,000 B of the character folders | NFR | Brief scope; NFR-130 to NFR-133 | G-22 |
| NFR-168 | (changed 2026-12-26) Gzipped JS at most 15,360 B and gzipped CSS at most 4,096 B above this item's merge base (A-877). Measured at 399b8c46: JS 488,333 B and CSS 9,139 B, so the limits are JS 503,693 B and CSS 13,235 B. `e2e/journey-budget.spec.ts` enforces both, but it still counts from df024454 (JS 478,830, CSS 8,360), where JS stands at +9,503 of +10,240: only 737 B are left there. The first task therefore records this item's base in a new file and points the test's `BASE` at it, with its JS allowance raised to 15,360 B; the CSS allowance stays 4,096 B | NFR | Virgo at G0 (Brief D-1); NFR-105 | G-22 |
| NFR-169 | (changed 2026-12-26) NFR-134 holds with props, sky passes and the tint at each step of 0.05 from 0 to its maximum (dusk, and night with night race on, track included): every tag, chip and mark plate or its rim ≥ 3:1 against at least 99% of the tag band's pixels, with câu đối, firecracker strings and the added trees in view; every new firework, petal, prop, pass and décor colour has ΔE ≥ 10 from `#FFD23F`, measured on the source colours (stands, scenes, the winner's plaque and the yellow buttons are outside this rule, A-969); screen text ≥ 4.5:1, on the scenes too (NFR-205); axe reports 0 colour-contrast violations on setup, podium and results in EN and VI | NFR | NFR-134; RK-85; §4f; A-969 | G-22 |
| NFR-170 | (changed 2026-12-26) Under New Year, in EN and VI, on Setup, Rules, Podium, Results and Cancelled, and on the Normal and Christmas Podiums: 0 pairs of controls with the same accessible name; each control's accessible name contains its visible text; every control is the element hit at its own centre at 1920 × 1080 and 375 × 812; no screen scrolls sideways; a missing override key in either language fails `pnpm typecheck` | NFR | BR-66; NFR-94, NFR-95 | G-22 |
| NFR-171 | (changed 2026-12-26) Withdrawn with FR-340 to FR-342; WI-20261225-01 checked its own outfits | NFR | FR-404 | - |
| NFR-172 | (changed 2026-12-26) Sky passes start exactly at §4d's times: 1, 1, 2, 3, 4, 6 and 13 passes on the 30, 60, 90, 120, 180, 300 and 600 s clocks. No pass overlaps a lion dance pass (8 + 40k to 18 + 40k s) or runs once the NƯỚC RÚT panel is due (from 0.9 × clock − 10 s). Under reduced motion or still, the standing dragon's box keeps FR-317's 8 px clearance. The 30 s pass is settled by Virgo's answer to Q-256. A unit test proves all seven clocks and that box from the functions themselves; no long race is played | NFR | FR-317; "Fly at the start (Recommended)"; NFR-138; `finalStretchDue` | G-22 |
| NFR-173 | (changed 2026-12-26) The merge to `main` and the release are planned for 2027-01-20 (Q-222 (a)), or earlier if Virgo says so, as he did for the last two items. IF this item is not merged by 2027-02-03, THEN it merges right after M2 (2027-02-04) and before Tết (2027-02-06). The merge and the push to the live site each need his own yes | NFR | "20 Jan 2027 (Recommended)"; "Release it now"; "Release now"; Tết 2027-02-06 | G-22 |
| NFR-205 | (new 2026-12-26) For each of the three scenes, on Rules, Podium (all 9 pairs), Results and Cancelled, in EN and VI at 1920 × 1080 and 375 × 812, at every moment of its movement: every text, control label and control border that stands on the scene or on a panel over it has ≥ 4.5:1 against every pixel behind it, bursts, confetti and moving parts included, and the focus ring ≥ 3:1. Moments are checked every 100 ms through one full loop, or 60 s if the loop is longer, by stepping the time, not by waiting. The scene fills the screen with no uncovered bar and no stretching; axe reports 0 violations; with the scene's file blocked, each screen's hash equals the one with `screenBackground` off. By the design's measurement a pure white pixel behind the glass still leaves 4.72:1; the running build confirms it | NFR | FR-412, FR-414 to FR-416; A-942; WCAG 2.2 SC 1.4.3, 1.4.11 | G-22 |
| NFR-206 | (new 2026-12-26) With a victory stand on, in EN and VI at 1920 × 1080 and 375 × 812, with three, two and one places, for all 9 New Year pairs, each New Year stand on plain dark blue, and the Normal and Christmas Podiums: every text on the screen, title and greeting included, has ≥ 4.5:1 against every pixel behind it at every moment, confetti included (FR-416); no text is clipped, cut short or overlapped, 40-character names included; every pose is whole, mounts and companions included, and covers no text; nothing overlaps a control. The text of the places is the same with the stand on and off, but for "Người thắng" / "Winner". Second and third add at most 2 requests to today's when the Podium shows, one clip each and no other: under New Year `celebrate` (`victory` for an unlisted role), so NFR-104's 3 celebrate strips for three places still hold; under Normal and Christmas `victory`. All are files the game already ships. With the stand's file blocked, the Podium's hash equals the one with `victoryStand` off on the same scene | NFR | FR-413, FR-416; WCAG 2.2 SC 1.4.3 | G-22 |
| NFR-207 | (new 2026-12-26) Each glass panel meets NFR-205. Under `prefers-reduced-transparency: reduce`, `prefers-contrast: more`, forced colours, and with no blend support, each is solid and meets it as well. No `backdrop-filter` and no blur filter is used on any screen. The race's Top 10, clock bar and other race panels match their hashes at the merge base with `glassPanels` on and off, every other new switch off and Night race off, as in NFR-161 | NFR | FR-414; "Clearer, no blur (Recommended)"; A-945, A-963 | G-22 |
| NFR-208 | (new 2026-12-26) Podium and Results under New Year, with a moving scene, glass panels, fireworks, décor and a victory stand all on, keep a median ≥ 55 fps and a 1% low ≥ 45 fps at 1920 × 1080 over 30 s on the reference desktop (A-752), once per scene, each with a different stand, with 200 rows on Results; the Normal and Christmas Podiums keep the same rates. IF the target is missed, THEN moving parts are halved first, and stopping the movement asks Virgo. The race's figures (NFR-163) do not change. Movement passes NFR-165's flash scan | NFR | FR-413 to FR-415; A-945, A-946; NFR-01 | G-22 |
| NFR-209 | (new 2026-12-26) For this item a short set of tests, named in the Brief, replaces rule R-022's one full browser run before the merge. Every requirement or check it leaves out SHALL be listed as not tested, never as passed, in the question that asks Virgo for the merge. The exception ends with this item | NFR | "Short set (Recommended)"; A-965 | G-22 |

### 4a. Frame and byte budgets, cut order

| Part (FR) | On screen | Bytes | Frame cost | Still form | Cut step |
|---|---|---|---|---|---|
| Sky tint, dusk and night (FR-310, FR-311) | 1 overlay per layer, and the track at night | 0 B | ≤ 0.1 ms | by course position | not cut |
| Fireworks through the race (FR-312) | ≤ 3 bursts, ≤ 4 in the last setting (FR-285's 0.4 ms there), radius ≤ 24 | 0 B | ≤ 0.3 ms | open, still | 4: to 1 burst; 6: off (gate) |
| Finale (FR-313) | ≤ 8 bursts, radius ≤ 24, ≤ 120 pieces, 4 s | petal and lì xì frames; bánh code-drawn, 0 B | ≤ 0.6 ms during the finale | open, still scatter | 5: to 4 bursts |
| Screen fireworks (FR-315) | ≤ 6 podium, radius ≤ 40; ≤ 3 results, radius ≤ 28 | 0 B | NFR-208 | open, still | not cut |
| Sky passes (FR-317) | 1 pass | ≤ 150,000 B | ≤ 0.2 ms | dragon fixed | 3 (gate) |
| Tết props (FR-320) | ≤ 14 per 1,920 px | ≤ 215,000 B | ≤ 0.3 ms | still | 1: to 6 per 1,920 px; 7: off (gate) |
| More petals (FR-325) | ≤ 160 | FR-272's ≤ 10,000 B + ≤ 5,000 B (NFR-167) | ≤ 0.1 ms over FR-272 | fixed places | 2: back to 120 |
| Screen décor (FR-330 to FR-332) | HTML | ≤ 80,000 B | — | still | not cut |
| Background scenes (FR-412) | 1 of 3 on 4 screens, with 2 stalls or boats on Rules and Cancelled; none in the race | ≤ 400,000 B: 6 pictures, one loaded at a time, and the stall sheet; each file ≤ 120,000 B | NFR-208 | always still | not cut |
| Moving parts (FR-415) | on those 4 screens only | ≤ 60,000 B | NFR-208 | fixed places | 1st on these screens: halved; 2nd: off (gate) |
| Glass panels (FR-414) | on those 4 screens only | 0 B | NFR-208 | as moving | not cut |
| Victory stand (FR-413) | 1, on the Podium, every theme | ≤ 30,000 B each: 3 New Year, 1 Normal, 1 Christmas | NFR-208 | always still; figures on frame 0 | not cut |

Total new ≤ 1.6 ms (A-881). If NFR-163 fails, switch off in cut-step order and re-measure after each step; a step marked "gate" asks Virgo first. The steps of the four background screens are their own order, used only if NFR-208 fails.

### 4b. Parts at the suite gate (16)

Sky tint · night race · fireworks through the race · finale · screen fireworks · sky passes (3 kinds) · Tết props · more petals · setup décor · podium décor · results décor · wording · background scenes (3) · victory stand · glass panels · scene movement: one per switch of FR-346. The victory stand is approved five times: three New Year stands, Normal's and Christmas's.

### 4c. Wording (A-875; design may polish)

| Key | Normal EN / VI | Tết EN | Tết VI |
|---|---|---|---|
| `setup_title` | Race setup / Thiết lập cuộc đua | Tết race setup | Thiết lập cuộc đua ngày Tết |
| `deal` | Deal the roles / Chia vai | Deal the Tết roles | Chia vai ngày Tết |
| `podium` | Podium / Bục trao giải | Tết podium | Bục trao giải ngày Tết |
| `race_again` | Race again / Đua lại | Race again for Tết | Đua lại mừng Xuân |
| `new_race` | New race / Cuộc đua mới | New Tết race | Cuộc đua mừng Xuân mới |

### 4d. Sky pass start times

The panel opens at 0.9 × clock − 10 s and the lion dance runs at 8 + 40k s, so a 10 s pass fits only in the windows between them.

| Clock | Panel opens | Lion dance starts | Sky passes start (kind) | Count |
|---|---|---|---|---|
| 30 s | 17 s | 8 | **0, crossing in 8 s** (dragon) | 1 |
| 60 s | 44 s | 8, 48 | 18 (dragon) | 1 |
| 90 s | 71 s | 8, 48 | 18 (dragon), 58 (flock) | 2 |
| 120 s | 98 s | 8, 48, 88 | 18 (dragon), 38 (flock), 58 (kites) | 3 |
| 180 s | 152 s | 8 to 168, every 40 | 18, 58, 98, 138 | 4 |
| 300 s | 260 s | 8 to 288, every 40 | 18 to 218, every 40 | 6 |
| 600 s | 530 s | 8 to 568, every 40 | 18 to 498, every 40 | 13 |

- **30 s has no free 10 s window.** Only 0 to 8 s is free. Virgo chose "Fly at the start (Recommended)" (Q-256): a dragon that crosses in 8 s from the start signal: it overlaps nothing, but flies a quarter faster and before any fireworks. Starting at 7 s would share 9 s with the lion dance.
- **120 s** keeps the three kinds Virgo picked by using the free 18 to 48 s for two passes (A-933).

### 4e. Burst area against the flash limit

The limit is 21,824 px, 25% of a 341 × 256 window (NFR-139). A burst counts as its full circle, π r².

| Screen | Radius | One burst | Bursts in one window | Total | Share of 21,824 px |
|---|---|---|---|---|---|
| Version 16, race | 20 | 1,256.6 px | 8 | 10,053 px | 46.1% |
| Race and finale | 24 | 1,809.6 px | 8 | 14,476 px | 66.3% |
| Podium | 40 | 5,026.5 px | 4 | 20,106 px | 92.1% |
| Results (none with scene 2) | 28 | 2,463.0 px | 3 | 7,389 px | 33.9% |

- Eight race bursts stay 7,348 px under the limit. A fifth podium burst in one window (25,133 px) would pass it.
- Radius 24 is the most that fits: the sky runs from y 50 to 98 (`skyLine` 106 less 8 px), 48 px high.
- The table covers bursts only. Falling pieces and the podium's 36 confetti pieces come on top, so NFR-165's scan decides. The circle overstates a burst: today's draws at most 37 squares of 9 px, 333 px.

### 4f. Tag contrast while the night tint rises

A tag passes when its 92% plate or its 1 px rim has 3:1 against the ground. Calculated with the live colours: plate `#241B5E`, rim `#C9C3EE`, New Year's track, navy `#0E1A3A` (`tag-contrast-check.py`, output in `tag-contrast-check.txt`).

| Ground | Lowest with today's rim | Tint where it is under 3:1 | Lowest with rim `#D4CFF2` |
|---|---|---|---|
| Road `#C8704F` | 2.92 | 0.170 to 0.215 | 3.07 |
| Darker lanes `#C06A4A` | 2.92 | 0.125 to 0.165 | 3.07 |
| Specks `#B5603F` | 2.92 | 0.040 to 0.085 | 3.08 |
| Lane lines `#FFF2D5` at 65% on the road | 2.93 | 0.495 and above | 3.06 |

- **A lighter rim fixes all four** and is the recommended way.
- **A track tint separate from the sky's** works only if it jumps from 0 to at least 0.22 in one step and stays under 0.495, which breaks the limit of 0.10 per second (FR-310, NFR-174). A different tint colour hardly helps: the gap comes from the ground's brightness, whatever its hue.

### 4g. Where night starts, per clock

| Clock | Change starts at | Target is full night at | Full night drawn, median | Latest race |
|---|---|---|---|---|
| 30 s | **28%** | 60% | 60.0% | 60.2% |
| 60 s | 40% | 60% | 60.0% | 60.0% |
| 90, 120, 180, 300 and 600 s | 40% | 60% | 60.0% | 60.0% |

- **Why 28%.** The far layer goes from 0 to 0.65 at no more than 0.10 per second, so full night needs at least 6.5 s. At the usual pace of a 30 s race that is about 24% of the course, and the leader is often faster just then. From 40% it came at 63.6% (median) to 68.7%; from 30% it was past 60.5% in 0.1% of races, with 60.8% the latest; from 28% in none.
- **How it was checked.** The game's own movement code, with 1 to 200 runners: 11,000 races on 30 s and on 60 s, and 1,600 on each longer clock (`night-curve-sim.mjs`, output in `night-curve-sim.txt`). No long race was played.
- **Dusk is full before night starts** on 30 s as well: at 20.0% of the course (median), 20.2% at the latest, over 1,800 races.
- The figures hold while the camera follows the leader. After a jump to another runner the tint catches up at the same rate, so it may be later.

## 5. Non-goals

| ID | Non-goal | Reason |
|---|---|---|
| NG-105 | Sound: firecracker bangs, drum beats, a New Year music change | Not asked; audio is its own item |
| NG-106 | Strobes, screen or sky flashes, white-outs, camera shake, smoke | Flash safety (NFR-165) |
| NG-107 | (changed 2026-12-26) Night race, fireworks, props, new décor, backgrounds or glass under Normal or Christmas. Only their Podium changes: stand, poses and confetti (FR-413, FR-416) | Version 16's scope; "All three themes"; NFR-160 |
| NG-108 | Anything the host can click or follow on props, passes or fireworks; collectibles | Decoration only (BR-65); NG-93 |
| NG-109 | (changed 2026-12-26) New clips, outfits or body changes; back pieces. Second and third use celebrate and victory clips that already ship | NG-94, NG-100, NG-101 stand |
| NG-110 | Redrawing the approved S1 layer files | Q-220 (a); S2 to S5 follow M2 |
| NG-111 | (changed 2026-12-26) Décor or wording on reveal, rules, countdown, stop, verification, cancelled screens or the race HUD. The background scenes with their movement, glass panels and still toggle (FR-412, FR-414, FR-415) are the one exception, on Rules and Cancelled. Their cake stalls and boats are part of that exception (FR-412, A-940); Setup, Reveal and Verification keep their backgrounds | Virgo named Setup, Podium and Results; the picture replaces dark blue only |
| NG-112 | An image model for any art | NG-96; revision 3.1 route |

## 6. Stories (Epic-13, Tết suite)

| Story | Covers | Size |
|---|---|---|
| Story 13.1 Dark sky and night race | FR-310, FR-311, NFR-169 | M |
| Story 13.2 Fireworks through the race and the finale | FR-312 to FR-314, FR-319, FR-325, NFR-165, NFR-166, NFR-174, NFR-175 | M |
| Story 13.3 Screens: fireworks, still toggle, décor, wording | FR-315, FR-316, FR-330 to FR-334, NFR-170 | M |
| Story 13.7 Tết backgrounds, movement and glass panels | FR-412, FR-414, FR-415, NFR-205, NFR-207, NFR-208 | L |
| Story 13.8 Victory stand, all three themes | FR-413, FR-416, NFR-206 | L |
| Story 13.4 Scene: props and sky passes | FR-317, FR-318, FR-320 to FR-323, NFR-167, NFR-172 | L |
| 13.5 Runners' items | Withdrawn: delivered by WI-20261225-01 | - |
| Story 13.6 Gate, budgets, merge | FR-345, FR-346, NFR-160 to NFR-164, NFR-168, NFR-173, NFR-209 | S |

**Design check needed: yes.** The Night race switch on Setup, the still toggle on podium and results, the décor layout at 375 × 812, the prop sheet, the sky pass art, the three moving scenes, the glass panels, the five victory stands (Christmas's picked: Snowy porch) and the confetti fix.

```gherkin
Feature: More fireworks and the Tết suite

  Scenario: Fireworks run through the race at dusk
    Given New Year is picked, night race is off and every new switch is on
    When the camera passes 20% of the course
    Then the far layer is at dusk and at most 3 bursts show in the sky band

  Scenario: The winner crosses
    Given New Year is picked and the finale switch is on
    When the first runner finishes
    Then up to 8 bursts and a burst of mai and đào petals and lì xì play for 4 s
    And the finishing order and the winner equal those of the same seed under Normal

  Scenario: Night race
    Given New Year is picked and the host turns Night race on in Setup
    When the camera, following the leader, has reached 60.5% of the course on any clock, 30 s included
    Then the scene and the track are at night, the runners keep their colours
    And every tag meets 3:1 contrast, then and at every step before it
    And no tint has moved faster than 0.10 per second

  Scenario: The track is dressed for Tết
    Given New Year is picked and the Tết props switch is on
    When the camera runs the whole course
    Then stalls, cakes, pots, mai and đào trees, câu đối and unlit firecracker strings have all been seen
    And no screen holds more than 14 props, and none stands on a track row or over a tag, chip or panel

  Scenario: A close finish does not cut the finale
    Given New Year is picked, the finale switch is on and 2 runners race
    When the second runner finishes 0.5 s after the first
    Then Verification shows 3.5 s after FINISHED, when the finale ends

  Scenario: The dragon stays clear of the NƯỚC RÚT panel
    Given New Year is picked and the clock is 30 s
    Then the dragon crosses from 0 to 8 s and no other pass starts

  Scenario: The Tết background fails to load
    Given New Year is picked and the background file is blocked
    When the podium shows
    Then it stands on today's dark blue with no error message

  Scenario: The background changes from race to race, the result does not
    Given New Year is picked and a race showed scene 1 on the podium and results
    When the host presses Race again
    Then the next race shows scene 2 or scene 3 on every one of its screens
    And with the same seed the winner and order are the same for all three scenes

  Scenario Outline: The background moves behind the panels
    Given New Year is picked, scene <scene> is pinned and glass panels are on
    When the results show 200 runners
    Then the scene moves gently behind the list
    And every text keeps 4.5:1 through the whole loop

    Examples:
      | scene |
      | 1     |
      | 2     |
      | 3     |

  Scenario: Still stops the background everywhere
    Given New Year is picked and a scene is moving on the rules, podium, results or cancelled screen
    When the host turns Still scenery on
    Then two frames 1 s apart are identical

  Scenario: Reduced transparency gives solid panels
    Given the device asks for reduced transparency and New Year is picked
    When the results show
    Then the list stands on a solid panel

  Scenario: The stand is picked apart from the background
    Given New Year is picked and a race showed scene 1 with stand 2
    When the host presses Race again
    Then the next podium shows stand 1 or stand 3, on scene 2 or scene 3
    And with the same seed the winner and order are the same for all 9 pairs

  Scenario Outline: Every theme has its stand
    Given <theme> is picked and its victory stand switch is on
    When the podium shows
    Then it shows <stand>

    Examples:
      | theme     | stand                      |
      | New Year  | one of its three stands    |
      | Normal    | the plain stand            |
      | Christmas | the Christmas stand        |

  Scenario: Second and third celebrate
    Given any theme is picked and three runners have places
    When the podium shows
    Then second and third stand in idle until their clips are ready, celebrate under New Year and victory under Normal and Christmas
    And then play them, and stay in idle if a clip fails

  Scenario Outline: Second and third stop after 5 seconds without a still toggle
    Given <theme> is picked and second and third are celebrating on the podium
    When 5 s have passed since their clips began
    Then second and third stand still
    And the winner still loops as today

    Examples:
      | theme     |
      | Normal    |
      | Christmas |

  Scenario: Confetti leaves the title readable
    Given any theme is picked and its victory stand shows
    When confetti falls
    Then the title and greeting keep 4.5:1 at every moment

  Scenario Outline: The victory stand shows the places there are
    Given any theme is picked, its victory stand switch is on and <runners> runners race
    When the podium shows
    Then the stand has <steps> steps with their numbers, names, roles, details and poses
    And the winner is in the middle and highest

    Examples:
      | runners | steps |
      | 200     | 3     |
      | 2       | 2     |
      | 1       | 1     |

  Scenario Outline: The victory stand holds every kind of winner
    Given any theme is picked and the winner is <winner>
    When the podium shows
    Then the whole figure is visible on its step and covers no text

    Examples:
      | winner                       |
      | a rider on a mount           |
      | a character with a companion |

  Scenario: Long names fit the victory stand
    Given any theme is picked and all three places have 40-character names
    When the podium shows in Vietnamese and in English, at 1920 × 1080 and 375 × 812
    Then every name shows in full and touches no other text, figure or button

  Scenario: The victory stand fails to load
    Given any theme is picked and its stand's file is blocked
    When the podium shows
    Then today's three blocks show, the winner's in signal yellow, with no error message

  Scenario: Still means still
    Given reduced motion is set and New Year is picked
    When the podium shows
    Then two frames 1 s apart are identical

  Scenario Outline: Normal and Christmas change on the podium only
    Given <theme> is picked
    Then Setup shows no Night race switch
    And every hash of that theme matches, except the podium's

    Examples:
      | theme     |
      | Normal    |
      | Christmas |
```

## 7. Assumptions

| ID | Assumption | Used by |
|---|---|---|
| A-870 | Tết 2027 (Đinh Mùi) is 2027-02-06; the New Year date windows (27 Dec to 20 Feb) are unchanged | NFR-173 |
| A-871 | (changed 2026-12-26) This item is cut from `main` at 399b8c46 or later and builds on the live code: `anchors.json`, FR-285's burst code, the still toggle and the outfits. WI-20261225-03 changes Normal on its own branch; if it merges first, NFR-160, NFR-161 and NFR-168 count from the newer base | all |
| A-872 | (changed 2026-12-26) Withdrawn with FR-341 | - |
| A-873 | S2 to S5 reuse S1's layers and anchors until M2; M2 brings their `skyLine` and prop slots | FR-312, FR-320 |
| A-874 | (changed 2026-12-26) Night is navy `#0E1A3A` at ≤ 0.65 on the far layer, ≤ 0.30 on mid, fence and near, and 0.30 to 0.50 on the track; the designer picks the track's value and Virgo sees it at the suite gate; lantern glows are drawn above it. Today's tag rim fails on the way there (§4f); FR-311 requires the fix | FR-311 |
| A-875 | The wording mirrors Christmas's five keys with §4c's texts; `final` and every field label keep Normal text; Virgo sees them at the suite gate | FR-334 |
| A-876 | The câu đối read "An khang thịnh vượng" and "Vạn sự như ý", in Vietnamese in both languages, `aria-hidden` | FR-323 |
| A-877 | (changed 2026-12-26) The CSS allowance is +4,096 B, as for versions 13 and 14; the JS allowance is +15,360 B, accepted by Virgo with the Brief (D-1). Both count from this item's own merge base, as each earlier item's did, so together with the live work JS may stand 24,863 B above df024454 | NFR-168 |
| A-878 | Screen fireworks reuse the arena's burst function on their own canvas; the podium confetti stays, changed only by FR-416 | FR-315 |
| A-879 | The drum stage is one static prop beside the start arch; the lion dance keeps the only drummer | FR-320 |
| A-880 | (changed 2026-12-26) Firecracker strings hang unlit, and are still or sway with the lanterns (FR-271) | FR-320, FR-323 |
| A-881 | §4a's frame costs scale FR-285's ≤ 0.4 ms for 4 bursts; the pilot measures them | NFR-164 |
| A-882 | Sky pass sizes: dragon ≤ 320 × 80 stage px, 8 frames; flock ≤ 12 lanterns; ≤ 4 kites | NFR-167 |
| A-883 | (changed 2026-12-26) Withdrawn with FR-341 | - |
| A-885 | Props: 6 to 14 per 1,920 px of course, clearly fuller than today while tags stay readable; the suite gate may change it | FR-320 |
| A-886 | (changed 2026-12-26) Withdrawn: the Brief carries the estimate | - |
| A-887 | A clock-decided race gets no arena finale; its show is the podium's fireworks | FR-313 |
| A-888 | (answered, Q-225) Bánh chưng and bánh tét appear in the finale burst only and do not fall through the race: Virgo, "Finish burst only (Recommended)" | FR-313, FR-325 |
| A-884 | Year-end parties (tất niên) fall mostly from mid to late January, so 20 Jan leaves the busiest weeks and 17 days before Tết | NFR-173 |
| A-932 | (answered, Q-255: "Let the show finish (Recommended)") The finale may hold the finish past 1.5 s, by at most 2.5 s, so up to 4 s after FINISHED. Without this it is often cut, because the race ends less than 2.5 s after the first finisher: in almost every 30 s race with up to 20 runners, about a quarter of 30 s races with 200, about 40% of 60 s races with 20, and almost none with 200 on 60 s. Figures are approximate: 2,000 simulated races per case with the game's own movement code (`finish-gap-sim.mjs`, output in `finish-gap-sim.txt`). The wait ends with the finale, so it is never empty | FR-319, NFR-175 |
| A-933 | A 120 s race shows its flock at 38 s, 10 s after the dragon, so that kites still appear from 120 s (Q-218). Keeping 40 s between passes would drop them | FR-317 |
| A-934 | Results bursts have radius up to 28: they fit the 70 px header band and stay smaller than the podium's. In the last setting, 24 replaces today's 20 to 28, so today's largest bursts shrink a little while there are more of them | FR-312, FR-315, NFR-174 |
| A-935 | (changed 2026-12-26) Replaced by A-938 | - |
| A-936 | "Dark blue screens" means the four full screens on `#241B5E`. Setup and Reveal are peach with only a dark blue top bar and side bars, and Verification shows the race, so they stay | FR-412 |
| A-937 | (orchestrator, R1) "random" means all three scenes ship and the game picks one: when the app opens, then again at each New race or Race again, never the same twice in a row; one scene per race | FR-412, NFR-162 |
| A-938 | (orchestrator, R2) Three scenes, wide and tall, six pictures: at most 400,000 B together with the stall sheet (A-940) and 120,000 B a file, so the six average under 66,666 B | NFR-167 |
| A-939 | (orchestrator, R20, replaces R3 after "Add track décor,Night comes sooner") Câu đối, unlit firecracker strings and more mai and đào trees stand along the track, at most 14 props a screen, behind the fence or in the near strip only. Each slot still names its prop | FR-320, FR-323 |
| A-940 | (orchestrator, R4) Cake stalls, boats on scene 3, stand over the scene on Rules, as in the pictures Virgo saw, and on Cancelled, where they cover nothing. `screenBackground` owns them and its 400,000 B pays for them | NG-111, FR-412 |
| A-941 | (changed 2026-12-26) Replaced by A-968 | - |
| A-942 | (orchestrator, R6, replaced where R10 and R15 differ; glass buttons confirmed by the orchestrator) Over a scene the Results list has a glass panel, solid as the fallback. The designer measured outline buttons with glass at 4.5:1 or better and drew them so on the board Virgo approved, so they are glass too and solid as the fallback; the filled buttons stay solid | FR-414, NFR-205 |
| A-943 | (orchestrator, R7) Scene 1: the podium's side fireworks move clear of the lantern strings. Scene 2: the two middle podium bursts have radius 24 and Results shows none, because of the roof | FR-315, NFR-174 |
| A-944 | (orchestrator, R9; answered by Q-257 and Q-258) "Victory podium / Victory stand" means the three blocks on the Podium screen, with today's blocks as the fallback | FR-413, NFR-206 |
| A-945 | (orchestrator, R10) "the others" means the panels on the four background screens; the plain place blocks now show only as the stand's fallback and stay as today. Race panels stay as they are, over 200 moving runners | FR-414, NFR-207 |
| A-946 | (orchestrator, R11) The scenes move by small parts or code over the still picture. The BA's proposals: 60,000 B for all three scenes' parts, NFR-208's rates, the 3 s glow, and the still toggle on Rules and Cancelled, which WCAG 2.2 SC 2.2.2 asks for once they move longer than 5 s | FR-415, FR-316, NFR-208, NFR-167 |
| A-960 | (orchestrator, R12) "Random, all three" means one of three New Year stands per race, picked like the scene and independently of it, never the same twice in a row; all 9 pairs must look right and pass contrast and flash | FR-413, NFR-162 |
| A-961 | (orchestrator, R13) Normal gets the plain version of stand 1. Christmas gets its own stand, shown to Virgo first; he picked "1. Snowy porch" on 2026-12-26. Only their Podium screens change | FR-413, NFR-160 |
| A-962 | (orchestrator, R14) In every theme second and third celebrate on the new stand and stand still, as today, until the clip loads. Under New Year all three places play `celebrate`; under Normal and Christmas `victory` | FR-413 |
| A-963 | (orchestrator, R15) Glass is the designer's "clearer" strength, plain transparency with no blur; the white Rules and Cancelled cards become dark glass with white text; the movement is that of `preview.html`. The confetti fix is the designer's choice | FR-414 to FR-416 |
| A-964 | (orchestrator, R16) Original drawings made by the designer's code are allowed, with the same record, the same art rules and Virgo's check at full size | FR-322, FR-323, BR-67 |
| A-965 | (orchestrator, R17) The short set replaces the full browser run for this item only, and everything left out is listed as not tested | NFR-209 |
| A-966 | (orchestrator, R18) 30,000 B a stand, five stands, counted against each theme's own total | NFR-167 |
| A-967 | (orchestrator, R19) On the Normal and Christmas Podium second and third celebrate for at most 5 s and then stand still; the winner loops as today | FR-413, NFR-160 |
| A-968 | (orchestrator, R21, replaces R5 after "Add track décor,Night comes sooner") Full night by 60% of the course on every clock, by starting the change earlier on 30 s; 0.10 per second stays. The BA's figures: 28% on 30 s, 40% elsewhere, tested to 60.5% | FR-311, §4g |
| A-969 | (orchestrator, R22) The ΔE 10 rule covers the new firework, petal, prop, pass and décor colours, measured on source colours. Stands, scenes, the winner's plaque and the yellow buttons are outside it | NFR-169 |

## 8. Questions for Virgo (all answered by 2026-12-26)

| ID | Question and options | Recommendation | Affects | Answer |
|---|---|---|---|---|
| Q-215 | Fireworks need a darker sky. (a) Dusk deepens across S1 and holds from 20% of the course; the start line keeps your approved sunset and bursts begin at 5% of the course; (b) the whole course at dusk from the start, bursts from the start line; (c) S1 stays sunset with no fireworks, fireworks from S2 | **(a).** Keeps the S1 look you approved; the first 5% of the course has no bursts | FR-310, FR-312 | answered 2026-12-24: "Dusk deepens along S1 (Recommended)", option (a) |
| Q-216 | Night race: host's choice or automatic? (a) A Night race switch on Setup, off by default; (b) every New Year race turns to night in S3 to S5; (c) automatic by local time, races started after 18:00 | **(a).** You said "option"; the host knows if the room is a daytime or evening event | FR-311 | answered 2026-12-24: "Host switch, off by default (Recommended)", option (a) |
| Q-217 | Fireworks on podium and results last as long as the screen; WCAG asks for a way to stop motion over 5 s. (a) Loop, with the still toggle on both screens; (b) a 5 s show, then still, no toggle; (c) podium only | **(a).** Most fireworks, one known control | FR-315, FR-316 | answered 2026-12-24: "Loop, with still toggle (Recommended)", option (a) |
| Q-218 | Sky passes: (a) rotate dragon, lantern flock, kites (30 s and 60 s races see the dragon only, kites from 120 s); (b) dragon only; (c) lantern flock only, fewest bytes | **(a).** All three you named, one pass at a time, clear of the lion dance | FR-317 | answered 2026-12-24: "Rotate all three (Recommended)", option (a) |
| Q-220 | More trees, pots and bánh in the scene: (a) extra sprites over the approved S1 layers (≤ 215,000 B, no S1 re-gate); (b) redraw S1's layers richer (about 0 to 100,000 B more, S1 gate again); (c) sprites now and S2 to S5 painted richer at M2 | **(a).** Keeps your S1 approval; the same sprites serve all five settings | FR-320, FR-322 | answered 2026-12-24: "Extra sprites over S1 (Recommended)", option (a) |
| Q-221 | Runners' items. (a) The 16 free-hand roles get one, and 36 roles swap lì xì, lantern, fan or scroll for one: 56 roles; (b) (a) plus a small item in the back hand for roles holding a prop (up to about 137 more, behind the body); (c) only the 16 free-hand roles | **(a).** Front-hand and visible, 52 sets to re-show at one gate; (b) adds a large gate for small items | - | answered 2026-12-24: "52 roles (Recommended)", option (a); replaced on 2026-12-25 by "Draw them with the outfits (Recommended)" |
| Q-222 | Merge date: (a) 2027-01-20; (b) 2027-01-13 with fireworks, finale, wording and décor only, props, passes and items on 2027-02-03; (c) 2027-02-03 with M2 | **(a).** Clear of 30 Dec and M2, ready for year-end parties | NFR-173 | answered 2026-12-24: "20 Jan 2027 (Recommended)", option (a) |
| Q-224 | The finish shows 1.5 s after FINISHED, cutting the 4 s finale. (a) Hold the New Year finish 4 s; (b) shorten the finale to fit; (c) carry the finale into Verification | **(a).** The finale plays in full; results untouched | FR-319, NFR-175 | answered 2026-12-24: "Hold 4 s under New Year (Recommended)"; replaced on 2026-12-26 by "Change both (Recommended)", back to 1.5 s. The extension of up to 2.5 s for a running finale (A-932) is not part of that answer; he agreed to it the same day in Q-255 |
| Q-225 | Should bánh chưng and bánh tét also fall through the race? (a) Finish burst only; (b) fall with the petals | **(a).** Petals read as falling; cakes read as gifts at the finish | FR-313, FR-325, A-888 | answered 2026-12-24: "Finish burst only (Recommended)" |
| Q-254 | Which Tết background replaces the dark blue on Rules, Podium, Results and Cancelled? The designer is drawing three options | Pick from the pictures, on the Podium view with text and fireworks on it; prefer a dark one, since white text and fireworks need it | FR-412, NFR-205 | answered 2026-12-26: "random"; read as all three, one picked at random per race (A-937) |
| Q-255 | The 4 s finale starts at the first finisher, and small or short races end soon after. (a) Hold 1.5 s, but wait for a running finale to end, up to 4 s after the race; (b) always 1.5 s, and the finale is cut in those races | **(a).** The show is never cut and the wait never empty; "Xem kết quả" still ends it at 1.5 s. It does bring back up to 4 s in small races, which you had shortened to 1.5 s | FR-319, NFR-175, A-932 | answered 2026-12-26: "Let the show finish (Recommended)", option (a) |
| Q-256 | On a 30 s clock only the first 8 s are free of the lion dance and NƯỚC RÚT. (a) The dragon flies from 0 to 8 s, a quarter faster, before any fireworks; (b) no dragon on 30 s; (c) it flies from 7 to 17 s, sharing 9 s with the lion dance | **(a).** You asked for an earlier dragon, and this way nothing overlaps | FR-317, NFR-172, §4d | answered 2026-12-26: "Fly at the start (Recommended)", option (a) |
| Q-257 | Which victory stand? The designer is drawing options | Pick from the pictures, seen on all three scenes, with the winner the first thing you notice | FR-413, NFR-206 | answered 2026-12-26: "Random, all three" (A-960) |
| Q-258 | Do Normal and Christmas get a drawn stand too? (a) New Year only; (b) all three themes | **(a).** This item leaves Normal and Christmas untouched; their own stand can follow as a separate item | FR-413, NFR-160 | answered 2026-12-26: "All three themes", option (b) (A-961) |
| Q-259 | How see-through should the panels be, over the moving background? The designer shows pictures and a moving preview | The clearest one on which every text stays readable; plain transparency if blur slows the screen | FR-414, NFR-207, NFR-208 | answered 2026-12-26: "Clearer, no blur (Recommended)"; the movement: "Good as it is (Recommended)" (A-963) |

## 9. Risks

| ID | Risk | Response |
|---|---|---|
| RK-145 | The finale lands as 200 runners crowd the finish, the costliest frame of the race | §4a cut order; NFR-163 measured with the finale in view |
| RK-146 | (changed 2026-12-26) Many bursts at once read as a flash | NFR-174 caps the bursts at 66.3% of the flash area in the race and 92.1% on the podium, which leaves little room there; the scan gates the merge, and the podium radius shrinks first if it fails |
| RK-147 | New sheets push texture memory past 64 MB | NFR-167; sheets small; measured at the pilot |
| RK-148 | (changed 2026-12-26) Closed: the held items left this item | - |
| RK-149 | (changed 2026-12-26) Night darkens the tag band and tags lose contrast | Mid, fence and near capped at 0.30, the track at 0.50; NFR-169 at every step of the tint, since today's rim dips to 2.92:1 on the way (§4f); FR-311's lighter rim |
| RK-150 | Clutter: props, petals, bursts and passes compete with runners | Props never on track rows; A-885 density; suite gate |
| RK-151 | Mai yellow reads as the leader's signal yellow | ΔE ≥ 10 from `#FFD23F` (NFR-169) |
| RK-152 | (changed 2026-12-26) The art lane is busy with M2 | NFR-173's fallback: right after M2, before Tết |
| RK-173 | A moving scene behind see-through panels makes white text or the fireworks hard to see | NFR-205 through the whole movement at both sizes; the designer keeps the areas behind text dark; fallbacks are solid panels, then `sceneMotion`, then `screenBackground` off |
| RK-174 | A victory stand arrives late, most likely Christmas's, the newest | Each theme's stand has its own switch: it ships off, with today's blocks, and the rest merges |
| RK-175 | Glass over a moving picture slows Podium and Results on a weaker laptop | No blur; NFR-208 measures it; moving parts are halved first |
| RK-176 | On the Normal and Christmas Podium three figures would loop with no still toggle (WCAG 2.2 SC 2.2.2) | Closed by A-967: second and third stop within 5 s, so nothing new loops; the winner's loop is today's |
| RK-177 | The short test set misses a fault that the full run would catch | NFR-209: the merge question lists what was not tested |

## 10. Traceability

| Virgo's words | IDs |
|---|---|
| "Through the whole race" | FR-310, FR-312, FR-314, NFR-165 |
| "Bigger finish show" | FR-313, FR-319, NFR-163, NFR-175 |
| "On the podium/results" | FR-315, FR-316 |
| "Night race option" | FR-311, Q-216, NFR-169 |
| "Screens décor", "Screens" | FR-330 to FR-333 |
| "Tết wording" | FR-334, BR-66, NFR-170, A-875 |
| "Track-side props", "Scene, much more" | FR-320 to FR-323, A-885, Q-220 |
| "Sky passes" | FR-317, NFR-172, Q-218 |
| "Runners' items" | Delivered by WI-20261225-01 (FR-404) |
| "Finish and falling" | FR-313 (all four items at the finish), FR-325 (mai and đào falling) |
| "Hoa mai, hoa đào, bánh chưng, bánh tét" | Scene FR-320; screens FR-330 to FR-332; runners WI-20261225-01; finish FR-313; falling FR-325 (petals; bánh at the finish only, Q-225) |
| "After 30 Dec (Recommended)" | NFR-173, Q-222 |
| "C with A's fireworks (Recommended)" | FR-312, FR-320, FR-322 |
| "Bigger (Recommended)" | FR-312, FR-313, FR-315, NFR-174, §4e |
| "Darken the track too (Recommended)" | FR-311, FR-318, NFR-169, A-874, §4f |
| "Change both (Recommended)" | FR-317, FR-319, NFR-172, NFR-175, §4d |
| "Let the show finish (Recommended)" | FR-319, NFR-175, A-932 |
| "Fly at the start (Recommended)" | FR-317, NFR-172, §4d |
| "random" | FR-412, NFR-162, NFR-205, A-937 |
| "redesign Victory podium / Victory stand" | FR-413, FR-416, NFR-206, A-944 |
| "Random, all three", "All three themes", "Yes, let them celebrate (Recommended)" | FR-413, NFR-160, NFR-162, NFR-206, A-960 to A-962, A-967 |
| "Clearer, no blur (Recommended)", "Good as it is (Recommended)" | FR-414, FR-415, NFR-207, NFR-208, A-963 |
| "Yes, the same way (Recommended)" | FR-322, FR-323, BR-67, A-964 |
| "Short set (Recommended)" | NFR-209, A-965 |
| "Add track décor,Night comes sooner" | FR-311, FR-320, FR-323, §4g, A-939, A-968 |
| "Accept and start (Recommended)" | this version; NFR-168, A-877 |
| "and the others, can apply glass or a small transparent, so that I can see the background with background animation" | FR-414, FR-415, NFR-205, NFR-207, NFR-208, A-945, A-946 |
| "design a new background for Tết , instead of dark blue background color only" | FR-412, NFR-205 |
| Fairness; Normal and Christmas unchanged outside their Podium | BR-65, NFR-160 to NFR-162, NFR-175 |

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-22 | fireworks from start to finish, and a night option | AG-03 | UC-03 | Race Spectacle | Virgo's | Epic-13 / Story 13.1, 13.2: FR-310 to FR-314, FR-319, FR-325, NFR-174, NFR-175 |
| G-22 | the screens celebrate Tết | AG-01 | UC-01 | Race Setup | Virgo's | Epic-13 / Story 13.3: FR-315, FR-316, FR-330 to FR-334 |
| G-22 | the screens around the race glow and move, and every theme has a real victory stand | AG-01 | UC-01 | Race Setup | Virgo's | Epic-13 / Story 13.7, Story 13.8: FR-412 to FR-416, NFR-205 to NFR-208 |
| G-22 | the scene is fuller and the sky moves | AG-03 | UC-03 | Race Spectacle | Virgo's | Epic-13 / Story 13.4: FR-317, FR-318, FR-320 to FR-323 |
| G-22 | the result stays as it is, and so do Normal and Christmas outside their Podium | AG-03 | UC-03 | Race | Virgo's | Epic-13 / all: BR-65, NFR-160 to NFR-162 |
| G-22 | budgets, flash safety and the date hold | AG-03 | UC-03 | Race Spectacle | Virgo's | Epic-13 / Story 13.6: FR-345, FR-346, NFR-163 to NFR-168, NFR-173, NFR-209 |

## 11. Discovery items in this delta

| Kind | IDs |
|---|---|
| **Added** | G-22; FR-310 to FR-319, FR-320 to FR-323, FR-325, FR-330 to FR-334, FR-345, FR-346, FR-412 to FR-416; BR-65 to BR-67; NFR-160 to NFR-170, NFR-172 to NFR-175, NFR-205 to NFR-209; NG-105 to NG-112; A-870 to A-888, A-932 to A-946, A-960 to A-969 (A-950 to A-953 belong to the Brief); Q-215 to Q-218, Q-220 to Q-222, Q-224, Q-225, Q-254 to Q-259; RK-145 to RK-152, RK-173 to RK-177 |
| **Withdrawn in 16.1** | FR-340 to FR-342, NFR-171, A-872, A-883, RK-148 (WI-20261225-01); A-886 (the Brief); A-935 (A-938) |
| **Changed** | NG-90 (fireworks now run through the race and on the screens, New Year only); FR-285 and A-755 (the last setting's dusk tint comes from FR-310 when `skyTint` is on; bursts as FR-285); FR-266 (two câu đối phrases, FR-323); FR-272 (more petals while `petalsMore` is on, FR-325); FR-279 (replaced by FR-313 while `finale` is on); FR-293 (also on podium, results, Rules and Cancelled, FR-316); the wait after `FINISH_SHOWN_MS` under New Year with `finale` on (FR-319); FR-276 (sun fades and clouds tint at night, FR-311); NFR-130 (total 3,950,000 B, NFR-167); NFR-132 (checked over 60 s only); NFR-133 (folders `props/`, `ui/`); BR-16 (exception, BR-65); the Podium of FR-59 and version 13's Christmas Podium (stand and poses, FR-413; confetti, FR-416); rules R-025 (Normal's and Christmas's Podium) and R-022 (NFR-209), for this item, by Virgo's own answers |
| **Unchanged** | Everything else of version 14, including the lion dance and the date windows; every outfit of WI-20261225-01 |

Changed: D1 (frame and G-22, §1; non-goals, §5), D5 (terms, §2), D6 (§4), D17 (§8's recommendations) and D18 (Epic-13, §6). The P2 check needs a line for each other item:

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's answers of 2026-12-24 to 2026-12-26 and the repository.
- D4: not applicable - AG-01 and AG-03 keep their goals.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-22 is in §1.
- D9: not applicable - no new game event; the finale and sky pass read the existing snapshot.
- D10: not applicable - Virgo picked the parts and the timing on 2026-12-24 and the look on 2026-12-26; the forks are in §8.
- D11, D12: not applicable - UC-01 and UC-03 flows are unchanged; the Night race switch is one more Setup option, and the Podium shows the same facts.
- D13, D14: not applicable - no context change.
- D15: not applicable - no stored data; the theme entry is code.
- D16: not applicable - one option, Virgo's; §8 holds the forks.
- D19, D20: not applicable - no flow or decision table change.
