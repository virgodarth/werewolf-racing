# WI-20261204-04 batch 1 report

**Status:** batch 1 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers (c), (f), (g) and (k) from the measurements below (A-97). Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-1-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-1 --batch 1`: 25 of 25 roles pass every clause.
**Bytes:** 139,090 bytes of lossless WebP for 25 roles, about 5.6 KB a role (warning at 64,000 bytes a role).
**Time:** 21 new roles in about 12 minutes of session time from the first concept to the last packed set, about 0.6 minutes a role (A-102 target: at most 10). The rigs were drawn in groups, so the time is not split per role.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 25 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 51.0 to 72.6 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 4.0% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 176 pixels; run IoU 0.72 to 0.89 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 11 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 11 to 18 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 1 bit(s) below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

"Renders" counts the role's renders in this batch (1 means drawn once, with no re-render). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | Renders | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Warnings | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|---|---|
| V001 | Seer | pilot set | 6,142 | pass | 57.3 to 72.6 | 1.9% | 0.75 to 0.81 | 17 | - | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.4062, threshold [0.8, 1.25] |
| W076 | Alpha Wolf | pilot set | 6,026 | pass | 60.4 to 71.7 | 1.8% | 0.76 to 0.85 | 14 | - | `l_corners` fail, value 11, threshold 10 |
| I131 | Vampire Lord | pilot set | 6,680 | pass | 51.0 to 66.3 | 1.8% | 0.72 to 0.79 | 11 | - | `l_corners` fail, value 20, threshold 10; `seam:idle` fail, value 1.6171, threshold [0.8, 1.25]; `seam:victory` fail, value 1.2689, threshold [0.8, 1.25] |
| N172 | Wild Child | pilot set | 5,620 | pass | 53.8 to 67.2 | 2.1% | 0.77 to 0.84 | 15 | - | `l_corners` fail, value 16, threshold 10 |
| V002 | Aura Seer | 2 | 5,434 | pass | 56.7 to 69.1 | 1.9% | 0.82 to 0.85 | 17 | - | `l_corners` fail, value 16, threshold 10; `seam:idle` fail, value 1.808, threshold [0.8, 1.25] |
| W077 | White Wolf | 1 | 5,460 | pass | 57.8 to 67.9 | 1.8% | 0.77 to 0.84 | 17 | - | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.3064, threshold [0.8, 1.25] |
| I132 | Vampire | 1 | 4,616 | pass | 52.1 to 64.4 | 1.9% | 0.82 to 0.88 | 12 | - | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.3834, threshold [0.8, 1.25] |
| N171 | Cursed Villager | 1 | 6,012 | pass | 55.1 to 65.6 | 1.9% | 0.77 to 0.86 | 13 | - | `l_corners` fail, value 19, threshold 10 |
| V003 | Apprentice Seer | 1 | 5,194 | pass | 54.1 to 68.0 | 2.0% | 0.77 to 0.84 | 16 | - | `l_corners` fail, value 15, threshold 10 |
| W078 | Dire Wolf | 1 | 5,576 | pass | 59.7 to 69.1 | 1.9% | 0.84 to 0.88 | 11 | - | `l_corners` fail, value 12, threshold 10 |
| I133 | Vampire Queen | 1 | 5,946 | pass | 53.8 to 66.7 | 1.9% | 0.80 to 0.86 | 15 | - | `l_corners` fail, value 11, threshold 10 |
| N173 | Drunk | 1 | 5,112 | pass | 52.4 to 64.9 | 1.9% | 0.82 to 0.88 | 18 | - | `l_corners` fail, value 15, threshold 10 |
| V004 | Oracle | 1 | 5,814 | pass | 54.1 to 64.1 | 1.9% | 0.80 to 0.83 | 11 | - | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.4447, threshold [0.8, 1.25]; `ground_row` fail, value 4, threshold 0; `margins` fail, value 1, threshold 1 |
| W079 | Blood Alpha | 1 | 6,268 | pass | 59.7 to 69.5 | 1.8% | 0.81 to 0.85 | 14 | - | `l_corners` fail, value 11, threshold 10 |
| I134 | Blood Knight | 1 | 5,506 | pass | 52.6 to 62.0 | 1.9% | 0.77 to 0.83 | 13 | - | `l_corners` fail, value 15, threshold 10; `seam:victory` fail, value 1.2793, threshold [0.8, 1.25] |
| N174 | Lycan | 1 | 5,854 | pass | 53.1 to 65.9 | 1.9% | 0.77 to 0.82 | 13 | - | `l_corners` fail, value 16, threshold 10 |
| V005 | Detective | 1 | 5,646 | pass | 57.3 to 65.3 | 1.9% | 0.75 to 0.80 | 13 | - | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.6732, threshold [0.8, 1.25] |
| W080 | Elder Wolf | 1 | 5,664 | pass | 60.5 to 67.8 | 4.0% | 0.78 to 0.84 | 14 | - | `l_corners` fail, value 13, threshold 10 |
| I135 | Nosferatu | 1 | 4,412 | pass | 51.4 to 62.9 | 2.0% | 0.86 to 0.89 | 13 | - | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.4673, threshold [0.8, 1.25]; `seam:victory` fail, value 1.3191, threshold [0.8, 1.25] |
| N175 | The Thing | 1 | 4,940 | pass | 58.2 to 68.6 | 2.3% | 0.80 to 0.86 | 14 | - | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.7998, threshold [0.8, 1.25] |
| V006 | Investigator | 1 | 5,680 | pass | 54.9 to 65.4 | 1.9% | 0.74 to 0.82 | 15 | - | `l_corners` fail, value 13, threshold 10 |
| W081 | Shadow Alpha | 1 | 5,668 | pass | 60.2 to 69.0 | 1.9% | 0.81 to 0.87 | 13 | - | `l_corners` fail, value 18, threshold 10; `seam:idle` fail, value 1.2561, threshold [0.8, 1.25] |
| I136 | Blood Seer | 1 | 5,070 | pass | 53.8 to 64.4 | 1.9% | 0.80 to 0.86 | 14 | - | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.5344, threshold [0.8, 1.25] |
| N176 | Mirror Soul | 1 | 5,550 | pass | 53.7 to 66.1 | 1.9% | 0.75 to 0.84 | 18 | - | `l_corners` fail, value 17, threshold 10; `seam:idle` fail, value 1.3833, threshold [0.8, 1.25] |
| V007 | Archivist | 1 | 5,200 | pass | 52.2 to 66.1 | 2.0% | 0.80 to 0.86 | 15 | - | `l_corners` fail, value 11, threshold 10 |

## For Virgo's review

- Concepts: the 21 new concepts are in `art/concepts/visual-concepts.json`.
- Faces that read weakly at 1.0x, candidates for a retake if you want one: N176 Mirror Soul and V007 Archivist (pale head, small features), I135 Nosferatu (bald head, ear behind). W081 Shadow Alpha's pale snout reads a little like a beak.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
- The four pilot roles are copied unchanged from `art/pilot/code/`.
