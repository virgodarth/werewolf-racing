# WI-20261204-04 batch 7 report

**Status:** batch 7 waits for Virgo's gate. He decides: (1) approve the contact sheet and the concepts, after his lookalike review; (2) name any role to retake; (3) confirm or change the provisional checker numbers (A-97; A-numbers are the assumptions in `docs/delivery/WI-20261204-04/solution-brief.md`), judged from the section "Checker numbers measured on this batch" below: (c) the baseline rows, (f) the height spread, (g) the frame-difference limits and (k) the lookalike threshold. Nothing is in `public/` until the gate is recorded.
**Brief:** SB-WI-20261204-04-v2 (T-FE-08, AC-FE-04, AC-FE-07). **Route:** code-drawn, no image model.
**Contact sheet (git-ignored, holds example crops):** `art/work/batches/batch-7-contact.png`.
**Checker:** `check_sprites.py art/work/staging/batch-7 --batch 7`: 25 of 25 roles pass every clause.
**Bytes:** 133,044 bytes of lossless WebP for 25 roles, about 5.3 KB a role (warning at 64,000 bytes a role).
**Time:** 25 new roles in about 10 minutes of session time from the first concept to the last packed set, about 0.4 minutes a role (A-102 target: at most 10 minutes a role). The rigs were drawn in groups, so per-role minutes are not measured; this replaces AC-FE-07's per-role minutes by a ruling recorded in the run ledger.

## Checker numbers measured on this batch (A-97)

| Clause | Provisional rule | Measured over the 25 roles |
|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 in at least one cell per strip | every strip passes; row 119 contact in every strip: yes |
| (e) centroid x | 64 ± 16 px (confirmed) | 50.5 to 68.9 px |
| (f) run and idle height | within ±10% of the strip median | largest deviation 2.3% |
| (g) identical cells; run i and i+4 | no identical cells; alpha IoU below 0.95 | closest two cells of any strip differ in 168 pixels; run IoU 0.73 to 0.88 |
| (k) lookalike | warning at 10 bits or fewer from an example frame | nearest example frame: 11 bits (no warning) |

