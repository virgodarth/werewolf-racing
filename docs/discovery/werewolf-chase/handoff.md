# Handoff: werewolf-chase (MA SÓI RACE)

Source: `discovery-package.md`, Option B (MVP first on a registry-agnostic engine), accepted by Virgo on 2026-12-04.

| Backlog item | WI | Type | WSJF | Phase | Status |
|---|---|---|---|---|---|
| Epic-1 Race core engine (Stories 1.1 to 1.5, Tasks 1.a, 1.b) | WI-20261204-01 | feature | 6.8 | launch | merged to main (b241460); not launched, L1 waits for a deployment |
| Epic-3 Arena at 200 runners (Task 3.a first, Stories 3.1, 3.2) | WI-20261204-02 | feature | 5.2 | launch | merged to main (71b0400); not launched |
| Epic-2 Screens and host flow (Stories 2.1 to 2.3, plus Story 4.1: load the 195-role registry file) | WI-20261204-03 | feature | 4.8 | launch | merged to main (85284da); not launched |
| Epic-4 Roster roles and original sprites (Task 4.a art pilot, Stories 4.2, 4.3). Story 4.1, loading the 195-role registry file, is carried by WI-20261204-03 | WI-20261204-04 | feature | 0.8 | launch | merged to main (d336f20, 195 code-drawn sets); not launched, L1 waits for a deployment |
| Epic-6 Race-screen redesign and race flow: the 9 items of `ui-review-2026-12-10.md` (one leaderboard, separate lanes with a floating name tag per runner, camera at 35 to 45% of the width, minimap and progress, smaller bottom panel, pixel-art scenery, typography and icons, animated ranking and race events, finish and winner celebrations), the race flow of 2026-12-10 (Rules to Results, false start, cancelled), the nine microcopy changes and four steering rule proposals | WI-20261210-01 | feature | — | build | Brief v1 accepted at G0 2026-12-10; build not started |
| Epic-5 Polish: audio and mobile (Stories 5.2, 5.3, Task 5.a; requirements delta `wi-20261204-05/requirements-delta.md`). Effects, celebrations and pace-to-clock (Story 5.1) moved to WI-20261210-01 on 2026-12-10 | WI-20261204-05 | feature | 1.6 | G0 | Brief v2 accepted 2026-12-15 but failed the re-check at merge; split 2026-12-15: audio as Brief v3 (to G0), phones parked for a design step |
| Epic-7 The race as a journey (Stories 7.1 to 7.5, Tasks 7.a, 7.b; requirements delta `wi-20261211-01/requirements-delta.md`, design `design/wi-20261211-01/design-spec.md`): five-place scenery, crown and triangle markers, location label, footer landmarks, find by number, persistent follow, followed runner's finish line | WI-20261211-01 | feature | — | G0 | Brief v4 accepted at G0 2026-12-16 (track band O1, top-bar buttons on the race screen only, lead-change frame guard); build resumed at T-FE-21 |
| Epic-8 Race music picker (Stories 8.1, 8.2, Task 8.a; requirements delta `wi-20261216-01/requirements-delta.md`; no design step, Q-64): a setup-screen dropdown of six tracks (today's race beat and five public-domain tunes) whose pick plays in place of cue C4 | WI-20261216-01 | feature | — | build | v1 accepted at G0 2026-12-16; T-FE-01 to T-FE-06 built on `feat/WI-20261216-01-fe` (f24ce16). v2 (music file "North Pole GP") accepted at G0 2026-12-16 with requirements amendment 1 and R-024; build of v2 tasks resuming |
| Debt: Phaser 4.2.1 to 4.3.0 upgrade of the arena renderer (Virgo, 2026-12-18: "upgrade to Phaser 4.3 after the journey merges"); `sdfShapes: false` and `miterLimit: 1` keep today's look (Q-90 b); same-sitting not-worse gate (Q-91) | WI-20261218-01 | debt | — | merged, not launched | SB-WI-20261218-01-v2 (v1 accepted at G0 2026-12-18; v2 records Virgo's answers Q-103 to Q-106). Merged into `main` at `e629d2a` on 2026-12-19 with Virgo's approval; new JS size base 475,554 B at `e629d2a` (Q-102 b); launch checks in `docs/delivery/WI-20261218-01/launch.md` |
| FU-01 Engine Brief wording: AC-FE-16 d (a stop at the same `nowMs` adds the draws of a step backlog) and AC-FE-12 e (the `node:crypto` import line gives two hits), both accepted as built; and what "the step that holds `nowMs`" means in AC-FE-16 b | WI-20261204-01 follow-up | debt (docs) | — | backlog | next engine Brief version (strategist) |
| FU-02 Review `package-lock.json`, left unreviewed by Virgo's ruling of 2026-12-08 | WI-20261204-01 follow-up | debt | — | backlog | before the first deployment (WI-02 or WI-03) |
| FU-03 Refresh the expired lane skill pins: nextjs-principal-agent, nextjs-reviewer-agent, qa-automation-agent, delivery-orchestrator | WI-20261204-01 follow-up | debt | — | backlog | before WI-02 build starts |
| FU-04 Caller note: engine game objects are frozen plain objects since the RV-01 fix, so callers cannot attach properties. Put it in the WI-02 and WI-03 Briefs | WI-20261204-01 follow-up | note | — | backlog | at WI-02 and WI-03 shaping |

Order: WI-01 first because WI-02 and WI-03 call its engine. WI-02 before WI-03 because the 200-runner test (Task 3.a) can reshape the arena. WI keys are minted here because there is no Jira issue.

## Virgo's answers on 2026-12-04

| Question | Answer | Effect |
|---|---|---|
| Q-02 pace-to-clock | On by default | A-04 confirmed. FR-34 and NFR-13 stay. It ships with WI-05. |
| Q-03 card images in the role file | They are Virgo's own art | The images may be used as style reference and as portraits once Virgo supplies the files. Sprites are still made with agent-sprite-forge. No file has been received yet. |
| Q-01 authoritative role registry | Virgo replied "approve" | Read as accepting the package's recommendation: Virgo supplies the full registry before WI-04. Which list is authoritative is still not stated. WI-04 stays blocked until the full file arrives. |

## Still assumed

A-02 to A-34 in the package's section 7, except A-04 (now confirmed). The quality targets A-21 to A-33 are proposals Virgo has not individually confirmed.

## Virgo's change of 2026-12-04: the 195-role roster

Virgo supplied the full roster (`role-roster-source.txt`) and said: "we have 195 roles and add random".

| Item | Effect |
|---|---|
| Q-01 authoritative role registry | Answered: the 195-role roster "Ma Sói: The Grand Grimoire", Virgo's own unofficial expansion. Extracted and verified in `role-roster-195.json` (195 unique ids, counts 75/55/40/25, no duplicate names) |
| "Official Ultimate Deluxe roles only" (spec section 14, C-03) | Superseded by the roster. The product must not present the roles as the official edition's |
| A-02 placeholder registry of 8 roles | Replaced: the MVP ships the 195-role registry |
| "add random" | Read as: roles are dealt at random from the 195, which the shuffled deck already does. Not confirmed by Virgo |
| Discovery package | Being revised to a new version. It needs Virgo's acceptance again before any Brief relies on it |
| Solution Brief WI-20261204-01 | To be checked against the revised package before Virgo is asked to accept it. The engine takes the registry as input, so a large change is not expected |

## Virgo's answers of 2026-12-04, after package version 2

Virgo replied "as your suggest, and one roles will has 8 frames to take running action", with a sprite sheet (`design/reference/run-cycle-reference.png`).

| Item | Answer | Effect |
|---|---|---|
| Package version 2 | Accepted (P2 approved) | Version 2 is the requirements baseline |
| "add random" (Q-05) | The orchestrator's reading stands: roles are dealt at random from the 195 | A-52 confirmed. No new feature |
| Art approach (Q-06) | "As you suggest": delivered in batches. Shared-body parts are in doubt, see below | A-54 partly confirmed |
| Run animation | 8 frames per role | New stated requirement. Goes into the asset manifest (WI-20261204-02 and -03) and the art work item (WI-20261204-04). No engine effect |
| Art style | The reference sheet: detailed fantasy pixel-art, side view, one distinct character per role | Supersedes the flat concept characters on the design canvas as the style target. Its source and rights are not stated |

Open after this answer:

- The reference shows 16 characters with 7 frames each, and each is a distinct character, not a shared body with parts. Virgo has not said whether "parts-based" still applies.
- Where the sheet came from, and whether these 16 characters may be used as assets.
- How many roles his card art covers (the rest of Q-06).

## Virgo's answers of 2026-12-07, on the eleven open decisions

Given in the Claude Code session of 2026-12-07, answering the decisions listed in `CLAUDE.md`.

| # | Decision | Answer | Effect |
|---|---|---|---|
| 1 | Abort a race (MV-10) | Add a "Stop race" control | New requirement in version 3: a guarded stop returns to Setup with the names kept and declares no winner. Reaches the engine API (WI-20261204-01) and the host flow (WI-20261204-03) |
| 2 | Arena direction (P3) | Tốp đầu: camera on the lead pack | P3 decided. Version 3 rewrites FR-16, FR-17, FR-25, FR-26 and FR-27 to fit it. Design rework builds on this direction |
| 3 | The sprite sheet | Style reference only; a run is 8 frames | The 16 characters on the sheet do not ship. New art follows its style. Run cycle is 8 frames for every role |
| 4 | Unique characters or shared body | One distinct character per role | A-54's shared body is withdrawn; batches stay. The design review's pipeline (E-03 to E-08) applies. The art job is 195 full characters |
| 5 | Idle and defeat animations | Keep both | Design review item E-05 is changed: idle and defeat stay for every role. The design rework must give them a use or record them as stored for later |
| 6 | Interface language | Both, switchable | New requirement: a language toggle, a string table, and a check that every string fits in English and Vietnamese |
| 7 | Button wording | "Deal the roles", "Start the race", "Race again" | Closes MV-07 |
| 8 | Short clocks | Raise the minimum clock to 16 s | The race clock accepts 16 to 900 s. Affects the Setup validation and the engine's config check |
| 9 | Phaser | Phaser 4.2.1 | The arena (WI-20261204-02) uses Phaser 4.2.1. Constraint C-01 changes |
| 10 | Card art | Covers all 195 roles | Virgo will supply the files. Portraits come from his cards. The placeholder portrait stays for any role whose file has not arrived |
| 11 | Accept the engine's Brief | Not asked yet | The Brief is re-checked against version 3 first, then offered |

Still open: where the sprite sheet came from (it is style reference only, so this no longer blocks), and when the card files arrive.

## Version 3 accepted, 2026-12-07

Virgo accepted requirements version 3 as is (P2 approved), including the proposed assumptions A-60 to A-72 and A-74 (A-73 withdrawn). The independent observer's verdict was ship with 6 Minor findings, in `discovery-package.observer.md`. Next: design rework on Tốp đầu, and Solution Brief version 3 for WI-20261204-01.

## Virgo's answers of 2026-12-07, on the engine Brief's blocking items

| Item | Answer | Effect |
|---|---|---|
| Short clocks (Brief §12 item 1) | Raise the minimum race clock to 22 s (22 to 900 s) | Replaces V-8's 16 s. Under A-36 no runner crosses before about 18 s and nearly every race finishes on the track from 22 s. Changes FR-01 and C-04 in requirements version 3, the Brief, and the design spec |
| A-36 movement model | Confirmed as written | Every race's timing builds on it |
| A-77 stop near a finish | Confirmed: a finish recorded at or before the stop's catch-up stands and the stop is discarded | Engine API frozen for WI-03 |
| A-78 roster check at load | Confirmed: the engine exports `validateRegistry`; the app calls it at load | Engine API frozen for WI-03 |

## Virgo's answers of 2026-12-07, at P2 re-confirmation, P3 and before G0

| Item | Answer | Effect |
|---|---|---|
| Requirements version 3 with the 22 s clock | Re-confirmed (P2) | Version 3 stands as the baseline |
| Camera cap during a cut to a found runner | At most 10 characters; the found runner replaces the lowest-ranked one | FR-17 stands. A-74 and the glossary "Lead pack" are corrected to match after P2, as Virgo's own wording; the observer did not re-read this edit |
| Design spec v2 (Tốp đầu) | Approved (P3) | Design baseline for WI-02 and WI-03 |
| Fourth faction name | "Đặc Biệt" in Vietnamese, "Special" in English | Package glossary and design string table use these names |
| Engine Brief v3, missing timing test | Fix it, then ask Virgo | The strategist adds an acceptance test on the real engine's timing and the three scanner fixes; the orchestrator verifies; then G0 is asked. No further observer round |
| Statistical checks | Keep p 0.01 for all 14 (about 13% first-run false-alarm chance); a failure is rerun once with new seeds before it counts | A-81 stands |

## Engine Brief accepted, 2026-12-07

Virgo accepted SB-WI-20261204-01-v3 (G0), confirming its remaining technical assumptions (A-35, A-37, A-40, A-41, A-43, A-46 to A-49, A-56, A-59, A-75, A-76, A-79). The last observer round on the Brief was "fix then ship" (1 Major, 3 Minor); the orchestrator verified the fixes by script and by re-running `sim-first-crossing.py`, with no further observer round, as Virgo chose.

## Virgo's answer of 2026-12-08, on the WI-04 art source

Virgo: "base on my provided images (8 frames per char)", then "they are example".

Reading: the sprite sheet `design/reference/run-cycle-reference.png` is the example of the target. Every role gets its own new character made the same way (a distinct, detailed character in that style, side view, 8 frames per character). The 16 example characters still do not ship. Each role's look comes from its roster entry. The card art stays the portraits (V-10) and is not required for generation. Whether idle, victory and defeat are also 8 frames is recorded as an assumption in the WI-04 Brief for Virgo to confirm.

Later the same day Virgo added: "plugin use active claude on this session". He prefers that the sprite plugin be driven by the active Claude session. Claude Code has no image model, so under the plugin this means code-drawn art (`codeart2d`), which its own documentation says does not suit detailed or painterly art. The WI-04 Brief scores this route against the example sheet. The art pilot (Task 4.a) shows Virgo the result next to the example before any batch.

## Virgo's answers of 2026-12-08, on the WI-04 art Brief

| Item | Answer | Effect |
|---|---|---|
| Final observer round on the WI-04 Brief (2 Major) | Fix it, then ask Virgo | The strategist fixes N-01 and N-02 and the quick Minor findings; the orchestrator verifies; then G0 is asked. No further observer round |
| Frames per animation | 8 for every animation (idle, run, victory, defeat) | 32 frames per role, 6,240 in total. A-82 confirmed; A-63's 4/6/6 is withdrawn. The design spec's strip sizes and D15 follow |
| Art storage | Plain git; commit only gate-approved art | A-98 confirmed; no Git LFS |

## WI-04 art Brief accepted, 2026-12-08

Virgo accepted SB-WI-20261204-04-v1 (G0), confirming A-83 to A-97. The build starts with the Task 4.a art pilot. It draws V001, W076, I131 and N172 two ways (code-drawn by the active Claude session, and the active session driving the plugin with the Codex CLI as image tool), shown beside the example sheet. Virgo picks the route at the pilot gate, before any batch. The last observer round was "fix then ship" (2 Major); the orchestrator verified the fixes by script and by reading the changed sections, with no further observer round, as Virgo chose.

## Virgo's answer of 2026-12-08, at the WI-04 pilot gate (route)

Virgo: "Decide on code only"

