# DMN coverage run

### DecideRaceWinner (decide-race-winner.dmn, hit policy UNIQUE)

Inputs: Winner already recorded = {true, false}; Finish crossings this step = {0, 1, 2, 200}; Earliest crossing at or before T = {true, false, null}; Step end at or after T = {true, false}

Combinations: 48 enumerated, 26 infeasible (crossings = 0 exactly when there is no earliest crossing; t_min > T forces step end > T, since t_min <= step end), 22 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| R1 | 11 | true, 0, null, true |
| R2 | 6 | false, 1, true, true |
| R3 | 3 | false, 1, false, true |
| R4 | 1 | false, 0, null, true |
| R5 | 1 | false, 0, null, false |

Result: gaps 0, overlaps 0. Rules never fired: none.

Order check: every evaluated combination fires exactly one rule, so FIRST and UNIQUE give the same result: True.

### ClassifyNameLine (validate-participant-setup.dmn, hit policy COLLECT)

Inputs: Line blank after trim = {true, false}; Name length after trim = {0, 1, 39, 40, 41, 500}; Equal to another line (trim, NFC, case fold) = {true, false}

Combinations: 24 enumerated, 13 infeasible (a blank line has length 0 and is never a duplicate (it is not a name); a non-blank line has length >= 1), 11 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| Count+Dup | 3 | false, 1, true |
| Count | 3 | false, 1, false |
| Count+TooLong+Dup | 2 | false, 41, true |
| Count+TooLong | 2 | false, 41, false |
| Skip | 1 | true, 0, false |

Result: no rule fires for 0 combinations (COLLECT: empty result). Rules never fired: none.

### DecideSetupBlockers (validate-participant-setup.dmn, hit policy COLLECT)

Inputs: Participant count = {0, 1, 199, 200, 201, 5000}; Any duplicate line = {true, false}; Any too-long line = {true, false}; Race clock value kind = {empty, notWhole, whole}; Race clock seconds = {null, -5, 9, 10, 11, 60, 899, 900, 901}

Combinations: 648 enumerated, 438 infeasible (clockSeconds is a number only when the clock is a whole number; with 0 participants no line is a duplicate or too long), 210 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| Dup+Long | 15 | 1, true, true, whole, 10 |
| Dup | 15 | 1, true, false, whole, 10 |
| Long | 15 | 1, false, true, whole, 10 |
| (none) | 15 | 1, false, false, whole, 10 |
| Over+Dup+Long | 10 | 201, true, true, whole, 10 |
| Over+Dup | 10 | 201, true, false, whole, 10 |
| Over+Long | 10 | 201, false, true, whole, 10 |
| Over | 10 | 201, false, false, whole, 10 |
| Dup+Long+Range | 9 | 1, true, true, whole, -5 |
| Dup+Range | 9 | 1, true, false, whole, -5 |
| Long+Range | 9 | 1, false, true, whole, -5 |
| Range | 9 | 1, false, false, whole, -5 |
| Over+Dup+Long+Range | 6 | 201, true, true, whole, -5 |
| Over+Dup+Range | 6 | 201, true, false, whole, -5 |
| Over+Long+Range | 6 | 201, false, true, whole, -5 |
| Over+Range | 6 | 201, false, false, whole, -5 |
| Zero | 5 | 0, false, false, whole, 10 |
| Zero+Range | 3 | 0, false, false, whole, -5 |
| Dup+Long+Empty | 3 | 1, true, true, empty, null |
| Dup+Long+NotWhole | 3 | 1, true, true, notWhole, null |
| Dup+Empty | 3 | 1, true, false, empty, null |
| Dup+NotWhole | 3 | 1, true, false, notWhole, null |
| Long+Empty | 3 | 1, false, true, empty, null |
| Long+NotWhole | 3 | 1, false, true, notWhole, null |
| Empty | 3 | 1, false, false, empty, null |
| NotWhole | 3 | 1, false, false, notWhole, null |
| Over+Dup+Long+Empty | 2 | 201, true, true, empty, null |
| Over+Dup+Long+NotWhole | 2 | 201, true, true, notWhole, null |
| Over+Dup+Empty | 2 | 201, true, false, empty, null |
| Over+Dup+NotWhole | 2 | 201, true, false, notWhole, null |
| Over+Long+Empty | 2 | 201, false, true, empty, null |
| Over+Long+NotWhole | 2 | 201, false, true, notWhole, null |
| Over+Empty | 2 | 201, false, false, empty, null |
| Over+NotWhole | 2 | 201, false, false, notWhole, null |
| Zero+Empty | 1 | 0, false, false, empty, null |
| Zero+NotWhole | 1 | 0, false, false, notWhole, null |

