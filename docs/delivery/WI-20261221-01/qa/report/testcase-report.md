# Test execution report — WI-20261221-01 test cases not automated in the browser

**Environment**: clean worktree at 8a334a2, macOS, Node 26.14.0, pnpm 12.6.0, three files in public/music/ · **Date**: 2026-12-21 · **Executed by**: Claude (QA lane, shell)

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 6 | 3 | 1 | 1 | 1 | 60% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | Only files are tracks; an empty folder stops the build | high | ✅ Pass |  |
| TC-08 | The race is the same with any track | high | ✅ Pass |  |
| TC-09 | The whole suite and the documents | high | ❌ Fail |  |
| TC-Q15 | Unit-only branches (locked drop; status order) | medium | ✅ Pass |  |
| TC-Q14 | Empty-state variants (one file; no north-pole-gp.mp3) | medium | ⛔ Blocked |  |
| TC-Q16 | Task 8.c listening check | high | ⏸ Not run |  |

### TC-09 — The whole suite and the documents (❌ Fail)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | git diff --exit-code main -- package.json pnpm-lock.yaml src/engine src/arena; pnpm install --frozen-lockfile; pnpm typecheck; pnpm test | exit 0 each | exit 0 each; 59 files, 585 tests passed | ✅ Pass | `qa21-logs/a8/frozen.log`, `qa21-logs/a8/unit.log` |
| 2 | AC-DC-01 command | exit 0 | exit 0; doc_audit 0 error, 0 warning, 45 info | ✅ Pass | `qa21-logs/a8/dc01.log` |
| 3 | AC-DC-02 command | exit 0 | exit 0 | ✅ Pass | `qa21-logs/a8/dc02.log` |
| 4 | build and the whole e2e suite (run_suite.py) | exit 0 | run_suite.py exit 1: one pass of 243 tests, 238 passed, 4 timed out, 1 skipped; the 4 (arena-race-reset:25, journey-chrome:123, journey-chrome:176 vi and en) passed on rerun with --retries=0. Machine load average 22-26 and disk near full during the run; on 955d6d8 the same 4 passed in the first pass | ❌ Fail | `qa21-logs/a8/run-report.md` |

Notes: e2e step fails on timeouts classified as environment (load), not product: all 4 pass alone; needs one clean single-pass run

### TC-Q14 — Empty-state variants (one file; no north-pole-gp.mp3) (⛔ Blocked)

Preconditions: files moved to test-results/hold and back

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | build with only north-pole-gp.mp3 | one track North Pole GP | not run: the disk filled (139 MiB free, ENOSPC) after the suite; no room for two more builds | ⛔ Blocked | `qa21-logs/a8/q14a.log` |
| 2 | build without north-pole-gp.mp3 | Werewolf Howl, Werewolf Start; Werewolf Howl first | not run: the disk filled (139 MiB free, ENOSPC) after the suite; no room for two more builds | ⛔ Blocked | `qa21-logs/a8/q14b.log` |

Notes: Checked at build level (the plugin's music: lines and their order, which is TRACKS order; TRACKS[0] is the default per AC-FE-01 unit). The dropdown was not opened in a browser for these builds.

### TC-Q16 — Task 8.c listening check (⏸ Not run)

Preconditions: Virgo, after merge

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Virgo runs a 60 s race with the default and one with sound toggled | he hears only his music | not run: Virgo's launch check L3 (ruling G-6) | ⏸ Not run |  |

## Passed cases — evidence

- TC-01 Only files are tracks; an empty folder stops the build — `qa21-logs/a8/ac01.log`, `qa21-logs/a8/ac02.log`
- TC-08 The race is the same with any track — `qa21-logs/a8/inv1.log`
- TC-Q15 Unit-only branches (locked drop; status order) — `qa21-logs/a8/u-AC-FE-04.log`, `qa21-logs/a8/u-AC-FE-05.log`
