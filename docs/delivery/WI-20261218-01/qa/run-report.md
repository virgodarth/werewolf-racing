# Test run — wi-20261218-01-qa (2026-12-18 20:06Z)

**Verdict**: PASS

**Command**: `npx playwright test --add-reporter=json ` · **Duration**: 5413s · **Playwright**: None

## Preflight

| Check | Result | Detail |
|---|---|---|

## Totals

| Passed | Failed | Flaky | Skipped | Total |
|---|---|---|---|---|
| 237 | 0 | 0 | 1 | 238 |

## Skipped

- `app-perf.spec.ts:17` TC-17 NFR-01 with sound on: 3 seeded 200-runner races at 60 s, median ≥ 55 fps and 1% low ≥ 45 fps each

## Slowest tests

| Test | Duration |
|---|---|
| TC-13, AC-FE-24 a, b, c: twenty Race again rounds, then New race from Final results and from the start line | 750.0s |
| music QA2 TC-Q28 300 s clock, Deck the Halls: C4 runs unbroken over several loops until C5 takes over at about 260 s | 266.9s |
| TC-20, AC-FE-24 c: twenty stops in a row | 170.2s |
| b, c: 20 races, each stopped 2 s into RACING, on one arena and one sprite pool; heap at cycle 20 within 10% of cycle 10 | 110.2s |
| music file (c): with the request aborted, the failure text shows and the race plays Race beat on time with the same places | 83.1s |

## Category legend

- **environment** — app/browser/network/setup problem; fix the environment before judging the product.
- **test-defect** — the test itself is wrong (ambiguous locator, syntax, missing fixture).
- **product-or-assertion** — the app did not show what the test expects: likely a product bug, or an outdated expectation.
- **timeout** — something never happened in time; read the trace to decide which of the above it is.
- Categories are regex heuristics on the first error — confirm each with its trace before filing bugs.

Artifacts: `/private/tmp/claude-502/s/880246927894/scratchpad/run-full` (run-summary.json, results.json, runner.log); HTML report: `npx playwright show-report` if configured.
