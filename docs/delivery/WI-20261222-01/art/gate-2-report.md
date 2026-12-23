# Christmas outfits, gate 2

**Work item:** WI-20261222-01 · **Task:** T-FE-23 · **Date:** 2026-12-23 · **For:** Virgo, at gate 2

**What to look at:** three contact sheets in git-ignored `art/work/contact/christmas/`:

| Sheet | Roles |
|---|---|
| `gate-2-outfits-a.png` | 24 roles, I132 to N177 |
| `gate-2-outfits-b.png` | 24 roles, N178 to V014 |
| `gate-2-outfits-c.png` | 23 roles, V015 to W094 |

Each row shows the role's normal idle frame and its Christmas idle frame at 4x, the Christmas idle and run strips at 2x, and its concept sheet.

**Where the sets are:** `art/work/staging/christmas/<id>/`, git-ignored. They move under `public/` only after your message approves this gate.

**Scope:** the 71 approved concept-sheet roles not drawn at gate 1 (the 75 minus V001, W076, I131 and N172). Hat roles belong to the other art agent.

## How they were made

Each set is a copy of the role's normal rig with Christmas pieces added. No image model was called, and every anim file is the normal one, unchanged (A-544).

- **Picking the pieces:** I looked at each concept sheet and picked 2 to 5 of its signature pieces. They come from one small kit: Santa cap, capelet with fur trim, scarf, bow, gold bell, holly sprig, fur cuffs, fur ankle cuffs and a fur hem on a robe, coat or skirt.
- **Recolouring:** where the sheet recolours a garment, that garment's colour class was changed, for example a crimson coat.
- **Placing the pieces:** each piece is placed from the rig's own bones, so it moves with the shoulders, head, forearms, shins or robe.
- **What was kept:** face, build, species, hair, props and identity colours.
- **Rendering and checks:** each rig was rendered with `rig_animate.py --route pixel`, packed with `code_pack.py --theme christmas --sheet` and checked with `check_sprites.py`. Raw renders were deleted once a set passed.

The outfits are plainer than the sheets: at 64 px only a few pieces read. Gate 1 approved the same level of detail.

## Points for your decision

- **Caps set back on the head.** Where the ears, horns or a hat left no room, the Santa cap sits further back and lower on the head, so cell rows 0 to 7 stay empty. This applies to W077, W078, W079, W083, W085, W092, W094, I132, I134, I140, I145, I147 and N173.
  - On I145 (Demon) the cap covers most of the horns.
  - On N173 (Drunk) the cap sits over his floppy hat, because his hat shares its colour with his shoes and could not be recoloured alone.
- **N177 Shifting Child:** only the teal patches turned green. The odd blue and red shoes are kept.
- **V008 Watcher:** the coat's shade colour also tints the shading of the spyglass, so it is now crimson.
- **Lightest changes:** N181 False Martyr (red bow and green stole) and N187 Wanderer (holly and red scarf) change the least. Tell me if you want more on either.
- **Size cap at risk:** the cap for the whole Christmas folder is 7,000,000 B (NFR-77). The gate 1 sets average 38.6 KB a role (all files), and these 71 average 36.1 KB. All 79 outfits come to about 2.9 MB. If the 116 hat sets are close to the normal sets' 32.6 KB each, the folder ends near 6.8 MB, just under the cap.

## The 71 roles

WebP is the four strips. Each role's four WebP strips are at most 7,000 B, under NFR-77's 15,000 B. Plugin QA is not a gate (A-99). Every set fails `l_corners`, as the normal sets do. The QA column lists the other plugin checks that fail, and "(new)" marks one the role's normal set passes.

