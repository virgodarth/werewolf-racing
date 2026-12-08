# Discovery: MA SÓI RACE (werewolf-chase)
2026-12-04 · ba-discovery (shape phase, discovery step) for Virgo · Version 2 (change request of 2026-12-04: 195-role roster, "add random") · Stage reached: 5 · Status: draft

## 0. Executive summary

Virgo wants a browser party game that picks one winner from up to 200 names: each name is dealt a role at random from his 195-role Ma Sói roster, runs as that character, and the first runner over the finish line wins; if the race clock runs out, one runner is picked uniformly at random. His written spec (`requirements-source.md`, sections 1 to 14) is the source of truth for the game and its format is not reopened here; his roster of 2026-12-04 supersedes the spec's "official edition" role source (C-03). **Recommendation: Option B, MVP first on a registry-agnostic engine** (Epics 1 to 3 now, with the real 195-role registry and placeholder runners in faction colours), then original art for the roles (Epic-4), then polish (Epic-5). This follows the spec's own order "playable end-to-end MVP before polishing". Cost: three epics before any finished character art appears on screen. Biggest risk: 200 runners with a readable name each at smooth frame rate (hotspot H-04); Task 3.a, a 2-day test scene with 200 placeholder runners, measures it first. Biggest content risk: art for 195 roles at five animations each is 975 assets (R-02); Epic-4 offers a parts-based, batched plan for Virgo to decide (Q-06).

**Headline targets** (proposed, A-21 to A-33): exactly one winner in 100% of 10,000 simulated races (G-02); 200 runners at ≥ 55 fps median on the reference desktop (NFR-01); paste-to-race in ≤ 4 host actions and under 60 s (G-01).

**Virgo decides**: Q-05 whether "add random" meant more than random dealing; Q-06 how Epic-4 art is produced and how many roles his card files cover. Neither stops the MVP. Q-01 to Q-03 are closed.

### Changes in this version

Virgo supplied his full role roster on 2026-12-04 ("we have 195 roles and add random"). Version 1 (accepted 2026-12-04) is otherwise unchanged; the recommendation (Option B) and the game rules stand.

