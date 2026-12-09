# Test run — wi02-qa-wt (2026-12-09 10:35Z)

**Verdict**: PASS

**Command**: `npx playwright test --add-reporter=json ` · **Duration**: 360s · **Playwright**: None

## Preflight

| Check | Result | Detail |
|---|---|---|

## Totals

| Passed | Failed | Flaky | Skipped | Total |
|---|---|---|---|---|
| 30 | 0 | 0 | 0 | 30 |

## Slowest tests

| Test | Duration |
|---|---|
| b, c: 20 races, each stopped after 2 s, on one arena; heap after cycle 20 within 10% of cycle 10 | 49.6s |
| a, b, d: idle in the countdown, run while racing, then victory and defeat; onFinishShown once at +1,500 ms | 25.7s |
| TC-Q13 one runner: one plate, one row, wins | 24.4s |
| e: under prefers-reduced-motion every character holds frame 0 | 23.7s |
| e: find and Follow leader are disabled in the countdown and at the finish | 23.5s |

## Category legend

- **environment** — app/browser/network/setup problem; fix the environment before judging the product.
- **test-defect** — the test itself is wrong (ambiguous locator, syntax, missing fixture).
- **product-or-assertion** — the app did not show what the test expects: likely a product bug, or an outdated expectation.
- **timeout** — something never happened in time; read the trace to decide which of the above it is.
- Categories are regex heuristics on the first error — confirm each with its trace before filing bugs.

Artifacts: `/private/tmp/claude-502/s/481336860969/scratchpad/qa-run` (run-summary.json, results.json, runner.log); HTML report: `npx playwright show-report` if configured.
