## Stage return: WI-20261221-02/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261221-02-v2 · **Skill:** engineering:code-review · **Date:** 2026-12-22T11:55:00Z

Approve with nits: 0 S1, 0 S2, 7 S3, 5 S4. No wrong deletion was found, and the 75 stored sheets agree with their raw takes, picks and references. The main weakness is that some self-test cases do not prove the guard they are named after.

### Findings
**Part 1, spec compliance**

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 | S3-medium | tools/art/check_sheets.py:148-149 | 🟡 Misunderstood: the Brief says provenance is written from the take's `job.json`, but the prompt and reference hashes are recomputed from the `-in` folder and never compared with `job.json`. (1) The route strips the prompt before hashing, so `prompt_sha256` (file with final newline) never equals `promptSha256`. It differs on all 3 takes still on disk, and none of the 75 stored records reproduces its ledger fingerprint. (2) If the inputs were rebuilt after the call, approve would record hashes of files that were not sent: a probe with a wrong `promptSha256` was approved, exit 0, and the take deleted | In `approve`, before any write, refuse unless sha256 of the stripped prompt equals `job["promptSha256"]` and the two reference hashes equal `job["references"]` in order; store `job["promptSha256"]`. For the 75 existing records, say in art/README.md that `prompt_sha256` is the hash of `prompt.txt` with its final newline | AC-FE-02 (a) / TC-07 |
| RV-fe-1-02 | S3-medium | tools/art/check_sheets.py:19-20, 260-272; tools/art/sheet_prompt.py:155-160 | 🟡 Missing on the retry path: `-rN` retries reuse the `-in` folder, so `sheet_prompt.py` does not run and its cap (e) and 10 GiB stop (f) are skipped. A seventh call is only seen afterwards by `--ledger`. `--ledger` also does not check calls per pass: I143 has 4 reservations in pass 1 (2 failed), against DRV-02's 3 per pass, and passes | Give `sheet_prompt.py` a check-only mode for retries, and count per pass in `check_ledger`; or have the Brief state that failed calls count to 6 per role only. No more calls are planned, so accepting with that reason is reasonable | AC-FE-01 (e), (f); AC-FE-02 (f) / TC-03 |
| RV-fe-1-03 | S3-medium | tools/art/check_sheets.py:55, 90-96, 132-134 | 🟡 Extra: `--approve` needs a git-ignored picks file and `load_gates` reads it, and `-rN` take names are accepted. The Brief names neither. The picks rule is a useful guard, but it is an added precondition and broke the QA fixture (FE-1-01). Kept at S3 because the command line and outputs are unchanged. On a fresh clone the "no pass left" check is silently skipped | Keep the code; record both rules in the Brief's AC-FE-02 | AC-FE-02 (a), (h) |

**Part 2, quality**

| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-04 | S3-medium | tools/art/check_sheets.py:358-359, 380-382 | 🟡 The deletion guards are right but unproven. The self-test still passes when each of these is removed: the "take is in this role's folder" check (line 130), the `out.exists()` check (135), the job status check, the job sha256 check (139), and the "chosen take last" order (164, reversed). The "another role's take" case passes only because W076's take name differs from V001's pick. The "second approve" case passes only because the take is already gone | Make the foreign take use the pick's name and assert the error text; assert "exists" with a fresh take of the same name; add cases for status `failed` and for a changed `generated.png`; record the `rmtree` order | AC-FE-02 (a) / TC-06, TC-07 |
| RV-fe-1-05 | S3-medium | tools/art/sheet_board.py:124-129 | 🟡 The text cases test `row_text` and `label_list`, not the picture. With either text draw call (line 75 or 77) removed, the self-test still passes, so concept, drop reasons and labels on the board are unproven by test. Not S2: the helpers' content is asserted, and "proposed missing" is checked in pixels | Assert that the label area and the text area of row 1 are not blank | AC-FE-03 / TC-08 |
| RV-fe-1-06 | S3-medium | tools/art/check_sheets.py:78-89 | 🟡 `load_gates` does not require `quote` or `date`, or that an id belongs to the gate. Probes: an approval with no quote, and one for V002 at the pilot gate, both exit 0 and delete takes. R-007 rests on Virgo's quoted words. All 5 real entries have a quote and date, so the rule is not broken today | Refuse an entry with an empty `quote` or `date`; refuse approved or rejected ids outside `members(gate)` | AC-FE-02 (a), (h) / TC-06 |
| RV-fe-1-07 | S3-medium | tools/art/check_sheets.py:209, 218-220 | 🟡 `--all` and `--totals` look only at `sheet.webp`. A stray 200 MB file in an approved role's folder passed `--all`, and `--totals` sums only `*/sheet.webp`, so it would miss it too. It would enter git history, which a revert does not undo (RK-58). The 75 real folders hold only the two expected files | In `check_sheet`, fail when the folder holds anything but `sheet.webp` and `provenance.json` | AC-FE-02 (b), (c) / TC-11 |
| RV-fe-1-08 | S4-low | tools/art/check_sheets.py:162-165 | 🟢 If a deletion fails after the sheet is published, approve exits 1, and a second run stops at "exists", so the leftover takes need deleting by hand. No sheet is lost | Name the leftover folders in the error, or let a repeat run with matching provenance finish the cleanup | AC-FE-02 (a) |
| RV-fe-1-09 | S4-low | tools/art/check_sheets.py:175, 584-585 | 🟢 A corrupt `sheet.webp` ends the run with "error: cannot identify image file", without id and clause, and hides later roles' errors. It still exits 1 | Catch it per role in `validate` | AC-FE-02 (b) |
| RV-fe-1-10 | S4-low | tools/art/check_sheets.py:208-213 | 🟢 `--all` exits 0 with "checked 0 sheets" when no role is approved. Safe at close only because AC-FE-06 also runs `--totals` | Fail when nothing was checked, and adapt the two (h) cases that rely on it | AC-FE-02 (b) |
| RV-fe-1-11 | S4-low | tools/art/sheet_board.py:59, 70 | 🟢 The board resizes a wrong-size take without saying so, and does not compare `others` with the take folders on disk, so an omitted take is not noticed | Raise on another size; compare the names with the role's folders | AC-FE-03 |
| RV-fe-1-12 | S4-low | tools/art/check_sheets.py:247, 250 | 🟢 The self-test does not check that `--references 2` is passed (changing it to 0 survives), and a non-zero `codex --version` exit is ignored | Assert the exact argv; fail on a non-zero version exit | AC-FE-02 (e) / TC-05 |