Note on (k): in this batch, characters unrelated to the examples land 11 to 19 bits from their nearest example frame, often through a shared pose such as a crouch. The 10-bit warning therefore sits only 1 bit below the closest unrelated art. It still catches near-copies (the self-test's shifted, scaled and recoloured example frames land within 10 bits), but it cannot tell a crouching pose from a copied character, so the lookalike review by eye stays the real guard.

## Roles

Re-renders and checker warnings: W128: 3 render(s); W130: 2 render(s). Columns (e), (f), (g) and (k) are this role's measured values. Plugin QA failures are quoted from each set's `provenance.json` (A-99: reported, not blocking).

| Role | Name | WebP bytes | Checker | (e) centroid x | (f) max height dev. | (g) run IoU | (k) nearest, bits | Plugin QA not passed |
|---|---|---|---|---|---|---|---|---|
| W118 | Pack Healer | 5,248 | pass | 58.5 to 68.1 | 1.9% | 0.78 to 0.85 | 17 | `l_corners` fail, value 15, threshold 10 |
| V044 | Elector | 5,304 | pass | 51.6 to 63.2 | 2.0% | 0.79 to 0.84 | 19 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.3192, threshold [0.8, 1.25] |
| W119 | Pack Guardian | 6,564 | pass | 58.5 to 67.4 | 1.9% | 0.84 to 0.88 | 15 | `l_corners` fail, value 12, threshold 10 |
| V045 | Executioner | 5,546 | pass | 56.8 to 67.1 | 1.9% | 0.81 to 0.86 | 14 | `seam:idle` fail, value 1.6474, threshold [0.8, 1.25] |
| W120 | Pack Seer | 5,046 | pass | 58.7 to 68.3 | 1.9% | 0.78 to 0.84 | 17 | `l_corners` fail, value 14, threshold 10 |
| V046 | Hunter | 5,134 | pass | 50.6 to 64.0 | 1.9% | 0.81 to 0.87 | 11 | `l_corners` fail, value 14, threshold 10 |
| W121 | Wolf Tactician | 5,838 | pass | 59.0 to 67.3 | 1.9% | 0.77 to 0.82 | 11 | `l_corners` fail, value 19, threshold 10 |
| V047 | Tough Guy | 4,676 | pass | 52.7 to 63.8 | 1.9% | 0.81 to 0.88 | 15 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.335, threshold [0.8, 1.25] |
| W122 | Wolf Messenger | 5,396 | pass | 59.0 to 68.9 | 1.9% | 0.78 to 0.85 | 15 | `l_corners` fail, value 16, threshold 10 |
| V048 | Insomniac | 4,776 | pass | 50.6 to 63.1 | 1.9% | 0.78 to 0.86 | 15 | `l_corners` fail, value 14, threshold 10 |
| W123 | Wolf Trapper | 5,576 | pass | 58.3 to 67.9 | 1.9% | 0.79 to 0.85 | 12 | `l_corners` fail, value 14, threshold 10 |
| V049 | Mason | 4,784 | pass | 51.0 to 63.7 | 2.0% | 0.78 to 0.85 | 13 | `l_corners` fail, value 12, threshold 10 |
| W124 | Wolf Necromancer | 6,042 | pass | 58.2 to 66.5 | 1.9% | 0.81 to 0.86 | 12 | `l_corners` fail, value 17, threshold 10 |
| V050 | Little Girl | 4,586 | pass | 53.6 to 64.0 | 2.3% | 0.79 to 0.87 | 18 | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.279, threshold [0.8, 1.25] |
| W125 | Wolf Alchemist | 5,514 | pass | 59.0 to 68.5 | 1.9% | 0.75 to 0.82 | 16 | `l_corners` fail, value 14, threshold 10; `seam:idle` fail, value 1.3786, threshold [0.8, 1.25] |
| V051 | Ghost | 4,538 | pass | 50.7 to 62.7 | 2.0% | 0.78 to 0.87 | 14 | `l_corners` fail, value 11, threshold 10 |
| W126 | Wolf Puppeteer | 5,744 | pass | 58.7 to 67.7 | 1.9% | 0.73 to 0.81 | 14 | `l_corners` fail, value 18, threshold 10 |
| V052 | Martyr | 4,640 | pass | 51.1 to 63.3 | 2.0% | 0.83 to 0.87 | 16 | `l_corners` fail, value 12, threshold 10; `seam:idle` fail, value 1.2731, threshold [0.8, 1.25] |
| W127 | Wolf Illusionist | 5,870 | pass | 58.4 to 66.4 | 1.9% | 0.79 to 0.85 | 11 | `l_corners` fail, value 16, threshold 10 |
| V053 | Old Hag | 4,384 | pass | 52.1 to 61.5 | 2.1% | 0.84 to 0.87 | 15 | `seam:idle` fail, value 1.3778, threshold [0.8, 1.25]; `ground_row` fail, value 1, threshold 0 |
| W128 | Wolf Berserker | 6,378 | pass | 58.8 to 68.9 | 1.9% | 0.84 to 0.87 | 13 | `l_corners` fail, value 11, threshold 10 |
| V054 | Cupid | 4,508 | pass | 50.5 to 63.6 | 2.3% | 0.79 to 0.88 | 15 | `l_corners` fail, value 12, threshold 10 |
| W129 | Wolf Prophet | 5,668 | pass | 59.9 to 68.8 | 1.9% | 0.74 to 0.84 | 14 | `l_corners` fail, value 17, threshold 10 |
| V055 | Fortune Teller | 5,918 | pass | 53.6 to 64.4 | 1.9% | 0.83 to 0.86 | 13 | `l_corners` fail, value 16, threshold 10; `seam:idle` fail, value 1.4958, threshold [0.8, 1.25] |
| W130 | Wolf Assassin | 5,366 | pass | 58.9 to 68.5 | 1.9% | 0.76 to 0.82 | 11 | `l_corners` fail, value 16, threshold 10 |

## For Virgo's review

- Concepts: the 25 new concepts are in `art/concepts/visual-concepts.json`.
- Redraws: W128 Wolf Berserker's helmet horns overran the 112 px figure limit twice and were lowered until they fit; they now curve out sideways rather than up.
- Drawn away from example characters: W130 Wolf Assassin was first a black wolf and its victory pose drew a clause (k) warning (10 bits from an example caped figure); it is now charcoal grey with a lighter belly, which clears it. V054 Cupid has no wings, kept apart from the winged example. V051 Ghost is pale sea-green with legs and a pocket watch, kept apart from the two blue example spirits.
- Shorter figures: V050 Little Girl and V054 Cupid are drawn as children, about 8 rig pixels shorter than adults; they pass the height check (f) because it compares frames within a role, not across roles.
- Lookalikes: clause (k) flags none. It does not catch a mirrored copy or the same character in a new pose, so compare the sheet by eye with the 16 example characters.
