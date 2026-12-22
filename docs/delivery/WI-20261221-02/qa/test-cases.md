# WI-20261221-02 test cases

Brief SB-WI-20261221-02-v2 (75 roles approved, 120 missing; batches 4 to 8 and round R are not made); stories 9.1, 9.2 and Task 9.a of Epic-9 (`requirements-delta.md`). Base `2af880c` plus working tree, uncommitted. Results: `run-report.md`.

There is no browser, URL or e2e folder. How each case is proven:

| Mark | Meaning |
|---|---|
| spec | Drafted in `specs/sheet_cases.py` (test names carry the TC ID). It runs the real CLIs in a throwaway copy of the files they need and makes no image call. Run: `.venv-art/bin/python docs/delivery/WI-20261221-02/qa/specs/sheet_cases.py -v`. Two exact-limit cases run in process (class `Edges`) |
| self-test | The tool's own `--self-test`; the case names the clause to look for in its output and code |
| run | A checker or shell command on the real pilot, batch or closing output |
| manual: Virgo | Virgo looks at the board; no tool can judge it |

PY = `.venv-art/bin/python`; PROMPT, CHECK and BOARD = `PY tools/art/sheet_prompt.py`, `check_sheets.py` and `sheet_board.py`. Every "exit 1" also means no Python traceback.

## A. Brief cases (IDs kept)

| TC | AC / story | Preconditions and data | Steps | Expected | Proof |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01 (a)(b)(d); 9.1 | Shipped W076 set | PROMPT W076 pass 1 take 1 into a new folder | Exit 0; exactly four files. `ref-rig.png` 1024 px tall; `ref-idle.png` 512 × 512 and pixel-equal to idle cell 0 scaled 4× nearest; neither has the sha256 of `run-cycle-reference.png`. Prompt holds title, five panels, four swatches with hex, tartan, three variants, size, W076's `name_en`, faction, `ability_en`, `concept_en`. `labels.txt` holds the A-540 list | spec; skin-rule wording: read `prompt.txt` against FR-157 |
| TC-02 | AC-FE-01 (c), AC-FE-02 (b); 9.1 | Each Brief text once in `--change`, once in the concept | PROMPT W076 | "official look", "Ultimate Deluxe style", "chính thức": exit 1 and no `prompt.txt`. "unofficial expansion": exit 0. The provenance half is in TC-Q16 | spec |
| TC-03 | AC-FE-01 (e); 9.2 | Ledger with 6 N172 calls | PROMPT N172 pass 2 take 1 | Exit 1; nothing written | spec |
| TC-04 | AC-FE-01 (f), AC-FE-02 (e); 9.1 | Free space faked at exactly 10 GiB and 1 byte less; 9 GiB in the self-tests | Preflight and PROMPT | 9 GiB and 10 GiB less 1 byte: refused, nothing written. Exactly 10 GiB: passes ("less than 10 GiB") | spec (`Edges`) and self-test (free space printed) |
| TC-05 | AC-FE-02 (e); Task 9.a | `resolve` faked to TOOL_UNAVAILABLE (exit 3) | `CHECK --preflight` | Exit 1; ledger unchanged; no call to any other route | self-test; read the code: only `resolve --route codex-cli` is run |
| TC-06 | AC-FE-02 (a); 9.1 | A valid V001 take; `gates.json` empty | `CHECK --approve V001 --gate pilot` | Exit 1; no `art/concept-sheets/V001/`; take still there | spec |
| TC-07 | AC-FE-02 (a)(b); 9.1 | Pilot gate approves V001; takes p1-t1 and p1-t2; a W076 take beside them | `CHECK --approve V001 --take …/p1-t2 --gate pilot`, then `CHECK art/concept-sheets --ids V001` | Both exit 0. WebP 1536 × 1024, ≤ 500,000 bytes. All 13 provenance fields filled; hashes match file, raw, prompt and both references. Only `approved.png` (the raw bytes) remains for V001; W076's take untouched | spec |
| TC-08 | AC-FE-03; 9.1 | Two roles, one with no take left | BOARD | Row 1: take, idle frame at 4×, `concept_en`, "take p-t", other takes' numbers with drop reasons, label list. Row 2: "proposed missing" | self-test, then open the PNG and read both rows (G-05) |
| TC-09 | AC-FE-04; 9.1 | Pilot made, gate not recorded | Run AC-FE-04's pre-gate command. List `reserved` rows under `art/work/concept-sheets/` whose role is not a pilot role | Exit 0, four report rows with reservation ids, minutes and pick. The list is empty until `gates.json` holds the pilot entry; afterwards no such row predates it | run |
| TC-10 | AC-FE-05 (a)(c); 9.2 | The one real rejection: N171 at batch 1, "fur on one arm only, in both views" | N171's ledger rows, approved prompt hash (change text from `envelopes/FE-6.md`), gate 2 entry | At most 3 pass 2 calls; the approved take's prompt holds the change; approved or listed missing, with no later call. Second rejection or all dropped: "proposed missing", id only in `missing` | run; tool half: TC-Q04, TC-Q09, TC-Q20, self-tests (h) |
| TC-11 | AC-FE-06; 9.2 | Item closed at 75 | `CHECK --totals`, `CHECK art/concept-sheets --all`, `CHECK --guard 2af880c` | All exit 0; 75 approved, 120 missing; ≤ 97,500,000 bytes; closing report names each missing id | run; synthetic halves: spec |
| TC-12 | AC-DC-01 | README section written | The AC's `grep`, then doc_audit.py; read the section | Both exit 0; section covers route and stop rule, take procedure, caps, gate file, disclosure, rights rules, and that the game never loads the sheets | run |

