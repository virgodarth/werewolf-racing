## Stage return: WI-20261204-04/QA attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261204-04-v2 · **Skill:** playwright-qa-agent · **Date:** 2026-12-09

All 49 cases pass on head b6106ea (183 steps, 0 failed; `testcase_report.py` 49/49, exit 0). Attempt 1's two failures are resolved: F-02 is fixed in b6106ea, and TC-Q04 now runs one `git check-ignore -q <path>` per path as the run-ledger ruling says (F-01). TC-12 is n/a by ledger ruling. No S1 or S2.

### Findings
None open. Closed since attempt 1: F-01 (S3, Brief command, settled by ledger ruling, re-run as one path per call: three runs, exit 0 each); F-02 (S4, nonexistent root now exits 2, TC-Q21 runs it: exit 2).

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| b6106ea | head SHA | feat/WI-20261204-04 head. `git archive` of the branch against the working tree, `diff -rq` over tools/art, art/concepts, art/batches, public/art/sprites: no differences |
| docs/delivery/WI-20261204-04/qa/report/results.json | results | 49 cases, 183 steps |
| docs/delivery/WI-20261204-04/qa/report/commands.json | log | 162 commands, each tagged with its case and exit code |
| docs/delivery/WI-20261204-04/qa/report/tc-report/testcase-report.md, testcase-results.xml | report | testcase_report.py exit 0 |
| docs/delivery/WI-20261204-04/qa/report/run_cases.py, tc13_inproc.py | script | rerun: `.venv-art/bin/python docs/delivery/WI-20261204-04/qa/report/run_cases.py` (about 2 minutes) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| check_sprites self-test | `.venv-art/bin/python tools/art/check_sprites.py --self-test` | 0 | PASS |
| pack_strips self-test | `.venv-art/bin/python tools/art/pack_strips.py --self-test` | 0 | PASS |
| code_anims self-test | `.venv-art/bin/python tools/art/code_anims.py --self-test` | 0 | PASS |
| code_pack self-test | `.venv-art/bin/python tools/art/code_pack.py --self-test` | 0 | PASS |
| Full case runner | `.venv-art/bin/python docs/delivery/WI-20261204-04/qa/report/run_cases.py` | 0 | 49 cases, 183 steps, 162 commands, 0 failed steps |
| Report | `python3 testcase_report.py results.json --out tc-report` | 0 | 49/49 passed |
| TC-10 gate, all recorded | `check_sprites.py <fixture>/public/art/sprites --gates` | 0 | no failure when pilot and gates 1 and 2 are recorded |
| TC-10 gate, no gate for batch 2 (W090 folder present) | same | 1 | names W090, clause (l) |
| TC-10 gate, quote not in handoff.md | same | 1 | (l) quote |
| TC-10 gate, date not after previous | same | 1 | (l) date |
| TC-10 gate, role in no batch | same | 1 | (l) V002 |
| TC-10 gate, pilot entry missing | same | 1 | (l) W090 |
| TC-10 gate, entry lacks date, quote, batch id (three runs) | same | 1, 1, 1 | (l) entry lacks |
| TC-10 gate, quote differs in case | same | 1 | (l) quote |
| TC-10 held role, no set for W090 | `check_sprites.py <fixture>/art/work/staging/batch-2 --batch 2` | 1 | names W090 |
| TC-10 held role, ruled with quote in handoff.md | same | 0 | passes |
| TC-10 held role, ruling quote not in handoff.md | same | 1 | fails |
| TC-10 real tree | `check_sprites.py public/art/sprites --gates --public-guard` | 0 | real gates and guard pass |
| TC-Q04 ignore rules | `git check-ignore -q .venv-art`; `... art/work`; `... art/pilot` | 0, 0, 0 | each ignored; `art/concepts`, `art/batches`, `public/art` not ignored |
| TC-Q21 nonexistent root | `check_sprites.py <fixture>/nonexistent` | 2 | usage error, no traceback; also no args, unknown flag, `--batch abc`, `--batch 9`, `--report` without path, `--concepts-only` without ids: exit 2 each |
| TC-01 runner steps | 7 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python -c import numpy; from PIL import feat` | 0 x6, 1 x1 | commands.json lists each with its exit code |
| TC-02 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x1 | commands.json lists each with its exit code |
| TC-03 runner steps | 3 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x3 | commands.json lists each with its exit code |
| TC-04 runner steps | 6 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x5, 1 x1 | commands.json lists each with its exit code |
| TC-05 runner steps | 5 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x1, 1 x4 | commands.json lists each with its exit code |
| TC-06 runner steps | 3 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x2, 1 x1 | commands.json lists each with its exit code |
| TC-07 runner steps | 3 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x3 | commands.json lists each with its exit code |
| TC-08 runner steps | 2 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x2 | commands.json lists each with its exit code |
| TC-09 runner steps | 5 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/check_sprites.py art/pilot/` | 0 x5 | commands.json lists each with its exit code |
| TC-10 runner steps | 14 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x3, 1 x11 | commands.json lists each with its exit code |
| TC-11 runner steps | 4 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/check_sprites.py public/art` | 0 x2, 1 x2 | commands.json lists each with its exit code |
| TC-12 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/check_sprites.py --portrait` | 0 x1 | commands.json lists each with its exit code |
| TC-13 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /Users/devvirgo/Workspace/primetech/w` | 0 x1 | commands.json lists each with its exit code |
| TC-14 runner steps | 5 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/code_anims.py V050 --rig /v` | 0 x3, 1 x2 | commands.json lists each with its exit code |
| TC-Q01 runner steps | 2 commands, e.g. `grep -c '^## \(Route\/Disclosure\/Make or re-make a role\/Frame table\/Byte budget\/Checker rules\/Rights rule` | 0 x2 | commands.json lists each with its exit code |
| TC-Q02 runner steps | 1 commands, e.g. `grep -c '^numpy==\/^Pillow==' tools/art/requirements.txt` | 0 x1 | commands.json lists each with its exit code |
| TC-Q03 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/pip freeze` | 0 x1 | commands.json lists each with its exit code |
| TC-Q04 runner steps | 4 commands, e.g. `git check-ignore -q .venv-art` | 0 x4 | commands.json lists each with its exit code |
| TC-Q05 runner steps | 1 commands, e.g. `test -s docs/delivery/WI-20261204-04/evidence/doctor.json && python3 -c "import json;json.load(open('docs/deli` | 0 x1 | commands.json lists each with its exit code |
| TC-Q06 runner steps | 4 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x1, 1 x3 | commands.json lists each with its exit code |
| TC-Q07 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x1 | commands.json lists each with its exit code |
| TC-Q08 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x1 | commands.json lists each with its exit code |
| TC-Q09 runner steps | 5 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x5 | commands.json lists each with its exit code |
| TC-Q10 runner steps | 8 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x2, 1 x6 | commands.json lists each with its exit code |
| TC-Q11 runner steps | 8 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x3, 1 x5 | commands.json lists each with its exit code |
| TC-Q12 runner steps | 3 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x1, 1 x2 | commands.json lists each with its exit code |
| TC-Q13 runner steps | 4 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x2, 1 x2 | commands.json lists each with its exit code |
| TC-Q14 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x1 | commands.json lists each with its exit code |
| TC-Q16 runner steps | 6 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x1, 1 x5 | commands.json lists each with its exit code |
| TC-Q17 runner steps | 7 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x1, 1 x6 | commands.json lists each with its exit code |
| TC-Q21 runner steps | 8 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x1, 2 x7 | commands.json lists each with its exit code |
| TC-Q22 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x1 | commands.json lists each with its exit code |
| TC-Q24 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x1 | commands.json lists each with its exit code |
| TC-Q25 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x1 | commands.json lists each with its exit code |
| TC-Q30 runner steps | 2 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x2 | commands.json lists each with its exit code |
| TC-Q31 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x1 | commands.json lists each with its exit code |
| TC-Q32 runner steps | 5 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 1 x5 | commands.json lists each with its exit code |
| TC-Q33 runner steps | 4 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python /var/folders/qm/70rq53357tdfqpqsnq5ld` | 0 x2, 1 x2 | commands.json lists each with its exit code |
| TC-Q35 runner steps | 4 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/pack_strips.py --frames /va` | 1 x4 | commands.json lists each with its exit code |
| TC-Q36 runner steps | 2 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/pack_strips.py --frames /va` | 0 x1, 1 x1 | commands.json lists each with its exit code |
| TC-Q37 runner steps | 2 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/pack_strips.py --frames /va` | 1 x2 | commands.json lists each with its exit code |
| TC-Q39 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/pack_strips.py --frames /va` | 2 x1 | commands.json lists each with its exit code |
| TC-Q40 runner steps | 1 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/pack_strips.py --frames /va` | 0 x1 | commands.json lists each with its exit code |
| TC-Q41 runner steps | 9 commands, e.g. `/Users/devvirgo/Workspace/primetech/werewolf-racing/.venv-art/bin/python tools/art/check_sprites.py --concepts` | 0 x9 | commands.json lists each with its exit code |
| TC-Q46 runner steps | 1 commands, e.g. `git ls-files 'art/work/*' '*board-*' '*contact*' / wc -l` | 0 x1 | commands.json lists each with its exit code |
| TC-Q50 runner steps | 1 commands, e.g. `grep -rilE 'ultimate deluxe/official/chính thức' art/concepts art/batches public/art / head` | 0 x1 | commands.json lists each with its exit code |
| TC-Q51 runner steps | 1 commands, e.g. `find public/art -type f -size +220k / wc -l; find public art/concepts art/batches -iname '*run-cycle*' / wc -l` | 0 x1 | commands.json lists each with its exit code |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| TC-01 | met | TC-01 runner steps, exit 0 x6 and 1 x1 (6-frame idle) |
| TC-02 | met | TC-02 runner steps, exit 1 naming V001 (b) |
| TC-03 | met | TC-03 runner steps, exit 1 x3 (c) |
| TC-04 | met | TC-04 runner steps, exit 1 for stray alpha, exit 0 on packed output |
| TC-05 | met | TC-05 runner steps, exit 1 x4 (g)(g)(f)(e); centroid 49 case exit 0 |
| TC-06 | met | TC-06 runner steps, exit 0 with (h) warning; just under no warning; --totals exit 1 |
| TC-07 | met | TC-07 runner steps, exit 1 x3 (i) |
| TC-08 | met | TC-08 runner steps, exit 1 for concept and for .svg and .json rig (j) |
| TC-09 | met | TC-09 runner steps, exit 0 x5 |
| TC-10 | met | the sixteen TC-10 rows under Checks run above, exit codes 0 or 1 as stated |
| TC-11 | met | TC-11 runner steps: real totals exit 0, N+M=195, 194 roles exit 1, patched limit exit 1 and 0 |
| TC-12 | n/a | ledger ruling: no card file; AC-FE-09 n/a. The T-FE-10 command exits 0 on the empty folder (TC-12 step, exit 0) |
| TC-13 | met | TC-13 runner step: tc13_inproc.py exit 0 (112 frames, warnings, public guard, changed sheet exits 2) |
| TC-14 | met | TC-14 runner steps, exit 0 x3 and 1 x2 (missing arm_f, second run) |
| TC-Q01 | met | Checks run, TC-Q01 row |
| TC-Q02 | met | Checks run, TC-Q02 row |
| TC-Q03 | met | Checks run, TC-Q03 row |
| TC-Q04 | met | TC-Q04 ignore rules row: three single-path runs, exit 0 each |
| TC-Q05 | met | Checks run, TC-Q05 row |
| TC-Q06 | met | Checks run, TC-Q06 row |
| TC-Q07 | met | Checks run, TC-Q07 row |
| TC-Q08 | met | Checks run, TC-Q08 row |
| TC-Q09 | met | Checks run, TC-Q09 row |
| TC-Q10 | met | Checks run, TC-Q10 row |
| TC-Q11 | met | Checks run, TC-Q11 row |
| TC-Q12 | met | Checks run, TC-Q12 row |
| TC-Q13 | met | Checks run, TC-Q13 row |
| TC-Q14 | met | Checks run, TC-Q14 row |
| TC-Q15 | met | covered by TC-06 (just under and just over 64,000 bytes) |
| TC-Q16 | met | Checks run, TC-Q16 row |
| TC-Q17 | met | Checks run, TC-Q17 row |
| TC-Q21 | met | TC-Q21 nonexistent root row: exit 2 |
| TC-Q22 | met | Checks run, TC-Q22 row |
| TC-Q23 | met | check_sprites self-test row, exit 0 |
| TC-Q24 | met | Checks run, TC-Q24 row |
| TC-Q25 | met | Checks run, TC-Q25 row |
| TC-Q26 | met | covered by the TC-10 rows |
| TC-Q30 | met | Checks run, TC-Q30 row |
| TC-Q31 | met | Checks run, TC-Q31 row |
| TC-Q32 | met | Checks run, TC-Q32 row |
| TC-Q33 | met | Checks run, TC-Q33 row |
| TC-Q35 | met | Checks run, TC-Q35 row |
| TC-Q36 | met | Checks run, TC-Q36 row |
| TC-Q37 | met | Checks run, TC-Q37 row |
| TC-Q38 | met | in-process geometry steps in results.json (1024 x 128, png equals webp, row 119, centroid) |
| TC-Q39 | met | Checks run, TC-Q39 row |
| TC-Q40 | met | Checks run, TC-Q40 row |
| TC-Q41 | met | Checks run, TC-Q41 row |
| TC-Q46 | met | Checks run, TC-Q46 row |
| TC-Q48 | met | in-process comparison with the independent A-86 computation, results.json |
| TC-Q50 | met | Checks run, TC-Q50 row |
| TC-Q51 | met | Checks run, TC-Q51 row |
| TC-Q18, Q19, Q20, Q27, Q29, Q34 | n/a | manual: need hash-crafted cells, a doctored sheet (not saved), a portrait command or card file; Q27 and Q29 are covered by TC-11's 194-role and patched-limit runs |
| TC-Q42, Q43, Q44, Q45, Q47 | n/a | manual: image or prose content reads |
| TC-Q49, Q52 | n/a | Q49 covered by TC-10; Q52 is WI-03 behaviour |

### Assumptions
- Same as attempt 1: fixture strips use the checker repo's `synth_figure` and `write_set` helpers; the checker under test always ran as a CLI against a copy of tools/art; the example sheet is symlinked, never copied or saved, and TC-13 reads it in memory.
- (e) is 64 ± 16 and the (h) threshold is 64,000 bytes, per v2; superseded v1 items (Codex route, ±12 centroid, 128 px bands, 640 KB) are not run.
- Rows that say "Checks run, <TC> row" refer to that case's commands tagged in commands.json (each with its exit code); the per-case summary rows are in the table above.

### Open questions
- None. G-04 to G-10 stay unspecified in the Brief.

### Handoff notes for next lane
- None.
