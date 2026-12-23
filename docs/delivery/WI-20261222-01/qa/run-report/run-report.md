# Test run — wi-20261222-01-int (2026-12-23 03:57Z)

**Verdict**: PASS

**Command**: `npx playwright test --add-reporter=json --workers=2 --trace=off` · **Duration**: 2824s · **Playwright**: None · **Base URL**: http://localhost:4173/

## Preflight

| Check | Result | Detail |
|---|---|---|

## Totals

| Passed | Failed | Flaky | Skipped | Total |
|---|---|---|---|---|
| 266 | 0 | 0 | 1 | 267 |

## Skipped

- `app-perf.spec.ts:20` TC-17 NFR-01 with sound on: 3 seeded 200-runner races at 60 s, median ≥ 55 fps and 1% low ≥ 45 fps each

## Slowest tests

| Test | Duration |
|---|---|
| TC-13, AC-FE-24 a, b, c: twenty Race again rounds, then New race from Final results and from the start line | 756.6s |
| TC-20, AC-FE-24 c: twenty stops in a row | 176.0s |
| b, c: 20 races, each stopped 2 s into RACING, on one arena and one sprite pool; heap at cycle 20 within 10% of cycle 10 | 109.9s |
| TC-10 visual twins: with sound muted every flow event shows its visual state, exactly as with sound on | 81.1s |
| TC-Q20: in the app, the same seed and names give the same finishers in the same places under Normal and Christmas | 76.5s |

## Category legend

- **environment** — app/browser/network/setup problem; fix the environment before judging the product.
- **test-defect** — the test itself is wrong (ambiguous locator, syntax, missing fixture).
- **product-or-assertion** — the app did not show what the test expects: likely a product bug, or an outdated expectation.
- **timeout** — something never happened in time; read the trace to decide which of the above it is.
- Categories are regex heuristics on the first error — confirm each with its trace before filing bugs.

Artifacts: `/private/tmp/claude-502/s/197449242056/scratchpad/qa/run-report` (run-summary.json, results.json, runner.log); HTML report: `npx playwright show-report` if configured.
