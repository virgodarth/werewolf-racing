# Test run — wt21-qa (2026-12-21 09:47Z)

**Verdict**: FAIL — 4 failed

**Command**: `npx playwright test --add-reporter=json --trace=off` · **Duration**: 7434s · **Playwright**: None · **Base URL**: http://127.0.0.1:4174/werewolf-racing/

## Preflight

| Check | Result | Detail |
|---|---|---|

## Totals

| Passed | Failed | Flaky | Skipped | Total |
|---|---|---|---|---|
| 238 | 4 | 0 | 1 | 243 |

## Failures and flakes

| # | Test | Outcome | Category (heuristic) | Attempts | First error |
|---|---|---|---|---|---|
| 1 | `arena-race-reset.spec.ts:25` RV-FE-08: Race again with no READY frame drops the old pin, find text and announcement [] | unexpected (passed on rerun → flaky) | timeout | timedOut | Test timeout of 120000ms exceeded. |
| 2 | `journey-chrome.spec.ts:123` bar a, b, c: a found runner: crown label above, "[triangle] {n}" below, neither over the other or the count (en) [] | unexpected (passed on rerun → flaky) | timeout | timedOut | Test timeout of 120000ms exceeded. |
| 3 | `journey-chrome.spec.ts:176` fit b: 1280x720 vi: 0 clipped new text from the start line to Finishing; numbers, bar labels and role lines ≥ 12 px, the header label ≥ 18 px [] | unexpected (passed on rerun → flaky) | timeout | timedOut | Test timeout of 150000ms exceeded. |
| 4 | `journey-chrome.spec.ts:176` fit b: 1280x720 en: 0 clipped new text from the start line to Finishing; numbers, bar labels and role lines ≥ 12 px, the header label ≥ 18 px [] | unexpected (passed on rerun → flaky) | timeout | timedOut | Test timeout of 150000ms exceeded. |

### 1. RV-FE-08: Race again with no READY frame drops the old pin, find text and announcement

`arena-race-reset.spec.ts:25` · project `` · category **timeout**

```text
Test timeout of 120000ms exceeded.
```
Evidence: screenshot (retry 0): `test-results/arena-race-reset-RV-FE-08--e068b--find-text-and-announcement/test-failed-1.png`, error-context (retry 0): `test-results/arena-race-reset-RV-FE-08--e068b--find-text-and-announcement/error-context.md`

### 2. bar a, b, c: a found runner: crown label above, "[triangle] {n}" below, neither over the other or the count (en)

`journey-chrome.spec.ts:123` · project `` · category **timeout**

```text
Test timeout of 120000ms exceeded.
```
Evidence: screenshot (retry 0): `test-results/journey-chrome-bar-a-b-c-a-f854e--the-other-or-the-count-en-/test-failed-1.png`, error-context (retry 0): `test-results/journey-chrome-bar-a-b-c-a-f854e--the-other-or-the-count-en-/error-context.md`

### 3. fit b: 1280x720 vi: 0 clipped new text from the start line to Finishing; numbers, bar labels and role lines ≥ 12 px, the header label ≥ 18 px

`journey-chrome.spec.ts:176` · project `` · category **timeout**

```text
Test timeout of 150000ms exceeded.
```
Evidence: screenshot (retry 0): `test-results/journey-chrome-fit-b-1280x-57013-px-the-header-label-≥-18-px/test-failed-1.png`, error-context (retry 0): `test-results/journey-chrome-fit-b-1280x-57013-px-the-header-label-≥-18-px/error-context.md`

### 4. fit b: 1280x720 en: 0 clipped new text from the start line to Finishing; numbers, bar labels and role lines ≥ 12 px, the header label ≥ 18 px

`journey-chrome.spec.ts:176` · project `` · category **timeout**

```text
Test timeout of 150000ms exceeded.
```
Evidence: screenshot (retry 0): `test-results/journey-chrome-fit-b-1280x-88cbe-px-the-header-label-≥-18-px/test-failed-1.png`, error-context (retry 0): `test-results/journey-chrome-fit-b-1280x-88cbe-px-the-header-label-≥-18-px/error-context.md`

## Skipped

- `app-perf.spec.ts:17` TC-17 NFR-01 with sound on: 3 seeded 200-runner races at 60 s, median ≥ 55 fps and 1% low ≥ 45 fps each

## Slowest tests

| Test | Duration |
|---|---|
| fit b: 1280x720 vi: 0 clipped new text from the start line to Finishing; numbers, bar labels and role lines ≥ 12 px, the header label ≥ 18 px | 1082.3s |
| fit b: 1280x720 en: 0 clipped new text from the start line to Finishing; numbers, bar labels and role lines ≥ 12 px, the header label ≥ 18 px | 779.2s |
| TC-13, AC-FE-24 a, b, c: twenty Race again rounds, then New race from Final results and from the start line | 751.8s |
| bar a, b, c: a found runner: crown label above, "[triangle] {n}" below, neither over the other or the count (en) | 259.8s |
| TC-20, AC-FE-24 c: twenty stops in a row | 173.8s |

## Category legend

- **environment** — app/browser/network/setup problem; fix the environment before judging the product.
- **test-defect** — the test itself is wrong (ambiguous locator, syntax, missing fixture).
- **product-or-assertion** — the app did not show what the test expects: likely a product bug, or an outdated expectation.
- **timeout** — something never happened in time; read the trace to decide which of the above it is.
- Categories are regex heuristics on the first error — confirm each with its trace before filing bugs.

Artifacts: `/private/tmp/claude-502/s/052117256537/scratchpad/wt21-qa/run-report` (run-summary.json, results.json, runner.log); HTML report: `npx playwright show-report` if configured.