## B. Added cases

| TC | AC / story | Preconditions and data | Steps | Expected | Proof |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-01 (b); Q-116 | W076 | PROMPT; look for `name_vi` | Not in the prompt: labels are English and only the four named fields are used | spec, in TC-01 |
| TC-Q02 | AC-FE-01 (c); FR-165 | "OFFICIAL", "ULTIMATE deluxe", "Chính Thức", "an official, red coat" | PROMPT | Exit 1 each | spec, in TC-02 |
| TC-Q03 | AC-FE-01 (c); FR-165 | "chính thức" typed with separate accent marks (Unicode NFD) | PROMPT | Exit 1: it is the same word on screen | spec, in TC-02 |
| TC-Q04 | AC-FE-01 (e); FR-160 | 5 N172 calls, one failed (10 ledger rows), plus one W076 call; then a 6th that failed | PROMPT N172 | 5 calls: exit 0. 6 calls: exit 1. Counts calls, not rows; failed ones count; other roles' do not | spec |
| TC-Q05 | AC-FE-01 (e) | p2-t3; p1-t4; p3-t1; p0-t1; p1-t0 | PROMPT | Exit 0; 1; 1; non-zero; non-zero. Nothing written on refusal | spec |
| TC-Q06 | AC-FE-01 (g) | Id Z999; W076 with its concept removed | PROMPT | Exit 1 each; nothing written | spec |
| TC-Q07 | AC-FE-01 (h) | `--out` exists with a file in it | PROMPT | Exit 1; that file is untouched | spec |
| TC-Q08 | AC-FE-01 (d); BR-28 | W076's `idle.png` is a symlink to the reference sheet | PROMPT | Exit 1; no `prompt.txt` | spec |
| TC-Q09 | AC-FE-01 (b); FR-169 | N172 pass 2 with `--change` | PROMPT | Exit 0; the change is in the prompt word for word | spec |
| TC-Q10 | AC-FE-01; FAQ Q-04 | Takes 1 and 2 of one pass | PROMPT twice | All four files identical | spec |
| TC-Q11 | AC-FE-02 (a) | V001 only in `rejected`; V001 approved at pilot but `--gate 1` given | `CHECK --approve` | Exit 1 each; nothing written or deleted | spec, in TC-06 |
| TC-Q12 | AC-FE-02 (a); FR-166 | A take that cannot reach 500,000 bytes; then a take without `job.json` | `CHECK --approve` | Refused; no take or `-in` folder deleted | spec |
| TC-Q13 | AC-FE-02 (a); FAQ Q-06 | Raw image 1024 × 1024 | `CHECK --approve` | Exit 1; not resized; take kept | spec |
| TC-Q14 | AC-FE-02 (g); A-534 | A smooth take; a noise take (831,936 bytes at quality 50) | `CHECK --fit` | Exit 0 with bytes and quality printed; exit 1, take folder unchanged | spec; read the output for bytes and quality |
| TC-Q15 | AC-FE-02 (a); NFR-73 | V001 approved; `--take` points to a W076 take with the same take name as V001's pick | `CHECK --approve V001` | Exit 1; W076's take kept (G-02) | spec |
| TC-Q16 | AC-FE-02 (b); NFR-73 | A valid V001 sheet, then one defect at a time: size, PNG format, 500,001 bytes, wrong hash, altered disclosure, other route, "official" in provenance, no provenance, no approving gate, no sheet, each of the 13 fields missing | `CHECK … --ids V001` | Each exit 1 naming V001 and the clause. The valid sheet and one of exactly 500,000 bytes exit 0 | spec; read the output for the clause |
| TC-Q17 | AC-FE-02 (b), AC-FE-04, AC-FE-06 | W076 approved at the pilot but never written | `--batch pilot`; `--all` | Exit 1 naming W076 (G-04) | spec |
| TC-Q18 | AC-FE-02 (c) | 1 approved + 194 missing; one id in neither; 195 sheets of exactly 500,000 bytes; one byte more | `CHECK --totals` | Exit 0 with missing ids listed; 1; 0; 1 | spec |
| TC-Q19 | AC-FE-02 (f); FR-159, NFR-70 | Ledger with a done and a failed call; then an open reservation; a paid row; 7 calls for one role | `CHECK --ledger pilot` | Exit 0 with both reservation ids; then exit 1 naming the role, each | spec |
| TC-Q20 | AC-FE-02 (h), AC-FE-05 (a) | N172 rejected at the pilot, a batch 2 role rejected at gate 8 | `CHECK --ledger` for pilot, 1, 2, 3, R; compare the ids printed | N172 in pilot and 1; no other pilot role in 1; the gate 8 role in 2 and R; none in 3. A role with no pass left goes to `missing` (G-01). Round R is not used in version 2; the tool still supports it | spec; batch sizes and G-01: self-test |
| TC-Q21 | AC-FE-02 (d); FR-167, NFR-75 | Throwaway git repo. Uncommitted, then committed: change in `docs/`, `art/`, `tools/art/`; edit or deletion in `src/`; new file in `public/`; `package.json`; `artwork.txt`; a file moved from `src/` to `docs/` | `CHECK --guard <start>` | First three exit 0; all others exit 1, the move included | spec |
| TC-Q22 | AC-FE-02 (e); NFR-72 | Sparse file of 3,000,000,000 bytes (G-07), then 1 byte more | `CHECK --preflight` | Passes; then fails. Prints Codex CLI version, free space and folder size | spec (`Edges`); printed line: run |
| TC-Q23 | AC-FE-03 | Picks name a take folder that does not exist (format: `sheet_board.py` docstring, G-05) | BOARD | Exit 1 naming it; no PNG written | self-test; read the code: the PNG is saved after the loop |
| TC-Q24 | AC-FE-04, AC-FE-05; NFR-71 | Pilot and batch reports | Recompute minutes per role from the ledger (A-535) | Matches the report; average ≤ 8 minutes a batch; pilot within 1 hour. No tool enforces this | run |
| TC-Q25 | AC-FE-04, AC-FE-05; FR-161, FR-162, FR-169 | Each gate entry | Find its quote in `handoff.md` and in Virgo's own message; compare dates with the next batch's first ledger row | Quote matches; no batch row predates its gate; no row for a role after it is `missing` | run |
| TC-Q26 | AC-FE-04 to 06; FR-155, FR-157, NFR-74, Q-120 | Each gate board | Virgo compares sheet, idle frame and label list | Same face, build, species, identity colours and prop; both views and five panels present; no garbled label he did not accept; nothing resembling published art | manual: Virgo; cite `handoff.md` |
| TC-Q27 | AC-FE-04 to 06; BR-27, FR-166, R-006 | After each gate | `git status --short --ignored`, `git ls-files`; `grep -r concept-sheets src public` | Takes, raws and boards are never tracked; no game file mentions the sheets | run |
| TC-Q28 | AC-FE-02 (a); FR-166, ruling G-02 | V001 approved; board picks name p1-t2; p1-t1 also exists | `CHECK --approve V001 --take …/p1-t1`; then remove the picks file and approve p1-t2 | Exit 1 each; no sheet folder; no file under the work folder changed or deleted | spec |

