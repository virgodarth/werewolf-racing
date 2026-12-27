**Observer report: solution-brief.md — PASS**

SB-WI-20261223-03-v1 (accepted), Gate 2, round 7, narrow scope: closure of observer-solution-brief.r6.md and defects introduced by the fixes. · 3 findings: 0 Critical, 0 Major, 3 Minor · Verdict: ship

| r6 finding | State | Basis |
|---|---|---|
| M-01 (AC-FE-03, 04, 05) | closed | `-t` removed; each command greps its new title first; the title greps exit 1 on `main` at `8f6256a`. The `shownLabel` guard is now required by AC-FE-05's command |
| M-02 (AC-FE-06) | closed | source and spec greps added; the `options.ts`, `harness.ts`, `strings.ts`, `app-setup.spec.ts` and `qa-harness.spec.ts` greps exit 1 on `main` |
| M-03 (AC-FE-11, L1) | closed | each report is grepped for "200 runners at the <clock> s preset", which matches the header template of `app-perf.spec.ts`; a 60 s run cannot pass; L1 re-runs the greps |
| m-01 (k read point) | closed in AC-FE-05, leftover wording: m-02 below | |
| m-02 (budget base) | partly closed: m-01 below | |
| m-03 (engine file list in AC-FE-14) | closed | `--name-only` test repeated in AC-FE-14 |

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-01 | Minor | T-FE-06 (runs AC-FE-09's command and the suite); AC-FE-09; T-FE-07 | proof order | `BASE_DIR` moves to `$D` in T-FE-06, but `$D`'s JS and CSS bases are from `8f6256a` (T-FE-01) and are re-taken only in T-FE-07. After the v13 rebase, T-FE-06 measures v13 plus this item against one 10,240 B allowance. It passes only while the two together fit (one v13 lane figure: +2,930 B; v13's final size not checked) | Re-take the two base records in T-FE-06, right after the rebase |
| m-02 | Minor | §3 OPT-1 row and figure, T-FE-06 "k at READY", Q-02, A-721 area, RV break-it row | one rule, one statement | These still say k is read at READY; AC-FE-05 says the race-change point, since harness, `newRace` and `raceAgain` races have no READY frame. AC-FE-05's harness test would catch a READY-only build | Say "first frame of each race" at those places |
| m-03 | Minor | AC-FE-06 command | proof | `grep -q '510' e2e/app-setup.spec.ts` already passes on `main` (matches "A-510" at line 558), so it does not force the 510 to 570 s window assertion | Grep the asserted window text instead |

**Fix first:** m-01.
**Open for the owner:** none.

Not checked: no build, Vitest or Playwright run; only the grep parts on `main`. Sections outside the r6 findings were not re-reviewed.

VERDICT PASS Critical=0 Major=0
