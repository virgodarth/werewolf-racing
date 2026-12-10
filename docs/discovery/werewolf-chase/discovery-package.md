# Discovery: MA SÓI RACE (werewolf-chase)
2026-12-10 · ba-discovery (shape phase, discovery step) for Virgo · Version 5 (change of 2026-12-10: race-screen redesign, race flow, rule options and timing model with an engine change, WI-20261210-01) · Stage reached: 5 · Status: accepted by Virgo (P2, 2026-12-10). Version 4, accepted by Virgo 2026-12-08, is kept as `discovery-package.v4.md`

## 0. Executive summary

Virgo wants a browser party game that picks one winner from up to 200 names. Each name is dealt a role at random from his 195-role Ma Sói roster and runs as that character. The first runner over the finish line wins; if the race clock runs out first, one runner is picked uniformly at random. His written spec (`requirements-source.md`, sections 1 to 14) is the source of truth, and its format is not reopened here. **Recommendation: Option B, MVP first on a registry-agnostic engine.** Epics 1 to 4 are built and merged, not launched: the engine, the arena, the screens and code-drawn art for all 195 roles.

Version 5 adds Epic-6 (WI-20261210-01), the next work item:
- a race flow of ten steps from a Rules card to Final results, plus Cancelled after a stop;
- a spectator-first race screen with track rows, floating name tags and one leaderboard;
- clock presets and a Rules card option;
- a new timing model, which changes the engine. The race runs on until everyone finishes or the clock reaches zero. Pacing aims the first finish at 90% of the clock. Three prizes go to the first three crossings, with a fair random pick only for a place still open at zero.

**Cost**: a trunk change to the proven engine, with new fairness runs before it merges (Task 6.b), and a design pass for the new screens. **Biggest risk**: the frame rate with tags, track rows and scenery, proven so far only without them and never on a phone (H-06, R-11). Task 6.a measures it first, on the MacBook Pro M4 Pro Virgo named on 2026-12-09.

**Headline targets** (proposed, A-21 to A-33, A-60 to A-74 and A-137 to A-166): exactly one winner and three places in 100% of 10,000 simulated races that run to the end (G-02, NFR-04); first finish at 85% to 95% of the clock in ≥ 90% of races with 8 or more runners, 80% to 100% with 1 to 7 (NFR-13); 200 runners at ≥ 55 fps median on the reference desktop, re-measured with the new screen (NFR-01); race area ≥ 75% of the screen (NFR-18); lead-pack characters drawn at ≥ 0.5x of the art cell (NFR-15); paste-to-race in ≤ 5 host actions and under 60 s (G-01); no clipped string in either language, name tags excepted (NFR-14).

**Virgo decides**: acceptance of version 5. His answers of 2026-12-10 (handoff.md rows 1 to 21, the clock note, Q-21 to Q-25) are written in as given. These items are still proposed, and each adds to or departs from his words:
1. One more host action before a race: To the start line, so ≤ 5 actions (A-139).
2. Name tags shortened to 18 code points, then "…" (A-145).
3. Pacing: the median first finish between 88% and 92% of the clock (NFR-13, A-30). His row 21 set the windows and the 90% share; the median band is the BA's proposal.
4. Scenery and icon details: distance markers every 10%, at least two parallax layers, one icon stroke weight (FR-62, FR-63, A-155, A-156).
5. Camera: the followed runner at 35% to 45% of the race area, pans of at most 400 ms, a found runner followed for 3 s (A-153, A-160).
6. Animations now that the race runs on: victory at the winner's crossing, idle for later finishers, defeat for DNF runners (A-64).
7. A failing chi-square check is rerun once with fresh seeds before it counts (A-166).
8. The four steering proposals SR-1 to SR-4. SR-4's condition (canvas tags only if Task 6.a shows HTML tags miss the frame rate) is the BA's proposal; his row 7 said only "loosen R-010 for name tags".

The engine change (Stories 6.4 to 6.6, FR-70) is tier trunk, as he said (row 12).

### Changes in this version

**Version 5 (2026-12-10).** Base: version 4, accepted by Virgo on 2026-12-08, kept as `discovery-package.v4.md`. Sources: the external review `ui-review-2026-12-10.md`, Virgo's race-flow diagram, and his answers of 2026-12-10 in handoff.md (rows 1 to 21, the clock note, Q-21 to Q-25). They reverse two decisions of 2026-12-09: names in the caption rail only, and free overlap.

- Changed: the race clock (presets), the start line, the camera, the leaderboard, name tags, the end of the race (it runs on; three places), the celebration (Verification, Podium, Final results), Stop race (until the winner crosses, then Cancelled), and pacing (90%, fixed, moved from Epic-5).
- Added: FR-51 to FR-70, BR-09, BR-10, NFR-18 to NFR-24, NG-08, UC-12, UC-13, D20-2, D20-3, Epic-6, A-137 to A-166, steering proposals SR-1 to SR-4.
- Engine change: Stories 6.4 to 6.6 and FR-70 change `src/engine`, tier trunk. The fairness proof is NFR-04, NFR-05, NFR-13 and NFR-24 (Task 6.b).
- Unchanged: the recommendation (Option B), and the fairness rules R-001 and R-003, which version 5 only extends.
- Full id lists and the effect on the built work items' acceptance criteria are in Appendix A. The change logs of versions 3 and 4 are in Appendix B.

## 1. Frame (D1) · Stakeholders & Actors (D2) · Elicitation plan (D3)

### D1 Discovery Frame (retroactive, from the written spec)

**Entry:** stage 2 with a retroactive frame. Virgo arrived with written requirements and asked for Spec-Driven Development, so this frame formalizes his spec; it does not re-decide the game format (brainstorm-notes.md, "Chosen direction", decided by Virgo 2026-12-03).

