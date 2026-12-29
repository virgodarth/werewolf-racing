# Requirements version 16 delta for WI-20261224-01: more fireworks and the Tết suite (Happy New Year only)

2026-12-24 · Requirements delta, accepted by Virgo at P2 on 2026-12-24 (`virgo-answers.md`, "P2 answers": "Accept (Recommended)") · Stage reached: 5 · A delta on version 14 (WI-20261223-02, the Happy New Year theme, Brief v3, M1 merge planned 2026-12-30), mirroring the Christmas suite of version 13 (WI-20261223-01, merged at 4ed2742). Written against `main` at 1d43270. New ID ranges start above the highest anywhere in `docs/` (FR-302, NFR-154, BR-60, NG-101, A-865, Q-212, RK-141; goals up to the one before G-22), with a gap left for items still in flight: FR-310, NFR-160, BR-65, NG-105, A-870, Q-215, RK-145, G-22.

## 1. Summary

**The ask.** Virgo, 2026-12-24: "more fireworks and Tết suite" (`virgo-answers.md`). His answers, verbatim:
- Fireworks: "Through the whole race", "Bigger finish show", "On the podium/results", "Night race option".
- Tết suite: "Screens décor", "Tết wording", "Track-side props", "Sky passes".
- Clarification: "Hoa mai, hoa đào, bánh chưng, bánh tét"; where: "Scene, much more", "Screens", "Runners' items", "Finish and falling"; scope: "Add to it".
- When: "After 30 Dec (Recommended)".

**Goal. G-22: under Happy New Year only, the room sees fireworks from 5% of the course to the podium, a bigger show when the winner crosses, a night option, and mai, đào, bánh chưng and bánh tét through the scene, the screens, the runners and the finish, with Normal and Christmas unchanged and the result untouched.** Measures: parts Virgo approved at the suite gate, out of 12 (§4b); roles whose changed held item he approved, out of 52 (56 carriers with the 4 of M1); NFR-163 at 200 runners; 0 flash windows (NFR-165).

**What changes.**
- **Sky.** Fireworks need a dark sky, so the far layer's dusk tint (A-755, today only in the last setting) deepens with course position in every setting (FR-310, Q-215). A "Night race" switch on Setup takes the later settings on to night (FR-311, Q-216).
- **Fireworks.** At most 3 bursts in every setting through the race, 4 in the last (FR-312), a 4 s finale of up to 8 bursts with a burst of mai and đào petals, lì xì, bánh chưng and bánh tét when the first runner finishes, the New Year finish held 4 s so it plays in full (FR-313, FR-319), and fireworks behind the podium and results (FR-315).
- **Tết suite.** Track-side props drawn in Claude Design as extra sprites over the approved S1 layers: mai and đào trees and pots, bánh chưng and bánh tét stacks, mâm ngũ quả, firecracker strings, câu đối, one drum stage (FR-320 to FR-323). Sky passes on the race clock: dragon, paper lantern flock, kites (FR-317).
- **Screens.** Mai and đào branches and lanterns on Setup, Podium and Results; câu đối on Setup; lì xì on Setup and Results; a bánh chưng and bánh tét pair on all three (FR-330 to FR-333). Tết wording for five keys in EN and VI (FR-334).
- **Runners.** Two new held parts, đào branch and bánh tét; 56 roles carry one of the four items (FR-340, FR-341, Q-221).
- **Petals.** Mai and đào petals fall through every setting (FR-325, changes FR-272).

**Targets.** Normal and Christmas pixel-identical (NFR-160). New Year with every new switch off equals M1 (NFR-161). NFR-01 at 200 runners with everything on (NFR-163). Flash: ≤ 3 flashes in any 1 s in any 10° window, and a structural cap that keeps bursts under the flash area (NFR-165). New images ≤ 450,000 B (NFR-167). JS ≤ +10,240 B, CSS ≤ +4,096 B gzipped (NFR-168).

**Cost.** About 2 to 3 days of code (A-886) (sky tint, fireworks generalised from FR-285, finale, screen canvas, sky pass, prop placement, night switch, wording), one Claude Design session for props, passes and screen décor, 52 kit rows redrawn on the rig route, and one suite gate plus one held-item gate.

**Recommendation.** Ship it as one follow-up merge on **2027-01-20** (Q-222), cut from `main` after M1, before M2 (2027-02-04) and 17 days before Tết (2027-02-06), with every part behind its own switch and only gate-approved parts switched on.

## 2. Terms

S1 to S5 (the five settings along the course), M1 (30 Dec merge), M2 (4 Feb merge), the burst sizes of A-763 and every version 14 term keep their meaning from `../wi-20261223-02/requirements-delta.md` §2 and its design spec rev 2.1.

```mermaid
---
title: "Fireworks start at 5% of the course and build to the finale and podium"
config:
  layout: dagre
  theme: neutral
---
flowchart LR
    A["Start line: S1 sunset"] --> B["5%: dusk 0.10, bursts begin"] --> C["20%: dusk 0.40"] --> D["40% to 60%: night (Night race on)"] --> E["First finisher: 4 s finale"] --> F["Podium and results: fireworks, décor"]
    P["Sky passes on the race clock: 18 s + 40k s"]
```

