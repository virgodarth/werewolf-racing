# Observer report: SB-WI-20261221-01-v1, RR-WI-20261221-01-r1 and ADR-010, Gate 2 round 2 (final)

**Observer:** fresh subagents, as round 1 · **Date:** 2026-12-21

| Document | Findings | Verdict | Resolution |
|---|---|---|---|
| Brief | 0 Critical, 2 Major, 6 Minor | fix then ship | N-01 fixed: T-FE-05 now edits `seam.test.ts`'s file list, so its proving command can pass. N-02 fixed: AC-FE-09 (c), A-509 and the RV row agree that no cut arrives while hidden and nothing is stopped on return. N-03 to N-08 fixed (Q-04 lists the T-FE-05 to T-FE-06 specs; the 513-line ruling cites `WI-20261220-01/run-ledger.md`; the kill switch follows the README's `gh-pages` revert; A-508 states the narrowing of FR-149 for a pick before the first tap; §12 order; OPT-3 loop-gap claim removed, 300-line estimate marked judgment) |
| RR | 0 Critical, 0 Major, 3 Minor | ship | N-01 to N-03 fixed (A-509 cited for the hidden-tab claim; the three audio-payload bounds named as one measure; CH-01 sentence rewritten) |
| ADR-010 | 0 Critical, 1 Major, 4 Minor | fix then ship | C-01 fixed (14 cue IDs, every one rendered from code); C-02 to C-05 fixed (four parts "recommended"; DRV-03 carries the re-measure and A-507; R-024 path and GO/G0 defined; unsourced OPT-3 decoded-buffer claim and repeated OPT-2 bullet removed) |

**Left open:** none from the observers. Their owner questions are the G0 items of the Brief §12: the four-part review, A-507's per-file tolerance and A-509.
