**Observer report: solution-brief.v4-draft.md — PASS**

Fresh Sonnet subagent, 2026-12-25, four rounds (round 3 a narrow check of M-02 and n-01, round 4 of the short cost run). Open in the Brief: 0 Critical, 0 Major, 0 Minor; two rows outside it are open, below. The observer read the changes from v3 and searched the unchanged text for contradictions; it did not reread the whole Brief, and ran no tests.

| ID | Severity | Status | Location | Problem | Fix applied |
|---|---|---|---|---|---|
| M-01 | Major | fixed, round 2 | §2 against AC-FE-51, 52, 56 | Unclear whether a missed target or an inconclusive cost run passes | Pass rule under "Changes in v4"; Virgo decides in the merge question whether to merge without a proven cost line |
| M-02 | Major | fixed, round 3 | AC-FE-21, TC-16, known gaps | The whole suite still played six 180 s races | AC-FE-21's command leaves out the six seeded races in `journey-tags.spec.ts`; the gap row names them |
| M-03 | Major | fixed, round 2 | AC-FE-51 | The command cannot tell a run that is not credible | FE/code writes "inconclusive" and the reason by hand |
| M-04 | Major | fixed, round 2 | First screen, §1 Version | The character cap still read "pending"; the header claimed too much | 10,000,000 B with Virgo's words; the header is limited to the listed rows |
| m-01 | Minor | fixed, round 2 | Image cap row | No 60 s limit | Added |
| m-02 | Minor | fixed, round 2 | AC-FE-56 | Where Normal was measured; the earlier acceptance was unnamed | Same commit; 81.3, 85.9 and 91.7% named |
| m-03 | Minor | fixed, round 2 | A-831, FAQ Q-23 | `gh-pages` read as the live site | The Release row calls it the separate manual route |
| m-04 | Minor | fixed, round 2 | AC-FE-55, AC-FE-61 | Loose wording on placed sets and the ears list | Reworded |
| n-01 | Minor | fixed, round 3 | T-FE-50 | Still measured Normal on `main` | Both themes at the same commit |

**Round 4, the short cost run (proposed in v4, not decided by Virgo).** The change row, DRV-04, DRV-05, AC-FE-51, T-FE-27, TC-13, L11, FAQ Q-07 and the known gaps agree. The command runs the short form for the cost run only. The observer's count from the spec: ten 60 s races and twelve 30 s races, at most 16 minutes of race clock, loading not counted.

Open outside the Brief, on `feat/WI-20261223-02-code` at b7596075:

| ID | Severity | Location | Problem | Fix |
|---|---|---|---|---|
| X-01 | Major | `e2e/app-perf.spec.ts`, cost section text | It always writes "seeds 1 to 3", so a run on seed 1 would claim three seeds | Print the seeds that ran, before the final run |
| X-02 | Major | `perf/animation-cost.md`, "How far to trust these figures" | "Virgo agreed to the short run" has no matching words in `handoff.md` | Remove it, or quote his words |
