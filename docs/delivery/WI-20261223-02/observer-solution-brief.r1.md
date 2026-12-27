**Observer report: solution-brief.md — PASS**

Gate 2, two rounds (the limit), observer run as a fresh subagent each round on `observer_brief.py --type brief` output. Round 1: 5 Critical, 9 Major, 4 Minor, FAIL. Round 2: 0 Critical, 6 Major, 1 Minor, FAIL. Every round 2 row was then fixed by the strategist; **the fixes after round 2 were not re-observed** (two-round limit), so PASS here means no row is left open, not a third independent read. `check_artifacts.py` reports 0 errors after the last edit.

## Round 1 (all fixed before round 2; round 2 confirmed all but C-02 default case, M-06 and M-09, carried below)

| ID | Severity | Finding (short) | Resolution |
|---|---|---|---|
| C-01 | Critical | AC-FE-03's `Date` grep matches `src/engine/test-support/lexer.ts` | grep excludes `src/engine/test-support` |
| C-02 | Critical | `e2e/app-setup.spec.ts` asserts two theme labels; unowned | owned by FE/code, T-FE-02 and T-FE-03; Q-08 |
| C-03 | Critical | ACs need version 13's `parts` before it merges | provisional `nightParts` (A-713); `?parts=`, greeting and banner keep-out clauses moved to T-FE-12 |
| C-04 | Critical | slip rule started 27 Dec, delta says 24 Dec | 24 Dec rule, Virgo told at the next gate |
| C-05 | Critical | counted lines total 2,400 vs parts summing 3,040 | about 3,000 in §1 and §3 |
| M-01 | Major | AC-FE-35/36 commands miss checks | `--check-sheets`, `--check-kits`, `--check-mounts`, `--expect outfits`, `--totals` added |
| M-02 | Major | M1 run lacks `PILOT_DIR`, fill order | added |
| M-03 | Major | FE/code file list incomplete | `decor.ts`, `seam.test.ts`, `scene-hash.ts`, `screen-hash.ts` added |
| M-04 | Major | cut step 1 has no field | `fireworksSparse` in the entry and §6 |
| M-05 | Major | outfit roles, families, FR-214 not stated | "Art inputs" line in §5 |
| M-06 | Major | no gate for outfits before M1 | M1 carries the 4 pilot outfits only (A-710) |
| M-07 | Major | conflict mitigation contradicted T-FE-02/03 | mitigation restated |
| M-08 | Major | 27 to 29 Dec default missing | in §1 Increments and Exposure steps |
| M-09 | Major | prose over budget | trimmed |
| m-01 to m-04 | Minor | M1/INC-1 naming; gate pack count; T-FE-10/T-FE-34 order; long sentence | defined; stills and frames counted apart; order stated; split |

## Round 2

| ID | Severity | Finding (short) | Resolution |
|---|---|---|---|
| C-01 | Major | `app-setup.spec.ts` theme (a) fails at `E2E_TODAY` 2027-01-10 | its default case sets its own date (T-FE-03, Q-08) |
| C-02 | Major | ledger record, pilot sets and pilot figures cross branches | ledger via `--git-common-dir`, file committed on both branches; `PILOT_DIR` absolute path to the art worktree; pilot report links the code branch's figures (Q-12) |
| C-03 | Major | `theme-suite.spec.ts` runs Christmas only | New Year `visibility` case in `theme-newyear.spec.ts`, report `perf/greeting-visibility.md` |
| C-04 | Major | design spec's theme-attribute CSS would break NFR-112 | §8 override: screen colours from the entry as a CSS variable |
| C-05 | Major | schedule lets only pilot outfits reach M1 | stated: M1 carries the 4 pilot outfits (§1, T-FE-37, A-710) |
| C-07 | Major | prose over 1,200 | trimmed (header, goal, rollout, IDs line) |
| C-06 | Minor | fairness date axis meaningless on the harness | axis is now season row present or absent; the date rule is AC-FE-03 |
