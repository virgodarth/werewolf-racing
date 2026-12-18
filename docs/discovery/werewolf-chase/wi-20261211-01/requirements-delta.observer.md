**Observer report: requirements-delta.md (Requirements version 7 delta, WI-20261211-01), Gate 2, round 3 (confirmation)** · 3 findings: 0 Critical, 0 Major, 3 Minor · Verdict: ship

r2 N-01 is resolved. Checked against `feat/WI-20261210-01-fe` (head `7ab0a87`, `git show`, read-only):
- A-331 and the § 2 intro now name `7ab0a87` and describe `2e2db74` (V-01, V-03) and `7ab0a87` (V-02) correctly. Both commit messages and file lists match: V-02 touches only `race-layout.spec.ts` and `arena.css`, and V-01/V-03 touch `board.ts`, `overlay.ts`, `progress.ts` and `handoff.md`.
- Row 41 "Fixed rows, crossfade" exists in the branch `handoff.md`. `barLabelLefts` exists in `progress.ts`.
- `camera.ts` and `tags.ts` are not in either fix-round commit, so "unchanged by the fix round" holds.
- FR-102, A-342, NG-24, RK-25 and the § 8 WI-20261210-01 row are restated as changes on top of V-03, with no row-41 to-dos left.
- Constants cited all match the branch: `FOLLOW_AT` 0.4, `PAN_MS` 400, `SPAN_EASE_MS` 600, `MIN_SPAN` and `MIN_SPAN_FINAL`, `CUT_MS` 3000, `MAX_MATCHES` 10, `TAG_CAP` 50, the `PARALLAX_*` values, `SCENERY_TEXTURE_BYTES` 0, `crossedAtMs` in `engine/types.ts`, `timeText` in `results-text.ts`, the ring ellipse at `arena.ts:597-601`, `game.ts:253` and `harness.ts:92`.
- Arithmetic agrees: 90% of 120.5 and 96.2 gives 108 and 86; 54.4 + 6 = 60.4 gives 3.6 and 1.6 MB headroom; the 12 Task 7.a races are 3 × 2 presets × 2 follow modes.

No new Critical or Major issue found.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| N-01 | Minor | Header line "2026-12-11"; § 2 intro; A-331 | R4 | The document is dated 2026-12-11 but its baseline `7ab0a87` is dated 2026-12-15 in git, so the date and the baseline disagree | Update the date to the revision date, or add a "revised" date |
| N-02 | Minor | § 1 "Virgo decides four things (none stops P2)" against § 6 (Q-40 to Q-46, six open questions) | F1, F3 | The first screen lists four decisions; § 6 has six open questions (Q-42, Q-43 and Q-44 are not named) and says each has a recommended answer. A reader who stops at § 1 will not know Q-42 (art route) or Q-44 (runner number) are open | Say "four that matter most; Q-42 to Q-44 have recommended answers in § 6", or list all six |
| N-03 | Minor | § 1 "Retroactive frame" closing parenthesis ("Stage reached: 5" above means...); A-330 | S3 | The document explains its own header and states tooling fallback (CodeGraph unavailable); both are notes about the document and the process, not the requirements | Delete the parenthesis; move A-330 to the ledger or drop it |

**Fix first:** none required to ship; N-02 is the one a first-screen reader would notice.
**Open for the owner:** Virgo: Q-40 (WI-05 first), Q-45 (persistent follow, confetti may stay off screen) and Q-46 (read-only crossing time in the engine snapshot) remain the decisions that change other work. Virgo with the fix-round owner: confirm no fix-round commits land after `7ab0a87` before the Brief is re-based (RK-25 already states this).
