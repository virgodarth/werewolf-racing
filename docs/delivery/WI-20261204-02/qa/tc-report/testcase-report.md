# Test execution report — WI-20261204-02 QA

**Environment**: vite preview localhost:4173, headed Chrome, Apple M4 Pro · **Date**: 2026-12-09 · **Executed by**: Claude (playwright)

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 43 | 36 | 3 | 1 | 3 | 90% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | TC-01 |  | ✅ Pass |  |
| TC-02 | TC-02 |  | ✅ Pass |  |
| TC-03 | TC-03 |  | ✅ Pass |  |
| TC-04 | TC-04 |  | ✅ Pass |  |
| TC-05 | TC-05 |  | ✅ Pass |  |
| TC-06 | TC-06 |  | ✅ Pass |  |
| TC-07 | TC-07 |  | ❌ Fail |  |
| TC-08 | TC-08 |  | ✅ Pass |  |
| TC-09 | TC-09 |  | ✅ Pass |  |
| TC-10 | TC-10 |  | ✅ Pass |  |
| TC-11 | TC-11 |  | ✅ Pass |  |
| TC-12 | TC-12 |  | ✅ Pass |  |
| TC-13 | TC-13 |  | ✅ Pass |  |
| TC-14 | TC-14 |  | ✅ Pass |  |
| TC-15 | TC-15 |  | ✅ Pass |  |
| TC-16 | TC-16 |  | ✅ Pass |  |
| TC-17 | TC-17 |  | ❌ Fail |  |
| TC-18 | TC-18 |  | ❌ Fail |  |
| TC-Q01 | TC-Q01 |  | ✅ Pass |  |
| TC-Q02 | TC-Q02 |  | ✅ Pass |  |
| TC-Q03 | TC-Q03 |  | ✅ Pass |  |
| TC-Q04 | TC-Q04 |  | ✅ Pass |  |
| TC-Q05 | TC-Q05 |  | ✅ Pass |  |
| TC-Q06 | TC-Q06 |  | ✅ Pass |  |
| TC-Q07 | TC-Q07 |  | ✅ Pass |  |
| TC-Q08 | TC-Q08 |  | ✅ Pass |  |
| TC-Q09 | TC-Q09 |  | ✅ Pass |  |
| TC-Q10 | TC-Q10 |  | ✅ Pass |  |
| TC-Q11 | TC-Q11 |  | ✅ Pass |  |
| TC-Q12 | TC-Q12 |  | ✅ Pass |  |
| TC-Q13 | TC-Q13 |  | ✅ Pass |  |
| TC-Q14 | TC-Q14 |  | ✅ Pass |  |
| TC-Q15 | TC-Q15 |  | ✅ Pass |  |
| TC-Q16 | TC-Q16 |  | ✅ Pass |  |
| TC-Q17 | TC-Q17 |  | ✅ Pass |  |
| TC-Q18 | TC-Q18 |  | ✅ Pass |  |
| TC-Q19 | TC-Q19 |  | ✅ Pass |  |
| TC-Q20 | TC-Q20 |  | ✅ Pass |  |
| TC-Q21 | TC-Q21 |  | ⛔ Blocked |  |
| TC-Q22 | TC-Q22 |  | ⏸ Not run |  |
| TC-Q23 | TC-Q23 |  | ⏸ Not run |  |
| TC-Q24 | TC-Q24 |  | ⏸ Not run |  |
| TC-Q25 | TC-Q25 |  | ✅ Pass |  |

### TC-07 — TC-07 (❌ Fail)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | see test-cases.md | per test-cases.md | vitest loop+boundary 17 passed, grep exit 0, but git diff vs main on src/engine exits 1: src/engine/qa/gap.test.ts changed (FE1-01) | ❌ Fail |  |

### TC-17 — TC-17 (❌ Fail)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | see test-cases.md | per test-cases.md | 'Task 3.a gate' headings exist only in the uncommitted handoff.md of the main checkout; grep on feat branch exits 1; commit-order check impossible | ❌ Fail |  |

### TC-18 — TC-18 (❌ Fail)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | see test-cases.md | per test-cases.md | README.md has no '## Arena' (grep exit 1); design-spec.md has 0 'Erratum (2026-12' (expected 2) | ❌ Fail |  |

### TC-Q21 — TC-Q21 (⛔ Blocked)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | see test-cases.md | per test-cases.md | @axe-core/playwright is not a dependency; not added (finding F-03). Contrast covered by FE overlay spec | ⛔ Blocked |  |

### TC-Q22 — TC-Q22 (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | see test-cases.md | per test-cases.md | manual visual check not performed | ⏸ Not run |  |

### TC-Q23 — TC-Q23 (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | see test-cases.md | per test-cases.md | manual Firefox/Safari/iPhone not performed (no iPhone, Virgo 2026-12-09) | ⏸ Not run |  |

### TC-Q24 — TC-Q24 (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | see test-cases.md | per test-cases.md | manual hidden-tab check not performed | ⏸ Not run |  |

## Passed cases — evidence

- TC-01 TC-01
- TC-02 TC-02
- TC-03 TC-03
- TC-04 TC-04
- TC-05 TC-05
- TC-06 TC-06
- TC-08 TC-08
- TC-09 TC-09
- TC-10 TC-10
- TC-11 TC-11
- TC-12 TC-12
- TC-13 TC-13
- TC-14 TC-14
- TC-15 TC-15
- TC-16 TC-16
- TC-Q01 TC-Q01
- TC-Q02 TC-Q02
- TC-Q03 TC-Q03
- TC-Q04 TC-Q04
- TC-Q05 TC-Q05
- TC-Q06 TC-Q06
- TC-Q07 TC-Q07
- TC-Q08 TC-Q08
- TC-Q09 TC-Q09
- TC-Q10 TC-Q10
- TC-Q11 TC-Q11
- TC-Q12 TC-Q12
- TC-Q13 TC-Q13
- TC-Q14 TC-Q14
- TC-Q15 TC-Q15
- TC-Q16 TC-Q16
- TC-Q17 TC-Q17
- TC-Q18 TC-Q18
- TC-Q19 TC-Q19
- TC-Q20 TC-Q20
- TC-Q25 TC-Q25