**Problem statement**: hosts of marathons, company events and parties need a fair, fun way to pick one winner from a list of names (spec §1). The online duck race is the reference; Virgo wants it with Ma Sói characters and "more attraction and behavior" (Virgo's first chat message, quoted in brainstorm-notes.md, Problem).

**Triggering event**: Virgo's spec and chat addendum, 2026-12-03.

**Goals** (measurable):
- G-01: a host goes from a pasted list of up to 200 names to a running race in at most 5 actions (paste, set clock, Deal the roles, To the start line, Start the race) and under 60 s (flow from spec §4, §13; targets A-21; the fifth action is the Ready step of version 5, A-139).
- G-02: every race that is not stopped by the host announces exactly one winner: 100% of 10,000 seeded simulated races (rule from spec §3, §8, §13; sample size A-27; stop from Virgo's decision 1).
- G-03: the outcome is fair: win share independent of role and lane at chi-square p > 0.01 over 100,000 simulated 8-runner races (rule from spec §3, §8, §14; test thresholds A-27).
- G-04: 200 runners animate smoothly, the lead pack shows as legible, tagged characters in their own track rows, the race fills the screen and every runner can be found: NFR-01, NFR-10, NFR-15 and NFR-18 to NFR-21 on the reference desktop (need from spec §4, §10; arena Tốp đầu, Virgo's decision 2; race-screen redesign, Virgo 2026-12-10; targets A-22, A-29, A-65, A-153, A-154).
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
- NG-08: a role, name or rule option that changes speed, odds, the winner or a place (BR-09); and drawing all 200 runners as characters at once (A-144, Q-22 closed 2026-12-10).

**Constraints**:
- C-01: stack: TypeScript, plain DOM with the project's CSS tokens, Vite, Phaser 4.2.1, pnpm. Spec §6 named React, Tailwind and Phaser 3; Virgo chose Phaser 4.2.1 on 2026-12-07 (decision 9) after the version check in `context-scan.md` (last 3.x release 3.90.0 of 2025-05-23), plain DOM with no React or Tailwind on 2026-12-09 (WI-03 Brief, A-123, ADR-004) and pnpm on 2026-12-09 (R-015). Version 5 aligns this row with those decisions.
- C-02: original sprites only, one distinct character per role, code-drawn by the active Claude session with agent-sprite-forge's codeart2d workflow and no image model, and disclosed as "code-drawn, no image model" in each sprite set's provenance record and the art README (WI-04 AC-FE-02 (i), AC-DC-01), not on screen. Each character is flat-shaded pixel art drawn up to about 56 px tall on a 64 px canvas and scaled 2x with nearest sampling into the 128 px art cell (A-63), side view, facing right. Virgo's reference sheet `design/reference/run-cycle-reference.png` sets the subject matter, the side view and the framing; its painted detail is not a target, because code-drawn art cannot reach it (WI-04 pilot, 2026-12-08), and none of its characters ships (NG-07). Replaceable through a central asset manifest (spec §2, §14; Virgo's decisions 3 and 4; Virgo at the WI-04 pilot gate, 2026-12-08).
- C-03: roles come only from Virgo's roster "Ma Sói: The Grand Grimoire" (`role-roster-195.json`, 195 roles, bilingual names). It is an original, unofficial expansion inspired by Ultimate Deluxe (role-roster-source.txt, section 2), so no screen or text, in either language, may present the roles as the official edition's (FR-38). History: spec §14 said roles come only from BẢN MỞ RỘNG MA SÓI ULTIMATE DELUXE EDITION with official Vietnamese names; Virgo's roster of 2026-12-04 supersedes that wording. A-55 reads the roster as also replacing the "Ultimate Deluxe role pool" wording in spec §1 and §3. Spec §14's art rule is unchanged (NG-04).
- C-04: 1 to 200 participants; race clock one of the presets 30, 60, 90, 120, 180 and 300 s, default 60 s (spec §3, §4; Virgo's decision 8 set a 22 s minimum and a 900 s maximum; version 5 replaces them with the presets of Virgo's answer of 2026-12-10, row 13). The engine's own check of 22 to 900 s stays and accepts every preset (A-165).
- C-05: module split named in spec §6 (ParticipantManager, RoleDeckManager, RoleAssignmentService, RaceEngine, RaceSimulation, CountdownManager, LeaderboardManager, WinnerSelectionService, SpriteManager, AudioManager, GameStateManager).
- C-06: automated tests for the 13 areas in spec §11.

**Assumptions**: A-01 to A-34, A-52 to A-55, A-60 to A-74 and A-137 to A-165, register in section 7.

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
| ui-review-2026-12-10.md | document analysis | the external race-screen review, its 9-item checklist, the nine microcopy changes and Virgo's race-flow diagram (version 5) | Q-21 to Q-25 |
| src/engine, src/app, src/arena (built, WI-01 to WI-04 on main) | code reading (CodeGraph not available, A-19 updated) | as-is behaviour: the engine's command table (`game.ts`), `rank` (`leaderboard.ts`), `dealRoles` (`roles.ts`), the arena and app strings | - |
| Virgo | async review of this package | accept version 5 | Q-21 to Q-25 |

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
| AG-11 | Host | Set the rule options before a race (clock preset, show the Rules card) | event starts | per event | med |
| AG-12 | Host | Restart the start countdown after a false start, keeping the deal | early start, room not ready | rare | med |
| AG-13 | Host | Show the room a readable race and a result confirmed before the Podium (spectators watch, they do not touch the app, D2) | race running | per race | high |

### D5 Glossary v0

| Term | Definition | Banned synonyms | Fork? |
|---|---|---|---|
| Race clock | the host-chosen maximum race duration, one of the presets 30, 60, 90, 120, 180 and 300 s (FR-01), always shown as time remaining, counting down to 0:00 through Racing, FinalStretch and Finishing, never as elapsed time (FR-51) | countdown, timer, elapsed time | FORK resolved: spec uses "countdown" for this and for the start countdown (H-05, A-06) |
| Start countdown | the 3-2-1 pre-race sequence after Start the race; state START_COUNTDOWN (spec state COUNTDOWN renamed) | countdown | FORK resolved (H-05) |
| Host | the person operating the app at the event | user, admin, moderator | - |
| Participant | one name from the host's list | player (English) | Note (version 5): the accepted Vietnamese microcopy says "người chơi" ("Tìm người chơi", "Người chơi đã chọn"). It is allowed in Vietnamese interface strings only; English strings and these documents say participant (A-159) |
| Runner | a participant's character in the race | duck, player | - |
| Role | a Ma Sói character type; decides appearance only | card, class | FORK: in the board game a role has an ability; here it never affects the race (BR-01) |
| Role registry | the data file listing roles: id, Vietnamese and English names, faction, color, ability text (`role-roster-195.json`, 195 roles). The race reads id, names, faction and color only; ability text is catalogue data (BR-01) | card list | - |
| Role name | the role's name in the active interface language: `name_vi` in Vietnamese, `name_en` in English (A-61) | - | - |
| Faction | one of the roster's four groups: Village, Werewolf, Independent, Special, shown in Vietnamese as Đặc Biệt (`VILLAGE`, `WEREWOLF`, `INDEPENDENT`, `SPECIAL`); each has one palette color, which is the role's color | team | - |
| Role deck | a shuffled copy of the registry used for dealing | pool | - |
| Deal | give the next role in the deck to the next participant | assign | - |
| Reshuffle | build and shuffle a new deck when a participant still needs a role and the deck is empty | - | - |
| Lane | the runner's index in participant order (0-199), a data index only. It never feeds a draw and is never read to pick a winner (BR-06, R-001). It is not a drawn strip on screen | track, track row | FORK resolved: version 2 drew one strip per lane; the Tốp đầu arena does not (Virgo's decision 2). Version 5 keeps "lane" for the index and names the drawn row "track row" |
| Track row | the horizontal row of the race view a drawn character runs in, with its floating name tag. A runner keeps one track row for the whole race, derived from its lane by a fixed rule the design step chooses. Render-only: no engine code reads it, and it never affects movement, ranking, the camera's choice of who is drawn, or the winner (FR-16, A-143) | lane | FORK resolved in version 5 (Virgo 2026-12-10: "runners run in separate lanes") |
| Depth slot | Superseded in version 5 by track row. Was: the fixed vertical offset and draw order a runner got from its lane | - | - |
| Camera view | a fixed span of course distance around the followed runner, who sits at 35-45% of the race-area width (A-74, A-153); it follows the leader by default (FR-27), pans smoothly (A-160) and draws at most 10 characters | - | - |
| Lead pack | the up to 10 highest-ranked runners within the camera view's span (ties by lane order); while a selected runner is followed and not already among them, it replaces the lowest-ranked one, so never more than 10 (FR-17). They are the only runners drawn as characters, each in its track row with a floating name tag. Other runners appear only on the progress bar | - | - |
| Followed runner | the runner the camera keeps at 35-45% of the race-area width: the leader by default, or a runner the host selected through find (FR-26, FR-27) | selected runner (allowed in strings: "Người chơi đã chọn") | - |
| Floating name tag | the participant name drawn above a drawn character, in HTML over the canvas (R-010, FR-52) | caption | - |
| Course strip | Renamed in version 5: progress bar | minimap | - |
| Progress bar | the always-visible track line that places every runner by distance covered, with the leader marked, the camera view as a translucent window and the leader's progress as a percentage (FR-25) | course strip, minimap | - |
| Race area | the part of the screen that shows the race view (characters, track, scenery), without the top bar, leaderboard and control band (NFR-18) | - | - |
| Flow state | one of the ten steps of the race flow (Rules to Results), or Cancelled after a stop, the host and room see; it is an app state laid over one engine state (D19, A-137) | screen | - |
| Rules card | the short how-it-works card before Setup (FR-53) | - | - |
| Rule options | the fixed host-set options chosen in Setup before a race: the clock preset and Show Rules card (FR-54). They never change during a race and never affect odds. Pacing and the three prize places are fixed, not options | dynamic rules | Virgo's "dynamic rules", 2026-12-10, row 8 |
| Start line | the Ready view: every drawn character standing in its track row at the start (FR-55) | - | - |
| Countdown restart | the host control in START_COUNTDOWN that returns to the start line with the same seed and deal (FR-56) | false start (as a control name), re-roll | Virgo's "False start" edge |
| FinalStretch | the drama beat at the end of RACING, started by D20-2; presentation only (FR-57) | - | - |
| Verification | the 2 to 3 s beat after the runners stop that shows the recorded crossing or states the random pick; the "referee" speaks here (FR-58) | photo finish (allowed in strings), referee | Virgo 2026-12-10, row 9 |
| Podium | the three prize places (fewer only with fewer than 3 runners) with confetti, after Verification (FR-59, FR-68); not a host option | - | - |
| Final results | the full final ranking after the Podium (FR-60); "Kết quả chung cuộc" / "Final results" | official results | Virgo 2026-12-10, row 11; R-002 |
| Standings at stop | the positions held when a stop was confirmed, shown after Cancelled and marked as not a result (FR-40) | results | - |
| Step | one fixed 1/60 s simulation step (A-16); every movement and winner decision happens per step | tick, frame | - |
| T | the race clock expiry in simulation time: race time 0 plus the race clock seconds, which is step 60 × clock seconds; always on a step boundary | - | - |
| Finish crossing | the moment a runner's position reaches the finish line, timed within the step | - | - |
| Winner | the one participant the race announces | champion | - |
| Timeout pick | a uniform random pick from the seed when the race clock reaches T: for place 1 from all runners when nobody crossed, and for each place still open from the runners not yet placed (FR-19, FR-68, D20-3) | fallback winner | - |
| Place | one of the three prizes, 1st, 2nd and 3rd, filled by real crossings in order, then by timeout picks for any place still open at T (FR-68) | prize position | - |
| DNF | did not finish: a runner who has not crossed when the race ended, at T or by Skip to results (FR-67, FR-70); shown as "Chưa về đích" / "DNF" | - | - |
| Clock preset | one of the six race clock lengths the host picks: 30, 60, 90, 120, 180, 300 s (FR-01) | - | - |
| Expected finish window | 85% to 95% of the chosen preset, where pacing aims the first finish; shown in Setup (FR-66) | - | - |
| Finished count | the "finished n / N" count shown in the Finishing step (FR-65) | - | - |
| Seed | the number that fixes every random draw of a race; always passed in by the caller, never drawn by the engine | - | - |
| Asset manifest | the central map from role id to sprite set and portrait files | - | - |
| Art cell | the fixed 128x128 px frame every character animation is drawn in (A-63) | - | - |
| Sprite set | one role's idle, run (8 frames), victory and defeat animations in art cells | card art | - |
| Portrait | the still image of a role on Reveal and Winner: Virgo's card image for the role once supplied, otherwise the placeholder portrait (FR-36) | - | - |
| Final rankings | the order shown in Final results: places 1 to 3 (a place filled at random tagged as a random pick), then the other runners who crossed by crossing time, then DNF runners by distance covered when the race ended (A-14, A-163, FR-60) | results, official results | - |
| Deal the roles | the Setup control that confirms the setup and deals (spec's Setup "Start Race") | Start, Start Race | FORK resolved (MV-07, Virgo's decision 7) |
| Start the race | the READY control that starts the start countdown | Start Race | resolved (decision 7) |
| Race again | rerun with the same participants and roles, new seed, back to the start line (spec's "Restart Race"; FR-23) | replay, Restart Race | resolved (decision 7) |
| New race | back to the Rules card (or Setup when the card is off) with names, clock and rule options kept (FR-24) | reset | - |
| Stop race | the guarded control that ends a race in START_COUNTDOWN or RACING with no winner and leads to Cancelled, then the standings at stop (FR-39, FR-40). Vietnamese label "Dừng đua" | abort, cancel | - |
| Cancelled | the flow state after a confirmed stop: "race stopped, no winner" (FR-40) | aborted | - |
| Interface language | Vietnamese or English, switched by the host (FR-45) | locale | - |
| String table | the single source of every interface string, keyed by id, with a Vietnamese and an English text per key (FR-46) | - | - |

### D6 Requirements Register

Functional requirements (EARS). Source column cites the spec section, Virgo's decision of 2026-12-07 (handoff.md, "V-n", numbered as in its table; distinct from deliverables D1 to D20), a validation finding (MV-nn) or an assumption. "Code points" means Unicode code points after trimming and NFC normalization.

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| FR-01 | THE SYSTEM SHALL offer the race clock as a choice of six presets, 30, 60, 90, 120, 180 and 300 s, with 60 s as the default | FR | spec §4, V-8; v5: Virgo 2026-12-10 (handoff.md) row 13 ("Presets 30/60/90/120/180/300 s"), A-07 | G-01 |
| FR-02 | IF Setup receives a race clock that is not one of the FR-01 presets, THE SYSTEM SHALL disable Deal the roles and show the presets | FR | spec §4; v5: free entry removed by Virgo 2026-12-10 (handoff.md) row 13; the digit and range checks of version 4 are superseded | G-01 |
| FR-03 | WHEN the host types or pastes names, THE SYSTEM SHALL treat each non-blank line, trimmed, as one participant in line order and update the count and preview within 200 ms | FR | spec §3, §4, A-31 | G-01 |
| FR-04 | IF a line is blank or whitespace only, THE SYSTEM SHALL skip it and not count it | FR | spec §3, A-08 | G-01 |
| FR-05 | IF two names are equal after trimming, Unicode NFC normalization and case folding, THE SYSTEM SHALL disable Deal the roles and mark every duplicate line | FR | spec §3, A-08, V-7 | G-01 |
| FR-06 | IF a name is longer than 40 code points, THE SYSTEM SHALL disable Deal the roles and mark the line | FR | A-09, MV-04 | G-04 |
| FR-07 | IF the participant count is 0 or above 200, THE SYSTEM SHALL disable Deal the roles and show the count against the limit of 200 | FR | spec §3, §4, V-7 | G-01 |
| FR-08 | WHEN the host selects Deal the roles with a valid setup, THE SYSTEM SHALL validate the active role registry by FR-09 and, only if it passes, take the race seed from the caller and enter ROLE_SHUFFLING; IF it fails, THE SYSTEM SHALL stay in SETUP | FR | spec §4B, §7, V-7, MV-01 | G-01 |
| FR-09 | IF the role registry is empty, or any entry has a missing or blank `id`, a duplicate `id`, a missing or blank `name_vi` or `name_en`, a `name_vi` or `name_en` longer than 32 code points, a `name_vi` or `name_en` equal to another entry's after case folding, a `faction` that is not exactly one of `VILLAGE`, `WEREWOLF`, `INDEPENDENT`, `SPECIAL` (case-sensitive), or a `color` that is not `#` plus 6 hex digits (either case), THE SYSTEM SHALL reject the registry with one error per broken rule, each naming the role ids, all in one report. A role color different from its faction's palette color is not checked | FR | spec §14, A-53, Brief A-57, MV-04, MV-05, MV-06, A-70 | G-03, G-07 |
| FR-10 | WHEN dealing starts, THE SYSTEM SHALL shuffle the deck with an unbiased Fisher-Yates shuffle driven by the race seed | FR | spec §3, §8 | G-03 |
| FR-11 | WHEN dealing, THE SYSTEM SHALL give exactly one role to each participant in participant order, and WHEN a participant still needs a role and the deck is empty, THE SYSTEM SHALL reshuffle the full registry into a new deck and continue | FR | spec §3, MV-16 | G-03 |
| FR-12 | WHEN dealing completes, THE SYSTEM SHALL enter CHARACTER_REVEAL (the Assembly step) and show every participant's name, role name and portrait (or the FR-36 placeholder portrait), and WHEN the reveal screen has shown every participant, THE SYSTEM SHALL enter READY and offer To the start line (FR-55) | FR | spec §4B, MV-08, Brief A-39; v5: Virgo 2026-12-10 (handoff.md) row 1, A-139 | G-01 |
| FR-13 | WHEN the host selects Start the race on the start line in READY, THE SYSTEM SHALL run a 3 s start countdown (START_COUNTDOWN) timed on the wall clock from the press, whatever the frame rate, then enter RACING with race time 0 at the press plus 3 s and start the race clock | FR | spec §7, A-06, V-7, MV-19; v5: start line FR-55 | G-01 |
| FR-14 | IF Start the race is selected again, or a race start is requested in any state other than READY, THE SYSTEM SHALL ignore it | FR | spec §7, MV-07 | G-02 |
| FR-15 | WHILE RACING, THE SYSTEM SHALL advance every runner each simulation step with speed variation drawn from the race seed, with no input from role, name or lane index | FR | spec §3, §8, §14 | G-03 |
| FR-16 | WHILE READY on the start line, START_COUNTDOWN, RACING or FINISHED, THE SYSTEM SHALL draw each drawn character in its own track row, fixed for the whole race and derived from its lane by one fixed rule, facing the finish line, and SHALL NOT let the track row affect movement, ranking, the set of drawn characters or the winner | FR | spec §4C, V-2; v5: Virgo 2026-12-10 (handoff.md) ("runners run in separate lanes"), A-143; replaces the depth slot of A-15 | G-04 |
| FR-17 | WHILE RACING, THE SYSTEM SHALL show the race clock (FR-51), the race status, exactly one leaderboard of the top 10, the progress bar (FR-25) and a camera view that draws at most 10 characters, the lead pack (A-74), each in its track row with a floating name tag (FR-52), and SHALL NOT show any second list of participant names or ranks | FR | spec §4C, V-2, A-14, A-65; v5: review P0 "remove duplicate leaderboard information", Virgo 2026-12-10 (handoff.md) | G-04 |
| FR-18 | WHEN the first finish crossing of a race occurs, THE SYSTEM SHALL decide the winner by D20-1, record it, and keep the race running by FR-67 | FR | spec §3, §8; v5: Virgo 2026-12-10 (handoff.md) row 12 | G-02 |
| FR-19 | WHEN the race clock reaches T with no finish crossing at or before T, THE SYSTEM SHALL pick exactly one winner uniformly at random from all runners using the race seed, as place 1 of FR-68, and enter FINISHED | FR | spec §3, §8, A-13, MV-13; v5: Virgo 2026-12-10 (handoff.md) row 14 ("Fair random pick") | G-02 |
| FR-20 | IF a winner is already recorded for the race, THE SYSTEM SHALL reject any further winner declaration | FR | spec §3, §7 | G-02 |
| FR-21 | WHEN FINISHED is entered, THE SYSTEM SHALL stop every runner still running (the end of the Finishing step), and WHEN all runners have stopped, THE SYSTEM SHALL enter WINNER_CELEBRATION and show Verification (FR-58) | FR | spec §4D, §7, MV-08, Brief A-39; v5 flow, A-137 | G-02 |
| FR-22 | WHILE WINNER_CELEBRATION, THE SYSTEM SHALL show Verification (FR-58), then the Podium (FR-59), then Final results (FR-60), so that together they show the winner's name, role name, large sprite with victory animation, confetti, how the winner was decided (finish crossing with its time, or timeout pick) and the final rankings | FR | spec §4D, A-14; v5: Virgo 2026-12-10 (handoff.md) rows 3, 4 | G-02 |
| FR-23 | WHEN the host selects Race again on the Podium or Final results in WINNER_CELEBRATION, THE SYSTEM SHALL return to READY on the start line (FR-55) with the same participants and roles and a new seed passed in by the caller, without a page reload | FR | spec §4D, A-12, V-7, MV-09; v5: A-149 | G-05 |
| FR-24 | WHEN the host selects New race on the start line in READY, on the Podium or Final results in WINNER_CELEBRATION, or on the standings at stop (FR-40), THE SYSTEM SHALL show the Rules card (FR-53), or Setup when that option is off, with the previous clock, names and rule options prefilled, without a page reload | FR | spec §4D, §7, A-12, V-7; v5: diagram edge "Results → Rules: New race", A-149 | G-05 |
| FR-25 | WHILE READY on the start line, START_COUNTDOWN or RACING, THE SYSTEM SHALL show all runners at once on a progress bar: a visible track line that places each runner by distance covered, the leader's marker highlighted, the followed runner marked, the camera view's span as a translucent window, and the leader's progress as a whole percentage of the track | FR | spec §10, V-2, A-05; v5: review P1 "redesign the minimap and race progress indicator" | G-04 |
| FR-26 | WHEN the host searches a name during CHARACTER_REVEAL, READY or RACING, THE SYSTEM SHALL match it by A-66; WHEN exactly one runner matches, THE SYSTEM SHALL pin it on the progress bar and, in RACING, make it the followed runner for 3 s (in CHARACTER_REVEAL or READY, scroll to and highlight its reveal card for 3 s); WHEN several match, THE SYSTEM SHALL list up to 10 of them to choose from; WHEN none matches, THE SYSTEM SHALL say the name was not found | FR | V-2, A-32, A-66, MV-20; v5: camera follows instead of cutting (A-160) | G-04 |
| FR-27 | WHILE RACING, THE SYSTEM SHALL keep the followed runner, the leader by default, at 35% to 45% of the race-area width, moving the camera by a smooth pan of at most 400 ms when the followed runner changes (a cut under `prefers-reduced-motion`), and WHEN a 3 s find (FR-26) ends or the host selects Follow the leader, THE SYSTEM SHALL make the leader the followed runner again | FR | spec §4C, V-2, A-67; v5: review P0 "improve camera positioning and tracking", A-153, A-160 | G-04 |
| FR-28 | THE SYSTEM SHALL provide a fullscreen toggle, a mute toggle and an interface language toggle on every screen | FR | spec §5, §9, V-6 | G-01, G-08 |
| FR-29 | WHERE sound is on, THE SYSTEM SHALL play the start countdown, race start, running, crowd, finish and fanfare cues at the matching events | FR | spec §9 | G-04 |
| FR-30 | THE SYSTEM SHALL load roles from the registry file and sprites through the asset manifest by role id, so that adding a role needs no engine code change | FR | spec §2, §14 | G-06 |
| FR-31 | IF a role has no valid sprite set in the asset manifest (FR-49), THE SYSTEM SHALL use the generic placeholder sprite set, tinted with the role's faction color, for all four animations, so FR-22 and FR-50 play its idle, run, victory and defeat as for any role | FR | A-03, V-4 | G-06 |
| FR-32 | THE SYSTEM SHALL load role art only through the asset manifest, and SHALL load no image path given anywhere else (registry or role file) | FR | spec §2, A-03 | G-06 |
| FR-33 | WHERE a debug seed is supplied, THE SYSTEM SHALL use it for the deal and the first race, and the app SHALL derive each Race again seed from the previous race seed by the fixed rule of A-69 and pass it to the engine, so the whole session reproduces; the engine SHALL draw no seed of its own | FR | spec §8, MV-11, A-69 | G-02 |
| FR-34 | THE SYSTEM SHALL scale every runner's base speed by one factor, derived only from the race clock and the runner count, so that the expected first finish lands at 90% of the race clock; the host SHALL NOT be able to change or switch off this pacing | FR | Engine change. A-04; v5: Virgo 2026-12-10 (handoff.md) rows 12, 15 ("Fixed 90% ±5%"), replacing 85% and the build setting; A-162 | G-04 |
| FR-35 | THE SYSTEM SHALL show a role name of up to 32 code points, in either language, in full, wrapping to at most two lines and never truncated, on the reveal screen (FR-12), the celebration screen (FR-22), and any other place where a requirement puts a role name | FR | spec §14, A-53, V-6 | G-07 |
| FR-36 | IF the asset manifest maps no portrait for a role (Virgo's card image not yet supplied), THE SYSTEM SHALL show a placeholder portrait filled with the role's faction color and labelled with its role name and faction name | FR | A-03, V-10 | G-07 |
| FR-37 | WHILE any dealt role uses a placeholder runner or portrait, THE SYSTEM SHALL show a "placeholder art" badge on the reveal screen | FR | A-03, R-03 | G-06 |
| FR-38 | THE SYSTEM SHALL credit the role set on the setup screen, in the active language, as "Ma Sói: The Grand Grimoire", an original unofficial roster inspired by Ultimate Deluxe, and SHALL NOT describe any role as official or as part of the Ultimate Deluxe edition in either language | FR | C-03, A-02, V-6 | - (constraint C-03, NG-04) |
| FR-39 | WHILE START_COUNTDOWN, or RACING with no winner recorded (FinalStretch included), THE SYSTEM SHALL offer a Stop race control ("Dừng đua"), and WHEN the host selects it, THE SYSTEM SHALL ask for confirmation (A-60) while the start countdown and race keep running unchanged | FR | V-1, A-60, A-71; v5: Virgo 2026-12-10, row 18 ("Until the winner crosses"); Virgo 2026-12-10 (handoff.md) row 6 ("Keep the dialog"), A-150 | G-05 |
| FR-40 | WHEN the host confirms Stop race and no winner is recorded, THE SYSTEM SHALL end the race with no winner, show Cancelled ("race stopped, no winner"), then show the standings at stop, taken from the last snapshot before the stop (A-142) and marked as not a result, with New race as the way on | FR | V-1, BR-08; v5: diagram edges "Racing → Cancelled → Results", Virgo 2026-12-10 (handoff.md) row 4 | G-05 |
| FR-41 | IF a winner is recorded before the host confirms Stop race, THE SYSTEM SHALL discard the stop request, close the confirmation and let the race run on to FINISHED (FR-67) | FR | V-1, FR-20, BR-08; v5: race runs on, FR-67; Virgo 2026-12-10, row 18 ("Until the winner crosses") | G-02 |
| FR-42 | WHEN the page is loaded, reloaded or reopened, THE SYSTEM SHALL show the Rules card with the rule options at their defaults, then SETUP with an empty name list and the default clock, holding nothing from an earlier session | FR | A-11, MV-10; v5: Rules card, FR-53, A-152 | G-05 |
| FR-43 | WHEN the app loads, THE SYSTEM SHALL validate the role registry by FR-09, and IF it fails, THE SYSTEM SHALL show that the game cannot start, list the faulty entries for the maintainer and keep Deal the roles disabled | FR | MV-02 | G-06 |
| FR-44 | IF the role registry file cannot be fetched, is not valid JSON or has no `roles` list, THE SYSTEM SHALL show that role data is unavailable and keep Deal the roles disabled | FR | MV-03 | G-06 |
| FR-45 | WHEN the host switches the interface language, THE SYSTEM SHALL show every interface string and every role name in the chosen language within 200 ms, without changing the game state, the names entered or the race in progress | FR | V-6, A-61 | G-08 |
| FR-46 | THE SYSTEM SHALL take every interface string from one string table holding a Vietnamese and an English text per key, SHALL mark the page language and every role name with its language, and the build SHALL fail when a key lacks either text | FR | V-6, A-61, design review M3 | G-08 |
| FR-47 | THE SYSTEM SHALL show a participant name of up to 40 code points in full on at most two lines on reveal cards, the Podium and Final results; in single-line lists (leaderboard, standings) it SHALL first shrink the name down to the NFR-10 floor and only then wrap it to a second line, never shortening it, and SHALL show the full name in the find result. Floating name tags are the one exception: they shorten by FR-52 | FR | FR-06, design review H5, E-10; v5: A-145 | G-04, G-07 |
| FR-48 | WHILE CHARACTER_REVEAL or READY, THE SYSTEM SHALL group participants by the four factions with a count per faction (the faction distribution of the existing shuffled deal), sort them by name within each group, offer the find field of FR-26, and state the number of roles dealt twice only when a reshuffle happened | FR | spec §4B, design review H4, E-09, Story 1.1; v5: Virgo 2026-12-10 (handoff.md) row 10 ("Nothing new") | G-01, G-07 |
| FR-49 | THE SYSTEM SHALL accept a role's sprite set from the asset manifest only if its idle, run, victory and defeat animations are in 128x128 px art cells with the feet on the baseline at y = 120 and a bottom-centre anchor, and each of the four animations has exactly 8 frames; IF a set breaks this, THE SYSTEM SHALL treat the role as having no sprite set (FR-31) and log the role id | FR | V-3, V-4, V-5, A-63, design review E-03; 8 frames for every animation, Virgo 2026-12-08 | G-06 |
| FR-50 | THE SYSTEM SHALL play each role's idle animation while runners wait on the start line in READY and during START_COUNTDOWN and its run animation while RACING; WHEN the winner crosses, THE SYSTEM SHALL play the victory animation for the winner; WHEN any other runner crosses, its idle animation; and WHEN FINISHED is entered, the defeat animation for every drawn character that has not crossed | FR | V-5, A-64; v5: start line FR-55, race runs on FR-67 | G-04 |
| FR-51 | THE SYSTEM SHALL show the race clock as time remaining, in whole seconds rounded up as m:ss and labelled "Thời gian còn lại" / "Time left": at the chosen preset on the start line and in START_COUNTDOWN, counting down to 0:00 through RACING (FinalStretch and Finishing included), and never as elapsed time; WHEN it reaches 0:00, THE SYSTEM SHALL end the race by FR-67 and fill any open place by FR-68 | FR | NFR-03, FR-19, built overlay (WI-02 FE-1 "Clock"); Virgo's note of 2026-12-10 "the clock time is countdown"; microcopy row 1 | G-02, G-04 |
| FR-52 | WHILE a character is drawn (start line, START_COUNTDOWN, RACING, FINISHED), THE SYSTEM SHALL draw its participant name as a floating name tag in HTML over the canvas, showing at most 18 code points and then "…"; IF two visible tags would overlap, THE SYSTEM SHALL hide the tag of the lower-ranked runner, and SHALL never hide the leader's or the followed runner's tag; THE SYSTEM SHALL mark the followed runner with a marker that is not colour alone | FR | review P0 "fix character overlap and add player names"; Virgo 2026-12-10 (handoff.md) ("every runner gets a floating name tag"); R-010; A-144 to A-146 | G-04 |
| FR-53 | WHEN the page loads or the host selects New race, and the Show Rules card option is on, THE SYSTEM SHALL show the Rules card, which states in the active language that a role changes looks only, that the first runner over the finish line wins, and that if the clock reaches zero first one runner is picked at random with an equal chance for every runner; WHEN the host selects Continue, THE SYSTEM SHALL show Setup; IF the option is off, THE SYSTEM SHALL show Setup directly | FR | Virgo 2026-12-10 (handoff.md) row 1 ("Rules"), row 8; FR-38, R-002 (no text calls a role official); A-138 | G-01, G-03 |
| FR-54 | WHILE SETUP, THE SYSTEM SHALL offer the rule options: the race clock preset (FR-01) and Show Rules card (on or off, default on); it SHALL keep them in memory for the session across Race again and New race, and SHALL NOT let any option change from Start the race until Final results or the standings at stop. Pacing (FR-34) and the three prize places (FR-68) are fixed and are not options | FR | Virgo 2026-12-10 (handoff.md) rows 8, 10, 13, 15, 17; A-152 | G-01 |
| FR-55 | WHEN the host selects To the start line ("Ra vạch xuất phát") on the Reveal in READY, or Race again leads to READY, THE SYSTEM SHALL show the start line: every drawn character idle in its track row on the start line with its name tag, the progress bar, the race clock at its full value, Start the race enabled and focused, and New race | FR | Virgo 2026-12-10 (handoff.md) row 1 ("Ready = runners lined up in their lanes on the start line; the host presses Start"); A-139 | G-01 |
| FR-56 | WHILE START_COUNTDOWN, THE SYSTEM SHALL offer a Restart countdown control; WHEN the host selects it and the race has not reached race time 0 at the press time, THE SYSTEM SHALL return to the start line in READY with the same participants, roles, clock and seed, show no stop notice and name no runner; IF the race has reached race time 0 at the press time, THE SYSTEM SHALL ignore the control | FR | Virgo 2026-12-10 (handoff.md) row 2 ("Host restarts countdown"); diagram edge "Countdown → Assembly: False start"; A-140; BR-08 | G-03, G-05 |
| FR-57 | WHEN D20-2 first returns "start" during RACING, THE SYSTEM SHALL enter FinalStretch: tighten the camera on the lead pack and show the race clock enlarged; FinalStretch SHALL start at most once per race, SHALL end when the winner is recorded, and SHALL change no runner's movement, the clock or the winner rule | FR | Virgo 2026-12-10 (handoff.md) row 3; Virgo's clock note (trigger reads the remaining time); D20-2; A-147; music cue is Epic-5 | G-04 |
| FR-58 | WHEN WINNER_CELEBRATION is entered, THE SYSTEM SHALL show Verification (the referee's beat) for 2.5 s: for a finish, a still drawn from the engine's recorded positions at the winner's deciding step (FR-69), never from smoothed screen positions, with the finish line and the winner's crossing time to 0.01 s; for each of places 1 to 3, its crossing time, or the plain statement that the place was picked at random with an equal chance among the {m} runners not yet placed when time ran out; Verification SHALL re-decide nothing | FR | Virgo 2026-12-10 (handoff.md) rows 3, 9, 14, 16; R-001; A-148 | G-02, G-03 |
| FR-59 | WHEN Verification ends, THE SYSTEM SHALL show the Podium with places 1, 2 and 3 (as many as there are runners when fewer than 3): each with name, role name and its crossing time or a "random pick" tag; place 1 with the large victory sprite and confetti | FR | Virgo 2026-12-10 (handoff.md) rows 4, 16, 17; FR-68; BR-10 | G-02, G-07 |
| FR-60 | WHEN the host selects Final results ("Kết quả chung cuộc") on the Podium, THE SYSTEM SHALL show the full final rankings titled "Kết quả chung cuộc" / "Final results": places 1 to 3 as on the Podium, then every other runner who crossed, by crossing time with the time, then every DNF runner by distance covered when the race ended, tagged "Chưa về đích" / "DNF", with Race again and New race; THE SYSTEM SHALL NOT call any result official ("chính thức") in either language | FR | Virgo 2026-12-10 (handoff.md) rows 4, 11, 12; R-002; A-14 amended; A-151, A-163 | G-02, G-05 |
| FR-61 | WHILE RACING, WHEN the order of the top 10 changes, THE SYSTEM SHALL animate the leaderboard rows to their new places within 300 ms, and WHEN the leader changes, THE SYSTEM SHALL announce the new leader in a banner and a polite live region, at most once every 3 s; under `prefers-reduced-motion` rows move without animation | FR | review P2 "animate ranking changes and race events"; A-157 | G-04 |
| FR-62 | WHILE the start line, START_COUNTDOWN or RACING shows, THE SYSTEM SHALL draw original code-drawn pixel-art scenery: a textured track with lane markings, distance markers at every 10% of the track, a visible finish line and at least two parallax layers that scroll with the camera; the scenery SHALL change nothing in the race | FR | review P1 "add pixel-art scenery and track textures"; C-02, R-005, R-013; A-155 | G-04 |
| FR-63 | THE SYSTEM SHALL set every interface text in one of two type styles, a display style for the logo, race clock, countdown, announcements and winner and a UI style for everything else, SHALL draw every control icon from one icon set at one stroke weight, and SHALL use the yellow accent only for active states, the followed runner and key information (race clock, leader, winner) | FR | review P2 "standardize typography and iconography", palette notes; A-156; SR-3 | G-04, G-08 |
| FR-64 | THE SYSTEM SHALL use the nine accepted Vietnamese strings of the microcopy table in A-158, with the English strings listed there, in every place the replaced strings appear | FR | Virgo 2026-12-10 (handoff.md) row 5 ("Accept all 9"); FR-46 | G-08 |
| FR-65 | WHILE RACING after the winner is recorded (the Finishing step), THE SYSTEM SHALL show a winner card (name, role name, crossing time) and a "finished n / N" count ("Đã về đích n / N") that rises with each crossing, while the other runners keep running and the clock keeps counting down | FR | Virgo 2026-12-10 (handoff.md) row 12 and the flowchart | G-02, G-04 |
| FR-66 | WHILE SETUP, THE SYSTEM SHALL show the expected first-finish window for the chosen clock preset as 85% to 95% of it, in whole seconds (for 180 s: 153 to 171 s) | FR | Virgo 2026-12-10 (handoff.md) row 15 | G-01 |
| FR-67 | WHEN the winner is recorded, THE SYSTEM SHALL keep advancing every runner who has not crossed, record each later crossing time and its finishing order, and enter FINISHED when every runner has crossed or the race clock reaches T, whichever comes first; THE SYSTEM SHALL mark every runner who has not crossed at T as DNF | FR | Engine change. Virgo 2026-12-10 (handoff.md) row 12 ("the race runs on after the first crossing"); R-003 | G-02 |
| FR-68 | WHEN the race enters FINISHED, THE SYSTEM SHALL fill places 1 to P, P being 3 or the runner count if smaller, from finish crossings in crossing order, and IF fewer runners crossed than P, THE SYSTEM SHALL fill each open place, in place order, with one runner picked uniformly at random from the runners not yet placed, using the race seed and nothing else | FR | Engine change. Virgo 2026-12-10 (handoff.md) rows 16, 17; BR-04, BR-10; R-001, R-003; draw order A-141 | G-02, G-03 |
| FR-69 | WHEN the winner is recorded, THE SYSTEM SHALL keep every runner's position at the deciding step and the winner's crossing time, and SHALL return them in the snapshot until the next race, so that Verification shows the recorded crossing; WHILE RACING after the winner, the snapshot SHALL keep counting the remaining time down and SHALL carry the number of runners who have crossed | FR | Engine change. FR-58; shaping brief for WI-20261210-01 (2026-12-10), item 6: no smoothed positions | G-02, G-03 |
| FR-70 | WHILE RACING after all P places are decided by finish crossings and at least one runner is still running, THE SYSTEM SHALL offer a Skip to results control, and WHEN the host selects it, THE SYSTEM SHALL simulate up to the press time, end the race, mark every runner who has not crossed as DNF and enter FINISHED, without changing any place or crossing time and without drawing randomness | FR | Engine change. Virgo's answers of 2026-12-10 (handoff.md, "Requirements version 5 open questions"), Q-24 ("Yes, after 3rd place"); BR-10; R-001, R-003; A-150 | G-02, G-05 |

Business rules:

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| BR-01 | A role decides appearance only; it never changes speed, movement or winning chance | BR | spec §8, §14 | G-03 |
| BR-02 | A race that is not stopped by the host has exactly one winner, place 1, and P = min(3, runners) placed runners; a stopped race has none | BR | spec §3, §8, V-1; v5: Virgo 2026-12-10 (handoff.md) row 17 | G-02 |
| BR-03 | The earliest finish crossing wins; each later crossing takes the next open place. Ties inside a step break on interpolated crossing time, then a seeded draw (→ D20-1, D20-3) | BR | spec §8, A-13; v5: places 2 and 3 | G-02 |
| BR-04 | If the race clock expires with no crossing at or before T, one runner is picked uniformly from all runners as the winner; any place still open at T goes, in place order, to a runner picked uniformly from those not yet placed (→ D20-1, D20-3) | BR | spec §3, §8; v5: Virgo 2026-12-10 (handoff.md) rows 14, 16 | G-02 |
| BR-05 | Duplicate roles are allowed only after a reshuffle; within one deck each role appears once | BR | spec §3 | G-03 |
| BR-06 | Participant names and lane index never feed any random draw | BR | spec §8 | G-03 |
| BR-07 | A host command is accepted only in the states the command table in D19 lists; in any other state it is ignored and changes nothing | BR | MV-09, Brief FAQ Q-03; v5: table extended with To the start line, Restart countdown, Final results | G-02, G-05 |
| BR-08 | Stop race never changes the seed, the deal, any runner's movement or the winner rule; it can only end a race before a winner is recorded, and then no winner is recorded or shown. The next race after a stop starts from SETUP with a new deal and a new seed. A countdown restart (FR-56) is not a stop: it keeps the seed and the deal, and because no movement is drawn before race time 0, the restarted race is draw for draw the race that would have run | BR | V-1, constraint "fairness" in CLAUDE.md; v5: Virgo 2026-12-10 (handoff.md) row 2, A-140 | G-02, G-03 |
| BR-09 | Flow states, rule options, track rows, name tags, the camera, FinalStretch, Verification and the Podium are presentation or host settings: none reads role, name, lane or track row to pick a winner or a place, none draws randomness or reads time inside the engine, and none changes the seed, the deal, movement or the places (R-001, R-003). Pacing (FR-34) scales every runner by the same factor | BR | Virgo 2026-12-10 (handoff.md) rows 8, 9, 12; R-001, R-003 | G-03 |
| BR-10 | Places 2 and 3 are real finish crossings in crossing order; a place is a random pick only when time ran out before enough runners crossed, and then only from the runners not yet placed. No place is ever drawn while a runner could still cross for it, and the winner is never chosen before the race | BR | Virgo 2026-12-10 (handoff.md) rows 12, 16, 17 | G-02, G-03 |

Non-functional requirements:

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| NFR-01 | With 200 runners on the reference desktop (A-10), median frame rate ≥ 55 fps and 1% low ≥ 45 fps over a 60 s race; re-measured with the version 5 race screen (track rows, floating name tags, scenery, progress bar) in Task 6.a | NFR | need spec §4C, §10; target A-22; v5: A-161 | G-04 |
| NFR-02 | With 200 runners on the reference phone (A-18), median frame rate ≥ 30 fps; re-measured with the version 5 race screen in Task 6.a when a phone is available | NFR | need spec §10; device A-18; target A-23; v5: A-161 | G-04 |
| NFR-03 | Race clock expiry is decided at simulation time T exactly (T = clock seconds × 60 steps after race time 0); the clock display is within 100 ms of wall clock on every rendered frame; with frame gaps up to 500 ms, the winner is announced on the first frame at or after the deciding step; after a hidden tab, the winner is decided in simulation time against T (A-34) | NFR | need spec §10; MV-12, Brief A-44, A-24 | G-02 |
| NFR-04 | Exactly one winner and exactly min(3, runners) placed runners in 100% of 10,000 seeded simulated races that are not stopped, spread over 1-200 runners and the six clock presets | NFR | rule spec §8, §11; sample A-27; V-8; v5: presets, places | G-02 |
| NFR-05 | Over 100,000 simulated 8-runner races at the 30 s preset with pacing on, counts per lane and per role for the winner and for each of places 2 and 3 pass a chi-square uniformity test at p > 0.01; the track row is derived from the lane alone, so the lane test covers it | NFR | rule spec §8, §11; thresholds A-27; v5: places 2 and 3, A-164 | G-03 |
| NFR-06 | Over 100,000 shuffles each of an 8-role deck and of the 195-role registry deck, position counts pass a chi-square uniformity test at p > 0.01 | NFR | rule spec §3, §11; thresholds A-27 | G-03 |
| NFR-07 | From pasted list to race running takes ≤ 5 host actions and the screens add ≤ 10 s of waiting (reveal plus start countdown) | NFR | need spec §13; targets A-21; v5: A-139 | G-01 |
| NFR-08 | Race again reaches the start line in READY in ≤ 1 s, and JS heap after 20 consecutive Race again cycles is within 10% of heap after the tenth (WI-02 and WI-03 as built) | NFR | need spec §7, §13; targets A-25; v5: start line | G-05 |
| NFR-09 | UI text contrast ≥ 4.5:1 (WCAG 2.2 AA); race clock digits ≥ 48 px tall at 1920x1080 | NFR | need spec §5; targets A-28 | G-04 |
| NFR-10 | Participant names in floating name tags, the leaderboard and the progress-bar pin are ≥ 12 px tall at 1920x1080 | NFR | need spec §4C; V-2, A-29; v5: tags replace captions | G-04 |
| NFR-11 | First load to an interactive setup screen ≤ 5 s on a 50 Mbps connection, with an initial download ≤ 15 MB that excludes character art (character art loads behind Setup, NFR-17) | NFR | A-17, A-26, A-68 | G-01 |
| NFR-12 | Runs in the latest 2 stable versions of Chrome, Edge, Firefox and Safari | NFR | A-33 | G-04 |
| NFR-13 | For each clock preset, over 10,000 seeded races per runner count: with 8 and with 200 runners, the first finish lands between 85% and 95% of the race clock in ≥ 90% of races; with 1 and with 7 runners, between 80% and 100% in ≥ 90% of races; in every case the median first finish lies between 88% and 92%. NFR-13 gates the engine merge (Task 6.b) | NFR | Virgo 2026-12-10 rows 12, 15 ("Fixed 90% ±5%") and 21 ("Target from 8 runners"); A-30 | G-04 |
| NFR-14 | In both languages, 0 interface strings are clipped, overflow their box or are cut with an ellipsis, checked on every screen state at 1280x720 and 1920x1080, with V060 (31 code points) as the role name and a 40-code-point participant name in the samples. The one exception is the deliberate shortening of floating name tags by FR-52 | NFR | V-6, A-61, design review E-10, M11; v5: A-145 | G-08 |
| NFR-15 | In the camera view each character's 128 px art cell (not the figure inside it) is drawn between 0.5x and 1.0x, i.e. 64 to 128 px tall on a 1280x720 stage, scaled with the stage (96 to 192 px at 1920x1080); the followed runner's cell is drawn at 1.0x | NFR | V-2, A-65, design review E-03; v5: floor 0.6x → 0.5x so up to 10 track rows fit, A-154 | G-04 |
| NFR-16 | A confirmed Stop race shows Cancelled in ≤ 1 s; New race from the standings at stop shows the Rules card or Setup with 100% of names and the clock kept; JS heap after 20 consecutive stop cycles is within 10% of heap after the tenth | NFR | V-1, A-25; v5: Cancelled | G-05 |
| NFR-17 | With art for all 195 roles in the manifest, the character art of a 200-runner deal is ready within 10 s of Deal the roles on a 50 Mbps connection when the app has been open on Setup for at least 30 s | NFR | A-68, design review E-08 | G-01, G-04 |
| NFR-18 | At 1280x720 and 1920x1080 during the start line, START_COUNTDOWN and RACING, the race area covers ≥ 75% of the viewport, the bottom control band is ≤ 10% of the viewport height, and exactly one list of ranked names is on screen | NFR | review "Recommended layout", P0 duplicate leaderboard, P1 bottom panel; SR-2; A-153 | G-04 |
| NFR-19 | Over 3 seeded 200-runner races at the 60 s preset at 1920x1080, in ≥ 95% of RACING frames no two drawn figures' bounding boxes overlap by more than 20% of the smaller box, and in no frame by more than 50% | NFR | review P0 "fix character overlap"; Virgo 2026-12-10 (handoff.md) (separate lanes); A-154 | G-04 |
| NFR-20 | In the same races, 0 frames show two visible name tags overlapping, and the leader's and the followed runner's tags are visible in 100% of RACING frames | NFR | FR-52; A-146 | G-04 |
| NFR-21 | In the same races, after the first 2 s of RACING and until the followed runner is within 10% of the finish, its figure centre is at 35% to 45% of the race-area width in ≥ 95% of frames; a change of followed runner completes its pan in ≤ 400 ms | NFR | review P0 camera ("35 to 45% of the viewport width"); A-153, A-160 | G-04 |
| NFR-22 | Scenery adds ≤ 1 MB to the initial download and ≤ 16 MB of texture memory, inside NFR-11's 15 MB and R-011's 64 MB phone texture budget | NFR | R-011; A-155 | G-04 |
| NFR-23 | Verification lasts 2.0 to 3.0 s, and the Podium shows within 5 s of the last runner stopping | NFR | Virgo 2026-12-10 (handoff.md) row 3 ("2 to 3 s"); A-148 | G-02 |
| NFR-24 | Over 100,000 seeded 8-runner races that end at T with no crossing, and 100,000 that end at T with exactly one crossing (a slowed test build, as WI-01 AC-FE-18), each randomly filled place picks each runner not yet placed with equal chance: per place, counts per lane and per role pass a chi-square uniformity test at p > 0.01; the track row is derived from the lane alone, so the lane test covers it | NFR | Virgo 2026-12-10 (handoff.md) row 16 ("Fair random picks"); R-001; A-27, A-164 | G-03 |

Constraints C-01 to C-06 are in D1.

**Build questions** (what a builder would otherwise guess), answered from sources or assumed: timer expiry and crossing in the same step (D20-1 rule 3); double Start the race (FR-14); commands in the wrong state (BR-07, D19 command table); stopping a race and a stop that races a finish (FR-39 to FR-41, BR-08); reload (FR-42); hidden tab (NFR-03, A-16, A-34: catch-up runs to T before any timeout pick); blank and duplicate lines (FR-04, FR-05); registry errors at load and at deal (FR-09, FR-43, FR-44); missing sprites and portraits (FR-31, FR-36, FR-49); long role and participant names (FR-35, FR-47); language switch mid-race (FR-45); deck size with 195 roles and 200 runners (Story 1.1: one reshuffle at most, exactly 5 roles repeat at 200); search with several or no matches (FR-26, A-66). Version 5 adds: which flow state shows over which engine state (D19 mapping, A-137); a false start (FR-56, A-140); a stop after the winner (FR-39, FR-41); fewer than three crossings at T (FR-68, D20-3); fewer than three runners (FR-59); a 1-runner race (P = 1); ties for places 2 and 3 (BR-03); long names in tags (FR-52, A-145); two tags colliding (A-146); positions for the standings at stop (A-142). No delete or role-boundary operations exist: there is one actor at runtime and nothing is persisted. No question is open (Q-21 to Q-25 closed 2026-12-10, section 7).

**Hotspots**

- H-01: registry authority. Version 1: the fragment's roles could not be found in the Ultimate Deluxe edition while spec §14 allowed only that edition. Resolved 2026-12-04: the registry is Virgo's own 195-role roster, an original unofficial expansion (C-03, A-02, Q-01 closed).
- H-02: the fragment's `image` fields point at `cards/N1xx_*.png`. Resolved 2026-12-04: they are Virgo's own art (Q-03 closed). On 2026-12-07 Virgo said his card art covers all 195 roles; the files have not been supplied (A-03).
- H-03: with unpaced random speeds the race ends far before a long clock, or times out with a random pick that spectators may not understand. Resolved 2026-12-04: pace-to-clock on by default (A-04, Q-02 closed); the minimum clock was 22 s (V-8). Version 5: pacing fixed at 90% and clock presets of 30 to 300 s (Virgo 2026-12-10, rows 12, 13, 15).
- H-04: 200 runners do not fit one screen with a readable name and a legible character each. Direction decided 2026-12-07: Tốp đầu, characters in the camera view only, every runner on the course strip (V-2, A-05). Frame rate with 195 distinct characters is measured in Task 3.a.
- H-05: "countdown" names both the race clock and a pre-race state (A-06).
- H-06: version 5 reverses two decisions of 2026-12-09 (names in the caption rail only, free overlap) and adds tags, track rows and scenery to a screen whose frame rate was proven only without them, and never on a phone (Task 6.a, A-161).
- H-07: "every runner gets a floating name tag" can mean every drawn character or all 200; all 200 drawn would break R-011 (A-144, Q-22).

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
        Lead-pack camera, progress bar and find-a-name
        Tagged runners in their own track rows
        FinalStretch, Verification and a three-place Podium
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

1. [Rules shown] - system, when the Show Rules card option is on (version 5)
2. [Race configured: clock preset, rule options, names] - actor: Host
3. [Setup validated] - system
4. [Roles dealt] - system ← PIVOTAL (participant gets an appearance)
5. [Characters revealed] - actor: Host
6. [Runners on the start line] - actor: Host (version 5)
7. [Start countdown finished] - system; or [Countdown restarted] - actor: Host, same seed and deal, back to 6
8. [Race started] - system ← PIVOTAL (seeded movement now decides who wins; the host can only stop the race with no winner, BR-08)
9. [FinalStretch started] - system, D20-2, presentation only
10. [Winner crossed] - system ← PIVOTAL (exactly one, never revised); the race runs on (FR-67); or [Race stopped by host] - actor: Host, no winner, Cancelled
11. [Every runner finished] or [Race clock reached zero, the rest DNF, open places picked fairly] - system (FR-68)
12. [Result verified] - system (the referee's beat)
13. [Podium shown], then [Final results shown] - actor: Host
14. [Race run again] or [New race set up] - actor: Host

Hotspots H-01 and H-02 sit before event 4 (what roles and art exist), H-04, H-06 and H-07 at events 8 to 11 (watching), H-05 at event 7.

### D9b 5-Whys Chains

**H-01 registry authority**
Why 1: the fragment holds roles not known from the edition → Why 2: only the tail (N183 to N195) arrived, so the list cannot be checked against the edition → Why 3: there is no authoritative Ultimate Deluxe role list in the inputs → Root cause: the official role list is content only Virgo can supply. (stop: leaves the team's control) → engine must not depend on it (A-02). Outcome 2026-12-04: Virgo supplied his own 195-role roster, which replaces the official-edition requirement (C-03).

**H-03 pacing vs clock**
Why 1: the race can end long before a 900 s clock (illustration: a base speed that crosses the track in 20 s), or time out → Why 2: speed is not tied to the clock → Why 3: the spec fixes the rules (first over the line, timeout pick) but not the base speed → Root cause: base speed is an unstated parameter. Scaling it uniformly to the clock keeps every rule and fairness intact (FR-34); Virgo chose it on by default (Q-02) and a 22 s minimum clock (V-8); on 2026-12-10 he fixed it at 90% and replaced the clock range with presets of 30 to 300 s.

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
**Scope** (as chosen in 2026-12; Epics 1 to 4 are now built, and version 5 adds Epic-6 before the trimmed Epic-5): Epics 1 to 3 with the 195-role registry and tinted placeholder runners; then roster roles and original sprites (Epic-4); then polish (Epic-5).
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
  UC12("Set rule options")
  UC13("Restart the countdown")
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
Host --> UC12
Host --> UC13
UC02 ..> : include UC10
UC06 ..> : extend UC03
UC11 ..> : extend UC03
UC13 ..> : extend UC03
UC01 ..> : include UC12
Maintainer --> UC08
Maintainer --> UC09
UC09 -- "generates with" --> Forge
```

UC10 "Deal roles" has no actor of its own; it is the mandatory sub-flow of UC02. UC06 inserts into UC03 only when a spectator asks; UC11 inserts into UC03 only when the host stops the race; UC13 inserts into UC03 only when the host restarts the start countdown. UC12 (version 5) is part of every configuration, so UC01 includes it.

### D12 Use Case Specs

#### UC-03 Run race (Full)
**Primary actor**: Host · **Trigger**: Start the race on the start line in READY (AG-03, AG-13)
**Preconditions**: roles dealt; state READY; the start line shown (FR-55); seed set.
**Main success scenario**
1. Host selects Start the race (FR-13).
2. System runs the 3 s start countdown with runners idle in their track rows on the start line (FR-50), then enters RACING and counts the race clock down from the preset (FR-51).
3. System advances all runners each step with seeded variation, paced so the first finish is expected at 90% of the clock, independent of role, name, lane and track row (FR-15, FR-34, BR-01, BR-06, BR-09).
4. System shows the race clock, status, one top-10 leaderboard, the progress bar with every runner, and the camera view of the lead pack, each drawn character in its track row with a floating name tag, the followed runner at 35-45% of the race-area width, on code-drawn scenery (FR-16, FR-17, FR-25, FR-27, FR-52, FR-62). Leaderboard moves and lead changes are animated and announced (FR-61).
5. When D20-2 fires, the FinalStretch beat starts (FR-57).
6. A runner crosses the finish line; system decides the winner by D20-1 (FR-18), shows the winner card and "finished n / N" while the others keep running (FR-65, FR-67).
7. Every runner crosses, or the clock reaches 0:00 and the rest are DNF; system fills places 2 and 3 by D20-3 (FR-67, FR-68) and enters FINISHED.
8. System stops the runners and enters WINNER_CELEBRATION: Verification, then the Podium (FR-21, FR-58, FR-59). Host opens Final results (FR-60).
**Extensions**
- 1a. Start the race selected twice or outside READY → ignored (FR-14, BR-07).
- 2a. Host restarts the countdown → UC-13.
- 2b, 4a, 5a. Host selects Stop race and confirms before a winner is recorded → UC-11.
- 6a. Race clock reaches T with no crossing at or before T → the winner is a timeout pick, uniform over all runners, and places 2 and 3 are picked from the rest (FR-19, FR-68, D20-1 rule 4, D20-3).
- 6b. Crossing and expiry in the same step → D20-1 rule 2 when the crossing is at or before T. Rule 3 stays a guard (Story 1.3).
- 6c. Frames delayed or tab hidden → simulation catches up on wall-clock time and runs through to T before any timeout pick (NFR-03, A-16, A-34).
- 7a. Fewer than three runners → P places only (FR-59).
**Postconditions**: exactly one winner and P places recorded (BR-02, FR-20), unless the race was stopped (UC-11), in which case none.
**Linked**: G-02, G-03, G-04, NFR-01, NFR-03 to NFR-05, NFR-13, NFR-15, NFR-18 to NFR-24 · **Pacing**: fixed at 90% (FR-34).

#### UC-01 Configure race (Normal)
**Primary actor**: Host · **Trigger**: event starts (AG-01)
1. Host picks the race clock preset and the rule options, and sees the expected finish window (FR-01, FR-54, FR-66; UC-12). 2. Host pastes names (FR-03). 3. System validates live (FR-02, FR-04 to FR-07) and shows count and preview. 4. Host selects Deal the roles; system validates the registry, takes the seed and enters ROLE_SHUFFLING (FR-08).
**Extensions**: 0a. registry file missing, unreadable or invalid at app load → game cannot start, faulty entries listed, Deal the roles disabled (FR-43, FR-44); 3a. blank lines skipped; 3b. duplicates, too-long names, 0 or >200 names, bad clock → Deal the roles disabled with the reason; 4a. registry invalid → stays in SETUP with one error per broken rule (FR-08, FR-09).

#### UC-02 Reveal characters (Normal)
**Primary actor**: Host · **Trigger**: Deal the roles accepted (AG-02)
1. System shuffles and deals at random from the 195-role registry (UC10: FR-10, FR-11, A-52). 2. System shows name, role name and portrait for every participant, grouped by faction with counts (the faction distribution) and sorted by name, with a find field (FR-12, FR-35, FR-47, FR-48). 3. When every participant has been shown, system enters READY (FR-12). 4. Host selects To the start line; system shows the start line (FR-55).
**Extensions**: 2a. any dealt role without art → placeholder portrait in faction color with the role name and faction (FR-36), and the reveal screen shows a "placeholder art" badge (FR-37). Role names are real and carry no badge. 2b. host searches a name → card scrolled to and highlighted for 3 s, or several-matches list, or not found (FR-26).

#### UC-04 Celebrate winner (Normal)
**Primary actor**: Host · **Trigger**: WINNER_CELEBRATION (AG-04, AG-13)
1. System shows Verification for 2.5 s: the recorded crossing, or which places were random picks (FR-58). 2. System shows the Podium: places 1 to 3, the winner with victory animation and confetti (FR-59). 3. Host selects Final results; system shows the full ranking with DNF runners last (FR-60). 4. Host picks Race again or New race (UC-05).

#### UC-05 Race again or new race (Basic)
From the Podium or Final results the host picks Race again (same participants and roles, new seed, the start line in READY; FR-23) or New race (the Rules card or Setup, prefilled; FR-24); New race is also offered on the start line and on the standings at stop. No reload; NFR-08.

#### UC-06 Find a runner (Basic)
During CHARACTER_REVEAL, READY or RACING the host types a name; on the reveal one match is scrolled to and highlighted for 3 s; in RACING one match is pinned on the progress bar and becomes the followed runner for 3 s, the camera panning to it; several matches are listed, no match says not found (FR-26, A-66). After 3 s, or on Follow the leader, the leader is followed again (FR-27).

#### UC-07 Control sound, fullscreen and language (Basic)
Toggles on every screen (FR-28, FR-29). Switching the language changes every string and role name at once and keeps the state (FR-45, FR-46).

#### UC-08 Add or replace a role (Basic)
Maintainer edits the registry file and asset manifest; no engine change (FR-30); the registry is checked at app load (FR-43); a missing or malformed sprite set falls back to the placeholder (FR-31, FR-49).

#### UC-09 Produce sprite set (Basic)
Maintainer has the active Claude session code-draw the role's own character from its visual concept with agent-sprite-forge's codeart2d workflow, no image model (C-02): idle, run, victory and defeat, 8 frames each, in 128x128 px art cells (FR-49, A-63); registers it in the asset manifest (C-02, spec §14). The role's portrait is Virgo's card image once supplied (A-03); his card art is never an input to drawing the sprite (A-03). Roles arrive in batches (A-72).

#### UC-11 Stop race (Basic)
**Primary actor**: Host · **Trigger**: a wrong list or clock noticed after Start the race (AG-10)
During START_COUNTDOWN, or RACING before a winner is recorded, the host selects Stop race ("Dừng đua"); system asks for confirmation while the race keeps running (FR-39, A-60). On confirm, with no winner recorded, the race ends with no winner; system shows Cancelled ("race stopped, no winner"), then the standings at stop, marked as not a result (FR-40, A-142). New race leads to the Rules card or Setup with the previous names and clock. If a winner is recorded before the confirmation, the stop is discarded and the race runs on (FR-41). The next race needs a new deal and seed (BR-08). NFR-16.

#### UC-12 Set rule options (Basic)
**Primary actor**: Host · **Trigger**: Setup (AG-11)
Host picks the clock preset and whether the Rules card shows; system shows the expected first-finish window (FR-01, FR-54, FR-66). Options hold for the session and cannot change from Start the race until the result shows. No option affects odds (BR-09).

#### UC-13 Restart the countdown (Basic)
**Primary actor**: Host · **Trigger**: a false start, the room not ready (AG-12)
During START_COUNTDOWN the host selects Restart countdown; if race time 0 has not been reached, system returns to the start line in READY with the same seed, deal, clock and names, shows no stop notice and names no runner (FR-56, BR-08, A-140). If race time 0 has passed, the control is ignored.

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
**Inbound**: race configuration (runner ids in lane order, clock seconds, one of the presets, seed) from Setup; Deal the roles, revealDone, Start the race, Stop race (confirmed), celebrationStarted, Race again (with seed), New race commands from the host and screens. A countdown restart arrives as Stop race, Deal the roles with the same seed, and revealDone (A-140).
**Outbound**: RaceStarted, StepSnapshot (positions, ranks, clock, finished count), WinnerDeclared (runner id, method finish or timeout, deciding-step positions, FR-69), PlacesFilled (places 1 to P, each a crossing or a random pick, FR-68), RaceFinished (DNF runners), RaceStoppedByHost (no winner).
**Ubiquitous language**: race clock, start countdown, runner, lane, finish crossing, winner, place, DNF, timeout pick, seed, stop race.
**Business decisions**: BR-02, BR-03, BR-04, BR-06, BR-07, BR-08, BR-10; D20-1, D20-3; pacing FR-34. The engine draws no randomness or time of its own: seed and clock come from the caller.

#### Canvas - Race Spectacle
**Purpose**: make the race exciting and readable for a room of spectators.
**Strategic classification**: core × engagement × custom.
**Inbound**: Race events; role display data in the active language; asset manifest; string table.
**Outbound**: none (pure presentation); host UI commands pass through to Race.
**Ubiquitous language**: flow state, Rules card, start line, track row, camera view, followed runner, lead pack, progress bar, floating name tag, sprite set, art cell, leaderboard, follow the leader, FinalStretch, Finishing, Verification, Podium, Final results, Cancelled, standings at stop.
**Business decisions**: flow mapping (D19, A-137); FinalStretch trigger (D20-2); camera rule and display scale (A-05, A-65, A-153, A-160, NFR-15, NFR-21); track rows and tags (FR-16, FR-52, NFR-19, NFR-20); placeholder fallback (FR-31, FR-36, FR-49); animation use (FR-50); name fit (FR-35, FR-47, FR-52, NFR-14). It reads the engine's snapshot and never writes to the engine (R-004, BR-09).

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
  clock_seconds int [note: 'one of 30, 60, 90, 120, 180, 300; default 60 (FR-01, version 5)']
  show_rules_card boolean [note: 'rule option, default true (FR-54); app only, never passed to the engine']
  Note: 'In memory; one per race run. Rule options are kept for the session (A-152). Pacing is fixed at 90% (FR-34) and the prize places at 3 (FR-68), so neither is a field'
}

Table participant {
  lane int [pk, note: 'participant order, 0-199; fixes the track row (render-only), never feeds a draw']
  name varchar [note: 'max 40 code points, unique after NFC + case fold']
  role_id varchar [ref: > role.id]
  Note: 'In memory; kept across Race again'
}

Table race_result {
  seed bigint [pk, ref: - race_config.seed]
  winner_lane int [ref: > participant.lane]
  method win_method
  decided_at_ms int
  deciding_positions text [note: 'every runner position at the deciding step, for Verification (FR-69)']
  Note: 'In memory; exactly one per race that is not stopped (BR-02); a stopped race has no row (BR-08)'
}

Table runner_result {
  seed bigint [ref: > race_result.seed]
  lane int [ref: > participant.lane]
  crossed_at_ms int [note: 'null for DNF (FR-67)']
  place int [note: '1 to 3 or null (FR-68)']
  place_method win_method [note: 'finish_crossing or timeout_pick, for places only']
  distance_at_end float [note: 'share of the track at FINISHED; orders DNF runners (A-163)']
  indexes { (seed, lane) [pk] }
  Note: 'In memory; one row per runner of a finished race (version 5)'
}

Table standings_at_stop {
  lane int [ref: > participant.lane]
  distance float [note: 'from the last snapshot before the stop (A-142)']
  Note: 'App memory only, shown after Cancelled and marked as not a result; the engine keeps nothing after a stop (BR-08)'
}

Enum win_method {
  finish_crossing
  timeout_pick [note: 'a uniform pick; for places 2 and 3 only from runners not yet placed']
}
```

### D19 Process Models

D19: not applicable as a BPMN process in this package. The flow is one actor in one session with no waiting across actors or systems; the use case specs cover it, and `models/race-flow.bpmn` (analysis only) models version 2. Version 5 gives two state models: the engine lifecycle (the eight engine states of spec §7, START_COUNTDOWN as renamed by A-06) and the race flow the host and room see (Virgo's diagram of 2026-12-10, completed). A table maps one onto the other.

**Engine lifecycle (version 5).** Changed from version 4: the race runs on after the winner is recorded, and FINISHED follows when every runner has crossed or the clock reaches T (FR-67, FR-68). This is an engine change.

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
    START_COUNTDOWN --> SETUP: Stop race confirmed (also the first call of a countdown restart, A-140)
    RACING --> SETUP: Stop race confirmed, no winner recorded
    RACING --> RACING: winner recorded (D20-1), race runs on (FR-67)
    RACING --> FINISHED: every runner crossed, or step end at or after T (D20-3)
    RACING --> FINISHED: Skip to results, all places decided, rest DNF (FR-70)
    FINISHED --> WINNER_CELEBRATION: runners stopped (celebrationStarted)
    WINNER_CELEBRATION --> READY: Race again
    WINNER_CELEBRATION --> SETUP: New race
    READY --> SETUP: New race
```

**Race flow (version 5).** Virgo's diagram, with the edges his answers imply added: the countdown restart lands on the start line (Ready), as his answer "back to the start line" says, not on Assembly as the diagram's edge reads (A-140, Q-21); Stop race is offered in Countdown and FinalStretch too (FR-39, A-150); Race again stays (A-149, Q-23); the Rules card can be switched off (FR-54).

```mermaid
---
config:
  layout: dagre
  theme: default
  look: classic
---
stateDiagram-v2
    [*] --> Rules: page loaded, Rules card on
    [*] --> Assembly: page loaded, Rules card off
    Rules --> Assembly: Continue
    Assembly --> Ready: To the start line
    Ready --> Countdown: Start the race
    Ready --> Rules: New race
    Countdown --> Ready: Restart countdown (false start), same seed and deal
    Countdown --> Racing: 3 s elapsed
    Countdown --> Cancelled: Stop race confirmed
    Racing --> FinalStretch: D20-2 start
    Racing --> Finishing: first crossing, or clock at zero
    FinalStretch --> Finishing: first crossing, or clock at zero
    Racing --> Cancelled: Stop race confirmed, no winner
    Finishing --> Finishing: Skip to results, places decided, rest DNF (FR-70)
    FinalStretch --> Cancelled: Stop race confirmed, no winner
    Finishing --> Verification: every runner stopped
    Verification --> Podium: 2.5 s
    Podium --> Results: Final results
    Podium --> Ready: Race again
    Results --> Ready: Race again
    Podium --> Rules: New race
    Results --> Rules: New race
    Cancelled --> Results: 2 s, standings at stop
```

New race goes to Assembly (Setup) instead of Rules when the Rules card is off. After Cancelled, Results shows the standings at stop, marked as not a result, and offers only New race (BR-08).

**Mapping (A-137).** Flow states are app states laid over one engine state each. Beats are timed on the app's wall clock (`performance.now()`), as the 3-2-1 overlay is today. The engine does not know about flow states. WI-03 AC-FE-10 (a), "the screen from `snapshot().state` alone", is superseded: the screen comes from the engine state plus the app's flow state.

| Flow state | Engine state | Entered by | What it shows and does |
|---|---|---|---|
| Rules | SETUP | page load or New race, when the Rules card is on | the Rules card (FR-53); Continue |
| Assembly | SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, READY | Continue, or New race with the card off | Setup with the clock presets, rule options and expected finish window (FR-01, FR-54, FR-66); the deal; the Reveal with the faction count (FR-12, FR-48); To the start line |
| Ready | READY | To the start line, Race again, countdown restart | the start line: characters idle in their track rows with tags, the progress bar, the clock at the preset, Start the race, New race (FR-55) |
| Countdown | START_COUNTDOWN | Start the race | 3-2-1 over the start line; Restart countdown, Stop race (FR-13, FR-56, FR-39) |
| Racing | RACING, no winner, D20-2 not fired | 3 s elapsed | the race screen (FR-16, FR-17, FR-25, FR-27, FR-51, FR-52, FR-61, FR-62); find; Follow the leader; Stop race |
| FinalStretch | RACING, no winner, D20-2 fired | D20-2 | as Racing, the camera tighter on the lead pack, the clock enlarged (FR-57) |
| Finishing | RACING with a winner recorded, then FINISHED | first crossing, or the clock at 0:00 | the winner card and "finished n / N" while the others run; Skip to results once the places are decided (FR-70); then every runner stops; the victory and defeat animations (FR-65, FR-67, FR-21, FR-50) |
| Verification | WINNER_CELEBRATION | all runners stopped (celebrationStarted) | the recorded crossing from the deciding step, crossing times of places 1 to 3, or which places were random picks; 2.5 s (FR-58) |
| Podium | WINNER_CELEBRATION | Verification ended | places 1 to 3, confetti; Final results, Race again, New race (FR-59) |
| Results | WINNER_CELEBRATION | Final results | the full final ranking with DNF runners last, titled "Kết quả chung cuộc" (FR-60); Race again, New race |
| Cancelled | SETUP after `stopped` | Stop race confirmed | "race stopped, no winner" for 2 s, then Results with the standings at stop, marked as not a result (FR-40, A-142); New race |

**Command table (BR-07).** A command is accepted only in the states listed; in any other state it is ignored and changes nothing.

| Command | Accepted in (flow state / engine state) | Effect |
|---|---|---|
| Continue | Rules / SETUP | FR-53 |
| Edit clock preset, rule options and names | Assembly / SETUP | live validation (FR-01 to FR-07, FR-54) |
| Deal the roles | Assembly / SETUP, with a valid setup and registry | FR-08 |
| revealDone (system) | Assembly / CHARACTER_REVEAL | FR-12 |
| To the start line | Assembly / READY | FR-55 |
| Start the race | Ready / READY | FR-13 |
| Restart countdown | Countdown / START_COUNTDOWN, before race time 0 | FR-56 |
| Stop race, then confirm | Countdown, Racing, FinalStretch / START_COUNTDOWN, RACING, while no winner is recorded | FR-39 to FR-41 |
| Find a name | Assembly, Ready, Racing, FinalStretch / CHARACTER_REVEAL, READY, RACING | FR-26, FR-48 |
| Follow the leader | Racing, FinalStretch / RACING | FR-27 |
| Skip to results | Finishing / RACING, once all P places are decided by crossings | FR-70 |
| celebrationStarted (system) | Finishing / FINISHED | FR-21 |
| Final results | Podium / WINNER_CELEBRATION | FR-60 |
| Race again | Podium, Results / WINNER_CELEBRATION | FR-23 |
| New race | Ready / READY; Podium, Results / WINNER_CELEBRATION; Results after Cancelled / SETUP | FR-24 |
| Sound, fullscreen, language toggles | every state | FR-28, FR-45 |

A reload or close in any state discards the session. Rule options live in memory only, so a reload always opens the Rules card with its default on, then an empty Setup (FR-42, A-152).

### D20 Decision Tables

#### D20-1: Decide race winner
**Hit policy**: U (Unique; no input matches two rules, MV-14) · **Inputs**: winner already recorded (bool); crossings this step (list of runner id and interpolated crossing time t); earliest crossing at or before T (bool, empty when no crossing); step end at or after T (bool), where T is the clock expiry in simulation time, equal to the race clock seconds after race time 0 (A-34) · **Output**: action (none, declare finisher, timeout pick)
**Sources**: BR-02, BR-03, BR-04, FR-18, FR-19, FR-20 · **Called by**: Race step (UC-03 step 6) until the winner is recorded; from then on D20-3 decides the end of the race (version 5). Not called after a confirmed stop (BR-08).

| # | Winner recorded | Crossings this step | Earliest crossing ≤ T | Step end ≥ T | Action |
|---|---|---|---|---|---|
| 1 | yes | - | - | - | none (FR-20); the race runs on (FR-67) |
| 2 | no | ≥ 1 | yes | - | declare runner with earliest t; exact tie on t → seeded draw among tied runners |
| 3 | no | ≥ 1 | no | - | timeout pick, uniform over all runners |
| 4 | no | 0 | - | yes | timeout pick, uniform over all runners |
| 5 | no | 0 | - | no | none |

Boundaries: a crossing exactly at T counts as a finish (rule 2, ≤). Steps are evaluated in simulation order during catch-up, so rule 4 never fires before the steps up to T are simulated (A-34). Rule 3 covers a runner crossing after expiry within the same step; with T on a step boundary it cannot occur, and it is kept as a guard (MV-13).

#### D20-2: Start FinalStretch (version 5)
**Hit policy**: U · **Inputs**: winner recorded (bool); FinalStretch already started (bool); remaining race clock R; race clock C (a preset) · **Output**: action (start, none)
**Sources**: FR-57, Virgo 2026-12-10 row 3 and his clock note (the trigger reads the remaining time), FR-34 (first finish expected at 90% of C) · **Called by**: the app on each rendered frame in RACING, from the snapshot's `remainingMs`. Presentation only: it draws nothing and changes nothing in the engine (BR-09).

| # | Winner recorded | Already started | R ≤ 0.1 × C + 10 s | Action |
|---|---|---|---|---|
| 1 | yes | - | - | none (the Finishing step has begun) |
| 2 | no | yes | - | none (at most once per race) |
| 3 | no | no | yes | start |
| 4 | no | no | no | none |

What the rule gives (A-147). The trigger falls 10 s before the expected first finish at every preset. With the first finish inside the NFR-13 window of 85% to 95% of C, FinalStretch lasts:

| Preset C | Trigger at race time | Expected first finish | FinalStretch length |
|---|---|---|---|
| 30 s | 17 s | 27 s | 8.5 to 11.5 s |
| 60 s | 44 s | 54 s | 7 to 13 s |
| 90 s | 71 s | 81 s | 5.5 to 14.5 s |
| 120 s | 98 s | 108 s | 4 to 16 s |
| 180 s | 152 s | 162 s | 1 to 19 s |
| 300 s | 260 s | 270 s | 0 to 25 s; skipped when the first finish comes before 260 s (rule 1) |

Short clocks: the shortest preset is 30 s, so the trigger never falls before race time 17 s, 57% into the race. The old 22 s minimum is gone (FR-01). Virgo's "leader passes about 85% of the track" lands near the same moment at 30 and 60 s (about 23 and 46 s) and much earlier at long presets (about 230 s at 300 s), so it is not used as a second trigger.

#### D20-3: End the race and fill places (version 5, engine)
**Hit policy**: U · **Inputs**: every runner crossed (bool); step end at or after T (bool); k, the number of runners who crossed at or before T · **Output**: action (none; finish with places from crossings; finish with random fill)
**Sources**: FR-67, FR-68, BR-03, BR-04, BR-10; Virgo 2026-12-10 rows 12, 14, 16, 17 · **Called by**: Race step after D20-1, in the same step. P = min(3, runners).

| # | Every runner crossed | Step end ≥ T | Action |
|---|---|---|---|
| 1 | yes | - | enter FINISHED; places 1 to P by crossing time (exact ties: seeded draw, BR-03) |
| 2 | no | yes | enter FINISHED; places 1 to min(k, P) by crossing time; each place from k + 1 to P, in place order, goes to one runner picked uniformly from the runners not yet placed, from the seed's timeout stream (A-141); every runner not crossed is DNF |
| 3 | no | no | none, the race runs on |

Boundaries: a crossing exactly at T counts (≤ T, as D20-1). With k = 0, the pick for place 1 is D20-1 rule 4's timeout pick, the first draw of the timeout stream, so the winner rule of versions 1 to 4 is unchanged; the picks for places 2 and 3 follow it. No place is drawn while a runner could still cross for it (BR-10). Skip to results (FR-70) ends the race outside this table, only once all P places are decided by crossings, so it never needs a draw. Each pick is uniform over the unplaced runners, whatever their role, name, lane or track row (NFR-24).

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
| Epic-6 Race-screen redesign, race flow and timing (version 5) | 13 | 8 | 8 | 29 | 13 | 2.2 |
| Epic-5 Polish: audio and mobile (trimmed in version 5) | 3 | 1 | 2 | 6 | 3 | 2.0 |

Abbreviations: WSJF weighted shortest job first = CoD / Size; UBV user-business value; TC time criticality; RR/OE risk reduction or opportunity enablement; CoD cost of delay. Context map (D13): OHS open host service, PL published language, CF conformist, ACL anticorruption layer, U/D upstream/downstream. RC reversal condition (D17).

Epic-4 was re-sized on 2026-12-04 from 13 to 21: art for 195 roles instead of 40+. On 2026-12-07 Virgo chose one distinct character per role (no shared body), so no batch is cheap; 21 is the top of the scale and understates it, which only lowers its WSJF further. Portraits come from Virgo's card files, not from generation. Epic-4 still ranks lowest; its data story (Story 4.1) is small and unblocked, so it is in Now, and the art stays in Next. Epic-1 and Epic-2 grow slightly with Stop race (Story 1.6, Story 2.4) and the language toggle (Story 2.5); their sizes and the order hold.


### D17 Recommendation

**Choose**: Option B, MVP first on a registry-agnostic engine.
**Because**: it is the spec's own order; it builds the two core subdomains first; it measures the riskiest assumption (H-04, 200 runners with legible lead-pack characters) in the first week; and it keeps moving while the art for 195 roles is produced.
**Cost**: Epics 1 to 3 ship with the real 195 role names and placeholder runners in faction colours; each role's own character arrives with Epic-4, in batches; portraits arrive with Virgo's card files.
**Re-checked 2026-12-04 and 2026-12-07**: with the registry blocker gone, A and C are no longer blocked, but both put 195 full characters ahead of the first playable race and find H-04 late; Virgo's choice of one distinct character per role makes that wait longer. B plays as soon as Epics 1 to 3 land, with the real role names, and measures H-04 first, so B still wins.
**Version 5 (2026-12-10)**: the recommendation stands. Epics 1 to 4 are built and merged, not launched. Epic-6 is the next work item, WI-20261210-01, ahead of the trimmed Epic-5, because it carries Virgo's checklist P0 items, the race flow and the timing model he moved into it. Its WSJF (2.2) is above Epic-5's (2.0) and the epics already built no longer compete.
**Reversal conditions**:
- RC-1: if approved art (Virgo's card files or a first Epic-4 batch) is ready before Epic-2 starts, pull those Epic-4 stories forward (moves toward Option A's look without its delay).
- RC-2: if Task 3.a misses NFR-01 by more than 20% with 200 runners, stop and reshape the arena before Epic-2 UI work: fewer characters in the camera view, a smaller art tier, or fewer animated frames off camera; the Tốp đầu direction itself stays unless Virgo reopens it.
- RC-3: if Virgo later reverses pace-to-clock (fixed at 90% since 2026-12-10), drop FR-34, FR-66 and NFR-13 and keep the fixed base speed of A-36; D20-2's table then needs a new trigger, nothing else changes.
- RC-4 (version 5): if Task 6.a shows HTML name tags miss NFR-01 or NFR-02, draw the tags on the canvas, which needs SR-4 approved first; if it shows track rows and scenery miss them, cut scenery layers before the tags.
**Killer assumptions → cheapest validation** (version 4 text; Task 3.a ran on 2026-12-09 and passed NFR-01 on the M4 Pro, with the phone not proven; Story 1.2 is done. Version 5's killer assumptions are A-161, the frame rate with the new screen, checked by Task 6.a, and A-162, pacing, checked by Task 6.b):
- A-05 and A-65 (camera on the lead pack at 0.6x to 1.0x of the art cell, course strip for all 200, frame rate holds with 195 distinct characters loaded) → Task 3.a spike: Phaser 4.2.1 scene with 200 runners, 195 distinct placeholder atlases at the 128 px cell, camera and strip, on the reference desktop and phone, 2 days, pass = NFR-01, NFR-02, NFR-10, NFR-15.
- A-02 (engine works on any registry, including the shipped 195-role one) → Story 1.2 tests with 3-role, 195-role and 200-role registries.

### D18 Roadmap + Backlog Seed

| Done (built, merged, not launched) | Now (version 5) | Next | Later |
|---|---|---|---|
| Epic-1 Race core engine (WI-20261204-01) | Epic-6 Race-screen redesign, race flow and timing (WI-20261210-01), Task 6.a and Task 6.b first | Epic-5 Polish: audio and mobile (WI-20261204-05) | further roles added through the registry |
| Epic-3 Arena at 200 runners (WI-20261204-02) | - | - | - |
| Epic-2 Screens and host flow (WI-20261204-03) | - | - | - |
| Epic-4 art, all 195 roles (WI-20261204-04) | - | - | - |

Work item split (version 4, kept for history): Story 4.1 (load the 195-role registry file, FR-43, FR-44) is carried by WI-20261204-03, Screens and host flow, which builds the app shell that loads data. The registry validation rules of FR-09 belong to the engine and are carried by WI-20261204-01 (Story 1.2). Story 1.6 (stop in the engine) is WI-20261204-01; Stories 2.4 (Stop race control) and 2.5 (language toggle) are WI-20261204-03. The rest of Epic-4 (Task 4.a, Stories 4.2, 4.3) stays in WI-20261204-04.

Work item split (version 5): Epic-6 is WI-20261210-01. It holds all 9 checklist items of `ui-review-2026-12-10.md`, the race flow, the rule options, the nine microcopy changes and the timing model (Virgo 2026-12-10, slicing answer and row 12). It touches all three built areas: `src/engine` (Stories 6.4 to 6.6, an engine change), `src/arena` and `src/app`. Epic-5 keeps audio and mobile only (WI-20261204-05).

**Engine change, flagged for the strategist's risk tier.** Stories 6.4, 6.5 and 6.6 change shipped engine code (`src/engine/race.ts`, `winner.ts`, `game.ts`, `types.ts`): the race runs on after the winner, pacing scales the base speed, and the timeout draw yields up to three picks. R-001, R-003 and R-004 bind them. Their fairness proof is NFR-04, NFR-05, NFR-13 and NFR-24, run as `test:stat` like WI-01's AC-FE-09 and AC-FE-18 (Task 6.b). Virgo named the tier trunk (handoff.md, row 12). Everything else in Epic-6 is presentation and must leave `src/engine` unchanged.

**MoSCoW inside Option B**: Must: Epics 1 to 3, Story 4.1 (done); Epic-6. Should: Epic-4 art (done). Could: Epic-5 audio and mobile. Won't (this initiative): NG-01 to NG-08.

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

- Version 5: the clock range of the AC above (22-900 s) is now the six presets, and the check counts places as well as the winner (NFR-04); the race runs on after the winner (Story 6.4).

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

- Version 5: AC 2 is amended: when a winner is recorded before the stop, the stop is discarded and the race runs on to FINISHED (FR-41), and Stop race is withdrawn once 1st place is recorded (Virgo row 18). "No rankings exist" in AC 1 is amended: the app keeps the standings at stop from its last snapshot, and the engine still keeps nothing (FR-40, A-142, Story 6.10). A countdown restart is not a stop (BR-08, Story 6.3).

#### Epic-2: Screens and host flow
**Benefit hypothesis**: if setup, reveal and celebration are one paste-and-go flow, a host starts a 200-name race in ≤ 4 actions and under 60 s (G-01, NFR-07).
**Scope**: Screens A, B, D in React + Tailwind; state wiring; Race again, New race and Stop race; fullscreen, mute and language toggles with the string table (no audio files yet); registry load errors. NOT final art.
**Invariants**:
1. INV-1: Deal the roles disabled while any validation fails (FR-02, FR-04 to FR-07, FR-43, FR-44).
2. INV-2: Race again, New race and Stop race never reload the page (FR-23, FR-24, FR-40).
3. INV-3: every interface string comes from the string table in both languages (FR-46).
**Measured by**: action count and time from paste to RACING; NFR-08, NFR-14, NFR-16.
**Traces**: G-01, G-04, G-05, G-07, G-08, FR-01 to FR-08, FR-12, FR-22 to FR-24, FR-28, FR-35 to FR-48.

Version 5 note on Epic-2: built in WI-20261204-03 in plain DOM, not React and Tailwind (C-01, A-123). Its "≤ 4 actions" becomes ≤ 5 (G-01, NFR-07, A-139). Its screens change in Epic-6.

##### Story 2.1: Set up a race
As a host, I want to paste names and set the clock so that I can start fast.
- Given 200 pasted names with 3 blank lines, When the list is read, Then the count shows 200 and blanks are skipped (FR-03, FR-04)
- Given "An" and " an " in the list, When validated, Then both lines are marked duplicate and Deal the roles is disabled (FR-05)
- Given 201 names, When validated, Then Deal the roles is disabled and "201 / 200" is shown (FR-07)
- Given clock 901, 21, "60.0" or "+60", When validated, Then Deal the roles is disabled and the range 22-900 is shown (FR-02)
- Given a registry file that fails FR-09 or cannot be loaded, When the app loads, Then the setup screen says the game cannot start, lists the faulty entries and keeps Deal the roles disabled (FR-43, FR-44)
- Given a reload in any state, When the page opens, Then SETUP shows an empty list and a 60 s clock (FR-42)

- Version 5: the clock check of AC 4 is superseded by the presets (FR-01, FR-02, Story 6.2); a reload opens the Rules card first (FR-42).

##### Story 2.2: Reveal characters
As a host, I want to show who runs as which character so that the room builds anticipation.
- Given dealt roles, When the reveal shows, Then every participant's name, role name and portrait are listed, grouped by faction with counts and sorted by name, and Start the race is enabled once all are shown (FR-12, FR-48)
- Given dealt roles of which at least one has no sprite set, When the reveal shows, Then a placeholder-art badge is visible and those roles show the faction-colour placeholder portrait with their role name and faction (FR-36, FR-37)
- Given every dealt role has art, When the reveal shows, Then no badge is shown (FR-37)
- Given the role "Người Tạo Bằng Chứng Ngoại Phạm" (V060, 31 code points) is dealt, When the reveal shows at 1920x1080 with 200 participants, Then the name is shown in full on at most two lines (FR-35)
- Given 200 participants and the deck reshuffled once, When the reveal shows, Then it states that 5 roles were dealt twice; with 195 or fewer participants it states nothing about repeats (FR-48)
- Given the setup screen in either language, When it shows, Then the role set is credited as "Ma Sói: The Grand Grimoire", an original unofficial roster, and no text calls the roles official (FR-38)

- Version 5: Start the race moves from the Reveal to the start line, reached by To the start line (FR-55, Story 6.1).

##### Story 2.3: Celebrate and go again
As a host, I want a celebration and a quick restart so that we can run several rounds.
- Given a finished race, When the celebration shows, Then winner name, role name, sprite, method (finish with its time, or timeout pick) and final rankings appear (FR-22)
- Given the celebration, When Race again is chosen 20 times, Then each reaches READY in ≤ 1 s and heap stays within 10% (FR-23, NFR-08)
- Given the celebration, When New race is chosen, Then SETUP shows the previous names and clock (FR-24)
- Given V060 "Người Tạo Bằng Chứng Ngoại Phạm" wins, When the celebration shows, Then the role name appears in full on at most two lines (FR-35)

- Version 5: the single Winner screen becomes Verification, Podium and Final results (FR-58 to FR-60, Story 6.9); Race again lands on the start line (FR-23).

##### Story 2.4: Stop race control
As a host, I want a guarded Stop race button so that a wrong list can be abandoned without losing the names.
- Given START_COUNTDOWN or RACING, When the host selects Stop race, Then a confirmation appears with Cancel focused and the race keeps running behind it (FR-39, A-60)
- Given the confirmation, When the host confirms with no winner recorded, Then SETUP shows the previous names and clock and a "stopped, no winner" notice within 1 s (FR-40, NFR-16)
- Given the confirmation is open, When a winner is declared, Then the confirmation closes and the celebration follows (FR-41)
- Given READY, FINISHED or WINNER_CELEBRATION, When the screen shows, Then no Stop race control is offered (FR-39, A-71)

- Version 5: a confirmed stop now shows Cancelled, then the standings at stop (FR-40, Story 6.10); Stop race is withdrawn once a winner is recorded (FR-39, Virgo row 18). AC 3 is amended: if a winner is declared while the confirmation is open, the confirmation closes and the race runs on to FINISHED, then Verification (FR-41, FR-67).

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
2. INV-2: depth slots (track rows since version 5) never affect movement (FR-16).
3. INV-3: every runner is on the course strip at all times (FR-25).
**Measured by**: NFR-01, NFR-02, NFR-10, NFR-15.
**Traces**: G-04, FR-16, FR-17, FR-25 to FR-27, FR-31, FR-49, FR-50.

Version 5 note on Epic-3: built in WI-20261204-02. Version 5 replaces its depth slots with track rows, its captions with floating name tags, its course strip with the progress bar, and its 0.6x floor with 0.5x (FR-16, FR-17, FR-25, FR-52, NFR-15). Its text below is kept as built.

- Task 3.a (done 2026-12-09, `docs/delivery/WI-20261204-02/spike/task-3a-report.md`): Spike, 200 runners with 195 distinct placeholder atlases at the 128 px art cell, lead-pack camera and course strip, on the reference desktop and phone; report fps median, 1% low, GPU memory, caption size and character scale (A-05, A-65, R-08, RC-2). First item of the initiative.

##### Story 3.1: Watch the race
As a spectator, I want to see the leaders as characters, the clock and where everyone is so that I can follow the race.
- Given 200 runners, When racing on the reference desktop, Then median fps ≥ 55 and 1% low ≥ 45 (NFR-01)
- Given 200 runners at 1920x1080, When racing, Then every character in the camera view is drawn at 0.6x to 1.0x of the art cell with a caption name ≥ 12 px, the leader at 1.0x, and the clock, top-10 leaderboard and course strip with all 200 runners are visible (FR-17, FR-25, NFR-10, NFR-15)
- Given the lead pack bunched, When characters overlap, Then they overlap in their fixed depth-slot order and captions do not cover each other (FR-16, FR-17)

- Version 5: AC 2 and AC 3 are superseded: characters run in their own track rows with floating name tags, the caption rail goes, the cell floor is 0.5x and one leaderboard stays (FR-16, FR-17, FR-52, NFR-15, NFR-19, NFR-20; Story 6.7). AC 1 is re-measured in Task 6.a.

##### Story 3.2: Find a runner
As a host, I want to jump to a named runner so that I can answer "where am I?".
- Given a race in progress and one runner "Thu Hà", When the host searches "thu ha", Then the runner is pinned on the course strip and the camera cuts to it for 3 s, then returns to the leader (FR-26, FR-27, A-66)
- Given three runners whose names start with "Linh", When the host searches "Linh", Then the three are listed to choose from (FR-26)
- Given no matching name, When the host searches, Then "not found" is shown in the active language (FR-26)
- Given a cut to a runner, When the host selects Follow leader, Then the camera returns to the leader at once (FR-27)

- Version 5: the camera pans to the found runner and follows it for 3 s instead of cutting; the pin sits on the progress bar (FR-26, FR-27, A-160).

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

#### Epic-5: Polish (trimmed in version 5: audio and mobile)
**Benefit hypothesis**: if the race has sound and works on a phone, spectators stay with it to the end and a host can run it from a phone.
**Scope**: audio cues and mute (FR-29), the FinalStretch music cue (FR-57), mobile and tablet tuning and the 360 px layouts (NFR-02, WI-03 A-131). Pace-to-clock (former Story 5.1) and the celebration effects moved to Epic-6 on 2026-12-10 (Virgo, slicing answer and row 12).
**Invariants**:
1. INV-1: sound never changes the race (BR-01, BR-09).
**Measured by**: NFR-02.
**Traces**: G-04, FR-28, FR-29, NFR-02.

##### Story 5.1: Pace the race to the clock
Moved to Epic-6 as Story 6.5 on 2026-12-10 (target 90%, fixed). Kept as a heading for history.

##### Story 5.2: Sound
As a spectator, I want sound so that the race feels like a show.
- Given sound on, When the race starts, enters FinalStretch and ends, Then the start, running, crowd, FinalStretch, finish and fanfare cues play (FR-29, FR-57)
- Given mute toggled, When any cue fires, Then nothing plays (FR-28)

#### Epic-6: Race-screen redesign, race flow and timing (WI-20261210-01, version 5)
**Benefit hypothesis**: if the race fills the screen with tagged characters in their own rows, follows one clear flow of ten steps from a Rules card to Final results, and runs on until every runner finishes with real 2nd and 3rd places, then a room can follow any runner, sees a confirmed result, and the external review's P0 items are closed: race area ≥ 75% (NFR-18), overlap within NFR-19, 0 tag collisions (NFR-20), first finish in the 85% to 95% window in ≥ 90% of races (NFR-13), at the frame rates of NFR-01 and NFR-02.
**Scope**: the 9 checklist items of `ui-review-2026-12-10.md` (one leaderboard, track rows and floating name tags, camera position and pan, progress bar, smaller control band, pixel-art scenery, two type styles and the accent rule, animated ranks and lead-change announcements, finish-line and Podium celebration); the ten-step race flow with the Rules card, plus Cancelled,, the start line, the countdown restart, FinalStretch, Finishing, Verification, Podium, Final results and Cancelled; the rule options and clock presets; the nine microcopy changes; the timing model (an engine change: race runs on, pacing at 90%, up to three fair picks). NOT: sound (Epic-5), mobile layouts (Epic-5), drawing all 200 runners (NG-08), new roles or art for roles.
**Invariants**:
1. INV-1: no flow state, option, track row, tag or camera move reads role, name, lane or track row to pick a winner or a place, or draws randomness (BR-09, R-001, R-003).
2. INV-2: the winner is the first crossing; places 2 and 3 are the next crossings; a place is random only when time ran out first, and uniform over the unplaced runners (BR-10, NFR-24).
3. INV-3: Verification shows the engine's recorded values, never smoothed screen positions (FR-58, FR-69).
4. INV-4: all text stays HTML over the canvas (R-010) unless SR-4 is approved.
5. INV-5: no text calls a role or a result official (R-002, FR-60).
**Measured by**: NFR-01, NFR-02 (re-measured), NFR-04, NFR-05, NFR-13, NFR-18 to NFR-24.
**Traces**: G-01 to G-05, G-08; FR-01, FR-02, FR-12, FR-13, FR-16 to FR-27, FR-34, FR-39 to FR-42, FR-47, FR-48, FR-50 to FR-70; BR-02 to BR-04, BR-07 to BR-10; D19, D20-1 to D20-3.

- Task 6.a: Frame-rate re-proof. A harness scene with the version 5 race screen (track rows, up to 10 drawn characters with HTML name tags, scenery, progress bar, one leaderboard) at 200 runners on the reference laptop, the MacBook Pro M4 Pro Virgo named on 2026-12-09 (Chrome, 1920x1080) and, if one is available, an iPhone in Safari; report median fps, 1% low, texture MB, tag collisions and overlap per NFR-01, NFR-02, NFR-19 to NFR-22. First item of the work item (A-161, RC-4). WI-02 measured median 120.5 fps and 1% low ≥ 92.6 fps on the M4 Pro with free overlap and no tags; no phone was ever measured.
- Task 6.b: Engine fairness and timing runs. `test:stat` runs of NFR-04, NFR-05, NFR-13 and NFR-24 against the changed engine, in the shape of WI-01's AC-FE-09 and AC-FE-18, with the pacing factor set from the recorded runs (A-162). Required before the engine change merges.

##### Story 6.1: Race flow from the Rules card to the start line
As a host, I want the room to see how the race works and the runners lined up before I start so that everyone knows what is about to happen.
- Given the page loads with the Rules card on, When it shows, Then it says in the active language that a role changes looks only, the first runner over the line wins, and if the clock reaches zero first a runner is picked at random with an equal chance, and no text calls a role official (FR-53, FR-38)
- Given the Rules card, When the host selects Continue, Then Setup shows; with the option off, Setup shows directly after load and after New race (FR-53, FR-54)
- Given all reveal cards shown in READY, When the host selects To the start line, Then the start line shows every drawn character idle in its track row with its tag, the progress bar, the clock at the preset and Start the race focused (FR-55, FR-50)
- Given a pasted list of 200 names and the default clock, When the host goes to a running race, Then it takes at most 5 actions and under 60 s (G-01, NFR-07)

##### Story 6.2: Rule options and clock presets
As a host, I want a few fixed rule choices before the race so that I can fit the race to the event without changing anyone's chances.
- Given Setup, When the clock control shows, Then it offers only 30, 60, 90, 120, 180 and 300 s with 60 s selected, and the expected first-finish window shows, for example "153 to 171 s" for 180 s (FR-01, FR-66)
- Given a clock value that is not a preset reaches Setup, When validated, Then Deal the roles is disabled and the presets are shown (FR-02)
- Given the race between Start the race and Final results, When any option is looked for, Then none can be changed (FR-54)
- Given Race again or New race, When Setup or the start line shows, Then the options are as the host left them; after a reload they are back at their defaults (FR-54, FR-42)
- Given Setup, When it shows, Then there is no control for pacing or for the number of prize places (FR-34, FR-68)

##### Story 6.3: Restart the countdown after a false start
As a host, I want to restart the 3-2-1 without redealing so that an early press does not cost the room its roles.
- Given START_COUNTDOWN before race time 0, When the host selects Restart countdown, Then the start line shows with the same names, roles, clock and seed, no stop notice shows and no runner is named (FR-56, BR-08)
- Given a seed, When a race is run once straight through and once after a countdown restart, Then both have the same deal, the same positions at every step and the same places (BR-08, A-140)
- Given the press arrives at or after race time 0, When the host selects Restart countdown, Then nothing changes and the race goes on (FR-56)
- Given the restart, When the `Game` interface is read, Then it gains no command for this story; the app uses `advance`, `stopRace`, `confirmSetup` and `revealDone` (A-140)

##### Story 6.4: Race on to the last runner (engine change)
As a spectator, I want every runner to finish or run out of time so that 2nd and 3rd are real and my own time is recorded.
- Given a winner recorded at the first crossing, When the race goes on, Then every other runner keeps moving, each later crossing gets its time and order, and no second winner is declared (FR-67, FR-20)
- Given every runner crosses before T, When the last one crosses, Then the race enters FINISHED at once (FR-67)
- Given the clock reaches T with runners still running, When the step ends, Then those runners are DNF and the race enters FINISHED (FR-67)
- Given the winner is recorded, When the snapshot is read, Then it holds every runner's position at the deciding step and the winner's crossing time until the next race (FR-69)
- Given RACING after the winner, When the snapshot is read each frame, Then `remainingMs` keeps falling toward 0 (today it freezes at the winner) and the finished count equals the runners who have crossed (FR-69, FR-65)
- Given the Finishing step, When it shows, Then the winner card and "finished n / N" show and the count rises with each crossing (FR-65)
- Given RACING with a winner recorded, When the host looks for Stop race, Then it is not offered; a stop confirmed in the same step as the winner is discarded (FR-39, FR-41; Virgo row 18)
- Given RACING with only one or two places decided, When the host looks for Skip to results, Then it is not offered (FR-70)
- Given three places decided by crossings and runners still running, When the host selects Skip to results, Then the race enters FINISHED within one frame, every runner still running is DNF, the places and crossing times are unchanged, and no random draw is made (FR-70, BR-10)

##### Story 6.5: Pace the race to the clock (engine change)
As a host, I want the first finish to land near the end of my clock so that a long clock still gives a full race.
- Given each preset and 8 and 200 runners, When 10,000 seeded races run each, Then the first finish is between 85% and 95% of the clock in ≥ 90% of races; with 1 and 7 runners, between 80% and 100%; the median is between 88% and 92% in every case (NFR-13)
- Given any race, When the pacing factor is computed, Then it depends only on the clock and the runner count and is the same for every runner (FR-34, BR-09)
- Given Setup, When a preset is chosen, Then the window shown matches 85% to 95% of it (FR-66)

##### Story 6.6: Three prizes with fair random fill (engine change)
As a participant, I want 2nd and 3rd to go to the next real finishers, and a fair draw only when time ran out first.
- Given five runners crossing in order, When the race ends, Then places 1, 2 and 3 are the first three crossings (FR-68, BR-10)
- Given two runners crossing in one step at 30.205 s and 30.210 s for places 2 and 3, When the step resolves, Then the earlier takes place 2 (BR-03)
- Given one crossing before T, When the clock reaches T, Then places 2 and 3 are each picked uniformly from the runners not yet placed, in place order, and every other runner is DNF (FR-68, D20-3 rule 2)
- Given no crossing before T, When the clock reaches T, Then place 1 is the first draw of the timeout stream as in versions 1 to 4, then places 2 and 3 follow (D20-3)
- Given two runners, When the race ends, Then exactly two places exist (FR-59, BR-02)
- Given 100,000 seeded 8-runner races ending with no crossing and 100,000 ending with one crossing, When place counts per lane and per role are tested, Then chi-square p > 0.01 for every randomly filled place (NFR-24)

##### Story 6.7: Spectator-first race screen
As a spectator, I want the race to fill the screen with every drawn runner named and clear of the others so that I can follow anyone.
- Given RACING at 1280x720 and 1920x1080, When measured, Then the race area is ≥ 75% of the viewport, the bottom control band ≤ 10% of its height, and only one ranked list of names shows (NFR-18, FR-17)
- Given 3 seeded 200-runner races at the 60 s preset, When frames are measured, Then figure overlap and tag collisions meet NFR-19 and NFR-20, and the followed runner sits at 35% to 45% of the race-area width per NFR-21
- Given a 40-code-point name, When its tag shows, Then it shows 18 code points and "…", and the leaderboard and find result show it in full (FR-52, FR-47)
- Given two tags that would overlap, When drawn, Then the lower-ranked runner's tag hides, and the leader's and the followed runner's tags stay (FR-52)
- Given the start line and RACING, When drawn, Then the scenery shows a textured track, distance markers every 10%, a finish line and two parallax layers, all code-drawn, within NFR-22 (FR-62)
- Given any screen, When the text is audited, Then it uses two type styles, and the yellow accent appears only on active states, the followed runner and the clock, leader and winner (FR-63)
- Given the progress bar, When RACING, Then it shows the track line, the leader marker, the followed runner, the camera window and the leader's percentage (FR-25)
- Given 200 runners on the reference laptop, When racing with this screen, Then NFR-01 holds (Task 6.a)

##### Story 6.8: FinalStretch, Finishing and race events
As a spectator, I want the end of the race to build up so that the finish feels like an event.
- Given each preset, When D20-2 fires, Then FinalStretch starts once, the camera tightens and the clock shows enlarged, and no runner's movement changes (FR-57, D20-2)
- Given a winner recorded before D20-2 fires, When the race goes on, Then FinalStretch never starts (D20-2 rule 1)
- Given the clock at any point of RACING, When shown, Then it counts down to 0:00 as time remaining and never shows elapsed time (FR-51)
- Given the top 10 change order, When drawn, Then the rows move within 300 ms; a lead change is announced at most once every 3 s; under reduced motion rows move without animation (FR-61)

##### Story 6.9: Verification, Podium and Final results
As a host, I want the result confirmed and shown on a podium so that nobody disputes it.
- Given a finish, When Verification shows, Then its still is drawn from the deciding-step positions in the snapshot (equal to the engine's values, not the screen's smoothed ones), with crossing times to 0.01 s, for 2.0 to 3.0 s (FR-58, NFR-23)
- Given places filled at random, When Verification shows, Then it names each such place as a random pick among the {m} runners not yet placed (FR-58)
- Given the Podium, When it shows, Then places 1 to 3 show with names, role names, times or "random pick", confetti and the winner's victory animation (FR-59)
- Given Final results, When they show, Then the title is "Kết quả chung cuộc" / "Final results", DNF runners come last by distance with "Chưa về đích" / "DNF", and no text says official (FR-60)
- Given V060 "Người Tạo Bằng Chứng Ngoại Phạm" wins, When the Podium shows, Then the role name shows in full on at most two lines (FR-35)

##### Story 6.10: Stop to Cancelled
As a host, I want a stopped race to say so plainly and show where everyone was so that the room is not left guessing.
- Given RACING with no winner, When the host confirms Stop race, Then Cancelled shows "race stopped, no winner" within 1 s, then the standings at stop marked as not a result, with New race only (FR-40, NFR-16)
- Given the standings at stop, When compared with the last snapshot before the stop, Then every runner's position matches (A-142)
- Given the standings at stop, When the host selects New race, Then the Rules card or Setup shows with names and clock kept (FR-24, NFR-16)

##### Story 6.11: Vietnamese microcopy
As a Vietnamese host, I want the reviewed wording so that the screen reads naturally.
- Given Vietnamese mode, When the arena and stop control show, Then the nine strings of A-158 replace the old ones, and the English strings of A-158 show in English mode (FR-64)
- Given both languages, When every screen state is checked at 1280x720 and 1920x1080, Then NFR-14 holds, tags excepted (NFR-14)

## 6. Traceability spine

| Goal | Impact | AG | UC | Context | Option | Epic/Story |
|---|---|---|---|---|---|---|
| G-01 | starts a race in under a minute | AG-01, AG-02 | UC-01, UC-02 | Race Setup, Role Catalog | B | Epic-2 / 2.1, 2.2 |
| G-02 | trusts the result | AG-03 | UC-03 | Race | B | Epic-1 / 1.3, 1.4 |
| G-03 | trusts the result | AG-02, AG-03 | UC-02, UC-03 | Race, Role Catalog | B | Epic-1 / 1.1, 1.2, 1.5 |
| G-04 | stays watching to the end | AG-03, AG-06 | UC-03, UC-06 | Race Spectacle | B | Epic-3 / 3.1, 3.2; Epic-5 / 5.2 |
| G-06 | adds roles without code | AG-08, AG-09 | UC-08, UC-09 | Role Catalog, Race Spectacle | B | Epic-4 / 4.1, 4.2, 4.3; Epic-1 / 1.2 |
| G-04 | stays watching to the end | AG-07 | UC-07 | Race Spectacle | B | Epic-5 / 5.2; Epic-2 / 2.3 |
| G-05 | runs several rounds in a row | AG-05 | UC-05 | Race | B | Epic-2 / 2.3 |
| G-05 | stops a wrong race with no winner | AG-10 | UC-11 | Race | B | Epic-1 / 1.6; Epic-2 / 2.4 |
| G-07 | recognizes every character | AG-02, AG-04 | UC-02, UC-04 | Race Spectacle, Role Catalog | B | Epic-2 / 2.2; Epic-4 / 4.2, 4.3 |
| G-08 | runs the game in Vietnamese or English | AG-07 | UC-07 | Race Spectacle | B | Epic-2 / 2.5 |
| G-01 | starts a race in under a minute (Rules card, start line, options) | AG-01, AG-11 | UC-01, UC-02, UC-12 | Race Setup, Race Spectacle | B | Epic-6 / 6.1, 6.2 |
| G-02, G-03 | trusts the result (race runs on, three prizes, fair fill, verification) | AG-03, AG-12, AG-13 | UC-03, UC-04, UC-13 | Race | B | Epic-6 / 6.3, 6.4, 6.5, 6.6, 6.9 |
| G-04 | stays watching to the end (spectator-first screen, FinalStretch, events) | AG-06, AG-13 | UC-03, UC-06 | Race Spectacle | B | Epic-6 / 6.7, 6.8 |
| G-05 | stops a wrong race with no winner (Cancelled) | AG-10 | UC-11 | Race Spectacle | B | Epic-6 / 6.10 |
| G-08 | runs the game in Vietnamese or English (microcopy) | AG-07 | UC-07 | Race Spectacle | B | Epic-6 / 6.11 |

## 7. Registers

### Assumptions

| ID | Assumption | Default taken | Status |
|---|---|---|---|
| A-01 | The lane race in requirements-source.md is the direction; Virgo's explicit approval at the direction gate is pending | from the brainstorm step | confirmed (P1 approved by Virgo 2026-12-04) |
| A-02 | Replaced 2026-12-04. The MVP ships Virgo's 195-role registry from `role-roster-195.json` (roster "Ma Sói: The Grand Grimoire", ids V001 to N195). The race uses id, both names, faction and color only; the ability text is catalogue data and never affects the race (BR-01). The engine stays registry-agnostic (FR-30). The setup screen credits the roster as original and unofficial (FR-38). Version 1 text: an 8-role placeholder registry P01-P08, fragment not used. | Virgo's roster and change request of 2026-12-04 | adopted (Q-01 closed) |
| A-03 | Sprites are original, one distinct character per role, code-drawn with no image model (C-02); Virgo's reference sheet is a style reference only. The publisher's card illustrations are never copied or traced. The card images in Virgo's role file are his own art (Q-03), and on 2026-12-07 he said they cover all 195 roles: they are the roles' portraits, mapped through the asset manifest (FR-32, Story 4.3); they are never an input to drawing a sprite (WI-04 Brief A-92 and Q-07, `docs/delivery/WI-20261204-04/solution-brief.md`, accepted by Virgo at G0 on 2026-12-08; handoff.md 2026-12-08: card art "is not required for generation"). No file has arrived. Until a role's art exists, its runner and portrait are placeholders in the faction colour, the portrait labelled with the role name (FR-31, FR-36). | Virgo's answers of 2026-12-04, 2026-12-07 and 2026-12-08 (handoff.md) | adopted (Q-03, Q-06 closed) |
| A-04 | Rewritten 2026-12-10. Pace-to-clock is always on and fixed: one factor scales every runner's base speed so the expected first finish lands at 90% of the race clock, within 85% to 95% (FR-34, NFR-13). It ships in WI-20261210-01, not WI-20261204-05, and the host cannot change it (MV-18 stays not adopted). The spec's rule stands: first over the line wins, a uniform pick if nobody crossed. Version 4 text: 85%, a build setting on by default, shipping with Epic-5. | Virgo's answers of 2026-12-10 (handoff.md), rows 12 and 15 | confirmed |
| A-05 | Rewritten 2026-12-07 (Tốp đầu), amended 2026-12-10. Characters are drawn only in the camera view, which follows the followed runner (the leader by default); each drawn character runs in its own track row with a floating name tag; every runner appears on the progress bar; one top-10 leaderboard stays on screen; find-a-name pins a runner and the camera follows it for 3 s. Version 2 text: scrolling lanes of at least 24 px, rendering only visible lanes. | Virgo's decision 2 of 2026-12-07; design review C1; Virgo 2026-12-10 (lanes, tags) | built in WI-02; version 5 changes re-measured in Task 6.a |
| A-06 | "Race clock" is the host-set race duration; "start countdown" is the 3 s 3-2-1 before RACING, state START_COUNTDOWN. | resolves issue 5 | adopted |
| A-07 | Rewritten 2026-12-10. The race clock is one of six presets, 30, 60, 90, 120, 180 and 300 s, default 60. Version 4 text: whole seconds, minimum 22 (spec gives no minimum; version 2 assumed 10; Virgo first chose 16, then 22 after P2). | Virgo's answers of 2026-12-10 (handoff.md), row 13 | confirmed |
| A-08 | Blank lines are skipped, not errors; duplicates compare after trim, Unicode NFC and case folding (Vietnamese diacritics). | standard practice | adopted |
| A-09 | Names longer than 40 code points are rejected (label readability). | standard practice | adopted |
| A-10 | Reference desktop: 1920x1080, 60 Hz, mid-range laptop with integrated GPU, latest stable Chrome. | standard practice | adopted |
| A-11 | No server, no accounts, no persistence across sessions; New race prefill, the stopped-race prefill and the language choice live in memory. | from spec (browser-only stack) | adopted |
| A-12 | Rewritten 2026-12-07, amended 2026-12-10. Race again keeps participants and roles, uses a new seed and lands on the start line; New race returns to the Rules card or Setup prefilled; Stop race, offered in START_COUNTDOWN and in RACING before a winner is recorded, behind a confirmation, ends the race with no winner and shows Cancelled, then the standings at stop (FR-39 to FR-41). Version 2 text: no control to abort a race while RACING. | Virgo's decision 1 of 2026-12-07; Virgo 2026-12-10 rows 4, 6, 18, Q-23 | confirmed (2026-12-07); amendments confirmed 2026-12-10 (rows 4, 18, Q-23) |
| A-13 | "Eligible participants" for the timeout pick means all runners, since none crossed. Exact ties on interpolated crossing time break by a seeded draw, not by lane order. | standard practice | adopted |
| A-14 | Amended 2026-12-10. Final rankings: places 1 to 3 (FR-68), then the other runners who crossed by crossing time, then DNF runners by distance covered when the race ended (A-163); a place filled at random is tagged as a random pick. Live leaderboard shows the top 10. | standard practice; Virgo's answers of 2026-12-10 (handoff.md) rows 12, 16 | adopted |
| A-15 | Superseded 2026-12-10 by A-143 (track rows). Version 3 text: each runner keeps a fixed depth slot (vertical offset and draw order) from its lane, so overlapping sprites in the camera view always overlap in the same order. | - | superseded |
| A-16 | Simulation runs on a fixed 60 Hz timestep driven by wall-clock time; after a stall or hidden tab it catches up, capped at 5 s of steps per frame; catch-up may span frames and the winner decision waits for it (A-34). | standard practice | adopted |
| A-17 | Revised 2026-12-07. The 15 MB initial download covers the app and the placeholder art only; 195 distinct characters will not fit it (design review E-08), so character art loads behind Setup (A-68, NFR-17). | standard practice | adopted |
| A-18 | Rewritten 2026-12-09 by Virgo (WI-02 Brief item 11): the reference phone is an iPhone, measured in Safari. No model is named and none was available on 2026-12-09, so NFR-02 is not proven. Version 4 text: a mid-range Android phone from the last 3 years, latest Chrome. Aligned in version 5. | handoff.md 2026-12-09 | confirmed |
| A-19 | No Jira context and no CodeGraph: the repo has no application code, so there is no as-is behaviour to analyze. | from prompt | adopted |
| A-20 | One host operates one device at an event; spectators watch a shared screen and do not interact. | from spec §1, §10 | adopted |
| A-21 | Paste-to-race targets: ≤ 5 host actions (≤ 4 until version 4; the start line adds one, A-139), under 60 s, and ≤ 10 s of screen waiting (reveal plus start countdown). The spec's 60 is the default clock, not this target. | proposed target (G-01, NFR-07) | proposed |
| A-22 | Desktop frame-rate target: median ≥ 55 fps, 1% low ≥ 45 fps with 200 runners over a 60 s race. | proposed target (NFR-01) | proposed |
| A-23 | Phone frame-rate target: median ≥ 30 fps with 200 runners. | proposed target (NFR-02) | proposed |
| A-24 | Clock accuracy target, revised by MV-12: expiry decided at simulation time T exactly; display within 100 ms of wall clock on every frame. | proposed target (NFR-03) | proposed |
| A-25 | Restart targets: the start line (READY) within 1 s; heap after 20 Race again or stop cycles within 10% of heap after the tenth (the first until version 4; Virgo's FE5-01 ruling of 2026-12-09, carried into WI-03). | proposed target (G-05, NFR-08, NFR-16) | accepted by Virgo 2026-12-09 (WI-02 Brief), baseline changed by his ruling |
| A-26 | Load target: interactive setup screen within 5 s on a 50 Mbps connection. | proposed target (NFR-11) | proposed |
| A-27 | Test sample sizes and thresholds: 10,000 seeded races for the one-winner check; 100,000 8-runner races for fairness; 100,000 shuffles each of an 8-role deck and of the 195-role roster deck (about 513 expected per role and position cell); chi-square p > 0.01. | proposed target (G-02, G-03, NFR-04 to NFR-06) | proposed |
| A-28 | Readability targets: UI text contrast ≥ 4.5:1 (WCAG 2.2 AA); race clock digits ≥ 48 px at 1920x1080. | proposed target (NFR-09) | proposed |
| A-29 | Name label target: participant names ≥ 12 px tall at 1920x1080 in floating name tags (captions until version 4), leaderboard and progress-bar pin. | proposed target (NFR-10) | accepted by Virgo 2026-12-09 (WI-02 Brief item 1 to 10) |
| A-30 | Rewritten 2026-12-10. Pacing band: per preset, over 10,000 seeded races per runner count, the first finish lands between 85% and 95% of the race clock in ≥ 90% of races for 8 or more runners, and between 80% and 100% for 1 to 7 runners (Virgo, row 21); the median lies between 88% and 92% (proposed). Tested at 1, 7, 8 and 200 runners. Version 4 text: ≥ 90% between 60% and 100%. | Virgo's rows 15 and 21; the median band is proposed | windows and share confirmed by Virgo 2026-12-10 (row 21); median proposed |
| A-31 | Setup feedback: count and preview update within 200 ms for 200 names. | proposed target (FR-03) | proposed |
| A-32 | Amended 2026-12-10. A found runner is pinned on the progress bar and the camera follows it for 3 s, panning to it (A-160); on the reveal, its card is highlighted for 3 s. | proposed target (FR-26) | accepted by Virgo 2026-12-09; pan added in version 5 |
| A-33 | Supported browsers: latest 2 stable versions of Chrome, Edge, Firefox and Safari (spec §10 names none). | standard practice (NFR-12) | adopted |
| A-34 | Expiry time T is measured in simulation time, which follows the wall clock (T = race clock seconds after race time 0). After a stall or hidden tab, catch-up simulates every step up to T before any timeout pick, so a runner who would have crossed before T still wins; the winner is announced when catch-up completes. | standard practice | adopted |
| A-52 | Virgo's "add random" means the roles are dealt at random from the 195, which the shuffled-deck rules already do (FR-10, FR-11, BR-05). No new feature is added for it. | orchestrator's reading, confirmed by Virgo 2026-12-04 (handoff.md) | confirmed (Q-05 closed) |
| A-53 | Vietnamese role names are at most 32 code points and are shown in full, wrapping to at most two lines, never truncated. The longest roster name is "Người Tạo Bằng Chứng Ngoại Phạm" (V060): 31 code points in NFC. The next longest is 25. The role name is not drawn in the arena's floating name tags (FR-52 puts the participant name there); where design adds it, FR-35 applies. Participant names keep their own 40-code-point limit (FR-06, A-09). | standard practice, from the roster data | adopted |
| A-54 | Withdrawn 2026-12-07: Virgo chose one distinct character per role, not a shared body (decision 4). Batches stay (A-72). Version 2 text: parts-based, batched option with a shared body, per-role headwear, item and cloak colour. | - | withdrawn |
| A-55 | The roster also supersedes the "Ultimate Deluxe role pool" wording in spec §1 and §3: the role pool those sections load and deal from is the 195-role roster. The shuffled-deck rules in §3 are unchanged. | follows from the change request and C-03 | adopted |
| A-60 | Stop race guard: a confirmation dialog ("Dừng đua?" / "Stop the race?", no winner will be declared) with the keep-racing choice focused by default, Escape cancels; the start countdown and race keep running behind it, so the guard cannot pause or slow the race. Kept by Virgo on 2026-12-10 ("Keep the dialog"); a confirm now leads to Cancelled. | standard practice for a destructive action | accepted by Virgo at P2 (2026-12-07); kept 2026-12-10 |
| A-61 | Default interface language is Vietnamese (role names and the audience are Vietnamese); the choice holds for the session in memory only (A-11). Role names show in the active language (`name_vi` or `name_en`); participant names are never translated. | standard practice | accepted by Virgo at P2 (2026-12-07) |
| A-62 | Vietnamese button texts: "Chia vai" (Deal the roles), "Bắt đầu đua" (Start the race), "Đua lại" (Race again), "Cuộc đua mới" (New race), "Dừng đua" (Stop race; "Dừng cuộc đua" until version 4, changed by the accepted microcopy, A-158). Version 5 adds "Ra vạch xuất phát" (To the start line), "Xuất phát lại" (Restart countdown), "Tiếp tục" (Continue) and "Kết quả chung cuộc" (Final results); the design step may refine the new ones. | design review M7; Virgo 2026-12-10 rows 5, 11 | accepted by Virgo at P2 (2026-12-07); new labels proposed |
| A-63 | Art cell 128x128 px, figure up to about 112 px tall, feet on the baseline at y = 120, bottom-centre anchor, facing right toward the finish. Frames: 8 for every animation (idle, run, victory, defeat; Virgo 2026-12-08, replacing idle 4, victory 6, defeat 6). Code-drawn figures are drawn up to about 56 px tall on a 64 px canvas (37 to 56 px in the pilot) and scaled 2x (C-02). | design review E-03, E-05; Virgo 2026-12-07 and 2026-12-08 | accepted by Virgo at P2 (2026-12-07); frame counts changed by Virgo 2026-12-08 |
| A-64 | Idle plays while runners wait on the start line and during START_COUNTDOWN. Since the race runs on (version 5): victory plays for the winner from its crossing, idle for each later finisher after its crossing, and defeat for every drawn DNF runner once FINISHED is entered. This gives both kept animations a screen (Virgo's decision 5). | standard practice | accepted by Virgo at P2 (2026-12-07); the 2026-12-10 amendment (per-crossing victory and idle, defeat for DNF) is proposed |
| A-65 | Camera display scale: characters at 0.5x to 1.0x of the 128 px art cell on a 1280x720 stage, scaled with the stage; the followed runner at 1.0x. The floor was 0.6x until version 4 (A-154). | design review E-03 and arena table; version 5 | accepted by Virgo at P2 (2026-12-07); floor proposed |
| A-66 | Find matching: prefix match on the participant name after trim, NFC, case folding and removing Vietnamese diacritics (đ read as d); one match is pinned and cut to; several are listed, up to 10; none gives "not found". | design review H8, E-13; MV-20 | accepted by Virgo at P2 (2026-12-07) |
| A-67 | The camera follows the leader by default, keeping the followed runner at 35% to 45% of the race-area width; a find makes the found runner the followed runner for 3 s, then the leader is followed again; a Follow the leader button returns at once. Moves are pans of at most 400 ms (A-160). | design review C1 fix for FR-27; review P0 camera | accepted by Virgo at P2 (2026-12-07); position and pan proposed |
| A-68 | Character art loads behind Setup from page load, so it does not count against NFR-11; the art of a 200-runner deal is ready within 10 s of Deal the roles (NFR-17). Sizes are estimates until Task 3.a measures them; Task 4.a measured about 6 KB of WebP per code-drawn role (WI-04 pilot report). | design review E-08, M10 | accepted by Virgo at P2 (2026-12-07) |
| A-69 | Debug seed rule: each Race again seed is a fixed 32-bit mix of the previous race seed, computed by the app (WI-03) and passed to the engine; without a debug seed the app draws each seed with `crypto.getRandomValues` (Brief A-42). | standard practice; MV-11 | accepted by Virgo at P2 (2026-12-07) |
| A-70 | `name_en` is validated like `name_vi` (non-blank, at most 32 code points, unique) because English mode shows it; the roster's longest `name_en` is V065 "Blacksmith Apprentice", 21. This replaces Brief A-57's "`name_en` not validated". | follows from Virgo's decision 6 | accepted by Virgo at P2 (2026-12-07) |
| A-71 | Stop race is not offered in READY (New race covers it), nor in RACING once 1st place is recorded (the race runs on), nor in FINISHED or WINNER_CELEBRATION. | standard practice; Virgo 2026-12-10, row 18 ("Until the winner crosses") | accepted by Virgo at P2 (2026-12-07); amendment confirmed 2026-12-10 (row 18) |
| A-72 | Art arrives in batches of about 25 roles, best-known first; there is no batch 0 shared body. The generic placeholder sprite set (one greyscale character with idle, an 8-frame run, victory and defeat in art cells, tinted with the faction colour at runtime, design review E-06 extended to all four animations) covers every role without art (FR-31). | Virgo's decisions 3 and 4; design review E-06 | accepted by Virgo at P2 (2026-12-07) |
| A-73 | Withdrawn in observer round 1: it was a numbering note, not an assumption. The note is kept once, in section 0 ("Numbering"). | - | withdrawn |
| A-74 | Camera extent: the camera view spans a fixed share of the course around the followed runner and draws at most 10 characters, the highest-ranked in the span (ties by lane order); while a found runner is followed and not already drawn it replaces the lowest-ranked one, so never more than 10 (FR-17). At the start all 200 runners share the span, so the first 10 by lane order are drawn; the rest are on the progress bar. The design step sets the span. | design review M9; observer M-03; amended 2026-12-10 | accepted by Virgo at P2 (2026-12-07); the 2026-12-10 amendment (span around the followed runner) is proposed |
| A-137 | Flow states are app states laid over one engine state each (D19 mapping). Beats (Verification 2.5 s, Cancelled 2 s) are timed on the app's wall clock, as the built 3-2-1 overlay is. The engine knows nothing of them. WI-03 AC-FE-10 (a) gives way: the screen comes from the engine state plus the app's flow state. | standard practice; R-003 (the engine reads no time) | proposed |
| A-138 | The Rules card has three short statements (looks only, first over the line wins, a fair random pick at zero) and one Continue button. It shows at load and after New race while the option is on. It sits before the pasted list, so it is not counted in G-01. | Virgo's answers of 2026-12-10 (handoff.md) row 1 ("Map onto today") | proposed |
| A-139 | The start line is reached from the Reveal by one host action, To the start line ("Ra vạch xuất phát"), because the host must be able to read the reveal first. Race again lands on the start line directly. G-01 and NFR-07 become ≤ 5 actions. | Virgo's answers of 2026-12-10 (handoff.md) row 1 ("Ready = runners lined up in their lanes on the start line") | proposed |
| A-140 | Countdown restart, no engine change: the app calls `advance(now)`; if the state is still START_COUNTDOWN, it calls `stopRace(now)`, then `confirmSetup` with the same names, clock and seed, then `revealDone()`, and shows the start line with no stop notice. `dealRoles` is fixed by the deal stream, which `confirmSetup` rebuilds from the seed, so the deal is identical; no movement is drawn before race time 0, so the race is draw for draw the same. Keeping the seed also means a host cannot re-roll the race by restarting. The landing is the start line (Ready), as Virgo's words say, not Assembly as his diagram's edge reads. The alternative is a new engine command `restartCountdown`, which changes `src/engine` | Virgo's answers of 2026-12-10 (handoff.md) row 2; `src/engine/game.ts`, `roles.ts` read 2026-12-10 | confirmed by Virgo 2026-12-10 (A-140) |
| A-141 | Random place picks, in place order: each pick is the timeout stream's `nextInt` over the count of runners not yet placed, indexing them in lane order. With no crossing, the pick for place 1 is the same first draw as versions 1 to 4. Lane order only indexes the candidates; every candidate has the same chance (NFR-24) | standard practice; `src/engine/winner.ts` | proposed |
| A-142 | Standings at stop: after a stop the engine keeps no positions (`toSetup`), so the app calls `advance(now)`, keeps that `snapshot()`, then calls `stopRace(now)` with the same `now`, which simulates no further step. If `advance` records a winner, the stop is discarded (FR-41). The standings are shown in race order by distance, marked "not a result". | `src/engine/game.ts` read 2026-12-10 | proposed |
| A-143 | Track row: one per drawn character, fixed for the race, derived from the lane by one fixed rule the design step chooses (for example lane mod the number of rows). Render-only: no engine code reads it. Because it derives from the lane alone, the lane fairness tests cover it. | shaping brief (2026-12-10), item 4; R-001 | proposed |
| A-144 | "Every runner gets a floating name tag" is read as every drawn character, at most 10 at a time in the camera view; every one of the 200 runners has a marker on the progress bar. Drawing all 200 as characters would need about 195 run strips resident (about 100 MB of textures, against R-011's 64 MB and the 48-strip cap), and 200 tags at 12 px cannot fit one screen without collisions. | Virgo's answers of 2026-12-10 (handoff.md) (names and overlap); R-011; ADR-003 | confirmed by Virgo 2026-12-10 (A-144) |
| A-145 | Floating name tags show at most 18 code points, then "…", because a tag must sit over one figure; the leaderboard, find result, Podium and Final results show the full name. This is the one exception to FR-47's "never shortening" and NFR-14's "no ellipsis". | standard practice | proposed |
| A-146 | Tag collisions: when two visible tags would overlap, the lower-ranked runner's tag hides; the leader's and the followed runner's tags never hide. The followed runner's marker is a shape or outline, not colour alone (WCAG 2.2, 1.4.1). | review P0 "distinct marker for the followed runner"; standard practice | confirmed by Virgo 2026-12-10 (row 19, "Lower rank hides") |
| A-147 | FinalStretch starts when no winner is recorded and the remaining clock is at most 10% of the clock plus 10 s, which is 10 s before the expected first finish at every preset (D20-2 table). This replaces both triggers of Virgo's row 3 ("the last 10 s of the clock" and "about 85% of the track"): under the version 5 pacing the last 10 s of the clock fall after the winner, in Finishing, and 85% of the track fires minutes early at long presets. Nothing special marks the last 10 s of the clock in Finishing; the clock keeps counting down (FR-51). The enlarged clock shows through FinalStretch. | Virgo's answers of 2026-12-10 (handoff.md) row 3 and his clock note | confirmed by Virgo 2026-12-10 (A-147) |
| A-148 | Verification lasts 2.5 s, inside Virgo's 2 to 3 s. Its still uses the deciding-step positions the engine keeps (FR-69), not the arena's smoothed screen positions, and its times come from the snapshot to 0.01 s. | Virgo's answers of 2026-12-10 (handoff.md) rows 3, 9 | proposed |
| A-149 | Race again stays, from the Podium and Final results to the start line. Virgo's diagram shows only "Results → Rules: New race", but FR-23, G-05 and NFR-08 are accepted and his answers do not drop them. | accepted FR-23; shaping review (2026-12-10) | confirmed by Virgo 2026-12-10 (A-149) |
| A-150 | Stop race is offered until the winner crosses: in START_COUNTDOWN, and in RACING (Racing and FinalStretch) while no winner is recorded; it is withdrawn once 1st place is recorded, and a stop confirmed in the step that records it is discarded (FR-39, FR-41). Once all P places are decided by crossings, a Skip to results control ("Xem kết quả" / "Skip to results") appears; it ends the race at once and marks every runner still running DNF (FR-70). Before the places are decided there is no skip, so a place is never drawn while a runner could still cross for it (BR-10). | Virgo 2026-12-10, row 18 ("Until the winner crosses"); Q-24 ("Yes, after 3rd place") | confirmed by Virgo 2026-12-10 (row 18, Q-24) |
| A-151 | The Podium stays until the host selects Final results; Cancelled shows for 2 s, then the standings at stop. | standard practice | proposed |
| A-152 | Rule options: Show Rules card (default on) and the clock preset (default 60 s). They live in memory for the session (A-11), are kept across Race again and New race, return to defaults on reload, and are locked from Start the race until the result or the standings show. Virgo's row 8 examples "podium places" and "pace-to-clock on or off" were withdrawn by his rows 15 and 17. | Virgo's answers of 2026-12-10 (handoff.md) rows 8, 10, 13, 15, 17 | proposed |
| A-153 | Layout targets: race area ≥ 75% of the viewport (the review says 75 to 80%), the bottom control band ≤ 10% of the viewport height, the followed runner at 35% to 45% of the race-area width (the review's "viewport width", read as the race area), until it is within 10% of the finish. | review "Recommended layout" and camera row | proposed |
| A-154 | Overlap and scale: the cell floor drops from 0.6x to 0.5x so up to 10 track rows fit the race area at 1080p (10 rows at 0.6x need about 1,150 px before overlap); figure boxes may overlap by up to 20% in ≥ 95% of frames, never more than 50%. Geometry (row count, pitch) is the design step's job. | shaping brief (2026-12-10), item 5; NFR-15 arithmetic | confirmed by Virgo 2026-12-10 (row 20, "Accept 0.5x, ≤20%") |
| A-155 | Scenery is code-drawn like the characters (C-02), original (R-005), checked before it ships (R-013 applies by analogy), and within ≤ 1 MB download and ≤ 16 MB texture memory. The details in FR-62 (distance markers every 10% of the track, at least two parallax layers) are proposed here, not taken from the review. | R-005, R-011, R-013 | proposed |
| A-156 | The two type styles are the two faces already shipped: Barlow Condensed (display) and Be Vietnam Pro (UI). The yellow accent is #FFD43B; purple #241B58 and #3B3078 stay the base. FR-63's "one icon set at one stroke weight" is the proposed reading of the review's "standardize iconography". | review palette; WI-02 AC-FE-01 (fonts) | proposed |
| A-157 | Rank animation: rows move to their new places within 300 ms; lead changes announced at most once every 3 s, never in the first 2 s of RACING; under reduced motion no movement, the live region still announces. | review "keep effects sparse"; WCAG 2.2 | proposed |
| A-158 | Microcopy (Virgo accepted all 9 Vietnamese strings; the English follows): Còn lại → Thời gian còn lại / Time left; Đang đua → Đang diễn ra / In progress; Dừng cuộc đua → Dừng đua / Stop race; Tốp 10 → Top 10 / Top 10; Đường đua, {n} người chạy → {n} người tham gia / {n} participants; Tìm tên → Tìm người chơi / Find a participant; Theo người dẫn đầu → Theo dõi dẫn đầu / Follow the leader; Tên đã tìm → Người chơi đã chọn / Selected participant; Máy quay → Vùng quan sát / View area. The stop dialog title follows: "Dừng đua?". | Virgo's answers of 2026-12-10 (handoff.md) row 5; `src/arena/strings.ts`, `src/app/strings.ts` | Vietnamese confirmed; English proposed |
| A-159 | "Người chơi" is allowed in Vietnamese interface strings because Virgo accepted it; the glossary's "participant" holds in English and in documents. | glossary; row 5 | proposed |
| A-160 | Camera moves are pans of at most 400 ms (the design's motion token, unbuilt in WI-02), cuts under `prefers-reduced-motion`. A find follows the runner for 3 s, as A-32. | review "smoothly follow the selected runner"; WI-02 FE-5 | proposed |
| A-161 | NFR-01 and NFR-02 keep their numbers. WI-02's 120.5 fps median (1% low ≥ 92.6) on the M4 Pro was measured with free overlap, no tags and no scenery; no phone was ever measured. Task 6.a re-measures with the version 5 screen before the rest is built, on the reference laptop Virgo named on 2026-12-09, the MacBook Pro M4 Pro (handoff.md, "Task 3.a gate: Virgo names the reference laptop"); the iPhone is still unnamed. | WI-02 `spike/task-3a-report.md`; shaping brief (2026-12-10), item 5 | proposed |
| A-162 | The pacing factor depends only on the clock and the runner count (the first of N runners crosses earlier as N grows: WI-01 measured 18.35 to 22.23 s for one runner and 18.32 to 19.17 s for 200 at today's base speed). It is set from recorded simulation runs in Task 6.b. Small fields have a wider spread, so Virgo set their window to 80% to 100% (row 21, NFR-13); R-12 tracks whether even that holds. | WI-01 Brief AC-FE-19 | proposed |
| A-163 | DNF runners are ordered by distance covered when the race ended (at T, or at Skip to results) in Final results, with the "Chưa về đích" / "DNF" tag and no time. | standard practice; engine `rank` already orders by position | proposed |
| A-164 | Fairness test sizes: NFR-05 at the 30 s preset only, since pacing scales every preset the same way and a 30 s race has the fewest steps; NFR-24 on a slowed test build, as WI-01's AC-FE-18 does, because a paced race rarely ends with open places. | A-27; WI-01 Brief AC-FE-18 | proposed |
| A-165 | The engine keeps its own clock check of 22 to 900 s, which accepts every preset; the presets are enforced by Setup (FR-02). No engine change is made for the presets. | `src/engine/game.ts` (CLOCK_MIN, CLOCK_MAX) | proposed |
| A-166 | The new chi-square checks (NFR-05's places 2 and 3, NFR-24) follow WI-01's rule (A-81, confirmed 2026-12-07): p > 0.01 for each check, and a failing check is rerun once with a fresh seed set before the failure counts. About 16 new checks at p 0.01 would raise a false alarm on about 15% of first runs; the rerun brings that near 0.2%. | WI-01 Brief A-81; observer round 1 | proposed |

### Hotspots

| ID | Hotspot | Status |
|---|---|---|
| H-01 | registry authority | resolved: Virgo's 195-role roster (A-02, C-03, Q-01 closed) |
| H-02 | card image ownership | resolved: Virgo's own art covering all 195 roles, files pending (A-03, Q-03 and Q-06 closed) |
| H-03 | pacing vs race clock | resolved: pacing fixed at 90% (A-04, FR-34); clock presets 30 to 300 s (FR-01) |
| H-04 | 200 runners on one screen | direction decided: Tốp đầu (A-05); frame rate and memory in Task 3.a |
| H-05 | "countdown" fork | resolved A-06 |
| H-06 | the version 5 screen (tags, track rows, scenery) on a frame rate proven without them, never on a phone | open: Task 6.a (A-161) |
| H-07 | "every runner" tagged: drawn characters or all 200 | resolved 2026-12-10: every character on screen (A-144, Q-22 closed) |

### Open questions

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-01 | Which file is the authoritative Ultimate Deluxe role registry? The fragment's roles N183-N195 do not look like that edition (sold with over 40 roles). | Supply the verified edition list with official Vietnamese names; MVP uses placeholders (A-02) | MVP not affected | Virgo | closed 2026-12-04: his 195-role roster `role-roster-195.json`, an original unofficial expansion (A-02, C-03) |
| Q-02 | Keep pace-to-clock (finish near 85% of the clock) on by default, off by default, or drop it? | On by default (A-04) | affects Epic-5 only | Virgo | closed 2026-12-04: on by default (handoff.md) |
| Q-03 | Are the registry's `cards/N1xx_*.png` images Virgo's own art? | Treat as not usable; generate originals (A-03) | MVP not affected | Virgo | closed 2026-12-04: his own art; files not yet supplied (A-03) |
| Q-04 | If the current Phaser major is newer than 3 at design time, stay on Phaser 3 as the spec names or move? | Phaser 4.2.1 (context-scan.md) | MVP not affected | Virgo | closed 2026-12-07: Phaser 4.2.1 (C-01) |
| Q-05 | By "add random", did you mean only that roles are dealt at random from the 195, or something more? | Random dealing only (A-52) | MVP not affected | Virgo | closed 2026-12-04: random dealing only (A-52) |
| Q-06 | How should art for 195 roles be made, and for how many roles will you supply card files? | Parts-based, in batches (A-54) | before Story 4.2 | Virgo | closed 2026-12-07: one distinct character per role, in batches; his card art covers all 195 roles (A-03, A-72) |
| Q-21 | A false start: should Restart countdown return to the start line with the same seed and deal, replayed by the app with no engine change (A-140), or should it go to Assembly as the diagram's edge reads, or redraw the seed? | Same seed and deal, start line, app replay. It cannot re-roll the race, and the engine stays untouched | blocks P2 | Virgo | closed 2026-12-10: "Start line, same seed" (A-140 confirmed) |
| Q-22 | "Every runner gets a floating name tag": every drawn character (up to 10 in the camera view, all 200 on the progress bar), or all 200 drawn at once? | Every drawn character (A-144). All 200 breaks R-011's 64 MB texture budget and cannot fit 200 readable tags | blocks P2 | Virgo | closed 2026-12-10: "Every character on screen" (A-144 confirmed) |
| Q-23 | Your race-flow diagram shows only New race after Results. Should Race again (same names and roles, new seed) stay? | Keep it, from the Podium and Final results to the start line (A-149) | blocks P2 | Virgo | closed 2026-12-10: "Keep both" (A-149 confirmed) |
| Q-24 | After the winner crosses, the others run on until all finish or zero (up to about 45 s at the 300 s preset). Should the host have a "skip to results" control? | No control now (A-150); add one later if events find the wait long | not blocking | Virgo | closed 2026-12-10: "Yes, after 3rd place": Skip to results once the places are decided (FR-70, A-150) |
| Q-25 | FinalStretch: your row 3 gave two triggers, the last 10 s of the clock and about 85% of the track. With pacing at 90% the first does not come before the winner, and the second comes minutes early at 300 s. Is a single trigger 10 s before the expected first finish right (A-147)? | Yes; it reads off the remaining time, as your clock note asks | not blocking | Virgo | closed 2026-12-10: "One trigger" (A-147 confirmed) |

Version 4 needed no new question. Version 5 added Q-21 to Q-25, all closed by Virgo on 2026-12-10; no question is open; numbering starts at Q-21 because Q-07 to Q-20 are taken by the Solution Briefs. The adviser's item on who stands 2nd and 3rd after a timeout was settled by Virgo on 2026-12-10 (rows 16 and 17), so it is written as FR-68 and not asked. Two items stay tracked in handoff.md and are not requirement questions: where the reference sprite sheet came from (style reference only, so it blocks nothing) and when Virgo's card files arrive (FR-36 covers the wait).

### Risks

Package risks are R-nn (two digits). Steering rules are R-nnn (three digits, `docs/steering/`); for example R-013 is a steering rule and R-13 a package risk.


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
| R-11 | Track rows, tags and scenery push the frame rate below NFR-01 or NFR-02; the phone has never been measured. Task 6.a first; RC-4 and SR-4 are the fallbacks | B |
| R-12 | Pacing cannot hold the windows for small fields: a one-runner race's first finish varied by about ±10% in WI-01's runs. Virgo set 80% to 100% for 1 to 7 runners (row 21); Task 6.b measures 1 and 7 runners, and a miss goes back to him before the merge (A-162) | B |
| R-13 | The engine change (race runs on, three picks) touches the trunk WI-01 proved; a slip breaks fairness or the one-winner rule. NFR-04, NFR-05 and NFR-24 run before merge (Task 6.b); Virgo set the tier to trunk | B |
| R-14 | A host uses Restart countdown hoping for a different race. It cannot help: the seed and deal are kept, so the restarted race is the same race (A-140) | B |

### Steering rule proposals (version 5, proposals only)

Virgo asked for four rule proposals on 2026-12-10 (handoff.md, row 7). They are written here only; `docs/steering/` is unchanged. Each becomes a rule only when Virgo approves it in his own message (R-007), through project-governance-agent, which assigns the R-nnn number. "SR" marks a proposal so it cannot be mistaken for a steering rule or a package risk.

| ID | Proposed rule | Scope | Kind | Evidence | Note |
|---|---|---|---|---|---|
| SR-1 | Run every race through the flow Rules, Assembly, Ready, Countdown, Racing, FinalStretch, Finishing, Verification, Podium, Results, with Cancelled after a confirmed stop; flow states are presentation over the engine's states and never draw randomness, read time inside the engine, or change the seed, deal, movement or places. | src/app, src/arena | principle | Virgo's diagram and answers of 2026-12-10; D19; BR-09; R-001, R-003 | Complements R-001 and R-003; does not loosen them |
| SR-2 | Lay out race screens spectator-first: the race area covers at least 75% of the desktop viewport, exactly one ranked list of names is on screen, and secondary controls sit in a band of at most 10% of the viewport height. | src/app, src/arena | convention | ui-review-2026-12-10.md; NFR-18 | Desktop only; phone layouts are Epic-5 |
| SR-3 | Use two type styles, a display style for the logo, race clock, countdown, announcements and winner and a UI style for the rest; use the yellow accent (#FFD23F, as built; P3 errata) only for active states, the selected or followed runner and key information. | src/app, src/arena, src/styles | convention | review "Visual design"; FR-63; A-156 | - |
| SR-4 | Amends R-010: draw all text in HTML over the canvas, in Vietnamese and English, with no clipped string at the accepted sizes, except that floating name tags may be drawn on the canvas if Task 6.a shows HTML tags miss NFR-01 or NFR-02; canvas tags must still meet NFR-10, NFR-20 and FR-52, follow the language toggle, and stay inside R-011's 64 MB phone texture budget. | src/arena | convention (change to R-010) | Virgo row 7 ("loosen R-010 for name tags"); ADR-003 (text in HTML over the canvas); R-011 | Canvas text needs glyph textures for Vietnamese diacritics in both faces, which count against the 64 MB; ADR-003 would need a new version. Screen readers do not see canvas text, so the leaderboard and live region stay the accessible source |

Also stale in steering, not proposed here: `docs/steering/product.md` says the arena shows "up to 10 characters shown around the leader, all runners on a course strip" (ADR-003). It stays true under A-144 but names the course strip, which version 5 calls the progress bar; project-governance-agent should refresh it if Virgo accepts version 5.

## Appendix A. Version 5 change detail

### A.1 Ids

- Changed: FR-01, FR-02 (clock presets replace free entry and the 22 s minimum); FR-12, FR-13 (start line); FR-16 (track row replaces the depth slot); FR-17 (one leaderboard, tags, no caption rail); FR-18, FR-19, FR-21 (race runs on, FINISHED at the end); FR-22 (Verification, Podium, Final results); FR-23, FR-24 (start line, Rules card); FR-25 (progress bar replaces the course strip); FR-26, FR-27 (camera follows and pans, 35-45%); FR-34 (pacing 90%, fixed, moved from Epic-5); FR-39, FR-40, FR-41 (Cancelled, stop only before a winner); FR-42 (Rules card at load); FR-47 (tags shorten); FR-48 (faction distribution named); FR-50 (start line idle). BR-02, BR-03, BR-04 (three places), BR-07 (command table), BR-08 (countdown restart is not a stop). NFR-01, NFR-02 (re-measure); NFR-04 (presets, places); NFR-05 (places 2 and 3); NFR-07 (≤ 5 actions); NFR-08, NFR-16 (heap compared with cycle 10, as Virgo ruled in WI-02 and WI-03; Cancelled); NFR-10 (tags); NFR-13 (85-95% band); NFR-14 (tag exception); NFR-15 (0.5x floor). G-01, G-04; C-01 (plain DOM and pnpm, aligning with Virgo's 2026-12-09 decisions); C-04. A-04, A-05, A-07, A-12, A-14, A-18 (iPhone in Safari, aligning with 2026-12-09), A-29, A-30, A-32, A-53, A-60, A-62, A-64, A-65, A-67, A-74. Glossary: race clock, participant, lane, camera view, lead pack, final rankings, Race again, New race, Stop race. UC-01 to UC-06, UC-11; D9, D11, D14, D15, D16, D17 (RC-3, RC-4), D18 roadmap and MoSCoW; D19 (engine lifecycle, command table); D20-1 (race runs on); Epic-5 (audio and mobile only); notes on Stories 1.3, 1.6, 2.1, 2.2, 2.3, 2.4, 3.1, 3.2; H-04's neighbours H-06, H-07.
- Added: FR-51 to FR-70; BR-09, BR-10; NFR-18 to NFR-24; NG-08; AG-11 to AG-13; UC-12, UC-13; glossary terms track row, followed runner, floating name tag, progress bar, race area, flow state, Rules card, rule options, start line, countdown restart, FinalStretch, Verification, Podium, Final results, Cancelled, standings at stop; D19 race-flow diagram and mapping table; D20-2 (FinalStretch), D20-3 (end the race and fill places); D15 `runner_result`, `standings_at_stop`; Epic-6 with Tasks 6.a, 6.b and Stories 6.1 to 6.11; A-137 to A-166; H-06, H-07; Q-21 to Q-25; R-11 to R-14; RC-4; steering proposals SR-1 to SR-4 (section 7, proposals only).
- Superseded: A-15 (depth slot, by A-143); the glossary row "Depth slot"; the course strip (renamed progress bar); Story 5.1 (moved to Story 6.5); FR-02's digit and range checks; the minimum clock of 22 s and maximum of 900 s at Setup (the engine keeps its check, A-165); the "pace-to-clock as a build setting" of A-04; Virgo's row 8 examples "podium places" and "pace-to-clock on or off" as options (withdrawn by rows 15 and 17).
- Also changed: A-21, A-25, A-71; glossary rows race clock, podium, timeout pick, final rankings; H-03 (both places); D8.
- Unchanged: every requirement, rule, goal, assumption and constraint not listed above. R-001's and R-003's fairness rules are only extended (BR-09, BR-10).

### A.2 Effect on other work

| Work item or document | Items amended or superseded by version 5 |
|---|---|
| Engine change (trunk) | Stories 6.4 to 6.6 change `src/engine` (race runs on, pacing, up to three random picks, deciding-step positions in the snapshot, and a skip command that ends the race once the places are decided, FR-70). Their fairness proof is NFR-04, NFR-05, NFR-13 and NFR-24 (Task 6.b). WI-01 Brief (SB-WI-20261204-01-v3) items amended: AC-FE-06 (a) (states follow the version 5 engine lifecycle in D19: RACING continues after the winner); AC-FE-07 (D20-1 rule 1 now lets the race run on, and D20-3 is added); AC-FE-08 (c), (d) (the winner is still reported by the step that decides it, but FINISHED now follows the last crossing or T); AC-FE-09 (clock range becomes the presets, and places are counted); AC-FE-10 (a 60 s clock with pacing; places 2 and 3 tested too, NFR-05); AC-FE-11 (replay includes every crossing time and the places); AC-FE-13 (b), (c) (rankings: places 1 to 3, then finishers, then DNF); AC-FE-15 (per-step budget unchanged, but a race now simulates until the last crossing or T); AC-FE-16 (a), (b) (stop refused once a winner is recorded; a discarded stop now runs on to FINISHED); AC-FE-18 (the timeout draw fills up to three places); AC-FE-19 (A-36's fixed timing gives way to the pacing factor). ADR-001 holds (pure core, injected time and seed); its driver DRV-01 extends from one winner to one winner and P places. Everything else in Epic-6 must leave `src/engine` unchanged, including the countdown restart (A-140) and the clock presets (A-165). |
| WI-02 Brief (SB-WI-20261204-02-v2) amended or superseded | AC-FE-04 (a) to (f) (camera span, 0.75 scale, depth row = lane mod 4, x range: replaced by track rows, the 0.5x to 1.0x range and the 35-45% placement); AC-FE-05 (course strip density bins: replaced by the progress bar of FR-25); AC-FE-07 (a) (wanted strips: the drawn set is unchanged, but defeat and victory now wait for FINISHED); AC-FE-08 (a) status strings (microcopy, A-158), (b) caption rail (superseded by floating name tags, FR-52), (c) leaderboard (stays, now the only list, FR-17); AC-FE-11 (b) cut for 3 s (now a pan and a 3 s follow, A-160); AC-FE-12 (b), (c), (d) (victory for the winner at its crossing, defeat for drawn DNF runners only at FINISHED; the timeout cut; `onFinishShown` 1,500 ms after the winner now follows FINISHED); As-built rulings "Camera A replaces B" and "RV-UX-02 rank chip not built" (both reversed by tags and track rows). AC-FE-14 (lifecycle) stands. |
| WI-03 Brief (SB-WI-20261204-03-v1) amended or superseded | AC-FE-02 (a) (clock field: presets, FR-01); AC-FE-03 (b) (Start the race moves from the Reveal to the start line, FR-55); AC-FE-05 (countdown gains Restart countdown, FR-56); AC-FE-06 (a) (Stop race withdrawn after a winner), (c) (confirm leads to Cancelled and the standings, not Setup); AC-FE-07 (the Winner screen becomes Verification, Podium and Final results, FR-58 to FR-60); AC-FE-08 (a) (Race again lands on the start line), (b) (New race goes to the Rules card); AC-FE-10 (a) (screen from the engine state plus the flow state, A-137); AC-DC-02's erratum "the rank chip (DA-05) is not built" (reversed by tags). AC-FE-09, AC-FE-11 to AC-FE-14 stand. |
| Design spec | (`design/design-spec.md` version 2 with its 2026-12-09 and 2026-12-10 errata): the Arena layout, Camera rules, the caption rail, the Winner screen and the string table need a design pass (ui-ux-designer-agent) for the race screen, the start line, the Rules card, Verification, the Podium, Final results and Cancelled, with the geometry NFR-18 to NFR-21 leave to it. |
| WI-20261204-05 | keeps audio and mobile only. |
| Steering | SR-1 to SR-4 await Virgo; `product.md`'s arena row needs a word change if version 5 is accepted. |

## Appendix B. Change logs of versions 3 and 4

Kept for history. Each version also has its own file: `discovery-package.v3.md`, `discovery-package.v4.md`.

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

## Errata of 2026-12-10, at P3 (design direction B picked)

Virgo's answers at P3 (handoff.md, "Design direction picked at P3", rows 22 to 25) amend version 5 as follows. The Brief for WI-20261210-01 carries them.

| Item | Amendment |
|---|---|
| FR-17, NFR-19 | The draw rule of design A-169 applies: a top-10 figure that would cover an already drawn one by more than 20% of the smaller box is not drawn in that frame and returns once below 15%; the leader and the followed runner are always drawn. NFR-19's "never above 50%" excepts the leader and the followed runner overlapping each other, in about 1% of frames (1.1% measured for B) while the host follows someone other than the leader; the Brief sets the test threshold. A found runner outside the top 10 replaces the 10th drawn figure (design A-186) |
| NFR-18 | In READY and START_COUNTDOWN the leaderboard lists the first 10 names with no rank numbers; ranks appear from RACING |
| SR-3, A-156 | The accent is the built #FFD23F, and the purples are the built values (design A-168), not the screenshot samples |
| A-178 (design) | The new Vietnamese labels are accepted; wording may be tuned in build |
