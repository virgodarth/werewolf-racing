# WI-20261204-04 batch 3 report

**Status:** batch 3 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers (A-97), judged from the section "Checker numbers measured on this batch" below: (c) the baseline rows, (f) the height spread, (g) the frame-difference limits and (k) the lookalike threshold. Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-3-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-3 --batch 3`: 25 of 25 roles pass every clause.
**Bytes:** 131,136 bytes of lossless WebP for 25 roles, about 5.2 KB a role (warning at 64,000 bytes a role).
**Time:** 25 new roles in about 9 minutes of session time from the first concept to the last packed set, about 0.4 minutes a role (A-102 target: at most 10 minutes a role). The rigs were drawn in groups, so per-role minutes are not measured; this replaces AC-FE-07's per-role minutes by a ruling recorded in the run ledger.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 25 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 51.1 to 73.1 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 3.8% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 112 pixels; run IoU 0.74 to 0.89 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 11 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 11 to 18 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 1 bit below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

Re-renders and checker warnings: I147: 2 render(s). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|
| I143 | Cult Acolyte | 5,316 | pass | 52.9 to 63.6 | 1.9% | 0.83 to 0.87 | 18 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.3607, threshold [0.8, 1.25] |
| N183 | The Forgotten | 4,806 | pass | 53.4 to 63.8 | 1.9% | 0.75 to 0.84 | 14 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.2831, threshold [0.8, 1.25] |
| V014 | Truthkeeper | 4,854 | pass | 51.8 to 64.3 | 1.9% | 0.83 to 0.87 | 13 | `l_corners` fail, value 13, threshold 10 |
| W089 | Rabid Wolf | 4,708 | pass | 61.0 to 68.5 | 2.0% | 0.79 to 0.86 | 16 | `l_corners` fail, value 12, threshold 10 |
| I144 | Plague Lord | 6,382 | pass | 53.0 to 65.5 | 1.9% | 0.78 to 0.82 | 13 | `l_corners` fail, value 20, threshold 10; `seam:idle` fail, value 1.32, threshold [0.8, 1.25] |
| N184 | Soulbound | 4,922 | pass | 55.4 to 73.1 | 1.9% | 0.76 to 0.84 | 13 | none |
| V015 | Census Keeper | 4,998 | pass | 51.5 to 63.7 | 2.1% | 0.78 to 0.86 | 15 | `l_corners` fail, value 16, threshold 10 |
| W090 | Execution Wolf | 5,838 | pass | 61.5 to 70.1 | 1.9% | 0.81 to 0.86 | 11 | `l_corners` fail, value 11, threshold 10 |
| I145 | Demon | 5,276 | pass | 58.5 to 72.0 | 1.9% | 0.74 to 0.80 | 14 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.3054, threshold [0.8, 1.25] |
| N185 | The Herald | 4,916 | pass | 52.5 to 66.9 | 1.9% | 0.78 to 0.89 | 14 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.4573, threshold [0.8, 1.25] |
| V016 | Bodyguard | 5,422 | pass | 53.9 to 63.0 | 2.0% | 0.80 to 0.84 | 12 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.2527, threshold [0.8, 1.25] |
| W091 | Ambush Wolf | 4,820 | pass | 61.9 to 68.9 | 2.2% | 0.79 to 0.86 | 13 | none |
| I146 | Banshee | 5,120 | pass | 54.6 to 68.0 | 2.0% | 0.84 to 0.87 | 17 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.3664, threshold [0.8, 1.25] |
| N186 | Moon Child | 4,508 | pass | 53.0 to 66.1 | 2.2% | 0.81 to 0.87 | 17 | `l_corners` fail, value 13, threshold 10 |
| V017 | Priest | 4,106 | pass | 51.8 to 64.1 | 1.9% | 0.83 to 0.87 | 13 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.5503, threshold [0.8, 1.25]; `seam:victory` fail, value 1.3617, threshold [0.8, 1.25] |
| W092 | Bone Crusher | 6,110 | pass | 60.1 to 68.7 | 3.8% | 0.81 to 0.88 | 12 | none |
| I147 | Revenant | 5,172 | pass | 55.8 to 66.6 | 1.9% | 0.80 to 0.84 | 12 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.4576, threshold [0.8, 1.25] |
| N187 | The Wanderer | 6,202 | pass | 53.7 to 65.2 | 1.9% | 0.80 to 0.86 | 12 | `l_corners` fail, value 17, threshold 10; `seam:idle` fail, value 1.3314, threshold [0.8, 1.25] |
| V018 | Witch | 5,668 | pass | 51.6 to 64.0 | 1.9% | 0.81 to 0.86 | 15 | `l_corners` fail, value 17, threshold 10; `seam:idle` fail, value 1.2546, threshold [0.8, 1.25] |
| W093 | Night Stalker | 5,106 | pass | 62.8 to 70.1 | 2.2% | 0.78 to 0.84 | 11 | `l_corners` fail, value 14, threshold 10 |
| I148 | Necromancer | 4,344 | pass | 53.7 to 65.2 | 2.1% | 0.84 to 0.88 | 15 | `ground_row` fail, value 2, threshold 0 |
| N188 | The Mimic | 4,630 | pass | 51.8 to 64.6 | 2.0% | 0.80 to 0.86 | 16 | `l_corners` fail, value 14, threshold 10 |
| V019 | Herbalist | 5,860 | pass | 51.1 to 62.7 | 1.9% | 0.78 to 0.86 | 16 | `l_corners` fail, value 14, threshold 10 |
| W094 | Blood Hunter | 6,394 | pass | 58.2 to 66.9 | 1.8% | 0.77 to 0.83 | 12 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.443, threshold [0.8, 1.25] |
| I149 | Shadow King | 5,658 | pass | 52.7 to 66.3 | 3.6% | 0.81 to 0.86 | 12 | `l_corners` fail, value 14, threshold 10 |

## For Virgo's review

- Concepts: the 25 new concepts are in `art/concepts/visual-concepts.json`.
- I147 Revenant was redrawn once in this batch: the first design (navy coat, dark hair) put its defeat crouch at exactly 10 bits from the example's dark-coated vampire, a lookalike warning. The redesign (sea-green coat, red head-scarf) clears it; its concept text was updated to match.
- Faces that read weakly at 1.0x, candidates for a retake if you want one: V017 Priest and I148 Necromancer (bald heads, small features).
- I145 Demon, I146 Banshee, I147 Revenant, I148 Necromancer and I149 Shadow King were drawn away from the example's red winged demon, blue ghosts, skeleton and hooded mages; compare them by eye on the sheet.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
