# Requirements delta for WI-20261225-01: full Tết outfits for all 195 characters

2026-12-25 · Status: accepted with Brief version 1, whose plan Virgo accepted on 2026-12-25: "Accept the plan (Recommended)" (`virgo-answers.md`, G0) · Stage reached: 5 · Size: small · A delta on version 14 (New Year theme, merged as 40eb35d5) and version 16 (`../wi-20261224-01/requirements-delta.md`, accepted)

## 0. Summary

```mermaid
---
title: "Each character changes to its outfit only after Virgo approves it"
config:
  layout: dagre
  theme: neutral
---
flowchart LR
    M["Matrix: which slots are free"] --> D["Outfit, items and companion, each with a reason"] --> C["14 checks and a look at every frame"] --> B{"Approved on its review board?"}
    B -- yes --> O["The outfit replaces the New Year kit"]
    B -- "no, or no answer by 1 February" --> K["The approved New Year kit stays"]
```

The plan is a full Tết outfit for all 195 characters, each in its own main colour, released on 3 February 2027, three days before Tết. An outfit replaces that character's New Year kit once Virgo approves it; any other character keeps its kit. The game gets no new option.

Virgo approved the direction on 12 pilot characters ("Approve with those"), then asked for a plan for all of them ("Draw all 195 now"). He accepted that plan on 2026-12-25 ("Accept the plan (Recommended)"). Each board, the merge and the release still need his own yes.

**Virgo decided (§7):** the mai, đào, bánh chưng and bánh tét planned for runners on 20 January move into the outfits, so no new ones appear before 3 February, and none later on a character that keeps its kit. The 21 characters with an aura lose it in their outfits. Five companions may be dropped if time runs short, and the outfits replace the kits on the dates below.

**The catch:** New Year is the default theme only until 20 February, and the chibi redesign (WI-20261225-03) will need these outfits drawn again. Virgo chose this knowing the second part.

## 1. Frame (D1)

| Part | Text |
|---|---|
| Problem | The New Year kits are small additions; the request asks for a complete Tết appearance for each character |
| Goal G-25 | By 3 February 2027 all 195 characters race in an approved outfit, or in their approved New Year kit where the outfit was not approved in time |
| Measure | Approved outfits. Target: 195. Least for a release: 39, the size of board 1 (A-928) |

| ID | Non-goal | Reason |
|---|---|---|
| NG-130 | An outfit, style or slot picker in the game | "Same loader, no new option"; the switches live in the review gallery |
| NG-131 | New clips, or any change to engine, scenery, screens, Normal or Christmas | The request is cosmetic |
| NG-132 | Chibi versions | WI-20261225-03 |
| NG-133 | An image model for this art | The pilot is code-drawn (NG-96 stands) |
| NG-134 | An early release of the first boards | One release is simpler; possible later, since each character's folder is separate |

## 2. Terms (D5)

| Term | Meaning |
|---|---|
| Kit | A character's approved New Year set as merged: its own clothes plus small Tết parts |
| Outfit | One of the pilot's 8 cuts (2 for each of 4 suites), fitted to the character's own body, plus items in the other slots |
| Slot | Outfit, head, face, neck, back, waist, wrist, hand, pet |
| Style | Classic, Blossom or Jade: trims, sashes and motifs; the main cloth colour stays the character's own |
| Companion | The small animal in the pet slot: 21 in the handoff, 5 drawn in the pilot |
| Board | One review picture for a group of characters, original beside outfit |
| Batch | The characters shown together on one board |
| Leaders | The 15 characters that ride a lân or kiệu in the kits |
| Tết hand item | Mai branch, đào branch, bánh chưng or bánh tét |

## 3. Requirements (D6)

