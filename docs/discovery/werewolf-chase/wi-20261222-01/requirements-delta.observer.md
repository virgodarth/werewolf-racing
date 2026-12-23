**Observer report: requirements-delta.md — FAIL**

**Observer report: requirements-delta.md, Gate 2, round 1** · 9 findings: 2 Critical, 4 Major, 3 Minor · Verdict: fix then ship · Observer: fresh subagent (Sonnet), 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | §1 Targets "at most 4 MB"; NFR-77; FR-178; A-543 | R4, S2 | The cap cannot be met. A theme set has the same files as a normal set (rig, anim, 4 WebP, 4 PNG, provenance). The normal sets total 6,362,181 bytes (PNG 2.59 MB, anim 1.81 MB, WebP 1.03 MB, rig 0.66 MB, provenance 0.28 MB), and all of `public/` ships. NFR-77 counts only WebP and PNG (3.6 MB). | Raise the cap to what the file shape needs, or keep rig, anim and PNG out of `public/`. |
| C-02 | Critical | §3; FR-173 "WHEN a race is dealt"; §1; NFR-78 | S2, F3 | The app preloads all 195 roles' strips at page load, not at deal time (`src/app/shell.ts:503`, `preload(r.roles)`, A-68). With Christmas as default, picking Normal later means a second full load. NFR-78's per-deal count is false against the current design, and NFR-17 under a switched theme is unaddressed. | State the preload in As-is; say when theme strips load; restate FR-173, NFR-78 and the Targets line. |
| M-01 | Major | FR-177; RK-60, RK-63; Q-129 | F5, S2 | The hat may not fit the canvas. Rows 0 to 7 must be empty (`check_sprites.py` clause c). Measured tops: 11 roles already at row 8, 171 of 195 at row 16 or higher. FR-177 allows only moving and scaling the hat. | Add the headroom fact and risk; say whether a rig may be shrunk or lowered. |
| M-02 | Major | NFR-76; FR-181; Q-130 | R4 | NFR-76 requires `--totals` to exit 0 and also allows roles to be short; `--totals` exits 1 whenever N+M is not 195. | Per-role pass for shipped sets; `--totals` only when all 195 are present. |
| M-03 | Major | §3 row 1; FR-173; Q-126 | S2 | `overlay.ts:372` is the find-runner result list (FR-106), not a follow card. | Replace "follow card" with "find list". |
| M-04 | Major | §3 cache row; FR-175; RK-64 | S2 | A second cache is missed: arena textures keyed `roleId/anim` (`src/arena/residency.ts` `keyOf`), arena created once (`shell.ts:476`). | Name both caches in As-is and FR-175. |
| m-01 | Minor | §8 Q-125 to Q-130 | B5 | Six questions, above five; Q-127 does not change the outcome. | Make Q-127 an assumption. |
| m-02 | Minor | FR-178; §1 Cost | R2 | `code_pack.py` writes no theme id or source sha256s; the tool change is not stated. | Name the `code_pack.py` change. |
| m-03 | Minor | FR-178 vs FR-180 | R5 | No pre-gate staging folder is named. | Name `art/work/staging/`. |

**Fix first:** C-02.
**Open for the owner:** may a rig be shrunk or lowered to make room for the hat? Is a second load on theme switch acceptable?

Checked and correct: strip byte counts, the `head` group and bone in 195 of 195, 15 GiB free, commit ffc6dc5, the 75/120 split and the quoted answers. No app or test run.

## Resolution (author, after round 1)

| ID | Fixed how |
|---|---|
| C-01 | NFR-77 cap raised to 7,000,000 bytes for the whole folder (normal sets 6,362,181); per-role WebP cap kept; A-543 states the file shape |
| C-02 | §3 row for the page-load preload; FR-173 loads the picked theme's strips at page load and on a theme pick; NFR-78 restated per theme load with NFR-17's 10 s |
| M-01 | §3 headroom row; FR-177 allows lowering or scaling the rig down to at most 90% with feet on y = 120; RK-63 and Q-129 cover it |
| M-02 | NFR-76: per-role `check_sprites.py` exit 0 on shipped sets; `--totals` only when all 195 are present |
| M-03 | "follow card" replaced by "find list" in §3, FR-173, Q-126 |
| M-04 | §3 and FR-175 name both caches |
| m-01 | Q-127 became A-549; five questions remain |
| m-02 | FR-178 names the `code_pack.py` change; Cost line updated |
| m-03 | FR-180 names `art/work/staging/christmas/` |
