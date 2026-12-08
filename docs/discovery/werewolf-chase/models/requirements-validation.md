# Requirements validation: MA SÓI RACE (werewolf-chase)

2026-12-04 · camunda-senior-agent, modelling as analysis · Baseline: `discovery-package.md` version 2 (accepted) · Status: draft for Virgo

## Summary

The accepted requirements were modelled as one BPMN process and nine DMN decisions, then checked by scripts. The winner rule (D20-1) is complete: every feasible input fires exactly one rule, so a race can never end with zero or two winners. The setup, registry and deal rules are complete as well, and the real 195-role roster passes FR-09. The gaps are in the host flow, not the race logic. 32 of 64 state and command pairs have no stated outcome. Two state changes have no trigger. An invalid registry leaves the host stuck in SETUP. A reload loses everything.

**Findings: 0 blocking, 12 should-fix, 8 notes** (section 5). For 8 of them the Solution Brief already proposes a fix the package can adopt (list at the end of section 6).

These models are analysis artifacts. The product has no workflow engine and none is planned. The files are still valid BPMN 2.0 and DMN 1.3 for Camunda 8.9, and they open laid out in Camunda Modeler. Job types and decision ids name the engine or screen function each step stands for; nothing executes them.

## 1. Files and how they were checked

| File | Content |
|---|---|
| `race-flow.bpmn` | Process `RaceFlowProcess`: host flow from "Game opened" to a celebrated winner, Restart Race, New Race; race loop as an embedded subprocess; five event subprocesses (find runner, follow leader, sound and fullscreen, host command guard, game closed) |
| `decide-race-winner.dmn` | `DecideRaceWinner` (D20-1) |
| `validate-participant-setup.dmn` | `ClassifyNameLine`, `DecideSetupBlockers`, `DecideSetupOutcome` (DRD: blockers feed the outcome) |
| `validate-role-registry.dmn` | `CheckRoleEntry`, `DecideRegistryAcceptance` |
| `deal-roles.dmn` | `DecideDeckPlan`, `DecideDealStep` |
| `host-command-guard.dmn` | `DecideHostCommand` (FR-14, FR-23, FR-24, FR-26 to FR-28, A-12) |
| `tools/build_models.py` | Generates all six model files, with diagram layout |
| `tools/dmn_coverage.py` | Completeness and overlap check of every decision table; full output in `tools/dmn_coverage_output.md` |
| `tools/bpmn_paths.py` | Path, cycle and coverage enumeration of the process; full output in `tools/bpmn_paths_output.md` |

Commands, run from the `models` folder with Python 3.13 and only the standard library:

```bash
python3 tools/build_models.py
python3 <skill>/scripts/validate_model.py race-flow.bpmn *.dmn
python3 tools/dmn_coverage.py
python3 tools/bpmn_paths.py
```

Validator result on the last run, all six files together: `0 error(s), 0 warning(s) across 6 file(s). Modeler-ready: no blocking findings.` Each DMN file alone gives the same. `race-flow.bpmn` alone gives 8 `unresolved-decision` warnings, because the DMN files it calls are not part of that run.

`dmn_coverage.py` reads the tables from the DMN XML, so it checks what the files say, not a copy. It evaluates each rule's unary tests over an enumerated domain per input: every constant a rule compares against, one either side of it, and the values the requirements name (for example 200, 201, 10, 900, 32, 33). Combinations ruled out by a stated constraint are counted as infeasible and listed, not hidden. The FEEL evaluator has an assert-based self-check that runs before any verdict.

## 2. Decisions and hit policies