Context: the Codex image route made no set. After Virgo signed in again, Codex ran, but his ChatGPT sign-in offers no native `image_gen` tool (TOOL_UNAVAILABLE on 12 master takes and on the plugin's route check). He was offered three ways forward: switch Codex accounts, add an image API key, or decide on the code-drawn route alone from the four pilot boards.

Reading: the batch route is (b), code-drawn by the active Claude session with codeart2d, no image model (ADR-002 OPT-1). Every result is disclosed as "code-drawn, no image model". Per ADR-002 and Brief §12 question 1, C-02's style wording must change at P2 before batch 1, because code-drawn art does not reach the example sheet's detail.

Still open at the pilot gate: which pilot roles Virgo approves (at least 3 of V001, W076, I131, N172; I131 fails clause (e)); whether the A-97 checker numbers stand (I131 run centroid 51.0 against 64 ± 12); whether the A-88 per-role figure of 640 KB is reset (code-drawn sets measure about 6 KB). The pilot gate entry in art/batches/batches.json waits for these answers.

## Virgo's answer of 2026-12-08, at the WI-04 pilot gate (approved roles)

Asked which pilot roles he approves for the code-drawn route, Virgo: "All four"

Reading: V001, W076, I131 and N172, as drawn in `art/pilot/code/`, are approved and go into batch 1 (Brief Q-04). This passes DRV-01 (at least 3 of 4). I131 still fails checker clause (e) (run centroid 51.0 against 64 ± 12), so before batch 1 either the A-97 number changes or I131 is redrawn. The A-88 per-role figure is still open.

## Virgo's answer of 2026-12-08, at the WI-04 pilot gate (checker centring)

Asked whether to widen the centring rule or redraw I131, Virgo: "Widen to ±16 px"

Effect: A-97 clause (e) becomes "alpha-weighted centroid x of every cell within 64 ± 16 px". The other A-97 numbers ((c), (f), (g), (k)) stand as provisional. The A-88 per-role figure is still open.

## Virgo's answer of 2026-12-08, at the WI-04 pilot gate (per-role size warning)

Asked whether to keep the 640 KB per-role size warning or lower it, Virgo: "Lower to 64 KB"

Effect: A-88's per-role figure becomes 64 KB of lossless WebP (64,000 bytes), still a warning only. The hard limit stays the 195-role total of 124.8 MB (AC-FE-08). Code-drawn pilot sets measure 5.6 to 6.7 KB a role. With this answer every pilot-gate question is settled.

## Virgo's answer of 2026-12-08, at the WI-01 launch checklist (L8)

Asked what to do with the engine run's follow-ups, Virgo: "Backlog all follow-ups, close L8"

Effect: the follow-ups of `docs/delivery/WI-20261204-01/delivery-report.md` §7 are rows FU-01 to FU-04 of the backlog table above. The Node 22/24 coverage follow-up was already closed by the launch evidence of 2026-12-08 (L3 to L7). No S1 to S4 finding is open.

## Requirements version 4 accepted, 2026-12-08

Asked whether he accepts requirements version 4 at P2, Virgo: "Accept version 4"

Version 4 (discovery-package.md; version 3 kept as discovery-package.v3.md) makes the characters code-drawn with no image model (C-02, R-10), requires 8 frames for every animation (FR-49, A-63), and records card art as portraits only (A-03). The observer round was "fix then ship" (2 Major, 7 Minor); the orchestrator fixed the Majors and six Minors and verified by script, with no second observer round. Next: the strategist updates ADR-002 (OPT-1) and issues the WI-04 Brief v2 for the code-drawn route; then batch 1.

## WI-04 art Brief version 2 accepted, 2026-12-08

Asked whether he accepts WI-04 Brief v2 at G0, with A-99 to A-103, Virgo: "Accept Brief v2"

SB-WI-20261204-04-v2 (v1 kept as solution-brief-v1.md) makes the batches code-drawn (ADR-002 accepted, OPT-1), records the pilot as done with all four pilot roles approved, sets clause (e) to ±16 px and the per-role warning to 64 KB, and confirms A-99 (our checker is the gate; plugin craft checks are reported, not blocking), A-100 (one shared motion template and skeleton, each role its own drawn rig), A-101 (the lookalike check crops the example sheet by its 16 measured rows), A-102 (at most 10 minutes a role on average) and A-103 (the code-route helpers move into tools/art/ with self-tests). The observer round was "fix then ship" (3 Major); the strategist fixed them and the orchestrator verified by script, with no second observer round. Next: T-FE-11 and T-FE-12, then batch 1.

## Virgo's answer of 2026-12-08, at the WI-04 batch 1 gate

Asked whether he approves batch 1's contact sheet and concepts, Virgo: "Approve batch 1"

Effect: the 25 roles of batch 1 (the four pilot roles plus V002 to V007, W077 to W081, I132 to I136, N171 and N173 to N176), as staged in art/work/staging/batch-1/ and shown on the contact sheet with their concepts, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/. The provisional checker numbers (c), (f), (g) and (k) were not addressed in this answer and stay provisional (A-97).

## Virgo's answer of 2026-12-08, at the WI-04 batch 2 gate

Asked whether he approves batch 2's contact sheet and concepts, Virgo: "Approve batch 2"

Effect: the 25 roles of batch 2 (W082 to W088, V008 to V013, I137 to I142, N177 to N182), as staged in art/work/staging/batch-2/ and shown on the contact sheet with their concepts, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/. The provisional checker numbers (c), (f), (g) and (k) stay provisional (A-97).

## Virgo's answer of 2026-12-08, at the WI-04 batch 3 gate

Asked whether he approves batch 3's contact sheet and concepts, Virgo: "Approve batch 3"

Effect: the 25 roles of batch 3 (I143 to I149, N183 to N188, V014 to V019, W089 to W094), as staged in art/work/staging/batch-3/ and shown on the contact sheet with their concepts, including I147 Revenant's redesign, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/. The provisional checker numbers (c), (f), (g) and (k) stay provisional (A-97).

## Virgo's answer of 2026-12-09, at the WI-04 batch 4 gate

Asked whether he approves batch 4's contact sheet and concepts, Virgo: "Approve batch 4"

Effect: the 25 roles of batch 4 (N189 to N195, V020 to V025, W095 to W100, I150 to I155), as staged in art/work/staging/batch-4/ and shown on the contact sheet with their concepts, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/. The provisional checker numbers (c), (f), (g) and (k) stay provisional (A-97).

## Virgo's answer of 2026-12-09, at the WI-04 batch 5 gate

Asked whether he approves batch 5's contact sheet and concepts, Virgo: "Approve batch 5"

Effect: the 25 roles of batch 5 (V026 to V034, W101 to W108, I156 to I163), as staged in art/work/staging/batch-5/ and shown on the contact sheet with their concepts, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/. The provisional checker numbers (c), (f), (g) and (k) stay provisional (A-97).

## Virgo's answer of 2026-12-09, at the WI-04 batch 6 gate

Asked whether he approves batch 6's contact sheet and concepts, Virgo: "Approve batch 6"

Effect: the 25 roles of batch 6 (W109 to W117, I164 to I170, V035 to V043), as staged in art/work/staging/batch-6/ and shown on the contact sheet with their concepts, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/. The provisional checker numbers (c), (f), (g) and (k) stay provisional (A-97).

## Virgo's answer of 2026-12-09, at the WI-04 batch 7 gate

Asked whether he approves batch 7's contact sheet and concepts, Virgo: "Approve batch 7"

Effect: the 25 roles of batch 7 (W118 to W130, V044 to V055), as staged in art/work/staging/batch-7/ and shown on the contact sheet with their concepts, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/. The provisional checker numbers (c), (f), (g) and (k) stay provisional (A-97).

## Virgo's answer of 2026-12-09, at the WI-04 batch 8 gate

Asked whether he approves batch 8's contact sheet and concepts, Virgo: "Approve batch 8"

Effect: the 20 roles of batch 8 (V056 to V075), as staged in art/work/staging/batch-8/ and shown on the contact sheet with their concepts, are approved, including his lookalike review, with no retake. They are copied to public/art/sprites/, which completes the 195-role roster. The provisional checker numbers (c), (f), (g) and (k) stay provisional (A-97).

## Virgo's answer of 2026-12-09, at the WI-04 merge (G4)

Asked whether to merge feat/WI-20261204-04 into main after G3 and G4 passed, Virgo: "Merge to main"

Effect: the branch (195 code-drawn role sets, tools/art with review fixes, art/README.md, QA evidence) is merged into main. Nothing is pushed. WI-04 stays "not launched" until the G5 launch rows are closed.

## Virgo's answer of 2026-12-09, on WI-04 launch rows L1 and L12

Asked how to handle the two open launch rows, Virgo: "L1 waits, L12 to backlog"

Effect: launch rows L2 to L11 were closed earlier on "Close the met rows". L12 is closed: every open minor finding and the Brief's malformed `git check-ignore` command are listed as one `debt` WI candidate in docs/delivery/WI-20261204-04/delivery-report.md section 7. L1 stays open until WI-02 or WI-03 maps the sprites into a screen and one role is checked there. G5 stays pending, so WI-04 is merged but not launched.

## WI-02 Brief: Virgo's answers on 2026-12-09

Answers to SB-WI-20261204-02-v1 §12 items 1 to 13, given in this conversation.

| Item | Question | Answer |
|---|---|---|
| 1 to 10 | Performance targets A-22 to A-26, A-28, A-29, A-32, A-33 and phone texture memory | Accepted as recommended: desktop median ≥ 55 fps, 1% low ≥ 45 fps; phone median ≥ 30 fps; phone texture memory ≤ 64 MB; clock within 100 ms; heap within 10% after 20 cycles; interactive ≤ 5 s at 50 Mbps and initial download ≤ 15 MB; contrast ≥ 4.5:1, clock digits ≥ 48 px, names ≥ 12 px at 1080p; find cut 3 s; latest 2 stable Chrome, Edge, Firefox, Safari |
| 11 | Reference devices | A mid-range laptop with integrated graphics and an iPhone. The phone is measured in Safari, and A-18 changes to say so. The exact models are not yet named |
| 12 | Art byte budget | 15 MB for the whole roster, as the arena's launch check and as WI-04's checker hard limit in place of 124.8 MB (a WI-04 backlog item) |
| 13 | Deploy target | GitHub Pages, static `dist/` over HTTPS, from a GitHub repository Virgo creates and owns |

## WI-02 Brief accepted on 2026-12-09

Virgo accepted SB-WI-20261204-02-v2 at G0 in this conversation ("Accept"), with assumptions A-104 to A-118. Risk tier trunk (he reads package.json, package-lock.json, vite.config.ts, src/arena/index.ts and src/arena/arena.ts before the merge); no flag, kill switch is revert, rebuild and push to gh-pages. A-18 changes to an iPhone in Safari by his answer of the same day.

## Virgo's answers of 2026-12-09, at the start of the WI-20261204-02 build

Given in the Claude Code build session of 2026-12-09, by picking options.

| Question | Answer | Effect |
|---|---|---|
| FU-03: refresh the lane skill pins, or run with them marked | "Run marked" | WI-02 runs with the pins of delivery-orchestrator (EXPIRED), nextjs-principal-agent, nextjs-reviewer-agent and qa-automation-agent (DUE) treated as `<VERSION — verify>`. Lanes read live versions (AC-FE-01 a). FU-03 stays in the backlog, waived for this build by Virgo |
| Reference laptop for T-FE-09 (Chrome) | First "Same as this Mac"; told that this conflicts with A-120, he chose "Name a mid-range laptop" | A-120 stands: this Mac's numbers are labelled "Apple M4 Pro, not reference". The laptop model is not named yet; asked again before T-FE-09 |
| Reference iPhone for T-FE-09 (Safari) | "Tell you later" | Not named yet. Asked again before T-FE-09 |
| Steering notes | "Yes, bootstrap" | project-governance-agent runs once in Bootstrap mode; its drafts apply only once Virgo approves them |

## Task 3.a gate, open items: Virgo's decision of 2026-12-09 on FE1-01

Virgo chose "Widen the engine test" in the WI-02 build session.

| Item | Answer | Effect |
|---|---|---|
| FE1-01: WI-01's `src/engine/qa/gap.test.ts` TC-Q01 requires no runtime dependencies; AC-FE-01 a adds `phaser`, `@fontsource/barlow-condensed` and `@fontsource/be-vietnam-pro` | Widen the engine test | One exception to AC-FE-06 f: the FE lane changes TC-Q01 to allow exactly those three runtime dependencies. No engine source changes. To be carried into the next Brief version's AC-FE-06 f |

Still open at the gate: the reference laptop and iPhone models, and gate decisions 1 to 5 (Brief section 4).

## Task 3.a gate: Virgo names the reference laptop, 2026-12-09

Asked which MacBook, after being told this Mac is "not reference" under A-120, Virgo chose "This MacBook Pro M4 Pro".

| Item | Answer | Effect |
|---|---|---|
| Reference laptop for T-FE-09 (Chrome) | This MacBook Pro (Mac16,7, Apple M4 Pro) | A-120 changes for this run: this Mac's Chrome numbers fill the reference-laptop row. The gate report states that an M4 Pro on a 120 Hz display proves less about DRV-01 than the mid-range integrated-graphics laptop the Brief describes. To be carried into the next Brief version |

Still open: the iPhone model, and gate decisions 1 to 5.

## Task 3.a gate: no reference iPhone, 2026-12-09

Asked which iPhone model is the Safari reference, Virgo answered "No iPhone available".

| Item | Answer | Effect |
|---|---|---|
| Reference iPhone for T-FE-09 (Safari) | No iPhone available | DRV-02 (iPhone median ≥ 30 fps) and the phone bar of gate decision 1 (popInFrames = 0, uploadLongFrames ≤ 2) are NOT PROVEN. The report's iPhone row says so. The go or no-go is decided on the laptop numbers, with the phone risk open |

## Task 3.a gate: Virgo's decisions of 2026-12-09

Given in the WI-02 build session by picking options, after reading the reference-laptop numbers (report on `feat/WI-20261204-02-fe` at 9b1fbe2, observer PASS). His answers, quoted:

| # | Decision | Virgo's answer | Effect |
|---|---|---|---|
| 1 | Go or no-go on ADR-003 OPT-1 | "Go, phone unproven" | The build continues on OPT-1 from T-FE-10. DRV-02 and the phone bar stay NOT PROVEN, a launch risk. The 3 pop-in frames per race are re-checked once WI-03 gives the READY frame |
| 2 | If no-go | Not applicable | — |
| 3 | Filtering | "Nearest" | A-107 stands |
| 4 | Camera | "FE proposes new numbers" | In T-FE-14 the FE lane tries other span and scale numbers and shows screenshots; Virgo picks before the merge (FE1-02) |
| 5 | Harness in the deployed build | "Keep it deployed" | `arena.html` ships, so the first deployment can close L1 of WI-01, WI-04 and WI-02 |

## Virgo's decisions of 2026-12-09 on FE attempt 5

Given in the WI-02 build session by picking options, after seeing the camera screenshots A to D.

| Item | Virgo's answer | Effect |
|---|---|---|
| FE1-02 camera | "B: minimum gap" | A 76 px minimum gap between drawn characters; every AC-FE-04 number unchanged. B becomes the default |
| FE5-01 AC-FE-14 c heap check | "Compare cycle 20 vs 10" | Clause c reads: heap after cycle 20 within 10% of heap after cycle 10 (the texture cache fills by about cycle 3). Carried into the next Brief version |
| `findRunners` third argument `ranked` | "Accept the extra argument" | The API sketch (section 7) gains an optional `ranked` argument; WI-03 calls it with the snapshot's rank order |

## Names over the characters: Virgo's decision of 2026-12-09

Asked whether to put names (or rank chips) over the drawn characters, which Brief v2 does not cover, Virgo answered "Keep rail only, review now". Names stay in the caption rail only (AC-FE-08 b); no Brief v3. The design spec's rank chip (DA-05) stays unbuilt and is a candidate for a later item.

## Wave 3 review, Virgo's decisions of 2026-12-09

| Item | Virgo's answer | Effect |
|---|---|---|
| The design spec's 3-2-1 countdown overlay (RV-UX-03), left out of the WI-02 Brief | "WI-03" | Goes into WI-20261204-03's Brief when it is shaped; not built in WI-02 |
| Commit handoff.md onto the WI-02 branch (QA TC-17) | "Yes, commit on the branch" | handoff.md with the 2026-12-09 decisions is committed on feat/WI-20261204-02 and reaches main with the merge |
| WI-02 merge | Relayed from another session: "merged when done" | The G4 approval is still asked in the build session, with the evidence pack and the trunk-read question |

## Overlap and natural movement: Virgo's decisions of 2026-12-09

Virgo asked, in the MaSoi Racing session: "allow overlap chars, and the move action should nautural". Asked in the build session, he chose:

| Item | Virgo's answer | Effect |
|---|---|---|
| Overlap | "Free overlap (camera A)" | Camera B (76 px minimum gap) is withdrawn; camera A, the spec as written, ships. AC-FE-04 unchanged |
| Movement: what looks wrong | "Legs don't match speed", "Everyone in lockstep", "Jerky position / jumps", "Too mechanical overall" | (1) the run cycle's frame rate follows each runner's speed, around the 80 ms base, which amends AC-FE-12 a; (2) each drawn character starts its cycle on its own frame, offset by lane, with no randomness drawn; (3) screen positions are smoothed over a few frames, never changing who is ahead; (4) a small stride bob. Speed variation is not added, because positions come from the engine and the arena must show them truthfully |

## WI-03 Brief: Virgo's answers on 2026-12-09

Given in the Claude Code session, on SB-WI-20261204-03-v1 §12.

| # | Question | Answer | Effect |
|---|---|---|---|
| 1 | C-01 stack constraint (blocking) | Plain DOM | C-01 is amended to plain TypeScript DOM and the existing CSS tokens, with no React or Tailwind (A-123, ADR-004 OPT-1) |
| 2–4, 6–12 | Scope, placeholder badge, roster file, harness, fullscreen and mute, debug seed, 360 px layouts, confetti, start without art, heap baseline | Accept all as recommended | A-124 to A-136 accepted |
| 5 | Repository name | werewolf-racing | The site path is `/werewolf-racing/`, replacing the stand-in `/masoi-race/` |
| 5 | Lockfile: npm or pnpm | Use pnpm | pnpm is the package manager. `pnpm-lock.yaml` becomes the one lockfile, and `package-lock.json` goes. Commands in the README and the Brief move to pnpm |

The Brief itself is not yet accepted (G0).

## WI-03 Brief accepted on 2026-12-09

Virgo accepted SB-WI-20261204-03-v1 at G0 ("Accept"), with A-123 to A-136 and the design-spec errata of 2026-12-09 that the Brief carries. Tier: trunk. Before the merge, Virgo reads `index.html`, `src/main.ts`, `src/app/shell.ts`, `src/app/seed.ts`, `src/app/registry.ts`, `src/arena/index.ts`, `package.json` and `pnpm-lock.yaml`. No flag; the kill switch is revert, rebuild and push to gh-pages. The T-FE-00 package download (`pnpm install`) is approved with the Brief.

## Race-screen redesign and race flow: Virgo's answers of 2026-12-10

Given in the shaping session for WI-20261210-01, after the external UI/UX review (`ui-review-2026-12-10.md`) and his race-flow state diagram. Earlier in the day he decided: every runner gets a floating name tag, runners run in separate lanes (reversing "Keep rail only" and "Free overlap (camera A)" of 2026-12-09), all 9 review checklist items go into one new work item, and "rules" means both game rules and project steering rules.

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 1 | Rules, Assembly, Ready | "Map onto today" | Rules = a short how-it-works card before Setup (roles are looks only, first over the line wins, else a fair random pick). Assembly = Setup and the role reveal. Ready = runners lined up in their lanes on the start line; the host presses Start |
| 2 | False start | "Host restarts countdown" | A restart control during the 3-2-1 takes everyone back to the start line (Countdown → Assembly). No runner is blamed and nothing random is drawn |
| 3 | FinalStretch and Verification | "Both, as drama beats" | FinalStretch starts at the last 10 s of the clock or when the leader passes about 85% of the track: dramatic countdown, camera tightens on the lead pack (music cue is WI-05). Verification is a 2 to 3 s photo-finish beat showing the recorded crossing, or the random pick on timeout, before the Podium. Nothing is re-decided |
| 4 | Podium, Results, Cancelled | "Podium top 3, full Results" | Podium: winner, 2nd and 3rd with confetti. Results: the full final ranking, with "New race" back to Rules. Cancelled (after the stop confirmation): "race stopped, no winner", then Results with positions at the moment of stopping, marked as not a result |
| 5 | Vietnamese microcopy | "Accept all 9" | The review's nine replacements ship; English strings follow |
| 6 | Stop-race confirmation | "Keep the dialog" | The existing confirmation stays; it now leads to Cancelled → Results |
| 7 | Steering rules to propose | Race flow rule; spectator-first layout; visual system rule; loosen R-010 for name tags | Four rule proposals, each approved again by Virgo once written |

## Race components: Virgo's diagram and answers of 2026-12-10

Virgo then pasted a component flowchart with no comment: Ma Sói Race → Role Engine (195 original roles, automatic assignment, faction distribution), Rules Engine (dynamic rules, host configuration, referee), Race Engine (starting line, race simulation, finish detection, official results). Asked what it adds:

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 8 | Dynamic rules | "Host-set rule options" | A few fixed options the host picks before the race (for example clock length, show the Rules card, number of podium places, pace-to-clock on or off). They never change during a race and never affect odds |
| 9 | Referee | "The Verification step" | The referee is the voice of the Verification beat: it shows the recorded crossing, or the fair random pick on timeout, and confirms the result before the Podium. No new logic |
| 10 | Host configuration and faction distribution | "Nothing new" | Host configuration is today's Setup plus the rule options of row 8. Faction distribution is the existing shuffled deal, shown in Assembly (for example a count per faction) |
| 11 | "Official results" wording | "Say 'Final results'" | The UI says "Final results" / "Kết quả chung cuộc"; the word "official" is not used (R-002) |

## Race clock: Virgo's note of 2026-12-10

Virgo: "the clock time is coundown". Read as: the race clock the host enters is shown counting down to zero ("Thời gian còn lại mm:ss"), never as elapsed time, through Racing and FinalStretch; at zero with no crossing, the fair random pick applies. This matches the built overlay (time left, rounded up). If he meant something else, this row changes.

## Race timing model: Virgo's input and answers of 2026-12-10

Virgo pasted a timing proposal (written with ChatGPT, not yet applied anywhere) and a flowchart: Dynamic rules → Auto assign roles → Starting formation → Referee 3-2-1 GO → Main countdown starts → Race simulation → on each crossing record finish time and rank → when everyone has finished, results; when time runs out, unfinished runners are marked DNF → results → podium ceremony. In short: the countdown is the maximum race duration; the first finisher lands at about 90% of it (±5 percentage points, e.g. 180 s → 162 s, window 153 to 171 s); START and FINISH gates are fixed; the race does not stop at the winner but runs on until everyone finishes or time is up, with an on-screen "finished n / N" count and a winner card while the others keep running; speeds and acceleration are randomised independently of role; the winner is never preselected; each runner's real crossing time is recorded; the event ends early if all finish.

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 12 | Timing model in this WI? | "Yes, into this WI" | Pace-to-clock moves from WI-20261204-05 into WI-20261210-01 and targets 90% (replacing FR-34's 85%, NFR-13's band to be restated). The engine changes: the race runs on after the first crossing, every runner gets a recorded finish time or DNF, and the finish order gives Podium places 2 and 3. Randomness still comes only from the seed the caller passes (R-001, R-003). Tier: trunk |
| 13 | Clock length | "Presets 30/60/90/120/180/300 s" | The host picks a preset (a rule option); 30 s replaces the 22 s minimum, free entry goes |
| 14 | Nobody crossed when time runs out | "Fair random pick" | The original rule stands: one runner picked uniformly from everyone; all others DNF; Verification says it was a random pick |
| 15 | Target and variation | "Fixed 90% ±5%" | Built-in. Setup shows the expected finish window for the chosen preset; the host cannot change it |

WI-20261204-05 now keeps audio and mobile only.

## Prizes: Virgo's answers of 2026-12-10

Virgo: "we will have first, second, and third prizes".

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 16 | Fewer than three crossings when time runs out | "Fair random picks" | Each missing place, in order, goes to a runner picked uniformly at random from those not yet placed, from the race seed (the original timeout rule, extended). Verification names which places were random picks. Engine change: the timeout draw yields up to three picks |
| 17 | Number of prizes | "Always 3" | 1st, 2nd and 3rd every race; with fewer than three runners, as many places as runners. Not a host option (replaces "number of podium places" in row 8) |

## Requirements version 5 open questions: Virgo's answers of 2026-12-10

| Q | Question | Virgo's answer | Effect |
|---|---|---|---|
| Q-21 | False start: where does the restart go? | "Start line, same seed" | Back to Ready with the same names, roles and seed; the app replays, no engine change (A-140 confirmed) |
| Q-22 | Name tags: on-screen characters or all 200 drawn | "Every character on screen" | Each drawn character (about 10) has a tag; all 200 are on the progress bar and in Final results (A-144 confirmed) |
| Q-23 | Keep Race again beside New race | "Keep both" | Race again: same names, to the start line. New race: back to Rules (A-149 confirmed) |
| Q-24 | Skip to results while the others finish | "Yes, after 3rd place" | A "Skip to results" control appears once three places are decided; unfinished runners are marked DNF |
| Q-25 | One FinalStretch trigger | "One trigger" | FinalStretch starts when remaining time ≤ 10% of the clock + 10 s (A-147 confirmed) |

## P2 observer round 1: Virgo's answers of 2026-12-10

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 18 | When may the host stop a race | "Until the winner crosses" | Stop race (with confirmation, no winner) in Countdown, Racing and FinalStretch; withdrawn once 1st place is recorded (A-150) |
| 19 | Name tags that would overlap | "Lower rank hides" | The lower-ranked tag hides; the leader's and the followed runner's tags never hide (A-146) |
| 20 | Character size and overlap in separate rows | "Accept 0.5x, ≤20%" | Art-cell floor 0.5x; overlap up to 20% in ≥ 95% of frames, never over 50% (A-154) |
| 21 | Pacing target for small fields | "Target from 8 runners" | NFR-13: first finish in 85 to 95% of the clock in ≥ 90% of races for 8 or more runners; 80 to 100% for 1 to 7 runners |

## Requirements version 5 accepted, 2026-12-10

Virgo accepted discovery-package.md version 5 at P2 ("Accept version 5"), with its proposals as listed in its §0 "Virgo decides" (A-139, A-145, NFR-13 median band, FR-62, FR-63, A-153, A-155, A-156, A-160, A-64, A-166, SR-1 to SR-4) and the A-137 to A-166 rows. Observer: round 2 "ship", 0 Critical, 0 Major. Next: the design step (P3, three directions) for WI-20261210-01.

## Design direction picked at P3: Virgo's answers of 2026-12-10

Design spec version 3 (`design/design-spec.md`); observer round 2 "fix then ship", 0 Critical, its one Major fixed and checked.

| # | Decision | Virgo's answer | Effect |
|---|---|---|---|
| 22 | Direction | "B · Làn bơi" | Ten shared rows at the 0.5x floor, followed runner at 1.0x, each tag in its runner's row behind the figure, camera fitted to the top 10 |
| 23 | Draw rule (A-169) | "Accept draw rule" | A top-10 figure that would cover a drawn one by more than 20% is not drawn that frame (returns below 15%); the leader and the followed runner are always drawn. NFR-19 gains an exception: those two may overlap above 50% in up to about 1% of frames when the host follows someone other than the leader. FR-17's "draws the lead pack" reads with this rule; a found runner outside the top 10 replaces the 10th drawn figure (A-186) |
| 24 | Ranks on the start line (A-174) | "Names only before start" | Ready and Countdown list the first 10 names without rank numbers; ranks appear at GO. NFR-18 is amended for READY and START_COUNTDOWN |
| 25 | Accent colour and new labels (A-168, A-178) | "Keep built yellow, accept labels" | The built #FFD23F (and the built purples) stay; SR-3 and A-156 use the built values. The new Vietnamese labels ("Đếm lại", "Nước rút", "Trọng tài kiểm tra" and the rest of A-178) are accepted; the writer may tune wording in build |

## WI-20261210-01 Brief accepted at G0, 2026-12-10

Virgo accepted SB-WI-20261210-01-v1 ("Accept the Brief"): one work item, Task 6.b before Task 6.a, assumptions A-191 to A-216 including A-200 (i) (the leader–followed pair is also excepted from the 20% overlap share). Observer: round 2 "ship", 0 Critical, 0 Major (`docs/delivery/WI-20261210-01/observer-sb.md`). Tier: trunk; before the merge Virgo reads `src/engine/game.ts`, `src/engine/places.ts`, `src/engine/pacing.ts`, `src/engine/types.ts`, `src/engine/leaderboard.ts`, `src/app/shell.ts`, `src/app/flow.ts`, `src/arena/index.ts`, `src/arena/arena.ts`, `src/arena/draw.ts`. No flag; the kill switch is revert, rebuild and push to gh-pages.

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 26 | Deploy `dd987aa` (WI-01 to WI-04) before this merge | "Yes, deploy first" | Virgo runs the first GitHub Pages deployment before WI-20261210-01 merges, so a revert has a deployed target |
| 27 | iPhone for Task 6.a | "No iPhone, NOT PROVEN" | Task 6.a measures the MacBook Pro M4 Pro only; NFR-02 stays NOT PROVEN |
| 28 | Steering rules | Approved R-017, R-018, R-019, R-020 | Active from 2026-12-10 (SR-1 to SR-4). R-020 is a narrow exception to R-010; canvas tags still need a Task 6.a result and a new Brief version (A-215) |

## Task 6.b gate: Virgo's answer of 2026-12-11

Report: `docs/delivery/WI-20261210-01/spike/task-6b-report.md` (FE attempt 1; observer PASS). Every NFR-04, NFR-05, NFR-13 and NFR-24 check passed on its primary seed range, no rerun.

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 29 | Task 6.b gate: accept the numbers and the pacing table? | "Go (Recommended)" | Pacing table in `src/engine/pacing.ts` accepted as calibrated; no small-field window change |

## Task 6.a gate: Virgo's answers of 2026-12-11

Report: `docs/delivery/WI-20261210-01/spike/task-6a-report.md` (FE attempt 2, MacBook Pro M4 Pro, Chrome 159, 1920x1080; observer PASS). iPhone NOT PROVEN (row 27).

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 30 | Go on HTML tags and the full scenery, keeping the 1.1% leader–followed limit (A-200)? | "Go (Recommended)" | HTML tags and full scenery as built; A-200 stays at ≤ 1.1% (measured 0.19% to 1.02%) |
| 31 | Drawn figures at 300 s (mean 7.9 to 9.1 of 10, minimum 1, against the design's 9.0 to 9.3 unpaced): keep the geometry? | "Keep geometry (Recommended)" | Draw rule unchanged; the measured figures go into design-spec.md as an erratum (AC-DC-02) |
| 32 | Pop-in (38 to 53 placeholder frames per race with the leader followed; WI-02's launch check wants 0): fix in this build? | "Fix in this build (Recommended)" | FE loads run strips for more ranks or by distance (AC-FE-15 strip residency) and re-measures the Task 6.a runs before G2 |
| 33 | "Don't zoom the first" | "Leader same size" | Amends AC-FE-09 (b): the leader-followed runner is drawn at 0.5x; only a found runner is drawn at 1.0x. Task 6.a overlap and drawn figures re-measured on this rule |
| 34 | Runners vanish ("make them run as natural") | "Everyone in view", "5 lanes is ok", "add more surrounding landscape", "Amend in this build" | Amends AC-FE-09 (a) rows lane mod 5 and (c) no hide rule: every runner in the camera window is drawn; AC-FE-13 more scenery within budget; AC-FE-26 (b) and A-200 overlap reported, not gated; residency cap raised. Task 6.a re-measured for Virgo's go |
| 35 | "The overlap should balance between chars" | "Stagger depth" | Amends AC-FE-09 (a): each runner has a lane-derived offset within its row, and draw order is by on-screen y across rows; overlap spread reported in the Task 6.a re-measure |
| 36 | "Should display up to 50 chars name, not only top 10" | "Track tags, up to 50" | Amends AC-FE-10: name tags for up to 50 runners in view (priority by rank, leader and followed always), ≥ 12 px, 0 collisions; ranked list stays Top 10; tag count and fps in the Task 6.a re-measure |
| 37 | Re-measure of rows 33 to 36; half-size strips; start-line pop-in | "Go"; "Accept"; "Hold start line" | Rows 33 to 36 layout accepted as measured (overlap reported, not gated); 0.5x runners use 512x64 strips, found runner full strips; Ready waits until drawn runners' art is loaded before showing them, so popInFrames = 0 including pre-GO |

T-FE-15 onward may start (released by rows 29 to 32; rows 33 to 36 accepted by Virgo's go in row 37).

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| 38 | Three AC parts unreachable in the real app (FE6-01): race ending at T with nobody across, all-random Verification, non-preset clock | "Unit tests count" | AC-FE-18 d, AC-FE-21 d and AC-FE-22's all-random case are proven by finishing.test.ts, results-text.test.ts and setup-parse.test.ts; no test path in the shipped shell |
| 39 | Camera at the finish (RV-FE-S2-03) | "Follow to the line" | Amends AC-FE-11 e: the camera follows the followed runner until it reaches the line, then holds with the line at 40%; no jump |
| 40 | "The winner should not be predictable until it finishes" | "Measure, then choose"; then "D: balanced" | Engine speed model: mild catch-up, wider speed draws and wider final stretch (symmetric; no role, name or lane input; caller's seed only); pacing table recalibrated; 8 runners at 60 s: leader at 80% wins 28% (was 65%), late lead change in 91% of races (was 52%); fairness suite re-run |
| 41 | Leaderboard ranks collide (screenshots) | "Fixed rows, crossfade" | Amends AC-FE-12 c: each rank is a fixed row with an aligned rank column; a changed name crossfades within its row (instant under reduced motion); no row slides |

## WI-20261204-05 shape: Virgo's answers of 2026-12-11

Virgo wrote "WI-05: approve" in the parent session. Asked in the WI-05 shaping session to confirm that this covers P2, P3, G0 and the 16 recommended answers (the iPhone left NOT PROVEN, SR-5 as a separate step), he chose "Approve all as listed".

| Item | Effect |
|---|---|
| P2: requirements v6 delta (`wi-20261204-05/requirements-delta.md`) | Accepted. FR-71 to FR-83, BR-11, NFR-25 to NFR-32, A-230 to A-249 bind WI-05. It is folded into `discovery-package.md` after WI-20261210-01 merges |
| P3: phone and tablet design (`design/wi-20261204-05/design-spec.md`) | Accepted. Direction B adapted for phones and tablets: stacked layout in portrait, one top bar in landscape (A-260 to A-289) |
| G0: SB-WI-20261204-05-v1 | Accepted, with decisions 3 to 16 as recommended: sound synthesised in code (ADR-006), on at load; phone as host; 5 figures and a collapsed list on a portrait phone; 56 px band; tags follow FR-52's hide rule in every class; 5 rows in phone landscape; three phone strings for screen readers only; NFR-31 judged with the list collapsed; wake lock; no WebKit download; A-300 to A-319. Tier trunk; no flag; the kill switch is revert and redeploy |
| iPhone (decision 5) | None named: NFR-02 ships NOT PROVEN |
| SR-5 (decision 15) | Still to be approved separately through governance |
| Line 24 above ("It ships with WI-05") | Stale: pace-to-clock ships with WI-20261210-01 |

The build waits for WI-20261210-01 to merge, a re-check of the Brief against its As built and Task 6.a answer (A-303), and Virgo asking for the build to start.

## WI-20261204-05 shape v2: Virgo's answers of 2026-12-15

Virgo's small-screen amendment of 2026-12-11 (`ui-proposal-2026-12-11-journey.md` §3) reopened WI-05. In the WI-05 shaping session, shown the nine decisions of SB-WI-20261204-05-v2 with their recommendations, he wrote "Accept v2".

| Item | Effect |
|---|---|
| P2: requirements delta v2 | Accepted. FR-84 to FR-86, restated FR-17, FR-80, NFR-02 and NFR-31, NFR-33, NFR-34, NG-14, NG-15, RK-20, A-320 to A-331 bind WI-05 |
| P3: design spec v2 (2026-12-15) | Accepted. A-340 to A-345; A-346 withdrawn, tablets stay as in v1 |
| Q-36 | The small-screen rule applies to phones only; tablet portrait keeps its two-column Top 10 and find field |
| Q-37 | The Top 10 sheet and the search panel may cover part of the race while the clock, the followed runner's ID and at least 25% of the race stay visible |
| Q-38 | Phone tags: as many as fit, leader and followed runner always |
| Q-40 | The ID line shows the runner's tag text; no start number |
| Q-41 | In phone landscape the ID sits in the standings overlay under the leader row |
| Q-42 | The keyboard is simulated at 300 px in portrait and 180 px in landscape |
| G0: SB-WI-20261204-05-v2 | Accepted with A-350 to A-357. Tier trunk; no flag; the kill switch is revert and redeploy. NFR-02 stays NOT PROVEN |

The build still waits for WI-20261210-01 to merge, the re-check of the Brief against its As built and rows 33 to 37 (A-303, A-356), and Virgo asking for the build to start.

## WI-20261204-05: re-check of Brief v2 at merge, 2026-12-15

Virgo wrote "Re-check and build" (relayed by the parent session) after WI-20261210-01 merged into local `main` at `c5d02c5`. The A-303 / A-356 re-check does not hold: every screen is a fixed 1280x720 stage scaled to fit (`src/app/dom.ts` `fitStage`), and the race screen's HTML (top bar, clock, list, find, tags, progress bar) lives in `src/arena/overlay.ts`. Both predate WI-20261210-01 and Brief v1 and v2 never name them, so the trunk list, the task files and `setDeviceClass` change. Brief v2 stays accepted as recorded but must not be built. Nothing was started: no run ledger, no branch. Details: `docs/delivery/WI-20261204-05/recheck-2026-12-15.md`.

## WI-20261204-05 split: audio now, phones later (Virgo, 2026-12-15)

Asked whether to build the audio half on its own or wait for one Brief covering both, Virgo answered "Audio now, phones later" (relayed by the parent session).

| Half | State |
|---|---|
| Audio (AC-FE-01 to AC-FE-09; ADR-006) | Written as Brief v3, audio only, re-checked against `main` at `c5d02c5`; goes to Virgo at G0. No build before he accepts it |
| Phones and tablets (FR-78 to FR-86, NFR-29 to NFR-34, AC-FE-10 to AC-FE-17, AC-FE-20 to AC-FE-22) | Parked. Waits on a design step for the fixed 1280x720 stage (`src/app/dom.ts` `fitStage`), the race HTML in `src/arena/overlay.ts` and the phone race geometry (canvas size, rows, camera), then a new Brief version. The design step starts only when Virgo asks. Requirements delta v2 and design spec v2 stay accepted as its inputs |

## WI-20261211-01 shape: "the race as a journey", 2026-12-15

Source: Virgo's proposal and his scope answers of 2026-12-11 (`ui-proposal-2026-12-11-journey.md`). Shaped unattended, so nothing below is decided until Virgo answers. Baseline: WI-20261210-01 at `feat/WI-20261210-01-fe` 7ab0a87 (fix round still moving).

| Artifact | State |
|---|---|
| Requirements v7 delta `wi-20261211-01/requirements-delta.md` (FR-90 to FR-112, NFR-40 to NFR-49, BR-15 to BR-19, A-330 to A-349, Q-40 to Q-46) | P2 check PASS; observer "ship" after 2 fix rounds; awaits Virgo (P2) |
| Design `design/wi-20261211-01/design-spec.md` v3, direction A "Đường làng" recommended (A-350 to A-362, Q-50 to Q-54) | P3 check PASS; observer "ship" after 2 fix rounds and an errata pass; awaits Virgo's pick (P3, Q-50) |
| Brief `docs/delivery/WI-20261211-01/solution-brief.md` (SB-WI-20261211-01-v1), RR-r1, ADR-007 | proposed; intake G0 REFUSED until Virgo accepts and answers the 7 blocking decisions |

Ids reserved: see `wi-20261211-01/baseline.md`.

## WI-20261211-01: Virgo's answer of 2026-12-16

Shown the shaped work item with the seven blocking decisions and "accept all recommendations" for decisions 8 to 17, Virgo wrote: "go ahead with your proposal". Read as accepting every recommendation:

| Item | Effect |
|---|---|
| P2: requirements v7 delta | Accepted. FR-90 to FR-112, restated FR-26 and FR-27, NFR-40 to NFR-49, BR-15 to BR-19, NG-20 to NG-29, A-330 to A-349 bind WI-20261211-01; folded into `discovery-package.md` after WI-20261210-01 merges |
| P3: design spec v3 (Q-50) | Direction A "Đường làng" |
| G0: SB-WI-20261211-01-v1, ADR-007 | Accepted. Tier trunk (8 read paths); no flag; kill switch revert and redeploy |
| Q-40 build order | WI-05 first; T-FE-01 to T-FE-05 may run in their own worktree meanwhile and merge after it (A-371, A-386) |
| Q-42 art route | Code-drawn; sprite-forge only through a new Brief version; never the publisher's card art |
| Q-45 persistent follow | A found runner stays followed until the host changes it; replaces the 3 s find (FR-26, FR-27, A-32, A-67) |
| Q-46 engine boundary | Read-only `Snapshot.crossedAtMs` per lane |
| Q-54 leader tag | Plate glyphs on the gold tag; SVG crown and triangle icons |
| Decisions 8 to 17 | As recommended: "Runner N"; number = lane + 1; detail anchors per 1,200 px; 75% judged with the find list closed; follow status under the find field; phone journey design as a follow-up after both merge (Q-55); departures 14a to 14f accepted; Task 7.a's go holds T-FE-06 to T-FE-08 only; no flag; NFR-44 means the bar icons and chip |

The iPhone stays NOT PROVEN. The build starts only after WI-20261210-01 merges, the A-371 re-check passes, and Virgo asks for it.

## WI-20261211-01: build start and re-check, 2026-12-16

Virgo's "go ahead start" was relayed by the parent session after WI-20261210-01 (c5d02c5) and WI-20261204-05 (3222146, sound only) merged. The A-371 re-check (`docs/delivery/WI-20261211-01/recheck-2026-12-16.md`) applied 6 errata and found one change.

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| D-01 | WI-05 shipped audio only, so main has no phone layouts; the Brief's phone clauses (AC-FE-15 c, DRV-08 mobile, T-FE-17/18 phone parts, TC-15 mobile line, §8 phone row, decision 14d / A-378) point at nothing | "Drop phone clauses (v2)" | SB-WI-20261211-01-v2: the journey ships on the one scaled 1280x720 stage like every other screen; the journey on phones moves with WI-05's parked phone half (Q-55) |

## WI-20261216-01 shape: race music picker, 2026-12-16

Virgo's request: "new requirements, I can select the audio by name like merry christmas when play". His answers to three scope questions, relayed by the parent session on 2026-12-16:

| # | Question | Virgo's answer | Effect |
|---|---|---|---|
| M-01 | Where does the music come from? | "Code-played tunes" | Public-domain melodies synthesised in `src/app/audio` with new accompaniment; no audio file or library (R-023) |
| M-02 | What does the pick replace? | "Race music only" | The picked track plays as cue C4; C5, C11, the countdown, the finish, the crowd and the one-shots are unchanged |
| M-03 | Where is the picker? | "Setup screen" | A dropdown by the race clock, chosen before Start |

Shaped to: requirements v8 delta (`wi-20261216-01/requirements-delta.md`, proposed), RR-WI-20261216-01-r1 (READY-WITH-ASSUMPTIONS), ADR-008 (proposed), SB-WI-20261216-01-v1 (proposed; trunk; no flag, default track "Race beat"). Waiting on Virgo: P2, G0, Q-60 to Q-64, RK-31 (30 s clock plays 8 to 11 bars), and A-401 to A-414 without A-406 (withdrawn). Q-60, Q-61 and Q-63 shape the ACs: any answer other than the recommended one needs a Brief v2. Nothing built or committed.

## WI-20261211-01: role name on the tag, Virgo's new requirement of 2026-12-16

Relayed by the parent session, his words: "display roles with name on chars"; asked how and where: "Second line under name" (player name on top, role name smaller below) and "Add it to the journey". He asked that the build wait until he accepts the new Brief version. Wave 1 (FE-1, QA-1) was stopped before any commit.

Added: requirements delta §11 (Story 7.6, FR-113 to FR-119, NFR-50 to NFR-54, BR-20 to BR-22, A-400 to A-409), design spec v4 section "Role line on tags" (A-410 to A-417; dense board: 41 of 50 tags with a role line on every tag, 48 of 50 with it on the leader, followed and top 10 only, 0 overlaps), Brief v3 (AC-FE-16, AC-FE-17, T-FE-19, T-FE-20, A-420 to A-427). Observer on v3: ship after two fix rounds. Open for Virgo: 18 accept v3; 19 coverage (Q-65); 20 role-name cap (Q-66).

Virgo's answer, relayed word for word by the parent session on 2026-12-16: "Accept v3 as recommended". Effect: decision 18, SB-WI-20261211-01-v3 accepted (G0 PASS); decision 19, the role line on the leader, the followed runner and ranks 1 to 10 (before GO: the first 10 listed plus the followed runner); decision 20, role names cut at 22 code points, falling back to 18 if the dense check fails (AC-FE-17 d). Wave 1 restarted on v3.

Virgo confirmed it in the WI-20261211-01 session in his own words the same day: "Accept v3 as recommended".

## WI-20261216-01: Virgo's answer of 2026-12-16

Virgo, relayed word for word by the parent session: "Accept as recommended". He had been shown the nine decisions with their recommendations, and he confirmed it in the WI-20261216-01 session ("Allow and retry").

| # | Decision | Answer | Effect |
|---|---|---|---|
| 1 | P2, requirements v8 delta | accepted | ledger P2 approved |
| 2 | G0, SB-WI-20261216-01-v1 | accepted | Brief Status accepted; ADR-008 accepted |
| 3 | Q-60 default track | "Race beat" | today's C4 is the default |
| 4 | Q-61 track list | all six | §3.1 list stands |
| 5 | Q-62 Vietnamese names | as proposed | strings as §3.1 |
| 6 | Q-63 melodies with no print before 1931 | keep both, melody line only | the carol stays; Jingle Bells loops today's chorus |
| 7 | Q-64 design step | skipped | no design folder; no RV-ux |
| 8 | RK-31 short clocks | accepted | the 30 s clock plays 8 to 11 bars |
| 9 | A-401 to A-414 without A-406 | accepted | as listed in Brief §12 |

The shared ledger's P2 approval rows at 10:44Z and 11:08Z belong to the journey item (WI-20261211-01), not to this one.

## WI-20261211-01: three more requests from Virgo, 2026-12-16 (Brief v4, proposed)

Relayed word for word by the parent session: "reduce the race lane, more surrounding space"; "the screen is so lagging when change the lead, please optimize it"; "hide the button when Bục trao giải" and "only show when racing", then "All top-bar buttons". The FE lane paused after T-FE-04 (head 8210b92) so the Task 7.a measurement would not measure a layout about to change. Design spec v5 adds amendment 2 (track band options O1 to O3; O1 recommended). A profile on main 267ef30 did not reproduce the lag (seeds 1 to 7, worst app frame 16.4 ms; report in the shared notes folder), so v4 adds a frame-time guard and asks Virgo for his browser, machine and a recording, and claims no fix. Brief v4 observer: ship after one fix round. Open for Virgo: 24 accept v4; 25 track band (O1); 26 sound outside the race (mute carries over; no unmute after Finishing).

Virgo's answer in the WI-20261211-01 session on 2026-12-16: "Accept v4" (asked: accept Brief v4 as recommended, decisions 24 to 34; the parent session had shown him O1 against O2 and O3 and decision 26, including no unmute until the next start line). Effect: SB-WI-20261211-01-v4 accepted (G0 PASS); track band O1; the mute carries over outside the race; decisions 27 to 34 as recommended; P3 approved for design v5. The build resumes at T-FE-21.

## WI-20261216-01 v2: Virgo's own track, proposed 2026-12-16

Virgo, relayed word for word: "use this audio as one option audio when racing". He copied the file to `public/music/north-pole-gp.mp3`; it is untracked and has owner-only permissions. His answers: rights "I made or commissioned it"; R-023 "Allow your own tracks"; loading "Only when picked".

**Proposed:**
- requirements amendment 1 (delta §11);
- SB-WI-20261216-01-v2, with ADR-008 Amendment 1;
- rule R-024 superseding R-023, in `docs/steering/governance/R-023-amendment-proposal.md`.

**Waiting for Virgo:** P2 for the amendment, R-024, G0 for v2, and v2 decisions 4 to 11.

Virgo, typed in the WI-20261216-01 session on 2026-12-16: "Accept as recommended".

| What | Result |
|---|---|
| P2 | requirements amendment 1 approved |
| R-024 | active; R-023 deprecated |
| G0 | SB-WI-20261216-01-v2 accepted |
| v2 decisions 4 to 11 | answered as recommended |

The recommended answers in decisions 4 to 11:
- "North Pole GP" keeps its English name in both languages, with no credit line on screen.
- It sits seventh in the list, and "Race beat" stays the default.
- A race whose file isn't ready falls back to "Race beat".
- A-450 to A-454 are accepted.
- The three IMSLP scans may be downloaded for the note check.
- The INV-1 suite may take up to 90 s.

The R-024 questions are answered as the proposal reads them: Virgo approves each file himself; his request is the by-name approval of this one; the fallback stands; and a plain GET of the file is fine under R-016.


## WI-20261211-01: Task 7.a go, 2026-12-17

Virgo, in the WI-20261211-01 session, on the Task 7.a report (head 6785b0d: median 120.5 fps, 1% low ≥ 106.4, worst lead-change frame 15.8 ms, +3.3 KB JS; NFR-48 viewer test not run): "Go". Effect: T-FE-06 to T-FE-08 (village square, bamboo grove, lantern festival) are released.

## WI-20261211-01: dense-frame role cap, 2026-12-18

Virgo, in the WI-20261211-01 session, on the FE-5 report (the shipped tag layout shows 21 of 50 tags in the dense frame at cap 18 and at cap 22, 24 with no role line, 0 overlaps): "Restore cap 22". The role line goes back to 22 code points. The 48-of-50 target in AC-FE-17 (d) is not met at 21 and is listed for him at G4.

## WI-20261211-01: dense-frame target, 2026-12-18

Virgo, in the WI-20261211-01 session, on FE-7: "Accept 21 of 50". AC-FE-17 (d) is restated as 0 overlapping tags with the count reported; the measured count at cap 22 is 21 of 50. The design board's 48 of 50 is not the shipped target.

## WI-20261211-01: review-round answers, 2026-12-18

Virgo, in the WI-20261211-01 session, on four questions from the wave-3 reviews, each the recommended option: reduced-motion blend is a cut at once ("Cut at once"); a runner picked on the start line stays followed through "Đếm lại" ("Keep the follow"); the follow status goes to 20 px at 1080p with the outcome in the signal colour, sub-lines and the bar count to 14 px, role line unchanged ("Enlarge follow status"); following the leader shows "[triangle] {n}" while running ("Show triangle and name"). Brief v6, decisions 36 to 39.

## WI-20261220-01: Virgo's own music files in the picker, 2026-12-20

Virgo's request, in his words: "I will provide the .mp3 in assets, I want to select the audio to listen when racing." It extends the WI-20261216-01 race-music picker.

His answers in this session, 2026-12-20:
- Folder: `public/music/`, the folder rule R-024 already names. No `assets/` folder.
- A new file appears in the picker on its own (found at build time), labelled from its file name. No per-file entry.
- `werewolf-howl.mp3` and `werewolf-start.mp3` in the repo root are race music: they join the picker.
- "Yes, I approve all I add": putting a file in `public/music/` is his approval for it to ship in the public web game. This reads R-024's per-file approval as given by the act of adding the file.

Not yet decided: P2 for the delta, G0 for the Brief.

Virgo's decisions in this session, 2026-12-20, each the recommended option:
- P2: "Accept the delta" (requirements version 9 delta, `wi-20261220-01/requirements-delta.md`).
- Q-107: fixed −8 dB gain for every new file; Werewolf Howl plays 2.1 dB under the level window.
- Q-108: R-024's new clause (2) wording, as in the delta §9, is approved.
- Q-109: a file that breaks a build rule stops the build.

G0, 2026-12-20: Virgo typed "Accept, NFC rule on" in this session. SB-WI-20261220-01-v1 and ADR-009 are accepted, A-479 is confirmed (a file name not in Unicode NFC stops the build), and A-480 to A-489 are accepted with the Brief.

After G0, 2026-12-20, Virgo in this session: "auto convert to ascii", and on the follow-up question "Label keeps accents". A non-ASCII file name no longer stops the build: the build ships the file under an ASCII name and the label keeps its accents; the source file is not renamed. This replaces A-479 and amends FR-141, so the Brief goes to v2 and the build waits for its acceptance. Wave 1 was rendered but not spawned.

G0 for v2, 2026-12-20: Virgo typed "Accept v2" in this session. SB-WI-20261220-01-v2 is accepted, with A-490 to A-493 (A-493: a name with no Latin letter or digit stops the build).

## Virgo's new request during the WI-20261220-01 build, 2026-12-21

In his words: "remove the noise, audio only play the mp3 file". On the follow-up questions he chose "Both: mp3 music only" (the picker lists only the mp3 files in `public/music/`, and no code-made sound effects play: countdown, crowd, chimes, podium) and, for the default track, "First in the list". This removes the six synthesised tracks and the synthesised cues, so it changes ADR-006, ADR-008, R-024 ("code-generated sound stays the default") and the WI-20261216-01 requirements. Not yet shaped; the sequencing against WI-20261220-01 is open.

Sequencing, Virgo 2026-12-21: "Merge first, then new item". WI-20261220-01 finishes as reviewed; "mp3 only" becomes WI-20261221-01 with its own delta and Brief.

WI-20261221-01 P2, Virgo in this session, 2026-12-21: "Accept delta and R-024" (requirements version 10 delta and the R-024 wording of §9, Q-114). His answers: Q-111 "Keep playing on podium" (not the recommended stop: the music continues through the podium screen); Q-112 "Start when ready"; Q-113 "Stop the build". The delta is amended for Q-111 before the Brief.

WI-20261221-01 G0, Virgo in this session, 2026-12-21: "Accept, four parts". SB-WI-20261221-01-v1 and ADR-010 accepted; review in four parts; A-507 to A-517 accepted. The build starts after WI-20261220-01 merges.

WI-20261221-01 merged into main as 9212cd0, 2026-12-21, Virgo "Merge, unread" (trunk files not read; recorded). Full test pass waived by Virgo ("smoke test no need full"). Not launched; launch.md has 8 open checks.

## WI-20261221-02 shape: Christmas outfit concept sheets, 2026-12-21

Virgo's request: a "Christmas event outfit – component breakdown" concept sheet per character (winter game-UI frame; full-body front and back views on the left; boxed panels for headwear and hair accessories, upper body and outerwear, lower body and footwear, weapon and equipment, details and palette; palette Crimson Red #C8102E, Holly Green #1B4D3E, Gold #D4AF37, Snow White #F4F6F7; a tartan swatch; variants Classic Red, Frost Blue, Forest Green; crisp cel-shaded 2D anime/fantasy concept art with labels and callout arrows; keep each character's face, build and identity). His scoping answers, verbatim: "current 195 roles, design new for each chars as component"; "as your suggestion" (the sheets are design reference, later turned into pixel sprites); "agent-sprite-forge" (the image tool).

A new work item, not a delta on WI-20261204-04: WI-04 is closed (merged and launched, code-drawn route, no image model) and its Brief names no concept sheets.

Virgo's answers in this session, 2026-12-21, to the open points:
- Component: "One sheet per role (Recommended)": each role gets its own breakdown sheet; bodies stay unique per role.
- Skin: "Skin, sheets only now (Recommended)": the shipped 195 sprites stay the base; this item makes the concept sheets only; Christmas race sprites would be a later item.
- Pilot: "4 roles, one per faction (Recommended)": V001, W076, I131, N172, shown to him before any further batch.
- Image route: "Retry Codex sign-in": local Codex CLI on his subscription quota ($0 list cost), one verify call to check it.

WI-20261221-02 P2, Virgo in this session, 2026-12-21: "Accept delta (Recommended)" (requirements version 11 delta, `wi-20261221-02/requirements-delta.md`, observer rounds 1 and 2, 0 Critical, 0 Major), with every recommended answer to Q-116 to Q-123. Q-124: "Outfit wins on garments (Recommended)". Q-117: "Commit WebP (Recommended)". Two Minor observer notes stay open for the Brief: m-14 (FR-160/FR-169 do not restate that a role whose second pass is all dropped is listed as missing; Q-123 settles it) and m-15 (D17/D18 named twice in §11; A-530 gap).

WI-20261221-02 G0, Virgo in this session, 2026-12-22: "Accept Brief v1" (SB-WI-20261221-02-v1, with A-533 to A-540). Tier leaf, no flag.

WI-20261221-02 pilot gate, Virgo in this session, 2026-12-22: "Approve all four" (V001 take p1-t1, W076 p1-t2, I131 p1-t1, N172 p2-t2, as shown on the pilot board with the differences listed in `docs/delivery/WI-20261221-02/pilot/pilot-report.md`).

WI-20261221-02 batch 1 gate, Virgo in this session, 2026-12-22: "Approve, redo N171" (20 of 21 roles, with the picks shown on the batch 1 boards, W081 as take p1-t3; differences listed in `docs/delivery/WI-20261221-02/batches/batch-1-report.md`). The change for N171 is the one put to him in the question he answered: "fur on one arm only, in both views". It is re-taken with batch 2.

WI-20261221-02 batch 2 gate, Virgo in this session, 2026-12-22: "Approve all 26" (the picks shown on the batch 2 boards; V008 as take p1-t3). The question he answered named the misspelled label "foutwear" on N171 (take p2-t3), so he accepts that sheet with the misspelling. Differences are listed in `docs/delivery/WI-20261221-02/batches/batch-2-report.md`.

WI-20261221-02 image tool stop (FR-158, TOOL_UNAVAILABLE at 07:18 UTC), Virgo in this session, 2026-12-22: "Yes, keep testing", to the question "May I test Codex's image tool about once an hour and resume batch 3 when it works?"

WI-20261221-02 batch 3 gate, Virgo in this session, 2026-12-22: "Approve, older V015", to the question "Do you approve all 25 batch 3 sheets, using the older Census Keeper sheet?" (all 25 roles, with the picks shown on the batch 3 boards, except V015, which is take p1-t2). Differences are listed in `docs/delivery/WI-20261221-02/batches/batch-3-report.md`.

WI-20261221-02 scope, Virgo in this session, 2026-12-22, after batch 3 (75 sheets approved) and the Codex quota stop: "no need full 195 suite, can up to 50 suite is ok". Drawing stopped on these words. How to close (75 kept, 120 roles listed as not made; FR-162, G-09 and AC-FE-05 change) is put to him to confirm.

WI-20261221-02 scope confirmed, Virgo in this session, 2026-12-22: "Yes, stop at 75", to the question "Stop at the 75 approved sheets and list the other 120 roles as not made?" The message told him that his yes approves changing the accepted plan from 195 sheets to 75 (Brief version 2), and that The Arbiter (N189), Guardian Angel (V020) and Soul Collector (I150), drawn in batch 4 but not approved, count among the 120.

WI-20261221-02 commit (G4), Virgo in this session, 2026-12-22: "Yes, no push", to the question "May I commit this work to main on this Mac, without pushing?" The message named the missed time target (NFR-71, batches 1 and 2), the 12 minor review points left unfixed, and the two general likenesses (I135, N175).

WI-20261221-02 launch checklist (G5), Virgo in this session, 2026-12-22: "Yes, close it", to the question "May I close the launch checklist in your name, accepting the missed time target?" The message named the averages of batches 1 and 2 (8.3 and 9.7 minutes a role, target 8), said that rows which do not apply to drawings are marked "n/a", and that the minor review points are kept as work. The sheets are committed as 052418f, not pushed. Nothing is deployed: the game does not load them.

### Backlog left by WI-20261221-02

- **Before any further sheet is approved:** fix review findings RV-fe-1-01, 04 and 06; fix 07 before a commit of new sheets. Findings 02, 03, 05 and 08 to 12 go in the same item. Details: `docs/delivery/WI-20261221-02/review/` and `envelopes/RV-fe-1.md`.
- **Not planned:** the 120 roles without a sheet. Restart steps: `docs/delivery/WI-20261221-02/batches/closing-report.md`.
- **Not requested:** Christmas outfits in the race itself (NG-47).
- **Dropped:** FE-1-01 (the QA script was repaired; 25 of 25 pass), DC-1-01 and DC-1-02 (the art guide cites requirements defined in other files), OB-02 (one word missing in the batch 1 report), QA-01 (time target, accepted by Virgo).

## WI-20261222-01 shape: Christmas outfits in the race, 2026-12-22

Virgo's request, relayed by the parent session: "apply the outfit for chars when racing". A new work item: WI-20261221-02 is closed and listed this as not requested (NG-47).

Virgo's answers in this session, 2026-12-22, to three scope questions:
- Art route: "Outfit in rig (Recommended)": edit each of the 75 approved roles' code-drawn rigs to wear its concept sheet's outfit and re-render idle, run, victory and defeat in code. No image model, no Codex quota.
- The 120 roles without a sheet: "Shared Santa hat (Recommended)": one code-drawn Santa hat added to each of the 120 rigs' heads and re-rendered.
- Always on or a toggle: "select as theme, I will has more style list, the next is new year concept". A theme selector, not an on/off toggle: Christmas now, more themes later, New Year next.

Second request, relayed by the parent session on 2026-12-22: "enhance the landscape with Christmas concept". Folded into WI-20261222-01. Virgo's answers in this session, 2026-12-22:
- Landscape scope (multiple choice): "Snowy settings (Recommended)", "Trees, lights, arch (Recommended)", "Falling snow (Recommended)" and "Night sky with stars". The question named the night sky as the riskiest for 24 Dec, because name-tag and header contrast were tuned for a light sky.
- Theme link: "One theme, both (Recommended)": picking Christmas dresses the runners and the landscape; Normal restores both.
- Work items: "One work item (Recommended)": landscape and outfits share one Brief, one review and one merge.

WI-20261222-01 P2, Virgo in this session, 2026-12-22: "Accept delta (Recommended)" (requirements version 12 delta, `wi-20261222-01/requirements-delta.md`, observer rounds 1 to 8; round 8 PASS, 0 Critical, 0 Major, 3 Minor left for the Brief). The question named Q-130's recommendation: one merge on or before 2026-12-24, and anything not approved by then ships in its Normal look and is named in the report. His answers, verbatim:
- Q-125: "Christmas, not remembered (Recommended)".
- Q-128 and Q-129: "3 gates, hat on head bone (Recommended)": pilot of 4 outfits and 4 hats, with landscape screenshots; then the other 71 outfits; then the other 116 hats. Hat on each rig's head bone, sized per role; a role with no room may be lowered or shrunk to 90%.
- Q-131: "Night in all 5, rim on tags (Recommended)": lanterns stay, with string lights between the poles.

WI-20261222-01 G0, Virgo in this session, 2026-12-22: "Accept Brief v1 (Recommended)" (SB-WI-20261222-01-v1, with A-556 to A-567). The question named the tier trunk and the 7 files he reads before the merge, the rollout with no flag (Normal on Setup turns Christmas off; a defect in Normal needs a revert and redeploy), the four gates and the merge by 2026-12-24, and that the Brief's observer ran 5 rounds and the last 2 Major fixes (AC-FE-26 landscape gate check, set counts in AC-FE-22 and AC-FE-23) were not re-read by an observer. His choice records that as his call.

WI-20261222-01 gate 1 (sprite pilot), Virgo in this session, 2026-12-22: "Approve all 8 (Recommended)", to the question that showed the contact sheet `art/work/contact/christmas/gate-1-pilot.png` (outfits V001, W076, I131, N172; hats V046 at 0.92, V056 at 0.90, I150 at 0.92 with the hat over its top hat, I161 at 1.00 as the stand-in for a four-legged role, since all 120 hat rigs are bipeds) and named the two checks judged by eye only (identity kept, nothing copied from publisher art). The landscape screenshots were not ready and go to him as their own gate (orchestrator ruling).

WI-20261222-01 gate 2 (71 outfits), Virgo in this session, 2026-12-23: "Approve all 71 (Recommended)", to the question showing contact sheets `gate-2-outfits-a/b/c.png` and naming the 13 caps set back on the head, I145's covered horns, V008's crimson spyglass and the small change on N181 and N187.

WI-20261222-01 gate 3 (116 hats), Virgo in this session, 2026-12-23: "Approve all 116 (Recommended)", to the question showing contact sheets `gate-3-hats-1..5.png` and naming the 16 roles whose own hat or hood shows under the Santa hat (worst I163, N195), the hidden halo of V020 and leaf crown of W117, the covered ears on the 36 werewolves and the rig scales of 0.90 to 0.97.

WI-20261222-01 landscape gate, Virgo in this session, 2026-12-23: "Approve all 4 parts (Recommended)", to the question showing the 7 landscape screenshots (S1 to S5, bridge, finish) and naming the parts: snowy settings, night sky with stars, trees, lights and the dressed finish arch, and falling snow.

WI-20261222-01 size cap, Virgo in this session, 2026-12-23: "Raise cap to 7.1 MB (Recommended)", to the question saying the Christmas folder is 7,053,724 B against NFR-77's 7,000,000 B cap, that players download only the 1.1 MB of WebP strips, and that his yes changes the requirement, the Brief (version 2) and the checker to 7,100,000 B with no art change.

WI-20261222-01 reduced-motion landscape views, Virgo in this session, 2026-12-23: "Approved, same parts", to the question that sent the 7 reduced-motion screenshots (QA-02) and asked whether they need his approval too.

WI-20261222-01 merge (G4), Virgo in this session, 2026-12-23: "Merge, unread", to the question "May I merge Christmas outfits and landscape (branch feat/WI-20261222-01-int, head 9d57037) into main on this Mac, without pushing, and commit this work item's documents with it". The question named the 7 trunk files to read (he merges them unread), the evidence (25 of 25 tasks, both reviewers PASS, 266 passed e2e, 120.5 fps, +2,720 B JS, 7.05 MB of 7.1 MB), the open low findings CR-02 and QA-03, and that deploying to gh-pages stays his step.

## WI-20261223-01 shape: Christmas full suite, 2026-12-23

Virgo's request, relayed by the parent session: "update with full suite, missing santa, reindeer, christmas eve, christmas ửods, etc" ("ửods" is "words" typed on a Vietnamese Telex keyboard). A new work item on top of WI-20261222-01 (merged on main at 8f6256a, not launched).

Virgo's answers in this session, 2026-12-23:
- Scope (multiple choice), all four: "Santa sleigh + reindeer" (Santa on a sleigh pulled by reindeer flies across the night sky during the race, decoration only); "Christmas Eve sky" (full moon, a bright star, glowing village windows, replacing the plain starry sky in the Christmas theme); "Greeting words" ("Merry Christmas" / "Giáng Sinh an lành" on a banner over the track and the finish arch, plus a greeting line on the setup, podium and results screens); "Track-side props" (reindeer, snowmen, presents, candy canes, bells and a big Christmas tree by the finish).
- Full suite (multiple choice): he ticked "Podium + results décor", "Setup screen décor", "Christmas button words" and "Arena only". Asked which he meant, he answered "All three screen changes": Christmas dressing on setup, podium and results, plus Christmas wording on buttons and labels in English and Vietnamese, while the Christmas theme is on. Normal theme screens stay as they are.
- Art method: "Code-drawn (Recommended)": drawn in code like the current landscape, no image model, no new image files, the 7.1 MB art cap untouched.
- Sleigh timing: "A few passes per race (Recommended)": the sleigh crosses the sky every 20 to 30 s or so, on a fixed pattern from the race clock, using no race randomness.

WI-20261223-01 review loop, Virgo in this session, 2026-12-23: "One more fix round (Recommended)", to the question saying the delta had passed two orchestrator review rounds with one Critical left (track greeting chips under the ranked list could not meet NFR-96's 90% floor).

WI-20261223-01 P2, Virgo in this session, 2026-12-23: "Accept delta (Recommended)" (requirements version 13 delta, `wi-20261223-01/requirements-delta.md`, observer round 5 PASS, 0 Critical, 0 Major, 2 Minor left for the design check). The question named the 8 switched parts, that a track greeting hides behind the ranked list (about 70 to 80% shown, computed, not measured) and the sleigh pass counts (2 on 30 and 60 s, 4 on 90 s, 12 on 300 s). His answers, verbatim:
- Q-132: "5 keys as proposed (Recommended)": setup_title, deal, podium, race_again, new_race; `final` and field labels unchanged; the design step may polish.
- Q-133: "Interface language (Recommended)".
- Q-134: "Yes, ship what's ready (Recommended)": merge by 2026-12-24 with any part not ready or not approved switched off and named in the report.


## WI-20261223-02 shape (Happy New Year)

Virgo's request, 2026-12-23: "base on the christmas, design for happy new year". A new work item after WI-20261222-01 (merged at 965105f, not launched) and beside WI-20261223-01 (version 13, accepted at P2, not built). Requirements: `wi-20261223-02/requirements-delta.md` (version 14 delta, proposed). Full record of the questions: `wi-20261223-02/virgo-answers.md`.

Virgo's answers in this session, 2026-12-23, verbatim:
- Which New Year: "Both in one theme" (Western 31 Dec to 1 Jan and Tết Nguyên Đán).
- Elements: "Fireworks night sky,Greeting banner,Tết props,Countdown and champagne".
- Costumes: "New outfits + shared item".
- Default theme: "By date (Recommended)": Christmas until 26 Dec, New Year from 27 Dec to the end of Tết (about mid-Feb 2027), Normal after that.
- Which roles get full outfits: "Same 75 as Christmas (Recommended)"; the other 120 get the shared item.
- Shared item: "equiements as components".
- Art cap: "Decide after the pilot".
- Outfit source: he answered with a design brief, as pasted:

> For a New Year theme, the strongest visual direction pairs festive ceremonial warmth against crisp winter midnight darkness—letting gold, crimson, and jade accents pop clearly on dark silhouettes.
>
> 1. Wardrobe & Full Suite Sets
>
> • Lunar / Eastern Festival Set: Brocade silk robes or layered tunics in deep vermilion and ink-black with gold-thread embroidery, paired with a carved wooden spirit/zodiac mask, jade pendant, and waist-tied tassel knots.
> • Midnight Clockwork / Western Gala Set: Tailored velvet coat with brass gear trim, glowing hourglass monocle, starlight cape, and a ribbon-wrapped champagne saber or bell-staff.
> • Aura, Wings & Mounts:
> 	• Auras: Orbiting paper lanterns, drifting gold-leaf embers, or a faint rotating zodiac/clock ring beneath the character's feet.
> 	• Wings / Back: Folding painted fan wings, floating silk ribbons, or twin ceremonial banners.
> 	• Mounts & Pets: A celestial lion/kirin spirit beast with trailing smoke, a floating cloud-carriage, or a tiny bobble-headed lantern/zodiac companion pet.
>
> 2. Event Items & Consumables
>
> • Bells & Firecrackers: Handheld bronze chime bells (area pulse/buff) and braided firecracker strings (chain-explosion or stun items).
> • Lucky Envelopes & Fortune Slips: Red-and-gold envelopes that roll random buffs/loot, and bamboo fortune sticks (xăm) used as mystery keys or modifier tokens.
> • Festive Food & Drink: Rice cakes (bánh chưng / mochi), candied fruit platters, and spiced mulled wine or tea flasks for temporary regen/speed boosts.
> • Weapons & Tools: Calligraphic brush-spears, sparkler wands, lantern-flails, and celebratory war drums.
>
> 3. Landscape & Environment Props
>
> • Lighting & Atmosphere: Deep indigo night sky with low-hanging mist, warm amber paper lanterns strung along eaves, and cold moonlight reflecting off snow, frost, or wet stone plazas.
> • Architecture & Landmarks:
> 	• Central Plaza: A towering ornate clocktower or giant bronze bell pavilion that serves as the countdown focal point.
> 	• Market Stalls: Wooden booths draped in red banners, calligraphy scrolls, masks, and glowing glass jars.
> 	• Nature & Foliage: Snow-dusted pines, blooming peach or apricot blossom trees (hoa đào / hoa mai) wrapped in tiny charms, and koi ponds bridged by arched stone walkways.
> • Interactive World Props: Sky-lantern launch braziers, fortune-tree wish tags players can hang, firework mortar crates, and drum stages that ripple shockwaves when struck.

- Items with effects (buffs, stuns, boosts, loot): "Decoration only (Recommended)".
- "Equipment as components": "Mix-and-match kit (Recommended)".
- How to design the 75 outfits: "Concept sheets first".
- Auras, wings, mounts: "All of it".

WI-20261223-01 P3, Virgo in this session, 2026-12-23: "A, Đêm làng (Recommended)" (design spec `design/wi-20261223-01/design-spec.md`, observer round 2 PASS; the question named that its last Minor fix, S5 windows on the front roof row, was not re-checked, and that B and C overlapped the results list).

WI-20261223-01 G0, Virgo in this session, 2026-12-23: "Accept Brief v1 (Recommended)" (SB-WI-20261223-01-v1, ADR-012, A-600 to A-614). The question named the tier trunk and the 8 files he reads before the merge, the rollout with no flag (8 part switches in the Christmas entry, Normal has none on; a defect needs a switch change or a revert and a redeploy), about 1,800 lines and 2 days so the screen décor likely ships off on 24 Dec, A-612 (NFR-96 measured in the arena test page), and that the Brief's last review fixes were not re-checked. Also:
- Q-150: "Add axe dev dependency (Recommended)".
- Q-151: "Second gate by 18:00 (Recommended)".


### WI-20261223-02 P2 answers (Happy New Year), 2026-12-23

Virgo in this session, to the requirements version 14 delta (`wi-20261223-02/requirements-delta.md`), verbatim:
- Q-160 ship plan: "Two merges (Recommended)".
- Q-161 families: "By faction (Recommended)".
- Q-162 extras: "One extra per outfit role (Recommended)".
- Q-163 fps cuts: "Cut order (Recommended)".
- Q-164 date windows: "To Rằm tháng Giêng, 20 Feb" (option b: New Year to 20 Feb 2027, Normal from 21 Feb).
- Q-165 CR-02: "Fix here (Recommended)".
- P2: "Accept P2 (Recommended)".

## WI-20261223-03 shape (same run speed at every clock, Marathon 600 s)

Request (Virgo, 2026-12-23): "the run speed should as the same when run 180s, you can increase the Marathon distance, allow 10 minutes count down".
His answers, 2026-12-23: every clock runs at the 180 s speed; Marathon is a new 600 s preset; 600 s is the maximum and gets a preset; pace-to-clock unchanged. P2 (requirements v15 delta, `wi-20261223-03/requirements-delta.md`): Q-170 "Arena only (Recommended)", Q-171 "Yes, re-record once (Recommended)", Q-172 "Keep the speed (Recommended)", Q-173 "Gate the last 15% instead". Full quotes in `wi-20261223-03/context-note.md`. Design step skipped: the only screen change is a seventh preset button in the existing row.

WI-20261223-01 suite gate, arena half, Virgo in this session, 2026-12-23: he ticked all four of "Sleigh + reindeer", "Christmas Eve sky", "Greetings in the race" and "Track-side props", to the question showing six of the 24 gate shots (`art/work/suite-gate/` on feat/WI-20261223-01-arena at 88e18a3: sleigh mid-pass, banner at 25%, finish, S5, sleigh reduced, parts off) and naming the measured 120.5 fps median (display-capped at 120 Hz), greeting visibility 0 overlaps and 100% of clear samples, contrast PASS, and the three points only he can judge (reads as Christmas Eve, props not mistaken for runners, art original). Screen décor and wording go to a later gate (by 24 Dec 18:00, Q-151).

### WI-20261223-02 sheet gate 1 (Happy New Year), 2026-12-23

Virgo, verbatim (AskUserQuestion):
- Sheets approved: "I149 Shadow King,N178 Broken Crown,V001 Seer,W076 Alpha Wolf"
- Kirin: "More traditional kirin"
- Mounts list (15 roles on the board): "Accept the list (Recommended)"

### WI-20261223-01 suite gate, screen half, 2026-12-23

Virgo was shown six 1920×1080 screenshots from the screens branch (c8e09a3): setup, podium and results, in Vietnamese and English. He answered the question "which Christmas screen parts may ship switched on?" with: "Setup décor,Podium + results décor,Greeting line,Christmas button words". All four screen parts are approved to ship switched on. With the arena half approved earlier, every part of the suite gate is approved.

### WI-20261223-02 change of direction (Happy New Year), 2026-12-23

Virgo sent a mockup ("Ma Sói Race — Tết Edition", saved as design/wi-20261223-02/reference/virgo-tet-market-mockup.webp) and a "Tết Adventure (Stylized 2D)" art prompt (saved as reference/tet-adventure-prompt.md). His answers, verbatim (AskUserQuestion):
- Look: "Replace A with the mockup"
- Background: "Image layers (sprite-forge)"
- Costumes: "Vietnamese Tết dress"
- Race UI: "Yes, New Year only"
- Plate (reference/virgo-tet-market-plate.webp): "Style reference only"
- Source of plate and mockup: "I made them with an AI tool"

### WI-20261223-02 P2 revision 2 answers (Happy New Year, Tết market), 2026-12-23

Virgo, verbatim (AskUserQuestion):
- Q-180 animations: "Seven (Recommended)"
- Q-181 the 4 gate 1 sheets: "Redraw in Tết dress (Recommended)"
- Q-182 costumes: "By faction (Recommended)"
- Q-183 mounts: "Kiệu and lân (Recommended)"
- Fireworks: "Fireworks at the finish"
- Runner animation: "Finish celebration only (Recommended)"
- Frame-rate cuts: "Yes, that cut order (Recommended)"
- Q-184 chibi: "Keep rig proportions (Recommended)"
- Q-185 name: "Happy New Year (Recommended)"
- Q-186 M1 scope: "30 Dec, Chợ Tết first (Recommended)"
- P2: "Accept P2 rev 2 (Recommended)"

### WI-20261223-02 P3 revision 2 (Chợ Tết design), 2026-12-23

Virgo, verbatim (AskUserQuestion):
- P3: "Approve (Recommended)"
- Still-scenery toggle: "Yes, add the toggle (Recommended)"
- Tag target 99%: "Keep 99% (Recommended)"

### WI-20261223-02 G0 v2, 2026-12-23

Virgo, verbatim: Brief v2 + ADR-015 + A-789..A-807 + Q-193: "Accept v2 (Recommended)"; Q-190: "Accept (Recommended)"; Q-192: "Overlap (Recommended)"; Q-194: "Keep 30 Dec, smaller (Recommended)".

### WI-20261223-02 scope change after G0 v2, 2026-12-23

Virgo, verbatim: "yes change layout and equipment, dont change the change the chars". Clarified (AskUserQuestion):
- Characters: "Equipment + mounts and auras"
- Layout: "Yes, as in Brief v2"
- Celebrate clip: "Keep the clip"

### WI-20261223-02 P2 revision 3, 2026-12-23

Virgo, verbatim: Q-200 auras: "21 roles (Recommended)"; Q-201 M1: "Everything (Recommended)"; P2 revision 3: "Accept (Recommended)".
- Forge route (Codex 0.180.0 vs agent-sprite-forge 0.6.0): "Update agent-sprite-forge"

### WI-20261223-02 scene route, 2026-12-23

Virgo (relayed by the MaSoi Racing session): "you can use claude design for this". Clarified here (AskUserQuestion): "Replace sprite-forge for the scene".

### WI-20261223-02 bugs Virgo saw in a local preview, 2026-12-23

Relayed by the MaSoi Racing session: "Bugs: 1, has a lot of overlap chars, 2. Tết background doesnt like my suggest image". Clarified here (AskUserQuestion): where: "the runners are the same role,Kit items on a runner"; seen in: "A local preview"; same role means: "Many runners look identical"; pack overlap: "In New Year only"; preview background: "Yes, stand-in in preview only".
- Pack spread (after observer r16): "Taller lane band (Recommended)"

### WI-20261223-01 review split, 2026-12-24

review-prep flagged SPLIT: 1,068 changed lines of code and 821 of tests, against the 500-line limit for a trunk work item. Virgo was asked how the change should be reviewed and chose: "Two reviewers (Recommended)". RV-fe-arena reviews `review/fe-arena.diff`: 16 files, 427 lines of production code. RV-fe-screens reviews `review/fe-screens.diff`: 21 files, 240 lines of production code. A third, lighter pass reviews the test lines. Before the merge, Virgo reads the 8 trunk files in `review/human-read.md` (371 changed lines).
- Pack spread after observer r17 (taller band alone gives about 3 points): "Lower the horizon (Recommended)"
- Q-210 overlap target: "Horizon only (Recommended)"

### WI-20261223-02 P2 (revisions 3.1, 3.2) and P3 (design 2.1), 2026-12-24

Virgo, verbatim: P2 revisions 3.1 and 3.2: "Accept (Recommended)"; P3 design spec 2.1: "Approve (Recommended)".

### WI-20261223-02 G0 v3, 2026-12-24

Virgo, verbatim: Brief v3: "Accept v3 (Recommended)"; Q-202: "Keep 30 Dec, fallback scene (Recommended)"; Q-212: "Agree (Recommended)".

### WI-20261223-02 kit pilot gate, 2026-12-24

Virgo, verbatim (AskUserQuestion):
- Sets approved: "I149 lân, N178 kiệu,V001, W080 (aura),V020, W095 (Goat only),W076, I156 (lì xì)"
- Visible item: "Yes, add a visible item (Recommended)"
- Character art cap: "10 MB (Recommended)"

### WI-20261223-02 background gate 1 (S1), 2026-12-24

Virgo, verbatim (AskUserQuestion): "Redraw richer (Recommended)". The staged S1 scene (canvas HkTUSeWLiMNQyjszFPnnMM v1798089606-694f) is not approved.

### WI-20261223-01 DC third observer failure, 2026-12-24
Virgo in this session: "Delete the phrase (Recommended)". The finding is OB-DC4-01: README line 11 still says roster art is out of scope. The fix is one docs-only edit, followed by one more observer check.

### WI-20261223-02 kit gate 2, 2026-12-24

Virgo, verbatim (AskUserQuestion): sets: "Approve all 98"; pet-only roles V015, W091, W097, W104: "Yes, enough"; rig scales 0.94 to 0.98: "Yes (Recommended)".

### WI-20261223-02 background gate 1 (S1 revision 2), pack overlap, plate in git, 2026-12-24

Virgo, verbatim (AskUserQuestion): S1 revision 2 (canvas HkTUSeWLiMNQyjszFPnnMM v1798092454-5a10): "Approve as is (Recommended)"; pack overlap 82.0/85.9/92.1% of Normal: "Accept the measured result (Recommended)"; plate and mockup in git: "Commit them".

### WI-20261223-01 DC fourth observer failure, 2026-12-24
Virgo in this session: "Fix it, scope to this WI (Recommended)". The finding is OB-DC5-01: README "Race music" names 3 tracks, but public/music/ has 4. Fix that sentence. The last observer check covers only this work item's README changes; older stale lines go to a README clean-up follow-up.

### WI-20261223-01 music label, 2026-12-24
Virgo in this session: "Fix README, rename later (Recommended)". Finding OB-DC6-01: the label "Nastelbom Jingle Bells 647253" contradicts the README sentence "The app names no performer and no recording". The README now says labels come from file names. Renaming the file to a clean label is a follow-up.

### WI-20261223-02 background gate 1 motion and headed runs, 2026-12-24

Virgo, verbatim (AskUserQuestion): scene animations and finish fireworks as captured: "Approve all (Recommended)"; headed frame-rate runs: "Short version only" (pilot frame rate, memory and decode now; the 1 h 40 min cost run later).

### WI-20261223-02 kit gate 3, 2026-12-24

Virgo, verbatim (AskUserQuestion): sets: "Approve all 95"; rider size 0.75: "OK as drawn (Recommended)"; light kits (W120, I134, I137, I138, I143, I147, I152, I153, I154, I163, N172, N195, V004, W084): "Try harder".
- Lantern companion for the 14 light-kit roles: "Yes, all 14 (Recommended)"

### WI-20261223-02 change request "more fireworks and Tết suite", 2026-12-24

Virgo (relayed by the MaSoi Racing session): "more fireworks and Tết suite". Clarified here (AskUserQuestion): fireworks: "Through the whole race,Bigger finish show,On the podium/results,Night race option"; Tết suite: "Screens décor,Tết wording,Track-side props,Sky passes"; when: "After 30 Dec (Recommended)".

### WI-20261224-01 Clarification of "Tết suite" (2026-12-24)

Virgo (relayed by the MaSoi Racing session): "Hoa mai, hoa đào, bánh chưng, bánh tét". Clarified here (AskUserQuestion), verbatim: where: "Scene, much more,Screens,Runners' items,Finish and falling"; scope: "Add to it".

### WI-20261224-01 P2 answers (2026-12-24)

Virgo, verbatim (AskUserQuestion): Q-215: "Dusk deepens along S1 (Recommended)"; Q-216: "Host switch, off by default (Recommended)"; Q-217: "Loop, with still toggle (Recommended)"; Q-218: "Rotate all three (Recommended)"; Q-220: "Extra sprites over S1 (Recommended)"; Q-221: "52 roles (Recommended)"; Q-222: "20 Jan 2027 (Recommended)"; finale hold: "Hold 4 s under New Year (Recommended)"; bánh falling (A-888): "Finish burst only (Recommended)"; P2: "Accept (Recommended)".

### WI-20261223-03 look gate and wave 2 decisions (2026-12-24 and 2026-12-25)

Virgo, verbatim (AskUserQuestion). 2026-12-24: NFR-52: "Check it at 180 s (Recommended)"; frame-rate runs: "When the Mac is idle (Recommended)". 2026-12-25: look gate: "Approve the look" (look-gate.md at c6e11624; not a merge approval); NFR-52 baseline: "New 180 s baseline (Recommended)"; progress bar in Marathons with about 10 runners: "Fine as it is (Recommended)".

### WI-20261223-02 test length, 2026-12-25

Virgo (relayed by the MaSoi Racing session): "just test on 1 mins, no need test over 60s".

### WI-20261223-03 test length (2026-12-25)

Virgo, relayed by the MaSoi Racing session: "just test on 1 mins, no need test over 60s". Then, in this session, "as your recommendation", answering two questions: allow one 600 s race with 200 runners for the Marathon frame rate; leave tests that play longer than 60 s out of the full run and rely on the recorded results, unless code review changes the race code. Not a merge approval.

### WI-20261223-02, kit redraw board (Virgo, 2026-12-25, AskUserQuestion, verbatim)

Boards shown: `docs/delivery/WI-20261223-02/review/kit-redraw-board.png` and `kit-headpiece-list.png`.

- 13 redraws (V072, N181, V071, N182, V043, V058, W076, W079, W081, W103, W109, W115, I164): "Approve all 13 (Recommended)"
- W099, W105, W111: "Keep the current ones (Recommended)"
- 11 unchanged (V028, W123; V063, W077, W083, W089, W107, W113; I144, V017, W079's fangs): "Fine as they are (Recommended)"
- Headwear over head pieces: "N177, N192, I142 (Recommended)" to be redrawn and shown to him before placement; I161 and N191 stay

### WI-20261225-01 Tết equipment collection, full outfits (Virgo, 2026-12-25)

Request, verbatim: `wi-20261225-01/request.md`. When should the full outfits go live: "After 30 Dec". Not a gate approval.

### WI-20261223-02, corrected market street (Virgo, 2026-12-25)

Asked "Approve the corrected market street for the 30 December version?", with `docs/delivery/WI-20261223-02/review/scene-fix-1` to `3` (street at its painted size, commit 5598aaea). Verbatim: "Approve the street". This covers the scene's look, not the merge.

## WI-20261223-03 after the merge (2026-12-25)

- Virgo asked for the PR ("create PR", "Push main, then PR"), let the Christmas release go live ("Let it go live"), had PR 3 squashed ("Force-push PR 3", one time) and merged it on GitHub at 16:11 (+07), before code review.
- "Yes, resume now" (relayed by the parent session): review, tests, QA and docs run on the merged code.
- "Yes, widen it": after a 300 s race or a Marathon, the referee picture keeps the 180 s width, so places 1 to 3 stay in view.

### WI-20261223-02, headwear board (Virgo, 2026-12-25)

Asked "Put the new headwear for N177, N192 (with a Goat) and I142 in the game?", with `docs/delivery/WI-20261223-02/review/kit-headpiece-board.png`. Verbatim: "Approve all three". Covers these three sets, not the merge.

### WI-20261223-02, W100 Mimic Wolf (Virgo, 2026-12-25)

Asked "Keep W100 Mimic Wolf's hat as it is?", with `docs/delivery/WI-20261223-02/review/w100-ears.png`. Verbatim: "Show the ears". The new version is shown to him before it is placed.

### WI-20261223-02, ears under Tết headwear (Virgo, 2026-12-25, AskUserQuestion, verbatim)

Boards shown: `docs/delivery/WI-20261223-02/review/w100-ears-board.png` and `kit-ears-list.png`.

- W100 without the hat, put it in the game: "Change something"
- Which of W087, W080, W098, I135 and I165 to redraw: "don't hide ears"
- How far: "Every character's ears (Recommended)"
- How: "Ears through the hat (Recommended)": the hat stays, lower or smaller, with both ears in front of it; where that looks bad, the hat goes
- W100: "Bring the hat back,No lantern,Keep the original size"

One board is shown to him before anything is placed. I165 has no ears at issue and stays.

### WI-20261223-02, ear redraws board (Virgo, 2026-12-25)

Asked "Put these 31 ear redraws in the game?", with `docs/delivery/WI-20261223-02/review/ears-all-board.png` and `ears-all-five-clips.png`. The board marks W077, W086 and W100 (feet no longer lift in celebrate), the hat changes on W079, W098 and I135, and I131 left as it is. Verbatim: "Approve all 31". Covers these sets, not the merge.

### WI-20261223-02, pack overlap on the new course (Virgo, 2026-12-25)

Asked "Release New Year on 30 December with this crowding?", shown New Year at 91.8, 91.9 and 99.6% of Normal (target 90% or less; 200 runners, 60 s, commit 7b39991c) and `docs/delivery/WI-20261223-02/review/pack-*.png`. Verbatim: "Accept for 30 Dec". This replaces his acceptance of 81.3, 85.9 and 91.7%. It covers the crowding, not the merge or the release.

**Merge of the fix (2026-12-25).** Asked "Merge PR 4 into main, which updates the live site?", Virgo answered: "Yes, merge it". PR 4 merged as 52569e68. Virgo did not say whether the core race files were read, and the ledger records that. Launch (G5) is still open.

**Merge of the docs fixes (2026-12-25).** Asked "Merge PR 5 into main, which redeploys the live site?", Virgo answered: "Yes, merge it". PR 5 merged as 250d4496.

**Core race files (2026-12-25).** Asked whether the six files had been read, Virgo answered: "No, not read". Launch check L2 stays open.

### WI-20261223-02 G0, Brief version 4 (Virgo, 2026-12-25)

Asked "Accept version 4 of the New Year plan?", with `solution-brief.v4-draft.md` attached and its new points named: the animation cost run in its short form (one seed, about 16 minutes of racing instead of 90), and the release order (merge to local main; the push that makes it public asked separately, planned for the evening of 30 December). Verbatim: "Accept version 4". Not a merge or release approval.

### WI-20261223-02, pack overlap spread and the last runs (Virgo, 2026-12-25, AskUserQuestion, verbatim)

- Does "Accept for 30 Dec" also cover results within 1 point of 91.8, 91.9 and 99.6%: "Yes, within 1 point (Recommended)". Anything more than 1 point worse goes back to him.
- The last runs (about 30 minutes headed with the Mac left alone, then about 2 hours of tests): "Start now (Recommended)"

### WI-20261223-02, equal lanes (Virgo, 2026-12-25)

Relayed by the MaSoi Racing session, with his screenshot of a New Year race: "Bugs: the racing lane which I highlighted is larger than the others". A change request, not an approval.

Then, relayed by the MaSoi Racing session the same evening: "you can reduce it to 119 px each, add more Surrounding landscape". On the same change in Normal and Christmas: "not yet". A change request, not an approval.

Order of work, relayed the same evening: "when the implement ready, let me review first, after that you can test".

### WI-20261223-02, Virgo's own track update (2026-12-25)

Virgo: "I have a small update code". Found uncommitted in the main checkout and in the wi-20261223-02-int worktree (about 21:47): white dashes on all six lane edges, five equal lanes with a dark strip by the fence, one runner per lane centred. Answers, verbatim (AskUserQuestion):

- How to use it: "Add to the new version (Recommended)" (keep the taller sunset sky; no dark strip under New Year)
- Normal and Christmas: "Change all three now". This replaces "not yet" and is Virgo's decision under R-025: their track changes in this release, and their comparison records are made again and approved by Virgo.

### WI-20261223-02 background gate, new lanes, sky and track (Virgo, 2026-12-25)

Asked "Approve this look for all three themes and start the tests?", shown commit 2ec79931 at http://127.0.0.1:4197/ and `docs/delivery/WI-20261223-02/review/lanes-*.png`, `track-*.png` and `art/work/newyear-bg-gate/s1-sky/s1-before-after.png`. Typed by Virgo in the MaSoi Racing session (read there in the transcript), verbatim: "I approve this look for all three themes. Start the tests."

It covers: S1's taller sky and lower street (5e41729c), five lanes of 119 px under New Year, the touch-ups (5be4de33: banners and arches, fireworks above the roofs, lighter dusk), and Virgo's own track code in New Year, Normal and Christmas. Virgo was told that Normal and Christmas go public in the same release. Not a merge or release approval; the headed runs and the 2-hour run still need a separate go.

### WI-20261223-02, testing cut to a smoke test (Virgo, 2026-12-25)

Typed by Virgo in the MaSoi Racing session. Before the merge: "just smoke test, you have 10 mins to test before merge". Asked there "Run the full tests between the merge and the 30 December release?": "No, skip them". This is Virgo's exception to R-022 for this work item, for the merge and the release. The skipped checks are "not tested", never passed. Not a merge or release approval.

### WI-20261223-02 G4 merge approval and Brief version 5 (Virgo, 2026-12-25, AskUserQuestion, verbatim)

Shown: the smoke results on dd6bded9, the checks not tested, 27 of 46 requirements proven, the merge gate not passed.

- Merge New Year (commit dd6bded9) into main on this Mac only: "Merge it"
- Virgo's own uncommitted track changes in the main folder: "Replace with merged version (Recommended)"; the originals stay in the safe copy
- Accept version 5 of the plan: "Accept version 5 (Recommended)"
- Has anyone read the 19 core files: "No, not read"

Not a release approval. The push of main, planned for the evening of 30 December, is asked separately.

### WI-20261225-03, chibi characters and the angled view: scope and direction (Virgo, 2026-12-25)

All answers, verbatim, are in `wi-20261225-03/virgo-answers.md`. In short: "Replace everything"; "Whole race (Recommended)"; "Small pilot first (Recommended)"; "This Mac only"; "Pilot Jan, rest later (Recommended)"; camera "B. Wide road (Recommended)"; characters "In code, this style (Recommended)"; the Tết outfit pilot (WI-20261225-01) and the runner spreading (WI-20261225-02): "Pause both (Recommended)". Not a gate approval, and no effect on the 30 December release.

Later the same day: "apply for normal first"; "Chibi, big heads (Recommended)"; "Build now, merge later (Recommended)"; "Redraw from your picture (Recommended)"; "Hop and bounce (Recommended)"; "Yes, use them"; "use exactly my design". These replace "Replace everything" and "Small pilot first". The Tết outfits are resumed: "Draw all 195 now" (relayed by the New Year session).

### WI-20261225-01 pilot gate (Virgo, 2026-12-25)

Direction of the 12-character outfit pilot (3d87179b), with the coordinator's suggestions for the three choices: "Approve with those". Details in `wi-20261225-01/virgo-answers.md`. Not an accepted Brief.

After "Pause both" in WI-20261225-03, asked again here about the Tết outfits for today's 195 characters: "Draw all 195 now" (plan to be accepted first; release before Tết on 6 February 2027). The pause of the runner spreading is not changed by this.

### WI-20261225-01 G0, Brief version 1 (Virgo, 2026-12-25, AskUserQuestion, verbatim)

- D-1, hand items of WI-20261224-01: "Draw them with the outfits (Recommended)" (no new hand items on 20 January)
- D-3, the foot swirl (aura) of 21 characters: "Leave it out (Recommended)"
- Testing for the release: "Short set (Recommended)" (Virgo's exception to R-022 for this item)
- The plan: "Accept the plan (Recommended)" (boards 8, 14, 19, 25, 27 January; release 3 February with a separate yes; unapproved characters keep their kit; at least 39 approved; Eastern dragon, Qilin, Dawn rooster, Fortune cat and Muntjac may be dropped)

Not a merge or release approval; every board needs its own answer.

### WI-20261225-03 P2, P3 and G0, Normal in his chibi dark-fantasy design (Virgo, 2026-12-26)

Asked "Accept the plan for Normal in your design, so building can start on a separate branch?" Verbatim: "Accept the plan". It covers requirements version 17, the design spec and Brief version 1. The points named to him are in `wi-20261225-03/virgo-answers.md`, "Acceptance". Not approval of artwork, a merge or a release.

### WI-20261225-01 outfit board 1 (Virgo, 2026-12-26)

Asked "Do you approve all 39 outfits on board 1?", with the board picture (commit e8e19090), the review page and the weak spots named to him. Verbatim: "Approve all 39".

Ids: V001,V002,V004,V016,V017,V018,V029,V031,V032,V046,V049,V050,V053,V054,W079,W081,W082,W084,W085,W086,W087,W092,W097,W116,I131,I132,I133,I141,I142,I144,I145,I149,I151,I167,N171,N173,N178,N180,N187

Covers placing these 39 on the branch `feat/WI-20261225-01`. Not a merge or release approval.

### WI-20261223-02 rider eyes (Virgo, 2026-12-26)

Told that 11 of the 15 New Year riders (I131, I133, I141, I142, I149, W079, W081, W082, W084, N178, N180) lose their eyes in most frames of the 30 December version, with the picture `docs/delivery/WI-20261223-02/review/rider-eyes.png`. Asked "Should the 11 riders' eyes be fixed before the 30 December release?" Verbatim: "Fix the eyes". Only the eyes of these 11 change. The merge and the release each need their own yes.

Asked "Do you approve the fixed eyes and merging them into your local main?", with `rider-eyes-fixed.png`. Verbatim: "Approve and merge" (2026-12-26). Merged into local `main` as `d1a7972c`. Not a release approval; nothing pushed.

### WI-20261225-01 outfit board 2 (Virgo, 2026-12-26)

Asked "Do you approve the 45 outfits, with or without a clearer bánh chưng?", with the board picture, the review page, a close-up and the weak spots. Verbatim: "without a clearer bánh chưng". Read as: the 45 are approved as shown, and the shared bánh chưng drawing stays as it is on every board. The goat stays too.

Ids: W076,W077,W078,W080,W083,W088,W089,W090,W091,W093,W094,W095,W096,W098,W099,W100,W101,W102,W103,W104,W105,W106,W107,W108,W109,W110,W111,W112,W113,W114,W115,W117,W118,W119,W120,W121,W122,W123,W124,W125,W126,W127,W128,W129,W130

Covers placing these 45 on the branch `feat/WI-20261225-01`. Not a merge or release approval.

### 2026-12-26: New Year released early (WI-20261223-02)

Relayed by the MaSoi Racing session. Asked there "When should the Happy New Year theme go live?" with "Keep 30 December" and "Release it now". Verbatim: "Release it now". This covers one push of `main` (`250d4496..d1a7972c`), done the same day. It closes no launch row, and any later push of `main` needs Virgo's own yes.

### WI-20261225-01 outfit board 3 (Virgo, 2026-12-26)

Asked "Do you approve all 50 Tết outfits on board 3?", with the board picture, the animated page, two race screenshots and the weak spots (nine plain outfits, 31 small open points). Verbatim: "Approve all 50".

Ids: I134,I135,I136,I137,I138,I139,I140,I143,I146,I147,I148,I150,I152,I153,I154,I155,I156,I157,I158,I159,I160,I161,I162,I163,I164,I165,I166,I168,I169,I170,N172,N174,N175,N176,N177,N179,N181,N182,N183,N184,N185,N186,N188,N189,N190,N191,N192,N193,N194,N195

Covers placing these 50 on the branch `feat/WI-20261225-01`. Not a merge or release approval.

### WI-20261225-01 outfit board 4 (Virgo, 2026-12-26)

Asked "Do you approve all 31 Tết outfits on board 4?", with the board picture, the animated page and the weak spots (five plain outfits, 17 small open points, the wrong "Red collar" label on V008, V012 and V022). Verbatim: "Approve all 31".

Ids: V003,V005,V006,V007,V008,V009,V010,V011,V012,V013,V014,V015,V019,V020,V021,V022,V023,V024,V025,V026,V027,V028,V030,V033,V034,V035,V036,V037,V038,V039,V040

Covers placing these 31 on the branch `feat/WI-20261225-01`. Not a merge or release approval.

### WI-20261225-01 outfit board 5 (Virgo, 2026-12-26)

Asked "Do you approve all 30 Tết outfits on board 5?", with the board picture, the animated page and the weak spots (V043, V052, V059, V061, V062, V067, V071, V073 named; 14 small open points; the "Red collar" label of the blossom style). Verbatim: "Approve all 30".

Ids: V041,V042,V043,V044,V045,V047,V048,V051,V052,V055,V056,V057,V058,V059,V060,V061,V062,V063,V064,V065,V066,V067,V068,V069,V070,V071,V072,V073,V074,V075

All 195 outfits are now approved. Covers placing these 30 on the branch `feat/WI-20261225-01`. Not a merge or release approval.

### WI-20261225-01 seven board 1 outfits called faults (Virgo, 2026-12-26)

Told that a reader had called seven approved board 1 outfits faults and that he had not been told so at the approval: V004, V017, V031, I131, I133, N178, N180. Shown `wi-20261225-01/boards/board-1-seven-faults.png` with each fault. Asked "Which of the seven board 1 outfits should be redrawn?", with "Fix V004, N178, N180" and "Keep all seven" as the choices. Verbatim: "Fix V004, N178, N180".

V017, V031, I131 and I133 stay as approved, with their faults known. The three redraws need his own approval before they are placed. Not a merge or release approval.

### WI-20261225-01 redraws, speed race and merge (Virgo, 2026-12-26, about 16:25)

Virgo first set a limit: "you have maximum 30 mins next to finish this task, you are take a long time". Then three questions, shown `wi-20261225-01/boards/board-redraw.png`:

- "Do you approve the three redraws (V004, N178, N180)?", told the reader verdicts (one "clean", five "minor") and what is still visible. Verbatim: "Approve all three (Recommended)".
- "Should I run the 60-second speed race on this Mac now?", told that other work is running. Verbatim: "Run it now (Recommended)".
- "If the final checks and one more 30-second race pass, may I merge the outfits into main on this Mac today?", told that nothing goes live, that any later push of main would also release the outfits, and that nobody has independently reviewed the art tool scripts. Verbatim: "Merge today (Recommended)".

The merge depends on the checks and the race passing. Not a release approval: a push of main needs his own yes.

### 2026-12-26: Tết outfits merged into local main (WI-20261225-01)

Merged as `399b8c46` at 16:44, after the checks Virgo asked for passed. Not pushed, not live. Any push of `main` now releases the outfits and needs Virgo's own yes.

### 2026-12-26: Tết outfits released (WI-20261225-01)

Asked "When should the Tết outfits go live?" with "Release now" and "Keep 3 February". Verbatim: "Release now". This covers one push of `main` (`d1a7972c..399b8c46`), done at 16:58. Any later push of `main` needs Virgo's own yes.

### WI-20261224-01 design direction, P3 (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-directions.png` and `shots/direction-a.png`, `-b`, `-c`. Verbatim:

- Look: "C with A's fireworks (Recommended)" (red stalls with bánh chưng and bánh tét, glowing lanterns, round fireworks spread across the sky)
- Fireworks size: "Bigger (Recommended)" (radius 24 in the race and up to 40 on the podium; must still pass the flash scan)
- Night race: "Darken the track too (Recommended)" (runners and name tags keep their brightness)
- Timing: "Change both (Recommended)" (the dragon starts earlier on short races; the 4 s hold goes back to 1.5 s)

These change the accepted requirements version 16 (FR-311, FR-317, FR-319, NFR-165, NFR-172, NFR-174, NFR-175). Not an acceptance of a Brief, a merge or a release.

### WI-20261224-01 new request: Tết background for the dark blue screens (Virgo, 2026-12-26)

Verbatim: "design a new background for Tết , instead of dark blue background color only". Sent right after the direction pick. Read as: under New Year, the screens that are plain dark blue today (Podium and any others) get a Tết background. The options are shown to him in pictures before one is specified.

### WI-20261224-01 background, finish wait and dragon (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-backgrounds.png` and `shots/background-1.png`, `-2`, `-3`.

- Q-254, which Tết background (choices 1, 2, 3): "random" (typed). Read as: all three ship and the game picks one at random; this reading was told back to him.
- Q-255, may the finish wait for a running show: "Let the show finish (Recommended)"
- Q-256, the dragon on a 30 s clock: "Fly at the start (Recommended)"

### WI-20261224-01 new request: the victory stand (Virgo, 2026-12-26)

Verbatim: "redesign Victory podium / Victory stand". Read as: the three plain blocks on the Podium screen become a real drawn stand, under Happy New Year in this item. Options in pictures come first. Whether Normal and Christmas get one too is asked with the pictures.

### WI-20261224-01 new request: glass panels and moving backgrounds (Virgo, 2026-12-26)

Verbatim: "and the others, can apply glass or a small transparent, so that I can see the background with background animation". Read as: the other panels on the Tết screens (the results list, the rules card, the cancelled notice, place blocks 2 and 3, buttons where it works) become glass or slightly see-through, and the Tết background behind them moves gently. Told back to him; shown in pictures and a moving preview first.

### WI-20261224-01 victory stand picks (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-stand.png` and `shots/stand-1.png`, `-2`, `-3`. Verbatim:

- Q-257, which stand: "Random, all three" (New Year: the game picks one for each race, like the backgrounds)
- Q-258, the other themes: "All three themes" (Normal gets the plain version, and a Christmas stand is designed as well). This is his decision to change the live Normal and Christmas Podium (rule R-025).
- Second and third place: "Yes, let them celebrate (Recommended)"

### WI-20261224-01 glass, movement, final art and tests (Virgo, 2026-12-26, AskUserQuestion)

Shown `design/wi-20261224-01/board-glass.png` and `preview.html` (moving). Verbatim:

- Q-259, glass: "Clearer, no blur (Recommended)"
- Movement: "Good as it is (Recommended)"
- Final art drawn by the designer's code instead of Claude Design: "Yes, the same way (Recommended)" (changes FR-322, FR-323, BR-67)
- Tests before the merge: "Short set (Recommended)" (his exception to rule R-022 for this item)

Not an acceptance of the requirements or the Brief, and not a merge or release approval.

### WI-20261224-01 Christmas victory stand (Virgo, 2026-12-26)

Shown `design/wi-20261224-01/board-stand-themes.png`. Asked "Which Christmas victory stand do you want?" Verbatim: "1. Snowy porch" (Hiên gỗ phủ tuyết).

### WI-20261224-01 G0: Brief version 1 accepted (Virgo, 2026-12-26, AskUserQuestion)

Asked "Do you accept the build plan for the fireworks and Tết suite?", told that it includes the updated requirements (16.1), the code limit of 15,360 B (about 3% above today's size) and this item before the chibi characters. Verbatim: "Accept and start (Recommended)".

Asked about the details settled for him, he ticked every option; asked again "Which of these changes do you want made?" Verbatim: "Add track décor,Night comes sooner". So:

- câu đối, firecracker strings and more mai and đào trees stand along the track (reverses ruling R3 and D-4 of the design spec);
- in a 30-second night race, full night arrives at about 60% of the course (reverses ruling R5);
- the white cards become dark glass, and the roofs' fewer fireworks stay, as designed.

Not a merge or release approval; each part still needs his approval at the suite gate.

### WI-20261224-01 speed race (Virgo, 2026-12-26)

Asked "May I run the speed race on this Mac tonight, as soon as the fixes are in?" Verbatim: "Yes, tonight".

### WI-20261224-01 suite gate (Virgo, 2026-12-26)

Shown the review page with films and pictures of all 16 parts, the five victory stands and a playable build (d316d655, then faa53eaf), the test results, the flash finding (25.02% against 24.99% in today's game, limit 25%, in one extra race; the finale adds flicker around the arch where today's game is already over the limit; "approving includes it") and what is not tested. Asked "Do you approve all 16 parts of the Tết suite?" Verbatim: "Approve all 16".

Not a merge or release approval.

### WI-20261224-01 merge into local main (Virgo, 2026-12-26)

Told the test results, that no person has read the code, that the speed was measured shortly before the last small fixes, and what is not tested. Asked "May I merge the Tết suite into main on this Mac?" Verbatim: "Merge it". Merged as `a647a12f`. Not a release approval: a push of `main` needs his own yes.

### WI-20261224-01 release (Virgo, 2026-12-26)

Asked "When should the Tết suite go live?" with "Release now" and "Not yet", and advised to try it on the event machine first. Verbatim: "Release now". This covers one push of `main` (`399b8c46..a647a12f`), done at 23:50. Any later push needs Virgo's own yes.

### Testing on the live site (Virgo, 2026-12-27)

Verbatim: "don't test on the release link". From now on no session or agent runs tests or test races on https://werewolf-racing.vercel.app; after a push only the deployment status is read.

### Commit, PR and cleanup (Virgo, 2026-12-27)

"commit all, create PR then close the done session". Then: commit "text only, remove unuse pictures, films"; the 34 missing old reports "Delete them in git too"; sessions "This one, keep the paused one (Recommended)". Done as https://github.com/virgodarth/werewolf-racing/pull/6 (not merged).
