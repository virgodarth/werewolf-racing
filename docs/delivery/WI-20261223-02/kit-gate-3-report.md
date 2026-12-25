# Kit gate 3 report (WI-20261223-02, T-FE-37, A-825)

**Status:** staged for kit gate 3; nothing from this gate is placed.

The art worktree's `art/work/staging/newyear-gate3/` (git-ignored) holds 95 New Year sets. Each has its `celebrate` clip, and each row is in `art/themes/newyear/kits.md`. With them, `kits.md` has all 195 rows. The figures below were measured on those files.

| Group | Count | What they get |
|---|---|---|
| New roles | 93 | |
| … leaders | 13 | Seated on a mount: lân for I131, I133, I141, I142, I144, W079, W081, W082, W084, W085; kiệu for N180, V004, V017 (delta §2) |
| … aura roles | 19 | The swirl (Q-200 (a) less V001 and W080) |
| … kit-only roles | 61 | Kit parts only |
| Placed leaders redrawn | 2 | I149 and N178, now seated in `defeat` too (see below) |

## Boards

The contact sheets are `art/work/contact/gate3/kit-gate-3-board-1.png` to `-7.png` in the art worktree. Copies are in the run's `evidence/fe/`. Each board holds 14 roles, sorted by id within the board:

| Board | Roles |
|---|---|
| 1 | 14 of the 15 leaders, including I149 and N178 |
| 2 | V017 (kiệu) and 13 aura roles |
| 3 | The other 6 aura roles (V011, V014, V018, W087, W090, W093) and 8 kit-only roles |
| 4 to 7 | The rest of the kit-only roles |

## Seated defeat: a change to the two approved leaders

`--check-mounts` failed N180, V004 and V017 in `defeat`. The rider's legs stood on the ground through the kiệu, so the strip's lowest pixel fell below the mount base.

FR-218 asks for a seated rider in all five clips, but `code_anims.py --seated` folded the legs in only three of them. It now does the same in `defeat`: no leg IK, folded legs, and no hip drop, so the rider slumps in the seat with torso and head. `--check-mounts` now checks `defeat` too.

The I149 and N178 sets that Virgo approved and that were placed at the pilot gate still use the old `defeat`. They now fail the updated `--check-mounts`, so AC-FE-36's command exits 1 on the placed folder. Their rigs are unchanged. The redrawn versions are on board 1 and replace the placed ones when kit gate 3 is approved.

## Rows

`tools/art/kit_batch.py --propose` made every row and `--build` built every set; no row was fixed by hand.

- **What the tool did on its own:** 18 roles had a part left out, or a held item swapped for the lì xì, to clear `--check-occlusion`. The rig scale came down where `celebrate` did not fit.
- **Leaders:** a leader keeps no pet, since the mount is its visible item. V004 and W084 keep no kit part at all: the mount plus a back-hand lantern.

| Measure | 93 new roles |
|---|---|
| Headwear | 46 |
| Neck piece | 56 |
| Held item | 17 |
| Pet as a part | 18 |
| Visible item | 35 (back-hand lantern 11, pt-lantern 11, pt-goat 10, lì xì 2, blossom pin 1) |
| Parts per role, not counting the item | 0 parts: 2 roles; 1 part: 50; 2 parts: 36; 3 parts: 5 |
| Rig scale | 1.00: 48 roles; 0.98: 38; 0.96: 6; 0.94: 1 |

The 0-part roles are V004 and W084, the two mounted leaders above. As at gate 2, 12 roles keep only the pet and one item: W120, I134, I137, I138, I143, I147, I152, I153, I154, I163, N172, N195.

## Checks

All commands were run from the art worktree, with `S=art/work/staging/newyear-gate3` (95 sets). All exit 0:

| Check | Result |
|---|---|
| `check_sprites.py $S` | 95 role folders; 19 clause (k) warnings, none failing |
| `theme_gates.py --theme newyear --check-kits $S` | 195 of 195 rows |
| `--check-unchanged $S` | pass |
| `--check-mounts $S` | 15 mounted sets, seated in all five clips, base on y = 120 |
| `--check-auras $S` | exactly the aura roles |
| `--check-occlusion $S` (7 shards) | 0 kit pixels over a face or prop; 0 overlapping frames |
| `--check-visible $S` (7 shards) | each role's best item 32 to 1,007 px; the minimum is 30 |
| `--expect kits`, `mounts`, `auras`, `celebrate`, over `public/art/themes/newyear` and `$S` | pass: every one of the 195 roles has its set |

## Bytes against the 10 MB cap

| Item | Bytes |
|---|---|
| Gate 3 staged, 95 sets | 4,168,446 (range 36,219 to 52,110) |
| Folder after gate 3 is placed: 195 sets, with I149 and N178 replaced, plus `index.json` and `celebrate.json` | **8,411,221** |
| With FR-221's 1.15 margin | 9,672,904 |

The cap row is 10,000,000 B. Per set, `celebrate.webp` runs 782 to 2,198 B (limit 4,000), and the four WebP strips 3,674 to 7,750 B (limit 15,000).

## Open for Virgo at kit gate 3

- Approve or reject each of the 95 sets and its `celebrate` row.
- Accept the redrawn `defeat` for I149 and N178?
- Is the pet-only look enough for the 12 roles listed above?
- Are 45 rig scales below 1.00 acceptable? The lowest is 0.94.
- Are the riders' faces readable at 1× on board 1 (AC-FE-53)?