| Decision | Hit policy | Why |
|---|---|---|
| `DecideRaceWinner` | UNIQUE | D20-1 states First, but the script shows that no input matches two rules: rule 1 is the only one with a winner recorded, and rules 2 to 5 are disjoint. UNIQUE gives identical results today and flags any future overlapping rule, where FIRST would silently shadow it (MV-14) |
| `ClassifyNameLine` | COLLECT | One line can be counted, too long and a duplicate at once; FR-05 and FR-06 both ask to mark it |
| `DecideSetupBlockers` | COLLECT | Several reasons can block Start together and each is shown; an empty list means no blocker |
| `DecideSetupOutcome` | UNIQUE | Two disjoint rules on the blocker count; fed by `DecideSetupBlockers` (DRD edge) |
| `CheckRoleEntry` | COLLECT | One entry can break several FR-09 rules and each faulty entry is named; an empty list means a valid entry |
| `DecideRegistryAcceptance` | UNIQUE | Empty, faulty and clean registries are disjoint. It reads the aggregate of `CheckRoleEntry` over all entries (a multi-instance task), so the DRD has no edge between them |
| `DecideDeckPlan` | UNIQUE | Four disjoint rules over registry size and runner count; a second match would be an error |
| `DecideDealStep` | UNIQUE | Three disjoint rules before each card |
| `DecideHostCommand` | UNIQUE, no catch-all | Each rule comes from a stated requirement; a state and command pair with no rule returns null, which is exactly what the analysis needs to see |

PRIORITY and OUTPUT ORDER were not considered: Camunda 8 does not support them.

## 3. Coverage of FR and BR

"Validated" means a script exercised the element or rule. "Documented" means the requirement ID sits on a model element but the property is not something a flow or table can test.

