# Christmas art pilot (gate 1)

**Work item:** WI-20261222-01 · **Task:** T-FE-22 (Task 10.a, Q-128) · **Date:** 2026-12-22 · **For:** Virgo, at gate 1

**What to look at:** the contact sheet `art/work/contact/christmas/gate-1-pilot.png` (git-ignored, A-98). Each row shows the role's normal idle frame and its Christmas idle frame at 4x, the Christmas idle and run strips at 2x, and the concept sheet for the 4 outfit roles.

**Where the sets are:** `art/work/staging/christmas/<id>/`, git-ignored. Nothing is under `public/`. A set moves there only after your message approves this gate.

**How they were made:** each set is a copy of the role's normal rig, edited by hand or by `tools/art/hat_rig.py`, then rendered with `rig_animate.py --route pixel`, packed with `tools/art/code_pack.py --theme christmas` and checked with `tools/art/check_sprites.py`. No image model was called. Every anim file is the normal one, unchanged (A-544).

## The 8 roles

| Role | Kind | What changed | Rig scale | WebP bytes |
|---|---|---|---|---|
| V001 Seer | outfit | Crimson capelet and back cape with fur trim, gold collar bell, holly sprig on the scarf, holly-green skirt with gold trim and a cream hem. Scarf, face, lantern and bangles kept | 1.00 | 7,710 |
| W076 Alpha Wolf | outfit | Red Santa cap set behind the bone-fang crown, green scarf, crimson capelet with fur trim, red tabard, brown boots with fur cuffs. Iron pauldron, scar and tail kept | 1.00 | 7,588 |
| I131 Vampire Lord | outfit | Coat recoloured crimson with gold, fur cuffs and a fur hem on the tails, green waistcoat, white jabot, red Santa cap set back on the silver hair. Cane, ponytail and red eye kept | 1.00 | 6,874 |
| N172 Wild Child | outfit | Red Santa hat with a holly sprig over the hair, crimson capelet with fur trim, red bow and gold bell, white pompom on the rope belt, fur ankle cuffs with a red wrap. Pelt hood and doll kept | 1.00 | 6,126 |
| V046 Hunter | hat, plain biped | Shared Santa hat over the fur cap | 0.92 | 5,642 |
| V056 Blacksmith | hat, normal set reaches row 8 | Shared Santa hat | 0.90 | 5,634 |
| I150 Soul Collector | hat, floating role (Q-05) | Shared Santa hat, covering the grey top hat | 0.92 | 5,768 |
| I161 Chupacabra | hat, stands in for the four-legged role | Shared hat, set back and tilted so it clears the eye | 1.00 | 6,226 |

Rig scale is the whole figure scaled about its feet, so they stay on the ground line (FR-177). Each role's four WebP strips are at most 7,710 B, under NFR-77's 15,000 B.

## Points for your decision

- **No hat role has four legs.** All 120 hat rigs use the same 14 biped bones, and none has a hand-written four-leg anim file. The Brief's "four-legged role" cannot be met, so I161 Chupacabra stands in. It is a hunched beast whose head juts forward, which is the closest shape to a four-legged role.
- **I150 has no free-floating figure.** I150 walks on its legs and only its lantern wisps float. The Brief offered V020 or I150, and I150 was used. V020 also reaches row 8.
- **The hat covers I150's top hat** instead of sitting on top of it. There is no room above the top hat, even at 0.90.
- **The outfit caps on W076 and I131 are set back on the head.** Neither role has room for a full hat above its head. The rig was left at full size, because FR-177's scaling covers hat roles only.

## Checks

| Check | Exit |
|---|---|
| `check_sprites.py art/work/staging/christmas` (8 role folders) | 0 |
| `theme_gates.py --check-sheets art/work/staging/christmas` | 0 |
| `theme_gates.py --check-hats art/work/staging/christmas` | 0 |
| `theme_contact.py art/work/staging/christmas --out art/work/contact/christmas/gate-1-pilot.png` | 0 |

**Plugin QA** is not a gate (A-99). Every set fails `l_corners`, as every normal set does. Seams that fail:

- V001: `seam:idle` 1.36, the same check its normal set fails (1.41)
- I131: `seam:idle` 1.61 and `seam:victory` 1.42, the same checks its normal set fails
- V056: `seam:idle` 1.50, the same as its normal set
- I150: `seam:idle` 1.39. Its normal set passes this check, so the seam is new.
