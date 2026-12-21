**Observer report: SB-WI-20261220-01-v1, Gate 2, round 2** · 12 findings: 0 Critical, 3 Major, 9 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | § 5 Tasks, T-FE-02 and T-FE-03 | O2, R3 | T-FE-02 removes `approval` from `FILES` and its proving command runs `pnpm typecheck` and `vitest run src/app`. The current `src/app/seam.test.ts` line 118 to 124 still reads `entry!.approval`, so typecheck and the seam test fail at T-FE-02. Each task commits on its own (R-021), so that commit is red. T-FE-03 is where the seam test changes. | Move the `seam.test.ts` approval-check removal into T-FE-02, or move the `approval` removal to T-FE-03 |
| M-02 | Major | § 5 AC-FE-01 (cell of about 270 words) | R5, F4 | One AC ID holds six checks (a to f), each with sub-cases and conditions. A requirement should be one testable statement, so a failure cannot be traced to a rule, and sentences far exceed 25 words. | Split into one AC per rule group (list, label and ID, order, errors, North Pole GP, injection) |
| M-03 | Major | § 9 TC-01 "or an NFD name is added"; § 10 risk row 2 (mitigation "A-479: the build stops"); § 5 RV row "an NFD name" | R4, D2 | AC-FE-01 d and DRV-03 make the NFC stop rule apply only if Virgo confirms A-479 at G0, and say the case is dropped if he declines. TC-01, the risk mitigation and the RV break-it list treat it as always in force. If Virgo declines, TC-01 and the mitigation are wrong. Round 1 M-02 is only partly fixed. | Mark the NFD step in TC-01, the risk row and the RV row as "if A-479 is confirmed" |
| m-01 | Minor | § 5 AC-FE-02 Check column | O2 | The command proves (b) and (c) only. (a) one registration in `vite.config.ts` and (d) no run-time listing in shipped code have no check. AC-DC-01's "calls no track official, names no performer" is also unchecked beyond `grep public/music`. | Add a grep or test per sub-item, or drop the claim |
| m-02 | Minor | § 5 AC-FE-02 command; T-FE-02 command | O2 | `pnpm build 2>&1 \| tee …` and `pnpm build 2>&1 \| grep -c` return the exit code of `tee` and `grep`, not of the build. The plugin prints in `buildStart`, so a build that fails later still shows three lines and passes. | Use `set -o pipefail` or redirect to a file and test `$?` as the cap step does |
| m-03 | Minor | § 5 AC-FE-03 Check, A-487 | O2 | `$MAIN` is not defined by any command. If unset, `cmp` fails on an empty path. | State where `$MAIN` is exported, or give the absolute path |
| m-04 | Minor | § 5 AC-FE-02 b, A-483, § 12 Q-12 | R4 | The check greps `^music: ` at line start, but the print mechanism is not named (`console.log`, `this.info` or Vite's logger, which may add a prefix). A-483 says lines also appear at dev start and in unit runs; Q-12 admits this is unrun. | Name the print call in § 7 and the lane's confirmation in T-FE-02 |
| m-05 | Minor | § 12 Q-08 | S2 | The evidence is `cat vitest.stat.config.ts` and `ls src/**/*.stat.test.ts`. Neither shows whether any stat suite imports `tunes.ts`; the "No" needs a grep of imports. | Cite the grep for `tunes` over `src/engine/stat/` |
| m-06 | Minor | § 11 Traceability | R4 | FR-140 maps to AC-FE-03 and AC-FE-05 only, but AC-FE-08 and TC-06 test the gain. FR-142's size rule is also checked in AC-FE-06 b and is not traced there. | Add AC-FE-08, TC-06 to the FR-140 row and AC-FE-06 to the FR-142 row |
| m-07 | Minor | § 1 Readiness; § 12 Q-01, Q-06, Q-10 and others | R2 | CH-01 to CH-06, A-468, A-475, A-477, A-478, RK-42 to RK-44, NG-38, Q-102 and BR-23 are never defined in the Brief. Q-01's whole answer is "See A-475". | Say each once in a line, or link to the delta section |
| m-08 | Minor | § 1 "Decision and accepted cost"; § 3 Y-statement; § 3 "We accept a build plugin on every path"; FAQ Q-02, Q-05, Q-09, Q-10 | R3 | The accepted cost is stated three times. The FAQ rows restate AC-FE-01, AC-FE-03 and § 3. | Keep the header line and the Y-statement; point the rest back |
| m-09 | Minor | § 3 "Weights were set before scoring."; § 12 opening line | S3 | A process claim no source can confirm, and a line about the Brief's own gate status. | Delete both |
| m-10 | Minor | § 5 AC-FE-01 b; FR-139 "the same at every build" | S2 | `Intl.Collator('vi')` order depends on Node's ICU data, but no pin or test is named for "same at every build". Also `musicFiles('public/music')` (AC-FE-02 a) is a relative path, read against the process cwd, not the Vite root; a wrong cwd stops every run. | Resolve the folder against the config root; note the ICU assumption as an A-nn |

**Fix first:** M-01. T-FE-02's own proving command fails on the current `seam.test.ts`, so the first FE commit would be red; reorder or merge T-FE-02 and T-FE-03's seam edit.
**Open for the owner:**
- Virgo: A-479 (NFC stop rule). Until he answers, TC-01 and the risk mitigation cannot be final (M-03).
- Brief author: whether AC-FE-01 splits into several IDs (M-02) or stays one ID with lettered sub-checks the QA lane may accept as separate pass/fail rows.
- Virgo or the lane: whether Node's ICU version needs pinning for the label order (m-10).

**Round 2 fixes** (strategist, 2026-12-20):

| ID | Fix |
|---|---|
| M-01 | fixed: T-FE-02 runs with North Pole GP alone in the folder and keeps `approval` as an optional field; T-FE-03 drops the field together with the `seam.test.ts` approval check, moves `inv1.test.ts` to `seed mod TRACKS.length`, and copies the two files in (Task 8.b). Each task's proving command is green on its own commit |
| M-02 | fixed: AC-FE-01 split into AC-FE-01 (listing), AC-FE-10 (labels and IDs), AC-FE-11 (order and North Pole GP), AC-FE-12 (rule breaks), AC-FE-13 (injection), each proved by `vitest -t <AC ID>`; T-FE-01, TC-01, the FE row and §11 updated |
| M-03 | fixed: the NFD case is a separate TC-01 scenario run only if A-479 is confirmed; the §10 risk row and the RV break-it list say "if Virgo confirms A-479" |
| m-01 | fixed: AC-FE-02 a has a grep; d points to AC-FE-07 b. AC-DC-01's wording claim left to doc_audit and review (not changed) |
| m-02 | fixed: build output goes to a file and the build's own exit code is tested |
| m-03 | fixed: `MAIN` set from `git worktree list` in the commands |
| m-04 | fixed: the print is `console.log` with the `music: ` prefix (§7, Q-12, T-FE-02) |
| m-05 | fixed: Q-08 cites `grep -rln "tunes\|audio" src/engine/stat/` (no file) |
| m-06 | fixed: FR-140 row adds AC-FE-08 and TC-06; FR-142 row adds AC-FE-06 and TC-06 |
| m-07 | fixed: one line in §12 says where each outside ID is defined; Q-01 answered in full |
| m-08 | not changed: the header line keeps the decision on the first screen, and the skill requires both the Y-statement and the "we accept … because" line |
| m-09 | fixed: both lines deleted |
| m-10 | fixed: the plugin reads `<publicDir>/music` from the resolved config; A-489 records the ICU dependency, pinned by AC-FE-11's fixture order |
