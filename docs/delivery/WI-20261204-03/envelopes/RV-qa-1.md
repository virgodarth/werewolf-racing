## Stage return: WI-20261204-03/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-03-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-10T00:00:00Z

Reviewed `review/qa.diff` against a1ca8c5. 2 S2 (both fixed-sleep flake sources, from the audit), 5 S3, 3 S4. Journey-suite checks: no plan files (this is a TC-driven suite, not plan-first; the audit did not raise plan-missing), no UI-created data (the host's typed names are the product input; there is no data API), no credentials, no teardown needed (no backend data, so nothing to scope to a run id), budgets match the Brief (200 ms, 3 s, 1 s, 10 s, 10% heap, 15 MB).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-QA-01 | S2-high | e2e/app-reveal.spec.ts:78 | `waitForTimeout(2_500)` then `found` still present, then absent within 1.5 s. Fixed sleep and a 3 s timer assertion tied to wall clock; flaky under SwiftShader load (the highlight may already have gone after the sleep + round trips, which fails the intermediate assertion). | Install `page.clock` before load (`page.clock.install()`), `await page.clock.fastForward(2_500)` then assert `found`, fast-forward 600 ms and assert gone. Or record highlight add/remove with a MutationObserver and assert the duration is 3 s ± tolerance. | AC-FE-04, TC-08 |
| RV-QA-02 | S2-high | e2e/app-start.spec.ts:101-103 | Ten `waitForTimeout(100)` samples to prove the victory frame stays 0. Fixed sleep; also a 1 s sample can pass by luck if the strip has not started. | Use `expect.poll`/`toHaveAttribute('data-frame','0')` after the canvas has drawn, then `await expect(canvas).not.toHaveAttribute('data-frame', /[1-7]/)` with a bounded poll, or observe attribute changes with a MutationObserver over 1 s inside one `page.evaluate`. | AC-FE-07 d, TC-22 |
| RV-QA-03 | S3-medium | e2e/app-language.spec.ts:60,67; app-setup.spec.ts:186,210 | Non-retrying assertions `expect(await locator.count()/inputValue()/innerText()).toBe(...)`. They check once and can pass or fail on a transient render. 186 (img[src=x] count 0) can pass before an injected image would appear. | `await expect(locator).toHaveCount(0)`, `toHaveValue(namesBefore)`, `toHaveText(before)`. | AC-FE-09, AC-FE-13, TC-15, TC-19, TC-23 |
| RV-QA-04 | S3-medium | e2e/app-setup.spec.ts:~196 (TC-19) | The "no name leaves the page" check filters requests for `onerror` or `An ` in the raw URL/body. A URL-encoded name (`%3Cimg`) or `An%20` passes, so the test cannot fail on the leak it names. | Assert on decoded values: `decodeURIComponent(r.url())`, and check the names `<img src=x onerror=alert(1)>` and `An` against URL, postData and headers; or assert the only requests are same-origin GETs for known assets. | AC-FE-13, TC-19 |
| RV-QA-05 | S3-medium | e2e/app-start.spec.ts:~64-72 (TC-09) | Tight wall-clock windows (t2-press in 900..1200 ms, t1-t2 in 900..1100 ms, racing in 2990..3300 ms) sampled with rAF while 200-runner WebGL runs on SwiftShader. A jank frame of over 100 ms fails the test without a product defect. | The product computes digits from `performance.now()`, so assert the digit-to-time relation (digit == ceil((t+3000-now)/1000) at every sample) rather than absolute windows, or widen the upper bounds to the Brief's tolerance and name it. | AC-FE-05 b, TC-09 |
| RV-QA-06 | S3-medium | e2e (most specs: .card, .band, .winner-name, .count, .role-name, .find-live, .rank-list, .chip ...) | Selectors are CSS classes for elements that have no role/name locator. House rule (QA G-01): role and name first, `data-testid` only where there is no accessible name. Classes tie 60+ assertions to styling names, so a CSS rename breaks the suite with no product change. Only `arena-root` uses a test id. | For the repeated ones (card, band, winner name, rank list, find live region, countdown digit) add `data-testid` in the FE and use `getByTestId`; keep roles for buttons, dialog, alert, searchbox, timer. Track as a follow-up if the FE lane is closed. | AC-FE-03, -04, -07 |
| RV-QA-07 | S3-medium | e2e/app-cycles.spec.ts:13,19-20 (TC-13) | `Đua lại` and `Dừng, không có người thắng` are clicked by `document.querySelectorAll('button').find(textContent ===)` inside `evaluate`, bypassing Playwright's actionability and role locators. If the label is missing, `find` returns undefined and the TypeError message hides which string changed. | Keep the timing but resolve the element with the role locator first: `const b = await getByRole('button',{name:'Đua lại'}).elementHandle()`, then `b.evaluate(el => { t=performance.now(); el.click(); return t; })`. | AC-FE-08, TC-13, TC-20 |
| RV-QA-08 | S4-low | e2e/app-cycles.spec.ts:62-76 (TC-20) | `heap[9]` is not asserted non-null as it is in TC-13; a Chrome without `performance.memory` fails with a matcher type error instead of a clear message. | Add `expect(heap[9]).not.toBeNull()` before the ratio check. | AC-FE-06 e |
| RV-QA-09 | S4-low | e2e/app-reveal.spec.ts:5 | The A-66 fold is reimplemented in the spec, so a bug mirrored in both passes. `foldName` is now exported from `src/arena` for this purpose. | Import `foldName` from `../src/arena` or keep the copy and add a fixed expected order of five Vietnamese names (đ, ư, ơ). | AC-FE-03 a |
| RV-QA-10 | S4-low | e2e/app-reveal.spec.ts:14-19; app-subpath.spec.ts (trailing blank line); several specs | Two cases named TC-07, three or more TC-02 and TC-03, which makes the run report and JUnit ids ambiguous; `Date.now()-opened <= 3500` stretches the 3 s budget by 500 ms. Pre-existing style, not new risk. | Suffix titles (TC-07a, TC-07b); assert 3 s with a note, or measure inside the page. | TC-02, TC-07 |

TC-Q25 rewrite (e2e/qa-harness.spec.ts:55): reviewed. The new case asserts `#app[data-roster=ok]`, one `arena-root` (test id, correct: it has no accessible name), one canvas in it, and hidden on Setup. That matches A-127 and A-130 and replaces the old assertion for a stated reason; it keeps the "app shell" intent. It does not check that the arena stays hidden through screens or that a second mount throws; those are in unit tests (AC-FE-11 a), so accepted. Pre-existing: none noted.

Config (playwright.config.ts): the second web server and SIGTERM graceful shutdown match AC-FE-14 d and T-FE-13; `--bypass-lock` is commented. Playwright starts the web servers in order, so the second never builds. TC-18 reads `dist/` relative to the cwd; fine while `pnpm e2e` runs from the repo root.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| review/qa.diff | diff | e2e/app-*.spec.ts, app-helpers.ts, qa-harness.spec.ts, playwright.config.ts at a1ca8c5 |
| /private/tmp/claude-502/s/624793361261/scratchpad/wi03-int-wt/e2e | code | audited tree |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_suite | python3 scripts/audit_suite.py /private/tmp/claude-502/s/624793361261/scratchpad/wi03-int-wt/e2e | 1 | 2 High (wait-for-timeout: app-reveal.spec.ts:78, app-start.spec.ts:102), 4 Medium (non-retrying-assertion: app-language:60,67; app-setup:186,210), 0 Critical |
| full suite | not re-run | n/a | FE envelope: 74 e2e passed at a1ca8c5; taken as recorded |

### Acceptance criteria status
| AC | Status |
|---|---|
| AC-FE-04 (TC-08), AC-FE-07 d (TC-22) | built, with a flake source (RV-QA-01, -02) |
| AC-FE-05 b (TC-09) | built; timing windows fragile (RV-QA-05) |
| AC-FE-13 (TC-19) | built; the leak check cannot fail on an encoded name (RV-QA-04) |
| AC-FE-01 to -03, -06, -08 to -12, -14 | covered by the specs read; no spec gap found |

### Assumptions
- No plan-first requirement: the Brief names TC-01 to TC-24, not `specs/*.md` plans; the audit raised no plan-missing.
- CodeGraph impact was unavailable; the impact file lists only the diff's own files.

### Open questions
- None

### Handoff notes for next lane
- Fix RV-QA-01 and RV-QA-02 (S2) and re-run `audit_suite.py`; the 4 Medium items are the same S3 class as RV-QA-03 and are cheap to fix at the same time. After that the lane can PASS.
