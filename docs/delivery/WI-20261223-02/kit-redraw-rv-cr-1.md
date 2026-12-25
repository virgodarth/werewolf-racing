# Kit redraws after review RV-cr-1 (WI-20261223-02, T-FE-54)

**Status:** decided by Virgo on 2026-12-25 (handoff.md, "WI-20261223-02, kit redraw board"). 13 of the 16 redraws are placed: "Approve all 13 (Recommended)". W099, W105 and W111 keep their earlier sets: "Keep the current ones (Recommended)". V028 and W123 stay too: "Fine as they are (Recommended)".

The repaired check found kit over a prop or the face in 18 placed sets. Only the held item was moved or swapped; body, clothes, face and prop are as they were.

| Role | What was covered | Change to the held item |
|---|---|---|
| V072 | water gourd | lì xì moved to the back hand |
| N181 | mask at the hip | lantern moved to the back hand |
| V071 | brass key | scroll swapped for a lì xì in the back hand |
| N182 | blank mask | mai branch swapped for a lì xì in the back hand |
| V043 | lasso | lantern 2 px forward |
| V058 | bell | bánh chưng 2 px forward, 2 px down |
| W076, W081 | snout | lì xì moved to the back hand |
| W103, W109, W115 | snout | lantern moved to the back hand |
| W079 | snout | lantern swapped for a lì xì in the back hand; a lantern there crosses its nón lá |
| I164 | one eye | mai branch 1 px down |
| W099, W105, W111 | jaw | fan 2 px back |
| V028 | staff, at most 5 px of about 50 | none: 14 moves of 1 or 2 px were tried and none clears it. Left as approved |
| W123 | jaw, at most 4 px | none: the two moves that clear the jaw put the fan over the coil and trap. Left as approved |

For the six snouts a move of 1 or 2 px also passes the check, but by eye the red item still sits on the nose, so they went to the back hand.

## The 16 rows

The 13 approved rows are in `kits.md`. The rows of W099, W105 and W111 are not used.

| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V072 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61); item2 translate(31.38 34.25) | 1.00 | none | - | none | 14.8 | gourd | pt-goat + hd-lixi |
| N181 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61); item2 translate(31.5 34.75) | 0.96 | none | - | none | 13.4 | halo + mask | pt-lantern + hd-lantern |
| V043 | none | nk-collar-pink | hd-lantern | none | torso translate(35 21.5); fore_f translate(36.02 34.25); item translate(20 61) | 1.00 | none | - | none | 14.5 | lasso | pt-lantern |
| V058 | hw-nonla | none | hd-banhchung | none | head translate(34 9.95) scale(0.7); fore_f translate(36.02 36.25) | 0.98 | none | - | none | 14.5 | bell | none |
| V071 | hw-nonla | none | none | none | head translate(34 16.2) scale(0.7); item translate(31.5 38.5) | 1.00 | none | - | none | 21 | none | hd-lixi |
| W076 | none | none | none | pt-goat | root translate(20 61); item translate(30 36.25) | 0.96 | none | - | none | 11.5 | none | hd-lixi |
| W079 | hw-nonla | none | none | none | head translate(32.62 8.7) scale(0.7); item translate(30.25 36.25) | 1.00 | mt-lan | 41 | none | 11.5 | fangs | hd-lixi |
| W081 | none | none | none | none | item translate(30.25 36.25) | 1.00 | mt-lan | 41 | none | 12.5 | none | hd-lixi |
| W103 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61); item2 translate(30 35.75) | 1.00 | none | - | none | 13.2 | none | pt-lantern + hd-lantern |
| W109 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61); item2 translate(30 35.75) | 1.00 | none | - | none | 12.8 | none | pt-lantern + hd-lantern |
| W115 | hw-khanvan | none | none | none | head translate(32.5 9.7) scale(0.85); item translate(30 36.75) | 0.98 | none | - | none | 12.2 | none | hd-lantern |
| I164 | none | nk-collar-navy | hd-maibranch | none | torso translate(35 20.5); fore_f translate(34.5 39); item translate(20 61) | 0.98 | none | - | none | 14 | sack | pt-goat |
| N182 | none | none | none | none | item translate(31.38 34.25) | 1.00 | none | - | au-swirl | 13 | none | hd-lixi |
| W099 | hw-khanvan | nk-collar-red | hd-fan | none | head translate(32.5 9.7) scale(0.85); torso translate(35 19.5); fore_f translate(31 35.75) | 0.98 | none | - | none | 12.5 | none | none |
| W105 | none | none | hd-fan | none | fore_f translate(31 35.75); item translate(20 61) | 1.00 | none | - | none | 12.6 | none | pt-lantern |
| W111 | hw-khanvan | nk-collar-red | hd-fan | none | head translate(32.5 9.7) scale(0.85); torso translate(35 19.5); fore_f translate(31 35.75) | 0.98 | none | - | none | 12.2 | none | none |

