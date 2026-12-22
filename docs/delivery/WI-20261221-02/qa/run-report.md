# WI-20261221-02 QA run report

**Verdict:** PASS (attempt 2). TC-01 to TC-12 pass, and 27 of the 28 added cases. TC-Q24 is not met: the 8-minute limit was missed. The reports now say so. S1/S2 open: 0.

**Tree:** `2af880c` plus working tree, uncommitted. **Brief:** SB-WI-20261221-02-v2. **Date:** 2026-12-22. No image call, no `--approve` on the real folder, nothing changed under `art/` or `tools/`.

## Suites

| Run | Command | Exit | Result |
|---|---|---|---|
| spec | `.venv-art/bin/python docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py -v` | 0 | 25 tests, OK |
| self-test | `.venv-art/bin/python tools/art/sheet_prompt.py --self-test` | 0 | PASS |
| self-test | `.venv-art/bin/python tools/art/check_sheets.py --self-test` | 0 | PASS |
| self-test | `.venv-art/bin/python tools/art/sheet_board.py --self-test` | 0 | PASS |
| preflight | `.venv-art/bin/python tools/art/check_sheets.py --preflight` | 0 | 14.8 GiB free |
| ledger | `check_sheets.py --ledger pilot`, `1`, `2`, `3`, `4` | 0 each | every reservation settled at $0, at most 6 a role |
| batches | `check_sheets.py art/concept-sheets --batch pilot`, `1`, `2`, `3` | 0 each | 4, 21, 26, 25 sheets |

The 4 fixture failures (FE-1-01) are fixed: the fixture now writes the gate's picks file. No assertion was weakened, and no tool defect showed.

## Cases

"spec" and "self-test" are the commands above.

