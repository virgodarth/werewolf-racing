**Observer report: solution-brief.md — FAIL**

**Observer report: SB-WI-20261222-01-v1, Gate 2** · 6 findings: 1 Critical, 3 Major, 2 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | Whole document (prose outside tables and code) | F4, O6 | 1,281 prose words against the 1,200 budget | Cut at least 81 prose words |
| M-01 | Major | AC-FE-05 against FR-187, FAQ Q-13, AC-FE-16 | D2, F3 | The night-sky fallback puts Normal's light sky bands into Christmas; the test builds from Christmas, forces `stars` on and requires sky luminance ≤ 0.05, so the suite fails once that fallback is used | Have the test supply its own night sky bands, or apply the luminance clause only to shipped Christmas bands that are not fallen back |
| M-02 | Major | AC-FE-03 f, T-FE-04 | O2, S2 | The check runs in the app and reads the "arena trace", which is harness-only (`arenaTrace`, `arena.ts`; published only by `harness.ts`); no task exposes it to the app | Name the app-side observable (for example an attribute on the arena root) and add it to T-FE-04, or compare canvas hashes |
| M-03 | Major | AC-FE-22, AC-FE-23, AC-FE-24, T-FE-25, TC-10 | O2 | The sheet-sha and hat-placement checks run only over staging, which T-FE-25 empties by moving sets to `public/`; at QA they pass on no roles or fail, and the shipped sets never get them (AC-FE-21's count of 8 also stops holding) | Add `--check-sheets` and `--check-hats` over `public/art/themes/christmas` to AC-FE-24, and point TC-10 there |
| m-01 | Minor | §5 Schedule, 23 Dec row; A-564 | R4 | Outfit hours "6 to 12 h" against the delta's "6 to 12.5 hours" (§1 Cost); free disk "about 13 GiB" against the delta's "15 GiB free" (§3 As-is, same date) | Use 12.5; state the reading behind 13 GiB or use 15 |
| m-02 | Minor | AC-FE-24 Check column | R4 | The statement and NFR-76 require `check_sprites.py --totals` at 195 sets; the command never passes `--totals` | Add the `--totals` run to the command |

**Fix first:** M-01: it breaks the suite on exactly the Q-130 fallback path, most likely on 24 Dec.

**Open for the owner:** none.
