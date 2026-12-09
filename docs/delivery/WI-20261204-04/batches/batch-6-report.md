# WI-20261204-04 batch 6 report

**Status:** batch 6 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers (A-97; A-numbers are the assumptions in `docs/delivery/WI-20261204-04/solution-brief.md`), judged from the section "Checker numbers measured on this batch" below: (c) the baseline rows, (f) the height spread, (g) the frame-difference limits and (k) the lookalike threshold. Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-6-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-6 --batch 6`: 25 of 25 roles pass every clause.
**Bytes:** 129,738 bytes of lossless WebP for 25 roles, about 5.2 KB a role (warning at 64,000 bytes a role).
**Time:** 25 new roles in about 47 minutes of session time from the first concept to the last packed set, about 1.9 minutes a role (A-102 target: at most 10 minutes a role). The rigs were drawn in groups, so per-role minutes are not measured; this replaces AC-FE-07's per-role minutes by a ruling recorded in the run ledger.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 25 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 50.7 to 69.0 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 3.9% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 168 pixels; run IoU 0.73 to 0.90 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 11 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 11 to 19 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 1 bit below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

Re-renders and checker warnings: W116: 2 render(s); V043: 2 render(s). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|
| W109 | Moon Cursed | 4,876 | pass | 58.7 to 68.3 | 1.9% | 0.78 to 0.84 | 17 | `l_corners` fail, value 13, threshold 10 |
| I164 | Bogeyman | 5,286 | pass | 53.5 to 64.9 | 1.9% | 0.83 to 0.87 | 12 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.336, threshold [0.8, 1.25] |
| V035 | Judge | 4,792 | pass | 50.7 to 64.3 | 2.0% | 0.84 to 0.87 | 11 | `l_corners` fail, value 15, threshold 10 |
| W110 | Feral Wolf | 5,106 | pass | 59.1 to 68.7 | 1.9% | 0.77 to 0.83 | 15 | `l_corners` fail, value 17, threshold 10; `seam:idle` fail, value 1.2943, threshold [0.8, 1.25] |
| I165 | Doppelgänger | 4,684 | pass | 51.4 to 64.0 | 2.0% | 0.75 to 0.85 | 13 | `l_corners` fail, value 14, threshold 10 |
| V036 | Orator | 5,512 | pass | 52.0 to 63.5 | 1.9% | 0.79 to 0.87 | 18 | none |
| W111 | Frost Wolf | 5,284 | pass | 58.3 to 68.1 | 1.9% | 0.77 to 0.84 | 19 | `l_corners` fail, value 14, threshold 10 |
| I166 | Plague Carrier | 4,948 | pass | 52.5 to 63.1 | 2.1% | 0.77 to 0.88 | 14 | none |
| V037 | Silencer | 5,294 | pass | 52.5 to 63.9 | 3.9% | 0.80 to 0.84 | 14 | `l_corners` fail, value 14, threshold 10 |
| W112 | Ash Wolf | 5,480 | pass | 57.9 to 68.3 | 1.9% | 0.78 to 0.84 | 15 | `l_corners` fail, value 16, threshold 10 |
| I167 | Phantom | 4,022 | pass | 52.3 to 63.4 | 1.9% | 0.84 to 0.90 | 15 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.4712, threshold [0.8, 1.25] |
| V038 | Rebel | 4,852 | pass | 53.1 to 63.8 | 1.9% | 0.80 to 0.84 | 11 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.3889, threshold [0.8, 1.25] |
| W113 | Thorn Wolf | 5,108 | pass | 58.7 to 68.3 | 1.9% | 0.77 to 0.84 | 13 | `l_corners` fail, value 14, threshold 10 |
| I168 | Chaos Weaver | 6,140 | pass | 52.1 to 62.9 | 1.9% | 0.79 to 0.83 | 14 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.2975, threshold [0.8, 1.25] |
| V039 | Bailiff | 4,404 | pass | 51.5 to 62.8 | 1.9% | 0.81 to 0.87 | 14 | `l_corners` fail, value 14, threshold 10 |
| W114 | Hollow Wolf | 4,644 | pass | 57.6 to 66.8 | 1.9% | 0.76 to 0.84 | 17 | `l_corners` fail, value 13, threshold 10 |
| I169 | Collector of Names | 5,564 | pass | 57.6 to 69.0 | 2.0% | 0.73 to 0.82 | 13 | `l_corners` fail, value 18, threshold 10; `seam:idle` fail, value 1.5234, threshold [0.8, 1.25]; `seam:victory` fail, value 1.3655, threshold [0.8, 1.25] |
| V040 | Town Crier | 6,036 | pass | 53.6 to 63.7 | 1.9% | 0.77 to 0.86 | 14 | `l_corners` fail, value 16, threshold 10; `seam:idle` fail, value 1.3885, threshold [0.8, 1.25] |
| W115 | Moonbound Wolf | 5,100 | pass | 58.8 to 68.4 | 1.9% | 0.78 to 0.84 | 13 | `l_corners` fail, value 14, threshold 10 |
| I170 | The Nameless | 4,520 | pass | 52.5 to 64.4 | 2.9% | 0.82 to 0.88 | 18 | `l_corners` fail, value 12, threshold 10; `seam:victory` fail, value 0.7714, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| V041 | Senator | 5,034 | pass | 52.8 to 63.4 | 2.0% | 0.83 to 0.85 | 13 | `seam:idle` fail, value 1.2924, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| W116 | Lone Wolf | 6,456 | pass | 57.4 to 67.9 | 1.9% | 0.76 to 0.84 | 12 | `l_corners` fail, value 19, threshold 10 |
| V042 | Advocate | 5,264 | pass | 51.6 to 63.2 | 1.9% | 0.80 to 0.86 | 15 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.2528, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| W117 | Fruit Brute | 5,750 | pass | 59.7 to 68.5 | 1.9% | 0.81 to 0.85 | 12 | `l_corners` fail, value 12, threshold 10 |
| V043 | Sheriff | 5,582 | pass | 53.6 to 65.4 | 1.9% | 0.82 to 0.87 | 15 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.3292, threshold [0.8, 1.25] |

## For Virgo's review

- Concepts: the 25 new concepts are in `art/concepts/visual-concepts.json`.
- Redraws: W116 Lone Wolf's walking stick swung level with the arm and read as a rifle, so it now carries a small bindle on the back instead.
- Drawn away from example characters: V043 Sheriff's defeat crouch drew a clause (k) warning (9 bits from an example spirit's crouch); a coiled rope at the hip changes the silhouette and clears it. I167 Phantom is a lavender sheet with a white mask and legs, kept apart from the two blue example spirits. W114 Hollow Wolf has fur, rib stripes and eye sockets but no bare bones, kept apart from the example skeleton.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
