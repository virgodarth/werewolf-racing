# Test execution report — WI-20261218-01 QA

**Environment**: vite preview of production build, ec94db8, Chrome 159.0.8154.112, reference Mac · **Date**: 2026-12-19 · **Executed by**: Claude (playwright-qa-agent)

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 37 | 31 | 0 | 4 | 2 | 89% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | Baseline recorded, journey folder untouched | P1 | ✅ Pass |  |
| TC-02 | Hide/show/blur/focus reach Phaser | P1 | ✅ Pass |  |
| TC-03 | Pin and types | P1 | ✅ Pass |  |
| TC-04 | Host handlers survive | P1 | ✅ Pass |  |
| TC-05 | Shapes as chosen (b) | P1 | ✅ Pass |  |
| TC-06 | JS budget | P1 | ✅ Pass |  |
| TC-07 | Not worse | P1 | ✅ Pass |  |
| TC-08 | Whole suite and guards | P1 | ✅ Pass |  |
| TC-09 | Docs name 4.3.0 | P1 | ⛔ Blocked |  |
| TC-Q01 | setActive(false) adds 0 draws | P1 | ✅ Pass |  |
| TC-Q02 | counters start 0, end exactly 1 | P1 | ✅ Pass |  |
| TC-Q03 | 0 page errors | P1 | ✅ Pass |  |
| TC-Q04 | overrides removed, real hidden=false | P1 | ✅ Pass |  |
| TC-Q08 | handler identity after remount | P1 | ✅ Pass |  |
| TC-Q28 | storage empty | P1 | ✅ Pass |  |
| TC-Q24 | WEBGL_UNAVAILABLE unchanged | P1 | ✅ Pass |  |
| TC-Q05 | lockfile only phaser entries | P1 | ✅ Pass |  |
| TC-Q06 | exact pin | P1 | ✅ Pass |  |
| TC-Q07 | no escape hatch | P1 | ✅ Pass |  |
| TC-Q09 | bundle grep | P1 | ✅ Pass |  |
| TC-Q10 | two levers present | P1 | ✅ Pass |  |
| TC-Q11 | views stable | P1 | ✅ Pass |  |
| TC-Q12 | bar rect in shot | P1 | ✅ Pass |  |
| TC-Q13 | held-view settings | P1 | ✅ Pass |  |
| TC-Q14 | budget spec reads 8c2f911 json | P1 | ✅ Pass |  |
| TC-Q15 | gz JS | P1 | ✅ Pass |  |
| TC-Q17 | report rows | P1 | ✅ Pass |  |
| TC-Q19 | A-460 | P1 | ✅ Pass |  |
| TC-Q20 | A-461 | P1 | ✅ Pass |  |
| TC-Q21 | A-462 | P1 | ✅ Pass |  |
| TC-Q22 | engine/app unchanged | P1 | ✅ Pass |  |
| TC-Q23 | audit_project | P1 | ✅ Pass |  |
| TC-Q16 | baseline re-run if sitting differs | P1 | ⏸ Not run |  |
| TC-Q18 | FAIL handling | P1 | ⏸ Not run |  |
| TC-Q25 | README 4.2.1 | P1 | ⛔ Blocked |  |
| TC-Q26 | event laptop tab switch | P1 | ⛔ Blocked |  |
| TC-Q27 | visual 4x look | P1 | ⛔ Blocked |  |

### TC-09 — Docs name 4.3.0 (⛔ Blocked)

Preconditions: head ec94db8, vite preview production build, Chrome 159 on the reference Mac

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | checks on DC branch e7972f3 via git show (DC lane not merged into ec94db8) | as in test-cases.md | README no 4.2.1, 4.3.0 in README/CLAUDE/context-scan, ADR-001 cites WI. doc_audit.py not run (tool path not given). On ec94db8 itself docs still say 4.2.1 | ⛔ Blocked |  |

Notes: partial: DC branch only

### TC-Q16 — baseline re-run if sitting differs (⏸ Not run)

Preconditions: head ec94db8, vite preview production build, Chrome 159 on the reference Mac

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | - | as in test-cases.md | n/a: same Chrome and boot time | ↷ Skipped |  |

### TC-Q18 — FAIL handling (⏸ Not run)

Preconditions: head ec94db8, vite preview production build, Chrome 159 on the reference Mac

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | - | as in test-cases.md | n/a: verdict PASS | ↷ Skipped |  |

### TC-Q25 — README 4.2.1 (⛔ Blocked)

Preconditions: head ec94db8, vite preview production build, Chrome 159 on the reference Mac

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | - | as in test-cases.md | On ec94db8 README line 34 still says 4.2.1 (DC lane unmerged); on DC e7972f3 none | ⛔ Blocked |  |

### TC-Q26 — event laptop tab switch (⛔ Blocked)

Preconditions: head ec94db8, vite preview production build, Chrome 159 on the reference Mac

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | - | as in test-cases.md | not run: post-merge launch check | ⛔ Blocked |  |

### TC-Q27 — visual 4x look (⛔ Blocked)

Preconditions: head ec94db8, vite preview production build, Chrome 159 on the reference Mac

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | - | as in test-cases.md | not run by eye: 0 differing pixels stands in | ⛔ Blocked |  |

## Passed cases — evidence

- TC-01 Baseline recorded, journey folder untouched
- TC-02 Hide/show/blur/focus reach Phaser
- TC-03 Pin and types
- TC-04 Host handlers survive
- TC-05 Shapes as chosen (b)
- TC-06 JS budget
- TC-07 Not worse
- TC-08 Whole suite and guards
- TC-Q01 setActive(false) adds 0 draws
- TC-Q02 counters start 0, end exactly 1
- TC-Q03 0 page errors
- TC-Q04 overrides removed, real hidden=false
- TC-Q08 handler identity after remount
- TC-Q28 storage empty
- TC-Q24 WEBGL_UNAVAILABLE unchanged
- TC-Q05 lockfile only phaser entries
- TC-Q06 exact pin
- TC-Q07 no escape hatch
- TC-Q09 bundle grep
- TC-Q10 two levers present
- TC-Q11 views stable
- TC-Q12 bar rect in shot
- TC-Q13 held-view settings
- TC-Q14 budget spec reads 8c2f911 json
- TC-Q15 gz JS
- TC-Q17 report rows
- TC-Q19 A-460
- TC-Q20 A-461
- TC-Q21 A-462
- TC-Q22 engine/app unchanged
- TC-Q23 audit_project