| ID | Model element or decision rule | Status |
|---|---|---|
| FR-01 | `StartEvent_GameOpened`, `Task_EnterRaceSetup`; `DecideSetupBlockers` rule Range | validated |
| FR-02 | `DecideSetupBlockers` rules Empty, NotWhole, Range; `Gateway_SetupValid`; `Task_MarkSetupFaults` | validated |
| FR-03 | `ClassifyNameLine` rule Count; `Task_EnterRaceSetup` (200 ms target not modelled) | validated |
| FR-04 | `ClassifyNameLine` rule Skip | validated |
| FR-05 | `ClassifyNameLine` rule Dup; `DecideSetupBlockers` rule Dup | validated |
| FR-06 | `ClassifyNameLine` rule TooLong; `DecideSetupBlockers` rule Long | validated (unit open, MV-04) |
| FR-07 | `DecideSetupBlockers` rules Zero, Over | validated |
| FR-08 | `Task_ConfirmSetup`, `Gateway_SetupConfirmed`, `Task_CreateRaceSeed`, `Task_LoadRoleRegistry`; `DecideHostCommand` rule Confirm | validated (MV-01, MV-07) |
| FR-09 | `CheckRoleEntry` (5 rules), `DecideRegistryAcceptance`; `Gateway_RegistryValid`, `Task_ShowRegistryFaults`; roster run | validated (MV-01 to MV-06) |
| FR-10 | `Task_ShuffleDeck` | documented; shuffle uniformity is NFR-06, not modellable |
| FR-11 | `DecideDeckPlan`, `DecideDealStep`, `Task_DealRole`, `Task_ReshuffleDeck`; deal replay | validated (MV-16) |
| FR-12 | `Task_RevealCharacters`, `Event_ReadyToRace` | validated as a path (MV-08) |
| FR-13 | `Task_ChooseReadyAction`, `Event_StartCountdownElapsed` (PT3S), `Task_StartRaceClock`; `DecideHostCommand` rule Start | validated |
| FR-14 | `DecideHostCommand` rule StartElse | validated (MV-07, MV-09) |
| FR-15 | `Task_AdvanceRunners` | documented; independence from role, name and lane is statistical (NFR-05) |
| FR-16 | `Task_AdvanceRunners` | documented; lane geometry is rendering |
| FR-17 | none | not modelled: rendering of clock, status, leaderboard, lanes |
| FR-18 | `DecideRaceWinner` rule R2, `Task_DeclareFinisher` | validated |
| FR-19 | `DecideRaceWinner` rules R4 (and R3), `Task_PickTimeoutWinner` | validated (MV-13) |
| FR-20 | `DecideRaceWinner` rule R1, `Task_StopRunners` | validated |
| FR-21 | `Task_StopRunners` | validated as a path (MV-08) |
| FR-22 | `Task_CelebrateWinner` | documented; screen content is rendering |
| FR-23 | `Gateway_NextRace` Restart Race, `Task_DrawNewSeed`; `DecideHostCommand` rule Restart | validated (MV-09, MV-11) |
| FR-24 | `Gateway_ReadyChoice`, `Gateway_NextRace`, `Task_PrefillSetup`; `DecideHostCommand` rule NewRace | validated |
| FR-25 | none | not modelled: lane virtualization is rendering |
| FR-26 | event subprocess `SubProcess_FindRunner`; `DecideHostCommand` rule Search | validated (MV-20) |
| FR-27 | event subprocess `SubProcess_FollowLeader`; `DecideHostCommand` rule Follow | validated |
| FR-28 | event subprocess `SubProcess_ToggleSettings`; `DecideHostCommand` rule Toggles | validated |
| FR-29 | `Task_ApplySetting`; cue points named on start countdown, race start, finish, celebration | documented; audio is not modellable |
| FR-30 | `Task_LoadRoleRegistry`, `DecideRegistryAcceptance` rule Accept | documented; "no engine code change" is a build property |
| FR-31 | `Task_RevealCharacters` | documented; placeholder runner is rendering |
| FR-32 | none | not modelled: asset-loading rule at build and load time |
| FR-33 | `Task_CreateRaceSeed`, `Task_DrawNewSeed` | documented; reproducibility is a test property (MV-11) |
| FR-34 | `Task_AdvanceRunners` | documented (MV-18) |
| FR-35 | `Task_RevealCharacters`, `Task_CelebrateWinner`; roster run (longest name V060, 31 code points) | documented; wrapping is rendering |
| FR-36 | `Task_RevealCharacters` | documented; placeholder portrait is rendering |
| FR-37 | `Task_RevealCharacters` | documented; badge is rendering |
| FR-38 | `StartEvent_GameOpened`, `Task_EnterRaceSetup` | documented; screen text |
| BR-01 | `Task_ShuffleDeck`, `Task_AdvanceRunners`; no decision takes a role as input | validated structurally; fairness is NFR-05 |
| BR-02 | `DecideRaceWinner` (one action per step), `Gateway_WinnerMerge`, `EndEvent_WinnerDecided`, `Task_StopRunners` | validated |
| BR-03 | `DecideRaceWinner` rule R2, `Task_DeclareFinisher` | validated |
| BR-04 | `DecideRaceWinner` rules R3, R4, `Task_PickTimeoutWinner` | validated |
| BR-05 | `DecideDealStep`, `DecideDeckPlan`; deal replay | validated |
| BR-06 | no decision input carries a name or lane index into a draw; names reach only `ClassifyNameLine`, which validates and draws nothing | validated structurally |

## 4. Decision table analysis

Full per-combination listings are in `tools/dmn_coverage_output.md`. Summary of the last run:

| Decision | Hit policy | Combinations evaluated (infeasible excluded) | No rule | More than one rule (UNIQUE or FIRST) |
|---|---|---|---|---|
| DecideRaceWinner | UNIQUE | 22 (26 infeasible) | 0 | 0 |
| ClassifyNameLine | COLLECT | 11 (13 infeasible) | 0 | n/a |
| DecideSetupBlockers | COLLECT | 210 (438 infeasible) | 15, all valid setups (empty list, intended) | n/a |
| DecideSetupOutcome | UNIQUE | 4 | 0 | 0 |
| CheckRoleEntry | COLLECT | 280 (56 infeasible) | 12, all valid entries (empty list, intended) | n/a |
| DecideRegistryAcceptance | UNIQUE | 11 (4 infeasible) | 0 | 0 |
| DecideDeckPlan | UNIQUE | 56 (56 infeasible) | 0 | 0 |
| DecideDealStep | UNIQUE | 25 | 0 | 0 |
| DecideHostCommand | UNIQUE | 64 | **32** | 0 |

