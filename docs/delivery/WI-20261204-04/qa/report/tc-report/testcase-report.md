# Test execution report — WI-20261204-04 QA part 2 (Brief v2, no browser)

**Environment**: local CLI, .venv-art, commit a0397d2 content · **Date**: 2026-12-09 · **Executed by**: Claude QA lane

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 49 | 46 | 2 | 0 | 1 | 96% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | A valid set passes; 6-frame idle fails (b) |  | ✅ Pass |  |
| TC-02 | Run strip of 7 cells (896 x 128) fails (b) |  | ✅ Pass |  |
| TC-03 | Baseline (c): row 121, row 5, idle never reaches row 119 |  | ✅ Pass |  |
| TC-04 | Stray alpha: checker rejects (d), packer cleans |  | ✅ Pass |  |
| TC-05 | Inconsistent frames: (g), (g), (f), (e); centroid 49 passes (e) |  | ✅ Pass |  |
| TC-06 | Heavy set warns (h) above 64,000 bytes; --totals with one failing role exits 1 |  | ✅ Pass |  |
| TC-07 | Missing or false provenance fails (i) |  | ✅ Pass |  |
| TC-08 | Forbidden words in a concept or a spec file fail (j) |  | ✅ Pass |  |
| TC-09 | Pilot evidence stands (v2) |  | ✅ Pass |  |
| TC-10 | Gate records (l) and held role |  | ✅ Pass |  |
| TC-11 | Totals over the real delivered tree |  | ✅ Pass |  |
| TC-12 | Card file becomes a checked portrait |  | ⏸ Not run |  |
| TC-13 | Lookalike guard (k) and public guard |  | ✅ Pass |  |
| TC-14 | Code-route helpers write and pack a role |  | ✅ Pass |  |
| TC-Q01 | README has the 7 sections; grep bites |  | ✅ Pass |  |
| TC-Q02 | Pins in requirements.txt |  | ✅ Pass |  |
| TC-Q03 | Installed versions equal the pins |  | ✅ Pass |  |
| TC-Q04 | Ignore rules |  | ❌ Fail |  |
| TC-Q05 | doctor.json |  | ✅ Pass |  |
| TC-Q06 | (a) missing strips |  | ✅ Pass |  |
| TC-Q07 | (a) webp and png differ in one pixel |  | ✅ Pass |  |
| TC-Q08 | (a) lossy webp |  | ✅ Pass |  |
| TC-Q09 | (b) sizes |  | ✅ Pass |  |
| TC-Q10 | (c) boundaries |  | ✅ Pass |  |
| TC-Q11 | (d) boundaries |  | ✅ Pass |  |
| TC-Q12 | (e) centroid, empty cell |  | ✅ Pass |  |
| TC-Q13 | (f) height 10% |  | ✅ Pass |  |
| TC-Q14 | (g) identical cells in victory |  | ✅ Pass |  |
| TC-Q16 | (i) provenance variants |  | ✅ Pass |  |
| TC-Q17 | (j) concept rules |  | ✅ Pass |  |
| TC-Q21 | CLI usage errors |  | ❌ Fail |  |
| TC-Q22 | --report |  | ✅ Pass |  |
| TC-Q24 | Two roots |  | ✅ Pass |  |
| TC-Q25 | --batch k membership |  | ✅ Pass |  |
| TC-Q30 | Portraits: absent / empty folder |  | ✅ Pass |  |
| TC-Q31 | Valid pair |  | ✅ Pass |  |
| TC-Q32 | Invalid portraits |  | ✅ Pass |  |
| TC-Q33 | Portrait file names (gap G-08) |  | ✅ Pass |  |
| TC-Q35 | Packer frame counts |  | ✅ Pass |  |
| TC-Q36 | Packer order of numbered frames |  | ✅ Pass |  |
| TC-Q37 | Packer oversize / tiny / transparent |  | ✅ Pass |  |
| TC-Q38 | Packer geometry |  | ✅ Pass |  |
| TC-Q39 | Packer unknown anim |  | ✅ Pass |  |
| TC-Q40 | Packer leaves sources untouched |  | ✅ Pass |  |
| TC-Q41 | Concepts real file |  | ✅ Pass |  |
| TC-Q46 | Nothing unapproved is tracked |  | ✅ Pass |  |
| TC-Q48 | batches.json membership per A-86 |  | ✅ Pass |  |
| TC-Q50 | No banned words in committed art text |  | ✅ Pass |  |
| TC-Q51 | No reference-sheet copy; file sizes |  | ✅ Pass |  |

