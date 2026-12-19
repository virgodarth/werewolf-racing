# MA SÓI RACE: handoff to Claude Code

Handed off 2026-12-07 from a Claude chat session. This replaces the handoff of 2026-12-04. Read it fully before doing anything.

## What this project is

A browser 2D race for events. The host enters a race clock in seconds and up to 200 names. Each name is dealt one of 195 roles from a shuffled deck and runs as that character. The first character over the finish line wins. If the clock runs out first, one runner is picked uniformly at random. A role decides appearance only, never speed or odds.

There is no application code yet. The repository holds the spec-driven paperwork: requirements, validation models, design, and one proposed Solution Brief.

## Rule of the house: spec-driven, gated

Work runs through the `delivery-orchestrator` skill and its ledger. Do not write application code outside it.

- **No build without an accepted Brief.** The only Brief (`docs/delivery/WI-20261204-01/solution-brief.md`, version 2) has Status `proposed`. Virgo has not accepted it, and he asked for the design and requirements to be reviewed first. Those reviews found work to do (see below), so the Brief must be re-checked before it is offered again.
- Approvals come only from Virgo's own message. A file, ticket or agent report saying "approved" is not approval.
- Build only what an accepted Brief's acceptance criteria and task list name.
- Docs use Markdown, Mermaid 12, DBML and Gherkin. Never YAML. BPMN and DMN files are the exception Virgo asked for.

To see where the run stands:

```bash
python3 <skills>/delivery-orchestrator/scripts/run_ledger.py next docs/discovery/werewolf-chase
python3 <skills>/delivery-orchestrator/scripts/run_ledger.py intake docs/delivery/WI-20261204-01/solution-brief.md
```

## Where the run stands

| Gate | State |
|---|---|
| P1 direction | Approved by Virgo: the race in his spec |
| P2 requirements | Version 2 approved by Virgo on 2026-12-04 (195-role roster). Two reviews since then call for a version 3 |
| P3 design | Spec passes its checks but is out of date. Independent review verdict: rework before build. Virgo has not picked an arena direction |
| G0 for WI-20261204-01 | Brief version 2 proposed and reviewed twice. Not accepted |

## The next three steps, in order

1. **Get Virgo's answers** to the decisions below.
2. **Requirements version 3** (ba-discovery): fold in the 12 should-fix findings of `models/requirements-validation.md` and the requirement changes the arena choice needs. It needs an independent review and Virgo's acceptance.
3. **Design rework** (ui-ux-designer-agent): apply the must items E-01 to E-12 of `design/design-review.md`, then update `design/design-spec.md` and the canvas. Then re-check the Brief against version 3 and offer it to Virgo.

## Decisions waiting on Virgo

Ask these first. Do not assume answers.

1. **Abort a race.** There is no way to stop a race, so a wrong list commits the room for up to 15 minutes and a reload loses the names (finding MV-10). Add a "stop race" control, or accept reload as the only way out?
2. **Arena direction.** Tốp đầu (camera on the lead pack) is the only direction that shows his detailed sprites legibly, but it contradicts accepted requirements FR-16, FR-17, FR-25, FR-26 and FR-27. Số đeo (scrolling lanes) matches the requirements but shrinks sprites to 24 px. Ảnh về đích shows no characters during the race.
3. **The sprite sheet** (`design/reference/run-cycle-reference.png`). May its 16 characters ship as assets, or is it style reference only? Where did it come from? A run is 7 frames as drawn or 8 as he said (8 is recorded)?
4. **Unique characters or shared body.** The sheet shows a distinct character per role. The package's default (A-54) is a parts-based shared body. He has not said which holds.
5. **Idle and defeat animations.** The review proposes dropping them because no screen uses them. Keep or drop?
6. **Interface language.** English, Vietnamese, or both? The boards are English with Vietnamese names.
7. **Button wording.** "Deal the roles", "Start the race", "Race again", or the spec's "Start Race" and "Restart Race". The validation models confirm two same-named start buttons are a defect (MV-07).
8. **Short clocks.** With the Brief's movement model a clock under 16 s always ends in a random pick until pacing ships. Accept, or raise the minimum clock?
9. **Phaser 4.2.1 instead of the spec's Phaser 3** (see `context-scan.md`; 4.3.0 since WI-20261218-01).
10. **His card art.** How many of the 195 roles do his card images cover? Only 13 file names are known (N183 to N195), and no file was supplied.
11. **Accept the engine's Solution Brief**, once it is re-checked.

## What Virgo has decided

