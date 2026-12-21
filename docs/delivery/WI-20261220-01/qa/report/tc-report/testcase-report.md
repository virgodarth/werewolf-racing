# Test execution report — WI-20261220-01 QA non-browser cases

**Environment**: d06c358, macOS, local build · **Date**: 2026-12-21 · **Executed by**: —

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 10 | 8 | 0 | 0 | 2 | 100% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | Folder rules on fixture entries |  | ✅ Pass |  |
| TC-02 | Build ship list, oversize stop, ASCII ship name |  | ✅ Pass |  |
| TC-06 | Budget and levels |  | ✅ Pass |  |
| TC-07 | Race identical with any track |  | ✅ Pass |  |
| TC-Q06 | 4 MiB boundary at build |  | ✅ Pass |  |
| TC-Q07 | No-Latin name stops build |  | ✅ Pass |  |
| TC-Q08 | Ship-name clash at build |  | ✅ Pass |  |
| TC-Q10 | Unknown tune refused |  | ✅ Pass |  |
| TC-Q04 | Empty state: no extra file, seven tracks |  | ⏸ Not run |  |
| TC-Q05 | Empty state: no North Pole GP, six tracks |  | ⏸ Not run |  |

### TC-Q04 — Empty state: no extra file, seven tracks (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | rebuild with files removed, preview | 7 / 6 options |  | ⏸ Not run |  |

### TC-Q05 — Empty state: no North Pole GP, six tracks (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | rebuild with files removed, preview | 7 / 6 options |  | ⏸ Not run |  |

## Passed cases — evidence

- TC-01 Folder rules on fixture entries — `qa-TC01.log`
- TC-02 Build ship list, oversize stop, ASCII ship name — `qa-FE02.log`, `qa-FE14.log`
- TC-06 Budget and levels — `qa-affected.log`
- TC-07 Race identical with any track — `qa-TC07.log`
- TC-Q06 4 MiB boundary at build — `qa-Q06a.log`, `qa-Q06b.log`
- TC-Q07 No-Latin name stops build — `qa-Q07.log`
- TC-Q08 Ship-name clash at build — `qa-Q08.log`
- TC-Q10 Unknown tune refused — `qa-FE03.log`