Result: no rule fires for 15 combinations (COLLECT: empty result). Rules never fired: none.

### DecideSetupOutcome (validate-participant-setup.dmn, hit policy UNIQUE)

Inputs: Number of blockers = {0, 1, 2, 7}

Combinations: 4 enumerated, 0 infeasible (count is never negative), 4 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| Disable | 3 | 1 |
| Enable | 1 | 0 |

Result: gaps 0, overlaps 0. Rules never fired: none.

### CheckRoleEntry (validate-role-registry.dmn, hit policy COLLECT)

Inputs: Id used by another entry = {true, false}; Vietnamese name missing or blank = {true, false}; Vietnamese name length = {null, 0, 1, 31, 32, 33}; Faction = {VILLAGE, WEREWOLF, INDEPENDENT, SPECIAL, village, , null}; Color is # plus 6 hex digits = {true, false}

Combinations: 336 enumerated, 56 infeasible (a non-blank name has length >= 1 (a blank name may be absent, empty or whitespace, so any length)), 280 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| DupId+NoName | 20 | true, true, null, VILLAGE, true |
| DupId+NoName+Color | 20 | true, true, null, VILLAGE, false |
| NoName | 20 | false, true, null, VILLAGE, true |
| NoName+Color | 20 | false, true, null, VILLAGE, false |
| DupId+NoName+Faction | 15 | true, true, null, village, true |
| DupId+NoName+Faction+Color | 15 | true, true, null, village, false |
| NoName+Faction | 15 | false, true, null, village, true |
| NoName+Faction+Color | 15 | false, true, null, village, false |
| DupId | 12 | true, false, 1, VILLAGE, true |
| DupId+Color | 12 | true, false, 1, VILLAGE, false |
| (none) | 12 | false, false, 1, VILLAGE, true |
| Color | 12 | false, false, 1, VILLAGE, false |
| DupId+Faction | 9 | true, false, 1, village, true |
| DupId+Faction+Color | 9 | true, false, 1, village, false |
| Faction | 9 | false, false, 1, village, true |
| Faction+Color | 9 | false, false, 1, village, false |
| DupId+NoName+LongName | 4 | true, true, 33, VILLAGE, true |
| DupId+NoName+LongName+Color | 4 | true, true, 33, VILLAGE, false |
| DupId+LongName | 4 | true, false, 33, VILLAGE, true |
| DupId+LongName+Color | 4 | true, false, 33, VILLAGE, false |
| NoName+LongName | 4 | false, true, 33, VILLAGE, true |
| NoName+LongName+Color | 4 | false, true, 33, VILLAGE, false |
| LongName | 4 | false, false, 33, VILLAGE, true |
| LongName+Color | 4 | false, false, 33, VILLAGE, false |
| DupId+NoName+LongName+Faction | 3 | true, true, 33, village, true |
| DupId+NoName+LongName+Faction+Color | 3 | true, true, 33, village, false |
| DupId+LongName+Faction | 3 | true, false, 33, village, true |
| DupId+LongName+Faction+Color | 3 | true, false, 33, village, false |
| NoName+LongName+Faction | 3 | false, true, 33, village, true |
| NoName+LongName+Faction+Color | 3 | false, true, 33, village, false |
| LongName+Faction | 3 | false, false, 33, village, true |
| LongName+Faction+Color | 3 | false, false, 33, village, false |

Result: no rule fires for 12 combinations (COLLECT: empty result). Rules never fired: none.

### DecideRegistryAcceptance (validate-role-registry.dmn, hit policy UNIQUE)

Inputs: Registry size = {0, 1, 2, 195, 200}; Faulty entry count = {0, 1, 195}

Combinations: 15 enumerated, 4 infeasible (faulty entries cannot exceed registry size), 11 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| Faulty | 6 | 1, 1 |
| Accept | 4 | 1, 0 |
| Empty | 1 | 0, 0 |

Result: gaps 0, overlaps 0. Rules never fired: none.

### DecideDeckPlan (deal-roles.dmn, hit policy UNIQUE)

Inputs: Registry size n = {0, 1, 2, 3, 8, 195, 200}; Participant count p = {0, 1, 2, 8, 20, 195, 196, 200}; Participants fit one deck = {true, false}

Combinations: 112 enumerated, 56 infeasible (fits is defined as p <= n), 56 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| Reshuffle | 22 | 1, 2, false |
| OneDeck | 20 | 1, 1, true |
| NoRoles | 8 | 0, 0, true |
| NoRunners | 6 | 1, 0, true |