No table has a rule that never fires.

### 4.1 DecideRaceWinner (D20-1)

Inputs and domain: winner recorded {true, false}; crossings this step {0, 1, 2, 200}; earliest crossing at or before T {true, false, null}; step end at or after T {true, false}. Infeasible: crossings = 0 exactly when the earliest crossing is null; an earliest crossing after T forces the step end past T.

| Rule | Fires for | Example |
|---|---|---|
| R1 none (FR-20) | 11 | winner recorded, any step |
| R2 declare finisher (BR-03) | 6 | no winner, 1 crossing at or before T |
| R3 timeout pick (BR-04) | 3 | no winner, every crossing after T |
| R4 timeout pick (FR-19) | 1 | no winner, no crossing, step reaches T |
| R5 none | 1 | no winner, no crossing, before T |

Every feasible combination fires exactly one rule, so FIRST and UNIQUE agree. The same-tick case, a crossing in the step where the clock expires, resolves to R2 when the earliest crossing is at or before T and to R3 otherwise.

### 4.2 Participant setup (DRD)

`ClassifyNameLine` returns at least one mark for every feasible line: blank lines get only "skipped", and every other line gets "counted" plus any of "markedTooLong" and "markedDuplicate". `DecideSetupBlockers` over counts {0, 1, 199, 200, 201, 5000}, both line flags, clock kinds {empty, notWhole, whole} and seconds {-5, 9, 10, 11, 60, 899, 900, 901} gives 35 distinct non-empty blocker sets. 15 combinations give an empty list; each of them has 1 to 200 participants, no flagged line and a whole clock of 10 to 900. Run end to end, the DRD gives exactly one setup outcome for every feasible combination (0 failures).

### 4.3 Role registry

`CheckRoleEntry` produces 31 distinct error sets. The 12 combinations with no error are exactly a unique id, a non-blank name of 1 to 32 code points, one of the four factions in upper case, and a valid colour. A lower-case "village", an empty string or a missing faction each trigger REGISTRY_FACTION_INVALID. That holds only under Brief A-57's case-sensitive reading (MV-05). `DecideRegistryAcceptance` has no gap or overlap.

The same rules were applied to `role-roster-195.json`:

- 195 entries, 0 faulty.
- Longest `name_vi`: V060, 31 code points after NFC; next V066, 25.
- No duplicate `name_vi` or `name_en`.
- One colour per faction: VILLAGE #D4AC67, WEREWOLF #A94A48, INDEPENDENT #8062A8, SPECIAL #57969B.

### 4.4 Deal

`DecideDeckPlan` and `DecideDealStep` have no gaps and no overlaps. The replay drives `DecideDealStep` one card at a time and compares the result with the plan:

| Registry n | Participants p | Reshuffles (replay) | Plan | Roles dealt twice or more | Check |
|---|---|---|---|---|---|
| 8 | 20 | 2 | 2 | 8 | Story 1.1 AC 1: pass |
| 195 | 200 | 1 | 1 | 5 | Story 1.1 AC 2: pass |
| 195 | 195 | 0 | 0 | 0 | Story 1.1 AC 3: pass, only with a lazy reshuffle (MV-16) |
| 195 | 1 | 0 | 0 | 0 | pass |
| 3 | 200 | 66 | 66 | 3 (up to 67 copies each) | Story 1.2: pass |

The plan's "notDealable" rules (empty registry, 0 runners) can only be reached if FR-07 or FR-09 is bypassed.

### 4.5 Host commands

All 32 gaps, by command:

