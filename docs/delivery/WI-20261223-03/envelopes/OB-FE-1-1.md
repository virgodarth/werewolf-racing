## Stage return: WI-20261223-03/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-03-v1 · **Skill:** observer · **Observes:** FE-1.md · **Date:** 2026-12-23T14:58:23Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-1-01 | S2-high | docs/delivery/WI-20261223-03/envelopes/FE-1.md, Handoff notes, line 87 | "Review part 1: the trunk lines are in src/engine/pacing.ts (3 code lines). Review part 2: camera.ts and journey.ts, about 60 changed lines" reads as the whole review scope. Brief "Review size" puts all of T-FE-01 to T-FE-04 in parts 1 and 2 (about 250 and 150 counted lines); the branch also changes tests and e2e scripts, including new speed.stat.test.ts (129 lines) and replay-base.test.ts (47) | Name each part's full file list, or say these are only the trunk source lines | - |
| OB-FE-1-02 | S2-high | docs/delivery/WI-20261223-03/envelopes/FE-1.md, Assumptions, line 72 (also line 76) | "The 180 hash case and the existing normal hash case both pass, which shows the arena at 60 s and 180 s is pixel-identical." The only compare run shown (line 32) sits under T-FE-01, "before any code change", at a4e8d6f; no row shows one after T-FE-02 to T-FE-04 | Cite the run and its commit, or limit the claim to a4e8d6f | AC-FE-08 |
| OB-FE-1-03 | S3-medium | docs/delivery/WI-20261223-03/envelopes/FE-1.md, Checks run, lines 33 to 35 | The Command column holds the Brief's file lists, not commands (the commands sit in Result); cells open with an unpaired backtick ("src/engine/pacing.ts` (600 in...") | Put the command in Command; fix the backticks | AC-FE-02 to AC-FE-04 |
| OB-FE-1-04 | S3-medium | docs/delivery/WI-20261223-03/envelopes/FE-1.md, Checks run, lines 36 to 42 | Seven rows for checks that did not run repeat the Brief's task table (line 37 is a full paragraph); AC status already says wave 2 is not started | One line: T-FE-05 to T-FE-11 not started, see Brief Tasks table | - |
| OB-FE-1-05 | S3-medium | docs/delivery/WI-20261223-03/envelopes/FE-1.md, lines 37 and 84 vs lines 56 and 81 | One item has two names, "v13" and "WI-20261223-01"; "v13" is not defined in the envelope | Use WI-20261223-01 throughout | - |

### Artifacts
None

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Records against envelope figures | cat of the JSON records in the FE worktree | 0 | JS 473936, CSS 8268, R(N) and after-85% means match; 7 scene hashes; seeded record has 480 keys |
| Calibration rows | grep of each row in calibrate.log against src/engine/pacing.ts | 0 | 7 of 7 rows present; log ends exit 0, 874 s |
| Branch diff | git diff --numstat 8f6256a HEAD in the FE worktree (56cce2d) | 0 | used for OB-FE-1-01 |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- The six JSON records and calibrate.log have no findings. No test or build was rerun.
