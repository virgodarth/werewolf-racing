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
| V002 | hw-khanvan | nk-collar-navy | none | none | head translate(34 9.2) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 13.5 | beads | none |
| V003 | hw-khandong | none | none | none | head translate(34 12.2) scale(0.85); item translate(20 61) | 1.00 | none | - | none | 16.5 | book | pt-lantern |
| V006 | hw-khandong | nk-collar-red | none | none | head translate(34 9.7) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.1 | scroll | none |
| V007 | hw-nonla | none | none | none | head translate(34 10.45) scale(0.7); item translate(20 61) | 1.00 | none | - | none | 15.1 | scrolls | pt-lantern |
| V009 | none | nk-collar-red | none | none | torso translate(35 22.5); item translate(20 61) | 1.00 | none | - | none | 15.5 | lantern | pt-lantern |
| V010 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25) | 0.96 | none | - | none | 14.5 | jar | hd-lantern |
| V012 | hw-khandong | nk-collar-red | none | none | head translate(33.25 9.7) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 12.5 | lantern | none |
| V013 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 8.7 | compass | pt-lantern |
| V015 | none | none | none | pt-lantern | root translate(20 61); item translate(29.75 12.75) scale(0.7) | 1.00 | none | - | none | 17 | abacus | hw-blossompin |
| V016 | hw-nonla | none | none | none | head translate(34 10.45) scale(0.7); item translate(20 61) | 0.98 | none | - | none | 14.5 | club | pt-goat |
| V019 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | basket | pt-lantern |
| V021 | hw-khanvan | none | none | none | head translate(34 10.7) scale(0.85); item translate(20 61) | 1.00 | none | - | none | 15.5 | shield | pt-lantern |
| V022 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.7) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | bandage | none |
| V023 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 11.9 | mortar | pt-lantern |
| V024 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75) | 1.00 | none | - | none | 14.5 | halberd | hd-lantern |
| V025 | hw-blossompin | nk-collar-pink | hd-lantern | none | head translate(34.33 9) scale(0.8); torso translate(35 21.5); fore_f translate(34 36); item translate(20 61) | 0.98 | none | - | none | 14.5 | none | pt-lantern |
| V026 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 9.8 | flask | pt-goat |
| V027 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.5 | wand | none |
| V028 | hw-nonla | none | hd-banhchung | none | head translate(34 9.95) scale(0.7); fore_f translate(34.02 34.25) | 0.98 | none | - | none | 14.5 | none | none |
| V029 | hw-khanvan | none | hd-scroll | none | head translate(34 9.95) scale(0.85); fore_f translate(34.02 34.25) | 0.98 | none | - | none | 14.5 | none | none |
| V030 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.3 | bell | pt-goat |
| V031 | hw-nonla | none | hd-lantern | none | head translate(34 9.7) scale(0.7); fore_f translate(34.15 36.4) | 0.98 | none | - | none | 14.2 | none | none |
| V032 | none | none | hd-lixi | none | fore_f translate(34.02 35.8); item translate(20 61) | 1.00 | none | - | none | 14.5 | none | pt-goat |
| V033 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.5 | flag | none |
| V034 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75) | 1.00 | none | - | none | 14.5 | gavel | hd-lantern |
| V035 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | scales | pt-lantern |
| V036 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | scroll | pt-goat |
| V037 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75) | 1.00 | none | - | none | 14.5 | lock | hd-lantern |
| V038 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | banner | pt-goat |
| V039 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 11.2 | baton | pt-lantern |
| V040 | none | none | none | pt-goat | root translate(20 61); item translate(30.25 10.25) scale(0.7) | 1.00 | none | - | none | 14.5 | bell | hw-blossompin |
| V041 | hw-khanvan | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.2 | scroll | pt-lantern |
| V042 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.5 | book | pt-goat |
| V043 | none | nk-collar-pink | hd-lantern | none | torso translate(35 21.5); fore_f translate(34.02 34.25); item translate(20 61) | 1.00 | none | - | none | 14.5 | none | pt-lantern |
| V044 | hw-nonla | nk-collar-navy | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | box | none |
| V045 | hw-khandong | nk-collar-red | hd-fan | none | head translate(34 8.7) scale(0.85); torso translate(35 19.5); fore_f translate(34 35.25) | 0.98 | none | - | none | 12.2 | none | none |
| V046 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.2 | spear | pt-goat |
| V047 | hw-khanvan | nk-collar-navy | hd-scroll | none | head translate(34 8.2) scale(0.85); torso translate(35 18.5); fore_f translate(34 36) | 0.96 | none | - | none | 12.3 | none | none |
| V048 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.4 | candle | none |
| V049 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | trowel | none |
| V050 | hw-nonla | none | none | none | head translate(34 18.2) scale(0.7); item translate(20 61) | 1.00 | none | - | none | 23 | basket | pt-goat |
| V051 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 13.2 | watch | none |
| V052 | hw-nonla | none | none | none | head translate(34 9.95) scale(0.7); item translate(20 61) | 0.96 | none | - | none | 14.5 | lily | pt-goat |
| V053 | hw-nonla | none | none | none | head translate(36 14.2) scale(0.7); item translate(20 61) | 1.00 | none | - | none | 17.6 | ladle | pt-lantern |
| V054 | hw-khandong | nk-collar-red | none | none | head translate(34 18.5) scale(0.85); torso translate(35 30.5) | 1.00 | none | - | none | 23.2 | bow | none |
| V055 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75) | 1.00 | none | - | none | 14.5 | pendulum | hd-lantern |
| V056 | hw-khanvan | none | none | none | head translate(34 7.95) scale(0.85); item translate(20 61) | 0.94 | none | - | none | 11.6 | hammer | pt-goat |
| V057 | hw-khandong | nk-collar-red | none | none | head translate(34 9.9) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.3 | keys | none |
| V058 | hw-nonla | none | hd-banhchung | none | head translate(34 9.95) scale(0.7); fore_f translate(34.02 34.25) | 0.98 | none | - | none | 14.5 | none | none |
| V059 | hw-nonla | nk-collar-navy | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | hourglass | none |
| V060 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 13.2 | letter | none |
| V061 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 0.96 | none | - | none | 14.2 | loaf | pt-lantern |
| V062 | hw-nonla | nk-collar-navy | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | tankard | none |
| V063 | hw-khandong | nk-collar-red | hd-fan | none | head translate(34 9.7) scale(0.85); torso translate(35 21.5); fore_f translate(34 35.9) | 1.00 | none | - | none | 14.2 | none | none |
| V064 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 13.4 | books | none |
| V065 | hw-khanvan | nk-collar-navy | none | none | head translate(34 12.7) scale(0.85); torso translate(35 23.5) | 1.00 | none | - | none | 16.6 | tongs | none |
| V066 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.5 | falcon | pt-goat |
| V067 | hw-nonla | nk-collar-pink | hd-lantern | none | head translate(34 10.6) scale(0.7); torso translate(35 21.5); fore_f translate(34.25 36) | 1.00 | none | - | none | 13.1 | none | none |
| V068 | hw-khanvan | nk-collar-navy | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | spyglass | none |
| V069 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.8 | can | pt-lantern |
| V070 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 13.8 | clock | none |
| V071 | hw-nonla | none | hd-scroll | none | head translate(34 16.2) scale(0.7); fore_f translate(34 38.5) | 1.00 | none | - | none | 21 | none | none |
| V072 | none | nk-collar-red | hd-lixi | none | torso translate(35 21.5); fore_f translate(34.02 34.25); item translate(20 61) | 1.00 | none | - | none | 14.8 | none | pt-goat |
| V073 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | reliquary | none |
| V074 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25) | 0.98 | none | - | none | 14.5 | book | hd-lantern |
| V075 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 1.00 | none | - | none | 14.5 | buckler | pt-lantern |
| W077 | hw-khanvan | none | hd-scroll | none | head translate(32.5 9.2) scale(0.85); fore_f translate(33 35.75) | 0.98 | none | - | none | 11.5 | none | none |
| W078 | hw-khandong | none | none | none | head translate(32.5 9.7) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 12.5 | none | pt-goat |
| W083 | none | none | hd-scroll | none | fore_f translate(33 36.25); item translate(20 61) | 0.98 | none | - | none | 11.5 | none | pt-lantern |
| W086 | hw-khandong | nk-collar-navy | none | none | head translate(32.5 9.7) scale(0.85); torso translate(35 19.5) | 1.00 | none | - | none | 12 | none | none |
| W088 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61) | 0.98 | none | - | none | 13 | none | pt-goat |
| W089 | hw-khanvan | none | hd-scroll | none | head translate(34.5 14.7) scale(0.85); fore_f translate(34 36.75) | 1.00 | none | - | none | 17 | none | none |
| W091 | none | none | none | pt-lantern | root translate(20 61); item translate(31 36.75) | 1.00 | none | - | none | 21.4 | none | hd-lantern |
| W092 | hw-khandong | nk-collar-navy | none | none | head translate(33.5 10.7) scale(0.85); torso translate(36 20.5) | 1.00 | none | - | none | 13.5 | club | none |
| W094 | hw-khandong | none | none | none | head translate(32.62 8.7) scale(0.85); item translate(20 61) | 0.96 | none | - | none | 12 | knife | pt-goat |
| W096 | none | nk-collar-red | none | none | torso translate(35 19.5); item translate(20 61) | 0.96 | none | - | none | 12 | orb | pt-goat |
| W097 | none | none | none | pt-lantern | root translate(20 61); item translate(31.25 35.75) | 1.00 | none | - | none | 16.5 | torch | hd-lantern |
| W098 | hw-khandong | none | none | none | head translate(32.5 9.7) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 12 | none | pt-goat |
| W099 | hw-khanvan | nk-collar-red | hd-fan | none | head translate(32.5 9.7) scale(0.85); torso translate(35 19.5); fore_f translate(33 35.75) | 0.98 | none | - | none | 12.5 | none | none |
| W100 | hw-khandong | nk-collar-pink | none | none | head translate(32.5 9.7) scale(0.85); torso translate(35 19.5) | 1.00 | none | - | none | 12 | none | none |
| W101 | none | none | none | pt-goat | root translate(20 61); item translate(30.12 35.75) | 0.96 | none | - | none | 12 | note | hd-lantern |
| W102 | none | none | none | pt-goat | root translate(20 61); item translate(30.12 35.75) | 1.00 | none | - | none | 12.6 | orb | hd-lantern |
| W103 | none | nk-collar-pink | hd-lantern | none | torso translate(35 19.5); fore_f translate(33 35.75); item translate(20 61) | 1.00 | none | - | none | 13.2 | none | pt-lantern |
| W104 | none | none | none | pt-goat | root translate(20 61); item translate(30 35.75) | 0.98 | none | - | none | 12.2 | none | hd-lantern |
| W105 | none | none | hd-fan | none | fore_f translate(33 35.75); item translate(20 61) | 1.00 | none | - | none | 12.6 | none | pt-lantern |
| W106 | hw-khandong | none | none | none | head translate(32.5 9.7) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 12 | chain | pt-goat |
| W107 | none | none | hd-scroll | none | fore_f translate(33 35.75); item translate(20 61) | 1.00 | none | - | none | 12.2 | none | pt-lantern |
| W108 | hw-khandong | none | none | none | head translate(32.5 9.7) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 12.2 | mask | pt-goat |
| W109 | none | nk-collar-pink | hd-lantern | none | torso translate(35 19.5); fore_f translate(33 35.75); item translate(20 61) | 1.00 | none | - | none | 12.8 | none | pt-lantern |
| W110 | hw-khandong | none | none | none | head translate(32.62 9.7) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 12.2 | none | pt-goat |
| W111 | hw-khanvan | nk-collar-red | hd-fan | none | head translate(32.5 9.7) scale(0.85); torso translate(35 19.5); fore_f translate(33 35.75) | 0.98 | none | - | none | 12.2 | none | none |
| W112 | hw-khandong | nk-collar-pink | none | none | head translate(32.5 9.7) scale(0.85); torso translate(35 19.5) | 1.00 | none | - | none | 12.2 | none | none |
| W113 | hw-khanvan | none | hd-scroll | none | head translate(32.5 9.7) scale(0.85); fore_f translate(33.55 35.75) | 0.98 | none | - | none | 12.2 | none | none |
| W114 | hw-khandong | nk-collar-red | none | none | head translate(32.62 9.7) scale(0.85); torso translate(35 19.5) | 1.00 | none | - | none | 14.2 | none | none |