Result: gaps 0, overlaps 0. Rules never fired: none.

### DecideDealStep (deal-roles.dmn, hit policy UNIQUE)

Inputs: Participants still without a role = {0, 1, 2, 5, 200}; Cards left in the deck = {0, 1, 2, 194, 195}

Combinations: 25 enumerated, 0 infeasible (none), 25 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| Deal | 16 | 1, 1 |
| Done | 5 | 0, 0 |
| Reshuffle | 4 | 1, 0 |

Result: gaps 0, overlaps 0. Rules never fired: none.

### DecideHostCommand (host-command-guard.dmn, hit policy UNIQUE)

Inputs: Game state = {SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, READY, START_COUNTDOWN, RACING, FINISHED, WINNER_CELEBRATION}; Host command = {confirmSetup, startRace, restartRace, newRace, toggleSound, toggleFullscreen, searchName, toggleFollowLeader}

Combinations: 64 enumerated, 0 infeasible (none), 64 evaluated.

| Rules fired | Combinations | Example input |
|---|---|---|
| (none) | 32 | SETUP, restartRace |
| Toggles | 16 | SETUP, toggleSound |
| StartElse | 7 | SETUP, startRace |
| NewRace | 2 | READY, newRace |
| NoAbort | 2 | RACING, restartRace |
| Confirm | 1 | SETUP, confirmSetup |
| Start | 1 | READY, startRace |
| Search | 1 | RACING, searchName |
| Follow | 1 | RACING, toggleFollowLeader |
| Restart | 1 | WINNER_CELEBRATION, restartRace |

Result: gaps 32, overlaps 0. Rules never fired: none.

| Command | States with no stated outcome |
|---|---|
| restartRace | SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, READY, START_COUNTDOWN, FINISHED |
| newRace | SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, START_COUNTDOWN, FINISHED |
| searchName | SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, READY, START_COUNTDOWN, FINISHED, WINNER_CELEBRATION |
| toggleFollowLeader | SETUP, ROLE_SHUFFLING, CHARACTER_REVEAL, READY, START_COUNTDOWN, FINISHED, WINNER_CELEBRATION |
| confirmSetup | ROLE_SHUFFLING, CHARACTER_REVEAL, READY, START_COUNTDOWN, RACING, FINISHED, WINNER_CELEBRATION |

### DRG DecideSetupBlockers -> DecideSetupOutcome end to end

Every feasible setup combination yields exactly one setup outcome: yes (0 failures).

### Deal replay (DecideDealStep driven step by step, DecideDeckPlan compared)

| Registry n | Participants p | Reshuffles (replay) | Plan reshuffles ceil(p/n)-1 | Roles dealt twice or more | Max copies of one role | Story 1.1 check |
|---|---|---|---|---|---|---|
| 8 | 20 | 2 | 2 | 8 | 3 | no repeat inside each 8-card deck: pass |
| 195 | 200 | 1 | 1 | 5 | 2 | 1 reshuffle, at most 5 roles twice: pass |
| 195 | 195 | 0 | 0 | 0 | 1 | no reshuffle: pass |
| 195 | 1 | 0 | 0 | 0 | 1 | no reshuffle: pass |
| 3 | 200 | 66 | 66 | 3 | 67 | Story 1.2 3-role registry: pass |

### FR-09 over role-roster-195.json (CheckRoleEntry rules applied to every entry)

- Entries: 195; faulty entries: 0 
- Longest name_vi (NFC code points): (31, 'V060'); next: (25, 'V066')
- Duplicate name_vi: 0; duplicate name_en: 0
- Colours per faction: {'VILLAGE': ['#D4AC67'], 'WEREWOLF': ['#A94A48'], 'INDEPENDENT': ['#8062A8'], 'SPECIAL': ['#57969B']}

## Summary

| Decision | Hit policy | Combinations with no rule | Combinations with >1 rule (UNIQUE/FIRST) |
|---|---|---|---|
| DecideRaceWinner | UNIQUE | 0 | 0 |
| ClassifyNameLine | COLLECT | 0 | 0 |
| DecideSetupBlockers | COLLECT | 15 | 0 |
| DecideSetupOutcome | UNIQUE | 0 | 0 |
| CheckRoleEntry | COLLECT | 12 | 0 |
| DecideRegistryAcceptance | UNIQUE | 0 | 0 |
| DecideDeckPlan | UNIQUE | 0 | 0 |
| DecideDealStep | UNIQUE | 0 | 0 |
| DecideHostCommand | UNIQUE | 32 | 0 |
