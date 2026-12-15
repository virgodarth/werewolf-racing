## Stage return: WI-20261210-01/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261210-01-v1 · **Skill:** playwright-qa-agent · **Date:** 2026-12-11T12:30:00Z

Scope: review/qa.diff (21 e2e files), checked out at wi10-int-wt. Virgo's 2026-12-11 amendments (handoff rows 29 to 38) override the Brief and are not findings. Skill rubric: any High fails.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RVQ-01 | S2-high | e2e/app-start.spec.ts:176, :184, :199 | Three fixed sleeps (`waitForTimeout(600)` twice, `(3_000)` once); audit_suite flags them High (`wait-for-timeout`). The first two are negative checks ("a double press starts one countdown"); a fixed wait can pass before a second countdown would have started. The 3 s one waits for the pop-in count to settle. | 176/184: assert on state, e.g. `expect.poll` that the countdown log or `data-state` stays START_COUNTDOWN with exactly one start event, or wait for the number 2 to show then check no second countdown. 199: `await expect(arenaRoot(page)).toHaveAttribute('data-pop-in','0')` already auto-retries; to prove it stays 0, poll a stable window with `expect.poll(...,{intervals})` or `toPass`. | AC-FE-19 b, FR-14, FE5-03 |
| RVQ-02 | S3-medium | e2e/qa-harness.spec.ts:42, :50 | `[data-testid=name-tag]:visible` pseudo-class (audit `visible-pseudo`); also differs from the in-page count at :54 (`:not([hidden])`), so the two checks may not measure the same set. | Use `getByTestId('name-tag').filter({visible:true})` or the 1.63 `.visible()` form, and use one definition of "visible tag" in both places. | AC-FE-14, TC-Q13, TC-Q14 |
| RVQ-03 | S3-medium | e2e/app-qa.spec.ts:13-51,82,163,171; app-race.spec.ts:16,36,48,65; app-finish.spec.ts:15-16; app-cycles.spec.ts:46,85; app-language.spec.ts:45,59,69; app-results.spec.ts:35 | Many locators are CSS classes or ids (`.chip.marked`, `.band`, `.find-option`, `.ar-clock-label`, `.winner-card-name`, `#setup-names`, `canvas.victory`) and `getByText('2 / 200')` instead of test IDs; a restyle breaks them. Skill rule: roles, labels, test IDs first. | Add `data-testid` to these elements in the app and switch the specs; `getByRole`/`getByLabel` for `#setup-names` and the clock. | AC-FE-18 to 22 |
| RVQ-04 | S4-low | e2e/app-start.spec.ts:44 | Wall-clock `<= 200 ms` assertion on a CI browser can flake; the 1.6 s / 1.5 s / 4 s countdown bounds at :82-86 have the same risk. | Keep as a budget but run it with the release/serial profile, or measure inside the page with `performance.now()`. | AC-FE-19 |

Checked, no finding: no credentials, no test.only/skip/fixme in the e2e files; no journey creates data through the UI beyond the app's own paste flow (this is a client-only app: no fixture API, so no run-id teardown applies); the Brief's budgets are asserted (heap cycle 20 <= 1.1 x cycle 10 at app-cycles:38,93; ready/stop <= 1 s at :35,92; paste to RACING <= 10 s at app-start:54; harness presets only at qa-harness TC-Q02; tag cap 50 per row 36 at TC-Q14). Tests read assert real state, not mock calls. A plan-first `specs/*.md` is not part of this project's layout (audit raised no `plan-missing`).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261210-01/review/qa.diff | diff | reviewed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_suite | `python3 scripts/audit_suite.py e2e` (in wi10-int-wt) | 1 (High present; the script exits 1 on Critical/High) | 0 Critical, 3 High (RVQ-01), 2 Medium (RVQ-02), 21 files |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-19 (e2e part) | not met until RVQ-01 is fixed | sleeps at app-start.spec.ts:176,184,199 |
| AC-FE-14, 18, 20 to 27 (e2e part) | met on reading | specs assert the stated numbers; suite run not repeated by this review |

### Assumptions
- Brief ACs are met in the sense the specs assert them; I did not re-run the 106 e2e tests (FE-7 reports 106 of 106).
- CodeGraph unavailable; blast radius taken from qa.impact.md (all changes are e2e files, no callers outside).

### Open questions
- None

### Handoff notes for next lane
- Fix RVQ-01 and re-run audit_suite (expect exit 0 on High) and app-start.spec.ts.