## Gaps and rulings (`run-ledger.md`)

| ID | Gap | Ruling | Case |
|---|---|---|---|
| G-01 | Rejected with no pass left: `rejected` or `missing`? | `missing` | TC-Q20, self-test (h) |
| G-02 | Nothing tied an approval to the picture Virgo saw | `--approve` refuses any take but the one in that gate's picks file | TC-Q15, TC-Q28 |
| G-03 | Does a call with no picture use a take number? | It keeps the number and is retried as `-r1`; it still counts to 6 | TC-Q04, self-test (e)(f) |
| G-04 | Approved but no sheet on disk | `--all` and `--batch` exit 1 | TC-Q17 |
| G-05 | Picks file format | Documented in the board tool's docstring | TC-08, TC-Q23 |
| G-06 | Which gate entry wins | The latest entry naming a role | self-test (a)(h) |
| G-07 | What 3 GB means | 3,000,000,000 bytes | TC-Q22 |
| G-08 | FR-157, FR-155's drawing and BR-28 cannot be checked by a tool | open: Virgo's eye | TC-Q26 |

No AC and no story is without a case.

## Assumptions

- The specs are one Python script, not Playwright files: there is no browser, and Playwright would add a dependency. WI-20261204-04 ran its cases the same way.
- Provenance field names are those of the Brief's section 6; the tools find the project from their own path or the working folder.
- The fixture writes the gate's picks file, as `--approve` requires (G-02).
- Under 10 GiB free the work stops by design, and the spec cases cannot run.
