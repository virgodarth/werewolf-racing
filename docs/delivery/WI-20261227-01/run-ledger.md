# Run ledger: WI-20261227-01

**Run:** RUN-WI-20261227-01-20261227T0312
**Work item:** WI-20261227-01
**Brief:** SB-WI-20261227-01-v1
**Not applicable lanes:** DB,BE,WF,MO
**Reviewers:** nextjs-reviewer
**Contract:** ICD-SSA-DO v1.8
**Size:** full
**Started:** 2026-12-27T03:12Z

| Time (UTC) | Run | Step | Attempt | Verdict | S1/S2 open | Artifacts | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-27T03:12Z | RUN-WI-20261227-01-20261227T0312 | G0 | 1 | PASS | 0 | SB-WI-20261227-01-v1 | intake accepted |
| 2026-12-27T03:12Z | RUN-WI-20261227-01-20261227T0312 | FE start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-27T03:12Z | RUN-WI-20261227-01-20261227T0312 | QA start | 1 | - | - | - | started model=opus effort=medium |
| 2026-12-27T03:18Z | RUN-WI-20261227-01-20261227T0312 | Ruling | - | - | - | - | The 400 ms of FR-421 starts when the camera pan starts, not at the click; the wait of up to 250 ms for the runner's picture stays as today / why: Today's accepted pan tests measure it this way (NFR-46) / cost if wrong: The switch can take about 650 ms from the click |
| 2026-12-27T03:18Z | RUN-WI-20261227-01-20261227T0312 | Ruling | - | - | - | - | NFR-210 and NFR-211 are judged on the mean of seeds 1 to 3 / why: The accepted figures are means of three seeds / cost if wrong: A single race may be a few points over |
| 2026-12-27T03:18Z | RUN-WI-20261227-01-20261227T0312 | Ruling | - | - | - | - | AC-FE-08 is measured at 30 s with Night race off and on, with QA's spread-perf spec if tet-speed.spec.ts only runs 60 s / why: The AC fixes 30 s; the named spec runs 60 s / cost if wrong: none |
| 2026-12-27T07:51Z | RUN-WI-20261227-01-20261227T0312 | Ruling | - | - | - | - | The edge between two settings in Normal and Christmas (scenery-draw.ts, FR-91) follows the view's at, like the rest of the scenery / why: FR-91 puts it at the followed runner; the Brief's file list missed the literal 0.4 / cost if wrong: One more shared file for Virgo to read; today's view stays pixel-identical |
