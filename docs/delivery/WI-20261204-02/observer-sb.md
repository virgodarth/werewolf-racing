# Observer report: SB-WI-20261204-02-v1, Gate 2, round 1

Independent observer (fresh agent), 2026-12-09. 15 findings: 0 Critical, 7 Major, 8 Minor. Verdict: fix then ship.

| ID | Severity | Location | Problem (short) |
|---|---|---|---|
| M-01 | Major | §3 item 3; AC-FE-07 (a),(b); A-106 | Residency rule loses ADR-003's split (run strip only for top 30; idle/victory/defeat only for the ≤10 drawn); 48-strip cap and recency eviction contradict it |
| M-02 | Major | §1 vs §12 A-119 to A-122 | "Answers block G0" conflicts with "recommended values stand until Virgo answers" |
| M-03 | Major | AC-FE-02 (c) | Bad strip demotes one animation; FR-49/FR-31 demote the whole role |
| M-04 | Major | AC-FE-07 (c) vs ADR-003 | Two definitions of `popInFrames` |
| M-05 | Major | §10 last launch check vs gate decision 5 | Launch check needs a deployed harness that decision 5 makes optional |
| M-06 | Major | AC-FE-08 (d),(e),(f) | No check measures contrast, write-on-change or `lang` |
| M-07 | Major | AC-FE-01 (a) | Version pins and 1.55.1 floor have no recorded source |
| m-08..m-15 | Minor | various | 25 vs 27 MB; A-26 vs A-17 citation and gzip wording; TC-03 flag; AC-FE-06 (e) timing; trunk-path lists; undefined IDs; figure title; headline targets not on first screen |

Full text of each finding was relayed to the strategist verbatim for round 1 fixes.

## Round 2 (2026-12-09)

Round-1 items: 14 fixed, M-04 partly fixed. New: N-01 Major (idle requested on the first countdown frame and victory/defeat on the winner frame, so `popInFrames` = 0 fails every race by design); n-02 Minor (ADR-003 Consequences says "top 30", now 20).

Observer round cap reached. Orchestrator ruling for N-01: idle strips for the roles drawn at the start are requested before the countdown (at arena creation or `preloadArt`); frames within 250 ms after the winner is recorded are excluded from `popInFrames` and reported separately as `finishPlaceholderFrames` at the gate. Fix verified by the orchestrator, not by a third observer round.