| Command | States with no stated outcome |
|---|---|
| confirmSetup | ROLE_SHUFFLING, CHARACTER_REVEAL, READY, START_COUNTDOWN, RACING, FINISHED, WINNER_CELEBRATION |
| restartRace | SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, READY, START_COUNTDOWN, FINISHED |
| newRace | SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, START_COUNTDOWN, FINISHED |
| searchName | every state except RACING |
| toggleFollowLeader | every state except RACING |

Most are harmless because no control is shown in those states. Three are not: New Race during START_COUNTDOWN (FR-24 and A-12 both stay silent), Restart Race, whose FR-23 has no state guard at all, and Follow leader, whose setting may need to persist between races. See MV-09.

## 5. Process analysis

### 5.1 Paths

`bpmn_paths.py` lists every acyclic path from start to an end event, with the race subprocess expanded inline. It also lists every elementary cycle and every event-subprocess path. Only two acyclic paths exist, because Restart Race and New Race loop back and the only main-flow end is the host leaving.

| Path | Route | Requirement IDs exercised (beyond the shared setup and deal steps) |
|---|---|---|
| P01 | setup valid > confirm > registry valid > deal > reveal > Start Race > 3 s > race > **finisher** > celebration > leave | FR-13, FR-18, D20-1 R2, BR-03, FR-20 to FR-22 |
| P02 | same, race ends by **timeout pick** | FR-19, D20-1 R3 and R4, BR-04, A-13 |
| C01 | celebration > New Race > prefill > setup > ... > reveal | FR-24, FR-23 |
| C02 | READY > New Race > prefill > setup > ... > reveal | FR-24 |
| C03 | celebration > Restart Race > new seed > READY > Start Race > race | FR-23, FR-33, NFR-08 |
| C04 | deal next card | FR-11, BR-05 |
| C05 | deck empty > reshuffle full registry > deal | FR-11, BR-05 |
| C06 | registry invalid > name faulty entries > setup > ... > registry check | FR-09 |
| C07 | valid setup edited again | FR-03, FR-08 |
| C08 | setup invalid > mark faulty lines, Start disabled > host corrects | FR-02, FR-04 to FR-07 |
| C09 | no winner yet > next frame > compute steps due | A-16, D20-1 R1, R5 |
| C10 | no winner yet > more steps due (catch-up) > advance | A-16, A-34, NFR-03 |
| E1 | runner name searched > highlight lane (RACING only) | FR-26, A-32 |
| E2 | follow leader toggled (RACING only) | FR-27 |
| E3 | sound or fullscreen toggled (any state) | FR-28, FR-29 |
| E4 to E6 | host command > guard > accepted, ignored, or **not stated** | FR-14, FR-23, FR-24, A-12 |
| E7 | game closed or reloaded > session discarded | A-11 |

The scenarios the requirements name, mapped to paths:

| Scenario | Path |
|---|---|
| Validation failure on setup | C08, then P01 |
| Registry fails validation | C06, a loop with no exit (5.3) |
| Start countdown | P01 and P02, `Event_StartCountdownElapsed` |
| Finish before the clock ends | P01 |
| Timeout pick | P02 |
| Crossing and expiry in the same step | P01 via R2 or P02 via R3; the rule, not the path, decides |
| Hidden tab or stall | C09 (no frame arrives while hidden), then C10 repeated until caught up, then P01 or P02 |
| Command in the wrong state | E5 (ignored) or E6 (not stated) |
| Restart Race, New Race | C03; C01 and C02 |

The script found no node without a route to an end event.

### 5.2 What the host can do in each state

From `DecideHostCommand` and the flow. Sound and fullscreen toggles are accepted in every state (FR-28) and are left out of the table.

