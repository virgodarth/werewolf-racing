## Stage return: WI-20261218-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261218-01-v1 · **Skill:** observer · **Observes:** FE-1.md · **Date:** 2026-12-18T15:42:07Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-FE-1-01 | S2-high | envelopes/FE-1.md, Acceptance criteria status, AC-FE-04 row vs Open questions, "AC-FE-04 c, before-mount pair" | Status says "met", yet the AC's before-mount check is admitted missing (assertion dropped). A reader approving the AC would act on "met" (O2) | Mark AC-FE-04 partly met, or state c's missing half in the status cell | AC-FE-04 |
| OB-FE-1-02 | S2-high | envelopes/FE-1.md, AC-FE-05 row vs Open questions, "miterLimit: 1 is untested" | Status says "met", but Brief AC-FE-05 c says the 0 px result proves both settings took effect; the envelope says it proves only sdfShapes. Met on the pixel count, unproven on the stated purpose (O2) | Mark AC-FE-05 partly met, or say in the status cell that miterLimit is unproven | AC-FE-05 |
| OB-FE-1-03 | S2-high | envelopes/FE-1.md, Assumptions, bullet on `__arenaTest.remount()` | A departure from R-009 (a file outside the lane row, in the harness) sits among assumptions. It is not in Findings or Open questions, so no one is asked to rule on it | Move to Findings or Open questions with an owner | AC-FE-04 |
| OB-FE-1-04 | S3-medium | envelopes/FE-1.md, AC-FE-03 row | Status "not met" lists "c: typecheck is clean" then says the check fails; it is unclear which sub-item is unmet | Say a, b, c met and only the command fails, on TC-Q01 (FE-1-03) | AC-FE-03 |
| OB-FE-1-05 | S3-medium | envelopes/FE-1.md, Findings, FE-1-02 Finding cell | One cell of about 190 words restates the worst-window trace that measure-after-report.md already holds (R3) | Keep the result and the ask, refer to the report for the trace | AC-FE-07 |
| OB-FE-1-06 | S3-medium | envelopes/FE-1.md, Checks run, T-FE-03, T-FE-04, T-FE-07 and T-FE-08 rows | Commands are cut ("grep …", "…/measure.mjs", "AC-FE-08's check"), so the check cannot be re-run from the envelope (O2) | Give the full command or the Brief row it comes from | AC-FE-03, AC-FE-08 |
| OB-FE-1-07 | S3-medium | envelopes/FE-1.md, Artifacts | `pnpm-lock.yaml` appears in two rows; the code row also carries a reading list in its Note. The negative-control and miter-control evidence (48, 61, 27, 0 px) lives only in the temp inbox, outside the repo | Merge the rows; say the control folders are not committed | AC-FE-05 |
| OB-FE-1-08 | S3-medium | spike/measure-after-report.md, after the Held views table and the last lines | The verdict `NOT-WORSE: FAIL` is the last-but-one line, below a 56-frame list; the first screen shows no verdict (skim test) | Put the NOT-WORSE line under the title | AC-FE-07 |
| OB-FE-1-09 | S3-medium | spike/measure-baseline-report.md, line 5 vs measure-after-report.md, "A-463 growth" row | The baseline JS build is named `dac219a` in one report and `3b4f32c` in the other and in the envelope (R2) | Use one name, or say the two have the same code | AC-FE-06 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261218-01/envelopes/FE-1.md | doc | Observed |
| docs/delivery/WI-20261218-01/spike/measure-baseline-report.md, measure-after-report.md | doc | Observed; the .json files were spot-checked, not read in full |
| docs/delivery/WI-20261218-01/solution-brief.md | doc | Source of truth |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Numbers in FE-1-01 | KiB arithmetic on 411341, 419842 and 475554 B | 0 | +8.3, +54.4 and +62.7 KB agree with both reports |
| Numbers in FE-1-02 and FE-1-04 | python reading measure-after.json (worstMs 50 at banner 43 of 56, frame 42 of 56; longFrames 1 for 300 s search seed 1); table comparison | 0 | All agree with the envelope and the reports |
| Brief quotes (A-460 to A-463, RK-38, Q-102 c, decision 40) | grep on solution-brief.md | 0 | All agree |
| Commit count | git log 7e9c106..HEAD in the lane worktree | 0 | 8 commits, matches the envelope |
| Slop scan (S1 to S4) | read | 0 | No finding |

### Acceptance criteria status
None

### Assumptions
- None

### Open questions
- None

### Handoff notes for next lane
- None