| ID | Requirement | Type | Source | Goal |
|---|---|---|---|---|
| FR-400 | WHILE the New Year theme is picked, THE SYSTEM SHALL show each character whose outfit is approved, in a release that meets FR-406, in that outfit in idle, run, victory, defeat and celebrate, in one fixed style with its own main cloth colour | FR | request §2, §4; "Approve with those" | G-25 |
| FR-401 | THE SYSTEM SHALL place an item only in a slot the compatibility matrix marks free or adapted, record a reason for each item, and keep the face, ears, horns, tail and signature prop visible | FR | request §1, §3; "don't hide ears" | G-25 |
| FR-410 | THE SYSTEM SHALL support all nine slots, all four suites (two cuts each), and every item in Classic, Blossom and Jade | FR | request §2 | G-25 |
| FR-411 | THE SYSTEM SHALL move sleeves with the arms and hand items with the hands, give hems, ribbons, ties and tassels their own motion, and keep the original's foot contact, frame count and timing; a riding leader has no foot contact of its own | FR | request §4 | G-25 |
| FR-402 | WHERE a character is a leader, THE SYSTEM SHALL draw it riding its lân or kiệu, in its outfit and without a companion | FR | pilot choice 1 | G-25 |
| FR-403 | THE SYSTEM SHALL give a companion with its own gait to at most 80 walking characters (A-923), include all 12 zodiac animals and at least one mythical beast, folk companion and forest spirit, and use the Fire Goat most often | FR | request §5 | G-25 |
| FR-404 | (replaces FR-340 to FR-342 of version 16) THE SYSTEM SHALL give a Tết hand item to at least 56 of the 195 outfits; a character that keeps its kit keeps the hand item it has today, so the number in the release falls with each such character and the closing report states it | FR | version 16 FR-341; A-920 | G-25 |
| FR-405 | (changes FR-291) THE SYSTEM SHALL draw outfits without the aura swirl of the 21 aura characters | FR | A-921 | G-25 |
| FR-406 | IF Virgo has not approved an outfit by 1 February 2027, or rejects it twice, THEN THE SYSTEM SHALL keep that character's approved kit, byte for byte; IF fewer than 39 outfits are approved by that day, THEN THE SYSTEM SHALL keep all 195 kits and nothing is released | FR | A-926, A-928; FR-220 practice | G-25 |
| FR-407 | THE SYSTEM SHALL ship outfits in the kits' own folders, file names and lists, with no new option, switch or loader | FR | A-927 | G-25 |
| FR-408 | THE SYSTEM SHALL give Virgo an offline review page, searchable, with all 195 characters animated, original beside outfit, slot switches and playback controls, and one board per batch | FR | request §6 | G-25 |
| FR-409 | THE SYSTEM SHALL produce the same outfit files and assignment list from the same data on every run, and a compatibility report for all 195 with no slot left "look" | FR | request §1, §6 | G-25 |
| BR-80 | Outfits decide appearance only, never speed, odds, places or the winner. They copy no publisher art, and no text presents a role as part of a published edition | BR | CLAUDE.md; rules R-001, R-002, R-005 | G-25 |
| NFR-200 | Each outfit passes all 14 pilot checks over its 40 frames, and someone who did not draw it looks at those 40 frames | NFR | request §3; `tet_gates.py` | G-25 |
| NFR-201 | The 195 character folders hold at most 10,000,000 B; a character's four race strips at most 15,000 B; an outfit folder holds 0 PNG files | NFR | NFR-103; pilot choice 3 | G-25 |
| NFR-202 | 0 bytes change under `src/`, `public/art/sprites/`, `public/art/themes/christmas/` and New Year's `bg/` and `anim/`; the JavaScript grows by 0 B | NFR | rule R-025; 737 B left | G-25 |
| NFR-203 | One 60 s New Year race with 200 runners on the reference Mac keeps a median of at least 55 fps and a 1% low of at least 45 fps | NFR | request §6; A-929 | G-25 |
| NFR-204 | Last review 1 February, merge 2 February, release 3 February 2027 | NFR | "release before Tết on 6 February 2027"; A-926 | G-25 |

D2: not applicable - no new actor. D3: not applicable - sources are Virgo's words and the pilot. D4: not applicable - AG-01 (host) and AG-03 (the room) keep their goals. D7: not applicable - no subdomain change.

## 4. What the request asks for beyond the art

| Asked for | Ships in the game | Form |
|---|---|---|
| Searchable animated gallery | no | review tool: one offline page |
| Contact sheets | no | review tool: one board per batch |
| Compatibility report | no | report: the matrix for all 195 |
| Manifests | partly | the game's two lists stay as they are and each set ships its provenance file; the assignment list is project data |
| Speed check, 200 runners | no | report: one race |
| Blossom and Jade for every item | one style per character | all three can be switched in the review page (A-922) |

D8, D9, D10: not applicable - Virgo has chosen the direction. D11, D12, D13, D14, D15: not applicable - no new flow, context or stored data. D19: the flow is §0. D20: not applicable - no decision table.

## 5. Recommendation (D17, D18)

| Option (D16) | Result | Cost |
|---|---|---|
| 0 Do nothing | Kits stay through Tết | none |
| A Outfits take over the hand items of version 16 | Nothing is drawn twice; no new hand items between 20 January and 3 February | 195 outfits |
| B Draw the hand items on the kits first | New hand items from 20 January | the same characters drawn twice |

**D17:** option A, decided by Virgo (Q-250). Against it: parties in late January see the old hand items. Also, a character that keeps its kit never gets a new hand item. It wins because every approved outfit would replace that work two weeks later. Riskiest assumption: A-925, that one look settles many. Cheapest test: board 1.

**D18, Epic-16: full Tết outfits**