| State | Can | Ignored (stated) | Not stated |
|---|---|---|---|
| SETUP | edit clock and names, confirm a valid setup | Start Race | restart, new race, search, follow |
| ROLE_SHUFFLING | nothing | Start Race | confirm, restart, new race, search, follow |
| CHARACTER_REVEAL | nothing; leaving the state has no trigger (MV-08) | Start Race | confirm, restart, new race, search, follow |
| READY | Start Race, New Race | none | confirm, restart, search, follow |
| START_COUNTDOWN | wait 3 s | Start Race | **New Race**, confirm, restart, search, follow |
| RACING | search a name, follow leader | Start Race, New Race, Restart Race (A-12) | confirm |
| FINISHED | nothing; leaving the state has no trigger (MV-08) | Start Race | confirm, restart, new race, search, follow |
| WINNER_CELEBRATION | Restart Race, New Race | Start Race | confirm, search, follow |

### 5.3 States with no stated way out

- **SETUP after a registry failure** (C06). The registry is a static file, so every confirmation fails the same way, and the host cannot fix it at an event (MV-02).
- **START_COUNTDOWN and RACING** last up to 903 s. There is no abort (A-12), and the only escape is a reload, which loses the names (MV-10).
- **CHARACTER_REVEAL and FINISHED** have no stated trigger to leave (MV-08). The model uses an immediate step.
- **Any state on reload or close** discards the session (A-11). No requirement says what the host then sees (MV-10).

### 5.4 Requirements no path exercises

FR-25 (lane virtualization) and FR-32 (art only through the manifest). Both are rendering or asset-loading rules, as section 3 states. The script lists FR-17 as touched, but only through a documentation sentence on `Task_StartRaceClock`; it is rendering too.

## 6. Findings

Severity: **blocking** stops a correct build; **should-fix** leaves a builder to guess, or contradicts another requirement; **note** is a smaller wording issue.