| Case | Command | Exit | Result |
|---|---|---|---|
| TC-01 | spec; read the template | 0 | PASS. References, fixed parts and role fields present; skin rule matches FR-157 |
| TC-02 | spec | 0 | PASS. Three banned texts exit 1, "unofficial expansion" exits 0 |
| TC-03 | spec | 0 | PASS. Seventh take refused |
| TC-04 | spec (`Edges`); `sheet_prompt.py --self-test`, `check_sheets.py --self-test` | 0, 0, 0 | PASS. 10 GiB passes, 1 byte less is refused, 9.0 GiB printed |
| TC-05 | `check_sheets.py --self-test`; read `preflight()` | 0 | PASS. "no image tool exits 1 and makes no image call"; only `resolve --route codex-cli` and `codex --version` run |
| TC-06 | spec | 0 | PASS. No approval without the gate entry |
| TC-07 | spec; real folder check (script, read only) | 0, 0 | PASS. Also on the 75 real sheets: take equals the board pick, `approved.png` matches `raw_sha256`, nothing else left |
| TC-08 | `sheet_board.py --self-test`; own two-role board in the scratchpad | 0, 0 | PASS. PNG read: take, 4x idle frame, concept, labels; second row "proposed missing" |
| TC-09 | `check_sheets.py --preflight`, `--ledger pilot`, `grep -c` on the pilot report, `art/concept-sheets --batch pilot` | 0, 0, 0, 0 | PASS. 4 report rows; first non-pilot call 02:10:50, after the pilot answer at 02:09:41 |
| TC-10 | ledger and prompt-hash script (read only) | 0 | PASS on N171, the only real rejection: 3 pass 2 calls, approved take's prompt hash matches the template plus the change in FE-6, approved at gate 2. The p2-t1 and p2-t2 prompts were deleted on approval, so not checked |
| TC-11 | `check_sheets.py --totals`, `art/concept-sheets --all`, `--guard 2af880c`; closing report scan (re-run in attempt 2 with `--totals`) | 0, 0, 0, 0 | PASS. 75 approved, 120 missing, 26,167,868 bytes; the changed closing report still names all 120 ids |
| TC-12 | `grep -q` for the heading; `doc_audit.py art/README.md`; read the section (re-run in attempt 2) | 0, 0 | PASS. 0 errors, 0 warnings, 6 info; all seven topics still covered after the wording fixes |
| TC-Q01 | spec | 0 | PASS. `name_vi` not in the prompt |
| TC-Q02 | spec | 0 | PASS. case variants refused |
| TC-Q03 | spec | 0 | PASS. NFD spelling refused |
| TC-Q04 | spec | 0 | PASS. 5 calls allow, 6 refuse; failed calls count |
| TC-Q05 | spec | 0 | PASS. pass and take limits |
| TC-Q06 | spec | 0 | PASS. unknown id and no concept refused |
| TC-Q07 | spec | 0 | PASS. existing `--out` untouched |
| TC-Q08 | spec | 0 | PASS. reference from elsewhere refused |
| TC-Q09 | spec | 0 | PASS. change text reaches the prompt |
| TC-Q10 | spec | 0 | PASS. two takes of a pass get identical inputs |
| TC-Q11 | spec | 0 | PASS. rejected role and wrong gate refused |
| TC-Q12 | spec | 0 | PASS. failed approval deletes nothing |
| TC-Q13 | spec | 0 | PASS. 1024 x 1024 raw refused, take kept |
| TC-Q14 | spec | 0 | PASS. fit passes and fails; bytes and quality printed (self-test (g)) |
| TC-Q15 | spec | 0 | PASS. another role's take refused |
| TC-Q16 | spec | 0 | PASS. each defect exits 1 naming V001; clause text read in self-test (b) |
| TC-Q17 | spec | 0 | PASS. approved role with no sheet fails |
| TC-Q18 | spec | 0 | PASS. totals at, under and over the limits |
| TC-Q19 | spec | 0 | PASS. open, paid and seventh reservations fail |
| TC-Q20 | spec | 0 | PASS. membership per gate; batch sizes in self-test (h) |
| TC-Q21 | spec | 0 | PASS. guard passes and fails as listed, committed and not |
| TC-Q22 | spec (`Edges`); `check_sheets.py --preflight` | 0, 0 | PASS. Real folder: codex-cli 0.165.0, 14.8 GiB free, 463,408,908 bytes |
| TC-Q23 | `sheet_board.py --self-test`; read `board()` | 0 | PASS. Missing take folder exits 1; the PNG is saved only after every row |
| TC-Q24 | minutes recomputed from the ledger (A-535, script), against the new report text | 0 | **NOT MET.** The reports now match the ledger, but the 8-minute average was missed. See QA-01. Pilot board was ready 13 minutes after the first call |
| TC-Q25 | gate quotes in `handoff.md` and in this project's session transcripts, against ledger times | 0 | PASS. See the table below |
| TC-Q26 | manual: Virgo; `handoff.md` lines 710 to 722 | n/a | PASS on his answers, not judged by QA: "Approve all four", "Approve, redo N171", "Approve all 26", "Approve, older V015". Gate 4 ("Yes, stop at 75") approves no sheet |
| TC-Q27 | `git ls-files`, `git status --short`, `grep -rl concept-sheets src public` | 0, 0, 1 | PASS. 0 tracked sheet files, takes and boards git-ignored, no game file mentions the sheets (grep exit 1 = no match) |
| TC-Q28 | spec | 0 | PASS. New. Refuses a take the board did not show and a missing picks file; no file changed |

## QA-01 (S3): the 8-minute limit was missed

A-535 counts a role's minutes from its first `reserved` to its last `done` or `failed` row. NFR-71 allows 8 on average.

| Batch | With the stops | Without the stops | Against 8 |
|---|---|---|---|
| pilot | 5.5 | n/a | met |
| 1 | 8.3 | n/a | missed |
| 2 | 59.9 | 9.7 | missed |
| 3 | 18.4 | 7.7 | met only without the image tool stop |

The reporting half of QA-01 is fixed: the batch 2, batch 3 and closing reports state these figures and match the ledger. The closing report names batches 1 and 2 as missed and gives batch 3 both ways. The miss stays. The orchestrator's ruling of 11:46Z accepts that nothing is re-done; it is not an approval from Virgo (R-007). No sheet is affected.

## Gate order (TC-Q25)

| Gate | Virgo's answer (UTC) | Next calls (UTC) |
|---|---|---|
| pilot | 02:09:41 | batch 1 from 02:10:50 |
| 1 | 05:04:52 | batch 2 from 05:06:27 |
| 2 | 07:16:04 | batch 3 from 07:17:46 |
| 3 | 09:58:18 | batch 4: 6 calls, 10:14:37 to 10:17:08 |
| 4 (stop) | 11:07:15, confirmed 11:08:02 | none |

The 6 batch 4 roles (I150, N189, N190, V020, V021, W095) are listed missing, and none has a later call.

## Note

V015: the batch 3 board showed take p1-t3, and Virgo chose the older p1-t2 ("Approve, older V015"). The picks file and provenance name p1-t2; the board image still shows p1-t3.