| Role | What changed | WebP bytes | Plugin QA |
|---|---|---|---|
| I132 | Santa cap, crimson dress with fur hem and capelet | 5,842 | seam:idle |
| I133 | crimson gown with fur hem, green bow, holly; tiara kept | 5,240 | - |
| I134 | Santa cap on the horned helm, green bow and bell, fur cuffs | 5,612 | seam:idle (new), seam:victory |
| I135 | Santa cap, crimson capelet, red scarf, fur cuffs and hem on the black coat | 5,624 | ground_row (new) |
| I136 | Santa cap, crimson capelet with bell over the violet robe | 5,916 | seam:idle |
| I137 | black fur-trimmed capelet, red bow, crimson hem on the gown | 6,346 | - |
| I138 | crimson capelet, green stole, fur hem | 5,574 | - |
| I139 | holly on the sun hat, crimson capelet with red bow | 5,820 | - |
| I140 | Santa cap, red bow, fur boot cuffs | 5,816 | - |
| I141 | Santa cap, crimson capelet over the white robe | 5,482 | seam:idle |
| I142 | holly on the headdress, crimson capelet, fur hem | 5,810 | - |
| I143 | crimson capelet with red bow, holly | 5,760 | seam:idle |
| I144 | holly on the hat, red scarf, crimson capelet, fur hem | 5,912 | seam:idle |
| I145 | Santa cap between the horns, crimson capelet, red tie | 6,044 | seam:idle |
| I146 | Santa cap, crimson capelet with bell | 5,668 | - |
| I147 | Santa cap, fur cuffs and boot cuffs; red scarf kept | 5,540 | seam:idle |
| I148 | Santa cap, crimson capelet, red scarf, fur hem | 4,856 | ground_row |
| I149 | crimson mantle capelet, fur hem, green bow; crown and mask kept | 5,920 | - |
| N171 | holly on the straw hat, red scarf, fur boot cuffs | 6,212 | - |
| N173 | Santa cap over the floppy hat, red scarf, bell | 6,188 | - |
| N174 | holly on the pelt hood, red scarf, bell | 6,020 | seam:idle (new) |
| N175 | Santa cap on the hood, crimson capelet, green bow and bell | 5,842 | seam:idle |
| N176 | Santa cap, crimson capelet over the shard armour | 6,266 | seam:idle |
| N177 | holly, green and orange patchwork cloak with fur hem, bell; odd shoes kept | 5,340 | - |
| N178 | crimson capelet with bow, fur cuffs | 5,354 | seam:idle |
| N179 | holly in the bun, crimson capelet with bell | 4,972 | - |
| N180 | Santa cap, crimson capelet, fur hem on the starry robe | 6,290 | - |
| N181 | red bow, green stole; halo kept | 5,280 | seam:victory |
| N182 | Santa cap, green capelet, red scarf | 5,678 | - |
| N183 | Santa cap, crimson capelet, green bow | 5,802 | - |
| N184 | Santa cap, crimson capelet with bell | 5,696 | - |
| N185 | red feathered cap, crimson capelet, green scarf | 5,218 | - |
| N186 | Santa cap, crimson capelet with green bow | 5,548 | - |
| N187 | holly on the hat, red scarf, fur boot cuffs | 6,412 | - |
| N188 | Santa cap, crimson capelet, green and yellow diamonds | 5,388 | seam:victory (new) |
| V002 | Santa cap, crimson fur-trimmed capelet, gold bell over the white robe | 6,016 | seam:idle |
| V003 | Santa cap, red scarf, fur hem on the blue cloak, fur boot cuffs | 5,812 | seam:idle (new) |
| V004 | crimson capelet, fur hem on the blue robe, holly on the hood | 6,286 | seam:idle, ground_row, margins |
| V005 | crimson coat with fur cuffs and hem, green scarf, holly on the cap | 6,210 | seam:idle |
| V006 | Santa cap, crimson capelet over the green waistcoat, fur boot cuffs | 6,766 | - |
| V007 | Santa cap, red scarf, gold bell over the cardigan | 6,010 | - |
| V008 | crimson coat with fur hem, green fur-trimmed capelet, red bow | 5,778 | seam:victory (new) |
| V009 | red and green striped cap, red scarf, fur cuffs | 5,686 | seam:idle |
| V010 | holly on the turban, holly-green shawl, fur hem on the skirt | 5,966 | - |
| V011 | red nightcap, red and white striped nightshirt with fur hem | 6,154 | seam:idle |
| V012 | Santa cap, red scarf with bell, fur cuffs | 5,644 | - |
| V013 | Santa cap behind the goggles, red scarf, fur cuffs | 5,720 | - |
| V014 | crimson capelet over the black robe, fur hem, holly in the bun | 5,340 | seam:victory (new) |
| V015 | holly on the eyeshade, red scarf, gold bell | 5,180 | - |
| V016 | Santa cap, crimson capelet, fur boot cuffs | 5,684 | - |
| V017 | Santa cap, crimson capelet, green stole over the cassock | 5,152 | seam:idle |
| V018 | holly on the witch hat, green capelet, red bow, fur hem | 6,600 | - |
| V019 | crimson capelet with bow and bell over the green apron | 6,210 | - |
| W077 | Santa cap, green fur-trimmed capelet, red scarf kept | 5,946 | - |
| W078 | Santa cap, crimson capelet, green scarf | 6,332 | - |
| W079 | Santa cap, crimson capelet, fur cuffs | 6,936 | - |
| W080 | Santa cap, crimson mantle with fur hem, green scarf | 6,042 | - |
| W081 | crimson capelet over the shadow cloak, holly on the hood | 6,116 | - |
| W082 | crimson capelet, crimson kilt with fur hem; helm kept | 6,368 | - |
| W083 | Santa cap, crimson capelet, green scarf, bell | 5,946 | - |
| W084 | crimson capelet and cape with fur hem, green bow; crown kept | 6,232 | - |
| W085 | Santa cap, crimson coat with fur cuffs and hem | 6,238 | - |
| W086 | holly wreath, crimson capelet with bell | 6,202 | - |
| W087 | Santa cap, crimson capelet with red bow | 5,556 | - |
| W088 | crimson capelet and red bow over the nightgown | 5,642 | seam:idle |
| W089 | Santa cap, crimson capelet, red scarf | 5,524 | - |
| W090 | crimson hood, crimson capelet, green bow and bell | 6,142 | - |
| W091 | crimson capelet with red bow over the leaves | 4,998 | - |
| W092 | Santa cap, crimson capelet, bell | 6,594 | - |
| W093 | Santa cap, crimson capelet, green bow and bell | 5,916 | - |
| W094 | Santa cap, crimson capelet, fur hem on the hunting coat | 7,000 | - |

## Checks

| Check | Exit |
|---|---|
| `check_sprites.py art/work/staging/christmas` (71 role folders) | 0 |
| `theme_gates.py --check-sheets art/work/staging/christmas` | 0 |
| `theme_gates.py --expect outfits art/work/staging/christmas public/art/themes/christmas` (71 staged plus the 4 placed at gate 1) | 0 |
| `theme_contact.py`, three parts | 0 |
