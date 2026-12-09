# WI-20261204-04 batch 2 report

**Status:** batch 2 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers from the measurements below (A-97): (c) the baseline rows, (f) the height spread, (g) the frame-difference limits and (k) the lookalike threshold. Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-2-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-2 --batch 2`: 25 of 25 roles pass every clause.
**Bytes:** 133,634 bytes of lossless WebP for 25 roles, about 5.3 KB a role (warning at 64,000 bytes a role).
**Time:** 25 new roles in about 8 minutes of session time from the first concept to the last packed set, about 0.3 minutes a role (A-102 target: at most 10 minutes a role). The rigs were drawn in groups, so the time is not split per role.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 25 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 50.4 to 69.5 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 2.2% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 120 pixels; run IoU 0.73 to 0.90 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 12 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 12 to 19 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 2 bits below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

Re-renders and checker warnings: none (every new role was drawn once, and no checker warning was raised). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|
| W082 | War Chief | 6,066 | pass | 59.9 to 69.0 | 1.8% | 0.80 to 0.85 | 16 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.3115, threshold [0.8, 1.25] |
| I137 | Night Bride | 6,100 | pass | 53.1 to 67.2 | 1.9% | 0.76 to 0.88 | 15 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.2776, threshold [0.8, 1.25] |
| N177 | Shifting Child | 5,158 | pass | 52.8 to 66.8 | 2.2% | 0.76 to 0.82 | 15 | `l_corners` fail, value 14, threshold 10 |
| V008 | Watcher | 5,016 | pass | 56.5 to 65.2 | 1.9% | 0.75 to 0.80 | 12 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.2669, threshold [0.8, 1.25] |
| W083 | Iron Wolf | 5,352 | pass | 59.3 to 68.8 | 1.9% | 0.83 to 0.87 | 16 | `l_corners` fail, value 11, threshold 10 |
| I138 | Crimson Priest | 4,964 | pass | 53.8 to 63.4 | 1.9% | 0.81 to 0.87 | 13 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.5028, threshold [0.8, 1.25] |
| N178 | Broken Crown | 5,008 | pass | 52.8 to 61.3 | 1.9% | 0.73 to 0.86 | 12 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.4146, threshold [0.8, 1.25] |
| V009 | Tracker | 5,582 | pass | 52.5 to 64.9 | 1.9% | 0.79 to 0.87 | 14 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.4609, threshold [0.8, 1.25] |
| W084 | Moon King | 5,792 | pass | 58.2 to 66.9 | 1.8% | 0.77 to 0.84 | 17 | `l_corners` fail, value 16, threshold 10 |
| I139 | Daywalker | 5,356 | pass | 56.1 to 65.0 | 1.9% | 0.75 to 0.81 | 13 | `l_corners` fail, value 16, threshold 10 |
| N179 | The Witness | 4,586 | pass | 51.5 to 64.4 | 1.9% | 0.84 to 0.87 | 15 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.3147, threshold [0.8, 1.25] |
| V010 | Medium | 6,078 | pass | 50.8 to 64.3 | 1.9% | 0.81 to 0.86 | 15 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.3028, threshold [0.8, 1.25] |
| W085 | Pack Regent | 5,808 | pass | 56.8 to 65.6 | 1.8% | 0.77 to 0.82 | 12 | `l_corners` fail, value 16, threshold 10; `seam:idle` fail, value 1.3059, threshold [0.8, 1.25] |
| I140 | Blood Collector | 5,004 | pass | 53.0 to 62.4 | 1.9% | 0.73 to 0.88 | 12 | none |
| N180 | Moon Oracle | 5,306 | pass | 51.7 to 65.5 | 1.9% | 0.81 to 0.87 | 14 | `l_corners` fail, value 15, threshold 10 |
| V011 | Dream Reader | 6,182 | pass | 54.9 to 67.7 | 1.9% | 0.75 to 0.81 | 18 | `l_corners` fail, value 18, threshold 10; `seam:idle` fail, value 1.4262, threshold [0.8, 1.25] |
| W086 | Wolf | 5,820 | pass | 59.7 to 69.5 | 1.9% | 0.78 to 0.85 | 16 | `l_corners` fail, value 16, threshold 10; `seam:idle` fail, value 1.3683, threshold [0.8, 1.25] |
| I141 | Cult Leader | 4,748 | pass | 53.9 to 64.5 | 1.9% | 0.82 to 0.86 | 19 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.3456, threshold [0.8, 1.25] |
| N181 | False Martyr | 5,128 | pass | 51.9 to 64.3 | 1.8% | 0.84 to 0.88 | 16 | `l_corners` fail, value 15, threshold 10; `seam:victory` fail, value 0.7829, threshold [0.8, 1.25] |
| V012 | Bloodhound | 4,892 | pass | 55.3 to 64.8 | 2.0% | 0.75 to 0.86 | 13 | `l_corners` fail, value 11, threshold 10 |
| W087 | Wolf Cub | 4,764 | pass | 55.8 to 66.0 | 2.1% | 0.75 to 0.84 | 16 | `l_corners` fail, value 14, threshold 10 |
| I142 | High Priestess | 5,462 | pass | 50.4 to 63.9 | 1.8% | 0.80 to 0.84 | 13 | `seam:idle` fail, value 1.3233, threshold [0.8, 1.25] |
| N182 | Doppel Shade | 4,604 | pass | 53.8 to 67.0 | 1.9% | 0.82 to 0.87 | 16 | `l_corners` fail, value 12, threshold 10 |
| V013 | Cartographer | 5,488 | pass | 53.6 to 67.0 | 1.9% | 0.78 to 0.84 | 14 | `l_corners` fail, value 13, threshold 10 |
| W088 | Big Bad Wolf | 5,370 | pass | 58.6 to 67.1 | 1.9% | 0.86 to 0.90 | 18 | `seam:idle` fail, value 1.316, threshold [0.8, 1.25] |

## For Virgo's review

- Concepts: the 25 new concepts are in `art/concepts/visual-concepts.json`.
- Faces that read weakly at 1.0x, candidates for a retake if you want one: N180 Moon Oracle (pale head, small features) and I141 Cult Leader (bald head, plain face). W086 Wolf and W085 Pack Regent share a body shape and differ by colour and costume.
- N182 Doppel Shade is the one role drawn with a teal outline instead of a dark one, so it glows on the arena.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