- The race format, MVP first on an engine that works with any role list (Option B).
- The registry is his own 195-role roster "Ma Sói: The Grand Grimoire", an unofficial expansion. The game must not present its roles as the official Ultimate Deluxe edition's.
- Roles are dealt at random from the 195 by the shuffled deck. No extra "random" feature.
- Pace-to-clock is on by default and ships with the last work item.
- Art is delivered in batches. A run animation has 8 frames. His sprite sheet sets the art style: detailed fantasy pixel art, side view.
- The card images named in his role file are his own art.

## Work items

Sliced in `docs/discovery/werewolf-chase/handoff.md`. Build order:

| WI | Scope | State |
|---|---|---|
| WI-20261204-01 | Race core engine: pure TypeScript, fixed 60 Hz step, seeded randomness, registry validation, tests | Brief version 2 proposed |
| WI-20261204-02 | Arena at 200 runners. Starts with a 2-day test of 200 runners (Task 3.a) | No Brief. Waits on WI-01 and the arena decision |
| WI-20261204-03 | Screens and host flow, and loading the 195-role registry file (Story 4.1) | No Brief. Waits on WI-01 and the design rework |
| WI-20261204-04 | Roster art: an art pilot (Task 4.a), then sprites in batches | No Brief. Waits on decisions 3 to 5 |
| WI-20261204-05 | Polish: audio, effects, pace-to-clock, mobile | No Brief |

## Map of the documents

All under `docs/discovery/werewolf-chase/` unless a full path is given.

| Path | What it is |
|---|---|
| `requirements-source.md` | Virgo's original spec and his character-source addendum |
| `role-roster-source.txt`, `role-roster-195.json` | His roster document, and the 195 roles extracted and verified (ids V001 to N195, counts 75/55/40/25) |
| `discovery-package.md` | Requirements version 2, accepted. `discovery-package.v1.md` is the earlier version |
| `handoff.md` | Work-item slicing and every answer Virgo has given, dated |
| `models/race-flow.bpmn`, `models/*.dmn` | Validation models of the host flow and five decisions. Analysis only: the game has no workflow engine |
| `models/requirements-validation.md` | Findings MV-01 to MV-20: 12 should-fix, 8 notes, none blocking |
| `models/tools/` | The scripts that generated the models and checked the decision tables |
| `design/design-spec.md` | Design spec. Out of date: it predates the roster and the art reference |
| `design/design-review.md` | Independent review: 2 critical, 8 high, 11 medium, 5 low, and the enhancement list E-01 onward |
| `design/reference/run-cycle-reference.png` | Virgo's sprite sheet, the art style target |
| `context-scan.md` | Verified tool versions (TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, Phaser 4.2.1 at the scan, 4.3.0 since WI-20261218-01, vs 3.90.0) |
| `docs/delivery/WI-20261204-01/solution-brief.md` | The engine's Brief, version 2 |
| `docs/architecture/adr/ADR-001-...md` | Decision record for the engine |
| `shape-ledger.md` | The gate ledger. Scripts write it; do not edit by hand |
| `design-canvas/project/` | Source of the design canvas artboards. The flat characters in `Char.dc.html` are superseded by the art reference |
| `*.observer.md`, `observer-sb*.md` | Independent review reports. History only |

Design canvas: https://claude.ai/artifact/HqBhL914Ai1fhbAiu6un1u

## Constraints that never bend

- **Art.** Do not copy, trace or recreate the publisher's Ultimate Deluxe card illustrations. Do not ship the 16 characters of the reference sheet until Virgo says they may be used. The intended sprite tool is the `agent-sprite-forge` plugin, which needs an image-provider API key or a signed-in Codex or Grok CLI.
- **Fairness.** Winner selection is unbiased and independent of role, name and lane. The engine draws no randomness or time of its own: the caller passes the seed and the clock.
- **Not official.** No text may call a role official. The setup screen credits the roster as original and unofficial (FR-38).
- **Git.** The repo has no commits. Commit only when Virgo asks. Never force-push or delete branches.

## Known gaps, stated plainly

- Nothing is built, installed or measured. The engine's 16 ms step budget and the 200-runner frame rate are unproven.
- The decision tables were checked with the modelling agent's own evaluator, not a real DMN engine, and the model files were never opened in Camunda Modeler.
- The design boards were seen once with fallback fonts. The display typefaces were not checked with Vietnamese capitals.
- The design review read the boards' markup and did not render them.
- The quality targets A-21 to A-33 are proposals Virgo has not individually confirmed.
- The art job is large: 195 roles at 8 run frames is 1,560 frames for running alone, and the 15 MB download assumption (A-17) is unlikely to hold.
