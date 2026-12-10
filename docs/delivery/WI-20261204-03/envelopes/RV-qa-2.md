## Stage return: WI-20261204-03/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-03-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-10T00:00:00Z

Re-review at 131c17f (`git diff a1ca8c5 131c17f -- e2e playwright.config.ts`; `playwright.config.ts` unchanged). Audit is clean: 0 Critical, 0 High, 0 Medium. Both attempt-1 S2 are closed. Two new S3 and four S4 in the new `app-qa.spec.ts`; none blocks.

### Attempt-1 findings
| ID | State | Check |
|---|---|---|
| RV-QA-01 | closed | app-reveal.spec.ts: the sleep is gone. The highlight is timed with `performance.now()` in the page, `toHaveClass(not found, 4.5 s)`, held between 2 and 4 s. A new case times 5 keystrokes at 400 ms and asserts the timer restarts (above 2.5 s). |
| RV-QA-02 | closed | app-start.spec.ts TC-22: `waitForTimeout` replaced by a rAF sampler of `data-frame` for 1 s of page time in one `evaluate`. |
| RV-QA-03 | closed | All four sites now use `toHaveCount`, `toHaveValue`, `expect.poll`. The audit reports none. |
| RV-QA-04 | closed | TC-19 matches raw and percent/plus-decoded forms, case-insensitively, for `onerror` and `<img`, and also asserts no request carries a query other than `?seed=7`. |
| RV-QA-05 | closed | Windows widened to 900..1600, 900..1500, 2990..4000 ms, with a comment. I asked for a digit-vs-time check as the alternative; widening is accepted. |
| RV-QA-06 | closed by ruling | Role locators used where an accessible name exists (`VI`/`EN`, `Linh Bảo` option, buttons). Class selectors remain (about 77 across the specs) with `data-testid` hooks left as a follow-up, as ruled. See RV-QA-14 for the few that do have a name. |
| RV-QA-07 | closed | TC-13 and TC-20 resolve the button by role to an `elementHandle`, then time the click in the page. |
| RV-QA-08 | closed | `heap[9]` and `heap[19]` are asserted non-null in TC-13 and TC-20, with messages. |
| RV-QA-09 | closed | `foldName` imported from `src/arena/find` (the real A-66 fold). Not an R-004 breach: that rule governs the engine. |
| RV-QA-10 | partly | TC-07 is now `a` and `b`. TC-02 and TC-03 titles still repeat; see RV-QA-15. |

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-QA-11 | S3-medium | e2e/app-qa.spec.ts:~58 (TC-Q09) | With 30 matching names the test pins the announcement `10 người khớp. Chọn một:`. `findRunners` slices to `MAX_MATCHES` before the shell counts, so the host is told 10 runners match when 30 do. The test locks a likely wrong message in as expected; a later fix would turn it red. The in-test comment calls it an observation, but the assertion is a requirement. | Drop the `find-live` text assertion (keep the 10-option cap), and raise the count discrepancy to FE/Virgo as a defect or a decision ("10 of 30" or "more than 10"). | AC-FE-04, TC-Q09 |
| RV-QA-12 | S3-medium | e2e/app-qa.spec.ts:~79 (TC-Q16) | Title says `0` and `4294967295` "are used", but the test only counts warnings (0). A seed that is silently ignored also gives 0 warnings. For the bad values, it does not check that the app still starts. | Run the same seed twice and compare the winner or the dealt roles: seed 0 gives the same result across two loads, and differs from a bad seed's fallback. TC-14 shows the pattern. | AC-FE-08 d, TC-Q16 |
| RV-QA-13 | S4-low | e2e/app-qa.spec.ts:~92 (TC-Q17) | `data-roster` is matched with `/unavailable\|error\|failed/`; the app only emits `ok`, `unavailable`, `invalid`, `webgl`. `error` and `failed` can never be true, so the regex hides a wrong state. The alert text is not checked. | Match `'unavailable'` and add `getByRole('alert')` text as TC-02 does. | AC-FE-01 b |
| RV-QA-14 | S4-low | e2e/app-reveal.spec.ts, app-qa.spec.ts (`.find-option` x3, `.chip` and `.band-count`) | Elements with an accessible name (find options are buttons) are still found by class, against the ruling. | Use `getByRole('button', { name })` for options; test ids stay as the follow-up for the rest. | RV-QA-06 |
| RV-QA-15 | S4-low | app-setup.spec.ts, app-qa.spec.ts | Titles still repeat (TC-02 x4, TC-03 sub-cases) and `app-qa` adds `TC-Q02b`, `Q25` mapped to TC-23 in the header. The JUnit ids stay ambiguous. TC-Q08 and TC-Q23 define a local fold and do not check letterboxing despite the title. | Suffix the titles; import `foldName` in TC-Q08; rename TC-Q23 to "fits without scrollbars". | TC-02, TC-Q23 |
| RV-QA-16 | S4-low | e2e/app-qa.spec.ts:~118 (TC-Q26) | `getAttribute('aria-pressed')` then an immediate `expect(after).not.toBe(before)` is a one-shot read. It passes today because the toggle is synchronous. | `await expect(sound).not.toHaveAttribute('aria-pressed', before!)`. | AC-FE-09 f |

