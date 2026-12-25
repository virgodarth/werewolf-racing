# Kit gate 2 report (WI-20261223-02, T-FE-35, A-825)

**Status:** staged for kit gate 2, nothing placed. 98 New Year kit sets are in the art worktree's `art/work/staging/newyear-gate2/` (git-ignored): 94 new roles, which are kits only (no mount, no aura, A-825), and the 4 kit pilot roles V020, W095, W076 and I156, redrawn with the visible item (run-ledger ruling 2026-12-24T05:07Z). Each set has its `celebrate` clip. Their rows are in `art/themes/newyear/kits.md`. Every figure below was measured on those files.

## Roles

The 94 new roles are the first 94, in roster order, of the 155 roles that are neither pilot roles, leaders nor Q-200 (a) aura roles: V002 to V075 and W077 to W114, less the leaders and aura roles among them. Kit gate 3 takes the other 61, plus the 13 leaders and 19 aura roles that were not in the pilot (93 roles in all).

Contact sheets: `art/work/contact/gate2/kit-gate-2-board-1.png` to `-7.png`, 14 roles each, in the art worktree. Board 1 holds the four redrawn pilot roles. Copies are in the run's `evidence/fe/`. Each row shows the normal idle and the New Year idle at 4x; idle, run, victory and celebrate at 2x; and its parts, item and rig scale.

## How the rows were made

`tools/art/kit_batch.py --propose` wrote a first row for each role from its normal rig (FR-216, A-815):

- Headwear is left out when the rig's description, its class names or its bones show a cap, hat, hood, crown, veil or something on the forehead.
- The neck piece is left out for a collar, scarf, cloak, beard or mane.
- The held item is left out when the front hand holds a prop bone.

The tool then built each set, repeating until it passed:

- A part found over the face or prop was left out. A held item that reached the face first became the lì xì.
- The visible item was added where the rule asks for it.
- The rig scale came down by 0.02 at a time while `celebrate` did not fit.

Seven rows were fixed by hand after that:

| Role | Fix |
|---|---|
| V066 | The collar row brought the falcon's own beak colour (#F0C030, near #FFD23F) into `run.png`, which the colour rule fails. The row is now khăn đóng with a Goat item, at scale 0.98 |
| V075 | Every held and neck choice touched the buckler. The row is now khăn đóng with a lantern-pet item |
| V015, W091, W097, W104 | Occlusion left these four with no part at all. Each now has the pet as its part (FR-216) and a back-hand lantern or blossom pin as its item. `make()` now does this itself |
| W076 (pilot) | The lì xì moved from (33 37) to (33 38): the corrected `--check-occlusion` found 1 px of it on the muzzle in `victory` |

Across the 98 sets:

| Measure | Count |
|---|---|
| Headwear | 59 |
| Neck piece | 50 |
| Held item | 25 |
| Pet as a part | 16 |
| Visible item | 59 (pt-goat 22, pt-lantern 21, back-hand lantern 13, blossom pin 3) |
| Parts per role, not counting the item | 1 part: 53 roles; 2 parts: 38; 3 parts: 7 |
| Rig scale | 1.00: 53 roles; 0.98: 34; 0.96: 9; 0.94: 2 |

Every rig scale is at or above FR-286's 0.90 floor.

## Checks

Commands were run from the art worktree, with `S=art/work/staging/newyear-gate2`. All exit 0 over the 98 sets:

| Check | Result |
|---|---|
| `check_sprites.py $S` | 98 role folders; 7 clause (k) warnings, none failing |
| `theme_gates.py --theme newyear --check-kits $S` | each rig equals a rebuild of its row; colour rule |
| `--check-unchanged $S` | FR-290 and FR-292 |
| `--check-occlusion $S` (7 shards) | 0 kit pixels over a face or prop; 0 overlapping frames |
| `--check-visible $S` (7 shards) | each role's best item is 30 to 53 px, against the 30 px minimum |
| `--check-mounts`, `--check-auras` | no mount and no aura in this batch |

## Bytes against the 10 MB cap

| Item | Bytes |
|---|---|
| Placed under `public/art/themes/newyear/` (I149, N178, V001, W080, plus `index.json` and `celebrate.json`) | 188,092 |
| Gate 2 staged, 98 sets | 4,140,219 (mean 42,247; range 37,791 to 47,606) |
| Gate 3 estimate: 61 kit sets × 42,247, 13 mounted × 43,552, 19 aura × 50,461 (the pilot means, celebrate included) | 4,102,010 |
| **Projected folder** | **8,430,321** |
| With FR-221's 1.15 margin | 9,694,869 |

The cap row is 10,000,000 B. Per set, `celebrate.webp` is 1,244 to 1,984 B (limit 4,000 B), and the four WebP strips are 4,512 to 7,306 B (limit 15,000 B).

## Open for Virgo at kit gate 2

- Approve or reject each set and its `celebrate` row. That covers the 94 new roles and the 4 redrawn pilot roles.
- **Pet-only roles.** The leave-out rule and the occlusion check leave V015, W091, W097 and W104 with no part except the pet. Each now has exactly a pet and one added item. Is that look enough?
- **Rig scale below 1.00 on 45 roles.** Most are 0.98, made so that headwear plus the `celebrate` jump fit the cell. The boards print each role's rig scale.
