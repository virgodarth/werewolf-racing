# Test run — wi-20261218-01-qa (2026-12-18 21:41Z)

**Verdict**: PASS

**Command**: `npx playwright test --add-reporter=json e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts e2e/qa-hide-show.spec.ts e2e/qa-handlers.spec.ts e2e/arena-race-reset.spec.ts e2e/arena-cycles.spec.ts` · **Duration**: 218s · **Playwright**: None

## Preflight

| Check | Result | Detail |
|---|---|---|

## Totals

| Passed | Failed | Flaky | Skipped | Total |
|---|---|---|---|---|
| 15 | 0 | 0 | 0 | 15 |

## Slowest tests

| Test | Duration |
|---|---|
| b, c: 20 races, each stopped 2 s into RACING, on one arena and one sprite pool; heap at cycle 20 within 10% of cycle 10 | 110.2s |
| RV-FE-08: Race again with no READY frame drops the old pin, find text and announcement | 61.2s |
| TC-09 budget music: from page load to GO with Race beat, no request goes to music/ | 6.9s |
| AC-FE-02 (CH-05): hide, show, blur and focus reach Phaser; our loop keeps ticking and Phaser runs none of its own | 5.3s |
| TC-02: hide, show, blur, focus reach Phaser; its loop stays stopped; the arena keeps stepping | 5.3s |

## Category legend

- **environment** — app/browser/network/setup problem; fix the environment before judging the product.
- **test-defect** — the test itself is wrong (ambiguous locator, syntax, missing fixture).
- **product-or-assertion** — the app did not show what the test expects: likely a product bug, or an outdated expectation.
- **timeout** — something never happened in time; read the trace to decide which of the above it is.
- Categories are regex heuristics on the first error — confirm each with its trace before filing bugs.

Artifacts: `/private/tmp/claude-502/s/880246927894/scratchpad/run-rerun` (run-summary.json, results.json, runner.log); HTML report: `npx playwright show-report` if configured.