### app-qa.spec.ts notes
Reviewed against the Brief's TC list: no sleeps, no credentials, no data created through the UI, no teardown needed, no URL secrets. Positive: TC-Q03 uses a real NFC/NFD pair (`e` plus U+0301 against U+00E9), so it is not vacuous; Q04 covers emoji code points; Q23, Q28 and Q30 assert real layout and content; Q33 checks errors, non-GET and off-origin requests across a whole session. `baseURL` is set in the config, so the `startsWith(baseURL!)` filter is safe.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| 131c17f (diff from a1ca8c5) | code | e2e specs, helpers, new e2e/app-qa.spec.ts |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_suite | python3 scripts/audit_suite.py e2e (in the 131c17f worktree) | 0 | 18 files, Critical 0, High 0, Medium 0, Low 0 |
| diff review | git diff a1ca8c5 131c17f -- e2e playwright.config.ts | 0 | 8 files, config untouched |
| suite | not re-run (QA is running it in that tree) | n/a | taken from QA |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | TC-01, TC-02 (404, text/html, no roles array, 500 and network failure in TC-Q17, faction village) in app-setup.spec.ts and app-qa.spec.ts |
| AC-FE-02 | met | TC-03, TC-04, TC-05, TC-06, TC-Q02b, TC-Q03, TC-Q04 in app-setup, app-start and app-qa specs |
| AC-FE-03 | met | TC-06, TC-07 a and b, TC-Q08, TC-21 in app-start, app-reveal and app-qa specs |
| AC-FE-04 | met | TC-08 (one match highlighted 3 s and timer restart, several listed, none) in app-reveal.spec.ts; TC-Q09 caps the list at 10 (its announcement assertion is RV-QA-11, which does not weaken the AC's checks) |
| AC-FE-05 | met | TC-09 and TC-22 in app-start.spec.ts, with wide timing windows |
| AC-FE-06 | met | TC-10, TC-11, TC-20 in app-stop.spec.ts and app-cycles.spec.ts, heap ratio asserted non-null |
| AC-FE-07 | met | TC-12, TC-21, TC-22 and the 40-code-point case in app-winner, app-reveal and app-start specs |
| AC-FE-08 | met | TC-13 and TC-14 (same seed, same roles and 3 winners across 2 page loads) in app-cycles.spec.ts and app-winner.spec.ts; TC-Q16 covers only bad-seed warnings (RV-QA-12 is S3 and does not touch the AC's d clause) |
| AC-FE-09 | met | TC-15, TC-23, TC-04 in app-language, app-setup specs, TC-Q26 in app-qa.spec.ts |
| AC-FE-10 | met | TC-09, TC-11 in app-start and app-stop specs, with shell.test.ts and seam.test.ts for the rest |
| AC-FE-11 | met | TC-17 and the rewritten TC-Q25 in app-subpath.spec.ts and qa-harness.spec.ts |
| AC-FE-12 | met | TC-18 in app-subpath.spec.ts (nojekyll, roster asset, initial download under 15 MB) |
| AC-FE-13 | met | TC-19 in app-setup.spec.ts (markup name as text, no storage, no request carrying a name) and TC-Q33 |
| AC-FE-14 | met | TC-24 and the config's web servers (playwright.config.ts unchanged, suite ran by QA on pnpm) |

### Assumptions
- QA's suite run on 131c17f is the evidence for pass/fail of the specs; I judged the code only.

### Open questions
- Is a find announcement of "10 người khớp" for 30 matches intended (RV-QA-11)? FE or Virgo to decide.

### Handoff notes for next lane
- No S1/S2 open. RV-QA-11 and RV-QA-12 are worth fixing in the same pass as the suite re-run; the S4 items can go to the testid follow-up.
