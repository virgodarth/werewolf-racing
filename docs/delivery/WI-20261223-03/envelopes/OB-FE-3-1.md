## Stage return: WI-20261223-03/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-03-v1 · **Skill:** observer · **Observes:** FE-3.md · **Date:** 2026-12-24T14:34:14Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-01 | S1-critical | docs/delivery/WI-20261223-03/look-gate.md, lines under the title: "Unless stated otherwise they ... use the default theme (Christmas)" | False for the arena stills. The gate test opens the harness with no theme parameter, so it draws Normal (checked on arena-30-start, arena-30-finish, arena-600-finish, arena-600-blend, 10-runner still). Virgo would think he approved the Christmas arena. | State which stills are Normal and which are Christmas | AC-FE-13 |
| OB-02 | S1-critical | docs/delivery/WI-20261223-03/look-gate.md, table row arena-600-finish.png "the finish arch"; envelopes/FE-3.md, Artifacts row "arena-600-blend-s2-s3.png, ... arena-600-finish.png" ("the finish keeps its place") | arena-600-finish.png shows no finish arch and no finish line, only the lantern setting and the crowd. The claimed evidence is not in the picture. | Retake the still with the finish in view, or describe what it shows and report it | AC-FE-13 |
| OB-03 | S1-critical | docs/delivery/WI-20261223-03/perf/speed.md, title and first paragraph | No target and no result: the ±10% of R(N) limit and pass/fail are absent, and nothing says the 85%-to-finish columns are reported only. A reader can take 234.8 against 149.8 for a failure. | Open with the target, the verdict and "85% to finish: reported, not gated" | AC-FE-07 |
| OB-04 | S2-high | docs/delivery/WI-20261223-03/look-gate.md, first screen and last line "Virgo's decision: pending." | Does not say what Virgo is asked to decide, how to answer, or what waits on it (T-FE-11, merge). | Put the ask, the answer channel and what it unblocks at the top | AC-FE-13 |
| OB-05 | S2-high | docs/delivery/WI-20261223-03/look-gate.md, "git-ignored folder art/work/speed-gate/" | The folder exists only in the lane worktree (.claude/worktrees/agent-a04b09562491abcb2), not in the main checkout. A reader opening that path finds nothing. | Give the full path | AC-FE-13 |
| OB-06 | S2-high | docs/delivery/WI-20261223-03/look-gate.md, "What to look for", first bullet | Asks Virgo to judge running speed (and the text raises the zoom) from still images; none shows speed and none shows the zoom. No pointer to where either can be seen. | Say the stills cannot show it, and point to speed.md or a live run | AC-FE-13 |
| OB-07 | S2-high | docs/delivery/WI-20261223-03/look-gate.md, "What to look for", third bullet "At 30 s the Nước rút panel shows..." | Scope word lost: the Brief (header, decision 3, RK-102) says at 30 s and 60 s. 60 s is the default clock. | Restore "and 60 s" | AC-FE-13 |
| OB-08 | S2-high | docs/delivery/WI-20261223-03/perf/overlap.md, table header and first paragraph | over20Share, over50OtherFrames, leaderFollowed50Share and drawnMean are never defined, and no sentence says what changed. The file cannot be read on its own. | Define each column and add one line with the takeaway | AC-FE-10 |
| OB-09 | S2-high | docs/delivery/WI-20261223-03/perf/overlap.md, column over50OtherFrames, 30 s rows | A raw frame count at 30 s is set beside a 60 s base with twice the frames: "1777 / base 3369" reads as overlap halved, while it is 1777 of 1777 racing frames. | Show shares, or state the base's racing frames beside it | AC-FE-10 |
| OB-10 | S2-high | envelopes/FE-3.md, FE-3-01 "In the same 4 runs" against Checks run, "journey-tags seeded ×6 is FE-3-01" | 4 runs in one place, 6 failures in the other. Virgo cannot tell how many runs miss NFR-52, or whether the other 2 failed for another reason. | Make the counts agree or say what the other 2 are | AC-FE-14 |
| OB-11 | S2-high | envelopes/FE-3.md, Checks run, row "T-FE-06 whole suite" (playwright) | "20 failed", but the failures listed add up to 19 (7a 2, landscape 1, rerun passes 5, timeouts 5, journey-tags 6). One failure is unexplained. | Name the 20th failure or correct the count | AC-FE-14 |
| OB-12 | S3-medium | envelopes/FE-3.md, FE-3-01 and Open questions ("Task 6.a", "7a", "Q-16", "k = 3") | The decision asked of Virgo rests on codes the envelope does not explain. | Gloss each in a few words | AC-FE-14 |
| OB-13 | S3-medium | envelopes/FE-3.md, Artifacts rows "evidence/fe/..." | Relative path with no base; the files are in the run's inbox folder, not in the repo. | Give the base folder once | - |
| OB-14 | S3-medium | docs/delivery/WI-20261223-03/look-gate.md, whole file (RK-102, FR-241, A-727, A-730, "S2 to S3", "MIN × k", "hold=1", "viewAt") | Internal codes in a page written for Virgo's review, undefined and unlinked. | Gloss or drop them | AC-FE-13 |
| OB-15 | S3-medium | docs/delivery/WI-20261223-03/perf/speed.md, table header ("R(N)", "leader at FinalStretch (min)") | R(N) is not defined and the last column has no unit. | Define both | AC-FE-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-03-20261223T1420/OB-FE-3-1.md | doc | This envelope |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Read the envelope, look-gate.md, speed.md, overlap.md, both merge-base JSON files, the Brief (in part) | cat, grep, Read | 0 | merge-base JSON files: no finding |
| Look-gate claims against the gate test and the stills | read e2e/same-speed.spec.ts; viewed 8 of the 14 PNGs | 0 | OB-01, OB-02 |
| Screenshot folder in the main checkout | ls art/work/speed-gate | 1 | Missing there; 14 files in the lane worktree |

### Acceptance criteria status
None

### Assumptions
- The Brief was read in its header, goal, options, drivers, lanes and the grep-matched lines, not end to end.
- speed.md and overlap.md figures were not re-run.

### Open questions
- None

### Handoff notes for next lane
- OB-02 may be more than wording: at 600 s a view placed at 99% does not include the finish. The stills do not show whether the finish draws correctly in a 600 s race; check before the look gate.
