# New Year kit table (Tết equipment, revision 3)

One row per role, for all 195 (FR-216, FR-290): every role keeps its own body and clothes and wears one fixed combination of Tết parts from `art/themes/newyear/kit/`; the 15 leaders also sit on a lân or a kiệu (FR-218, `mounts/`), and the 21 roles of Q-200 (a) carry the aura swirl (FR-291, `aura/`). `tools/art/hat_rig.py --kit ID` builds the role's rig from its row; `theme_gates.py --theme newyear --check-kits` rebuilds it and compares.

- **Parts.** Headwear (`hw-`) on `head`: khăn đóng, khăn vấn, nón lá, blossom hairpins. Neck (`nk-`) on `torso`: áo dài collars in red, pink, navy. Held (`hd-`) on `fore_f`: lì xì, lantern, mai branch, paper fan, bánh chưng, a blank scroll. Pet (`pt-`) on `root`: Goat kid, small lân, lantern companion. `none` leaves a part out.
- **Leave-out rule (FR-216).** No part covers the face, the role's own headwear, hood or crown, an identifying detail at the neck, or its signature prop: the headwear is left out where the role already wears one, the neck piece where a collar, ruff or face-framing detail sits, the held item where the hand holds the prop. Every role keeps at least one part; if all others are left out it gets the pet.
- **Visible item (run-ledger ruling 2026-12-24, Virgo: "Yes, add a visible item (Recommended)").** Every role shows at least one clearly visible Tết item. When the leave-out rule leaves fewer than 2 parts (a mount or the aura counts as one) or only small ones, the **Item** column adds one non-covering item: `hd-lixi` or `hd-lantern` in the back hand (behind the body), `pt-goat` or `pt-lantern` as the pet (only when Pet is `none`), or `hw-blossompin` behind the head. Its transform is `item translate(...)` in Transforms. *Clearly visible* means at least 30 px of the item's own pixels show in the 64 px render (120 px in the 128 px strip cell), median over the 8 idle frames; `theme_gates.py --theme newyear --check-visible` measures it and fails a role with no such item, or with fewer than 2 parts and no Item. Measured on the pilot sets: lì xì 13 to 17 px and the collars 14 to 25 px are small; khăn đóng 45, the Goat 42 to 53, the small lân 49, the aura 97 to 100 and the mounts 628 to 986 px are clearly visible.
- **Transforms** are in the normal rig's 64 px coordinates, one per bone used; parts scale with the rig. **Rig scale** is 0.90 to 1.00.
- **Mount** (`mt-lan` or `mt-kieu`) and **Seat y** (rig y of the hips on the mount) for leaders only; the rider is at 0.75 and seated (A-811). **Aura** is `au-swirl`, recoloured by faction.
- **Eye line** (rig y of the eyes' top) and **Prop** (the signature-prop bone, or `none`) are read once from the rig for `--check-occlusion` (A-852, NFR-152).
- FE/art proposes each row (A-815); Virgo approves it on the contact sheet of its kit gate.

The first eight rows are the kit pilot (A-823). W095 Siege Wolf stands in for a four-legged role (ruling). V020, W095, W076 and I156 took the visible item after the kit pilot gate and are shown again at kit gate 2; W076's lì xì moved from (33 37) to (33 38), off the muzzle in `victory`.

| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V001 | none | nk-collar-red | none | none | torso translate(35 21.5) | 1.00 | none | - | au-swirl | 13.5 | lantern | none |
| W080 | hw-khandong | none | none | none | head translate(33.5 10.2) scale(0.85) | 1.00 | none | - | au-swirl | 15.5 | staff | none |
| I149 | none | nk-collar-navy | none | none | torso translate(35.5 20) | 1.00 | mt-lan | 41 | none | 13 | sceptre | none |
| N178 | none | nk-collar-red | none | none | torso translate(35.5 21.5) | 1.00 | mt-kieu | 44 | none | 14.5 | crown | none |
| V020 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.5) | 0.94 | none | - | none | 14 | spear | hd-lantern |
| W095 | none | none | none | pt-goat | root translate(19 61); item translate(29 37.5) | 1.00 | none | - | none | 14.5 | ram | hd-lantern |
| W076 | none | none | hd-lixi | none | fore_f translate(33 38); item translate(20 61) | 0.96 | none | - | none | 11.5 | none | pt-goat |
| I156 | none | none | hd-lixi | pt-lan | fore_f translate(34 35.5); root translate(20 61); item translate(29.5 9.5) scale(0.7) | 0.96 | none | - | none | 15 | none | hw-blossompin |
