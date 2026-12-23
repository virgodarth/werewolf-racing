**Observer report: solution-brief.md — FAIL**

**Observer report: SB-WI-20261222-01-v1, Gate 2, round 1** · 17 findings: 4 Critical, 5 Major, 8 Minor · Verdict: FAIL (rework) · Observer: independent subagent, 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | §3 figure, §7 `setTheme` row, AC-FE-03 b, T-FE-04 | S2 | `Residency.clear()` sets `closed = true` for good and removes the placeholder textures; `update()` then returns at once, so no strip loads after the first theme pick. Pending creates of the old theme have no generation guard | Require a reusable reset in `residency.ts` that keeps the placeholder and drops old pending creates; test that strips load after a switch |
| C-02 | Critical | AC-FE-04 b, AC-FE-10, FAQ Q-09, TC-03, TC-05, L1 | S2 | The arena is WebGL without `preserveDrawingBuffer`; `canvas.toDataURL()` reads a cleared buffer, so the hash checks pass whatever is drawn | Hash a Playwright screenshot of the canvas area; assert the capture is not one flat colour |
| C-03 | Critical | TC-02; AC-FE-03 a; A-556; §7 GET row | D2, R4 | TC-02 expects an unlisted V020 to be requested and logged; AC-FE-03 a logs only listed failures, narrowing FR-174's log | List V020 for the 404 case; log unlisted roles with role and theme too |
| C-04 | Critical | AC-FE-05, AC-FE-06, AC-FE-08 b, FAQ Q-11 vs Q-13 and AC-FE-15 | D2, F3 | The ACs drop FR-187 / NFR-85 (b)'s exemption for fallen-back Normal colours; fallbacks would fail them, and Normal `flower` #FFD23F conflicts with AC-FE-06 | State the exemption per fallen-back part and what `flower` becomes |
| M-01 | Major | T-FE-05 proving command | S2 | `-g normal` also filters `journey-scenery.spec.ts`, which then runs no test | Run it as a separate command |
| M-02 | Major | AC-FE-25, T-FE-01, A-562 | S2 | `.forge/` is git-ignored, so the ledger is absent in lane worktrees | Name the main checkout's ledger path |
| M-03 | Major | AC-FE-03 d, DRV-03, §11 | D2 | NFR-78's page-load clause (NFR-17) is not measured | Add the page-load measurement |
| M-04 | Major | §1, §3 vs §5 Review size | R4 | 1,500 lines vs parts summing to about 1,730; part 2 at the limit | One figure; split part 2 |
| M-05 | Major | Whole Brief | F4 | 1,495 prose words against 1,200 | Cut repeats |
| m-01 | Minor | T-FE-04, Q-08, AC-FE-11 | R5 | Harness default theme not stated | State it |
| m-02 | Minor | T-FE-01 vs T-FE-05 | R4 | T-FE-01 uses a helper T-FE-05 creates | Have T-FE-01 create it |
| m-03 | Minor | §4, AC-FE-13 | D1 | NFR-79's phone clause absent | Add a line |
| m-04 | Minor | AC-FE-05 luminance ≤ 0.05 | S2 | Threshold unsourced | Record as an assumption |
| m-05 | Minor | §5 Schedule | R4 | Gate 1 moved from "today" (Q-128) to 23 Dec without flagging | Say so at G0 |
| m-06 | Minor | Q-02, A-561 | R5 | Shell progress of an old load can overwrite `ctx.art` | Say the shell ignores old-generation progress |
| m-07 | Minor | AC-FE-22, AC-FE-23 vs AC-FE-20 d | R2 | `--check-sheets`, `--check-hats` unspecified | Define them |
| m-08 | Minor | §10 Kill switch | S2 | Moving `isDefault` also changes two tests | Say so |

**Fix first:** C-01 and C-02.

**Open for the owner:** whether an unlisted role is logged (FR-174) or only a listed one that fails.

Checked by reading `residency.ts`, `assets.ts`, `arena.ts`, `scenery-draw.ts`, `options.ts`, parts of `shell.ts` and `harness.ts`, `journey-budget.spec.ts`, `code_pack.py`, `.gitignore`. Nothing was run.

**Strategist's disposition (not the observer's):** all 17 applied in the round 2 draft; the open point settled by keeping FR-174 as written (unlisted roles are logged too).
