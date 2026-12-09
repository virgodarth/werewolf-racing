# WI-20261204-04 batch 4 report

**Status:** batch 4 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers (A-97), judged from the section "Checker numbers measured on this batch" below: (c) the baseline rows, (f) the height spread, (g) the frame-difference limits and (k) the lookalike threshold. Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-4-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-4 --batch 4`: 25 of 25 roles pass every clause.
**Bytes:** 131,788 bytes of lossless WebP for 25 roles, about 5.3 KB a role (warning at 64,000 bytes a role).
**Time:** 25 new roles in about 16 minutes of session time from the first concept to the last packed set, about 0.6 minutes a role (A-102 target: at most 10 minutes a role). The rigs were drawn in groups, so per-role minutes are not measured; this replaces AC-FE-07's per-role minutes by a ruling recorded in the run ledger.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 25 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 49.2 to 69.5 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 2.7% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 156 pixels; run IoU 0.71 to 0.89 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 11 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 11 to 17 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 1 bit below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

Re-renders and checker warnings: W095: 2 render(s); I150: 4 render(s). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|
| N189 | The Arbiter | 4,836 | pass | 50.5 to 64.5 | 1.9% | 0.79 to 0.85 | 12 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.2865, threshold [0.8, 1.25] |
| V020 | Guardian Angel | 6,016 | pass | 55.5 to 67.6 | 2.7% | 0.76 to 0.83 | 17 | `l_corners` fail, value 17, threshold 10; `seam:idle` fail, value 1.2684, threshold [0.8, 1.25] |
| W095 | Siege Wolf | 6,676 | pass | 59.3 to 68.6 | 2.0% | 0.79 to 0.86 | 15 | `l_corners` fail, value 12, threshold 10 |
| I150 | Soul Collector | 5,564 | pass | 54.9 to 64.9 | 1.9% | 0.74 to 0.79 | 15 | `l_corners` fail, value 20, threshold 10 |
| N190 | The Gambit | 5,686 | pass | 54.6 to 66.4 | 2.0% | 0.74 to 0.80 | 15 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.3071, threshold [0.8, 1.25] |
| V021 | Shieldbearer | 5,528 | pass | 54.9 to 62.5 | 2.0% | 0.71 to 0.84 | 15 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.453, threshold [0.8, 1.25]; `seam:victory` fail, value 1.3814, threshold [0.8, 1.25] |
| W096 | Sorcerer | 5,226 | pass | 51.6 to 61.5 | 1.8% | 0.82 to 0.88 | 12 | `l_corners` fail, value 11, threshold 10 |
| I151 | Tanner | 5,014 | pass | 52.5 to 63.4 | 2.0% | 0.75 to 0.86 | 14 | `l_corners` fail, value 13, threshold 10 |
| N191 | The Sealed One | 4,876 | pass | 51.6 to 64.9 | 1.9% | 0.85 to 0.89 | 15 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.3849, threshold [0.8, 1.25] |
| V022 | Medic | 5,410 | pass | 53.5 to 65.3 | 2.0% | 0.77 to 0.84 | 13 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.615, threshold [0.8, 1.25] |
| W097 | Minion | 4,636 | pass | 50.8 to 63.9 | 1.9% | 0.77 to 0.86 | 17 | `l_corners` fail, value 16, threshold 10 |
| I152 | Hoodlum | 5,304 | pass | 52.7 to 64.0 | 1.9% | 0.80 to 0.86 | 12 | `l_corners` fail, value 16, threshold 10; `seam:idle` fail, value 1.2509, threshold [0.8, 1.25] |
| N192 | The Time Weaver | 5,962 | pass | 52.4 to 65.0 | 1.9% | 0.80 to 0.84 | 14 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.2782, threshold [0.8, 1.25] |
| V023 | Plague Doctor | 5,682 | pass | 55.7 to 64.2 | 1.9% | 0.75 to 0.82 | 12 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.3225, threshold [0.8, 1.25] |
| W098 | Black Wolf | 4,990 | pass | 59.4 to 68.9 | 1.9% | 0.78 to 0.85 | 11 | `l_corners` fail, value 13, threshold 10 |
| I153 | Nostradamus | 4,760 | pass | 49.2 to 63.2 | 1.9% | 0.82 to 0.86 | 13 | `seam:idle` fail, value 1.4461, threshold [0.8, 1.25] |
| N193 | The Oathkeeper | 4,344 | pass | 51.2 to 64.4 | 1.9% | 0.78 to 0.86 | 14 | `l_corners` fail, value 11, threshold 10 |
| V024 | Sentinel | 5,802 | pass | 55.0 to 66.3 | 1.9% | 0.72 to 0.85 | 14 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.4435, threshold [0.8, 1.25] |
| W099 | Masked Wolf | 5,350 | pass | 59.6 to 69.5 | 1.9% | 0.78 to 0.85 | 14 | `l_corners` fail, value 15, threshold 10; `seam:idle` fail, value 1.2708, threshold [0.8, 1.25] |
| I154 | Assassin | 5,110 | pass | 56.4 to 66.8 | 2.0% | 0.77 to 0.82 | 15 | `l_corners` fail, value 14, threshold 10 |
| N194 | The Void Walker | 4,070 | pass | 52.0 to 64.9 | 2.0% | 0.80 to 0.86 | 11 | `l_corners` fail, value 11, threshold 10; `seam:idle` fail, value 1.3932, threshold [0.8, 1.25] |
| V025 | Lifebinder | 5,320 | pass | 50.9 to 64.4 | 1.9% | 0.83 to 0.88 | 14 | `l_corners` fail, value 11, threshold 10 |
| W100 | Mimic Wolf | 5,246 | pass | 58.7 to 68.3 | 1.9% | 0.78 to 0.85 | 15 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.2944, threshold [0.8, 1.25] |
| I155 | Gambler | 5,132 | pass | 50.7 to 64.2 | 1.9% | 0.75 to 0.86 | 14 | `l_corners` fail, value 16, threshold 10; `seam:idle` fail, value 1.5373, threshold [0.8, 1.25] |
| N195 | The Grand Trickster | 5,248 | pass | 54.2 to 65.1 | 1.9% | 0.77 to 0.82 | 13 | `l_corners` fail, value 18, threshold 10 |

## For Virgo's review

- Concepts: the 25 new concepts are in `art/concepts/visual-concepts.json`.
- I150 Soul Collector took four renders: its top hat and then its raised lantern overran the 112 px figure limit; the hat crown is shorter and the lantern smaller. W095 Siege Wolf was redrawn once because its battering ram sat at head height and read as a hat; it now rests on the shoulder.
- Drawn away from example characters: V020 Guardian Angel has no wings (a floating halo instead) and V021 Shieldbearer carries a wooden tower shield with no cape. V023 Plague Doctor has no beak, so it stays distinct from batch 3's I144 Plague Lord; V022 Medic uses a green leaf badge, not a red cross.
- N194 The Void Walker is drawn with a violet outline so its black body reads on the arena.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