- Q-01 closed: the registry is Virgo's 195-role roster "Ma Sói: The Grand Grimoire" (`role-roster-195.json`). A-02 replaced: the MVP ships that registry, not 8 placeholders.
- C-03 rewritten: the roster is Virgo's own original, unofficial expansion inspired by Ultimate Deluxe and supersedes spec §14's "official edition" wording (A-55 extends this to spec §1 and §3). No screen may call the roles official (FR-38). The art rule (NG-04) stands.
- Q-02 and Q-03 closed from handoff.md: A-04 confirmed; A-03 updated (card images are Virgo's own art; files not supplied, coverage unknown).
- "add random" read as random dealing from the 195, already in the rules (A-52, Q-05).
- Deck size: with 195 roles and at most 200 runners the deck reshuffles at most once and at most 5 roles repeat. Story 1.1, Story 1.2, NFR-06 and A-27 changed; FR-10, FR-11, BR-05 and NFR-05 hold.
- Requirements: FR-09, FR-12, FR-31, FR-32 changed; FR-35 to FR-38 added; new goal G-07 for character display. Role names need at most two lines on the reveal and celebration screens (A-53); FR-06 and NFR-10 hold.
- Epic-4: 195 roles at 975 assets, re-sized from 13 to 21; a parts-based, batched art plan for Virgo to decide (Q-06, A-54); Task 4.a and Story 4.3 added. Story 4.1 moves to Now under WI-20261204-03 (D18).
- Options A and C re-stated without the closed registry blocker; B still wins (D17).
- Risks: R-06 added; R-01, R-02 updated.

## 1. Frame (D1) · Stakeholders & Actors (D2) · Elicitation plan (D3)

### D1 Discovery Frame (retroactive, from the written spec)

**Entry:** stage 2 with a retroactive frame. Virgo arrived with written requirements and asked for Spec-Driven Development, so this frame formalizes his spec; it does not re-decide the game format (brainstorm-notes.md, "Chosen direction", decided by Virgo 2026-12-03).

**Problem statement**: hosts of marathons, company events and parties need a fair, fun way to pick one winner from a list of names (spec §1). The online duck race is the reference; Virgo wants it with Ma Sói characters and "more attraction and behavior" (Virgo's first chat message, quoted in brainstorm-notes.md, Problem).

**Triggering event**: Virgo's spec and chat addendum, 2026-12-03.

**Goals** (measurable):
- G-01: a host goes from a pasted list of up to 200 names to a running race in at most 4 actions (paste, set clock, start reveal, start race) and under 60 s (flow from spec §4, §13; targets A-21).
- G-02: every race announces exactly one winner: 100% of 10,000 seeded simulated races (rule from spec §3, §8, §13; sample size A-27).
- G-03: the outcome is fair: win share independent of role and lane at chi-square p > 0.01 over 100,000 simulated 8-runner races (rule from spec §3, §8, §14; test thresholds A-27).
- G-04: 200 runners animate smoothly with readable names: NFR-01 and NFR-10 on the reference desktop (need from spec §4, §10; targets A-22, A-29).
- G-05: a race can be restarted or a new one set up without a page reload, 20 times in a row without slowdown (need from spec §7, §13; targets A-25).
- G-06: a content maintainer adds or replaces a role with zero engine code changes (spec §14).
- G-07: every dealt character is identifiable on the reveal and celebration screens: 100% of role names shown in full (FR-35) and every role shown with its art or a labelled placeholder (FR-36) (need from spec §4B, §4D; A-53).

**Non-goals**:
- NG-01: the Ma Sói social deduction game (night/day phases, voting, abilities). Spec §1 says this is not that game.
- NG-02: roles that change speed, odds or behavior. Spec §14: role is appearance only.
- NG-03: a server, accounts, online multiplayer or remote spectators. Everything runs in one browser tab on the host's device (A-11).
- NG-04: copying, tracing or recreating the publisher's card illustrations, logos or card artwork (spec §2, §14).
- NG-05: betting, prizes or payment handling.
- NG-06: race history or saved results across sessions (A-11).

**Constraints**:
- C-01: stack named in the spec: TypeScript, React, Vite, Phaser 3, Tailwind CSS (spec §6). Recorded, not re-decided. The current Phaser major version must be verified at design time (Q-04).
- C-02: original sprites only, made with the agent-sprite-forge workflow; replaceable through a central asset manifest (spec §2, §14).
- C-03: roles come only from Virgo's roster "Ma Sói: The Grand Grimoire" (`role-roster-195.json`, 195 roles, bilingual names). It is an original, unofficial expansion inspired by Ultimate Deluxe (role-roster-source.txt, section 2), so no screen or text may present the roles as the official edition's (FR-38). History: spec §14 said roles come only from BẢN MỞ RỘNG MA SÓI ULTIMATE DELUXE EDITION with official Vietnamese names; Virgo's roster of 2026-12-04 supersedes that wording. A-55 reads the roster as also replacing the "Ultimate Deluxe role pool" wording in spec §1 and §3. Spec §14's art rule is unchanged (NG-04).
- C-04: 1 to 200 participants; race clock default 60 s, maximum 900 s (spec §3, §4).
- C-05: module split named in spec §6 (ParticipantManager, RoleDeckManager, RoleAssignmentService, RaceEngine, RaceSimulation, CountdownManager, LeaderboardManager, WinnerSelectionService, SpriteManager, AudioManager, GameStateManager).
- C-06: automated tests for the 13 areas in spec §11.

**Assumptions**: A-01 to A-34 and A-52 to A-55, register in section 7.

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
| requirements-source.md §1-14 | document analysis | the spec is the source of truth; §14's role source superseded by Virgo's roster (C-03) | Q-02 (closed), Q-04 |
| role-registry-fragment.txt | document analysis | shows the registry's field shape (version 1); superseded by the full roster | Q-01 (closed) |
| role-roster-source.txt, role-roster-195.json | document analysis | Virgo's full roster (2026-12-04): 195 roles, factions Village 75, Werewolf 55, Independent 40, Neutral and special 25, faction palette; JSON verified by the orchestrator (195 unique ids, no duplicate names) | Q-05, Q-06 |
| brainstorm-notes.md, brief.md | document analysis | facilitator issues 1 to 5 | Q-01 to Q-03 (closed) |
| handoff.md | document analysis | Virgo's answers of 2026-12-04 | Q-02, Q-03 (closed) |
| Jira / CodeGraph | none | no Jira context; repo is empty greenfield (A-19) | - |
| Virgo | async review of this package | decide Q-05, Q-06 | Q-05, Q-06 |

## 2. Actor-Goal table (D4) · Glossary (D5) · Requirements register (D6) · Subdomains (D7)

### D4 Actor-Goal Table

| # | Actor | Goal | Trigger | Frequency | Priority guess |
|---|---|---|---|---|---|
| AG-01 | Host | Configure a race (clock and names) | event starts | per event | high |
| AG-02 | Host | Reveal each participant's character | setup valid | per race | high |
| AG-03 | Host | Run the race to one winner | reveal done | per race | high |
| AG-04 | Host | Celebrate the winner and show rankings | winner declared | per race | high |
| AG-05 | Host | Restart the race or set up a new one | after celebration | 1-20 per event | high |
| AG-06 | Host | Find one runner among 200 lanes | spectator asks | several per race | med |
| AG-07 | Host | Control sound and fullscreen | any time | per event | med |
| AG-08 | Content maintainer | Add or replace a role in the registry | new role or fix | rare | med |
| AG-09 | Content maintainer | Produce a role's sprite set | new role | per role | med |

### D5 Glossary v0

| Term | Definition | Banned synonyms | Fork? |
|---|---|---|---|
| Race clock | the host-set maximum race duration (10-900 s), counting down on screen while RACING | countdown, timer | FORK resolved: spec uses "countdown" for this and for the start countdown (H-05, A-06) |
| Start countdown | the 3-2-1 pre-race sequence after Start Race; state START_COUNTDOWN (spec state COUNTDOWN renamed) | countdown | FORK resolved (H-05) |
| Host | the person operating the app at the event | user, admin, moderator | - |
| Participant | one name from the host's list | player | - |
| Runner | a participant's character in the race | duck, player | - |
| Role | a Ma Sói character type; decides appearance only | card, class | FORK: in the board game a role has an ability; here it never affects the race (BR-01) |
| Role registry | the data file listing roles: id, Vietnamese and English names, faction, color, ability text (`role-roster-195.json`, 195 roles). The race reads id, names, faction and color only; ability text is catalogue data (BR-01) | card list | - |
| Faction | one of the roster's four groups: Village, Werewolf, Independent, Neutral and special (`VILLAGE`, `WEREWOLF`, `INDEPENDENT`, `SPECIAL`); each has one palette color, which is the role's color | team | - |
| Role deck | a shuffled copy of the registry used for dealing | pool | - |
| Deal | give the next role in the deck to the next participant | assign | - |
| Reshuffle | build and shuffle a new deck when the current one is exhausted | - | - |
| Lane | the horizontal strip a single runner runs in; one per participant | track | - |
| Finish crossing | the moment a runner's position reaches the finish line, timed within the tick | - | - |
| Winner | the one participant the race announces | champion | - |
| Timeout pick | the uniform random winner chosen when the race clock expires with no finish crossing | fallback winner | - |
| Seed | the number that fixes every random draw of a race | - | - |
| Asset manifest | the central map from role id to sprite set files | - | - |
| Sprite set | one role's idle, run, victory, defeat animations and portrait | card art | - |
| Final rankings | finish order of crossed runners, then the rest by distance covered | results | - |
| Restart Race | rerun with the same participants and roles, new seed | replay | - |
| New Race | back to setup | reset | - |

### D6 Requirements Register

Functional requirements (EARS). Source column cites the spec section or an assumption.

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| FR-01 | THE SYSTEM SHALL offer a race clock input in whole seconds with default 60, minimum 10 and maximum 900 | FR | spec §4, A-07 | G-01 |
| FR-02 | IF the race clock value is empty, not a whole number or outside 10-900, THE SYSTEM SHALL disable Start and show the allowed range | FR | spec §4, A-07 | G-01 |
| FR-03 | WHEN the host types or pastes names, THE SYSTEM SHALL treat each non-blank line, trimmed, as one participant in line order and update the count and preview within 200 ms | FR | spec §3, §4, A-31 | G-01 |
| FR-04 | IF a line is blank or whitespace only, THE SYSTEM SHALL skip it and not count it | FR | spec §3, A-08 | G-01 |
| FR-05 | IF two names are equal after trimming, Unicode NFC normalization and case folding, THE SYSTEM SHALL disable Start and mark every duplicate line | FR | spec §3, A-08 | G-01 |
| FR-06 | IF a name is longer than 40 characters, THE SYSTEM SHALL disable Start and mark the line | FR | A-09 | G-04 |
| FR-07 | IF the participant count is 0 or above 200, THE SYSTEM SHALL disable Start and show the count against the limit of 200 | FR | spec §3, §4 | G-01 |
| FR-08 | WHEN the host confirms a valid setup, THE SYSTEM SHALL enter ROLE_SHUFFLING, load the active role registry and create the race seed | FR | spec §4B, §7 | G-01 |
| FR-09 | IF the role registry is empty, has a duplicate id, a role without a Vietnamese name, a Vietnamese name longer than 32 characters, a faction outside the four, or a color that is not a 6-digit hex value, THE SYSTEM SHALL stay in SETUP and name the faulty entries | FR | spec §14, A-02, A-53 | G-03 |
| FR-10 | WHEN dealing starts, THE SYSTEM SHALL shuffle the deck with an unbiased Fisher-Yates shuffle driven by the race seed | FR | spec §3, §8 | G-03 |
| FR-11 | WHEN dealing, THE SYSTEM SHALL give exactly one role to each participant in participant order, and WHEN the deck is exhausted, THE SYSTEM SHALL reshuffle the full registry into a new deck and continue | FR | spec §3 | G-03 |
| FR-12 | WHEN dealing completes, THE SYSTEM SHALL enter CHARACTER_REVEAL and show every participant's name, Vietnamese role name and portrait (or the FR-36 placeholder portrait), then enter READY | FR | spec §4B | G-01 |
| FR-13 | WHEN the host presses Start Race in READY, THE SYSTEM SHALL run a 3 s start countdown (START_COUNTDOWN), then enter RACING and start the race clock | FR | spec §7, A-06 | G-01 |
| FR-14 | IF Start Race is pressed again or a race start is requested in any state other than READY, THE SYSTEM SHALL ignore it | FR | spec §7 | G-02 |
| FR-15 | WHILE RACING, THE SYSTEM SHALL advance every runner each simulation tick with speed variation drawn from the race seed, with no input from role, name or lane index | FR | spec §3, §8, §14 | G-03 |
| FR-16 | WHILE RACING, THE SYSTEM SHALL keep each runner inside its own lane bounds and face it toward the finish line | FR | spec §4C, A-15 | G-04 |
| FR-17 | WHILE RACING, THE SYSTEM SHALL show the race clock remaining at the top, the race status, a live top-10 leaderboard and each visible lane's sprite and name | FR | spec §4C, A-14 | G-04 |
| FR-18 | WHEN one or more finish crossings occur, THE SYSTEM SHALL decide the winner by D20-1 and enter FINISHED | FR | spec §3, §8 | G-02 |
| FR-19 | WHEN the race clock reaches 0 with no finish crossing, THE SYSTEM SHALL pick exactly one winner uniformly at random from all runners using the race seed and enter FINISHED | FR | spec §3, §8, A-13 | G-02 |
| FR-20 | IF a winner is already recorded for the race, THE SYSTEM SHALL reject any further winner declaration | FR | spec §3, §7 | G-02 |
| FR-21 | WHEN FINISHED is entered, THE SYSTEM SHALL stop all runners and enter WINNER_CELEBRATION | FR | spec §4D, §7 | G-02 |
| FR-22 | WHILE WINNER_CELEBRATION, THE SYSTEM SHALL show the winner's name, Vietnamese role name, large sprite with victory animation, confetti, how the winner was decided (finish crossing or timeout pick) and the final rankings | FR | spec §4D, A-14 | G-02 |
| FR-23 | WHEN the host selects Restart Race, THE SYSTEM SHALL return to READY with the same participants and roles and a new seed, without a page reload | FR | spec §4D, A-12 | G-05 |
| FR-24 | WHEN the host selects New Race in READY or WINNER_CELEBRATION, THE SYSTEM SHALL return to SETUP with the previous clock and names prefilled, without a page reload | FR | spec §4D, §7, A-12 | G-05 |
| FR-25 | WHERE more lanes exist than fit at the minimum lane height of 24 px, THE SYSTEM SHALL show lanes in a vertically scrollable view that renders only visible lanes plus a buffer | FR | spec §10, A-05 | G-04 |
| FR-26 | WHEN the host searches a name during the race, THE SYSTEM SHALL scroll to that runner's lane and highlight it for 3 s | FR | A-05, A-32 | G-04 |
| FR-27 | WHERE Follow leader is on, THE SYSTEM SHALL keep the leading runner's lane in view | FR | spec §4C, A-05 | G-04 |
| FR-28 | THE SYSTEM SHALL provide a fullscreen toggle and a mute toggle on every screen | FR | spec §5, §9 | G-01 |
| FR-29 | WHERE sound is on, THE SYSTEM SHALL play the start countdown, race start, running, crowd, finish and fanfare cues at the matching events | FR | spec §9 | G-04 |
| FR-30 | THE SYSTEM SHALL load roles from the registry file and sprites through the asset manifest by role id, so that adding a role needs no engine code change | FR | spec §2, §14 | G-06 |
| FR-31 | IF a role has no sprite set in the asset manifest, THE SYSTEM SHALL draw a placeholder runner tinted with the role's faction color | FR | A-03 | G-06 |
| FR-32 | THE SYSTEM SHALL load role art only through the asset manifest, and SHALL load no image path given anywhere else (registry or role file) | FR | spec §2, A-03 | G-06 |
| FR-33 | WHERE a seed is supplied through a debug parameter, THE SYSTEM SHALL reproduce the same deal, runner movement and winner | FR | spec §8 | G-02 |
| FR-34 | WHERE pace-to-clock is on, THE SYSTEM SHALL scale every runner's base speed by the same factor so the expected first finish lands at 85% of the race clock | FR | A-04 (confirmed, Q-02 closed) | G-04 |
| FR-35 | THE SYSTEM SHALL show a Vietnamese role name of up to 32 characters in full, wrapping to at most two lines and never truncated, on the reveal screen (FR-12), the celebration screen (FR-22), and any other place where a requirement puts a role name | FR | spec §14, A-53 | G-07 |
| FR-36 | IF a role has no portrait in the asset manifest, THE SYSTEM SHALL show a placeholder portrait filled with the role's faction color and labelled with its Vietnamese role name | FR | A-03, A-54 | G-07 |
| FR-37 | WHILE any dealt role uses a placeholder runner or portrait, THE SYSTEM SHALL show a "placeholder art" badge on the reveal screen | FR | A-03, R-03 | G-06 |
| FR-38 | THE SYSTEM SHALL credit the role set on the setup screen as "Ma Sói: The Grand Grimoire", an original unofficial roster inspired by Ultimate Deluxe, and SHALL NOT describe any role as official or as part of the Ultimate Deluxe edition | FR | C-03, A-02 | - (constraint C-03, NG-04) |

Business rules:

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| BR-01 | A role decides appearance only; it never changes speed, movement or winning chance | BR | spec §8, §14 | G-03 |
| BR-02 | A race has exactly one winner | BR | spec §3, §8 | G-02 |
| BR-03 | The earliest finish crossing wins; ties inside a tick break on interpolated crossing time, then a seeded draw (→ D20-1) | BR | spec §8, A-13 | G-02 |
| BR-04 | If the race clock expires with no crossing, one runner is picked uniformly from all runners (→ D20-1) | BR | spec §3, §8 | G-02 |
| BR-05 | Duplicate roles are allowed only after a reshuffle; within one deck each role appears once | BR | spec §3 | G-03 |
| BR-06 | Participant names and lane index never feed any random draw | BR | spec §8 | G-03 |

Non-functional requirements:

| ID | Statement | Type | Source | Linked goal |
|---|---|---|---|---|
| NFR-01 | With 200 runners on the reference desktop (A-10), median frame rate ≥ 55 fps and 1% low ≥ 45 fps over a 60 s race | NFR | need spec §4C, §10; target A-22 | G-04 |
| NFR-02 | With 200 runners on the reference phone (A-18), median frame rate ≥ 30 fps | NFR | need spec §10; device A-18; target A-23 | G-04 |
| NFR-03 | Race clock display and expiry time T stay within 100 ms of wall clock with frame gaps up to 500 ms; after a hidden tab, the winner is decided in simulation time against T (A-34) | NFR | need spec §10; target A-24 | G-02 |
| NFR-04 | Exactly one winner in 100% of 10,000 seeded simulated races spread over 1-200 runners and clock 10-900 s | NFR | rule spec §8, §11; sample A-27 | G-02 |
| NFR-05 | Over 100,000 simulated 8-runner races, win counts per lane and per role pass a chi-square uniformity test at p > 0.01 | NFR | rule spec §8, §11; thresholds A-27 | G-03 |
| NFR-06 | Over 100,000 shuffles each of an 8-role deck and of the 195-role registry deck, position counts pass a chi-square uniformity test at p > 0.01 | NFR | rule spec §3, §11; thresholds A-27 | G-03 |
| NFR-07 | From pasted list to race running takes ≤ 4 host actions and the screens add ≤ 10 s of waiting (reveal plus start countdown) | NFR | need spec §13; targets A-21 | G-01 |
| NFR-08 | Restart Race reaches READY in ≤ 1 s, and JS heap after 20 consecutive restarts is within 10% of heap after the first | NFR | need spec §7, §13; targets A-25 | G-05 |
| NFR-09 | UI text contrast ≥ 4.5:1 (WCAG 2.2 AA); race clock digits ≥ 48 px tall at 1920x1080 | NFR | need spec §5; targets A-28 | G-04 |
| NFR-10 | Runner name labels ≥ 12 px tall at the 24 px minimum lane height at 1920x1080 | NFR | need spec §4C; A-05, A-29 | G-04 |
| NFR-11 | First load to an interactive setup screen ≤ 5 s on a 50 Mbps connection, initial download ≤ 15 MB | NFR | A-17, A-26 | G-01 |
| NFR-12 | Runs in the latest 2 stable versions of Chrome, Edge, Firefox and Safari | NFR | A-33 | G-04 |
| NFR-13 | WHERE pace-to-clock is on, the first finish lands between 60% and 100% of the race clock in ≥ 90% of 10,000 seeded races | NFR | A-04 (confirmed), A-30 | G-04 |

Constraints C-01 to C-06 are in D1.

**Build questions** (what a builder would otherwise guess), answered from sources or assumed: timer expiry and crossing in the same tick (D20-1 rule 3); double Start (FR-14); restart while a race runs (no control shown while RACING, A-12); hidden tab (NFR-03, A-16, A-34: catch-up runs to T before any timeout pick); blank and duplicate lines (FR-04, FR-05); registry errors (FR-09); missing sprites and portraits (FR-31, FR-36); long role names (FR-35); deck size with 195 roles and 200 runners (Story 1.1: one reshuffle at most, at most 5 roles repeat). No delete or role-boundary operations exist: there is one actor at runtime and nothing is persisted. Unresolved ones are Q-04 to Q-06.

**Hotspots**

- H-01: registry authority. Version 1: the fragment's roles could not be found in the Ultimate Deluxe edition while spec §14 allowed only that edition. Resolved 2026-12-04: the registry is Virgo's own 195-role roster, an original unofficial expansion (C-03, A-02, Q-01 closed).
- H-02: the fragment's `image` fields point at `cards/N1xx_*.png`. Resolved 2026-12-04: they are Virgo's own art (Q-03 closed); the files have not been supplied (A-03).
- H-03: with unpaced random speeds the race ends far before a long clock, or times out with a random pick that spectators may not understand. Resolved 2026-12-04: pace-to-clock on by default (A-04, Q-02 closed).
- H-04: 200 lanes with a readable name each do not fit one screen (A-05).
- H-05: "countdown" names both the race clock and a pre-race state (A-06).

### D7 Subdomain Sketch

| Subdomain | Class | Rationale |
|---|---|---|
| Race simulation and winner determination | core | fairness and the one-winner rule are what the host trusts; spec §8 |
| Race spectacle (arena, reveal, celebration) | core | "more attraction" than the duck race is the reason to build it |
| Role catalog and deal | supporting | needed, simple rules, content supplied by Virgo |
| Participant setup and validation | supporting | needed, undifferentiated |
| Sprite asset pipeline | supporting | agent-sprite-forge does the generation; we own the manifest |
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
        Restart and new race without reload
    Spectators
      Stay watching to the end
        Paced finish near the clock
        Leader camera and find-a-name
        Celebration effects and audio
      Recognizes every character
        Full role names on reveal and celebration
        Art or labelled placeholder per role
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
6. [Race started] - system ← PIVOTAL (randomness now decides; nothing the host does changes it) - H-03 pacing
7. [Runner crossed finish line] or [Race clock expired] - system
8. [Winner declared] - system ← PIVOTAL (exactly one, never revised)
9. [Winner celebrated] - actor: Host, spectators
10. [Race restarted] or [New race set up] - actor: Host

Hotspots H-01 and H-02 sit before event 3 (what roles and art exist), H-04 at events 6 to 7 (watching), H-05 at event 5.

### D9b 5-Whys Chains

**H-01 registry authority**
Why 1: the fragment holds roles not known from the edition → Why 2: only the tail (N183 to N195) arrived, so the list cannot be checked against the edition → Why 3: there is no authoritative Ultimate Deluxe role list in the inputs → Root cause: the official role list is content only Virgo can supply. (stop: leaves the team's control) → engine must not depend on it (A-02). Outcome 2026-12-04: Virgo supplied his own 195-role roster, which replaces the official-edition requirement (C-03).

**H-03 pacing vs clock**
Why 1: the race can end long before a 900 s clock (illustration: a base speed that crosses the track in 20 s), or time out → Why 2: speed is not tied to the clock → Why 3: the spec fixes the rules (first over the line, timeout pick) but not the base speed → Root cause: base speed is an unstated parameter. Scaling it uniformly to the clock keeps every rule and fairness intact (FR-34), but changes how the race feels, so Virgo decides (Q-02).

**H-04 200 lanes** parked to Task 3.a: the measurement, not a why-chain, settles it.

### D10 Option Set

The game format is fixed by the spec. The options are delivery strategies. They were scored on 2026-12-03 and re-checked on 2026-12-04 after the roster arrived (A-02): Option B's placeholders now cover art only, Options A and C are no longer blocked on the registry, and the sprite burden grows from 40+ to 195 roles (R-02). The ranking holds (D17).

#### Option A - Spec-complete single release
**Scope**: everything in spec §1-14, including the full role registry and four animations plus a portrait per role, before anything is playable.
**Traces to impacts**: all.
**Assumptions touched**: A-02, A-03. **Risks**: R-02 sprite production for 195 roles (975 assets) delays the first playable race by weeks; R-06 draft abilities may force art rework.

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
| Q-05, Q-06 can be answered and art batches made while engine work runs | placeholders shown at a real event by mistake (mitigated: placeholder flag shown on reveal screen) |

#### Option C - Content first
**Scope**: verify the registry and produce sprite sets first, then build the engine.
**Traces to impacts**: "adds roles without code" only, until the engine exists.
**Assumptions touched**: A-02, A-03. **Risks**: R-02 975 assets before any playable game; R-04 sprites made before the lane size is known may need rework (H-04).

| Strengths | Weaknesses |
|---|---|
| art direction settled early | no playable game until the art and then the engine are built |
| **Opportunities** | **Threats** |
| art can be shown to Virgo early | lane size from Task 3.a forces sprite rework |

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
  UC05("Restart or new race")
  UC06("Find a runner")
  UC07("Control sound and fullscreen")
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
UC02 ..> : include UC10
UC06 ..> : extend UC03
Maintainer --> UC08
Maintainer --> UC09
UC09 -- "generates with" --> Forge
```

UC10 "Deal roles" has no actor of its own; it is the mandatory sub-flow of UC02. UC06 inserts into UC03 only when a spectator asks.

### D12 Use Case Specs

#### UC-03 Run race (Full)
**Primary actor**: Host · **Trigger**: Start Race in READY (AG-03)
**Preconditions**: roles dealt; state READY; seed set.
**Main success scenario**
1. Host presses Start Race (FR-13).
2. System runs the 3 s start countdown, then enters RACING and starts the race clock.
3. System advances all runners each tick with seeded variation, independent of role, name and lane (FR-15, BR-01, BR-06).
4. System shows race clock, status, top-10 leaderboard, visible lanes (FR-17, FR-25).
5. A runner crosses the finish line; system decides the winner by D20-1 (FR-18).
6. System stops all runners and enters WINNER_CELEBRATION (FR-21).
**Extensions**
- 1a. Start pressed twice or outside READY → ignored (FR-14).
- 5a. Race clock reaches 0 with no crossing → timeout pick, uniform over all runners (FR-19, D20-1 rule 4).
- 5b. Crossing and expiry in the same tick → D20-1 rule 3.
- 5c. Frames delayed or tab hidden → simulation catches up on wall-clock time and runs through to T before any timeout pick, so a runner who would have crossed first still wins (NFR-03, A-16, A-34).
**Postconditions**: exactly one winner recorded (BR-02, FR-20).
**Linked**: G-02, G-03, G-04, NFR-01, NFR-03, NFR-04, NFR-05 · **Pacing**: on by default (A-04, Q-02 closed).

#### UC-01 Configure race (Normal)
**Primary actor**: Host · **Trigger**: event starts (AG-01)
1. Host sets the race clock (FR-01). 2. Host pastes names (FR-03). 3. System validates live (FR-02, FR-04 to FR-07) and shows count and preview. 4. Host confirms; system loads the registry (FR-08).
**Extensions**: 3a. blank lines skipped; 3b. duplicates, too-long names, 0 or >200 names, bad clock → Start disabled with the reason; 4a. registry invalid → stays in SETUP (FR-09).

#### UC-02 Reveal characters (Normal)
**Primary actor**: Host · **Trigger**: setup confirmed (AG-02)
1. System shuffles and deals at random from the 195-role registry (UC10: FR-10, FR-11, A-52). 2. System shows name, Vietnamese role name and portrait for every participant (FR-12, FR-35). 3. System enters READY.
**Extensions**: 2a. any dealt role without art → placeholder portrait in faction color with the role name (FR-36), and the reveal screen shows a "placeholder art" badge (FR-37). Role names are real and carry no badge.

#### UC-04 Celebrate winner (Normal)
**Primary actor**: Host · **Trigger**: FINISHED (AG-04)
1. System shows winner name, role, large sprite, victory animation, confetti, how decided, final rankings (FR-22). 2. Host picks Restart Race or New Race (UC-05).

#### UC-05 Restart or new race (Basic)
From the celebration the host picks Restart Race (same participants and roles, new seed, READY; FR-23) or New Race (SETUP prefilled; FR-24); New Race is also offered in READY. No reload; NFR-08.

#### UC-06 Find a runner (Basic)
During RACING the host types a name; the view scrolls to the lane and highlights it (FR-26), or Follow leader keeps the leader in view (FR-27).

#### UC-07 Control sound and fullscreen (Basic)
Toggles on every screen (FR-28, FR-29).

#### UC-08 Add or replace a role (Basic)
Maintainer edits the registry file and asset manifest; no engine change (FR-30); missing sprite falls back to placeholder (FR-31).

#### UC-09 Produce sprite set (Basic)
Maintainer runs agent-sprite-forge from the role's visual concept to produce idle, run, victory, defeat and portrait at the shared proportions; registers them in the asset manifest (C-02, spec §14). Virgo's own card art may serve as style reference and, once supplied, as portraits (A-03). Under the parts-based option (Q-06, A-54) the maintainer produces a role's parts (headwear, item, cloak colour) on the shared body instead of a full set.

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
| Race → Spectacle | upstream/downstream | PL (race events: started, tick snapshot, winner declared) / Conformist |
| Role Catalog → Spectacle | upstream/downstream | PL (role id, names, color) / Conformist |
| agent-sprite-forge → Spectacle | upstream/downstream | none / ACL (asset manifest isolates tool output) |

Race never reads Role Catalog: that keeps BR-01 structural, not a promise. Spec §6 modules map as: Role Catalog = RoleDeckManager, RoleAssignmentService; Setup = ParticipantManager; Race = RaceEngine, RaceSimulation, CountdownManager, WinnerSelectionService, LeaderboardManager, GameStateManager; Spectacle = SpriteManager, AudioManager.

### D14 Bounded Context Canvases (core only)

#### Canvas - Race
**Purpose**: turn a race configuration into exactly one fair winner, on time.
**Strategic classification**: core × engagement × custom.
**Inbound**: race configuration (runner ids in lane order, clock seconds, seed, pacing flag) from Setup; Start, Restart, New Race commands from the host.
**Outbound**: RaceStarted, TickSnapshot (positions, ranks, clock), WinnerDeclared (runner id, method finish or timeout), RaceStopped.
**Ubiquitous language**: race clock, start countdown, runner, lane, finish crossing, winner, timeout pick, seed.
**Business decisions**: BR-02, BR-03, BR-04, BR-06; D20-1.

#### Canvas - Race Spectacle
**Purpose**: make the race exciting and readable for a room of spectators.
**Strategic classification**: core × engagement × custom.
**Inbound**: Race events; role display data; asset manifest.
**Outbound**: none (pure presentation); host UI commands pass through to Race.
**Ubiquitous language**: lane, sprite set, leaderboard, follow leader, celebration, final rankings.
**Business decisions**: lane virtualization and minimum lane height (A-05); placeholder fallback (FR-31).

### D15 DBML Data Sketch

There is no server database (NG-03); nothing is persisted across sessions (A-11). These are structure sketches for the two data files (role registry, asset manifest) and the in-memory race configuration and result. Registry fields are those of `role-roster-195.json`, plus the visual concept that spec §14 requires, which the roster lacks and Epic-4 adds (Story 4.2).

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
  id varchar [pk, note: 'V001-V075, W076-W130, I131-I170, N171-N195']
  name_vi varchar [not null, note: 'Vietnamese name from Virgo roster, shown in game, max 32 chars (A-53)']
  name_en varchar [not null]
  faction faction [not null]
  color varchar [not null, note: 'hex, the faction palette color; tints placeholder runners and portraits']
  ability_en text [note: 'draft catalogue text, never read by the race (BR-01)']
  visual_concept text [note: 'brief for agent-sprite-forge, spec §14; added in Epic-4']
  Note: 'Role registry file role-roster-195.json (glossary: Role registry)'
}

Enum faction {
  VILLAGE [note: '75 roles, #D4AC67']
  WEREWOLF [note: '55 roles, #A94A48']
  INDEPENDENT [note: '40 roles, #8062A8']
  SPECIAL [note: '25 roles, Neutral and special, #57969B']
}

Table sprite_set {
  role_id varchar [pk, ref: - role.id]
  atlas varchar [note: 'atlas file with idle, run, victory, defeat frames, or the parts list under the parts-based option (Q-06)']
  portrait varchar [note: 'may be Virgo own card art once supplied (A-03)']
  frame_height int
  Note: 'Asset manifest entry (glossary: Asset manifest, Sprite set). No row means placeholder (FR-31, FR-36)'
}

Table race_config {
  seed bigint [pk]
  clock_seconds int [note: '10-900, default 60']
  pace_to_clock boolean [note: 'default on (A-04, confirmed)']
  Note: 'In memory; one per race run'
}

Table participant {
  lane int [pk, note: 'participant order, 0-199']
  name varchar [note: 'max 40 chars, unique after NFC + case fold']
  role_id varchar [ref: > role.id]
  Note: 'In memory; kept across Restart Race'
}

Table race_result {
  seed bigint [pk, ref: - race_config.seed]
  winner_lane int [ref: > participant.lane]
  method win_method
  decided_at_ms int
  Note: 'In memory; exactly one per race (BR-02)'
}

Enum win_method {
  finish_crossing
  timeout_pick
}
```

### D19 Process Models

D19: not applicable as a BPMN process. The flow is one actor in one session with no waiting across actors or systems; the use case specs cover it. The game lifecycle, which the spec asks to be explicit (spec §7), is shown as a state model with the spec's COUNTDOWN renamed START_COUNTDOWN (A-06):

```mermaid
---
config:
  layout: dagre
  theme: default
  look: classic
---
stateDiagram-v2
    [*] --> SETUP
    SETUP --> ROLE_SHUFFLING: valid setup confirmed
    ROLE_SHUFFLING --> SETUP: registry invalid
    ROLE_SHUFFLING --> CHARACTER_REVEAL: roles dealt
    CHARACTER_REVEAL --> READY: reveal shown
    READY --> START_COUNTDOWN: Start Race
    START_COUNTDOWN --> RACING: 3 s elapsed
    RACING --> FINISHED: winner decided (D20-1)
    FINISHED --> WINNER_CELEBRATION: runners stopped
    WINNER_CELEBRATION --> READY: Restart Race
    WINNER_CELEBRATION --> SETUP: New Race
    READY --> SETUP: New Race
```

### D20 Decision Tables

#### D20-1: Decide race winner
**Hit policy**: F (First) · **Inputs**: crossings this tick (list of runner id and interpolated crossing time t), earliest crossing time t_min, clock expiry time T in simulation time, equal to the race clock seconds after RACING began (A-34), winner already recorded (bool) · **Output**: action (none, declare finisher, timeout pick)
**Sources**: BR-02, BR-03, BR-04, FR-18, FR-19, FR-20 · **Called by**: Race tick (UC-03 step 5)

| # | Winner recorded | Crossings this tick | t_min vs T | Action |
|---|---|---|---|---|
| 1 | yes | - | - | none (FR-20) |
| 2 | no | ≥ 1 | t_min ≤ T | declare runner with earliest t; exact tie on t → seeded draw among tied runners |
| 3 | no | ≥ 1 | t_min > T | timeout pick, uniform over all runners |
| 4 | no | 0 | tick end ≥ T | timeout pick, uniform over all runners |
| 5 | no | 0 | tick end < T | none |

Boundaries: a crossing exactly at T counts as a finish (rule 2, ≤). Ticks are evaluated in simulation order during catch-up, so rule 4 never fires before the steps up to T are simulated (A-34). Rule 3 covers a runner crossing after expiry within the same tick. Order is load-bearing only for rule 1.

## 5. Options & scores (D16) · Recommendation (D17) · Roadmap + backlog (D18)

### D16 Options & Scores

| Option | Value (D8 impacts reached by first playable release, of 5) | Risk (from SWOT) | Cost class | Time-to-learn | Core-domain fit (D7) |
|---|---|---|---|---|---|
| A Spec-complete release | 0 until the single release, then 5 of 5 | 975 assets before first play; H-04 found late | $$$ | weeks | builds core and supporting together |
| B MVP first, registry-agnostic | 5 of 5, placeholder art until Epic-4 | placeholder art early | $$ | days | builds both core subdomains first ✓ |
| C Content first | 1 of 5 (adds roles without code) | no playable game for weeks; sprite rework after H-04 | $$ | weeks | supporting before core ✗ |

WSJF over the epics of Option B (relative Fibonacci; anchor Epic-5 = 1 where smallest):

| Item | UBV | TC | RR/OE | CoD | Size | WSJF |
|---|---|---|---|---|---|---|
| Epic-1 Race core engine | 13 | 8 | 13 | 34 | 5 | 6.8 |
| Epic-3 Arena at 200 runners | 8 | 5 | 13 | 26 | 5 | 5.2 |
| Epic-2 Screens and host flow | 13 | 8 | 3 | 24 | 5 | 4.8 |
| Epic-4 Roster roles and original sprites (195 roles) | 8 | 3 | 5 | 16 | 21 | 0.8 |
| Epic-5 Polish: audio, effects, pacing, mobile | 5 | 1 | 2 | 8 | 5 | 1.6 |

Epic-4 was re-sized on 2026-12-04 from 13 to 21: art for 195 roles instead of 40+. Under the parts-based, batched option (Q-06) its first batch is far smaller. Epic-4 still ranks lowest; its data story (Story 4.1) is small and unblocked, so it moves to Now, and the art stays in Next.

### D17 Recommendation

**Choose**: Option B, MVP first on a registry-agnostic engine.
**Because**: it is the spec's own order; it builds the two core subdomains first; it measures the riskiest assumption (H-04, 200 readable runners) in the first week; and it keeps moving while the art for 195 roles is produced.
**Cost**: Epics 1 to 3 ship with the real 195 role names and placeholder runners in faction colours; finished character art arrives with Epic-4, in batches if Virgo picks the parts-based option (Q-06).
**Re-checked 2026-12-04**: with the registry blocker gone, A and C are no longer blocked, but both still put 975 assets ahead of the first playable race and find H-04 late; B plays in days with the real role names and measures H-04 first, so B still wins.
**Reversal conditions**:
- RC-1: if approved art (Virgo's card files or a first Epic-4 batch) is ready before Epic-2 starts, pull those Epic-4 stories forward (moves toward Option A's look without its delay).
- RC-2: if Task 3.a misses NFR-01 by more than 20% with placeholder sprites, stop and reshape the arena (fewer animated frames, grouped lanes) before Epic-2 UI work.
- RC-3: if Virgo later reverses his yes to pace-to-clock (Q-02, closed on 2026-12-04), drop FR-34 and NFR-13 and set a fixed base speed; nothing else changes.
**Killer assumptions → cheapest validation**:
- A-05 (scrollable lanes at ≥ 24 px keep names readable and fps up) → Task 3.a spike: Phaser scene with 200 placeholder runners and labels on the reference desktop, 2 days, pass = NFR-01 and NFR-10.
- A-02 (engine works on any registry, including the shipped 195-role one) → Story 1.2 tests with 3-role, 195-role and 200-role registries.

### D18 Roadmap + Backlog Seed

| Now (MVP: validate A-05, A-02) | Next | Later |
|---|---|---|
| Epic-1 Race core engine | Epic-4 art: Task 4.a, then Stories 4.2, 4.3 in batches (Q-06) | remaining art batches; further roles added through the registry |
| Epic-3 Arena at 200 runners (Task 3.a first) | Epic-5 Polish | - |
| Epic-2 Screens and host flow | - | - |
| Story 4.1 Load the 195-role roster (unblocked) | - | - |

Work item split for the roster: Story 4.1 (load the 195-role registry file) is carried by WI-20261204-03, Screens and host flow, which builds the app shell that loads data. The registry validation rules of FR-09 belong to the engine and are carried by WI-20261204-01 (Story 1.2). The rest of Epic-4 (Task 4.a, Stories 4.2, 4.3) stays in WI-20261204-04.

**MoSCoW inside Option B**: Must: Epics 1 to 3, Story 4.1. Should: Epic-4 art. Could: Epic-5 pacing, audio, confetti beyond a basic burst. Won't (this initiative): NG-01 to NG-06.

#### Epic-1: Race core engine
**Benefit hypothesis**: if the race logic is a pure, seeded module, then 10,000 simulated races show exactly one winner and pass the fairness tests before any UI exists (NFR-04, NFR-05, NFR-06).
**Scope**: GameStateManager, RoleDeckManager, RoleAssignmentService, RaceSimulation, CountdownManager, WinnerSelectionService, LeaderboardManager as framework-free TypeScript; tested against small fixture registries and the 195-role roster. NOT rendering.
**Invariants**:
1. INV-1: exactly one winner per race (BR-02).
2. INV-2: role, name and lane never feed a random draw (BR-01, BR-06).
3. INV-3: race start only from READY (FR-14).
**Measured by**: NFR-03 to NFR-06 test results.
**Traces**: G-02, G-03, FR-08 to FR-11, FR-13 to FR-21, FR-33, D20-1.

- Task 1.a: Verify the current Phaser major version and its Vite/TypeScript template; record whether Phaser 3 stays (C-01, Q-04).
- Task 1.b: Seeded RNG with independent streams per draw purpose; test harness for 10,000-race runs.

##### Story 1.1: Deal roles from a shuffled deck
As a host, I want each participant dealt a role from a shuffled deck so that roles look random and repeat only after the deck runs out.
- Given a registry of 8 roles and 20 participants, When roles are dealt, Then every participant has exactly one role and no role repeats within each 8-card deck (FR-11, BR-05). This small fixture still exercises several reshuffles.
- Given the 195-role roster and 200 participants, When roles are dealt, Then participants 1 to 195 hold 195 different roles, the deck is reshuffled exactly once, and participants 196 to 200 hold 5 different roles, so at most 5 roles appear twice (FR-11, BR-05)
- Given the 195-role roster and 195 or fewer participants, When roles are dealt, Then no role repeats and no reshuffle happens (FR-11)
- Given 100,000 shuffles each of 8 roles and of the 195-role roster, When position counts are tested, Then chi-square p > 0.01 (NFR-06)

##### Story 1.2: Registry-agnostic loading
As a content maintainer, I want any valid registry to work so that roles can change without engine code.
- Given registries of 3, 195 (the roster) and 200 roles, When a race is set up, Then dealing works without code change (FR-30)
- Given a role with a 33-character Vietnamese name or a faction outside the four, When setup is confirmed, Then the app stays in SETUP and names the entry (FR-09)
- Given a registry with a duplicate id, When setup is confirmed, Then the app stays in SETUP and names the entry (FR-09)

##### Story 1.3: Decide the winner
As a host, I want exactly one winner, decided by the first crossing or a fair timeout pick, so that the result is never disputed.
- Given two runners crossing in one tick at t=10.20 s and t=10.25 s, When the tick resolves, Then the runner at 10.20 s wins (D20-1 rule 2)
- Given a crossing at t greater than T in the tick where the clock expires, When the tick resolves, Then a timeout pick is made (D20-1 rule 3)
- Given no crossing and the clock at 0, When the tick resolves, Then one runner is picked uniformly (FR-19)
- Given a winner recorded, When another crossing occurs, Then no second winner is declared (FR-20)
- Given 10,000 seeded races over 1-200 runners and clock 10-900 s, When simulated, Then each has exactly one winner (NFR-04)

##### Story 1.4: Accurate race clock
As a host, I want the clock to stay right even when frames stall so that the timeout is fair.
- Given frame gaps of 500 ms, When the clock expires, Then expiry is within 100 ms of wall clock (NFR-03)

##### Story 1.5: Fair movement
As a participant, I want my chance to win not to depend on my role, name or lane.
- Given 100,000 simulated 8-runner races, When wins per lane and per role are tested, Then chi-square p > 0.01 (NFR-05)

#### Epic-2: Screens and host flow
**Benefit hypothesis**: if setup, reveal and celebration are one paste-and-go flow, a host starts a 200-name race in ≤ 4 actions and under 60 s (G-01, NFR-07).
**Scope**: Screens A, B, D in React + Tailwind; state wiring; restart and new race; fullscreen and mute toggles (no audio files yet). NOT final art.
**Invariants**:
1. INV-1: Start disabled while any validation fails (FR-02, FR-04 to FR-07).
2. INV-2: restart and new race never reload the page (FR-23, FR-24).
**Measured by**: action count and time from paste to RACING; NFR-08.
**Traces**: G-01, G-04, G-05, G-07, FR-01 to FR-08, FR-12, FR-22 to FR-24, FR-28, FR-35 to FR-38.

##### Story 2.1: Set up a race
As a host, I want to paste names and set the clock so that I can start fast.
- Given 200 pasted names with 3 blank lines, When the list is read, Then the count shows 200 and blanks are skipped (FR-03, FR-04)
- Given "An" and " an " in the list, When validated, Then both lines are marked duplicate and Start is disabled (FR-05)
- Given 201 names, When validated, Then Start is disabled and "201 / 200" is shown (FR-07)
- Given clock 901 or 9, When validated, Then Start is disabled and the range 10-900 is shown (FR-02)

##### Story 2.2: Reveal characters
As a host, I want to show who runs as which character so that the room builds anticipation.
- Given dealt roles, When the reveal shows, Then every participant's name, Vietnamese role name and portrait are listed and Start Race is enabled (FR-12)
- Given dealt roles of which at least one has no sprite set, When the reveal shows, Then a placeholder-art badge is visible and those roles show the faction-colour placeholder portrait with their Vietnamese name (FR-36, FR-37)
- Given every dealt role has art, When the reveal shows, Then no badge is shown (FR-37)
- Given the role "Người Tạo Bằng Chứng Ngoại Phạm" (V060, 31 characters) is dealt, When the reveal shows at 1920x1080 in the dense grid, Then the name is shown in full on at most two lines (FR-35)
- Given the setup screen, When it shows, Then the role set is credited as "Ma Sói: The Grand Grimoire", an original unofficial roster, and no text calls the roles official (FR-38)

##### Story 2.3: Celebrate and go again
As a host, I want a celebration and a quick restart so that we can run several rounds.
- Given a finished race, When the celebration shows, Then winner name, role, sprite, method (finish or timeout pick) and final rankings appear (FR-22)
- Given the celebration, When Restart Race is chosen 20 times, Then each reaches READY in ≤ 1 s and heap stays within 10% (FR-23, NFR-08)
- Given the celebration, When New Race is chosen, Then SETUP shows the previous names and clock (FR-24)
- Given V060 "Người Tạo Bằng Chứng Ngoại Phạm" wins, When the celebration shows, Then the role name appears in full on at most two lines (FR-35)

#### Epic-3: Arena at 200 runners
**Benefit hypothesis**: if lanes are virtualized at ≥ 24 px with find-a-name and follow-leader, 200 runners hold ≥ 55 fps median and spectators can find any name with one search (FR-26).
**Scope**: Phaser race scene, sprite atlases, object pooling, lane virtualization, leaderboard, race clock display, find and follow. Placeholder tinted runners.
**Invariants**:
1. INV-1: rendering never drives simulation time (NFR-03).
2. INV-2: each runner stays in its lane (FR-16).
**Measured by**: NFR-01, NFR-02, NFR-10.
**Traces**: G-04, FR-16, FR-17, FR-25 to FR-27, FR-31.

- Task 3.a: Spike, 200 placeholder runners with labels on the reference desktop; report fps median, 1% low and label size (A-05, RC-2). First item of the initiative.

##### Story 3.1: Watch the race
As a spectator, I want to see runners, the clock and the leaders so that I can follow the race.
- Given 200 runners, When racing on the reference desktop, Then median fps ≥ 55 and 1% low ≥ 45 (NFR-01)
- Given 200 runners at 1920x1080, When racing, Then lanes are ≥ 24 px, names ≥ 12 px, and the clock and top-10 leaderboard are visible (FR-17, FR-25, NFR-10)

##### Story 3.2: Find a runner
As a host, I want to jump to a named runner so that I can answer "where am I?".
- Given a race in progress, When the host searches "Minh", Then the view scrolls to that lane and highlights it for 3 s (FR-26)
- Given Follow leader on, When the lead changes, Then the leader's lane stays in view (FR-27)

#### Epic-4: Roster roles and original sprites
**Benefit hypothesis**: if every role in Virgo's 195-role roster has original art, hosts recognize the characters and no publisher art is used.
**Status**: the role data is no longer blocked (Q-01 closed); Story 4.1 can run now. The art depends on Q-06 and on Virgo's card files (A-03).
**Size**: spec §14 asks for idle, run, victory, defeat and a portrait per role. For 195 roles that is 780 animations plus 195 portraits, 975 assets, each needing the shared proportions and a check against NG-04. Version 1 planned for 40+ roles; this is about five times that. The roster's own author also warns its abilities are not rules-locked and recommends locking them before making 195 illustrations (role-roster-source.txt, section 12); the race does not use abilities (BR-01), but a visual concept drawn from an ability may change if the ability does.
**Scope**: load the roster (Story 4.1); a visual concept per role (spec §14, added to the registry); art per the option Virgo picks in Q-06; asset manifest.

Options for Virgo (Q-06; default A-54):

| Option | What is made | Asset count | First result on screen | Trade-off |
|---|---|---|---|---|
| Full sets | per role: 4 animations and a portrait, by agent-sprite-forge | 975 | after the first roles finish, one role at a time | most distinct characters; largest effort and longest wait |
| Parts-based, in batches (recommended) | one shared body with the 4 animations; per role a headwear, one chest or back item and a cloak colour on the faction colour base; portrait composed from the parts, or Virgo's card art where he supplies it (known names cover 13 roles, rest unknown) | 4 body animations, 195 headwear, 195 items, 195 cloak colours (a palette value, not a drawing) | batch 0: shared body in the 4 faction colours, so every runner already looks like its faction | roles look related; matches the design spec's character system (design-spec.md, "One shared body, face and cloak shape") |

Batches under the parts-based option: batch 0 is the shared body and the 4 faction bases; later batches of about 25 roles each, best-known roles first (for example V001 Seer, V018 Witch, V046 Hunter), until 195. Any role without art in a batch runs as its faction colour with its name (FR-31, FR-36) and the reveal shows the placeholder-art badge (FR-37).
**Invariants**:
1. INV-1: no publisher illustration copied, traced or referenced (C-02, NG-04).
2. INV-2: only roles from Virgo's roster ship, and none is presented as official (C-03, FR-38).
3. INV-3: art never changes speed, movement or winning chance (BR-01).
**Measured by**: roles with complete art / 195 = 100% at the end of Epic-4; per batch, roles delivered / roles planned.
**Traces**: G-06, FR-30 to FR-32, FR-35 to FR-38, C-02, C-03.

- Task 4.a: Art pilot: make the shared body and one role's parts (or one full set), measure hours per role, and report to Virgo for Q-06. 2 days.

##### Story 4.1: Load the 195-role roster
As a content maintainer, I want Virgo's roster loaded with both names, faction and color so that hosts see the real roles.
- Given `role-roster-195.json`, When the app loads, Then 195 roles load with 75 Village, 55 Werewolf, 40 Independent and 25 Neutral and special, and every role shows its Vietnamese name (FR-30)
- Given any role, When a race runs, Then nothing in the race reads its ability text (BR-01)
- Given the roster, When the reveal shows, Then no role-name placeholder badge exists; only the art badge may show (FR-37)

##### Story 4.2: Original art per role
As a content maintainer, I want each role's art generated and registered so that runners look like their roles.
- Given a role's visual concept, When agent-sprite-forge produces its art under the option chosen in Q-06, Then idle, run, victory, defeat and portrait exist at the shared frame height and are in the manifest (spec §14)
- Given a role without art, When raced, Then a placeholder in its faction colour runs and its portrait shows its name (FR-31, FR-36)

##### Story 4.3: Use Virgo's own card art as portraits
As a content maintainer, I want Virgo's card images used as portraits for the roles he supplies them for (13 known by name, N183 to N195; coverage of the rest unknown, Q-06) so that portraits match his collection.
- Given a supplied card image mapped in the asset manifest, When the reveal shows that role, Then that image is its portrait (FR-32, A-03)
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
| G-07 | recognizes every character | AG-02, AG-04 | UC-02, UC-04 | Race Spectacle, Role Catalog | B | Epic-2 / 2.2; Epic-4 / 4.2 |


## 7. Registers

### Assumptions

| ID | Assumption | Default taken | Status |
|---|---|---|---|
| A-01 | The lane race in requirements-source.md is the direction; Virgo's explicit approval at the direction gate is pending | from the brainstorm step | pending Virgo |
| A-02 | Replaced 2026-12-04. The MVP ships Virgo's 195-role registry from `role-roster-195.json` (roster "Ma Sói: The Grand Grimoire", ids V001 to N195). The race uses id, both names, faction and color only; the ability text is catalogue data and never affects the race (BR-01). The engine stays registry-agnostic (FR-30). The setup screen credits the roster as original and unofficial (FR-38). Version 1 text: an 8-role placeholder registry P01-P08, fragment not used. | Virgo's roster and change request of 2026-12-04 | adopted (Q-01 closed) |
| A-03 | Sprites are original, made with agent-sprite-forge. The publisher's card illustrations are never copied or traced. The card images named in Virgo's role file are his own art (Q-03): they may serve as style reference and, once he supplies the files, as portraits mapped through the asset manifest (FR-32, Story 4.3). No file has arrived. The only card files known are the names in the earlier fragment, `cards/N1xx_*.png` for 13 roles (N183 to N195); how many of the 195 roles his art covers is unknown (Q-06). Until art exists, runners and portraits are placeholders in the role's faction colour, portraits labelled with the role's name (FR-31, FR-36). | Virgo's answer of 2026-12-04 (handoff.md) | adopted (Q-03 closed) |
| A-04 | Pace-to-clock is offered as a setting, default on: all runners' base speed scales by one factor so the expected first finish lands at 85% of the race clock. The spec's rule stands: first over the line wins, timeout means a uniform pick. The default applies once Epic-5 ships; until then the MVP uses a fixed base speed, so early finishes and timeout picks can occur. | Virgo's answer of 2026-12-04 (handoff.md) | confirmed (Q-02 closed) |
| A-05 | Lanes fit the screen down to a 24 px minimum height; beyond that (about 37 lanes at 1080p: roughly 900 px of track height / 24 px) the track scrolls vertically and renders only visible lanes. Find-a-name and Follow leader help spectators; a top-10 leaderboard stays on screen. | recommended for issue 4 | to validate in Task 3.a |
| A-06 | "Race clock" is the host-set race duration; "start countdown" is the 3 s 3-2-1 before RACING, state START_COUNTDOWN. | resolves issue 5 | adopted |
| A-07 | Race clock is whole seconds, minimum 10 (spec gives no minimum). | standard practice | adopted |
| A-08 | Blank lines are skipped, not errors; duplicates compare after trim, Unicode NFC and case folding (Vietnamese diacritics). | standard practice | adopted |
| A-09 | Names longer than 40 characters are rejected (label readability). | standard practice | adopted |
| A-10 | Reference desktop: 1920x1080, 60 Hz, mid-range laptop with integrated GPU, latest stable Chrome. | standard practice | adopted |
| A-11 | No server, no accounts, no persistence across sessions; New Race prefill lives in memory. | from spec (browser-only stack) | adopted |
| A-12 | Restart Race keeps participants and roles and uses a new seed; New Race returns to SETUP prefilled; no control to abort a race while RACING. | standard practice | adopted |
| A-13 | "Eligible participants" for the timeout pick means all runners, since none crossed. Exact ties on interpolated crossing time break by a seeded draw, not by lane order. | standard practice | adopted |
| A-14 | Final rankings: crossed runners by crossing time, then the rest by distance covered when the race stopped; a timeout-picked winner is shown first and marked as picked. Live leaderboard shows the top 10. | standard practice | adopted |
| A-15 | Each runner keeps to its own lane, so "collision avoidance" means sprites never overlap lanes; sprites scale to lane height. | interpretation of spec §4C | adopted |
| A-16 | Simulation runs on a fixed 60 Hz timestep driven by wall-clock time; after a stall or hidden tab it catches up, capped at 5 s of steps per frame; catch-up may span frames and the winner decision waits for it (A-34). | standard practice | adopted |
| A-17 | Initial download budget 15 MB with placeholder art; revisited when Epic-4 sprite sets land. | standard practice | adopted |
| A-18 | Reference phone: a mid-range Android phone from the last 3 years, latest Chrome. | standard practice | adopted |
| A-19 | No Jira context and no CodeGraph: the repo is an empty greenfield git repository, so there is no as-is behaviour to analyze. | from prompt | adopted |
| A-20 | One host operates one device at an event; spectators watch a shared screen and do not interact. | from spec §1, §10 | adopted |
| A-21 | Paste-to-race targets: ≤ 4 host actions, under 60 s, and ≤ 10 s of screen waiting (reveal plus start countdown). The spec's 60 is the default clock, not this target. | proposed target (G-01, NFR-07) | proposed |
| A-22 | Desktop frame-rate target: median ≥ 55 fps, 1% low ≥ 45 fps with 200 runners over a 60 s race. | proposed target (NFR-01) | proposed |
| A-23 | Phone frame-rate target: median ≥ 30 fps with 200 runners. | proposed target (NFR-02) | proposed |
| A-24 | Clock accuracy target: within 100 ms of wall clock with frame gaps up to 500 ms. | proposed target (NFR-03) | proposed |
| A-25 | Restart targets: READY within 1 s; heap after 20 restarts within 10% of heap after the first. | proposed target (G-05, NFR-08) | proposed |
| A-26 | Load target: interactive setup screen within 5 s on a 50 Mbps connection. | proposed target (NFR-11) | proposed |
| A-27 | Test sample sizes and thresholds: 10,000 seeded races for the one-winner check; 100,000 8-runner races for fairness; 100,000 shuffles each of an 8-role deck and of the 195-role roster deck (about 513 expected per role and position cell); chi-square p > 0.01. | proposed target (G-02, G-03, NFR-04 to NFR-06) | proposed |
| A-28 | Readability targets: UI text contrast ≥ 4.5:1 (WCAG 2.2 AA); race clock digits ≥ 48 px at 1920x1080. | proposed target (NFR-09) | proposed |
| A-29 | Lane label target: names ≥ 12 px tall at the 24 px minimum lane height. | proposed target (NFR-10) | proposed |
| A-30 | Pacing band: with pace-to-clock on, ≥ 90% of races have the first finish between 60% and 100% of the race clock. | proposed target (NFR-13) | proposed |
| A-31 | Setup feedback: count and preview update within 200 ms for 200 names. | proposed target (FR-03) | proposed |
| A-32 | Find-a-name highlight lasts 3 s. | proposed target (FR-26) | proposed |
| A-33 | Supported browsers: latest 2 stable versions of Chrome, Edge, Firefox and Safari (spec §10 names none). | standard practice (NFR-12) | adopted |
| A-34 | Expiry time T is measured in simulation time, which follows the wall clock (T = race clock seconds after RACING began). After a stall or hidden tab, catch-up simulates every step up to T before any timeout pick, so a runner who would have crossed before T still wins; the winner is announced when catch-up completes. | standard practice | adopted |
| A-52 | Virgo's "add random" means the roles are dealt at random from the 195, which the shuffled-deck rules already do (FR-10, FR-11, BR-05). No new feature is added for it. A-35 to A-51 are used by the Solution Brief and the design spec. | orchestrator's reading of the change request, 2026-12-04 | adopted, Q-05 open |
| A-53 | Vietnamese role names are at most 32 characters and are shown in full, wrapping to at most two lines, never truncated. The longest roster name is "Người Tạo Bằng Chứng Ngoại Phạm" (V060): 31 characters counted as Unicode code points in NFC. The next longest is 25. No requirement shows a role name in a race lane: lanes carry the sprite and participant name (FR-17), so the 24 px lane and NFR-10 are unaffected. The design spec's caption rail with 12 px role names is outside the lanes; checking V060 there belongs to the design step. Participant names keep their own 40-character limit (FR-06, A-09). | standard practice, from the roster data | adopted |
| A-54 | Until Virgo decides Q-06, Epic-4 is planned as the parts-based, batched option: shared body, per-role headwear, item and cloak colour on the faction colour base, delivered in batches of about 25 roles after a batch 0 of faction bases. | recommended default for Q-06 | pending Q-06 |
| A-55 | The roster also supersedes the "Ultimate Deluxe role pool" wording in spec §1 and §3: the role pool those sections load and deal from is the 195-role roster. The shuffled-deck rules in §3 are unchanged. | follows from the change request and C-03 | adopted |

### Hotspots

| ID | Hotspot | Status |
|---|---|---|
| H-01 | registry authority | resolved: Virgo's 195-role roster (A-02, C-03, Q-01 closed) |
| H-02 | card image ownership | resolved: Virgo's own art, files pending (A-03, Q-03 closed) |
| H-03 | pacing vs race clock | resolved: on by default (A-04, Q-02 closed) |
| H-04 | 200 readable lanes | defaulted A-05, Task 3.a |
| H-05 | "countdown" fork | resolved A-06 |

### Open questions

| ID | Question | Recommended answer | Gate impact | Owner | Status |
|---|---|---|---|---|---|
| Q-01 | Which file is the authoritative Ultimate Deluxe role registry? The fragment's roles N183-N195 do not look like that edition (sold with over 40 roles). | Supply the verified edition list with official Vietnamese names; MVP uses placeholders (A-02) | non-blocking for MVP; must be answered before Epic-4 | Virgo | closed 2026-12-04: his 195-role roster `role-roster-195.json`, an original unofficial expansion (A-02, C-03) |
| Q-02 | Keep pace-to-clock (finish near 85% of the clock) on by default, off by default, or drop it? | On by default, host can switch off (A-04) | non-blocking; affects Epic-5 only | Virgo | closed 2026-12-04: on by default (handoff.md) |
| Q-03 | Are the registry's `cards/N1xx_*.png` images Virgo's own art? | Treat as not usable; generate originals (A-03) | non-blocking for MVP; must be answered before Epic-4 | Virgo | closed 2026-12-04: his own art; files not yet supplied (A-03) |
| Q-04 | If the current Phaser major is newer than 3 at design time, stay on Phaser 3 as the spec names or move? | Verify in Task 1.a; stay on 3 unless it is out of support | non-blocking | solution strategist with Virgo | awaiting answer |
| Q-05 | By "add random", did you mean only that roles are dealt at random from the 195, or something more, such as a button that fills the list with random names or deals random roles again before the race? | Random dealing only; it is already in the rules (A-52) | non-blocking; anything more is a new story in Epic-2 | Virgo | awaiting answer |
| Q-06 | How should art for 195 roles be made: full sets per role (975 assets), or the parts-based system in batches with faction-colour placeholders until a role's batch lands? And for how many roles will you supply card files? Only 13 are known, by name, from the earlier fragment (N183 to N195). | Parts-based, in batches; decide after the Task 4.a pilot (A-54); send the card files with a list of the roles they cover | non-blocking for MVP; must be answered before Story 4.2 | Virgo | awaiting answer |

### Risks

| ID | Risk | Linked option |
|---|---|---|
| R-01 | Work blocked waiting for the verified registry (Q-01). Closed 2026-12-04: the roster arrived | A, C |
| R-02 | Sprite production for 195 roles × (4 animations + portrait), 975 assets, delays first playable race (A) or full art (B); mitigated by the parts-based batches (Q-06) | A, B |
| R-03 | Placeholder look disappoints at an early demo or is shown at a real event | B |
| R-04 | Sprites made before lane size is known need rework | C |
| R-05 | 200 runners miss NFR-01 on the reference desktop | all (RC-2) |
| R-06 | The roster's abilities are drafts (role-roster-source.txt, section 12); a visual concept drawn from an ability may need redrawing if Virgo changes it. The race itself is unaffected (BR-01) | B |
