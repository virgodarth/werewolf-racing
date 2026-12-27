## Stage return: WI-20261223-03/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-03-v1 · **Skill:** observer · **Observes:** FE-4.md · **Date:** 2026-12-25T01:23:34Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-16 | S2-high | docs/delivery/WI-20261223-03/look-gate.md, "What the stills can and cannot show", Speed bullet: "At every clock, runners cross the screen within 3.1% of the 180 s speed" | Scope lost: speed.md's 3.1% covers only the race up to the leader at 85% of the course. From 85% to the finish, speed.md shows up to 1.88 times the 180 s figure (60 s, 8 runners: 232.4 against 123.6). As written, Virgo would believe the last stretch is matched too. "1.010" and "1.001" also have no unit | Add "until the leader has covered 85% of the course", say the last 15% is not matched, and say 1.010 is a ratio to the 180 s speed | AC-FE-13 |
| OB-17 | S2-high | docs/delivery/WI-20261223-03/look-gate.md, "How the stills were taken", second bullet: "If you want those runners visible on the bar, say so in your answer" | A second decision sits in the last section, under a heading about method. The first screen asks only about the look. The page also doesn't say this departs from what Virgo accepted at G0: the Brief's accepted cost says the runners out of view "show on the progress strip", while here the crown hides the mark in about 94% of cases | Put this question beside the first one at the top, and state the difference from the accepted Brief | AC-FE-13 |
| OB-18 | S2-high | docs/delivery/WI-20261223-03/look-gate.md, "To watch it live" and "The zoom" bullets | Rest of OB-06. The page doesn't say where to watch the zoom. Its 30 s link opens the test page, which never enters the final stretch by itself (src/arena/harness.ts only exposes setFlow to tests), so neither the "Nước rút" panel nor the zoom appears there. Only the app address shows them, and the page offers it just "to start a Marathon" | Say the zoom and panel show only in the app, with a 30 s or 60 s race | AC-FE-13 |
| OB-19 | S3-medium | docs/delivery/WI-20261223-03/look-gate.md, table rows for the four blend and finish stills, "No runners" | All four stills show a name tag, "Người chạy 001 / Thị Trưởng", at the left edge with no figure beside it. The page doesn't mention it, so it looks like a defect | Say what the tag is, or report it as a defect | AC-FE-13 |
| OB-20 | S3-medium | docs/delivery/WI-20261223-03/look-gate.md, "What waits on your answer" | Names only the re-recording and the merge. Envelope FE-4 also leaves the 30 s and 600 s frame-rate runs (FE-4-02) and the name-tag decision (FE-4-01) open before the merge | Add that these are also open | AC-FE-13 |
| OB-21 | S3-medium | docs/delivery/WI-20261223-03/perf/overlap.md, "base" sentence under the takeaway | "the merge-base build" names no commit. overlap-60.json says 8f6256a, while the size records use the later merge base 0bb89f6 | Name commit 8f6256a | AC-FE-10 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-03-20261223T1420/OB-FE-4-1.md | doc | This envelope |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read the envelope, look-gate.md, speed.md, overlap.md at 54fbd1eb | cat | 0 | OB-16 to OB-18, OB-20, OB-21 |
| All 14 stills against their rows in look-gate.md | Read on each PNG in art/work/speed-gate/ of the lane worktree | 0 | Themes, clocks, finish sign and line, 3 of 10 runners in view, seven buttons on one line, and leader at 65% all match. One gap: OB-19 |
| Claims against code | read e2e/same-speed.spec.ts; grep of setFlow and FinalStretch in src/arena and src/app; BLEND in src/arena/journey.ts | 0 | 16% and 1.2% blend widths agree; OB-18 |
| "No app code changed since 2ac0f1e4" | git diff --stat 2ac0f1e4 54fbd1eb | 0 | Agrees: documents and tests only |

### Acceptance criteria status
None

### Assumptions
- The Brief was read in its header, goal, options, drivers, lanes, acceptance criteria and grep-matched lines, not end to end.
- No test, server or measurement was run. The 94% figure comes from a script the lane did not keep, so it could not be checked.

### Open questions
- None

### Handoff notes for next lane
- First-round findings closed: OB-01, OB-02, OB-03, OB-04, OB-05, OB-07, OB-08, OB-09, OB-10, OB-11, OB-12, OB-13, OB-14, OB-15.
- OB-06 is partly closed: the page now says stills show neither speed nor zoom and links speed.md and live pages. The rest is OB-18.
- OB-02's open doubt is settled: arena-600-finish.png shows the "ĐÍCH" sign and the checkered line, so the finish draws at 600 s.
- OB-10, OB-11 and OB-12 are answered in FE-4.md; FE-3.md itself was not changed.
