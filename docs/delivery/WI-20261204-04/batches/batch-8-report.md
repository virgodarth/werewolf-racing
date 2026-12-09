# WI-20261204-04 batch 8 report

**Status:** batch 8 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers (A-97; A-numbers are the assumptions in `docs/delivery/WI-20261204-04/solution-brief.md`), judged from the section "Checker numbers measured on this batch" below: (c) the baseline rows, (f) the height spread, (g) the frame-difference limits and (k) the lookalike threshold. Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-8-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-8 --batch 8`: 20 of 20 roles pass every clause.
**Bytes:** 102,014 bytes of lossless WebP for 20 roles, about 5.1 KB a role (warning at 64,000 bytes a role).
**Time:** 20 new roles in about 8 minutes of session time from the first concept to the last packed set, about 0.4 minutes a role (A-102 target: at most 10 minutes a role). The rigs were drawn in groups, so per-role minutes are not measured; this replaces AC-FE-07's per-role minutes by a ruling recorded in the run ledger.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 20 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 48.3 to 68.3 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 2.2% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 92 pixels; run IoU 0.70 to 0.89 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 11 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 11 to 17 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 1 bit below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

Re-renders and checker warnings: none (every new role was drawn once, and no checker warning was raised). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|
| V056 | Blacksmith | 5,146 | pass | 53.7 to 61.8 | 1.9% | 0.77 to 0.86 | 13 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.3124, threshold [0.8, 1.25] |
| V057 | Locksmith | 5,250 | pass | 54.8 to 62.9 | 2.0% | 0.70 to 0.87 | 12 | `l_corners` fail, value 17, threshold 10 |
| V058 | Bell Keeper | 5,514 | pass | 55.1 to 68.3 | 2.0% | 0.82 to 0.87 | 14 | `seam:idle` fail, value 1.3646, threshold [0.8, 1.25] |
| V059 | Timekeeper | 4,990 | pass | 51.5 to 63.1 | 2.0% | 0.82 to 0.86 | 13 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.2838, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| V060 | Alibi Maker | 5,176 | pass | 51.4 to 62.7 | 2.0% | 0.80 to 0.87 | 12 | none |
| V061 | Baker | 4,852 | pass | 48.3 to 63.2 | 1.8% | 0.80 to 0.88 | 12 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.4794, threshold [0.8, 1.25] |
| V062 | Innkeeper | 5,438 | pass | 52.9 to 63.5 | 2.0% | 0.79 to 0.86 | 17 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.3981, threshold [0.8, 1.25] |
| V063 | Gravekeeper | 5,534 | pass | 54.2 to 66.5 | 2.0% | 0.82 to 0.87 | 13 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 0.7413, threshold [0.8, 1.25] |
| V064 | Librarian | 4,948 | pass | 51.8 to 63.3 | 1.9% | 0.79 to 0.87 | 16 | `l_corners` fail, value 12, threshold 10 |
| V065 | Blacksmith Apprentice | 4,566 | pass | 52.3 to 62.9 | 2.0% | 0.75 to 0.84 | 12 | `l_corners` fail, value 16, threshold 10 |
| V066 | Falconer | 4,746 | pass | 50.7 to 65.0 | 2.0% | 0.80 to 0.86 | 12 | `l_corners` fail, value 14, threshold 10 |
| V067 | Falcon | 4,802 | pass | 57.0 to 66.7 | 2.0% | 0.81 to 0.87 | 14 | `l_corners` fail, value 15, threshold 10 |
| V068 | Astronomer | 4,632 | pass | 53.0 to 62.7 | 2.0% | 0.82 to 0.85 | 13 | `seam:idle` fail, value 1.3521, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| V069 | Gardener | 5,650 | pass | 53.5 to 63.5 | 1.9% | 0.73 to 0.85 | 12 | `l_corners` fail, value 18, threshold 10 |
| V070 | Clockmaker | 5,160 | pass | 52.1 to 63.2 | 2.0% | 0.76 to 0.86 | 13 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.4534, threshold [0.8, 1.25] |
| V071 | Locksmith's Daughter | 4,374 | pass | 51.0 to 64.5 | 2.2% | 0.83 to 0.87 | 17 | `l_corners` fail, value 15, threshold 10 |
| V072 | Pilgrim | 4,992 | pass | 51.8 to 63.6 | 1.9% | 0.85 to 0.89 | 15 | `l_corners` fail, value 14, threshold 10 |
| V073 | Relic Keeper | 5,070 | pass | 51.9 to 63.8 | 2.0% | 0.81 to 0.86 | 15 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.3171, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| V074 | Storyteller | 5,860 | pass | 51.1 to 61.4 | 1.9% | 0.83 to 0.88 | 15 | `l_corners` fail, value 12, threshold 10 |
| V075 | Last Survivor | 5,314 | pass | 51.5 to 66.6 | 2.0% | 0.78 to 0.87 | 11 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.4131, threshold [0.8, 1.25] |

## For Virgo's review

- Concepts: the 20 new concepts are in `art/concepts/visual-concepts.json`.
- Redraws: none; all 20 sets passed on their first render.
- Drawn away from example characters and earlier roles: V067 Falcon is a bird-headed figure with feathered arms and no wings, kept apart from the winged example. V058 Bell Keeper carries the bell on the back, and V063 Gravekeeper carries the shovel over the shoulder, so neither long item swings level with the arm and reads as a weapon. V075 Last Survivor (torn blue tunic, buckler) is drawn apart from batch 5's I157 Survivor (olive jacket, bedroll).
- Shorter figure: V071 Locksmith's Daughter is drawn as a child, like batch 7's V050 and V054.
- This is the last batch: once gate 8 is recorded, all 195 roles are drawn and T-FE-09's full-roster totals check runs.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
