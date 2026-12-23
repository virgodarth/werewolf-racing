**Observer report: requirements-delta.md — PASS**

**Observer report: requirements-delta.md, Gate 2, round 8** · 3 findings: 0 Critical, 0 Major, 3 Minor · Verdict: ship · Observer: independent subagent, 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | §3 row "Palettes are one `SettingPalette` per setting"; FR-186 | R4 | The row places the fixed `road` entry with the scenery in `scenery-draw.ts` only. `src/arena/arena.ts:536` also fills the centre of the followed runner's ring with `COLOR.road`, so a build that themes only `scenery-draw.ts` leaves a brown disc on the snowy track. | Name that use in §3 and say in FR-186 whether the ring centre follows the theme. |
| m-02 | Minor | §2 "Theme list" vs FR-172, FR-186 | R2, R4 | The term's field list omits the scenery colours that FR-172 and FR-186 put in each entry. | Add them, or point the term to FR-186 without listing fields. |
| m-03 | Minor | FR-187 last sentence; NFR-85 (b) last two sentences | R3 | The fallback exemption (exempt from (b), held to the Normal tests, unchanged) is stated in full twice. | Keep it in NFR-85 (b) and have FR-187 refer to it. |

**Fix first:** m-01.

**Open for the owner:** none.

Round 7: M-01 and m-01 are fixed.

Checked against the repository: the frozen draft equals the working file; `scene.ts`, `scenery-draw.ts`, `arena.ts` drawing and reduced-motion paths, `animation.ts`, `options.ts`, `setup.ts`, `journey-contrast.test.ts`, `journey-budget.spec.ts`, and the WI-20261222-01 quotes in `handoff.md`. Not checked: no tests or build run; contrast ratios, byte totals and headroom counts not recomputed this round.