No pre-existing issue is reported. No tier finding: the diff is three standalone tools and touches no shared module.

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261221-02/review/fe.diff | diff | reviewed once; its added lines equal the three files on disk |
| main at 2af880c + working tree | ref | uncommitted; this review changed nothing in the repository |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit | audit_project.py | 0 | copied from FE-14; the three tools were not changed after it |
| self-tests | the three tools with --self-test, in a scratch copy | 0, 0, 0 | baseline for the mutation runs |
| mutation runs | 18 one-line changes, scratch copy, then --self-test | n/a | 5 caught, 13 survived; those that matter are in 04, 05 and 12. The others: the gate-name and roster-id checks in `load_gates`, the board resize, and a wrong role's rig SVG in `references` |
| approve probes | throwaway script on temporary folders | n/a | results quoted in 01, 06, 07, 08, 09, 10. `--approve` was never run on the repository |
| close | check_sheets.py --totals; art/concept-sheets --all; --guard 2af880c | 0, 0, 0 | 75 approved, 120 missing; 75 sheets pass; no path outside the allowed folders |
| ledger | check_sheets.py --ledger pilot, 1, 2, 3 | 0, 0, 0, 0 | no role over 6 |
| preflight | check_sheets.py --preflight | 0 | resolve only, no image call |
| stored records | read-only script over the 75 provenance files | 0 | 75 of 75: reference hashes equal the role's shipped art, raw hash equals approved.png, take equals the pick |
| closing report ids | read-only script: every missing id of gates.json is in closing-report.md | 0 | 120 of 120 |
| board text | measured with the four real picks files | 0 | no text overflows its row |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | clauses (a) to (h) hold in the code read; self-test exit 0. Gap: retries skip (e) and (f), finding 02 |
| AC-FE-02 | met | clauses (a) to (h) hold in the code read and in the probes; self-test exit 0. Gaps: 01 (hashes not compared with job.json), 02, 03, 04 (guards not proven by the self-test), 06, 07 to 10, 12 |
| AC-FE-03 | met | the code draws every named part; self-test exit 0. Gaps: 05 (drawn text not proven by the self-test), 11 |
| AC-FE-04 | n/a | pilot images and report are outside this code review. Tool part only: --preflight and --ledger pilot exit 0 |
| AC-FE-05 | n/a | batch images, boards and reports are outside this code review. Tool part only: --ledger 1, 2, 3 and --guard exit 0 |
| AC-FE-06 | met | --totals (75 approved, 120 missing), --all and --guard 2af880c exit 0, run in this review; all 120 missing ids appear in closing-report.md. Its other content was not reviewed. Gaps in what the checks can see: 07, 10 |

### Assumptions
- The gates 4 to 8 and R code is not reported as extra, as the orchestrator's notes say.

### Open questions
- None

### Handoff notes for next lane
- Before any further `--approve`, fix 01, 04 and 06: they guard the step that deletes takes. None is planned in version 2.
- Cheapest useful fix before a commit: 07, one check that protects git history.
- FE-13 says first takes carry correction wording written by the lane, while the Brief's take procedure describes `--change` as Virgo's words. The tool cannot tell them apart; this is a process point for the orchestrator.