### TC-12 — Card file becomes a checked portrait (⏸ Not run)

Preconditions: AC-FE-09

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | AC-FE-09 check command on the absent real folder | exit 0 | exit 0 | ✅ Pass |  |

Notes: The processing half cannot run: no card file has arrived (public/art/portraits and art/work/cards do not exist) and no T-FE-10 processing command exists in the Brief's API sketch (checker --portraits only checks). Only the check half ran: AC-FE-09's own command exits 0 on the absent folder, and TC-Q30..Q33 ran on fixtures.

### TC-Q04 — Ignore rules (❌ Fail)

Preconditions: AC-FE-01 (b)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | BRIEF COMMAND AS WRITTEN: git check-ignore -q with 3 paths | exit 0 | exit 128 (git: -q is only valid with a single pathname) | ❌ Fail |  |
| 2 | git check-ignore without -q lists all three | 3 lines | 3 | ✅ Pass |  |
| 3 | committed paths art/concepts art/batches public/art are NOT ignored | 111 | 111 | ✅ Pass |  |

### TC-Q21 — CLI usage errors (❌ Fail)

Preconditions: API sketch errors

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | no arguments | exit 2, no traceback | exit 2 | ✅ Pass |  |
| 2 | unknown flag | exit 2, no traceback | exit 2 | ✅ Pass |  |
| 3 | --batch abc | exit 2, no traceback | exit 2 | ✅ Pass |  |
| 4 | --batch 9 | exit 2, no traceback | exit 2 | ✅ Pass |  |
| 5 | --report without a path | exit 2, no traceback | exit 2 | ✅ Pass |  |
| 6 | --concepts-only without ids | exit 2, no traceback | exit 2 | ✅ Pass |  |
| 7 | nonexistent root (gap G-05: 1 or 2 accepted) | exit 1 or 2, no traceback | exit 0; /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/qa-wi04-gy6 | ❌ Fail |  |
| 8 | --ids with an id not in the roster | exit 1 or 2 | exit 1; X999 j no concept | ✅ Pass |  |

## Passed cases — evidence

- TC-01 A valid set passes; 6-frame idle fails (b)
- TC-02 Run strip of 7 cells (896 x 128) fails (b)
- TC-03 Baseline (c): row 121, row 5, idle never reaches row 119
- TC-04 Stray alpha: checker rejects (d), packer cleans
- TC-05 Inconsistent frames: (g), (g), (f), (e); centroid 49 passes (e)
- TC-06 Heavy set warns (h) above 64,000 bytes; --totals with one failing role exits 1
- TC-07 Missing or false provenance fails (i)
- TC-08 Forbidden words in a concept or a spec file fail (j)
- TC-09 Pilot evidence stands (v2)
- TC-10 Gate records (l) and held role
- TC-11 Totals over the real delivered tree
- TC-13 Lookalike guard (k) and public guard
- TC-14 Code-route helpers write and pack a role
- TC-Q01 README has the 7 sections; grep bites
- TC-Q02 Pins in requirements.txt
- TC-Q03 Installed versions equal the pins
- TC-Q05 doctor.json
- TC-Q06 (a) missing strips
- TC-Q07 (a) webp and png differ in one pixel
- TC-Q08 (a) lossy webp
- TC-Q09 (b) sizes
- TC-Q10 (c) boundaries
- TC-Q11 (d) boundaries
- TC-Q12 (e) centroid, empty cell
- TC-Q13 (f) height 10%
- TC-Q14 (g) identical cells in victory
- TC-Q16 (i) provenance variants
- TC-Q17 (j) concept rules
- TC-Q22 --report
- TC-Q24 Two roots
- TC-Q25 --batch k membership
- TC-Q30 Portraits: absent / empty folder
- TC-Q31 Valid pair
- TC-Q32 Invalid portraits
- TC-Q33 Portrait file names (gap G-08)
- TC-Q35 Packer frame counts
- TC-Q36 Packer order of numbered frames
- TC-Q37 Packer oversize / tiny / transparent
- TC-Q38 Packer geometry
- TC-Q39 Packer unknown anim
- TC-Q40 Packer leaves sources untouched
- TC-Q41 Concepts real file
- TC-Q46 Nothing unapproved is tracked
- TC-Q48 batches.json membership per A-86
- TC-Q50 No banned words in committed art text
- TC-Q51 No reference-sheet copy; file sizes