| ID | Severity | Requirements | Says now | Proposed wording fix | Brief fills it? |
|---|---|---|---|---|---|
| MV-01 | should-fix | FR-08, FR-09, D19 | FR-08 enters ROLE_SHUFFLING, then loads the registry; FR-09 says "stay in SETUP" on failure; D19 draws ROLE_SHUFFLING → SETUP. The state after a failure is either "stayed" or "returned" | FR-08: "WHEN the host confirms a valid setup, THE SYSTEM SHALL validate the active role registry (FR-09) and, only if it passes, create the race seed and enter ROLE_SHUFFLING." D19: replace ROLE_SHUFFLING → SETUP with a SETUP self-transition "registry invalid" | Yes: the Brief's `confirmSetup` rejects and never leaves SETUP (API sketch, FAQ Q-16). Adopt |
| MV-02 | should-fix | FR-09, UC-01 4a | An invalid registry keeps the app in SETUP with a list of faulty entries. The file is static, so the host cannot proceed, and the list is for a maintainer. No way out is stated | Add: "WHEN the app loads, THE SYSTEM SHALL validate the role registry by FR-09; IF it fails, THE SYSTEM SHALL show that the game cannot start, list the faulty entries for the maintainer, and keep Deal Roles disabled." Keep the confirm-time check as a guard. Today's roster passes (4.3) | No |
| MV-03 | should-fix | FR-08, FR-30, Story 4.1 | Nothing says what happens if the registry file cannot be fetched, is not JSON, or has no `roles` list | New FR: "IF the role registry file cannot be loaded or parsed, THE SYSTEM SHALL show that role data is unavailable and keep Deal Roles disabled." | Partly: A-56 assigns loading to WI-03, but gives no behaviour |
| MV-04 | should-fix | FR-06, FR-09, A-53 | "40 characters" and "32 characters" give no unit. Vietnamese text differs between code points, UTF-16 units and NFC and NFD forms | FR-06: "longer than 40 Unicode code points after trimming and NFC normalization"; FR-09 the same, with 32 | A-57 for FR-09 only. Adopt, and extend to FR-06 |
| MV-05 | should-fix | FR-09 | Leaves open: is a whitespace name "without a Vietnamese name"; is faction case-sensitive; does the hex value need "#"; does a missing field fail; one error per entry or per rule | Adopt A-57's rules as FR-09 sub-clauses | A-57. Adopt |
| MV-06 | note | FR-09, G-07, glossary "Faction" | Not checked: role colour equal to its faction's palette colour (the glossary says it is); duplicate `name_vi` (G-07 needs every role identifiable); blank or missing `id` | Add the three checks to FR-09, or state that they are not checked. The roster passes all three today | No |
| MV-07 | should-fix | FR-02, FR-05 to FR-07, FR-08, FR-14, spec 4A | Setup has a "Start Race button" (spec) or "Start" (FR-02 to FR-07). FR-14 says Start Race outside READY is ignored. Read literally, the setup confirmation is ignored | Glossary term "Deal Roles" for the setup control. FR-02 to FR-07: "disable Deal Roles". FR-08: "WHEN the host selects Deal Roles". Restrict FR-14 to the Start Race control | The design spec already labels it "Deal the roles". Adopt the term in the package |
| MV-08 | should-fix | FR-12, FR-21, D19 | "then enter READY" and "enter WINNER_CELEBRATION" give no trigger for leaving CHARACTER_REVEAL and FINISHED | FR-12: "WHEN the reveal screen has shown every participant, THE SYSTEM SHALL enter READY." FR-21: "WHEN all runners have stopped, THE SYSTEM SHALL enter WINNER_CELEBRATION." Both are system events, not host actions, so G-01 stays at 4 actions | A-39 (`revealDone()`, `celebrationStarted()`). Adopt |
| MV-09 | should-fix | FR-14, FR-23, FR-24, FR-26, FR-27, A-12 | 32 of 64 state and command pairs have no outcome (4.5). Unstated cases include New Race during START_COUNTDOWN and Restart Race, whose FR-23 names no state | New BR-07: "A host command is accepted only in the states the command table lists; in any other state it is ignored." Add the table from 5.2 to D19. FR-23: "WHEN the host selects Restart Race in WINNER_CELEBRATION" | Brief FAQ Q-03 (commands outside their state return []). Adopt as a requirement |
| MV-10 | should-fix | A-11, A-12, NG-06 | A wrong list commits the room to up to 903 s with no abort. A reload is the only escape and loses the names (prefill lives in memory). No requirement describes reload or close | State it explicitly: "A reload or close in any state discards the race and returns to an empty SETUP; there is no abort while START_COUNTDOWN or RACING." Ask Virgo whether he wants an abort with confirmation (new Q-07) | No |
| MV-11 | should-fix | FR-23, FR-33 | Restart Race uses a new seed, but FR-33 says a supplied debug seed reproduces the deal, movement and winner. A restarted race keeps the first deal, so its own seed cannot reproduce it alone. With a debug seed, restart behaviour is undefined | FR-33: "WHERE a debug seed is supplied, THE SYSTEM SHALL use it for the deal and the first race, and SHALL derive each Restart Race seed from the previous race seed by a fixed rule, so the whole session reproduces" | Partly: FAQ Q-11 covers movement only. Extend |
| MV-12 | should-fix | NFR-03 | "Expiry within 100 ms of wall clock with frame gaps up to 500 ms" cannot be met: a 500 ms gap delays noticing expiry by up to 500 ms | "Expiry is decided at simulation time T exactly; the clock display is within 100 ms on every frame; the winner is announced on the first frame at or after T" | A-44. Adopt |
| MV-13 | note | FR-19, D20-1 | FR-19 picks at random only "with no finish crossing", while D20-1 rule 3 picks at random after a crossing past T. With T on a step boundary, rule 3 cannot occur | FR-19: "with no finish crossing at or before T" | FAQ Q-02 notes the unreachability. Adopt the wording |
| MV-14 | note | D20-1 | Hit policy F, with "order is load-bearing for rule 1", but no input matches two rules. The column "t_min vs T" holds the step-end comparison for rules 4 and 5 | Hit policy U; split the column into "earliest crossing ≤ T" and "step end ≥ T", as `decide-race-winner.dmn` does | No |
| MV-15 | should-fix | Story 1.3 AC 1, A-16 | Crossings at 10.20 s and 10.25 s are 50 ms apart and cannot fall in one 16.7 ms step | Use 10.205 s and 10.210 s | A-45. Adopt |
| MV-16 | note | FR-11, Story 1.1 AC 3 | "WHEN the deck is exhausted, reshuffle" could mean an eager reshuffle after the last card, but AC 3 needs "no reshuffle" at 195 of 195 | FR-11: "WHEN a participant still needs a role and the deck is empty, THE SYSTEM SHALL reshuffle..." | No |
| MV-17 | note | FR-02 | "Whole number" leaves "60.0", "060", "+60", " 60 " and "1e2" open | "digits only after trimming, value 10-900" | No |
| MV-18 | note | FR-34, A-04 | Pace-to-clock is "offered as a setting", but no FR places the control or says whether it persists across New Race. Before WI-05, a 10 to 15 s clock can only end in a timeout pick | Add an FR for the control (setup screen, default on, kept by New Race), or state that the host cannot change it | Brief item 3 states the timeout effect. No wording |
| MV-19 | note | FR-13, NFR-03 | Start countdown timing under a stall or hidden tab is not stated | "Race time 0 is the Start Race press plus 3 s of wall clock, whatever the frame rate" | FAQ Q-06. Adopt |
| MV-20 | note | FR-26 | Search gives no rule for no match, a partial match or several matches, and no rule outside RACING | State exact or prefix match after the FR-05 normalization, a "not found" message, and RACING only | No |

