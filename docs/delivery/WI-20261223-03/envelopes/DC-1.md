## Stage return: WI-20261223-03/DC attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261223-03-v1 · **Skill:** technical-writer-agent · **Date:** 2026-12-25T12:03:00Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| DC-1-01 | S3-medium | CHANGELOG.md, "[Unreleased]" | No entry for this work item (grep for Marathon, 600 and WI-20261223-03 finds nothing). Not part of AC-DC-01; not edited because this pass is read-only. No API field was removed, so no Breaking mark | Under "### Added" insert: "- A 10-minute Marathon clock preset (600 s), the seventh button on Setup (WI-20261223-03)." Under "### Changed" insert: "- Runners cross the screen at the 180 s speed at every clock, up to the leader at 85% of the course. At the default 60 s the arena shows about 3 times as much of the track as before. The final-stretch zoom waits for the leader at 85%. Race results for a given seed are unchanged at 30 to 300 s (WI-20261223-03)." | - |
| DC-1-02 | S4-low | README.md:374, "Same speed at every clock" | "so places 1 to 3 stay in the picture" is a guarantee the code does not give: the still keeps the 180 s limits (arena.ts `frameK`), and RV-cr-4 notes an all-random still with 200 runners at 180 s can still miss one | Replace "The referee still after the race never shows less of the track than at 180 s, so places 1 to 3 stay in the picture." with "The referee still after the race never uses narrower view limits than at 180 s, so a long clock does not push places 1 to 3 out of the picture." | AC-DC-01 |
| DC-1-03 | S4-low | README.md:374, same bullet | "the share of the track in view scales by 180 divided by the clock" is exact only at 300 s and 600 s. Below 180 s `viewTarget` scales the narrowest and widest view, not the fit to the top 10 | Replace "the share of the track in view scales by 180 divided by the clock, and the engine's track stays the same." with "the narrowest and widest share of the track in view scale by 180 divided by the clock (at 300 and 600 s the fit to the top 10 scales too), and the engine's track stays the same." | AC-DC-01 |
| DC-1-04 | S4-low | README.md:408, calibration | "The build run printed the table in 476 s on that Mac" is the six-preset run; the header of src/engine/pacing.ts records 874 s for seven presets | Replace that sentence with "The run of 2026-12-23 printed the seven-preset table in 874 s." | - |
| DC-1-05 | S4-low | docs/architecture/adr/ADR-014, "Amended 2026-12-25" | The attribution (Virgo, "Yes, widen it") reads as covering the settle-distance change too; that change is a review fix (RV-fe-1-02 test in camera.test.ts), not Virgo's ruling | Replace "The camera's settle distance scales with min(k, 1)" with "Separately, as a code review fix, the camera's settle distance scales with min(k, 1)" | - |
| DC-1-06 | S4-low | docs/architecture/adr/ADR-014:68 | Extra lint, not required by AC-DC-01: doc_audit.py on this ADR exits 1 (1 warning, 8 info), the intensifier in the OPT-2 row | Replace "a truly longer world" with "a longer world" | - |
| DC-1-07 | S3-medium | rtm_gen: Brief to README.md | 66 of 67 Brief IDs UNTRACED (only AC-FE-02 traces); DANGLING AC-FE-15, AC-FE-22, NFR-01 are README references to other work items. Expected with a README as the only downstream and no TC report | None in DC; the orchestrator re-runs rtm_gen with the TC report at G4 | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| README.md @ df024454 | doc | Written by the coordinator; checked here, not edited |
| docs/architecture/adr/ADR-014-course-length-follows-clock-in-camera-span.md @ df024454 | doc | Written by the coordinator; new relative to origin/main; checked here, not edited |
| df024454 on fix/WI-20261223-03-marathon-polish | commit | The commit this pass is written against |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| T-DC-01 | README.md | 0 | df024454 |
| AC-DC-01 command | doc_audit.py README.md && grep -q 'ADR-014' README.md && grep -q 'Marathon' README.md | 0 | 0 errors, 0 warnings, 55 info |
| traceability | rtm_gen.py --upstream solution-brief.md --downstream README.md | 0 | 1 of 67 traced, 3 dangling (DC-1-07) |
| ADR link target | test -f docs/architecture/adr/ADR-014-course-length-follows-clock-in-camera-span.md | 0 | exists |
| claims against code | read options.ts, camera.ts, setup-parse.ts, the frame loop of arena.ts, harness.ts presets, journey.ts, decor.ts, scenery-draw.ts | 0 | Presets, 600 s Marathon, 510 to 570 window, 85% hold, blend cap 16%, label and snow scaling, harness clock list match; exceptions are DC-1-02 and DC-1-03 |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-DC-01 | met | Command exit 0 at df024454; README names the seven presets with Marathon as 600 s, states the same-speed rule, lists the harness clocks and links ADR-014 |

### Assumptions
- No commit: the run context makes this pass read-only, which overrides the commit step.
- Opened the Brief only through rtm_gen; no web lookup, no browser, build or test.
- One self-review pass; the independent read of this envelope belongs to the OB lane.

### Open questions
- None

### Handoff notes for next lane
- DC-1-01 to DC-1-06 carry exact replacement text; whoever may edit the branch can apply them.
- df024454 (smooth Marathon zoom, wider referee still, ADR-014, README) is not on origin/main; 17f7d59f is, and went live with PR 3 per the ledger. L5 (Virgo on the event machine) is not done.
- Release note for the event host (send once df024454 is deployed):

> New: a 10-minute race, "Marathon · 10:00"; its first finish is aimed between 510 and 570 s.
> Runners now move on screen at the 3-minute race's speed at every clock, until the leader is 85% of the way.
> At 30 s and 60 s the "Nước rút" panel can show a few seconds before the camera zooms in.
> The default 60 s race shows about three times as much of the track as before.
> In 5 and 10-minute races with few runners, some of the top 10 can be off screen; the Top 10 list still names them.
