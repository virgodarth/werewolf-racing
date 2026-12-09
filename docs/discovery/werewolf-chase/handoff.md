# Handoff: werewolf-chase (MA SÓI RACE)

Source: `discovery-package.md`, Option B (MVP first on a registry-agnostic engine), accepted by Virgo on 2026-12-04.

| Backlog item | WI | Type | WSJF | Phase | Status |
|---|---|---|---|---|---|
| Epic-1 Race core engine (Stories 1.1 to 1.5, Tasks 1.a, 1.b) | WI-20261204-01 | feature | 6.8 | shape | strategist running |
| Epic-3 Arena at 200 runners (Task 3.a first, Stories 3.1, 3.2) | WI-20261204-02 | feature | 5.2 | shape | waiting on design step and WI-01 |
| Epic-2 Screens and host flow (Stories 2.1 to 2.3, plus Story 4.1: load the 195-role registry file) | WI-20261204-03 | feature | 4.8 | shape | waiting on design step and WI-01 |
| Epic-4 Roster roles and original sprites (Task 4.a art pilot, Stories 4.2, 4.3). Story 4.1, loading the 195-role registry file, is carried by WI-20261204-03 | WI-20261204-04 | feature | 0.8 | shape | role data supplied 2026-12-04; art approach (Q-06) open |
| Epic-5 Polish: audio, effects, pacing, mobile (Stories 5.1, 5.2) | WI-20261204-05 | feature | 1.6 | shape | waiting |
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
