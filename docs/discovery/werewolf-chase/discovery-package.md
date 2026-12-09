# Discovery: MA SÓI RACE (werewolf-chase)
2026-12-08 · ba-discovery (shape phase, discovery step) for Virgo · Version 4 (change of 2026-12-08: code-drawn art, chosen at the WI-04 pilot gate) · Stage reached: 5 · Status: accepted by Virgo (P2, 2026-12-08; version 3, accepted 2026-12-07, kept as `discovery-package.v3.md`)

## 0. Executive summary

Virgo wants a browser party game that picks one winner from up to 200 names: each name is dealt a role at random from his 195-role Ma Sói roster, runs as that character, and the first runner over the finish line wins; if the race clock runs out, one runner is picked uniformly at random. His written spec (`requirements-source.md`, sections 1 to 14) is the source of truth for the game and its format is not reopened here. **Recommendation: Option B, MVP first on a registry-agnostic engine** (Epics 1 to 3 now, with the real 195-role registry and placeholder runners in faction colours), then one original character per role in batches (Epic-4), then polish (Epic-5). Version 3 applies Virgo's ten decisions of 2026-12-07: the arena is Tốp đầu, a camera on the lead pack with every runner on a course strip; the host can stop a race with no winner; the interface runs in Vietnamese and English; every role gets its own character with an 8-frame run. Version 4 (2026-12-08) makes the characters code-drawn with no image model and gives every animation 8 frames. Cost: three epics before finished character art appears, and an art job of 195 full characters (R-02). Biggest risk: 200 runners at a smooth frame rate with 195 distinct characters loaded (H-04, R-08); Task 3.a, a 2-day test scene, measures it first.

**Headline targets** (proposed, A-21 to A-33 and A-60 to A-74): exactly one winner in 100% of 10,000 simulated races that run to the end (G-02); 200 runners at ≥ 55 fps median on the reference desktop (NFR-01); lead-pack characters drawn at ≥ 0.6x of the art cell (NFR-15); paste-to-race in ≤ 4 host actions and under 60 s (G-01); no clipped string in either language (NFR-14).

**Virgo decides**: acceptance of version 4, a narrow change: characters are code-drawn with no image model, flat-shaded and plainer than the reference sheet (C-02, R-10); every animation has 8 frames (FR-49, A-63); and your card art is recorded as never an input to a sprite, only a portrait (A-03, as you accepted in the WI-04 Brief). Everything else stands as accepted in version 3.

### Changes in this version

**Version 4 (2026-12-08).** Version 3 (accepted by Virgo on 2026-12-07, kept as `discovery-package.v3.md`) is the base. At the WI-04 pilot gate (handoff.md, 2026-12-08) the Codex image route had no image tool on Virgo's sign-in, and Virgo chose code-drawn art ("Decide on code only"). ADR-002 and the WI-04 Brief require C-02's style wording to change at P2 before batch 1. This version also folds in Virgo's 2026-12-08 answer of 8 frames for every animation, which the WI-04 Brief (§12 question 4) assigned here.