**Brief assumptions the package should adopt:** A-39 (MV-08), A-44 (MV-12), A-45 (MV-15), A-57 (MV-04, MV-05), FAQ Q-03 (MV-09), FAQ Q-06 (MV-19), and the `confirmSetup` behaviour in FAQ Q-16 (MV-01). The other Brief assumptions (A-35 to A-38, A-40 to A-43, A-46 to A-49, A-56, A-58, A-59) are implementation or test choices. They fill no gap these models found.

## 7. What these models do not validate

- Performance: frame rate (NFR-01, NFR-02), load time (NFR-11), restart time and heap (NFR-08).
- Fairness statistics: shuffle uniformity (NFR-06), win share by lane and role (NFR-05), pace band (NFR-13). The models show that no role, name or lane reaches a decision, not that the draws are uniform.
- Clock accuracy in wall-clock terms (NFR-03). The models check order of evaluation, not timing.
- Visual design and rendering: lanes, labels, contrast, name wrapping, placeholders, badges, credits (FR-16, FR-17, FR-25, FR-31, FR-35 to FR-38, NFR-09, NFR-10).
- Audio (FR-29), browser support (NFR-12), and asset-pipeline rules (FR-30 to FR-32 as build properties).
- FEEL in the models has been neither compiled nor deployed. No engine runs it, and the coverage script evaluates entries with its own subset evaluator.

## 8. Modelling assumptions

- Host actions are user tasks with an external screen reference; system steps are service tasks whose job type names the engine function. No lanes or pools: one actor at runtime, and lanes would add nothing.
- Live validation (FR-03) is modelled as "each edit completes the setup task", so validation failure appears as a loop.
- The race loop follows A-16 and A-34: one D20-1 evaluation per step, catch-up within and across frames. A hidden tab appears as frames that do not arrive.
- "Game left" and "Game closed or reloaded" are not in the requirements. They were added so the flow can end, and they carry MV-10.
- File names follow the request (`race-flow.bpmn`), not the skill's convention of naming the file after the process id.
- `DecideHostCommand` contains only rules from stated requirements, plus spec 4D for Restart Race being a celebration action. Brief proposals are not encoded as rules.