## Headwear over the role's own head piece

**Status:** placed. Virgo asked for these three, "N177, N192, I142 (Recommended)", saw them on `kit-headpiece-board.png`, and answered "Approve all three" on 2026-12-25. I161 and N191 stay as placed.

| Role | Head piece, pixels hidden over 40 frames before and now | Change |
|---|---|---|
| N177 | pushed-up mask, 685 of 1,007, now 0 | khăn đóng swapped for a blossom pin on the hair behind the mask |
| N192 | clockwork gear, 194 of 476, now 0 | khăn vấn swapped for a blossom pin in front of the gear; a Goat added, because the pin alone is under the 30 px visible-item line |
| I142 | silver crescent, 134 of 611, now 0 | the same blossom pin moved off the crescent, onto the hair behind it |

| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N177 | hw-blossompin | none | none | none | head translate(28 18.4) scale(0.8) | 1.00 | none | - | au-swirl | 20.5 | top | none |
| N192 | hw-blossompin | nk-collar-red | none | none | head translate(37 10.6) scale(0.8); torso translate(35 21.5); item translate(20 61) | 0.98 | none | - | none | 14.5 | hourglass | pt-goat |
| I142 | hw-blossompin | nk-collar-pink | none | none | head translate(26.8 13) scale(0.9); torso translate(35 21.5) | 1.00 | mt-lan | 41 | none | 14.5 | book | none |

## Known limits of the occlusion check

- **Headwear over a role's own head piece is not checked by any tool.** Neither is anything else drawn without a bone of its own, such as V071's key. Both need a look by eye.
- **It trusts the Eye line in `kits.md`.** A value set too low would let kit cover the eyes. Review RV-cr-2 compared today's 195 values with the eyes drawn in the rigs; only W085 differs, by the rim of its monocle.
- **An `ACCEPTED` limit is tied to a role and a part, not to a clip or an item.** A new overlap of the same size in another clip would pass as the one Virgo saw.

## Open

**W100.** Its khăn đóng covers both of its different-coloured ears (RV-cr-2-01). Virgo: "Show the ears" (2026-12-25). The redraw is staged in `art/work/staging/newyear-w100/`, not placed; he sees `w100-ears-board.png` first. The khăn đóng is gone, both ears show in full in all 40 frames, the pink collar stays, and the lantern companion at its feet is the clearly visible item (46 px). The rig scale goes from 1.00 to 0.98, because the ears stand taller than the khăn đóng and the `celebrate` jump no longer fits. A back-hand lì xì or lantern was tried: at normal size it is under the 30 px line, and one large enough passes behind the snout in `celebrate` and looks like a red nose.

Row if approved:

| W100 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61) | 0.98 | none | - | none | 12 | none | pt-lantern |

**Other ears and hair the descriptions name**, found by reading all 110 roles that wear Tết headwear or a blossom pin, then looking at the placed pictures of the 24 whose head could matter. Nothing is changed:

- W087, "oversized paws and ears": the front ear is hidden, the back one shows its tip.
- W080, "torn ear": the ears are almost hidden.
- W098, "ears pinned back": both ears are hidden.
- I135, "huge pointed ears": partly hidden, the tip shows.
- I165, "hair split black and white": the split still shows, with less black.