- Changed: C-02 (code-drawn, disclosed, up to about 56 px scaled 2x; the reference sheet's painted detail is no longer a target); FR-49 (8 frames for every animation, not only the run); A-03 (card art is never an input to a sprite, as Virgo accepted in the WI-04 Brief, A-92); A-63 (frames 8/8/8/8); UC-09; D15 `sprite_set`; Epic-4 status, size, scope and batch order; Task 4.a (done); Story 4.2 AC 1 and AC 2; frame totals in R-02, R-08, D10 Options B and C and D16 row A; A-68 and the D18 roadmap row (Task 4.a done); the §0 decision line.
- Added: R-10 (the code-drawn style is plainer than the reference sheet).
- Also changed: NG-07's last sentence, aligned with C-02 on what the sheet governs; what it excludes (the 16 reference characters, a shared body) stands.
- Unchanged: every other requirement, goal, rule and assumption.
- Effect on other work: the WI-04 Brief and ADR-002 need a new version for the code-drawn route (the strategist's step after P2); WI-03's loader follows FR-49's 8 frames for every animation; the design spec's strip sizes (idle 512 px, victory and defeat 768 px) become 1024 x 128 px (ui-ux-designer-agent follow-up, WI-04 Brief §12 question 4).

**Version 3 (2026-12-07).**

Version 2 (accepted by Virgo on 2026-12-04, kept as `discovery-package.v2.md`) is the base. Version 3 applies Virgo's answers of 2026-12-07 (handoff.md, "Virgo's answers of 2026-12-07") and the 12 should-fix findings of `models/requirements-validation.md`, and takes the requirement-level consequences of `design/design-review.md` (C1, C2, E-03 to E-12). The recommendation (Option B) and the race rules stand. The Solution Brief for WI-20261204-01 must be re-checked against this version before it is offered (effects listed at the end of this log).

**Virgo's decisions applied**

- V-1 Stop race: new FR-39, FR-40, FR-41, BR-08, NFR-16; BR-07 lists it; A-12 rewritten; D19 gains two transitions; UC-11 and Story 1.6, Story 2.4 added. Supersedes MV-10's "no abort".
- V-2 Arena Tốp đầu: FR-16, FR-17, FR-25, FR-26, FR-27 rewritten; NFR-10 rewritten; NFR-15 added; A-05, A-15, A-32 rewritten; glossary "Lane" kept as the participant-order index (BR-06, NFR-05 unchanged); Epic-3, Task 3.a, Stories 3.1, 3.2 rewritten; H-04 updated.
- V-3 Sprite sheet: style reference only, run = 8 frames. C-02 rewritten; NG-07 added; FR-49 added.
- V-4 One distinct character per role: A-54 withdrawn (shared body); batches kept (A-72); Epic-4 options table replaced; UC-09, D15 `sprite_set`, Story 4.2, R-02 updated; Q-06 closed.
- V-5 Keep idle and defeat: FR-49 requires both; FR-50 gives them a use (A-64).
- V-6 Vietnamese and English: FR-28 extended; FR-45, FR-46 added; NFR-14 added; FR-09, FR-35, FR-36, FR-38 cover both languages; goal G-08 added (A-61, A-62, A-70).
- V-7 Buttons "Deal the roles", "Start the race", "Race again": FR-02, FR-05 to FR-08, FR-13, FR-14, FR-23, FR-24, glossary, D19, UCs and stories reworded. Closes MV-07.
- V-8 Minimum clock 22 s (16 s at first, changed by Virgo after P2, see the last line of this log): FR-01, FR-02, C-04, A-07, NFR-04, D15, Story 1.3, Story 2.1 changed.
- V-9 Phaser 4.2.1: C-01 changed; Task 1.a done (context-scan.md); Q-04 closed.
- V-10 Card art covers all 195 roles: A-03 rewritten; FR-36 kept as the fallback until a file arrives; Story 4.3 rewritten.
- Also closed: Q-05 (A-52 confirmed by Virgo on 2026-12-04).

**Requirement ids**

- Changed: FR-01, FR-02, FR-05, FR-06, FR-07, FR-08, FR-09, FR-11, FR-12, FR-13, FR-14, FR-16, FR-17, FR-19, FR-21, FR-22, FR-23, FR-24, FR-25, FR-26, FR-27, FR-28, FR-31, FR-33, FR-35, FR-36, FR-38; FR-15 and BR-03 ("tick" now "step", observer round 1); BR-02, BR-04 (MV-13 wording); NFR-03, NFR-04, NFR-08, NFR-10, NFR-11; C-01, C-02, C-03 ("in either language"), C-04; G-01, G-02, G-04, G-05; A-01, A-03, A-04, A-05, A-07, A-09, A-11, A-12, A-15, A-17, A-24, A-25, A-29, A-32, A-52, A-53.
- Added: FR-39 to FR-50; BR-07, BR-08; NFR-14 to NFR-17; G-08; NG-07; AG-10; UC-11; Story 1.6, Story 2.4, Story 2.5; A-60 to A-74 (A-73 withdrawn in observer round 1); R-07 to R-09.
- Removed: none. A-54 is withdrawn and kept as a row for history.
- Unchanged: FR-03, FR-04, FR-10, FR-18, FR-20, FR-29, FR-30, FR-32, FR-34, FR-37; BR-01, BR-05, BR-06;
 NFR-01, NFR-02, NFR-05 to NFR-07, NFR-09, NFR-12, NFR-13.
- Numbering: new assumptions start at A-60 because A-56 to A-59 are taken by the Solution Brief (SB-WI-20261204-01 v2) and A-35 to A-51 by the Brief and the design spec. Virgo's decisions are cited as V-1 to V-10 (his table in handoff.md) so they do not collide with deliverables D1 to D20. New questions would start at Q-07; none was needed.

**Validation findings (models/requirements-validation.md)**

- MV-01 (should-fix): adopted. FR-08 validates the registry before leaving SETUP; D19 draws a SETUP self-transition "registry invalid".
- MV-02 (should-fix): adopted as FR-43, the registry is validated at app load and Deal the roles stays disabled with the faulty entries listed.
- MV-03 (should-fix): adopted as FR-44, a registry file that cannot be loaded or parsed.
- MV-04 (should-fix): adopted. FR-06 and FR-09 count Unicode code points after trimming and NFC.
- MV-05 (should-fix): adopted. Brief A-57's rules are now FR-09 clauses (case-sensitive faction, `#` plus 6 hex digits, missing field fails, one error per rule, all in one report).
- MV-07 (should-fix): closed by Virgo's decision 7. The setup control is "Deal the roles"; FR-14 now covers only "Start the race".
- MV-08 (should-fix): adopted. FR-12 and FR-21 name the system events that leave CHARACTER_REVEAL and FINISHED (Brief A-39).
- MV-09 (should-fix): adopted as BR-07 with the command table in D19, which includes Stop race and the language toggle. FR-23 is guarded to WINNER_CELEBRATION.
- MV-10 (should-fix): superseded by Virgo's decision 1 (Stop race, FR-39 to FR-41). The reload behaviour it asked to state is FR-42.
- MV-11 (should-fix): adopted. FR-33 makes the app, not the engine, derive each Race again seed from the previous one by a fixed rule (A-69).
- MV-12 (should-fix): adopted. NFR-03 decides expiry at simulation time T exactly and holds the display to 100 ms (Brief A-44).
- MV-15 (should-fix): adopted. Story 1.3 uses crossings at 10.205 s and 10.210 s (Brief A-45).
- Notes adopted: MV-06 (FR-09 now rejects duplicate names and a blank id; role colour equal to the faction colour is stated as not checked), MV-13 (FR-19 wording), MV-14 (D20-1 hit policy U, split columns), MV-16 (FR-11 lazy reshuffle), MV-17 (FR-02 digits only), MV-19 (FR-13 timing), MV-20 (FR-26 match rules, A-66).
- Note not adopted: MV-18 (no host control for pace-to-clock). Pace-to-clock stays on with no control in this initiative (A-04); the 22 s minimum clock removes the "always a timeout pick" case it raised.

- 2026-12-07, after P2: minimum clock 16 → 22 s, Virgo, because under A-36 no runner crosses before about 18 s.
- 2026-12-07, at P2 re-confirmation: camera cap wording aligned to FR-17; SPECIAL faction named Đặc Biệt / Special (Virgo)


**Effect on the Solution Brief of WI-20261204-01**
 (for the re-check, not decided here): the clock range moves to 22 to 900 s (AC-FE-05); FR-09 now also validates `name_en`, duplicate names and a blank id (replaces Brief A-57's "`name_en` not validated"); the engine needs a stop command accepted in START_COUNTDOWN and RACING that records no winner (FR-40, FR-41, BR-08); Story 1.3 AC 5 uses clocks of 22 to 900 s.

## 1. Frame (D1) · Stakeholders & Actors (D2) · Elicitation plan (D3)

### D1 Discovery Frame (retroactive, from the written spec)

**Entry:** stage 2 with a retroactive frame. Virgo arrived with written requirements and asked for Spec-Driven Development, so this frame formalizes his spec; it does not re-decide the game format (brainstorm-notes.md, "Chosen direction", decided by Virgo 2026-12-03).

**Problem statement**: hosts of marathons, company events and parties need a fair, fun way to pick one winner from a list of names (spec §1). The online duck race is the reference; Virgo wants it with Ma Sói characters and "more attraction and behavior" (Virgo's first chat message, quoted in brainstorm-notes.md, Problem).

**Triggering event**: Virgo's spec and chat addendum, 2026-12-03.

**Goals** (measurable):
- G-01: a host goes from a pasted list of up to 200 names to a running race in at most 4 actions (paste, set clock, Deal the roles, Start the race) and under 60 s (flow from spec §4, §13; targets A-21).
- G-02: every race that is not stopped by the host announces exactly one winner: 100% of 10,000 seeded simulated races (rule from spec §3, §8, §13; sample size A-27; stop from Virgo's decision 1).
- G-03: the outcome is fair: win share independent of role and lane at chi-square p > 0.01 over 100,000 simulated 8-runner races (rule from spec §3, §8, §14; test thresholds A-27).
- G-04: 200 runners animate smoothly, the lead pack shows as legible characters and every runner can be found: NFR-01, NFR-10 and NFR-15 on the reference desktop (need from spec §4, §10; arena Tốp đầu, Virgo's decision 2; targets A-22, A-29, A-65).
- G-05: a race can be run again, set up anew or stopped without a page reload, 20 times in a row without slowdown (need from spec §7, §13; Virgo's decision 1; targets A-25).
- G-06: a content maintainer adds or replaces a role with zero engine code changes (spec §14).
- G-07: every dealt character is identifiable on the reveal and celebration screens: 100% of role names shown in full (FR-35) and every role shown with its art or a labelled placeholder (FR-36) (need from spec §4B, §4D; A-53).
- G-08: a host runs the whole game in Vietnamese or English: every interface string exists in both languages and 0 strings clip or overflow (FR-45, FR-46, NFR-14) (Virgo's decision 6).

**Non-goals**:
- NG-01: the Ma Sói social deduction game (night/day phases, voting, abilities). Spec §1 says this is not that game.
- NG-02: roles that change speed, odds or behavior. Spec §14: role is appearance only.
- NG-03: a server, accounts, online multiplayer or remote spectators. Everything runs in one browser tab on the host's device (A-11).
- NG-04: copying, tracing or recreating the publisher's card illustrations, logos or card artwork (spec §2, §14).
- NG-05: betting, prizes or payment handling.
- NG-06: race history or saved results across sessions (A-11).
- NG-07: shipping the 16 characters of Virgo's reference sprite sheet, or a shared-body parts system. The sheet is a style reference only, for subject matter, side view and framing (C-02); each role gets its own new character (Virgo's decisions 3 and 4).

**Constraints**:
- C-01: stack: TypeScript, React, Vite, Phaser 4.2.1, Tailwind CSS. Spec §6 named Phaser 3; Virgo chose Phaser 4.2.1 on 2026-12-07 (decision 9) after the version check in `context-scan.md` (last 3.x release 3.90.0 of 2025-05-23).
- C-02: original sprites only, one distinct character per role, code-drawn by the active Claude session with agent-sprite-forge's codeart2d workflow and no image model, and disclosed as "code-drawn, no image model" in each sprite set's provenance record and the art README (WI-04 AC-FE-02 (i), AC-DC-01), not on screen. Each character is flat-shaded pixel art drawn up to about 56 px tall on a 64 px canvas and scaled 2x with nearest sampling into the 128 px art cell (A-63), side view, facing right. Virgo's reference sheet `design/reference/run-cycle-reference.png` sets the subject matter, the side view and the framing; its painted detail is not a target, because code-drawn art cannot reach it (WI-04 pilot, 2026-12-08), and none of its characters ships (NG-07). Replaceable through a central asset manifest (spec §2, §14; Virgo's decisions 3 and 4; Virgo at the WI-04 pilot gate, 2026-12-08).
- C-03: roles come only from Virgo's roster "Ma Sói: The Grand Grimoire" (`role-roster-195.json`, 195 roles, bilingual names). It is an original, unofficial expansion inspired by Ultimate Deluxe (role-roster-source.txt, section 2), so no screen or text, in either language, may present the roles as the official edition's (FR-38). History: spec §14 said roles come only from BẢN MỞ RỘNG MA SÓI ULTIMATE DELUXE EDITION with official Vietnamese names; Virgo's roster of 2026-12-04 supersedes that wording. A-55 reads the roster as also replacing the "Ultimate Deluxe role pool" wording in spec §1 and §3. Spec §14's art rule is unchanged (NG-04).
- C-04: 1 to 200 participants; race clock default 60 s, minimum 22 s, maximum 900 s (spec §3, §4; minimum from Virgo's decision 8).
- C-05: module split named in spec §6 (ParticipantManager, RoleDeckManager, RoleAssignmentService, RaceEngine, RaceSimulation, CountdownManager, LeaderboardManager, WinnerSelectionService, SpriteManager, AudioManager, GameStateManager).
- C-06: automated tests for the 13 areas in spec §11.

**Assumptions**: A-01 to A-34, A-52 to A-55 and A-60 to A-74, register in section 7.

### D2 Stakeholder & Actor Map

| Stakeholder | Role/interest | Power | Interest | Actor? | Actor type |
|---|---|---|---|---|---|
| Virgo | owner, spec author, author of the 195-role roster, decides art | high | high | yes, as Content maintainer | primary (build time) |
| Host | runs the game at an event on one device | low | high | yes | primary |
| Participants | names in the list; want a fair chance | low | high | no (do not touch the app) | - |
| Spectators | watch the projected race | low | med | no | - |
| agent-sprite-forge | sprite-generation workflow | - | - | yes | system (build time) |
| Rights holder of Ma Sói Ultimate Deluxe | owns card art and brand | med | low | no | - (constraints C-02, C-03, NG-04) |

### D3 Elicitation Plan

Nobody can answer during this run, so every gap became an assumption A-nn or a question Q-nn.

| Source | Technique | Why | Open questions |
|---|---|---|---|
| requirements-source.md §1-14 | document analysis | the spec is the source of truth; §14's role source superseded by Virgo's roster (C-03) | Q-02 (closed), Q-04 (closed) |
| role-registry-fragment.txt | document analysis | shows the registry's field shape (version 1); superseded by the full roster | Q-01 (closed) |
| role-roster-source.txt, role-roster-195.json | document analysis | Virgo's full roster (2026-12-04): 195 roles, factions Village 75, Werewolf 55, Independent 40, Special (Đặc Biệt) 25, faction palette; JSON verified (195 unique ids, no duplicate names). Longest `name_vi` V060, 31 code points; longest `name_en` V065, 21 | Q-05, Q-06 (closed) |
| brainstorm-notes.md, brief.md | document analysis | facilitator issues 1 to 5 | Q-01 to Q-03 (closed) |
| handoff.md | document analysis | Virgo's answers of 2026-12-04 and his ten decisions of 2026-12-07 | Q-02 to Q-06 (closed) |
| models/requirements-validation.md | document analysis | BPMN and DMN validation of version 2: MV-01 to MV-20 | - |
| design/design-review.md, design/design-spec.md | document analysis | requirement-level consequences of the Tốp đầu arena and the art pipeline (C1, C2, E-03 to E-12) | - |
| context-scan.md | document analysis | verified tool versions, Phaser 4.2.1 | Q-04 (closed) |
| Jira / CodeGraph | none | no Jira context; CodeGraph not available; repo has no application code (A-19) | - |
| Virgo | async review of this package | accept version 3 | - |

## 2. Actor-Goal table (D4) · Glossary (D5) · Requirements register (D6) · Subdomains (D7)

### D4 Actor-Goal Table

| # | Actor | Goal | Trigger | Frequency | Priority guess |
|---|---|---|---|---|---|
| AG-01 | Host | Configure a race (clock and names) | event starts | per event | high |
| AG-02 | Host | Reveal each participant's character | setup valid | per race | high |
| AG-03 | Host | Run the race to one winner | reveal done | per race | high |
| AG-04 | Host | Celebrate the winner and show rankings | winner declared | per race | high |
| AG-05 | Host | Race again or set up a new race | after celebration | 1-20 per event | high |
| AG-06 | Host | Find one runner among 200 | spectator asks | several per race | med |
| AG-07 | Host | Control sound, fullscreen and interface language | any time | per event | med |
| AG-08 | Content maintainer | Add or replace a role in the registry | new role or fix | rare | med |
| AG-09 | Content maintainer | Produce a role's sprite set | new role | per role | med |
| AG-10 | Host | Stop a race that was started by mistake, with no winner | wrong list or clock noticed | rare | high |

### D5 Glossary v0

| Term | Definition | Banned synonyms | Fork? |
|---|---|---|---|
| Race clock | the host-set maximum race duration (22-900 s), counting down on screen while RACING | countdown, timer | FORK resolved: spec uses "countdown" for this and for the start countdown (H-05, A-06) |
| Start countdown | the 3-2-1 pre-race sequence after Start the race; state START_COUNTDOWN (spec state COUNTDOWN renamed) | countdown | FORK resolved (H-05) |
| Host | the person operating the app at the event | user, admin, moderator | - |
| Participant | one name from the host's list | player | - |
| Runner | a participant's character in the race | duck, player | - |
| Role | a Ma Sói character type; decides appearance only | card, class | FORK: in the board game a role has an ability; here it never affects the race (BR-01) |
| Role registry | the data file listing roles: id, Vietnamese and English names, faction, color, ability text (`role-roster-195.json`, 195 roles). The race reads id, names, faction and color only; ability text is catalogue data (BR-01) | card list | - |
| Role name | the role's name in the active interface language: `name_vi` in Vietnamese, `name_en` in English (A-61) | - | - |
| Faction | one of the roster's four groups: Village, Werewolf, Independent, Special, shown in Vietnamese as Đặc Biệt (`VILLAGE`, `WEREWOLF`, `INDEPENDENT`, `SPECIAL`); each has one palette color, which is the role's color | team | - |
| Role deck | a shuffled copy of the registry used for dealing | pool | - |
| Deal | give the next role in the deck to the next participant | assign | - |
| Reshuffle | build and shuffle a new deck when a participant still needs a role and the deck is empty | - | - |
| Lane | the runner's index in participant order (0-199). It fixes the runner's depth slot and never feeds a draw (BR-06). Since version 3 it is not a drawn strip on screen | track | FORK resolved: version 2 drew one strip per lane; the Tốp đầu arena does not (Virgo's decision 2) |
| Depth slot | the fixed vertical offset and draw order a runner gets from its lane, so sprites in the camera view overlap in a stable order | - | - |
| Camera view | a fixed span of course distance ending just ahead of the leader (A-74); it follows the leader by default (FR-27) and draws at most 10 characters | - | - |
| Lead pack | the up to 10 highest-ranked runners within the camera view's span (ties by lane order); during a cut a found runner not already among them replaces the lowest-ranked one, so never more than 10 (FR-17). They are the only runners drawn as characters. Other runners in the span appear only on the course strip | - | - |
| Course strip | the always-visible bar that places every runner by distance covered (FR-25) | minimap | - |
| Step | one fixed 1/60 s simulation step (A-16); every movement and winner decision happens per step | tick, frame | - |
| T | the race clock expiry in simulation time: race time 0 plus the race clock seconds, which is step 60 × clock seconds; always on a step boundary | - | - |
| Finish crossing | the moment a runner's position reaches the finish line, timed within the step | - | - |
| Winner | the one participant the race announces | champion | - |
| Timeout pick | the uniform random winner chosen when the race clock expires with no finish crossing at or before T | fallback winner | - |
| Seed | the number that fixes every random draw of a race; always passed in by the caller, never drawn by the engine | - | - |
| Asset manifest | the central map from role id to sprite set and portrait files | - | - |
| Art cell | the fixed 128x128 px frame every character animation is drawn in (A-63) | - | - |
| Sprite set | one role's idle, run (8 frames), victory and defeat animations in art cells | card art | - |
| Portrait | the still image of a role on Reveal and Winner: Virgo's card image for the role once supplied, otherwise the placeholder portrait (FR-36) | - | - |
| Final rankings | finish order of crossed runners, then the rest by distance covered | results | - |
| Deal the roles | the Setup control that confirms the setup and deals (spec's Setup "Start Race") | Start, Start Race | FORK resolved (MV-07, Virgo's decision 7) |
| Start the race | the READY control that starts the start countdown | Start Race | resolved (decision 7) |
| Race again | rerun with the same participants and roles, new seed (spec's "Restart Race") | replay, Restart Race | resolved (decision 7) |
| New race | back to setup with names and clock kept | reset | - |
| Stop race | the guarded control that ends a race in START_COUNTDOWN or RACING with no winner and returns to SETUP (FR-39, FR-40) | abort, cancel | - |
| Interface language | Vietnamese or English, switched by the host (FR-45) | locale | - |
| String table | the single source of every interface string, keyed by id, with a Vietnamese and an English text per key (FR-46) | - | - |

### D6 Requirements Register

Functional requirements (EARS). Source column cites the spec section, Virgo's decision of 2026-12-07 (handoff.md, "V-n", numbered as in its table; distinct from deliverables D1 to D20), a validation finding (MV-nn) or an assumption. "Code points" means Unicode code points after trimming and NFC normalization.

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| FR-01 | THE SYSTEM SHALL offer a race clock input in whole seconds with default 60, minimum 22 and maximum 900 | FR | spec §4, V-8, A-07 | G-01 |
| FR-02 | IF the race clock value, after trimming, is empty, contains anything but the digits 0-9, or is outside 22-900, THE SYSTEM SHALL disable Deal the roles and show the allowed range | FR | spec §4, V-8, MV-17 | G-01 |
| FR-03 | WHEN the host types or pastes names, THE SYSTEM SHALL treat each non-blank line, trimmed, as one participant in line order and update the count and preview within 200 ms | FR | spec §3, §4, A-31 | G-01 |
| FR-04 | IF a line is blank or whitespace only, THE SYSTEM SHALL skip it and not count it | FR | spec §3, A-08 | G-01 |
| FR-05 | IF two names are equal after trimming, Unicode NFC normalization and case folding, THE SYSTEM SHALL disable Deal the roles and mark every duplicate line | FR | spec §3, A-08, V-7 | G-01 |
| FR-06 | IF a name is longer than 40 code points, THE SYSTEM SHALL disable Deal the roles and mark the line | FR | A-09, MV-04 | G-04 |
| FR-07 | IF the participant count is 0 or above 200, THE SYSTEM SHALL disable Deal the roles and show the count against the limit of 200 | FR | spec §3, §4, V-7 | G-01 |
| FR-08 | WHEN the host selects Deal the roles with a valid setup, THE SYSTEM SHALL validate the active role registry by FR-09 and, only if it passes, take the race seed from the caller and enter ROLE_SHUFFLING; IF it fails, THE SYSTEM SHALL stay in SETUP | FR | spec §4B, §7, V-7, MV-01 | G-01 |
| FR-09 | IF the role registry is empty, or any entry has a missing or blank `id`, a duplicate `id`, a missing or blank `name_vi` or `name_en`, a `name_vi` or `name_en` longer than 32 code points, a `name_vi` or `name_en` equal to another entry's after case folding, a `faction` that is not exactly one of `VILLAGE`, `WEREWOLF`, `INDEPENDENT`, `SPECIAL` (case-sensitive), or a `color` that is not `#` plus 6 hex digits (either case), THE SYSTEM SHALL reject the registry with one error per broken rule, each naming the role ids, all in one report. A role color different from its faction's palette color is not checked | FR | spec §14, A-53, Brief A-57, MV-04, MV-05, MV-06, A-70 | G-03, G-07 |
| FR-10 | WHEN dealing starts, THE SYSTEM SHALL shuffle the deck with an unbiased Fisher-Yates shuffle driven by the race seed | FR | spec §3, §8 | G-03 |
| FR-11 | WHEN dealing, THE SYSTEM SHALL give exactly one role to each participant in participant order, and WHEN a participant still needs a role and the deck is empty, THE SYSTEM SHALL reshuffle the full registry into a new deck and continue | FR | spec §3, MV-16 | G-03 |
| FR-12 | WHEN dealing completes, THE SYSTEM SHALL enter CHARACTER_REVEAL and show every participant's name, role name and portrait (or the FR-36 placeholder portrait), and WHEN the reveal screen has shown every participant, THE SYSTEM SHALL enter READY | FR | spec §4B, MV-08, Brief A-39 | G-01 |
| FR-13 | WHEN the host selects Start the race in READY, THE SYSTEM SHALL run a 3 s start countdown (START_COUNTDOWN) timed on the wall clock from the press, whatever the frame rate, then enter RACING with race time 0 at the press plus 3 s and start the race clock | FR | spec §7, A-06, V-7, MV-19 | G-01 |
| FR-14 | IF Start the race is selected again, or a race start is requested in any state other than READY, THE SYSTEM SHALL ignore it | FR | spec §7, MV-07 | G-02 |
| FR-15 | WHILE RACING, THE SYSTEM SHALL advance every runner each simulation step with speed variation drawn from the race seed, with no input from role, name or lane index | FR | spec §3, §8, §14 | G-03 |
| FR-16 | WHILE RACING, THE SYSTEM SHALL give each runner a fixed depth slot (vertical offset and draw order) derived from its lane, face it toward the finish line, and SHALL NOT let the depth slot affect movement | FR | spec §4C, V-2, A-15 | G-04 |
| FR-17 | WHILE RACING, THE SYSTEM SHALL show the race clock as time remaining, the race status, a live top-10 leaderboard, the course strip (FR-25) and a camera view that draws at most 10 characters, the lead pack (A-74), each with a caption carrying its participant name | FR | spec §4C, V-2, A-14, A-65 | G-04 |
| FR-18 | WHEN one or more finish crossings occur, THE SYSTEM SHALL decide the winner by D20-1 and enter FINISHED | FR | spec §3, §8 | G-02 |
| FR-19 | WHEN the race clock reaches T with no finish crossing at or before T, THE SYSTEM SHALL pick exactly one winner uniformly at random from all runners using the race seed and enter FINISHED | FR | spec §3, §8, A-13, MV-13 | G-02 |
| FR-20 | IF a winner is already recorded for the race, THE SYSTEM SHALL reject any further winner declaration | FR | spec §3, §7 | G-02 |
| FR-21 | WHEN FINISHED is entered, THE SYSTEM SHALL stop all runners, and WHEN all runners have stopped, THE SYSTEM SHALL enter WINNER_CELEBRATION | FR | spec §4D, §7, MV-08, Brief A-39 | G-02 |
| FR-22 | WHILE WINNER_CELEBRATION, THE SYSTEM SHALL show the winner's name, role name, large sprite with victory animation, confetti, how the winner was decided (finish crossing with its time, or timeout pick) and the final rankings | FR | spec §4D, A-14 | G-02 |
| FR-23 | WHEN the host selects Race again in WINNER_CELEBRATION, THE SYSTEM SHALL return to READY with the same participants and roles and a new seed passed in by the caller, without a page reload | FR | spec §4D, A-12, V-7, MV-09 | G-05 |
| FR-24 | WHEN the host selects New race in READY or WINNER_CELEBRATION, THE SYSTEM SHALL return to SETUP with the previous clock and names prefilled, without a page reload | FR | spec §4D, §7, A-12, V-7 | G-05 |
| FR-25 | WHILE RACING, THE SYSTEM SHALL show all runners at once on a course strip that places each runner by distance covered, marks the top 10 and any found runner individually, and marks the span the camera view shows | FR | spec §10, V-2, A-05 | G-04 |
| FR-26 | WHEN the host searches a name during CHARACTER_REVEAL, READY or RACING, THE SYSTEM SHALL match it by A-66; WHEN exactly one runner matches, THE SYSTEM SHALL pin it on the course strip and, in RACING, cut the camera to it for 3 s (in CHARACTER_REVEAL or READY, scroll to and highlight its reveal card for 3 s); WHEN several match, THE SYSTEM SHALL list up to 10 of them to choose from; WHEN none matches, THE SYSTEM SHALL say the name was not found | FR | V-2, A-32, A-66, MV-20 | G-04 |
| FR-27 | WHILE RACING, THE SYSTEM SHALL keep the camera on the leading runner by default, and WHEN a 3 s cut (FR-26) ends or the host selects Follow leader, THE SYSTEM SHALL return the camera to the leader | FR | spec §4C, V-2, A-67 | G-04 |
| FR-28 | THE SYSTEM SHALL provide a fullscreen toggle, a mute toggle and an interface language toggle on every screen | FR | spec §5, §9, V-6 | G-01, G-08 |
| FR-29 | WHERE sound is on, THE SYSTEM SHALL play the start countdown, race start, running, crowd, finish and fanfare cues at the matching events | FR | spec §9 | G-04 |
| FR-30 | THE SYSTEM SHALL load roles from the registry file and sprites through the asset manifest by role id, so that adding a role needs no engine code change | FR | spec §2, §14 | G-06 |
| FR-31 | IF a role has no valid sprite set in the asset manifest (FR-49), THE SYSTEM SHALL use the generic placeholder sprite set, tinted with the role's faction color, for all four animations, so FR-22 and FR-50 play its idle, run, victory and defeat as for any role | FR | A-03, V-4 | G-06 |
| FR-32 | THE SYSTEM SHALL load role art only through the asset manifest, and SHALL load no image path given anywhere else (registry or role file) | FR | spec §2, A-03 | G-06 |
| FR-33 | WHERE a debug seed is supplied, THE SYSTEM SHALL use it for the deal and the first race, and the app SHALL derive each Race again seed from the previous race seed by the fixed rule of A-69 and pass it to the engine, so the whole session reproduces; the engine SHALL draw no seed of its own | FR | spec §8, MV-11, A-69 | G-02 |
| FR-34 | WHERE pace-to-clock is on, THE SYSTEM SHALL scale every runner's base speed by the same factor so the expected first finish lands at 85% of the race clock | FR | A-04 (confirmed, Q-02 closed) | G-04 |
| FR-35 | THE SYSTEM SHALL show a role name of up to 32 code points, in either language, in full, wrapping to at most two lines and never truncated, on the reveal screen (FR-12), the celebration screen (FR-22), and any other place where a requirement puts a role name | FR | spec §14, A-53, V-6 | G-07 |
| FR-36 | IF the asset manifest maps no portrait for a role (Virgo's card image not yet supplied), THE SYSTEM SHALL show a placeholder portrait filled with the role's faction color and labelled with its role name and faction name | FR | A-03, V-10 | G-07 |
| FR-37 | WHILE any dealt role uses a placeholder runner or portrait, THE SYSTEM SHALL show a "placeholder art" badge on the reveal screen | FR | A-03, R-03 | G-06 |
| FR-38 | THE SYSTEM SHALL credit the role set on the setup screen, in the active language, as "Ma Sói: The Grand Grimoire", an original unofficial roster inspired by Ultimate Deluxe, and SHALL NOT describe any role as official or as part of the Ultimate Deluxe edition in either language | FR | C-03, A-02, V-6 | - (constraint C-03, NG-04) |
| FR-39 | WHILE START_COUNTDOWN or RACING, THE SYSTEM SHALL offer a Stop race control, and WHEN the host selects it, THE SYSTEM SHALL ask for confirmation (A-60) while the start countdown and race keep running unchanged | FR | V-1, A-60, A-71 | G-05 |
| FR-40 | WHEN the host confirms Stop race and no winner is recorded, THE SYSTEM SHALL end the race with no winner and no rankings, return to SETUP with the previous clock and names prefilled, and show that the last race was stopped with no winner | FR | V-1, BR-08 | G-05 |
| FR-41 | IF a winner is recorded before the host confirms Stop race, THE SYSTEM SHALL discard the stop request and continue to WINNER_CELEBRATION | FR | V-1, FR-20, BR-08 | G-02 |
| FR-42 | WHEN the page is loaded, reloaded or reopened, THE SYSTEM SHALL start in SETUP with an empty name list and the default clock, holding nothing from an earlier session | FR | A-11, MV-10 | G-05 |
| FR-43 | WHEN the app loads, THE SYSTEM SHALL validate the role registry by FR-09, and IF it fails, THE SYSTEM SHALL show that the game cannot start, list the faulty entries for the maintainer and keep Deal the roles disabled | FR | MV-02 | G-06 |
| FR-44 | IF the role registry file cannot be fetched, is not valid JSON or has no `roles` list, THE SYSTEM SHALL show that role data is unavailable and keep Deal the roles disabled | FR | MV-03 | G-06 |
| FR-45 | WHEN the host switches the interface language, THE SYSTEM SHALL show every interface string and every role name in the chosen language within 200 ms, without changing the game state, the names entered or the race in progress | FR | V-6, A-61 | G-08 |
| FR-46 | THE SYSTEM SHALL take every interface string from one string table holding a Vietnamese and an English text per key, SHALL mark the page language and every role name with its language, and the build SHALL fail when a key lacks either text | FR | V-6, A-61, design review M3 | G-08 |
| FR-47 | THE SYSTEM SHALL show a participant name of up to 40 code points in full on at most two lines on reveal cards, camera captions and the celebration screen; in single-line lists (leaderboard, final rankings) it SHALL first shrink the name down to the NFR-10 floor and only then wrap it to a second line, never shortening it, and SHALL show the full name in the find result | FR | FR-06, design review H5, E-10 | G-04, G-07 |
| FR-48 | WHILE CHARACTER_REVEAL or READY, THE SYSTEM SHALL group participants by the four factions with a count per faction, sort them by name within each group, offer the find field of FR-26, and state the number of roles dealt twice only when a reshuffle happened | FR | spec §4B, design review H4, E-09, Story 1.1 | G-01, G-07 |
| FR-49 | THE SYSTEM SHALL accept a role's sprite set from the asset manifest only if its idle, run, victory and defeat animations are in 128x128 px art cells with the feet on the baseline at y = 120 and a bottom-centre anchor, and each of the four animations has exactly 8 frames; IF a set breaks this, THE SYSTEM SHALL treat the role as having no sprite set (FR-31) and log the role id | FR | V-3, V-4, V-5, A-63, design review E-03; 8 frames for every animation, Virgo 2026-12-08 | G-06 |
| FR-50 | THE SYSTEM SHALL play each role's idle animation while runners wait at the start during START_COUNTDOWN, its run animation while RACING, and WHEN the winner is declared, the victory animation for the winner and the defeat animation for every other character in the camera view | FR | V-5, A-64 | G-04 |

Business rules:

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| BR-01 | A role decides appearance only; it never changes speed, movement or winning chance | BR | spec §8, §14 | G-03 |
| BR-02 | A race that is not stopped by the host has exactly one winner; a stopped race has none | BR | spec §3, §8, V-1 | G-02 |
| BR-03 | The earliest finish crossing wins; ties inside a step break on interpolated crossing time, then a seeded draw (→ D20-1) | BR | spec §8, A-13 | G-02 |
| BR-04 | If the race clock expires with no crossing at or before T, one runner is picked uniformly from all runners (→ D20-1) | BR | spec §3, §8 | G-02 |
| BR-05 | Duplicate roles are allowed only after a reshuffle; within one deck each role appears once | BR | spec §3 | G-03 |
| BR-06 | Participant names and lane index never feed any random draw | BR | spec §8 | G-03 |
| BR-07 | A host command is accepted only in the states the command table in D19 lists; in any other state it is ignored and changes nothing | BR | MV-09, Brief FAQ Q-03 | G-02, G-05 |
| BR-08 | Stop race never changes the seed, the deal, any runner's movement or the winner rule; it can only end a race before a winner is recorded, and then no winner is recorded or shown. The next race starts from SETUP with a new deal and a new seed | BR | V-1, constraint "fairness" in CLAUDE.md | G-02, G-03 |

Non-functional requirements:

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| NFR-01 | With 200 runners on the reference desktop (A-10), median frame rate ≥ 55 fps and 1% low ≥ 45 fps over a 60 s race | NFR | need spec §4C, §10; target A-22 | G-04 |
| NFR-02 | With 200 runners on the reference phone (A-18), median frame rate ≥ 30 fps | NFR | need spec §10; device A-18; target A-23 | G-04 |
| NFR-03 | Race clock expiry is decided at simulation time T exactly (T = clock seconds × 60 steps after race time 0); the clock display is within 100 ms of wall clock on every rendered frame; with frame gaps up to 500 ms, the winner is announced on the first frame at or after the deciding step; after a hidden tab, the winner is decided in simulation time against T (A-34) | NFR | need spec §10; MV-12, Brief A-44, A-24 | G-02 |
| NFR-04 | Exactly one winner in 100% of 10,000 seeded simulated races that are not stopped, spread over 1-200 runners and clock 22-900 s | NFR | rule spec §8, §11; sample A-27; V-8 | G-02 |
| NFR-05 | Over 100,000 simulated 8-runner races, win counts per lane and per role pass a chi-square uniformity test at p > 0.01 | NFR | rule spec §8, §11; thresholds A-27 | G-03 |
| NFR-06 | Over 100,000 shuffles each of an 8-role deck and of the 195-role registry deck, position counts pass a chi-square uniformity test at p > 0.01 | NFR | rule spec §3, §11; thresholds A-27 | G-03 |
| NFR-07 | From pasted list to race running takes ≤ 4 host actions and the screens add ≤ 10 s of waiting (reveal plus start countdown) | NFR | need spec §13; targets A-21 | G-01 |
| NFR-08 | Race again reaches READY in ≤ 1 s, and JS heap after 20 consecutive Race again cycles is within 10% of heap after the first | NFR | need spec §7, §13; targets A-25 | G-05 |
| NFR-09 | UI text contrast ≥ 4.5:1 (WCAG 2.2 AA); race clock digits ≥ 48 px tall at 1920x1080 | NFR | need spec §5; targets A-28 | G-04 |
| NFR-10 | Participant names in camera captions, the top-10 leaderboard and the course-strip pin are ≥ 12 px tall at 1920x1080 | NFR | need spec §4C; V-2, A-29 | G-04 |
| NFR-11 | First load to an interactive setup screen ≤ 5 s on a 50 Mbps connection, with an initial download ≤ 15 MB that excludes character art (character art loads behind Setup, NFR-17) | NFR | A-17, A-26, A-68 | G-01 |
| NFR-12 | Runs in the latest 2 stable versions of Chrome, Edge, Firefox and Safari | NFR | A-33 | G-04 |
| NFR-13 | WHERE pace-to-clock is on, the first finish lands between 60% and 100% of the race clock in ≥ 90% of 10,000 seeded races | NFR | A-04 (confirmed), A-30 | G-04 |
| NFR-14 | In both languages, 0 interface strings are clipped, overflow their box or are cut with an ellipsis, checked on every screen state at 1280x720 and 1920x1080, with V060 (31 code points) as the role name and a 40-code-point participant name in the samples | NFR | V-6, A-61, design review E-10, M11 | G-08 |
| NFR-15 | In the camera view each character's 128 px art cell (not the figure inside it) is drawn between 0.6x and 1.0x, i.e. 77 to 128 px tall on a 1280x720 stage, scaled with the stage (115 to 192 px at 1920x1080); the leader's cell is drawn at 1.0x | NFR | V-2, A-65, design review E-03 | G-04 |
| NFR-16 | A confirmed Stop race reaches SETUP in ≤ 1 s with 100% of names and the clock kept, and JS heap after 20 consecutive stop cycles is within 10% of heap after the first | NFR | V-1, A-25 | G-05 |
| NFR-17 | With art for all 195 roles in the manifest, the character art of a 200-runner deal is ready within 10 s of Deal the roles on a 50 Mbps connection when the app has been open on Setup for at least 30 s | NFR | A-68, design review E-08 | G-01, G-04 |

Constraints C-01 to C-06 are in D1.

**Build questions** (what a builder would otherwise guess), answered from sources or assumed: timer expiry and crossing in the same step (D20-1 rule 3); double Start the race (FR-14); commands in the wrong state (BR-07, D19 command table); stopping a race and a stop that races a finish (FR-39 to FR-41, BR-08); reload (FR-42); hidden tab (NFR-03, A-16, A-34: catch-up runs to T before any timeout pick); blank and duplicate lines (FR-04, FR-05); registry errors at load and at deal (FR-09, FR-43, FR-44); missing sprites and portraits (FR-31, FR-36, FR-49); long role and participant names (FR-35, FR-47); language switch mid-race (FR-45); deck size with 195 roles and 200 runners (Story 1.1: one reshuffle at most, exactly 5 roles repeat at 200); search with several or no matches (FR-26, A-66). No delete or role-boundary operations exist: there is one actor at runtime and nothing is persisted. No question is open.

**Hotspots**

- H-01: registry authority. Version 1: the fragment's roles could not be found in the Ultimate Deluxe edition while spec §14 allowed only that edition. Resolved 2026-12-04: the registry is Virgo's own 195-role roster, an original unofficial expansion (C-03, A-02, Q-01 closed).
- H-02: the fragment's `image` fields point at `cards/N1xx_*.png`. Resolved 2026-12-04: they are Virgo's own art (Q-03 closed). On 2026-12-07 Virgo said his card art covers all 195 roles; the files have not been supplied (A-03).
- H-03: with unpaced random speeds the race ends far before a long clock, or times out with a random pick that spectators may not understand. Resolved 2026-12-04: pace-to-clock on by default (A-04, Q-02 closed); the minimum clock is 22 s (V-8).
- H-04: 200 runners do not fit one screen with a readable name and a legible character each. Direction decided 2026-12-07: Tốp đầu, characters in the camera view only, every runner on the course strip (V-2, A-05). Frame rate with 195 distinct characters is measured in Task 3.a.
- H-05: "countdown" names both the race clock and a pre-race state (A-06).

### D7 Subdomain Sketch

| Subdomain | Class | Rationale |
|---|---|---|
| Race simulation and winner determination | core | fairness and the one-winner rule are what the host trusts; spec §8 |
| Race spectacle (arena camera, reveal, celebration) | core | "more attraction" than the duck race is the reason to build it |
| Role catalog and deal | supporting | needed, simple rules, content supplied by Virgo |
| Participant setup and validation | supporting | needed, undifferentiated |
| Sprite asset pipeline | supporting | agent-sprite-forge does the generation; we own the manifest and the art-cell rule (FR-49) |
| Interface strings in two languages | supporting | one string table, Vietnamese and English (FR-46) |
| Audio, fullscreen | generic | browser APIs and Phaser built-ins |

## 3. Impact map (D8) · Event timeline (D9) · 5-Whys chains (D9b) · Options + SWOT (D10)

### D8 Impact Map

```mermaid
---
config:
  layout: dagre
  theme: default
  look: classic
---
mindmap
  root((One fair winner, fun to watch))
    Host
      Starts a race in under a minute
        Paste-and-go setup
        Reveal then one-click start
      Trusts the result
        Seeded fair simulation
        Shown reason for the winner
      Runs several rounds in a row
        Race again and new race without reload
        Stops a wrong race with no winner
      Runs the game in Vietnamese or English
        Language toggle on every screen
    Spectators
      Stay watching to the end
        Paced finish near the clock
        Lead-pack camera, course strip and find-a-name
        Celebration effects and audio
      Recognizes every character
        Full role names on reveal and celebration
        One distinct character per role, or a labelled placeholder
    Content maintainer
      Adds roles without code
        Data-driven registry
        Asset manifest with placeholders
```

### D9 Event Timeline (lite)

1. [Race configured] - actor: Host
2. [Setup validated] - system
3. [Roles dealt] - system ← PIVOTAL (participant gets an appearance)
4. [Characters revealed] - actor: Host
5. [Start countdown finished] - system
6. [Race started] - system ← PIVOTAL (randomness now decides who wins; the host can only stop the race with no winner, BR-08) - H-03 pacing
7. [Runner crossed finish line] or [Race clock expired] - system; or [Race stopped by host] - actor: Host, no winner, back to 1
8. [Winner declared] - system ← PIVOTAL (exactly one, never revised)
9. [Winner celebrated] - actor: Host, spectators
10. [Race run again] or [New race set up] - actor: Host

Hotspots H-01 and H-02 sit before event 3 (what roles and art exist), H-04 at events 6 to 7 (watching), H-05 at event 5.

### D9b 5-Whys Chains

**H-01 registry authority**
Why 1: the fragment holds roles not known from the edition → Why 2: only the tail (N183 to N195) arrived, so the list cannot be checked against the edition → Why 3: there is no authoritative Ultimate Deluxe role list in the inputs → Root cause: the official role list is content only Virgo can supply. (stop: leaves the team's control) → engine must not depend on it (A-02). Outcome 2026-12-04: Virgo supplied his own 195-role roster, which replaces the official-edition requirement (C-03).

**H-03 pacing vs clock**
Why 1: the race can end long before a 900 s clock (illustration: a base speed that crosses the track in 20 s), or time out → Why 2: speed is not tied to the clock → Why 3: the spec fixes the rules (first over the line, timeout pick) but not the base speed → Root cause: base speed is an unstated parameter. Scaling it uniformly to the clock keeps every rule and fairness intact (FR-34); Virgo chose it on by default (Q-02) and a 22 s minimum clock (V-8).

**H-04 200 runners** decided by Virgo on 2026-12-07 (Tốp đầu, V-2); the measurement in Task 3.a, not a why-chain, settles the frame rate.

### D10 Option Set

The game format is fixed by the spec. The options are delivery strategies. They were scored on 2026-12-03 and re-checked on 2026-12-04 after the roster arrived (A-02) and on 2026-12-07 after Virgo's ten decisions: Option B's placeholders now cover art only, Options A and C are no longer blocked on the registry, and the art job is 195 full characters (R-02). The ranking holds (D17).

#### Option A - Spec-complete single release
**Scope**: everything in spec §1-14, including the full role registry and one distinct character per role with four animations, before anything is playable.
**Traces to impacts**: all.
**Assumptions touched**: A-02, A-03. **Risks**: R-02 art for 195 distinct characters (780 animations, 6,240 frames) delays the first playable race by weeks; R-06 draft abilities may force art rework.

| Strengths | Weaknesses |
|---|---|
| one release, no placeholder content | nothing playable until content exists; H-04 found late |
| **Opportunities** | **Threats** |
| polished first impression | Virgo changes draft abilities and the matching art is redrawn before anything ships (R-06) |

#### Option B - MVP first on a registry-agnostic engine (spec's own order)
**Scope**: Epics 1 to 3 with the 195-role registry and tinted placeholder runners; then roster roles and original sprites (Epic-4); then polish (Epic-5).
**Traces to impacts**: "starts a race in under a minute", "trusts the result", "runs several rounds in a row", "stay watching to the end", "adds roles without code".
**Assumptions touched**: A-02, A-03, A-05. **Risks**: R-03 placeholder look disappoints at a first demo.

| Strengths | Weaknesses |
|---|---|
| playable race early; H-04 measured first | placeholder art until Epic-4 |
| **Opportunities** | **Threats** |
| art batches and Virgo's card files can arrive while engine work runs | placeholders shown at a real event by mistake (mitigated: placeholder flag shown on reveal screen) |

#### Option C - Content first
**Scope**: verify the registry and produce sprite sets first, then build the engine.
**Traces to impacts**: "adds roles without code" only, until the engine exists.
**Assumptions touched**: A-02, A-03. **Risks**: R-02 6,240 frames before any playable game; R-04 sprites made before Task 3.a measures the camera scale and memory may need rework (H-04).


| Strengths | Weaknesses |
|---|---|
| art direction settled early | no playable game until the art and then the engine are built |
| **Opportunities** | **Threats** |
| art can be shown to Virgo early | the camera scale and memory budget from Task 3.a force sprite rework |

## 4. Use cases (D11, D12) · Context map (D13) · Canvases (D14) · DBML (D15) · Processes (D19) · Decisions (D20)

### D11 Use Case Diagram

```mermaid
---
config:
  layout: dagre
  theme: default
  look: classic
---
usecase-beta
direction LR
actor Host("Host")
actor Maintainer("Content maintainer")
actor Forge("agent-sprite-forge")@{ icon: "fa:gears" }
systemBoundary Game["MA SÓI RACE"]
  UC01("Configure race")
  UC02("Reveal characters")
  UC10("Deal roles")
  UC03("Run race")
  UC04("Celebrate winner")
  UC05("Race again or new race")
  UC06("Find a runner")
  UC07("Control sound, fullscreen and language")
  UC11("Stop race")
end
systemBoundary Content["Role content"]
  UC08("Add or replace a role")
  UC09("Produce sprite set")
end
Host --> UC01
Host --> UC02
Host --> UC03
Host --> UC04
Host --> UC05
Host --> UC06
Host --> UC07
Host --> UC11
UC02 ..> : include UC10
UC06 ..> : extend UC03
UC11 ..> : extend UC03
Maintainer --> UC08
Maintainer --> UC09
UC09 -- "generates with" --> Forge
```

UC10 "Deal roles" has no actor of its own; it is the mandatory sub-flow of UC02. UC06 inserts into UC03 only when a spectator asks; UC11 inserts into UC03 only when the host stops the race.

### D12 Use Case Specs

#### UC-03 Run race (Full)
**Primary actor**: Host · **Trigger**: Start the race in READY (AG-03)
**Preconditions**: roles dealt; state READY; seed set.
**Main success scenario**
1. Host selects Start the race (FR-13).
2. System runs the 3 s start countdown with runners idle at the start (FR-50), then enters RACING and starts the race clock.
3. System advances all runners each step with seeded variation, independent of role, name and lane (FR-15, BR-01, BR-06).
4. System shows race clock remaining, status, top-10 leaderboard, the course strip with every runner, and the camera view of the lead pack with a caption per character; the camera follows the leader (FR-16, FR-17, FR-25, FR-27).
5. A runner crosses the finish line; system decides the winner by D20-1 (FR-18).
6. System stops all runners (victory for the winner, defeat for the others in view, FR-50) and, when they have stopped, enters WINNER_CELEBRATION (FR-21).
**Extensions**
- 1a. Start the race selected twice or outside READY → ignored (FR-14, BR-07).
- 2a, 4a. Host selects Stop race and confirms → UC-11.
- 5a. Race clock reaches T with no crossing at or before T → timeout pick, uniform over all runners (FR-19, D20-1 rule 4).
- 5b. Crossing and expiry in the same step → D20-1 rule 2 when the crossing is at or before T. A crossing after T in the expiry step (rule 3) cannot occur because T is on a step boundary; rule 3 is a guard, tested only with synthetic input (Story 1.3).
- 5c. Frames delayed or tab hidden → simulation catches up on wall-clock time and runs through to T before any timeout pick, so a runner who would have crossed first still wins (NFR-03, A-16, A-34).
**Postconditions**: exactly one winner recorded (BR-02, FR-20), unless the race was stopped (UC-11), in which case none.
**Linked**: G-02, G-03, G-04, NFR-01, NFR-03, NFR-04, NFR-05, NFR-15 · **Pacing**: on by default (A-04, Q-02 closed).

#### UC-01 Configure race (Normal)
**Primary actor**: Host · **Trigger**: event starts (AG-01)
1. Host sets the race clock (FR-01). 2. Host pastes names (FR-03). 3. System validates live (FR-02, FR-04 to FR-07) and shows count and preview. 4. Host selects Deal the roles; system validates the registry, takes the seed and enters ROLE_SHUFFLING (FR-08).
**Extensions**: 0a. registry file missing, unreadable or invalid at app load → game cannot start, faulty entries listed, Deal the roles disabled (FR-43, FR-44); 3a. blank lines skipped; 3b. duplicates, too-long names, 0 or >200 names, bad clock → Deal the roles disabled with the reason; 4a. registry invalid → stays in SETUP with one error per broken rule (FR-08, FR-09).

#### UC-02 Reveal characters (Normal)
**Primary actor**: Host · **Trigger**: Deal the roles accepted (AG-02)
1. System shuffles and deals at random from the 195-role registry (UC10: FR-10, FR-11, A-52). 2. System shows name, role name and portrait for every participant, grouped by faction with counts and sorted by name, with a find field (FR-12, FR-35, FR-47, FR-48). 3. When every participant has been shown, system enters READY (FR-12).
**Extensions**: 2a. any dealt role without art → placeholder portrait in faction color with the role name and faction (FR-36), and the reveal screen shows a "placeholder art" badge (FR-37). Role names are real and carry no badge. 2b. host searches a name → card scrolled to and highlighted for 3 s, or several-matches list, or not found (FR-26).

#### UC-04 Celebrate winner (Normal)
**Primary actor**: Host · **Trigger**: WINNER_CELEBRATION (AG-04)
1. System shows winner name, role name, large sprite, victory animation, confetti, how decided, final rankings (FR-22). 2. Host picks Race again or New race (UC-05).

#### UC-05 Race again or new race (Basic)
From the celebration the host picks Race again (same participants and roles, new seed, READY; FR-23) or New race (SETUP prefilled; FR-24); New race is also offered in READY. No reload; NFR-08.

#### UC-06 Find a runner (Basic)
During CHARACTER_REVEAL, READY or RACING the host types a name; on the reveal one match is scrolled to and highlighted for 3 s; in RACING one match is pinned on the course strip and the camera cuts to it for 3 s; several matches are listed, no match says not found (FR-26, A-66). After the cut, or on Follow leader, the camera returns to the leader (FR-27).

#### UC-07 Control sound, fullscreen and language (Basic)
Toggles on every screen (FR-28, FR-29). Switching the language changes every string and role name at once and keeps the state (FR-45, FR-46).

#### UC-08 Add or replace a role (Basic)
Maintainer edits the registry file and asset manifest; no engine change (FR-30); the registry is checked at app load (FR-43); a missing or malformed sprite set falls back to the placeholder (FR-31, FR-49).

#### UC-09 Produce sprite set (Basic)
Maintainer has the active Claude session code-draw the role's own character from its visual concept with agent-sprite-forge's codeart2d workflow, no image model (C-02): idle, run, victory and defeat, 8 frames each, in 128x128 px art cells (FR-49, A-63); registers it in the asset manifest (C-02, spec §14). The role's portrait is Virgo's card image once supplied (A-03); his card art is never an input to drawing the sprite (A-03). Roles arrive in batches (A-72).

#### UC-11 Stop race (Basic)
**Primary actor**: Host · **Trigger**: a wrong list or clock noticed after Start the race (AG-10)
During START_COUNTDOWN or RACING the host selects Stop race; system asks for confirmation while the race keeps running (FR-39, A-60). On confirm, with no winner recorded, the race ends with no winner and no rankings, and SETUP shows the previous names and clock with a "stopped, no winner" notice (FR-40). If a winner is recorded before the confirmation, the stop is discarded and the celebration follows (FR-41). The next race needs a new deal and seed (BR-08). NFR-16.

### D13 Context Map

```mermaid
---
config:
  layout: dagre
  theme: default
  look: classic
---
flowchart LR
    subgraph RoleCatalog["Role Catalog (supporting)"]
        RC[registry + deck + deal]
    end
    subgraph Setup["Race Setup (supporting)"]
        PS[participants + clock]
    end
    subgraph Race["Race (core)"]
        RE[state machine, simulation, race clock, winner]
    end
    subgraph Show["Race Spectacle (core)"]
        SP[reveal, arena, celebration, audio]
    end
    Forge["agent-sprite-forge (external tool)"]
    RoleCatalog -- "U: OHS, PL registry schema / D: CF" --> Setup
    Setup -- "U: PL race config / D: CF" --> Race
    Race -- "U: PL race events / D: CF" --> Show
    RoleCatalog -- "U: PL role ids / D: CF" --> Show
    Forge -- "U / D: ACL asset manifest" --> Show
```

| Edge | Relationship | Pattern pair |
|---|---|---|
| Role Catalog → Setup | upstream/downstream | OHS + PL (registry schema) / Conformist |
| Setup → Race | upstream/downstream | PL (race configuration) / Conformist |
| Race → Spectacle | upstream/downstream | PL (race events: started, step snapshot, winner declared) / Conformist |
| Role Catalog → Spectacle | upstream/downstream | PL (role id, names, color) / Conformist |
| agent-sprite-forge → Spectacle | upstream/downstream | none / ACL (asset manifest isolates tool output) |

Race never reads Role Catalog: that keeps BR-01 structural, not a promise. Spec §6 modules map as: Role Catalog = RoleDeckManager, RoleAssignmentService; Setup = ParticipantManager; Race = RaceEngine, RaceSimulation, CountdownManager, WinnerSelectionService, LeaderboardManager, GameStateManager; Spectacle = SpriteManager, AudioManager.

### D14 Bounded Context Canvases (core only)

#### Canvas - Race
**Purpose**: turn a race configuration into exactly one fair winner, on time, or into no winner when the host stops the race.
**Strategic classification**: core × engagement × custom.
**Inbound**: race configuration (runner ids in lane order, clock seconds 22-900, seed, pacing flag) from Setup; Deal the roles, revealDone, Start the race, Stop race (confirmed), celebrationStarted, Race again (with seed), New race commands from the host and screens.
**Outbound**: RaceStarted, StepSnapshot (positions, ranks, clock), WinnerDeclared (runner id, method finish or timeout), RunnersStopped, RaceStoppedByHost (no winner).
**Ubiquitous language**: race clock, start countdown, runner, lane, finish crossing, winner, timeout pick, seed, stop race.
**Business decisions**: BR-02, BR-03, BR-04, BR-06, BR-07, BR-08; D20-1. The engine draws no randomness or time of its own: seed and clock come from the caller.

#### Canvas - Race Spectacle
**Purpose**: make the race exciting and readable for a room of spectators.
**Strategic classification**: core × engagement × custom.
**Inbound**: Race events; role display data in the active language; asset manifest; string table.
**Outbound**: none (pure presentation); host UI commands pass through to Race.
**Ubiquitous language**: depth slot, camera view, lead pack, course strip, caption, sprite set, art cell, leaderboard, follow leader, celebration, final rankings.
**Business decisions**: camera rule and display scale (A-05, A-65, A-67, NFR-15); placeholder fallback (FR-31, FR-36, FR-49); animation use (FR-50); name fit (FR-35, FR-47, NFR-14).

### D15 DBML Data Sketch

There is no server database (NG-03); nothing is persisted across sessions (A-11, FR-42). These are structure sketches for the data files (role registry, asset manifest, string table) and the in-memory race configuration and result. Registry fields are those of `role-roster-195.json`, plus the visual concept that spec §14 requires, which the roster lacks and Epic-4 adds (Story 4.2).

```dbml
Project masoi_race {
  Note: 'Conceptual sketch. Files and in-memory structures, not a database.'
}

TableGroup role_catalog {
  role
  sprite_set
}

TableGroup race {
  race_config
  participant
  race_result
}

Table role {
  id varchar [pk, note: 'V001-V075, W076-W130, I131-I170, N171-N195; non-blank']
  name_vi varchar [not null, note: 'Vietnamese name, max 32 code points after NFC, unique after case folding (FR-09)']
  name_en varchar [not null, note: 'English name, shown in English mode, max 32 code points, unique (FR-09, A-70)']
  faction faction [not null]
  color varchar [not null, note: '# plus 6 hex digits, the faction palette color; tints placeholder runners and portraits']
  ability_en text [note: 'draft catalogue text, never read by the race (BR-01)']
  visual_concept text [note: 'brief for agent-sprite-forge, spec §14; added in Epic-4']
  Note: 'Role registry file role-roster-195.json (glossary: Role registry)'
}

Enum faction {
  VILLAGE [note: '75 roles, #D4AC67']
  WEREWOLF [note: '55 roles, #A94A48']
  INDEPENDENT [note: '40 roles, #8062A8']
  SPECIAL [note: '25 roles, display name Đặc Biệt (vi) / Special (en), #57969B']
}

Table sprite_set {
  role_id varchar [pk, ref: - role.id]
  idle varchar [note: 'strip of 128x128 art cells, exactly 8 frames (FR-49, A-63)']
  run varchar [note: 'strip of 128x128 art cells, exactly 8 frames (FR-49, Virgo 2026-12-07)']
  victory varchar [note: 'exactly 8 frames (FR-49, A-63)']
  defeat varchar [note: 'exactly 8 frames (FR-49, A-63)']
  portrait varchar [note: 'Virgo own card image for this role once supplied (A-03); null means placeholder portrait (FR-36)']
  Note: 'Asset manifest entry. Cells 128x128 px, feet on baseline y = 120, bottom-centre anchor, facing right. No row or a malformed row means placeholder runner (FR-31, FR-49)'
}

Table race_config {
  seed bigint [pk, note: 'passed in by the caller; the engine draws none']
  clock_seconds int [note: '22-900, default 60']
  pace_to_clock boolean [note: 'default on (A-04, confirmed)']
  Note: 'In memory; one per race run'
}

Table participant {
  lane int [pk, note: 'participant order, 0-199; fixes the depth slot, never feeds a draw']
  name varchar [note: 'max 40 code points, unique after NFC + case fold']
  role_id varchar [ref: > role.id]
  Note: 'In memory; kept across Race again'
}

Table race_result {
  seed bigint [pk, ref: - race_config.seed]
  winner_lane int [ref: > participant.lane]
  method win_method
  decided_at_ms int
  Note: 'In memory; exactly one per race that is not stopped (BR-02); a stopped race has no row (BR-08)'
}

Enum win_method {
  finish_crossing
  timeout_pick
}
```

### D19 Process Models

D19: not applicable as a BPMN process in this package. The flow is one actor in one session with no waiting across actors or systems; the use case specs cover it, and `models/race-flow.bpmn` (analysis only) models version 2. The game lifecycle, which the spec asks to be explicit (spec §7), is shown as a state model with the spec's COUNTDOWN renamed START_COUNTDOWN (A-06):

```mermaid
---
config:
  layout: dagre
  theme: default
  look: classic
---
stateDiagram-v2
    [*] --> SETUP: page loaded (FR-42)
    SETUP --> SETUP: Deal the roles, registry invalid (FR-08)
    SETUP --> ROLE_SHUFFLING: Deal the roles, registry valid
    ROLE_SHUFFLING --> CHARACTER_REVEAL: roles dealt
    CHARACTER_REVEAL --> READY: every participant shown (revealDone)
    READY --> START_COUNTDOWN: Start the race
    START_COUNTDOWN --> RACING: 3 s elapsed
    START_COUNTDOWN --> SETUP: Stop race confirmed
    RACING --> SETUP: Stop race confirmed, no winner recorded
    RACING --> FINISHED: winner decided (D20-1)
    FINISHED --> WINNER_CELEBRATION: runners stopped (celebrationStarted)
    WINNER_CELEBRATION --> READY: Race again
    WINNER_CELEBRATION --> SETUP: New race
    READY --> SETUP: New race
```

**Command table (BR-07).** A command is accepted only in the states listed; in any other state it is ignored and changes nothing.

| Command | Accepted in | Effect |
|---|---|---|
| Edit clock and names | SETUP | live validation (FR-02 to FR-07) |
| Deal the roles | SETUP, with a valid setup and registry | FR-08 |
| revealDone (system) | CHARACTER_REVEAL | FR-12 |
| Start the race | READY | FR-13 |
| Stop race, then confirm | START_COUNTDOWN, RACING, while no winner is recorded | FR-39 to FR-41 |
| Find a name | CHARACTER_REVEAL, READY, RACING | FR-26, FR-48 |
| Follow leader | RACING | FR-27 |
| celebrationStarted (system) | FINISHED | FR-21 |
| Race again | WINNER_CELEBRATION | FR-23 |
| New race | READY, WINNER_CELEBRATION | FR-24 |
| Sound, fullscreen, language toggles | every state | FR-28, FR-45 |

A reload or close in any state discards the session and opens an empty SETUP (FR-42).

### D20 Decision Tables

#### D20-1: Decide race winner
**Hit policy**: U (Unique; no input matches two rules, MV-14) · **Inputs**: winner already recorded (bool); crossings this step (list of runner id and interpolated crossing time t); earliest crossing at or before T (bool, empty when no crossing); step end at or after T (bool), where T is the clock expiry in simulation time, equal to the race clock seconds after race time 0 (A-34) · **Output**: action (none, declare finisher, timeout pick)
**Sources**: BR-02, BR-03, BR-04, FR-18, FR-19, FR-20 · **Called by**: Race step (UC-03 step 5). Not called after a confirmed stop (BR-08).

| # | Winner recorded | Crossings this step | Earliest crossing ≤ T | Step end ≥ T | Action |
|---|---|---|---|---|---|
| 1 | yes | - | - | - | none (FR-20) |
| 2 | no | ≥ 1 | yes | - | declare runner with earliest t; exact tie on t → seeded draw among tied runners |
| 3 | no | ≥ 1 | no | - | timeout pick, uniform over all runners |
| 4 | no | 0 | - | yes | timeout pick, uniform over all runners |
| 5 | no | 0 | - | no | none |

Boundaries: a crossing exactly at T counts as a finish (rule 2, ≤). Steps are evaluated in simulation order during catch-up, so rule 4 never fires before the steps up to T are simulated (A-34). Rule 3 covers a runner crossing after expiry within the same step; with T on a step boundary it cannot occur, and it is kept as a guard (MV-13).

## 5. Options & scores (D16) · Recommendation (D17) · Roadmap + backlog (D18)

### D16 Options & Scores

| Option | Value (D8 impacts reached by first playable release, of 5) | Risk (from SWOT) | Cost class | Time-to-learn | Core-domain fit (D7) |
|---|---|---|---|---|---|
| A Spec-complete release | 0 until the single release, then 5 of 5 | 195 full characters (6,240 frames) before first play; H-04 found late | $$$ | weeks | builds core and supporting together |
| B MVP first, registry-agnostic | 5 of 5, placeholder art until Epic-4 | placeholder art early | $$ | after Epics 1 to 3 (not estimated); Task 3.a in 2 days | builds both core subdomains first ✓ |
| C Content first | 1 of 5 (adds roles without code) | no playable game for weeks; sprite rework after H-04 | $$ | weeks | supporting before core ✗ |

WSJF over the epics of Option B (relative Fibonacci; anchor Epic-5 = 1 where smallest):

| Item | UBV | TC | RR/OE | CoD | Size | WSJF |
|---|---|---|---|---|---|---|
| Epic-1 Race core engine | 13 | 8 | 13 | 34 | 5 | 6.8 |
| Epic-3 Arena at 200 runners | 8 | 5 | 13 | 26 | 5 | 5.2 |
| Epic-2 Screens and host flow | 13 | 8 | 3 | 24 | 5 | 4.8 |
| Epic-4 Roster roles and original sprites (195 roles) | 8 | 3 | 5 | 16 | 21 | 0.8 |
| Epic-5 Polish: audio, effects, pacing, mobile | 5 | 1 | 2 | 8 | 5 | 1.6 |

Abbreviations: WSJF weighted shortest job first = CoD / Size; UBV user-business value; TC time criticality; RR/OE risk reduction or opportunity enablement; CoD cost of delay. Context map (D13): OHS open host service, PL published language, CF conformist, ACL anticorruption layer, U/D upstream/downstream. RC reversal condition (D17).

Epic-4 was re-sized on 2026-12-04 from 13 to 21: art for 195 roles instead of 40+. On 2026-12-07 Virgo chose one distinct character per role (no shared body), so no batch is cheap; 21 is the top of the scale and understates it, which only lowers its WSJF further. Portraits come from Virgo's card files, not from generation. Epic-4 still ranks lowest; its data story (Story 4.1) is small and unblocked, so it is in Now, and the art stays in Next. Epic-1 and Epic-2 grow slightly with Stop race (Story 1.6, Story 2.4) and the language toggle (Story 2.5); their sizes and the order hold.


### D17 Recommendation

**Choose**: Option B, MVP first on a registry-agnostic engine.
**Because**: it is the spec's own order; it builds the two core subdomains first; it measures the riskiest assumption (H-04, 200 runners with legible lead-pack characters) in the first week; and it keeps moving while the art for 195 roles is produced.
**Cost**: Epics 1 to 3 ship with the real 195 role names and placeholder runners in faction colours; each role's own character arrives with Epic-4, in batches; portraits arrive with Virgo's card files.
**Re-checked 2026-12-04 and 2026-12-07**: with the registry blocker gone, A and C are no longer blocked, but both put 195 full characters ahead of the first playable race and find H-04 late; Virgo's choice of one distinct character per role makes that wait longer. B plays as soon as Epics 1 to 3 land, with the real role names, and measures H-04 first, so B still wins.
**Reversal conditions**:
- RC-1: if approved art (Virgo's card files or a first Epic-4 batch) is ready before Epic-2 starts, pull those Epic-4 stories forward (moves toward Option A's look without its delay).
- RC-2: if Task 3.a misses NFR-01 by more than 20% with 200 runners, stop and reshape the arena before Epic-2 UI work: fewer characters in the camera view, a smaller art tier, or fewer animated frames off camera; the Tốp đầu direction itself stays unless Virgo reopens it.
- RC-3: if Virgo later reverses his yes to pace-to-clock (Q-02, closed on 2026-12-04), drop FR-34 and NFR-13 and set a fixed base speed; nothing else changes.
**Killer assumptions → cheapest validation**:
- A-05 and A-65 (camera on the lead pack at 0.6x to 1.0x of the art cell, course strip for all 200, frame rate holds with 195 distinct characters loaded) → Task 3.a spike: Phaser 4.2.1 scene with 200 runners, 195 distinct placeholder atlases at the 128 px cell, camera and strip, on the reference desktop and phone, 2 days, pass = NFR-01, NFR-02, NFR-10, NFR-15.
- A-02 (engine works on any registry, including the shipped 195-role one) → Story 1.2 tests with 3-role, 195-role and 200-role registries.

### D18 Roadmap + Backlog Seed

| Now (MVP: validate A-05, A-02) | Next | Later |
|---|---|---|
| Epic-1 Race core engine | Epic-4 art: Task 4.a (done 2026-12-08), then Stories 4.2, 4.3 in batches (A-72) | remaining art batches; further roles added through the registry |
| Epic-3 Arena at 200 runners (Task 3.a first) | Epic-5 Polish | - |
| Epic-2 Screens and host flow | - | - |
| Story 4.1 Load the 195-role roster (unblocked) | - | - |

Work item split: Story 4.1 (load the 195-role registry file, FR-43, FR-44) is carried by WI-20261204-03, Screens and host flow, which builds the app shell that loads data. The registry validation rules of FR-09 belong to the engine and are carried by WI-20261204-01 (Story 1.2). Story 1.6 (stop in the engine) is WI-20261204-01; Stories 2.4 (Stop race control) and 2.5 (language toggle) are WI-20261204-03. The rest of Epic-4 (Task 4.a, Stories 4.2, 4.3) stays in WI-20261204-04.

**MoSCoW inside Option B**: Must: Epics 1 to 3, Story 4.1. Should: Epic-4 art. Could: Epic-5 pacing, audio, confetti beyond a basic burst. Won't (this initiative): NG-01 to NG-07.

#### Epic-1: Race core engine
**Benefit hypothesis**: if the race logic is a pure, seeded module, then 10,000 simulated races show exactly one winner and pass the fairness tests before any UI exists (NFR-04, NFR-05, NFR-06).
**Scope**: GameStateManager, RoleDeckManager, RoleAssignmentService, RaceSimulation, CountdownManager, WinnerSelectionService, LeaderboardManager as framework-free TypeScript; tested against small fixture registries and the 195-role roster. Includes the stop command (Story 1.6). NOT rendering.
**Invariants**:
1. INV-1: exactly one winner per race that is not stopped; none for a stopped race (BR-02, BR-08).
2. INV-2: role, name and lane never feed a random draw (BR-01, BR-06).
3. INV-3: race start only from READY (FR-14); every command only in its states (BR-07).
4. INV-4: the engine draws no randomness or time of its own; seed and clock are passed in (FR-33).
**Measured by**: NFR-03 to NFR-06 test results.
**Traces**: G-02, G-03, G-05, FR-08 to FR-11, FR-13 to FR-21, FR-33, FR-39 to FR-41, BR-07, BR-08, D20-1.

- Task 1.a: Verify the current Phaser major version and its Vite/TypeScript template. Done 2026-12-04 (context-scan.md); Virgo chose Phaser 4.2.1 on 2026-12-07 (C-01, Q-04 closed).
- Task 1.b: Seeded RNG with independent streams per draw purpose; test harness for 10,000-race runs.

##### Story 1.1: Deal roles from a shuffled deck
As a host, I want each participant dealt a role from a shuffled deck so that roles look random and repeat only after the deck runs out.
- Given a registry of 8 roles and 20 participants, When roles are dealt, Then every participant has exactly one role and no role repeats within each 8-card deck (FR-11, BR-05). This small fixture still exercises several reshuffles.
- Given the 195-role roster and 200 participants, When roles are dealt, Then participants 1 to 195 hold 195 different roles, the deck is reshuffled exactly once, and participants 196 to 200 hold 5 different roles, so exactly 5 roles appear twice (FR-11, BR-05)
- Given the 195-role roster and 195 or fewer participants, When roles are dealt, Then no role repeats and no reshuffle happens (FR-11)
- Given 100,000 shuffles each of 8 roles and of the 195-role roster, When position counts are tested, Then chi-square p > 0.01 (NFR-06)

##### Story 1.2: Registry-agnostic loading
As a content maintainer, I want any valid registry to work so that roles can change without engine code.
- Given registries of 3, 195 (the roster) and 200 roles, When a race is set up, Then dealing works without code change (FR-30)
- Given a role with a 33-code-point `name_vi` or `name_en`, a faction `village` in lower case, or a color `D4AC67` without `#`, When Deal the roles is selected, Then the app stays in SETUP and reports one error per broken rule with the role ids, all in one report (FR-09)
- Given a registry with a duplicate id or two roles with the same `name_en`, When Deal the roles is selected, Then the app stays in SETUP and names the entries (FR-09)
- Given the 195-role roster and a `name_vi` of exactly 32 code points, When validated, Then the registry passes (FR-09)

##### Story 1.3: Decide the winner
As a host, I want exactly one winner, decided by the first crossing or a fair timeout pick, so that the result is never disputed.
- Given two runners crossing in one step at t=10.205 s and t=10.210 s, When the step resolves, Then the runner at 10.205 s wins (D20-1 rule 2, MV-15)
- Given a synthetic input to the D20-1 table with no winner and only crossings after T (unreachable in a real race, MV-13), When the table is evaluated, Then the action is a timeout pick (D20-1 rule 3, guard)
- Given no crossing and the clock at T, When the step resolves, Then one runner is picked uniformly (FR-19)
- Given a winner recorded, When another crossing occurs, Then no second winner is declared (FR-20)
- Given 10,000 seeded races over 1-200 runners and clock 22-900 s, When simulated, Then each has exactly one winner (NFR-04)

##### Story 1.4: Accurate race clock
As a host, I want the clock to stay right even when frames stall so that the timeout is fair.
- Given a clock of C seconds, When the race runs, Then expiry is decided at simulation step 60 × C exactly (NFR-03)
- Given frame gaps of 500 ms, When the clock expires, Then the winner is reported by the first frame at or after the deciding step, and the displayed clock is within 100 ms of wall clock on every frame (NFR-03)
- Given Start the race pressed at wall time S, When frames are late, Then race time 0 is S + 3,000 ms (FR-13)

##### Story 1.5: Fair movement
As a participant, I want my chance to win not to depend on my role, name or lane.
- Given 100,000 simulated 8-runner races, When wins per lane and per role are tested, Then chi-square p > 0.01 (NFR-05)

##### Story 1.6: Stop a race with no winner
As a host, I want to stop a race started by mistake so that a wrong list does not hold the room for up to 15 minutes.
- Given START_COUNTDOWN or RACING with no winner recorded, When stop is confirmed, Then the state is SETUP, no winner and no rankings exist, and the previous names and clock are kept (FR-40, BR-08)
- Given a winner recorded in the same step as the stop confirmation or earlier, When stop is confirmed, Then the stop is discarded and the state goes on to WINNER_CELEBRATION (FR-41)
- Given SETUP, READY, FINISHED or WINNER_CELEBRATION, When stop is requested, Then nothing changes (BR-07)
- Given a seeded race, When it is stopped and a new race is dealt with a new seed, Then the stopped race's seed, positions and winner rule had no effect on the new race (BR-08)

#### Epic-2: Screens and host flow
**Benefit hypothesis**: if setup, reveal and celebration are one paste-and-go flow, a host starts a 200-name race in ≤ 4 actions and under 60 s (G-01, NFR-07).
**Scope**: Screens A, B, D in React + Tailwind; state wiring; Race again, New race and Stop race; fullscreen, mute and language toggles with the string table (no audio files yet); registry load errors. NOT final art.
**Invariants**:
1. INV-1: Deal the roles disabled while any validation fails (FR-02, FR-04 to FR-07, FR-43, FR-44).
2. INV-2: Race again, New race and Stop race never reload the page (FR-23, FR-24, FR-40).
3. INV-3: every interface string comes from the string table in both languages (FR-46).
**Measured by**: action count and time from paste to RACING; NFR-08, NFR-14, NFR-16.
**Traces**: G-01, G-04, G-05, G-07, G-08, FR-01 to FR-08, FR-12, FR-22 to FR-24, FR-28, FR-35 to FR-48.

##### Story 2.1: Set up a race
As a host, I want to paste names and set the clock so that I can start fast.
- Given 200 pasted names with 3 blank lines, When the list is read, Then the count shows 200 and blanks are skipped (FR-03, FR-04)
- Given "An" and " an " in the list, When validated, Then both lines are marked duplicate and Deal the roles is disabled (FR-05)
- Given 201 names, When validated, Then Deal the roles is disabled and "201 / 200" is shown (FR-07)
- Given clock 901, 21, "60.0" or "+60", When validated, Then Deal the roles is disabled and the range 22-900 is shown (FR-02)
- Given a registry file that fails FR-09 or cannot be loaded, When the app loads, Then the setup screen says the game cannot start, lists the faulty entries and keeps Deal the roles disabled (FR-43, FR-44)
- Given a reload in any state, When the page opens, Then SETUP shows an empty list and a 60 s clock (FR-42)

##### Story 2.2: Reveal characters
As a host, I want to show who runs as which character so that the room builds anticipation.
- Given dealt roles, When the reveal shows, Then every participant's name, role name and portrait are listed, grouped by faction with counts and sorted by name, and Start the race is enabled once all are shown (FR-12, FR-48)
- Given dealt roles of which at least one has no sprite set, When the reveal shows, Then a placeholder-art badge is visible and those roles show the faction-colour placeholder portrait with their role name and faction (FR-36, FR-37)
- Given every dealt role has art, When the reveal shows, Then no badge is shown (FR-37)
- Given the role "Người Tạo Bằng Chứng Ngoại Phạm" (V060, 31 code points) is dealt, When the reveal shows at 1920x1080 with 200 participants, Then the name is shown in full on at most two lines (FR-35)
- Given 200 participants and the deck reshuffled once, When the reveal shows, Then it states that 5 roles were dealt twice; with 195 or fewer participants it states nothing about repeats (FR-48)
- Given the setup screen in either language, When it shows, Then the role set is credited as "Ma Sói: The Grand Grimoire", an original unofficial roster, and no text calls the roles official (FR-38)

##### Story 2.3: Celebrate and go again
As a host, I want a celebration and a quick restart so that we can run several rounds.
- Given a finished race, When the celebration shows, Then winner name, role name, sprite, method (finish with its time, or timeout pick) and final rankings appear (FR-22)
- Given the celebration, When Race again is chosen 20 times, Then each reaches READY in ≤ 1 s and heap stays within 10% (FR-23, NFR-08)
- Given the celebration, When New race is chosen, Then SETUP shows the previous names and clock (FR-24)
- Given V060 "Người Tạo Bằng Chứng Ngoại Phạm" wins, When the celebration shows, Then the role name appears in full on at most two lines (FR-35)

##### Story 2.4: Stop race control
As a host, I want a guarded Stop race button so that a wrong list can be abandoned without losing the names.
- Given START_COUNTDOWN or RACING, When the host selects Stop race, Then a confirmation appears with Cancel focused and the race keeps running behind it (FR-39, A-60)
- Given the confirmation, When the host confirms with no winner recorded, Then SETUP shows the previous names and clock and a "stopped, no winner" notice within 1 s (FR-40, NFR-16)
- Given the confirmation is open, When a winner is declared, Then the confirmation closes and the celebration follows (FR-41)
- Given READY, FINISHED or WINNER_CELEBRATION, When the screen shows, Then no Stop race control is offered (FR-39, A-71)

##### Story 2.5: Switch the interface language
As a host, I want the game in Vietnamese or English so that the room can read it.
- Given any screen, When the language toggle is used, Then every interface string and role name changes within 200 ms and the state, names and race are unchanged (FR-45)
- Given the string table, When a key lacks its Vietnamese or English text, Then the build fails (FR-46)
- Given every screen state in both languages at 1280x720 and 1920x1080, When checked with V060 and a 40-code-point name, Then 0 strings are clipped or cut (NFR-14)
- Given English mode, When the reveal shows V065, Then its `name_en` "Blacksmith Apprentice" from `role-roster-195.json` is shown, and Vietnamese role names keep their language mark in Vietnamese mode (FR-46, A-61)

#### Epic-3: Arena at 200 runners
**Benefit hypothesis**: if the camera follows the lead pack with legible characters and the course strip shows all 200 runners, 200 runners hold ≥ 55 fps median and spectators can find any name with one search (FR-25, FR-26).
**Scope**: Phaser 4.2.1 race scene, sprite atlases, object pooling, depth slots, lead-pack camera and its rule, captions, course strip, leaderboard, race clock display, find and follow. Placeholder tinted runners until Epic-4.
**Invariants**:
1. INV-1: rendering never drives simulation time (NFR-03).
2. INV-2: depth slots never affect movement (FR-16).
3. INV-3: every runner is on the course strip at all times (FR-25).
**Measured by**: NFR-01, NFR-02, NFR-10, NFR-15.
**Traces**: G-04, FR-16, FR-17, FR-25 to FR-27, FR-31, FR-49, FR-50.

- Task 3.a: Spike, 200 runners with 195 distinct placeholder atlases at the 128 px art cell, lead-pack camera and course strip, on the reference desktop and phone; report fps median, 1% low, GPU memory, caption size and character scale (A-05, A-65, R-08, RC-2). First item of the initiative.

##### Story 3.1: Watch the race
As a spectator, I want to see the leaders as characters, the clock and where everyone is so that I can follow the race.
- Given 200 runners, When racing on the reference desktop, Then median fps ≥ 55 and 1% low ≥ 45 (NFR-01)
- Given 200 runners at 1920x1080, When racing, Then every character in the camera view is drawn at 0.6x to 1.0x of the art cell with a caption name ≥ 12 px, the leader at 1.0x, and the clock, top-10 leaderboard and course strip with all 200 runners are visible (FR-17, FR-25, NFR-10, NFR-15)
- Given the lead pack bunched, When characters overlap, Then they overlap in their fixed depth-slot order and captions do not cover each other (FR-16, FR-17)

##### Story 3.2: Find a runner
As a host, I want to jump to a named runner so that I can answer "where am I?".
- Given a race in progress and one runner "Thu Hà", When the host searches "thu ha", Then the runner is pinned on the course strip and the camera cuts to it for 3 s, then returns to the leader (FR-26, FR-27, A-66)
- Given three runners whose names start with "Linh", When the host searches "Linh", Then the three are listed to choose from (FR-26)
- Given no matching name, When the host searches, Then "not found" is shown in the active language (FR-26)
- Given a cut to a runner, When the host selects Follow leader, Then the camera returns to the leader at once (FR-27)

#### Epic-4: Roster roles and original sprites
**Benefit hypothesis**: if every role in Virgo's 195-role roster has its own original character and Virgo's card portrait, hosts recognize the characters and no publisher art is used.
**Status**: the role data is no longer blocked (Q-01 closed); Story 4.1 can run now. The art approach is decided: one distinct character per role, in batches (Virgo, 2026-12-07), code-drawn with no image model (Virgo at the WI-04 pilot gate, 2026-12-08, C-02); portraits from his card files, which cover all 195 roles and have not arrived (A-03).
**Size**: per role four animations in 128x128 px art cells, 8 frames each (Virgo, 2026-12-08), so 32 frames per role, 780 animations and 6,240 frames for 195 roles, each checked against NG-04 and NG-07. Portraits are Virgo's 195 card images, mapped, not generated. The roster's own author warns its abilities are not rules-locked and recommends locking them before making 195 illustrations (role-roster-source.txt, section 12); the race does not use abilities (BR-01), but a visual concept drawn from an ability may change if the ability does (R-06).
**Scope**: load the roster (Story 4.1); a visual concept per role (spec §14, added to the registry); one code-drawn character per role (C-02), delivered in batches (A-72); card portraits mapped in the asset manifest (Story 4.3).

Batches: 25 roles each (the last holds 20): the four pilot roles first, then a round-robin by faction in id order, as fixed in `art/batches/batches.json` (WI-04 Brief A-86, accepted by Virgo 2026-12-08). Any role without a valid sprite set runs as the generic placeholder runner in its faction colour (FR-31, FR-49); any role without a card file shows the placeholder portrait (FR-36); the reveal shows the placeholder-art badge while either applies (FR-37).
**Invariants**:
1. INV-1: no publisher illustration copied, traced or referenced (C-02, NG-04); none of the 16 reference-sheet characters shipped (NG-07).
2. INV-2: only roles from Virgo's roster ship, and none is presented as official (C-03, FR-38).
3. INV-3: art never changes speed, movement or winning chance (BR-01).
4. INV-4: every sprite set meets the art-cell rule (FR-49).
**Measured by**: roles with a valid sprite set / 195 = 100% at the end of Epic-4; roles with a card portrait / 195; per batch, roles delivered / roles planned.
**Traces**: G-06, G-07, FR-30 to FR-32, FR-35 to FR-38, FR-49, FR-50, C-02, C-03.

- Task 4.a: Art pilot. Done 2026-12-08: four roles (V001, W076, I131, N172) code-drawn, and attempted on the Codex image route, which had no image tool on Virgo's sign-in; Virgo chose the code-drawn route and approved all four roles (WI-04 `pilot/pilot-report.md`, handoff.md).

##### Story 4.1: Load the 195-role roster
As a content maintainer, I want Virgo's roster loaded with both names, faction and color so that hosts see the real roles.
- Given `role-roster-195.json`, When the app loads, Then 195 roles load with 75 Village, 55 Werewolf, 40 Independent and 25 Special, and every role shows its role name in the active language (FR-30, FR-43)
- Given any role, When a race runs, Then nothing in the race reads its ability text (BR-01)
- Given the roster, When the reveal shows, Then role names show without any badge; only the placeholder-art badge of FR-37 may show

##### Story 4.2: Original character per role
As a content maintainer, I want each role's own character generated and registered so that runners look like their roles.
- Given a role's visual concept, When the active Claude session code-draws its character with codeart2d, Then idle, run, victory and defeat, 8 frames each, exist in 128x128 px art cells on the y = 120 baseline, are disclosed as "code-drawn, no image model" and are in the manifest (FR-49, C-02, spec §14)
- Given a sprite set with an animation of 7 frames or with cells that are not 128x128 px, When the app loads, Then the role runs as the placeholder and its id is logged (FR-49)
- Given a role without art, When raced, Then a placeholder in its faction colour runs and its portrait shows its name (FR-31, FR-36)

##### Story 4.3: Use Virgo's own card art as portraits
As a content maintainer, I want Virgo's card images used as portraits for all 195 roles, as his files arrive, so that portraits match his collection.
- Given a supplied card image mapped in the asset manifest, When the reveal or celebration shows that role, Then that image is its portrait (FR-32, A-03)
- Given a role whose card file has not arrived, When the reveal shows, Then the placeholder portrait and the placeholder-art badge show (FR-36, FR-37)
- Given an image path in a registry or role file that the manifest does not map, When the app loads, Then the image is not loaded (FR-32)

#### Epic-5: Polish
**Benefit hypothesis**: if the finish lands near the clock and the race has sound and effects, spectators watch to the end.
**Scope**: audio cues and mute (FR-29), victory and confetti effects, pace-to-clock, default on (FR-34, A-04), mobile and tablet tuning (NFR-02).
**Invariants**:
1. INV-1: pacing scales all runners by the same factor (BR-01).
**Measured by**: NFR-13, NFR-02.
**Traces**: G-04, FR-29, FR-34, NFR-02, NFR-13.

##### Story 5.1: Pace the race to the clock
As a host, I want the finish to land near the end of my clock so that a long clock still gives a full race.
- Given pace-to-clock on and a 60 s clock, When 10,000 seeded races run, Then ≥ 90% have the first finish between 36 s and 60 s (NFR-13)

##### Story 5.2: Sound and celebration effects
As a spectator, I want sound and confetti so that the win feels like a show.
- Given sound on, When the race starts and ends, Then the start, running, crowd, finish and fanfare cues play (FR-29)
- Given mute toggled, When any cue fires, Then nothing plays (FR-28)

## 6. Traceability spine

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-01 | starts a race in under a minute | AG-01, AG-02 | UC-01, UC-02 | Race Setup, Role Catalog | B | Epic-2 / 2.1, 2.2 |
| G-02 | trusts the result | AG-03 | UC-03 | Race | B | Epic-1 / 1.3, 1.4 |
| G-03 | trusts the result | AG-02, AG-03 | UC-02, UC-03 | Race, Role Catalog | B | Epic-1 / 1.1, 1.2, 1.5 |
| G-04 | stays watching to the end | AG-03, AG-06 | UC-03, UC-06 | Race Spectacle | B | Epic-3 / 3.1, 3.2; Epic-5 / 5.1, 5.2 |
| G-06 | adds roles without code | AG-08, AG-09 | UC-08, UC-09 | Role Catalog, Race Spectacle | B | Epic-4 / 4.1, 4.2, 4.3; Epic-1 / 1.2 |
| G-04 | stays watching to the end | AG-07 | UC-07 | Race Spectacle | B | Epic-5 / 5.2; Epic-2 / 2.3 |
| G-05 | runs several rounds in a row | AG-05 | UC-05 | Race | B | Epic-2 / 2.3 |
| G-05 | stops a wrong race with no winner | AG-10 | UC-11 | Race | B | Epic-1 / 1.6; Epic-2 / 2.4 |
| G-07 | recognizes every character | AG-02, AG-04 | UC-02, UC-04 | Race Spectacle, Role Catalog | B | Epic-2 / 2.2; Epic-4 / 4.2, 4.3 |
| G-08 | runs the game in Vietnamese or English | AG-07 | UC-07 | Race Spectacle | B | Epic-2 / 2.5 |

## 7. Registers

### Assumptions

| ID | Assumption | Default taken | Status |
|---|---|---|---|
| A-01 | The lane race in requirements-source.md is the direction; Virgo's explicit approval at the direction gate is pending | from the brainstorm step | confirmed (P1 approved by Virgo 2026-12-04) |
| A-02 | Replaced 2026-12-04. The MVP ships Virgo's 195-role registry from `role-roster-195.json` (roster "Ma Sói: The Grand Grimoire", ids V001 to N195). The race uses id, both names, faction and color only; the ability text is catalogue data and never affects the race (BR-01). The engine stays registry-agnostic (FR-30). The setup screen credits the roster as original and unofficial (FR-38). Version 1 text: an 8-role placeholder registry P01-P08, fragment not used. | Virgo's roster and change request of 2026-12-04 | adopted (Q-01 closed) |
| A-03 | Sprites are original, one distinct character per role, code-drawn with no image model (C-02); Virgo's reference sheet is a style reference only. The publisher's card illustrations are never copied or traced. The card images in Virgo's role file are his own art (Q-03), and on 2026-12-07 he said they cover all 195 roles: they are the roles' portraits, mapped through the asset manifest (FR-32, Story 4.3); they are never an input to drawing a sprite (WI-04 Brief A-92 and Q-07, `docs/delivery/WI-20261204-04/solution-brief.md`, accepted by Virgo at G0 on 2026-12-08; handoff.md 2026-12-08: card art "is not required for generation"). No file has arrived. Until a role's art exists, its runner and portrait are placeholders in the faction colour, the portrait labelled with the role name (FR-31, FR-36). | Virgo's answers of 2026-12-04, 2026-12-07 and 2026-12-08 (handoff.md) | adopted (Q-03, Q-06 closed) |
| A-04 | Pace-to-clock is on by default: all runners' base speed scales by one factor so the expected first finish lands at 85% of the race clock. The spec's rule stands: first over the line wins, timeout means a uniform pick. The default applies once Epic-5 ships; until then the MVP uses a fixed base speed, so early finishes and timeout picks can occur. It is a build setting, on by default; the host has no control to switch it off in this initiative (MV-18 not adopted), so "WHERE pace-to-clock is on" in FR-34 and NFR-13 refers to that build setting. | Virgo's answer of 2026-12-04 (handoff.md) | confirmed (Q-02 closed) |
| A-05 | Rewritten 2026-12-07 (Tốp đầu). Characters are drawn only in the camera view, which follows the lead pack; every runner appears on the course strip; a top-10 leaderboard stays on screen; find-a-name pins a runner and cuts the camera to it. Version 2 text: scrolling lanes of at least 24 px, rendering only visible lanes. | Virgo's decision 2 of 2026-12-07; design review C1 | to validate in Task 3.a |
| A-06 | "Race clock" is the host-set race duration; "start countdown" is the 3 s 3-2-1 before RACING, state START_COUNTDOWN. | resolves issue 5 | adopted |
| A-07 | Race clock is whole seconds, minimum 22 (spec gives no minimum; version 2 assumed 10; Virgo first chose 16, then 22 after P2). | Virgo's decision 8 of 2026-12-07, changed by Virgo after P2 (handoff.md) | confirmed |
| A-08 | Blank lines are skipped, not errors; duplicates compare after trim, Unicode NFC and case folding (Vietnamese diacritics). | standard practice | adopted |
| A-09 | Names longer than 40 code points are rejected (label readability). | standard practice | adopted |
| A-10 | Reference desktop: 1920x1080, 60 Hz, mid-range laptop with integrated GPU, latest stable Chrome. | standard practice | adopted |
| A-11 | No server, no accounts, no persistence across sessions; New race prefill, the stopped-race prefill and the language choice live in memory. | from spec (browser-only stack) | adopted |
| A-12 | Rewritten 2026-12-07. Race again keeps participants and roles and uses a new seed; New race returns to SETUP prefilled; Stop race, offered in START_COUNTDOWN and RACING behind a confirmation, ends the race with no winner and returns to SETUP prefilled (FR-39 to FR-41). Version 2 text: no control to abort a race while RACING. | Virgo's decision 1 of 2026-12-07 | confirmed |
| A-13 | "Eligible participants" for the timeout pick means all runners, since none crossed. Exact ties on interpolated crossing time break by a seeded draw, not by lane order. | standard practice | adopted |
| A-14 | Final rankings: crossed runners by crossing time, then the rest by distance covered when the race stopped; a timeout-picked winner is shown first and marked as picked. Live leaderboard shows the top 10. | standard practice | adopted |
| A-15 | Rewritten 2026-12-07. Each runner keeps a fixed depth slot (vertical offset and draw order) from its lane, so overlapping sprites in the camera view always overlap in the same order; the depth slot never affects movement. Version 2 text: sprites never overlap lanes and scale to lane height. | interpretation of spec §4C for Tốp đầu; design review M9 | adopted |
| A-16 | Simulation runs on a fixed 60 Hz timestep driven by wall-clock time; after a stall or hidden tab it catches up, capped at 5 s of steps per frame; catch-up may span frames and the winner decision waits for it (A-34). | standard practice | adopted |
| A-17 | Revised 2026-12-07. The 15 MB initial download covers the app and the placeholder art only; 195 distinct characters will not fit it (design review E-08), so character art loads behind Setup (A-68, NFR-17). | standard practice | adopted |
| A-18 | Reference phone: a mid-range Android phone from the last 3 years, latest Chrome. | standard practice | adopted |
| A-19 | No Jira context and no CodeGraph: the repo has no application code, so there is no as-is behaviour to analyze. | from prompt | adopted |
| A-20 | One host operates one device at an event; spectators watch a shared screen and do not interact. | from spec §1, §10 | adopted |
| A-21 | Paste-to-race targets: ≤ 4 host actions, under 60 s, and ≤ 10 s of screen waiting (reveal plus start countdown). The spec's 60 is the default clock, not this target. | proposed target (G-01, NFR-07) | proposed |
| A-22 | Desktop frame-rate target: median ≥ 55 fps, 1% low ≥ 45 fps with 200 runners over a 60 s race. | proposed target (NFR-01) | proposed |
| A-23 | Phone frame-rate target: median ≥ 30 fps with 200 runners. | proposed target (NFR-02) | proposed |
| A-24 | Clock accuracy target, revised by MV-12: expiry decided at simulation time T exactly; display within 100 ms of wall clock on every frame. | proposed target (NFR-03) | proposed |
| A-25 | Restart targets: READY within 1 s; heap after 20 Race again or stop cycles within 10% of heap after the first. | proposed target (G-05, NFR-08, NFR-16) | proposed |
| A-26 | Load target: interactive setup screen within 5 s on a 50 Mbps connection. | proposed target (NFR-11) | proposed |
| A-27 | Test sample sizes and thresholds: 10,000 seeded races for the one-winner check; 100,000 8-runner races for fairness; 100,000 shuffles each of an 8-role deck and of the 195-role roster deck (about 513 expected per role and position cell); chi-square p > 0.01. | proposed target (G-02, G-03, NFR-04 to NFR-06) | proposed |
| A-28 | Readability targets: UI text contrast ≥ 4.5:1 (WCAG 2.2 AA); race clock digits ≥ 48 px at 1920x1080. | proposed target (NFR-09) | proposed |
| A-29 | Name label target: participant names ≥ 12 px tall at 1920x1080 in captions, leaderboard and strip pin. | proposed target (NFR-10) | proposed |
| A-30 | Pacing band: with pace-to-clock on, ≥ 90% of races have the first finish between 60% and 100% of the race clock. | proposed target (NFR-13) | proposed |
| A-31 | Setup feedback: count and preview update within 200 ms for 200 names. | proposed target (FR-03) | proposed |
| A-32 | Rewritten 2026-12-07. A found runner is pinned on the course strip and the camera cuts to it for 3 s (on the reveal, its card is highlighted for 3 s). Version 2 text: find-a-name highlight lasts 3 s. | proposed target (FR-26) | proposed |
| A-33 | Supported browsers: latest 2 stable versions of Chrome, Edge, Firefox and Safari (spec §10 names none). | standard practice (NFR-12) | adopted |
| A-34 | Expiry time T is measured in simulation time, which follows the wall clock (T = race clock seconds after race time 0). After a stall or hidden tab, catch-up simulates every step up to T before any timeout pick, so a runner who would have crossed before T still wins; the winner is announced when catch-up completes. | standard practice | adopted |
| A-52 | Virgo's "add random" means the roles are dealt at random from the 195, which the shuffled-deck rules already do (FR-10, FR-11, BR-05). No new feature is added for it. | orchestrator's reading, confirmed by Virgo 2026-12-04 (handoff.md) | confirmed (Q-05 closed) |
| A-53 | Vietnamese role names are at most 32 code points and are shown in full, wrapping to at most two lines, never truncated. The longest roster name is "Người Tạo Bằng Chứng Ngoại Phạm" (V060): 31 code points in NFC. The next longest is 25. The role name is not drawn in the arena's captions (FR-17 puts the participant name there); where design adds it, FR-35 applies. Participant names keep their own 40-code-point limit (FR-06, A-09). | standard practice, from the roster data | adopted |
| A-54 | Withdrawn 2026-12-07: Virgo chose one distinct character per role, not a shared body (decision 4). Batches stay (A-72). Version 2 text: parts-based, batched option with a shared body, per-role headwear, item and cloak colour. | - | withdrawn |
| A-55 | The roster also supersedes the "Ultimate Deluxe role pool" wording in spec §1 and §3: the role pool those sections load and deal from is the 195-role roster. The shuffled-deck rules in §3 are unchanged. | follows from the change request and C-03 | adopted |
| A-60 | Stop race guard: a confirmation dialog ("Stop the race? No winner will be declared.") with Cancel focused by default, Escape cancels; the start countdown and race keep running behind it, so the guard cannot pause or slow the race. | standard practice for a destructive action | accepted by Virgo at P2 (2026-12-07) |
| A-61 | Default interface language is Vietnamese (role names and the audience are Vietnamese); the choice holds for the session in memory only (A-11). Role names show in the active language (`name_vi` or `name_en`); participant names are never translated. | standard practice | accepted by Virgo at P2 (2026-12-07) |
| A-62 | Vietnamese button texts: "Chia vai" (Deal the roles), "Bắt đầu đua" (Start the race), "Đua lại" (Race again), "Cuộc đua mới" (New race), "Dừng cuộc đua" (Stop race). The design step may refine them in the string table. | design review M7; Stop added here | accepted by Virgo at P2 (2026-12-07) |
| A-63 | Art cell 128x128 px, figure up to about 112 px tall, feet on the baseline at y = 120, bottom-centre anchor, facing right toward the finish. Frames: 8 for every animation (idle, run, victory, defeat; Virgo 2026-12-08, replacing idle 4, victory 6, defeat 6). Code-drawn figures are drawn up to about 56 px tall on a 64 px canvas (37 to 56 px in the pilot) and scaled 2x (C-02). | design review E-03, E-05; Virgo 2026-12-07 and 2026-12-08 | accepted by Virgo at P2 (2026-12-07); frame counts changed by Virgo 2026-12-08 |
| A-64 | Idle plays while runners wait at the start during START_COUNTDOWN; defeat plays for every non-winner in the camera view when the winner is declared. This gives both kept animations a screen (Virgo's decision 5). | standard practice | accepted by Virgo at P2 (2026-12-07) |
| A-65 | Camera display scale: characters at 0.6x to 1.0x of the 128 px art cell on a 1280x720 stage, scaled with the stage; leader at 1.0x. | design review E-03 and arena table | accepted by Virgo at P2 (2026-12-07) |
| A-66 | Find matching: prefix match on the participant name after trim, NFC, case folding and removing Vietnamese diacritics (đ read as d); one match is pinned and cut to; several are listed, up to 10; none gives "not found". | design review H8, E-13; MV-20 | accepted by Virgo at P2 (2026-12-07) |
| A-67 | The camera follows the leader by default; a cut to a found runner lasts 3 s, then the camera returns to the leader; a Follow leader button returns at once. | design review C1 fix for FR-27 | accepted by Virgo at P2 (2026-12-07) |
| A-68 | Character art loads behind Setup from page load, so it does not count against NFR-11; the art of a 200-runner deal is ready within 10 s of Deal the roles (NFR-17). Sizes are estimates until Task 3.a measures them; Task 4.a measured about 6 KB of WebP per code-drawn role (WI-04 pilot report). | design review E-08, M10 | accepted by Virgo at P2 (2026-12-07) |
| A-69 | Debug seed rule: each Race again seed is a fixed 32-bit mix of the previous race seed, computed by the app (WI-03) and passed to the engine; without a debug seed the app draws each seed with `crypto.getRandomValues` (Brief A-42). | standard practice; MV-11 | accepted by Virgo at P2 (2026-12-07) |
| A-70 | `name_en` is validated like `name_vi` (non-blank, at most 32 code points, unique) because English mode shows it; the roster's longest `name_en` is V065 "Blacksmith Apprentice", 21. This replaces Brief A-57's "`name_en` not validated". | follows from Virgo's decision 6 | accepted by Virgo at P2 (2026-12-07) |
| A-71 | Stop race is not offered in READY (New race covers it) nor in FINISHED or WINNER_CELEBRATION, where a winner is already recorded. | standard practice | accepted by Virgo at P2 (2026-12-07) |
| A-72 | Art arrives in batches of about 25 roles, best-known first; there is no batch 0 shared body. The generic placeholder sprite set (one greyscale character with idle, an 8-frame run, victory and defeat in art cells, tinted with the faction colour at runtime, design review E-06 extended to all four animations) covers every role without art (FR-31). | Virgo's decisions 3 and 4; design review E-06 | accepted by Virgo at P2 (2026-12-07) |
| A-73 | Withdrawn in observer round 1: it was a numbering note, not an assumption. The note is kept once, in section 0 ("Numbering"). | - | withdrawn |
| A-74 | Camera extent: the camera view spans a fixed share of the course (proposed 15%) ending just ahead of the leader and draws at most 10 characters, the highest-ranked in the span (ties by lane order); during a cut a found runner not already drawn replaces the lowest-ranked one, so never more than 10 (FR-17). At the start all 200 runners share the span, so the first 10 by lane order are drawn; the rest are on the course strip. The design step sets the span; Task 3.a checks NFR-10 and NFR-15 with it. | design review M9 (frame the leader plus a pack, zoom limits); observer M-03 | accepted by Virgo at P2 (2026-12-07) |

### Hotspots

| ID | Hotspot | Status |
|---|---|---|
| H-01 | registry authority | resolved: Virgo's 195-role roster (A-02, C-03, Q-01 closed) |
| H-02 | card image ownership | resolved: Virgo's own art covering all 195 roles, files pending (A-03, Q-03 and Q-06 closed) |
| H-03 | pacing vs race clock | resolved: on by default (A-04, Q-02 closed); minimum clock 22 s |
| H-04 | 200 runners on one screen | direction decided: Tốp đầu (A-05); frame rate and memory in Task 3.a |
| H-05 | "countdown" fork | resolved A-06 |

### Open questions

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-01 | Which file is the authoritative Ultimate Deluxe role registry? The fragment's roles N183-N195 do not look like that edition (sold with over 40 roles). | Supply the verified edition list with official Vietnamese names; MVP uses placeholders (A-02) | MVP not affected | Virgo | closed 2026-12-04: his 195-role roster `role-roster-195.json`, an original unofficial expansion (A-02, C-03) |
| Q-02 | Keep pace-to-clock (finish near 85% of the clock) on by default, off by default, or drop it? | On by default (A-04) | affects Epic-5 only | Virgo | closed 2026-12-04: on by default (handoff.md) |
| Q-03 | Are the registry's `cards/N1xx_*.png` images Virgo's own art? | Treat as not usable; generate originals (A-03) | MVP not affected | Virgo | closed 2026-12-04: his own art; files not yet supplied (A-03) |
| Q-04 | If the current Phaser major is newer than 3 at design time, stay on Phaser 3 as the spec names or move? | Phaser 4.2.1 (context-scan.md) | MVP not affected | Virgo | closed 2026-12-07: Phaser 4.2.1 (C-01) |
| Q-05 | By "add random", did you mean only that roles are dealt at random from the 195, or something more? | Random dealing only (A-52) | MVP not affected | Virgo | closed 2026-12-04: random dealing only (A-52) |
| Q-06 | How should art for 195 roles be made, and for how many roles will you supply card files? | Parts-based, in batches (A-54) | before Story 4.2 | Virgo | closed 2026-12-07: one distinct character per role, in batches; his card art covers all 195 roles (A-03, A-72) |

No new question was needed: every remaining gap is a reversible standard-practice choice recorded as a proposed assumption, A-60 to A-74. Two items stay tracked in handoff.md and are not requirement questions: where the reference sprite sheet came from (style reference only, so it blocks nothing) and when Virgo's card files arrive (FR-36 covers the wait).

### Risks

| ID | Risk | Linked option |
|---|---|---|
| R-01 | Work blocked waiting for the verified registry (Q-01). Closed 2026-12-04: the roster arrived | A, C |
| R-02 | Art for 195 distinct characters, 780 animations and 6,240 frames (A-63), delays full art (B) or the first playable race (A, C); no shared body to reuse (Virgo's decision 4). Mitigated by batches with placeholders (A-72) and the Task 4.a measurement (code-drawn: about 2.5 minutes per pilot role) | A, B, C |
| R-03 | Placeholder look disappoints at an early demo or is shown at a real event | B |
| R-04 | Sprites made before Task 3.a fixes the camera scale and memory budget need rework | C |
| R-05 | 200 runners miss NFR-01 on the reference desktop | all (RC-2) |
| R-06 | The roster's abilities are drafts (role-roster-source.txt, section 12); a visual concept drawn from an ability may need redrawing if Virgo changes it. The race itself is unaffected (BR-01) | B |
| R-07 | A host can stop a race whose leader he dislikes and deal again. Stop race cannot change any race's outcome (BR-08), and a reload already gave the same power; Virgo asked for the control. Mitigated by the confirmation (A-60) and the "stopped, no winner" notice shown to the room (FR-40) | all |
| R-08 | With 195 distinct characters, atlas memory (the design review's estimate, E-08: run frames only at a 96 px tier fill 4 atlas pages of 2048x2048 px, and 4 × 2048 × 2048 × 4 bytes ≈ 64 MB uncompressed; all 32 frames per role at that tier would be about 230 MB, WI-04 Brief §4) and download size may break NFR-02 on the phone or NFR-17. Task 3.a measures it; KTX2 or Basis textures are the fallback (design review E-22) | all |
| R-09 | Vietnamese copy runs longer than English and stacked diacritics clip at tight line heights; layouts fail NFR-14 late. The design step checks both languages at real sizes (design review M11) | all |
| R-10 | The code-drawn characters (C-02) are flat-shaded and clearly below the painted detail of Virgo's reference sheet; the room may find them plain. Telling characters apart rests on each role's own silhouette, costume, colours and props, drawn from its visual concept. Virgo chose this route at the WI-04 pilot gate after seeing the four pilot boards (handoff.md, 2026-12-08); each batch's contact sheet goes to him for approval | B |
