# Kit pilot report (WI-20261223-02, T-FE-34, FR-221 revision 3)

**Status:** the 8 kit pilot sets of A-823 are staged for the kit pilot gate in the art worktree's `art/work/staging/newyear-pilot/` (git-ignored; `PILOT_DIR`). Each role keeps its own body and clothes (FR-290) and wears Tết kit; I149 rides the lân and N178 the kiệu, seated (A-811); V001 and W080 carry the aura (Q-200 (a)); every set has its celebrate clip. Figures below are measured from those files.

## Sets

Bytes are every file of the set folder except `celebrate.webp` (the four strips as PNG and WebP, rig, anim, provenance), as they would ship under `public/art/themes/newyear/<id>/`; the celebrate column is `celebrate.webp` alone (A-802, at most 4,000 B).

| Role | Kind | Bytes | Celebrate |
|---|---|---|---|
| V001 | aura | 49234 | 2234 |
| W080 | aura | 47548 | 1906 |
| I149 | mounted | 46562 | 1142 |
| N178 | mounted | 38532 | 868 |
| V020 | kit | 41181 | 1660 |
| W095 | kit | 42422 | 1832 |
| W076 | kit | 44131 | 1702 |
| I156 | kit | 39650 | 1730 |

The four WebP strips per role run from 4,034 B (N178) to 8,094 B (V001), all under the 15,000 B role cap. The same roles' normal sets are 30,175 to 36,999 B.

| Role | Headwear | Neck | Held | Pet | Mount | Aura | Rig scale |
|---|---|---|---|---|---|---|---|
| V001 | none (own headscarf) | red collar | none (lantern) | none | - | swirl | 1.00 |
| W080 | khăn đóng | none (fur ruff) | none (staff) | none | - | swirl | 1.00 |
| I149 | none (crown) | navy collar | none (sceptre) | none | lân | - | 1.00 |
| N178 | none (bandage) | red collar | none (crown) | none | kiệu | - | 1.00 |
| V020 | none (halo) | none (collar crossed the spear) | none (spear) | Goat | - | - | 0.94 |
| W095 | none (helmet) | none (collar covered the ram) | none (held item crossed the snout in victory) | Goat | - | - | 1.00 |
| W076 | none (bone crown) | none (shoulder plate) | lì xì | none | - | - | 0.96 |
| I156 | none (cap) | none (jester collar) | lì xì | small lân | - | - | 0.96 |

Rig scales below 1.00 make room for the celebrate jump (FR-286: 4 px at least, rows 0 to 7 empty): V020's halo already fills the cell, W076's and I156's crown and cap nearly do.

## Projection

Means: kit set 41,846 B; mounted set 42,547 B; aura set 48,391 B; celebrate strip 1,634.25 B.

(195 × 41,846 + 15 × (42,547 − 41,846) + 21 × (48,391 − 41,846) + 195 × 1,634.25) × 1.15

Projection: 9920600 B

That is 79,400 B (0.8%) under the 10,000,000 B warning line (NFR-103). Virgo sets the character cap at this gate (the `cap` row of `art/themes/newyear/gates.md`). For comparison, the Christmas folder is about 7.05 MB.

## Frame rate

[frame-rate-pilot-v2.md](perf/frame-rate-pilot-v2.md): FE/code's run (AC-FE-11) with `PILOT_DIR=<art worktree>/art/work/staging/newyear-pilot`; its figures go here when it is made.
