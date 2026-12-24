# Kit gate 3 "Try harder" update (WI-20261223-02, T-FE-37)

**Status:** 14 sets are staged as updates and nothing is placed. They are in the art worktree's `art/work/staging/newyear-harder/`, which git ignores. The approved versions under `public/art/themes/newyear/` stay in place until Virgo sees the update board. At kit gate 3, Virgo's words on the light kits were "Try harder".

**Board:** `art/work/contact/harder/kit-gate-3-try-harder-board.png` in the art worktree, with a copy in the run's `evidence/fe/`. Each row shows the normal idle and the New Year idle at 4x, then idle, run, victory and celebrate at 2x, and names the items.

## What each role gains

Each role now also has the **lantern companion**, `pt-lantern@float`: the floating lantern with two eyes, behind the shoulder. It is a second item, beside the Goat at the feet or, for a leader, behind the rider on the mount. Its median idle area is 43 to 50 px, against the 30 px line, for the 12 standing roles, and exactly 30 px for V004 and W084, whose riders are drawn at 0.75 size.

## What else was tried, and why it failed

- **Headwear tucked behind or beside the role's own.** All 14 roles have their own hood, helmet, veil, cap, crown or forehead mark. A blossom pin behind the head showed only 2 to 27 px for 6 of them, under the 30 px line, and for most roles it was hidden by the hood.
- **A held item in the free hand.** In all 14 roles the front hand holds the role's prop. The back hand already holds the first item, except on I154, whose back hand holds a dagger.
- **A lì xì or lantern hung at the waist.** On 9 of the roles tried, it touched the prop that the front hand swings past the waist, so it failed `--check-occlusion`. It also showed only 4 to 26 px, because the front arm covers the waist.

## Checks

The commands ran in the art worktree, with `S=art/work/staging/newyear-harder` and `--kits art/work/kits/h/kits-update.md`. Every one exits 0:

| Command | Result |
|---|---|
| `check_sprites.py` | 14 folders |
| `--check-kits` | pass |
| `--check-unchanged` | pass |
| `--check-mounts` | V004 and W084 stay seated in all five clips |
| `--check-auras` | pass |
| `--check-occlusion` | 0 px over a face or prop and 0 overlapping frames, for all 14 |
| `--check-visible` | pass |

## Bytes

| Measure | Bytes |
|---|---|
| Placed folder now, 195 sets plus the JSON files | 8,412,709 |
| The 14 sets as placed | 604,172 |
| The 14 updated sets | 624,541 (+20,369; +675 to +1,918 per role) |
| Folder after the swap | **8,433,078** |
| With the 1.15 margin | 9,698,040 |

The cap is 10,000,000 B. On the updated sets, `celebrate.webp` runs 1,246 to 2,030 B and the four WebP strips 5,278 to 6,960 B.

## The rows

These rows replace the role's row in `art/themes/newyear/kits.md`, and the sets replace the placed folders, only after Virgo approves the board.

| I137 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25); item2 translate(18 44) | 0.98 | none | - | none | 13.5 | roses | hd-lixi + pt-lantern@float |
| I138 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75); item2 translate(18 44) | 1.00 | none | - | none | 14.5 | censer | hd-lixi + pt-lantern@float |
| I143 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75); item2 translate(18 44) | 1.00 | none | - | none | 14.5 | candle | hd-lantern + pt-lantern@float |
| I147 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.25); item2 translate(18 44) | 1.00 | none | - | none | 13.5 | chain | hd-lantern + pt-lantern@float |
| I152 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25); item2 translate(18 44) | 1.00 | none | - | none | 14.5 | knuckles | hd-lantern + pt-lantern@float |
| I153 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75); item2 translate(18 44) | 0.98 | none | - | none | 13.5 | astrolabe | hd-lantern + pt-lantern@float |
| I154 | none | none | none | pt-goat | root translate(20 61); item translate(30 10) scale(0.7); item2 translate(18 44) | 0.98 | none | - | none | 13.2 | dagger_f | hw-blossompin + pt-lantern@float |
| I163 | none | none | none | pt-goat | root translate(20 61); item translate(31.25 37.5); item2 translate(18 44) | 1.00 | none | - | none | 19 | coin | hd-lantern + pt-lantern@float |
| N172 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 38.75); item2 translate(18 44) | 1.00 | none | - | none | 20.5 | doll | hd-lantern + pt-lantern@float |
| N195 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 35.4); item2 translate(18 44) | 0.98 | none | - | none | 14.8 | wand | hd-lantern + pt-lantern@float |
| V004 | none | none | none | none | item translate(31.5 34.75); item2 translate(12 34) | 1.00 | mt-kieu | 44 | none | 13.5 | staff | hd-lantern + pt-lantern@float |
| W084 | none | none | none | none | item translate(30 35.75); item2 translate(14 28) | 1.00 | mt-lan | 41 | none | 12.5 | sceptre | hd-lantern + pt-lantern@float |
| W120 | none | none | none | pt-goat | root translate(20 61); item translate(30 35.75); item2 translate(17 40) | 0.98 | none | - | none | 12.8 | none | hd-lantern + pt-lantern@float |
| I134 | none | none | none | pt-goat | root translate(20 61); item translate(31 35.25); item2 translate(17 40) | 0.98 | none | - | none | 14.5 | sword | hd-lantern + pt-lantern@float |
