# WI-20261204-04 batch 5 report

**Status:** batch 5 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers (A-97; A-numbers are the assumptions in `docs/delivery/WI-20261204-04/solution-brief.md`), judged from the section "Checker numbers measured on this batch" below: (c) the baseline rows, (f) the height spread, (g) the frame-difference limits and (k) the lookalike threshold. Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-5-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-5 --batch 5`: 25 of 25 roles pass every clause.
**Bytes:** 132,066 bytes of lossless WebP for 25 roles, about 5.3 KB a role (warning at 64,000 bytes a role).
**Time:** 25 new roles in about 10 minutes of session time from the first concept to the last packed set, about 0.4 minutes a role (A-102 target: at most 10 minutes a role). The rigs were drawn in groups, so per-role minutes are not measured; this replaces AC-FE-07's per-role minutes by a ruling recorded in the run ledger.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 25 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 48.1 to 69.0 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 4.7% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 144 pixels; run IoU 0.69 to 0.90 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 11 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 11 to 17 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 1 bit below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

Re-renders and checker warnings: W101: 3 render(s); V028: 3 render(s); V029: 2 render(s); W104: 2 render(s). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|
| V026 | Alchemist | 4,732 | pass | 50.8 to 64.3 | 2.0% | 0.79 to 0.86 | 12 | `seam:idle` fail, value 1.2578, threshold [0.8, 1.25] |
| W101 | Whisper Wolf | 5,906 | pass | 58.6 to 68.0 | 1.9% | 0.75 to 0.81 | 12 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.2614, threshold [0.8, 1.25] |
| I156 | Jester | 4,582 | pass | 51.1 to 64.2 | 1.8% | 0.82 to 0.88 | 15 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.3719, threshold [0.8, 1.25] |
| V027 | Purifier | 5,222 | pass | 52.4 to 62.0 | 2.0% | 0.80 to 0.84 | 17 | `l_corners` fail, value 14, threshold 10 |
| W102 | False Seer | 5,848 | pass | 58.1 to 66.6 | 2.0% | 0.78 to 0.84 | 11 | `l_corners` fail, value 13, threshold 10 |
| I157 | Survivor | 5,404 | pass | 53.5 to 67.0 | 2.0% | 0.83 to 0.88 | 16 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.5492, threshold [0.8, 1.25] |
| V028 | Ward Keeper | 5,796 | pass | 55.6 to 65.1 | 2.0% | 0.69 to 0.88 | 14 | `l_corners` fail, value 17, threshold 10 |
| W103 | Dream Wolf | 5,278 | pass | 58.1 to 68.2 | 1.9% | 0.76 to 0.83 | 17 | `l_corners` fail, value 16, threshold 10 |
| I158 | Collector | 5,454 | pass | 53.1 to 61.5 | 2.0% | 0.79 to 0.86 | 13 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.493, threshold [0.8, 1.25] |
| V029 | Phoenix Keeper | 4,928 | pass | 55.2 to 67.6 | 2.0% | 0.82 to 0.87 | 15 | `seam:idle` fail, value 1.2554, threshold [0.8, 1.25] |
| W104 | Veil Wolf | 5,240 | pass | 58.4 to 68.6 | 4.7% | 0.76 to 0.83 | 11 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.4564, threshold [0.8, 1.25] |
| I159 | Rival | 4,672 | pass | 51.7 to 61.4 | 2.0% | 0.75 to 0.80 | 15 | `l_corners` fail, value 14, threshold 10 |
| V030 | Sanctuary Keeper | 4,820 | pass | 52.7 to 64.2 | 2.0% | 0.82 to 0.86 | 14 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.3998, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| W105 | Spy Wolf | 5,716 | pass | 58.6 to 67.7 | 1.9% | 0.81 to 0.86 | 15 | `l_corners` fail, value 14, threshold 10 |
| I160 | Martyr of Chaos | 5,370 | pass | 51.1 to 64.7 | 1.9% | 0.80 to 0.87 | 14 | `l_corners` fail, value 17, threshold 10 |
| V031 | Mayor | 5,254 | pass | 52.5 to 63.7 | 2.0% | 0.82 to 0.86 | 12 | none |
| W106 | Cursed Wolf | 5,170 | pass | 58.7 to 68.3 | 1.9% | 0.77 to 0.84 | 12 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.2731, threshold [0.8, 1.25] |
| I161 | Chupacabra | 5,704 | pass | 60.8 to 68.5 | 2.1% | 0.78 to 0.84 | 13 | `l_corners` fail, value 17, threshold 10 |
| V032 | Prince | 4,996 | pass | 55.3 to 67.7 | 2.0% | 0.79 to 0.85 | 16 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.3172, threshold [0.8, 1.25] |
| W107 | Wild Wolf | 5,858 | pass | 59.1 to 69.0 | 1.9% | 0.79 to 0.85 | 15 | `l_corners` fail, value 14, threshold 10 |
| I162 | Sasquatch | 4,804 | pass | 54.8 to 63.2 | 1.9% | 0.82 to 0.89 | 15 | `seam:idle` fail, value 1.5149, threshold [0.8, 1.25] |
| V033 | Pacifist | 5,152 | pass | 54.4 to 66.0 | 2.0% | 0.79 to 0.84 | 14 | `l_corners` fail, value 17, threshold 10 |
| W108 | Shapeshifter Wolf | 5,492 | pass | 57.9 to 66.7 | 1.9% | 0.74 to 0.81 | 13 | `l_corners` fail, value 19, threshold 10 |
| I163 | Leprechaun | 5,098 | pass | 48.1 to 65.3 | 2.0% | 0.83 to 0.90 | 15 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.5422, threshold [0.8, 1.25] |
| V034 | Magistrate | 5,570 | pass | 51.8 to 61.7 | 1.9% | 0.81 to 0.84 | 12 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.4799, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |

## For Virgo's review

- Concepts: the 25 new concepts are in `art/concepts/visual-concepts.json`.
- Redraws: W101 Whisper Wolf's ears overran the 112 px figure limit and were lowered; its scarf was cut down to a band over the muzzle so the head reads as a wolf. W104 Veil Wolf's veil was first semi-transparent, which the pixel route refuses, and is now solid. V029 Phoenix Keeper's bird was enlarged after it read as a scarf.
- Drawn away from example characters: V028 Ward Keeper's staff was first a long pole that read as a rifle; it now stands upright with the rune stone at head height, which also cleared a clause (k) warning (10 bits from the example skeleton). W104's veil first hung to the waist like a cape and drew a (k) warning (9 bits from an example caped figure); it now stops at the shoulders.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
