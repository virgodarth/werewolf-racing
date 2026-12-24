# Test run — qa-4c2f8f9 (2026-12-24 06:16Z)

**Verdict**: FAIL — 1 failed

**Command**: `npx playwright test --add-reporter=json --trace=off` · **Duration**: 7463s · **Playwright**: None · **Base URL**: http://127.0.0.1:4173/

## Preflight

| Check | Result | Detail |
|---|---|---|

## Totals

| Passed | Failed | Flaky | Skipped | Total |
|---|---|---|---|---|
| 315 | 1 | 0 | 1 | 317 |

## Failures and flakes

| # | Test | Outcome | Category (heuristic) | Attempts | First error |
|---|---|---|---|---|---|
| 1 | `qa-christmas-arena.spec.ts:10` TC-01 sleigh follows the race clock only › TC-01 step 4: seeds 1 and 2 give the same sleigh box at elapsed 10 s [] | unexpected (failed on every rerun) | product-or-assertion | failed | Error: expect(received).toEqual(expected) // deep equality |

### 1. TC-01 sleigh follows the race clock only › TC-01 step 4: seeds 1 and 2 give the same sleigh box at elapsed 10 s

`qa-christmas-arena.spec.ts:10` · project `` · category **product-or-assertion**

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 2

  Object {
    "height": 44,
    "width": 188,
-   "x": 573.5250000000001,
-   "y": 50.00693755926114,
+   "x": 570.7724999999999,
+   "y": 50.0056197317473,
  }

  18 |     }
  19 |     expect(boxes[0]).not.toBeNull();
> 20 |     expect(boxes[1]).toEqual(boxes[0]);
     |                      ^
  21 |   });
  22 |
  23 |   test('TC-01 step 5: no sleigh between passes (3 s, 20 s)', async ({ page }) => {
    at /private/tmp/claude-502/s/131525403561/scratchpad/qa-4c2f8f9/e2e/qa-christmas-arena.spec.ts:20:22
```
Evidence: screenshot (retry 0): `test-results/qa-christmas-arena-TC-01-s-fd912--sleigh-box-at-elapsed-10-s/test-failed-1.png`, screenshot (retry 0): `test-results/qa-christmas-arena-TC-01-s-fd912--sleigh-box-at-elapsed-10-s/test-failed-2.png`, error-context (retry 0): `test-results/qa-christmas-arena-TC-01-s-fd912--sleigh-box-at-elapsed-10-s/error-context.md`

## Skipped

- `app-perf.spec.ts:24` TC-17 NFR-01 with sound on: 3 seeded 200-runner races at 60 s, median ≥ 55 fps and 1% low ≥ 45 fps each

## Slowest tests

| Test | Duration |
|---|---|
| TC-13, AC-FE-24 a, b, c: twenty Race again rounds, then New race from Final results and from the start line | 743.1s |
| TC-20, AC-FE-24 c: twenty stops in a row | 176.8s |
| results-decor: one aria-hidden, pointer-events-free, still layer that covers no control or text, VI and EN at 1920x1080 and 375x812 (FR-200, FR-202, FR-203) | 143.8s |
| podium-decor: one aria-hidden, pointer-events-free, still layer that covers no control or text, VI and EN at 1920x1080 and 375x812 (FR-199, FR-202, FR-203) | 143.2s |
| normal: setup, podium and results under Normal hash as at the merge base, VI and EN (reduced motion, 1920x1080) | 131.7s |

## Category legend

- **environment** — app/browser/network/setup problem; fix the environment before judging the product.
- **test-defect** — the test itself is wrong (ambiguous locator, syntax, missing fixture).
- **product-or-assertion** — the app did not show what the test expects: likely a product bug, or an outdated expectation.
- **timeout** — something never happened in time; read the trace to decide which of the above it is.
- Categories are regex heuristics on the first error — confirm each with its trace before filing bugs.

Artifacts: `/private/tmp/claude-502/s/131525403561/scratchpad/run-report` (run-summary.json, results.json, runner.log); HTML report: `npx playwright show-report` if configured.
