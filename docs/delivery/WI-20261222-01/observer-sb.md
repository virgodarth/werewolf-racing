**Observer report: solution-brief.md — FAIL**

**Observer report: SB-WI-20261222-01-v1, Gate 2, round 2** · 7 findings: 0 Critical, 4 Major, 3 Minor · Verdict: fix then ship · Observer: independent subagent, 2026-12-22 · Round 1: `observer-sb.r1.md` (4 Critical, 5 Major, 8 Minor)

**Round 1 Critical and Major findings**

| R1 ID | Status | Basis |
|---|---|---|
| C-01 | Fixed | `Residency.reset` specified: residency stays open, placeholder kept; AC-FE-03 b tests loading after two switches. Residual: m-01 |
| C-02 | Fixed | The checks hash a Playwright screenshot; the capture recipe has its own defect, M-03 |
| C-03 | Fixed | TC-02 lists V020; unlisted roles are logged |
| C-04 | Partly fixed | The fallback exemption is in AC-FE-06 and AC-FE-08 b; a switched-off part still fails other ACs (M-01) |
| M-01 | Fixed | `journey-scenery.spec.ts` runs as a separate command |
| M-02 | Fixed | The ledger path resolves to the main checkout; a branch problem is M-02 below |
| M-03 | Fixed | AC-FE-03 e measures the page load |
| M-04 | Fixed | Five parts sum to 1,730; the RV row still says four (m-02) |
| M-05 | Fixed | 1,185 prose words against 1,200 |

**Findings**

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | AC-FE-05, AC-FE-06 against FAQ Q-13 and AC-FE-15 | D2, F3 | The ACs require every part drawn under Christmas; when a rejected part's switch is turned off (Q-13), these tests and AC-FE-16's suite fail | Scope each clause to the switch being on, or have the tests force the switches on |
| M-02 | Major | AC-FE-25, T-FE-25, §5 FE row, FAQ Q-15 | S2 | `forge-ledger-lines.txt` is committed on the FE/code branch; T-FE-25 runs AC-FE-25 on the art branch, which lacks it | Branch art after T-FE-01's commit, or run AC-FE-25 on `-int` |
| M-03 | Major | FAQ Q-09, AC-FE-04 b, T-FE-01 | S2 | "Open the harness" lacks `n`, `seed`, `clock` and `hold=1`; without them the harness shows "Not started" or starts the race, so hashes cannot match | State the full query (e.g. `?n=40&seed=7&clock=60&lang=vi&hold=1`) and wait for the status line |
| M-04 | Major | §5 ACs, §9 | D2 | No AC checks that the app (not the harness) draws Christmas scenery on a fresh load, or Normal after a pick; a missing load-time `setTheme` would pass every AC | Add an app-level case for load and for a pick; say the shell calls `setTheme` at load |
| m-01 | Minor | §7 `Residency.reset` | S2 | `broken` and `pending` are keyed the same for both themes; a strip broken under one theme stays on the placeholder under the other | Say `reset` clears `broken` and lets `pending` drain |
| m-02 | Minor | §5 RV row | R4 | Says four parts; elsewhere five (1, 2a, 2b, 3, 4) | Say five and name 2a, 2b |
| m-03 | Minor | AC-FE-04 b, AC-FE-10 | S2 | The canvas clip also captures the HTML overlay, so the 8-colour guard proves nothing about the canvas | Hide the overlay or count colours in a region with no HTML |

**Fix first:** M-01.

**Open for the owner:** none.

**Checked:** `residency.ts`, `assets.ts`, `arena.ts`, `scenery-draw.ts`, `scene.ts`, `harness.ts`, `options.ts`, parts of `shell.ts`, the named e2e specs and `code_pack.py`; greps, a word count and `df` only; no tests or builds. The delta was read in part.

**Strategist's disposition (not the observer's; the verdict above stands until an observer re-reads):** after this round, in the working Brief: M-01 the AC-FE-05 and AC-FE-06 tests force every switch on; M-02 FE/art branches from T-FE-01's commit; M-03 the full harness query, the status-line wait and a hidden overlay are in Q-09; M-04 AC-FE-03 f checks the app at load and after a pick, and T-FE-04 calls `arena.setTheme` at load; m-01 `reset` clears `broken`; m-02 five parts named; m-03 the overlay is hidden for the capture. The two-round limit set for this run is reached, so no third observer round was run.
