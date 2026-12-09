# Test execution report — WI-20261204-04 QA part 2 (Brief v2, no browser)

**Environment**: local CLI, .venv-art, commit a0397d2 content · **Date**: 2026-12-09 · **Executed by**: Claude QA lane

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 49 | 49 | 0 | 0 | 0 | 100% |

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
| TC-12 | Card file becomes a checked portrait |  | ✅ Pass |  |
| TC-13 | Lookalike guard (k) and public guard |  | ✅ Pass |  |
| TC-14 | Code-route helpers write and pack a role |  | ✅ Pass |  |
| TC-Q01 | README has the 7 sections; grep bites |  | ✅ Pass |  |
| TC-Q02 | Pins in requirements.txt |  | ✅ Pass |  |
| TC-Q03 | Installed versions equal the pins |  | ✅ Pass |  |
| TC-Q04 | Ignore rules |  | ✅ Pass |  |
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
| TC-Q21 | CLI usage errors |  | ✅ Pass |  |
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
- TC-12 Card file becomes a checked portrait
- TC-13 Lookalike guard (k) and public guard
- TC-14 Code-route helpers write and pack a role
- TC-Q01 README has the 7 sections; grep bites
- TC-Q02 Pins in requirements.txt
- TC-Q03 Installed versions equal the pins
- TC-Q04 Ignore rules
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
- TC-Q21 CLI usage errors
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
