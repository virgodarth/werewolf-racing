# Test run — wi03-int-wt (2026-12-10 01:42Z)

**Verdict**: PASS

**Command**: `npx playwright test --add-reporter=json ` · **Duration**: 1717s · **Playwright**: 1.65.2 · **Base URL**: http://127.0.0.1:4173/

## Preflight

| Check | Result | Detail |
|---|---|---|
| Node.js ≥ 20 (24 LTS recommended) | ✅ | v26.14.0 |
| @playwright/test declared | ✅ | 1.65.2 |
| dependencies installed | ✅ | @playwright/test 1.65.2 |
| playwright config found | ✅ | playwright.config.ts |
| Chromium launches | ✅ | 159.0.8154.6 |
| base URL reachable | ⚠️ | http://127.0.0.1:4173/ → <urlopen error [Errno 61] Connection refused> (config has webServer — it may start the app) |

## Totals

| Passed | Failed | Flaky | Skipped | Total |
|---|---|---|---|---|
| 89 | 0 | 0 | 0 | 89 |

## Slowest tests

| Test | Duration |
|---|---|
| TC-13: twenty Race again rounds, then New race from the celebration and from READY | 505.4s |
| TC-14: a debug seed replays the session across page loads | 149.2s |
| TC-20: twenty stops in a row | 128.4s |
| b, c: 20 races, each stopped 2 s into RACING, on one arena and one sprite pool; heap at cycle 20 within 10% of cycle 10 | 110.0s |
| TC-15: switch the language on every screen at 1280x720 | 29.6s |

## Category legend

- **environment** — app/browser/network/setup problem; fix the environment before judging the product.
- **test-defect** — the test itself is wrong (ambiguous locator, syntax, missing fixture).
- **product-or-assertion** — the app did not show what the test expects: likely a product bug, or an outdated expectation.
- **timeout** — something never happened in time; read the trace to decide which of the above it is.
- Categories are regex heuristics on the first error — confirm each with its trace before filing bugs.

Artifacts: `/private/tmp/claude-502/s/624793361261/scratchpad/wi03-int-wt/run-report` (run-summary.json, results.json, runner.log); HTML report: `npx playwright show-report` if configured.