- Story 16.1: Outfits for walking characters (FR-400, FR-401, FR-410, FR-411, FR-404, FR-405, BR-80, NFR-200). *Given* an approved outfit, *when* the character races under New Year, *then* it wears the outfit and its face, ears and prop show.
- Story 16.2: Leaders (FR-402). *Given* a leader, *when* it races under New Year, *then* it rides its lân or kiệu in its outfit.
- Story 16.3: Companions (FR-403). *Given* a character with a companion, *when* it runs, *then* the companion moves in its own gait and never sinks below the ground.
- Story 16.4: Review and fallback (FR-406, FR-408, FR-409). *Given* an outfit without approval on 1 February, *when* the release is built, *then* that character's kit files are unchanged.
- Story 16.5: Release (FR-407, NFR-201 to NFR-204). *Given* the release build, *when* 200 runners race for 60 s, *then* the speed target holds and no art file fails to load.

## 6. Traceability and changes

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-25 | every character looks dressed for Tết | AG-03 | UC-03 | Role Catalog | A | Epic-16 / Story 16.1, 16.2, 16.3 |
| G-25 | Virgo decides what ships | AG-01 | UC-01 | Role Catalog | A | Epic-16 / Story 16.4 |
| G-25 | released before Tết with nothing else changed | AG-03 | UC-03 | Race Spectacle | A | Epic-16 / Story 16.5 |

**Changed for approved outfits only:** FR-216, FR-218, FR-290, FR-291 and FR-292 of version 14 (clothes, riders' clothes, aura and back pieces may now differ from the kits); NG-100, NG-101 and NG-109 (outfits and back pieces are now asked for).

**Changed in version 16, by Virgo's answer to Q-250:** FR-340 to FR-342, NFR-171 and its runners' items story leave its 20 January merge, and NFR-163 no longer counts the 52 items, its goal loses only the "out of 52" measure, and the held-item gate (FR-342) is dropped. Everything else stands.

## 7. Registers

| ID | Assumption | Used by |
|---|---|---|
| A-920 | The outfits take over version 16's hand items. Version 16 counted 52 changed characters; the merged `kits.md` gives 46 by the same rule, because later redraws moved items. The target of 56 carriers is kept, not the list. Taking them over is decided (Q-250) | FR-404 |
| A-921 | The aura is left out. The pilot drew 3 aura characters (V001, I145, N171) without it, and Virgo approved the direction from those pictures; he was not asked about the aura itself then. Decided on 2026-12-25: "Leave it out (Recommended)" | FR-405 |
| A-922 | One fixed style per character ships. "Support" of all three styles means that every item is drawn in all three | FR-400 |
| A-923 | At most 80 companions, scaled from 5 of 12 in the pilot | FR-403 |
| A-924 | 11 companions are drawn first; the last 5 (Eastern dragon, Qilin, Dawn rooster, Fortune cat, Muntjac) may be dropped if boards run late. All 12 zodiac animals and each of the four groups stay. Decided (Q-252) | FR-403 |
| A-925 | Characters that share a cut and a body type can be judged together | FR-408 |
| A-926 | The dates count back from Tết: Virgo said only "before Tết". A second rejection ends the redraws, as in version 14. The dates are decided (Q-253) | FR-406, NFR-204 |
| A-927 | Outfits replace the kits in the New Year theme instead of becoming a second Tết option. Decided (Q-253) | FR-407 |
| A-928 | 39 approved outfits, one board, are enough to release; with fewer, the kits stay for this season. Decided (Q-253) | G-25, FR-406 |
| A-929 | One race instead of the three of NFR-102, because Virgo has cut long tests twice | NFR-203 |

| ID | Question for Virgo | Recommended answer | His answer, 2026-12-25 |
|---|---|---|---|
| Q-250 | Should the outfits take over the hand items planned for 20 January? The cost: none of them on 20 January, and none later for a character that keeps its kit | Yes: otherwise about 50 characters are drawn twice | decided: "Draw them with the outfits (Recommended)" |
| Q-251 | Should the 21 aura characters lose the aura in their outfits? | Yes: it matches the pilot pictures and keeps hems and feet clear | decided: "Leave it out (Recommended)" |
| Q-252 | May the Eastern dragon, Qilin, Dawn rooster, Fortune cat and Muntjac be dropped if time runs short? | Yes: each has a close relative or a companion of its group that stays | decided: "Accept the plan (Recommended)" |
| Q-253 | Should outfits replace the kits, with 1 February as the last review day, 3 February as the release and no release below 39 approved? | Yes: one Tết look, no new option, three days of margin | decided: "Accept the plan (Recommended)" |

Project rules cited: R-001, R-002, R-005, R-025 (`docs/steering/`).

| ID | Risk | Response |
|---|---|---|
| RK-170 | Reviews run late: the boards share January with version 16 and the chibi pilot | Boards are ordered by importance; an unapproved character keeps its kit |
| RK-171 | Checks pass but an outfit looks wrong | The frame look (NFR-200) and Virgo's boards |
| RK-172 | Outfits and kits mixed in one race look uneven | Both are approved looks; the closing report lists who kept a kit |