| Term | Meaning |
|---|---|
| Sky tint | A code-drawn overlay on a setting's far layer: dusk (A-755's colour, alpha ≤ 0.40) or night (navy, A-874) |
| Night race | The host's Setup switch (Q-216 (a)) that takes S3 to S5 on to night |
| Burst | One code-drawn firework: a ring of particles of radius 12 to 20 stage px (A-763) that opens and fades |
| Finale | The finish show of FR-313, started by the first finisher |
| Sky pass | A dragon, a paper lantern flock or kites crossing the sky band on the race clock (FR-317), as the Christmas sleigh (FR-189) |
| Tết prop | A Claude Design sprite placed on the course by anchors: mai tree, đào tree, mai pot, đào pot, bánh chưng stack, bánh tét stack, mâm ngũ quả, firecracker string, câu đối pair, drum stage |
| Held item | The kit part on `fore_f` (FR-216): today lì xì, lantern, mai branch, paper fan, bánh chưng, scroll |
| Suite gate | Virgo's quoted approval of each new part (FR-345) |

## 3. As-is (version 14 at M1, and the run so far)

| Area | Today under New Year (version 14) | Source |
|---|---|---|
| Sky | Sunset in S1 to S4; the last setting tints its far layer to dusk (≤ 40%) | FR-285, A-755 |
| Fireworks | ≤ 4 bursts, last setting only, between the far sky and far roofs; code-drawn; open and still under reduced motion | FR-285, NFR-139, AC-FE-46 |
| Finish | A 1.5 s burst of ≤ 60 lì xì and petals at the first finisher | FR-279 |
| Petals | ≤ 120 peach and mai petals falling | FR-272 |
| Passes | The lion dance on the fence line: 10 s passes at 8 s + 40k s | FR-277, NFR-138 |
| Screens | Greeting line only; no décor, no wording overrides (version 13's switches off except `greeting`) | FR-224 |
| Still | "Cảnh tĩnh" / "Still scenery" toggle in the arena top bar only | FR-293 |
| Kits | 195 roles; held item on 42, `none` on 153 (137 of those hold a signature prop, 16 have a free hand and no prop); mai branch on 2, bánh chưng on 2 (A-872) | FR-216, `kits.md` |
| S1 layers | Approved at background gate 1 (revision 2), 2026-12-24; S2 to S5 reuse S1 until M2 | `handoff.md` |
| Clocks | Presets 30, 60, 90, 120, 180, 300 s | `src/app/options.ts` |
| Christmas pattern | Sleigh on the race clock, props by world-position hash, setup, podium and results décor, five wording keys, one gate | version 13 FR-189 to FR-205 |

## 4. Requirements register

### 4.1 Sky and fireworks

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-310 | WHILE the New Year theme is picked and its `skyTint` switch is on, THE SYSTEM SHALL tint the far layer of the setting in view to dusk with a target set by the camera's course position: alpha 0 at the start line rising linearly to 0.40 at 20% of the course, and 0.40 from there to the finish (Q-215 (a)); the drawn tint SHALL move toward its target by at most 0.10 per second, camera jumps (find runner, Race again) included, and SHALL never read race time (BR-16) | FR | "Through the whole race"; A-755 | G-22 |
| FR-311 | WHILE the New Year theme is picked and its `nightRace` and `skyTint` switches are on, THE SYSTEM SHALL show on Setup a "Đua đêm" / "Night race" switch (`role="switch"`, `aria-checked`, off by default, held for the session, locked from Start the race like the other options); WHILE it is on, THE SYSTEM SHALL move the tint target from dusk at 40% of the course to night at 60% (far layer ≤ 0.65 navy, mid, fence and near ≤ 0.30, A-874), at FR-310's rate, and hold night to the finish. At night the sun and its glow (FR-276) SHALL fade out with the tint, clouds SHALL take the tint, and sparkles (FR-273), lanterns and their glow SHALL be drawn above the tint (FR-318). Under Normal and Christmas the switch SHALL NOT show | FR | "Night race option"; Q-216 (a) | G-22 |
| FR-318 | WHILE the New Year theme is picked, with Night race on or off, THE SYSTEM SHALL apply the tint (FR-310, FR-311) to each layer and its moving parts as drawn, and SHALL draw in this order: far sky, bursts, far roofs (S1 and S5 pairs, roofs tinted as drawn; elsewhere bursts sit in the sky band over the tinted far layer), sky passes, mid, fence, near, props' lanterns and sparkles, sprites, tags, chips and panels | FR | FR-285, FR-312, FR-317; observer M-01 | G-22 |
| FR-319 | WHILE the New Year theme is picked and its `finale` switch is on, WHEN the race reaches FINISHED, THE SYSTEM SHALL keep the live arena on screen for 4,000 ms before Verification (in place of `FINISH_SHOWN_MS`'s 1,500 ms), so the finale plays in full; results, timing, places and the winner SHALL be the same as with the hold off, and under Normal, Christmas, or New Year with `finale` off the hold SHALL stay 1,500 ms | FR | Virgo at P2: "Hold 4 s under New Year (Recommended)" | G-22 |
| FR-312 | WHILE the New Year theme is picked, its `fireworksAll` and `skyTint` switches are on and the drawn tint is at least 0.10 (5% of the course), THE SYSTEM SHALL show at most 3 bursts on screen in every setting except the last (which keeps FR-285's 4), each inside that setting's sky band (y 50 to its `skyLine` from `anchors.json`, at least 8 px clear of it), in code-drawn particles whose place, colour and timing come from burst index, world position and wall-clock phase; WHERE a setting shows the Normal scenery fallback (FR-267), its fireworks SHALL stay off | FR | "Through the whole race"; FR-285 pattern | G-22 |
| FR-313 | WHILE the New Year theme is picked and its `finale` switch is on, WHEN `finishedCount` first becomes at least 1, THE SYSTEM SHALL play a 4 s finale: up to 8 bursts on screen in the finish setting's sky band, and, in place of FR-279's burst, up to 120 mai petals, đào petals, lì xì and small bánh chưng and bánh tét from the finish arch for 2.5 s, below the sprites and tags; it SHALL play once per race and not again on Race again until a new race's first finisher. The bánh pieces are code-drawn (0 B). A race the clock decides has no finisher and no arena finale; the podium's fireworks (FR-315) are its show (A-887) | FR | "Bigger finish show"; "Finish and falling"; FR-279 | G-22 |
| FR-314 | WHILE reduced motion is set or the still toggle is on, THE SYSTEM SHALL draw every burst of FR-312, FR-313 and FR-315 fully open and still in fixed places, never fading or blinking, show the finale's pieces as a still scatter for 4 s, and set the tint at once to its course-position target, without FR-310's ramp (one step, never a pair of opposing changes) | FR | FR-280, FR-285, FR-293 | G-22 |
| FR-315 | WHILE the New Year theme is picked and its `screenFireworks` switch is on, THE SYSTEM SHALL draw code-drawn bursts on a canvas behind the content of the podium (at most 6 on screen) and results (at most 3, in the header band), `aria-hidden`, under every control, text and the winner's signal block, for as long as the screen shows (Q-217 (a)) | FR | "On the podium/results" | G-22 |
| FR-316 | WHILE the New Year theme is picked and `screenFireworks`, `podiumDecor` or `resultsDecor` is on, THE SYSTEM SHALL show the still toggle of FR-293 on the podium and results screens too, with the same label, state and session hold; WHILE it is on or reduced motion is set, the screen's fireworks and décor SHALL be still, the confetti static and the celebrate clips held on frame 0, as under reduced motion today | FR | WCAG 2.2 SC 2.2.2; Q-217 (a) | G-22 |
| FR-317 | WHILE the New Year theme is picked, its `skyPass` switch is on and the race is in RACING, THE SYSTEM SHALL pass one sky pass across the sky band from one stage edge to the other in 10 s, the first at elapsed race time 18 s and the next every 40 s, and SHALL NOT start a pass that would end after the clock; pass k SHALL be the dragon when k mod 3 = 0, the paper lantern flock when 1 and the kites when 2 (Q-218 (a); 30 s and 60 s clocks see the dragon only, 90 s adds the flock, kites from 120 s); its stage position SHALL be a pure function of `clockSeconds` and `remainingMs`, ignore the camera, and be drawn above the far layer and bursts and below sprites, tags, chips and panels. WHILE reduced motion is set or the still toggle is on, the dragon SHALL stand still at a fixed point of the sky band for the whole of RACING and no pass SHALL move | FR | "Sky passes"; version 13 FR-189; FR-277 | G-22 |

### 4.2 Scene, props and petals

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-320 | WHILE the New Year theme is picked and its `tetProps` switch is on, THE SYSTEM SHALL draw Tết props along the course at prop slots listed per setting in `anchors.json`, chosen by a hash of the slot's world position (as version 13's FR-195): mai and đào trees and pots, bánh chưng and bánh tét stacks at the stalls and in the near strip, mâm ngũ quả, firecracker strings, câu đối pairs, and one drum stage beside the start arch; 6 to 14 props per 1,920 px of course (A-885), with at least one mai or đào and one bánh chưng or bánh tét in every 1,920 px | FR | "Track-side props"; "Scene, much more" | G-22 |
| FR-321 | THE SYSTEM SHALL draw Tết props only behind the fence line or in the near strip below the last track row, never on a track row, never over the start or finish arch boards and chips, the lion dance's path or the track banners, and below sprites, tags, chips and panels | FR | Fairness: runner visibility; version 13 FR-195, FR-196 | G-22 |
| FR-322 | THE SYSTEM SHALL draw the props, sky passes and screen décor in Claude Design through the ui-ux-designer-agent route in the S1 layers' style, export them as transparent WebP under `public/art/themes/newyear/props/`, `anim/` and `ui/` with a `provenance.json` as FR-264's, and SHALL leave the approved S1 layer files unchanged (Q-220 (a)) | FR | Revision 3.1 route; Q-220 | G-22 |
| FR-323 | (changes FR-266) THE SYSTEM SHALL set the câu đối text in Claude Design as real type in Vietnamese in both interface languages (A-876), and FR-266's allowed painted text SHALL gain these two phrases, each checked by Virgo letter by letter at the suite gate; firecracker strings SHALL be unlit, with no bang, smoke or flash | FR | FR-266; A-880 | G-22 |
| FR-325 | (adds to FR-272) WHILE the New Year theme is picked and its `petalsMore` switch is on, THE SYSTEM SHALL draw up to 160 falling petals in every setting through RACING in place of FR-272's 120, at least 40% mai (yellow) and at least 40% đào (pink), behind runners and tags; with `petalsMore` off, FR-272 is as at M1 | FR | "Finish and falling" | G-22 |

### 4.3 Screens and wording

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-330 | WHILE the New Year theme is picked and its `setupDecor` switch is on, THE SYSTEM SHALL frame Setup with mai and đào branches, lanterns, a câu đối pair, lì xì and a bánh chưng and bánh tét pair; WHEN the host picks Normal or Christmas there, THE SYSTEM SHALL remove them at once and show that theme's Setup exactly | FR | "Screens décor"; "Screens" | G-22 |
| FR-331 | WHILE the New Year theme is picked and its `podiumDecor` switch is on, THE SYSTEM SHALL show the Setup décor's branches and lanterns on the podium screen and bánh chưng and bánh tét beside the podium blocks, keeping the winner's signal block, poses, celebrate clips and confetti as they are | FR | "Screens"; clarification | G-22 |
| FR-332 | WHILE the New Year theme is picked and its `resultsDecor` switch is on, THE SYSTEM SHALL show mai and đào branches, lanterns, lì xì and a bánh chưng and bánh tét pair on the results screen | FR | "Screens décor" | G-22 |
| FR-333 | THE SYSTEM SHALL mark all screen décor `aria-hidden` and non-interactive, place it where it covers no control and no text at 1920 × 1080 and 375 × 812, and show it still under reduced motion and the still toggle | FR | WCAG 2.2 SC 1.1.1, 2.5.3; version 13 FR-202, FR-203 | G-22 |
| FR-334 | WHILE the New Year theme is picked and its `wording` switch is on, THE SYSTEM SHALL override exactly `setup_title`, `deal`, `podium`, `race_again` and `new_race` with §4c's texts in the interface language, and show the Normal text for every other key, `final` included (A-875) | FR | "Tết wording"; version 13 FR-201 | G-22 |

### 4.4 Runners' items

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-340 | THE SYSTEM SHALL add two held parts on the rig route, `hd-daobranch` (đào branch) and `hd-banhtet` (bánh tét), code-drawn like the other kit parts (NG-96) | FR | "Runners' items" | G-22 |
| FR-341 | THE SYSTEM SHALL give one of mai branch, đào branch, bánh chưng or bánh tét as the held item to the 16 roles with a free front hand and no signature prop, and to the 36 roles that hold lì xì, lantern, fan or scroll (Q-221 (a)), so that 56 of 195 roles carry one; the choice SHALL be one fixed row per role in `kits.md`, and the leave-out rule (FR-216), the occlusion check (NFR-152) and the visible-item rule still apply | FR | "Runners' items"; FR-216 | G-22 |
| FR-342 | THE SYSTEM SHALL show the 52 changed sets on a contact sheet at a held-item gate; a set ships only after Virgo's approval is quoted in `handoff.md`; IF he rejects it twice, THEN the role SHALL keep its M1 set | FR | FR-220 practice | G-22 |

### 4.5 Switches, gate and fairness

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-345 | THE SYSTEM SHALL show Virgo at one suite gate: 1920 × 1080 screenshots of each setting with props (EN and VI); each sky pass kind mid-pass; fireworks in S1 to S5 with night race off and on; the finale; setup, podium and results with fireworks and décor in EN and VI and at 375 × 812; the same views under reduced motion and the still toggle; a 10 s capture of each moving part and the NFR-165 scan report. A part SHALL go into the merge switched on only after his approval is quoted in `handoff.md`; an unapproved part ships off and is named in the closing report | FR | Version 13 FR-205; FR-267 | G-22 |
| FR-346 | THE SYSTEM SHALL take every new part from the New Year entry with one switch each (`skyTint`, `nightRace`, `fireworksAll`, `finale`, `screenFireworks`, `skyPass`, `tetProps`, `petalsMore`, `setupDecor`, `podiumDecor`, `resultsDecor`, `wording`), with a `cutStep` where §4a gives one (`nightRace`, `wording` and the parts §4a marks "not cut" have none); `fireworksAll` and `nightRace` act only with `skyTint` on; with `finale` off FR-279 plays as at M1; the Normal and Christmas entries SHALL have every new switch off | FR | Version 13 FR-204; version 14 FR-280 | G-22 |
| BR-65 | Every part of this item decides appearance only. None reaches the engine or changes speed, odds, seed, lane, places or the winner; the night race switch is not passed to the engine and not stored in the seed, the replay or the results. The sky pass reads only `clockSeconds` and `remainingMs`, the finale only `finishedCount`, the tint only the camera's course position; none reads a seed, random source, role, name, lane or runner position. BR-16 gains this exception for the sky pass and the finale, as BR-50 did | BR | Fairness rule (CLAUDE.md); BR-50 | G-22 |
| BR-66 | A Tết label names the same action and object as its Normal label and may only add festive words; no two controls on one screen share a label in either language; no label, greeting, câu đối or prop calls a role official, and the setup credit (FR-38) stays | BR | MV-07; BR-32; FR-38 | G-22 |
| BR-67 | Props, passes and décor are original Claude Design drawings and held items original code-drawn parts; none copies, traces or recreates publisher art, the 16 reference-sheet characters, Virgo's plate or mockup, or a trademarked character | BR | CLAUDE.md art rules; BR-33; FR-265 | G-22 |

### 4.6 Non-functional

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| NFR-160 | Under Normal and Christmas the arena, screen and race UI hashes of NFR-100, NFR-101 and NFR-136, re-recorded at this item's merge base, match at merge; 0 bytes change under `public/art/sprites/` and `public/art/themes/christmas/`; no Night race switch and no still toggle on any screen | NFR | "Happy New Year only" | G-22 |
| NFR-161 | Under New Year with every new switch off, night race off and the M1 kit rows, the arena, screen and race UI hashes recorded at M1's merge (fixed seed, reduced motion, EN and VI) match | NFR | Regression guard | G-22 |
| NFR-162 | 0 lines change under `src/engine/`; the seeded-race tests give the same winners and order in 100% of cases under every theme with night race on and off; the sky pass function returns the same position for the same elapsed time on 1,000 calls; new modules make 0 calls to `Math.random`, `performance.now` or `Date` (time comes from the frame loop's argument) | NFR | BR-65; NFR-88 | G-22 |
| NFR-163 | Under New Year with every M1 part and every new part on, night race off and on, the 52 changed held items, 200 runners and the finale in view, NFR-01 passes on the reference desktop (A-752): median ≥ 55 fps and 1% low ≥ 45 fps, 60 s race, each of 3 seeds; the podium with fireworks keeps a median ≥ 55 fps | NFR | NFR-01; NFR-102 | G-22 |
| NFR-164 | Each new part keeps to its line in §4a, measured by NFR-135's method; the new parts together add at most 1.6 ms to the median frame time (all new on minus all new off) | NFR | NFR-135 | G-22 |
| NFR-165 | NFR-139's scan and thresholds (≤ 3 general or red flashes in any 1 s in any 341 × 256 window stepped every 32 px; flash area 21,824 px) pass on 1280 × 720 captures of: a 60 s race with night race off and on; the finale from 2 s before the first finisher to the end of the 4 s hold (FR-319), 3 seeds; 30 s of podium; 30 s of results; the caps of NFR-174 hold as well | NFR | WCAG 2.2 SC 2.3.1; NFR-139 | G-22 |
| NFR-174 | With reduced motion off and the still toggle off, by construction: burst radius ≤ 20 px (area ≤ 1,257 px); at most 8 bursts open in any one window (≤ 10,053 px, 46% of the flash area); at most 2 burst starts per 1 s in any one window; tint alpha changes by at most 0.10 per second with motion on; no full-sky or full-screen brightening. Under reduced motion or still, bursts are open and still and the tint is set to its course-position target (FR-314), so it changes only as the camera moves; the flash scan of NFR-165 is also run under reduced motion with a find-runner jump away and back | NFR | WCAG 2.2 SC 2.3.1; observer M-01, m-01 | G-22 |
| NFR-175 | Under New Year with `finale` on, the time from FINISHED to the Verification screen is 4,000 ± 100 ms on 3 seeds; under Normal, Christmas and New Year with `finale` off it is 1,500 ± 100 ms; the seeded-race results (places, winner, finish times) are identical with the hold on and off | NFR | FR-319; BR-65 | G-22 |
| NFR-166 | Under reduced motion, and with the still toggle on, two frames 1 s apart are identical pixel for pixel in READY, in RACING with the camera held (a sky pass, bursts and props in view), during the finale, and on podium and results; NFR-93 and NFR-108 still pass | NFR | FR-314; SC 2.2.2 | G-22 |
| NFR-167 | New image files total at most 450,000 B as WebP (props ≤ 215,000 B, extra petal frames ≤ 5,000 B, sky passes ≤ 150,000 B, of which the dragon ≤ 110,000 B, screen décor ≤ 80,000 B), each file ≤ 150,000 B, so New Year's images total at most 3,950,000 B (NFR-130's 3,500,000 B plus this); every role's four strips stay ≤ 15,000 B (NFR-103); resident textures stay ≤ 64 MB (NFR-131) and NFR-132's 0 decode long tasks holds with the new sheets; `theme_gates.py` enforces the bytes. NFR-133's folders gain `props/` and `ui/` | NFR | Brief scope; NFR-130 to NFR-133 | G-22 |
| NFR-168 | Gzipped JS at most 10,240 B and gzipped CSS at most 4,096 B above the figures recorded at M1's merge (A-877); `e2e/journey-budget.spec.ts` enforces both | NFR | Brief scope; NFR-105 | G-22 |
| NFR-169 | NFR-134 holds with props, sky passes and the tint at its maximum (dusk, and night with night race on): every tag, chip and mark plate or its rim ≥ 3:1 against at least 99% of the tag band's pixels; every new firework, petal, prop, pass and décor colour has ΔE ≥ 10 from `#FFD23F`; screen text ≥ 4.5:1; axe reports 0 colour-contrast violations on setup, podium and results in EN and VI | NFR | NFR-134; RK-85 | G-22 |
| NFR-170 | Under New Year, in EN and VI, on setup, podium and results: 0 pairs of controls with the same accessible name; each control's accessible name contains its visible text; every control is the element hit at its own centre at 1920 × 1080 and 375 × 812; no screen scrolls sideways; a missing override key in either language fails `pnpm typecheck` | NFR | BR-66; NFR-94, NFR-95 | G-22 |
| NFR-171 | Each changed held-item set passes NFR-152 (0 kit pixels over the face or signature prop) and the visible-item check (≥ 30 px of the item's own pixels in the 64 px render, median of 8 idle frames) | NFR | FR-341 | G-22 |
| NFR-172 | Sky passes: 1, 1, 2, 3, 4 and 7 passes on the 30, 60, 90, 120, 180 and 300 s clocks (and 15 on 600 s if version 15's preset lands first), each ending within the clock; no sky pass window (18 + 40k to 28 + 40k s) overlaps a lion dance window (8 + 40k to 18 + 40k s) | NFR | FR-317; NFR-138 | G-22 |
| NFR-173 | Merged to `main` by 2027-01-20 23:59 and deployed that evening (Q-222 (a)), after M1 and before M2 (2027-02-04); IF M1 merges after 2026-12-30, THEN the date moves by the days M1 slipped past 2026-12-30, and Virgo is told; IF that moves it past 2027-02-03, THEN this item merges right after M2 and before Tết (2027-02-06) | NFR | "After 30 Dec (Recommended)"; Tết 2027-02-06 | G-22 |

### 4a. Frame and byte budgets, cut order

| Part (FR) | On screen | Bytes | Frame cost | Still form | Cut step |
|---|---|---|---|---|---|
| Sky tint, dusk and night (FR-310, FR-311) | 1 overlay per layer | 0 B | ≤ 0.1 ms | by course position | not cut |
| Fireworks through the race (FR-312) | ≤ 3 bursts, ≤ 4 in the last setting (FR-285's 0.4 ms there) | 0 B | ≤ 0.3 ms | open, still | 4: to 1 burst; 6: off (gate) |
| Finale (FR-313) | ≤ 8 bursts, ≤ 120 pieces, 4 s | petal and lì xì frames; bánh code-drawn, 0 B | ≤ 0.6 ms during the finale | open, still scatter | 5: to 4 bursts |
| Screen fireworks (FR-315) | ≤ 6 podium, ≤ 3 results | 0 B | podium median ≥ 55 fps | open, still | not cut |
| Sky passes (FR-317) | 1 pass | ≤ 150,000 B | ≤ 0.2 ms | dragon fixed | 3 (gate) |
| Tết props (FR-320) | ≤ 14 per 1,920 px | ≤ 215,000 B | ≤ 0.3 ms | still | 1: to 6 per 1,920 px; 7: off (gate) |
| More petals (FR-325) | ≤ 160 | FR-272's ≤ 10,000 B + ≤ 5,000 B (NFR-167) | ≤ 0.1 ms over FR-272 | fixed places | 2: back to 120 |
| Screen décor (FR-330 to FR-332) | HTML | ≤ 80,000 B | — | still | not cut |

Total new ≤ 1.6 ms (A-881). If NFR-163 fails, switch off in cut-step order and re-measure after each step; a step marked "gate" asks Virgo first.

### 4b. Parts at the suite gate (12)

Sky tint · night race · fireworks through the race · finale · screen fireworks · sky passes (3 kinds) · Tết props · more petals · setup décor · podium décor · results décor · wording: one per switch of FR-346. Held items have their own gate (FR-342).

### 4c. Wording (A-875; design may polish)

| Key | Normal EN / VI | Tết EN | Tết VI |
|---|---|---|---|
| `setup_title` | Race setup / Thiết lập cuộc đua | Tết race setup | Thiết lập cuộc đua ngày Tết |
| `deal` | Deal the roles / Chia vai | Deal the Tết roles | Chia vai ngày Tết |
| `podium` | Podium / Bục trao giải | Tết podium | Bục trao giải ngày Tết |
| `race_again` | Race again / Đua lại | Race again for Tết | Đua lại mừng Xuân |
| `new_race` | New race / Cuộc đua mới | New Tết race | Cuộc đua mừng Xuân mới |

## 5. Non-goals

| ID | Non-goal | Reason |
|---|---|---|
| NG-105 | Sound: firecracker bangs, drum beats, a New Year music change | Not asked; audio is its own item |
| NG-106 | Strobes, screen or sky flashes, white-outs, camera shake, smoke | Flash safety (NFR-165) |
| NG-107 | Night race, fireworks, props or décor under Normal or Christmas | "Happy New Year only"; NFR-160 |
| NG-108 | Anything the host can click or follow on props, passes or fireworks; collectibles | Decoration only (BR-65); NG-93 |
| NG-109 | New clips, outfits or body changes; back pieces | NG-94, NG-100, NG-101 stand |
| NG-110 | Redrawing the approved S1 layer files | Q-220 (a); S2 to S5 follow M2 |
| NG-111 | Décor or wording on reveal, rules, countdown, stop, verification, cancelled screens or the race HUD | Virgo named Setup, Podium and Results |
| NG-112 | An image model for any art | NG-96; revision 3.1 route |

## 6. Stories (Epic-13, Tết suite)

| Story | Covers | Size |
|---|---|---|
| Story 13.1 Dark sky and night race | FR-310, FR-311, NFR-169 | M |
| Story 13.2 Fireworks through the race and the finale | FR-312 to FR-314, FR-319, FR-325, NFR-165, NFR-166, NFR-174, NFR-175 | M |
| Story 13.3 Screens: fireworks, still toggle, décor, wording | FR-315, FR-316, FR-330 to FR-334, NFR-170 | M |
| Story 13.4 Scene: props and sky passes (Claude Design) | FR-317, FR-318, FR-320 to FR-323, NFR-167, NFR-172 | L |
| Story 13.5 Runners' items | FR-340 to FR-342, NFR-171 | M |
| Story 13.6 Gate, budgets, merge | FR-345, FR-346, NFR-160 to NFR-164, NFR-168, NFR-173 | S |

**Design check needed: yes.** The Night race switch on Setup, the still toggle on podium and results, the décor layout at 375 × 812, the prop sheet and the sky pass art.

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
    When the camera passes 60% of the course
    Then the scene is at night and every tag still meets 3:1 contrast

  Scenario: Still means still
    Given reduced motion is set and New Year is picked
    When the podium shows
    Then two frames 1 s apart are identical

  Scenario: Normal is untouched
    Given Normal is picked
    Then Setup shows no Night race switch and every Normal hash matches
```

## 7. Assumptions

| ID | Assumption | Used by |
|---|---|---|
| A-870 | Tết 2027 (Đinh Mùi) is 2027-02-06; the New Year date windows (27 Dec to 20 Feb) are unchanged | NFR-173 |
| A-871 | This item is cut from `main` after M1 merges (planned 2026-12-30) and builds on M1's code: `anchors.json`, FR-285's burst code, the still toggle, the kit rig route | all |
| A-872 | Kit counts come from `art/themes/newyear/kits.md` in worktree `agent-a390c6230afdb1132`, 2026-12-24 (42 held, 153 none; 16 with a free hand and no prop; on walking roles 9 lì xì, 10 lantern, 6 fan and 11 scroll, giving 36; the 2 seated leaders holding lì xì or a lantern keep them); recounted at the build | FR-341 |
| A-873 | S2 to S5 reuse S1's layers and anchors until M2; M2 brings their `skyLine` and prop slots | FR-312, FR-320 |
| A-874 | Night is navy `#0E1A3A` at ≤ 0.65 on the far layer and ≤ 0.30 on the others; lantern glows are drawn above it | FR-311 |
| A-875 | The wording mirrors Christmas's five keys with §4c's texts; `final` and every field label keep Normal text; Virgo sees them at the suite gate | FR-334 |
| A-876 | The câu đối read "An khang thịnh vượng" and "Vạn sự như ý", in Vietnamese in both languages, `aria-hidden` | FR-323 |
| A-877 | The CSS allowance is +4,096 B, as for versions 13 and 14 | NFR-168 |
| A-878 | Screen fireworks reuse the arena's burst function on their own canvas; the podium confetti stays | FR-315 |
| A-879 | The drum stage is one static prop beside the start arch; the lion dance keeps the only drummer | FR-320 |
| A-880 | Firecracker strings hang unlit and still, or sway with the lanterns (FR-271) | FR-323 |
| A-881 | §4a's frame costs scale FR-285's ≤ 0.4 ms for 4 bursts; the pilot measures them | NFR-164 |
| A-882 | Sky pass sizes: dragon ≤ 320 × 80 stage px, 8 frames; flock ≤ 12 lanterns; ≤ 4 kites | NFR-167 |
| A-883 | FE/art proposes each changed held item per role, keeping the colour mix readable, and Virgo approves it on the contact sheet (A-815 practice) | FR-341 |
| A-885 | Props: 6 to 14 per 1,920 px of course, clearly fuller than M1 while tags stay readable; the suite gate may change it | FR-320 |
| A-886 | Code estimate of 2 to 3 days scales version 13's sleigh, props and décor work and FR-285's bursts; not measured | §1 |
| A-887 | A clock-decided race gets no arena finale; its show is the podium's fireworks | FR-313 |
| A-888 | (answered, Q-225) Bánh chưng and bánh tét appear in the finale burst only and do not fall through the race: Virgo, "Finish burst only (Recommended)" | FR-313, FR-325 |
| A-884 | Year-end parties (tất niên) fall mostly from mid to late January, so 20 Jan leaves the busiest weeks and 17 days before Tết | NFR-173 |

## 8. Questions for Virgo (all answered at P2, 2026-12-24)

| ID | Question and options | Recommendation | Affects | Answer |
|---|---|---|---|---|
| Q-215 | Fireworks need a darker sky. (a) Dusk deepens across S1 and holds from 20% of the course; the start line keeps your approved sunset and bursts begin at 5% of the course; (b) the whole course at dusk from the start, bursts from the start line; (c) S1 stays sunset with no fireworks, fireworks from S2 | **(a).** Keeps the S1 look you approved; the first 5% of the course has no bursts | FR-310, FR-312 | answered 2026-12-24: "Dusk deepens along S1 (Recommended)", option (a) |
| Q-216 | Night race: host's choice or automatic? (a) A Night race switch on Setup, off by default; (b) every New Year race turns to night in S3 to S5; (c) automatic by local time, races started after 18:00 | **(a).** You said "option"; the host knows if the room is a daytime or evening event | FR-311 | answered 2026-12-24: "Host switch, off by default (Recommended)", option (a) |
| Q-217 | Fireworks on podium and results last as long as the screen; WCAG asks for a way to stop motion over 5 s. (a) Loop, with the still toggle on both screens; (b) a 5 s show, then still, no toggle; (c) podium only | **(a).** Most fireworks, one known control | FR-315, FR-316 | answered 2026-12-24: "Loop, with still toggle (Recommended)", option (a) |
| Q-218 | Sky passes: (a) rotate dragon, lantern flock, kites (30 s and 60 s races see the dragon only, kites from 120 s); (b) dragon only; (c) lantern flock only, fewest bytes | **(a).** All three you named, one pass at a time, clear of the lion dance | FR-317 | answered 2026-12-24: "Rotate all three (Recommended)", option (a) |
| Q-220 | More trees, pots and bánh in the scene: (a) extra sprites over the approved S1 layers (≤ 215,000 B, no S1 re-gate); (b) redraw S1's layers richer (about 0 to 100,000 B more, S1 gate again); (c) sprites now and S2 to S5 painted richer at M2 | **(a).** Keeps your S1 approval; the same sprites serve all five settings | FR-320, FR-322 | answered 2026-12-24: "Extra sprites over S1 (Recommended)", option (a) |
| Q-221 | Runners' items. (a) The 16 free-hand roles get one, and 36 roles swap lì xì, lantern, fan or scroll for one: 56 roles; (b) (a) plus a small item in the back hand for roles holding a prop (up to about 137 more, behind the body); (c) only the 16 free-hand roles | **(a).** Front-hand and visible, 52 sets to re-show at one gate; (b) adds a large gate for small items | FR-341, FR-342 | answered 2026-12-24: "52 roles (Recommended)", option (a) |
| Q-222 | Merge date: (a) 2027-01-20; (b) 2027-01-13 with fireworks, finale, wording and décor only, props, passes and items on 2027-02-03; (c) 2027-02-03 with M2 | **(a).** Clear of 30 Dec and M2, ready for year-end parties | NFR-173 | answered 2026-12-24: "20 Jan 2027 (Recommended)", option (a) |
| Q-224 | The finish shows 1.5 s after FINISHED, cutting the 4 s finale. (a) Hold the New Year finish 4 s; (b) shorten the finale to fit; (c) carry the finale into Verification | **(a).** The finale plays in full; results untouched | FR-319, NFR-175 | answered 2026-12-24: "Hold 4 s under New Year (Recommended)" |
| Q-225 | Should bánh chưng and bánh tét also fall through the race? (a) Finish burst only; (b) fall with the petals | **(a).** Petals read as falling; cakes read as gifts at the finish | FR-313, FR-325, A-888 | answered 2026-12-24: "Finish burst only (Recommended)" |

## 9. Risks

| ID | Risk | Response |
|---|---|---|
| RK-145 | The finale lands as 200 runners crowd the finish, the costliest frame of the race | §4a cut order; NFR-163 measured with the finale in view |
| RK-146 | Many bursts at once read as a flash | NFR-165's structural cap keeps bursts under 46% of the flash area; the scan gates the merge |
| RK-147 | New sheets push texture memory past 64 MB | NFR-167; sheets small; measured at the pilot |
| RK-148 | Re-opening 52 approved kits delays the merge | Separate held-item gate; rejected roles keep M1 sets (FR-342) |
| RK-149 | Night darkens the tag band and tags lose contrast | Mid, fence and near capped at 0.30; NFR-169 at night |
| RK-150 | Clutter: props, petals, bursts and passes compete with runners | Props never on track rows; A-885 density; suite gate |
| RK-151 | Mai yellow reads as the leader's signal yellow | ΔE ≥ 10 from `#FFD23F` (NFR-169) |
| RK-152 | M1 slips past 30 Dec or the art lane is busy with M2 | NFR-173's slip rule; Q-222 (b) as fallback |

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
| "Runners' items" | FR-340 to FR-342, NFR-171, Q-221 |
| "Finish and falling" | FR-313 (all four items at the finish), FR-325 (mai and đào falling) |
| "Hoa mai, hoa đào, bánh chưng, bánh tét" | Scene FR-320; screens FR-330 to FR-332; runners FR-340, FR-341; finish FR-313; falling FR-325 (petals; bánh at the finish only, Q-225) |
| "After 30 Dec (Recommended)" | NFR-173, Q-222 |
| Fairness, Normal and Christmas unchanged | BR-65, NFR-160 to NFR-162, NFR-175 |

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-22 | fireworks from start to finish, and a night option | AG-03 | UC-03 | Race Spectacle | Virgo's | Epic-13 / Story 13.1, 13.2: FR-310 to FR-314, FR-319, FR-325, NFR-174, NFR-175 |
| G-22 | the screens celebrate Tết | AG-01 | UC-01 | Race Setup | Virgo's | Epic-13 / Story 13.3: FR-315, FR-316, FR-330 to FR-334 |
| G-22 | the scene is fuller and the sky moves | AG-03 | UC-03 | Race Spectacle | Virgo's | Epic-13 / Story 13.4: FR-317, FR-318, FR-320 to FR-323 |
| G-22 | more runners carry Tết items | AG-03 | UC-03 | Role Catalog | Virgo's | Epic-13 / Story 13.5: FR-340 to FR-342 |
| G-22 | the result, Normal and Christmas stay as they are | AG-03 | UC-03 | Race | Virgo's | Epic-13 / all: BR-65, NFR-160 to NFR-162 |
| G-22 | budgets, flash safety and the date hold | AG-03 | UC-03 | Race Spectacle | Virgo's | Epic-13 / Story 13.6: FR-345, FR-346, NFR-163 to NFR-168, NFR-173 |

## 11. Discovery items in this delta

| Kind | IDs |
|---|---|
| **Added** | G-22; FR-310 to FR-319, FR-320 to FR-323, FR-325, FR-330 to FR-334, FR-340 to FR-342, FR-345, FR-346; BR-65 to BR-67; NFR-160 to NFR-175; NG-105 to NG-112; A-870 to A-888; Q-215 to Q-218, Q-220 to Q-222, Q-224, Q-225; RK-145 to RK-152 |
| **Changed** | NG-90 (fireworks now run through the race and on the screens, New Year only); FR-285 and A-755 (the last setting's dusk tint comes from FR-310 when `skyTint` is on; bursts as FR-285); FR-216 (two new held parts, FR-340); FR-266 (two câu đối phrases, FR-323); FR-272 (more petals while `petalsMore` is on, FR-325); FR-279 (replaced by FR-313 while `finale` is on); FR-293 (also on podium and results, FR-316); `FINISH_SHOWN_MS` under New Year with `finale` on (FR-319); FR-276 (sun fades and clouds tint at night, FR-311); NFR-130 (total 3,950,000 B, NFR-167); NFR-133 (folders `props/`, `ui/`); BR-16 (exception, BR-65) |
| **Unchanged** | Everything else of version 14, including the lion dance, the kits of the 143 roles not named in FR-341, and the date windows |

Changed: D1 (frame and G-22, §1; non-goals, §5), D5 (terms, §2), D6 (§4), D17 (§8's recommendations) and D18 (Epic-13, §6). The P2 check needs a line for each other item:

- D2: not applicable - no new actor.
- D3: not applicable - sources are Virgo's answers of 2026-12-24 and the repository.
- D4: not applicable - AG-01 and AG-03 keep their goals.
- D7: not applicable - no subdomain change.
- D8: not applicable - G-22 is in §1.
- D9: not applicable - no new game event; the finale and sky pass read the existing snapshot.
- D10: not applicable - Virgo picked the parts and the timing on 2026-12-24; the forks are in §8.
- D11, D12: not applicable - UC-01 and UC-03 flows are unchanged; the Night race switch is one more Setup option.
- D13, D14: not applicable - no context change.
- D15: not applicable - no stored data; the theme entry and `kits.md` are code and art data.
- D16: not applicable - one option, Virgo's; §8 holds the forks.
- D19, D20: not applicable - no flow or decision table change.
