# New Year kit table (Tết equipment, revision 3)

One row per role, for all 195 (FR-216, FR-290): every role keeps its own body and clothes and wears one fixed combination of Tết parts from `art/themes/newyear/kit/`; the 15 leaders also sit on a lân or a kiệu (FR-218, `mounts/`), and the 21 roles of Q-200 (a) carry the aura swirl (FR-291, `aura/`). `tools/art/hat_rig.py --kit ID` builds the role's rig from its row; `theme_gates.py --theme newyear --check-kits` rebuilds it and compares.

- **Parts.** Headwear (`hw-`) on `head`: khăn đóng, khăn vấn, nón lá, blossom hairpins. Neck (`nk-`) on `torso`: áo dài collars in red, pink, navy. Held (`hd-`) on `fore_f`: lì xì, lantern, mai branch, paper fan, bánh chưng, a blank scroll. Pet (`pt-`) on `root`: Goat kid, small lân, lantern companion. `none` leaves a part out.
- **Leave-out rule (FR-216).** No part covers the face, the role's own headwear, hood or crown, an identifying detail at the neck, or its signature prop: the headwear is left out where the role already wears one, the neck piece where a collar, ruff or face-framing detail sits, the held item where the hand holds the prop. Every role keeps at least one part; if all others are left out it gets the pet.
- **Visible item (run-ledger ruling 2026-12-24, Virgo: "Yes, add a visible item (Recommended)").** Every role shows at least one clearly visible Tết item. When the leave-out rule leaves fewer than 2 parts (a mount or the aura counts as one) or only small ones, the **Item** column adds one non-covering item: `hd-lixi` or `hd-lantern` in the back hand (behind the body), `pt-goat` or `pt-lantern` as the pet (only when Pet is `none`), or `hw-blossompin` behind the head. Its transform is `item translate(...)` in Transforms. *Clearly visible* means at least 30 px of the item's own pixels show in the 64 px render (120 px in the 128 px strip cell), median over the 8 idle frames; `theme_gates.py --theme newyear --check-visible` measures it and fails a role with no such item, or with fewer than 2 parts and no Item. Measured on the pilot sets: lì xì 13 to 17 px and the collars 14 to 25 px are small; khăn đóng 45, the Goat 42 to 53, the small lân 49, the aura 97 to 100 and the mounts 628 to 986 px are clearly visible.
- **Second item (Virgo at kit gate 3: "Try harder"; then "Yes, all 14 (Recommended)").** The Item cell takes up to two entries, `A + B`, the second placed by `item2 translate(...)`. `pt-lantern@float` is the lantern companion floating behind the shoulder beside a pet; `hd-lixi@waist` or `hd-lantern@waist` hangs at the waist. W120, I134, I137, I138, I143, I147, I152, I153, I154, I163, N172, N195, V004 and W084 carry the lantern companion.
- **Transforms** are in the normal rig's 64 px coordinates, one per bone used; parts scale with the rig. **Rig scale** is 0.90 to 1.00.
- **Mount** (`mt-lan` or `mt-kieu`) and **Seat y** (rig y of the hips on the mount) for leaders only; the rider is at 0.75 and seated (A-811). At that size the eye of 11 riders fell between pixels, so `RIDER_EYE` in `tools/art/hat_rig.py` draws it again about two pixels large (Virgo, 2026-12-26: "Fix the eyes"). **Aura** is `au-swirl`, recoloured by faction.
- **Eye line** (rig y of the eyes' top) and **Prop** are read once from the rig for `--check-occlusion` (A-852, NFR-152). Prop names every bone that is a prop, wherever it hangs, the front hand's first (`compass + maproll`), or `none`; worn things and body parts are listed as `WORN` in `theme_gates.py` and are not props (A-854).
- FE/art proposes each row (A-815); Virgo approves it on the contact sheet of its kit gate.

The first eight rows are the kit pilot (A-823). W095 Siege Wolf stands in for a four-legged role (ruling). V020, W095, W076 and I156 took the visible item after the kit pilot gate and are shown again at kit gate 2. W076's lì xì was in the front hand then; since the redraws of 2026-12-25 (commit fbce3e8c) it is the back-hand item, beside the Goat.

| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale | Mount | Seat y | Aura | Eye line | Prop | Item |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V001 | none | nk-collar-red | none | none | torso translate(35 21.5) | 1.00 | none | - | au-swirl | 13.5 | lantern | none |
| W080 | hw-khandong-low | none | none | none | head translate(34 14.2) scale(1.08 0.92) | 1.00 | none | - | au-swirl | 15.5 | staff | none |
| I149 | none | nk-collar-navy | none | none | torso translate(35.5 20) | 1.00 | mt-lan | 41 | none | 13 | sceptre | none |
| N178 | none | nk-collar-red | none | none | torso translate(35.5 21.5) | 1.00 | mt-kieu | 44 | none | 14.5 | crown | none |
| V020 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.5) | 0.94 | none | - | none | 14 | spear + halo | hd-lantern |
| W095 | none | none | none | pt-goat | root translate(19 61); item translate(29 37.5) | 1.00 | none | - | none | 14.5 | ram | hd-lantern |
| W076 | none | none | none | pt-goat | root translate(20 61); item translate(30 36.25) | 0.96 | none | - | none | 11.5 | none | hd-lixi |
| I156 | none | none | hd-lixi | pt-lan | fore_f translate(34 35.5); root translate(20 61); item translate(29.5 9.5) scale(0.7) | 0.96 | none | - | none | 15 | none | hw-blossompin |
| V002 | hw-khanvan | nk-collar-navy | none | none | head translate(34 9.2) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 13.5 | beads + aura | none |
| V003 | hw-khandong | none | none | none | head translate(34 12.2) scale(0.85); item translate(20 61) | 1.00 | none | - | none | 16.5 | book | pt-lantern |
| V006 | hw-khandong | nk-collar-red | none | none | head translate(34 9.7) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.1 | scroll | none |
| V007 | hw-nonla | none | none | none | head translate(34 10.45) scale(0.7); item translate(20 61) | 1.00 | none | - | none | 15.1 | scrolls | pt-lantern |
| V009 | none | nk-collar-red | none | none | torso translate(35 22.5); item translate(20 61) | 1.00 | none | - | none | 15 | lantern + rope | pt-lantern |
| V010 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25) | 0.96 | none | - | none | 14.5 | jar | hd-lantern |
| V012 | hw-khandong | nk-collar-red | none | none | head translate(33.25 9.7) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 12.5 | lantern | none |
| V013 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 8.7 | compass + maproll | pt-lantern |
| V015 | none | none | none | pt-lantern | root translate(20 61); item translate(29.75 12.75) scale(0.7) | 1.00 | none | - | none | 17 | abacus | hw-blossompin |
| V016 | hw-nonla | none | none | none | head translate(34 10.45) scale(0.7); item translate(20 61) | 0.98 | none | - | none | 14.5 | club | pt-goat |
| V019 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | basket | pt-lantern |
| V021 | hw-khanvan | none | none | none | head translate(34 10.7) scale(0.85); item translate(20 61) | 1.00 | none | - | none | 15.5 | shield | pt-lantern |
| V022 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.7) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | bandage + satchel | none |
| V023 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 11.9 | mortar | pt-lantern |
| V024 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75) | 1.00 | none | - | none | 14.5 | halberd | hd-lantern |
| V025 | hw-blossompin | nk-collar-pink | hd-lantern | none | head translate(34.33 9) scale(0.8); torso translate(35 21.5); fore_f translate(34 36); item translate(20 61) | 0.98 | none | - | none | 14.5 | thread | pt-lantern |
| V026 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 9.8 | flask | pt-goat |
| V027 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.5 | wand | none |
| V028 | hw-nonla | none | hd-banhchung | none | head translate(34 9.95) scale(0.7); fore_f translate(34.02 34.25) | 0.98 | none | - | none | 14.5 | staff | none |
| V029 | hw-khanvan | none | hd-scroll | none | head translate(34 9.95) scale(0.85); fore_f translate(34.02 34.25) | 0.98 | none | - | none | 14.5 | bird | none |
| V030 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.3 | bell | pt-goat |
| V031 | hw-nonla | none | hd-lantern | none | head translate(34 9.7) scale(0.7); fore_f translate(34.15 36.4) | 0.98 | none | - | none | 14.2 | none | none |
| V032 | none | none | hd-lixi | none | fore_f translate(34.02 35.8); item translate(20 61) | 1.00 | none | - | none | 14.5 | none | pt-goat |
| V033 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.5 | flag + dove | none |
| V034 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75) | 1.00 | none | - | none | 14.5 | gavel | hd-lantern |
| V035 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | scales | pt-lantern |
| V036 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | scroll | pt-goat |
| V037 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75) | 1.00 | none | - | none | 14.5 | lock | hd-lantern |
| V038 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | banner | pt-goat |
| V039 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 11.2 | baton | pt-lantern |
| V040 | none | none | none | pt-goat | root translate(20 61); item translate(30.25 10.25) scale(0.7) | 1.00 | none | - | none | 14.5 | bell | hw-blossompin |
| V041 | hw-khanvan | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.2 | scroll | pt-lantern |
| V042 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.5 | book | pt-goat |
| V043 | none | nk-collar-pink | hd-lantern | none | torso translate(35 21.5); fore_f translate(36.02 34.25); item translate(20 61) | 1.00 | none | - | none | 14.5 | lasso | pt-lantern |
| V044 | hw-nonla | nk-collar-navy | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | box | none |
| V045 | hw-khandong | nk-collar-red | hd-fan | none | head translate(34 8.7) scale(0.85); torso translate(35 19.5); fore_f translate(34 35.25) | 0.98 | none | - | none | 12.2 | axe | none |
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
| V058 | hw-nonla | none | hd-banhchung | none | head translate(34 9.95) scale(0.7); fore_f translate(36.02 36.25) | 0.98 | none | - | none | 14.5 | bell | none |
| V059 | hw-nonla | nk-collar-navy | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | hourglass | none |
| V060 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 13.2 | letter | none |
| V061 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 0.96 | none | - | none | 14.2 | loaf | pt-lantern |
| V062 | hw-nonla | nk-collar-navy | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | tankard | none |
| V063 | hw-khandong | nk-collar-red | hd-fan | none | head translate(34 9.7) scale(0.85); torso translate(35 21.5); fore_f translate(34 35.9) | 1.00 | none | - | none | 14.2 | shovel | none |
| V064 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 13.4 | books | none |
| V065 | hw-khanvan | nk-collar-navy | none | none | head translate(34 12.7) scale(0.85); torso translate(35 23.5) | 1.00 | none | - | none | 16.6 | tongs | none |
| V066 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 0.98 | none | - | none | 14.5 | falcon | pt-goat |
| V067 | hw-nonla | nk-collar-pink | hd-lantern | none | head translate(34 10.6) scale(0.7); torso translate(35 21.5); fore_f translate(34.25 36) | 1.00 | none | - | none | 13.1 | none | none |
| V068 | hw-khanvan | nk-collar-navy | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | spyglass | none |
| V069 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.8 | can | pt-lantern |
| V070 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 13.8 | clock | none |
| V071 | hw-nonla | none | none | none | head translate(34 16.2) scale(0.7); item translate(31.5 38.5) | 1.00 | none | - | none | 21 | none | hd-lixi |
| V072 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61); item2 translate(31.38 34.25) | 1.00 | none | - | none | 14.8 | gourd | pt-goat + hd-lixi |
| V073 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | reliquary | none |
| V074 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25) | 0.98 | none | - | none | 14.5 | book | hd-lantern |
| V075 | hw-khandong | none | none | none | head translate(34 9.95) scale(0.85); item translate(20 61) | 1.00 | none | - | none | 14.5 | buckler | pt-lantern |
| W077 | hw-khanvan-low | none | hd-scroll | none | head translate(33 10.2) scale(1.08 0.92); fore_f translate(33 35.75) | 0.98 | none | - | none | 11.5 | none | none |
| W078 | hw-khandong-low | none | none | none | head translate(32 11.2) scale(1.08 0.92); item translate(20 61) | 0.98 | none | - | none | 12.5 | chain | pt-goat |
| W083 | none | none | hd-scroll | none | fore_f translate(33 36.25); item translate(20 61) | 0.98 | none | - | none | 11.5 | none | pt-lantern |
| W086 | hw-khandong-low | nk-collar-navy | none | none | head translate(33 10.7) scale(1.08 0.92); torso translate(35 19.5) | 1.00 | none | - | none | 12 | none | none |
| W088 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61) | 0.98 | none | - | none | 13 | none | pt-goat |
| W089 | hw-khanvan-low | none | hd-scroll | none | head translate(34.5 15.6) scale(1.2 0.95); fore_f translate(34 36.75) | 1.00 | none | - | none | 17 | none | none |
| W091 | none | none | none | pt-lantern | root translate(20 61); item translate(31 36.75) | 1.00 | none | - | none | 19 | none | hd-lantern |
| W092 | hw-khandong-low | nk-collar-navy | none | none | head translate(32.4 12) scale(1 .85); torso translate(36 20.5) | 1.00 | none | - | none | 13.5 | club | none |
| W094 | hw-khandong-low | none | none | none | head translate(32.5 10.7) scale(1.08 0.92); item translate(20 61) | 0.96 | none | - | none | 12 | knife | pt-goat |
| W096 | none | nk-collar-red | none | none | torso translate(35 19.5); item translate(20 61) | 0.96 | none | - | none | 12 | orb | pt-goat |
| W097 | none | none | none | pt-lantern | root translate(20 61); item translate(31.25 35.75) | 1.00 | none | - | none | 16.5 | torch | hd-lantern |
| W098 | hw-khanvan-low | none | none | none | head translate(34 10.7) scale(.95 .9); item translate(20 61) | 0.98 | none | - | none | 12 | bell | pt-goat |
| W099 | hw-khanvan-low | nk-collar-red | hd-fan | none | head translate(33 11.2) scale(1.08 0.92); torso translate(35 19.5); fore_f translate(33 35.75) | 0.98 | none | - | none | 12.5 | none | none |
| W100 | hw-khandong-low | nk-collar-pink | none | none | head translate(33 10.7) scale(1.08 0.92); torso translate(35 19.5) | 1.00 | none | - | none | 12 | none | none |
| W101 | none | none | none | pt-goat | root translate(20 61); item translate(30.12 35.75) | 0.96 | none | - | none | 12 | note | hd-lantern |
| W102 | none | none | none | pt-goat | root translate(20 61); item translate(30.12 35.75) | 1.00 | none | - | none | 12.6 | orb | hd-lantern |
| W103 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61); item2 translate(30 35.75) | 1.00 | none | - | none | 13.2 | none | pt-lantern + hd-lantern |
| W104 | none | none | none | pt-goat | root translate(20 61); item translate(30 35.75) | 0.98 | none | - | none | 12.2 | none | hd-lantern |
| W105 | none | none | hd-fan | none | fore_f translate(33 35.75); item translate(20 61) | 1.00 | none | - | none | 12.6 | none | pt-lantern |
| W106 | hw-khandong-low | none | none | none | head translate(33 10.7) scale(1.08 0.92); item translate(20 61) | 0.98 | none | - | none | 12 | chain | pt-goat |
| W107 | none | none | hd-scroll | none | fore_f translate(33 35.75); item translate(20 61) | 1.00 | none | - | none | 12.2 | none | pt-lantern |
| W108 | hw-khandong-low | none | none | none | head translate(33 10.9) scale(1.08 0.92); item translate(20 61) | 0.98 | none | - | none | 12.2 | mask | pt-goat |
| W109 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61); item2 translate(30 35.75) | 1.00 | none | - | none | 12.8 | none | pt-lantern + hd-lantern |
| W110 | hw-khandong-low | none | none | none | head translate(33.5 10.9) scale(1.08 0.92); item translate(20 61) | 0.98 | none | - | none | 12.2 | none | pt-goat |
| W111 | hw-khanvan-low | nk-collar-red | hd-fan | none | head translate(33 10.9) scale(1.08 0.92); torso translate(35 19.5); fore_f translate(33 35.75) | 0.98 | none | - | none | 12.2 | none | none |
| W112 | hw-khandong-low | nk-collar-pink | none | none | head translate(33 10.9) scale(1.08 0.92); torso translate(35 19.5) | 1.00 | none | - | none | 12.2 | none | none |
| W113 | hw-khanvan-low | none | hd-scroll | none | head translate(33 10.9) scale(1.08 0.92); fore_f translate(33.55 35.75) | 0.98 | none | - | none | 12.2 | none | none |
| W114 | hw-khandong-low | nk-collar-red | none | none | head translate(33.5 10.4) scale(1.08 0.92); torso translate(35 19.5) | 1.00 | none | - | none | 11.7 | none | none |
| V004 | none | none | none | none | item translate(31.5 34.75); item2 translate(12 34) | 1.00 | mt-kieu | 44 | none | 12.5 | staff | hd-lantern + pt-lantern@float |
| V005 | none | nk-collar-navy | none | none | torso translate(35 21.5) | 1.00 | none | - | au-swirl | 15 | lens | none |
| V008 | none | nk-collar-navy | none | none | torso translate(35 20.5) | 1.00 | none | - | au-swirl | 13.5 | spyglass | none |
| V011 | none | nk-collar-navy | none | none | torso translate(35 21.5) | 1.00 | none | - | au-swirl | 14.5 | dreamcatcher | none |
| V014 | hw-nonla | none | none | none | head translate(34 9.7) scale(0.7) | 0.98 | none | - | au-swirl | 14.6 | scales | none |
| V017 | hw-khanvan | none | none | none | head translate(34 9.45) scale(0.85) | 1.00 | mt-kieu | 44 | none | 14 | pendant | none |
| V018 | none | nk-collar-red | none | none | torso translate(35 21.5) | 0.98 | none | - | au-swirl | 15.5 | potion_f + potion_b | none |
| W079 | hw-khanvan-low | none | none | none | head translate(32.5 10) scale(1.08 0.92); item translate(30.25 34.5) | 1.00 | mt-lan | 41 | none | 11.5 | fangs | hd-lixi |
| W081 | none | none | none | none | item translate(30.25 36.25) | 1.00 | mt-lan | 41 | none | 12.5 | none | hd-lixi |
| W082 | none | nk-collar-pink | none | none | torso translate(35 19.5) | 1.00 | mt-lan | 41 | none | 12 | warhorn | none |
| W084 | none | none | none | none | item translate(30 35.75); item2 translate(14 28) | 1.00 | mt-lan | 41 | none | 12.5 | sceptre | hd-lantern + pt-lantern@float |
| W085 | hw-khanvan-low | nk-collar-pink | none | none | head translate(32.5 10.5) scale(1.08 0.92); torso translate(35 19.5) | 1.00 | mt-lan | 41 | none | 12 | decree | none |
| W087 | hw-khandong-low | nk-collar-red | none | none | head translate(33.7 20.1) scale(1.05); torso translate(35 30.5) | 1.00 | none | - | au-swirl | 21.5 | bone | none |
| W090 | none | none | none | pt-goat | root translate(20 61) | 1.00 | none | - | au-swirl | 12.5 | axe | none |
| W093 | none | none | none | pt-goat | root translate(20 61) | 1.00 | none | - | au-swirl | 19.5 | none | none |
| W115 | hw-khanvan-low | none | none | none | head translate(32.5 10.9) scale(1.08 0.92); item translate(30 37.75) | 0.98 | none | - | none | 12.2 | none | hd-lantern |
| W116 | hw-khandong-low | none | none | none | head translate(31.5 10.9) scale(1.08 0.92); item translate(20 61) | 0.98 | none | - | none | 12.2 | bindle | pt-goat |
| W117 | none | nk-collar-red | none | none | torso translate(35 18.5); item translate(20 61) | 0.98 | none | - | none | 11.2 | apple | pt-lantern |
| W118 | hw-khandong-low | nk-collar-pink | none | none | head translate(33 10.9) scale(1.08 0.92); torso translate(35 19.5) | 1.00 | none | - | none | 12.2 | satchel | none |
| W119 | hw-khanvan-low | nk-collar-navy | hd-scroll | none | head translate(33 9.9) scale(1.08 0.92); torso translate(35 18.5); fore_f translate(33 36.25) | 0.96 | none | - | none | 11.2 | shield | none |
| W120 | none | none | none | pt-goat | root translate(20 61); item translate(30 35.75); item2 translate(17 40) | 0.98 | none | - | none | 12.8 | none | hd-lantern + pt-lantern@float |
| W121 | hw-khanvan-low | nk-collar-pink | none | none | head translate(33 10.9) scale(1.08 0.92); torso translate(35 19.5) | 0.98 | none | - | none | 12.2 | map | none |
| W122 | none | nk-collar-navy | none | none | torso translate(35 19.5); item translate(20 61) | 0.98 | none | - | none | 12.4 | bag | pt-goat |
| W123 | hw-khanvan-low | nk-collar-red | hd-fan | none | head translate(33 10.9) scale(1.08 0.92); torso translate(35 19.5); fore_f translate(33 35.75) | 0.98 | none | - | none | 12.2 | coil + trap | none |
| W124 | hw-khandong-low | none | none | none | head translate(33 10.9) scale(1.08 0.92); item translate(20 61) | 0.98 | none | - | none | 12.2 | wand | pt-goat |
| W125 | none | nk-collar-navy | none | none | torso translate(35 19.5); item translate(20 61) | 1.00 | none | - | none | 11.9 | potion | pt-lantern |
| W126 | hw-khandong-low | nk-collar-red | none | none | head translate(33 10.9) scale(1.08 0.92); torso translate(35 19.5) | 1.00 | none | - | none | 12.2 | puppet | none |
| W127 | hw-khanvan-low | nk-collar-pink | none | none | head translate(33 10.9) scale(1.08 0.92); torso translate(35 19.5) | 0.98 | none | - | none | 12.2 | wand | none |
| W128 | none | nk-collar-navy | hd-lixi | none | torso translate(35 18.5); fore_f translate(33 36.25); item translate(20 61) | 0.96 | none | - | none | 11.6 | none | pt-goat |
| W129 | hw-khanvan-low | nk-collar-red | none | none | head translate(33 11.5) scale(1.08 0.92); torso translate(35 19.5) | 0.98 | none | - | none | 12.8 | scroll | none |
| W130 | none | nk-collar-pink | none | none | torso translate(35 19.5); item translate(20 61) | 0.98 | none | - | none | 13.2 | dagger | pt-goat |
| I131 | hw-khanvan | nk-collar-navy | none | none | head translate(33.62 6.2) scale(0.85); torso translate(35 18.5) | 1.00 | mt-lan | 41 | none | 15 | cane | none |
| I132 | hw-khandong | nk-collar-red | none | none | head translate(34.33 8.7) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | au-swirl | 13.5 | goblet | none |
| I133 | none | nk-collar-pink | none | none | torso translate(35 21.5) | 1.00 | mt-lan | 41 | none | 13.5 | fan | none |
| I134 | none | none | none | pt-goat | root translate(20 61); item translate(31 35.25); item2 translate(17 40) | 0.98 | none | - | none | 14 | sword | hd-lantern + pt-lantern@float |
| I135 | hw-khanvan-low | nk-collar-red | none | none | head translate(35.2 13.5) scale(1 .9); torso translate(37 23.5) scale(1.15) | 1.00 | none | - | none | 15 | claws | none |
| I136 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.2) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | au-swirl | 14 | orb | none |
| I137 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25); item2 translate(18 44) | 0.98 | none | - | none | 13.5 | roses | hd-lixi + pt-lantern@float |
| I138 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75); item2 translate(18 44) | 1.00 | none | - | none | 14.5 | censer | hd-lixi + pt-lantern@float |
| I139 | none | nk-collar-pink | none | none | torso translate(35 21.5) | 1.00 | none | - | au-swirl | 13.5 | parasol | none |
| I140 | hw-khanvan | nk-collar-navy | none | none | head translate(33.25 9.2) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 13 | jar | none |
| I141 | hw-khandong | none | none | none | head translate(34 9.2) scale(0.85) | 1.00 | mt-lan | 41 | none | 13.8 | book | none |
| I142 | hw-blossompin | nk-collar-pink | none | none | head translate(26.8 13) scale(0.9); torso translate(35 21.5) | 1.00 | mt-lan | 41 | none | 14.5 | book | none |
| I143 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75); item2 translate(18 44) | 1.00 | none | - | none | 14.5 | candle | hd-lantern + pt-lantern@float |
| I144 | none | nk-collar-red | none | none | torso translate(35 21.5) | 1.00 | mt-lan | 41 | none | 11.9 | cane | none |
| I145 | none | nk-collar-pink | none | none | torso translate(35 20.5) | 0.96 | none | - | au-swirl | 12.5 | flame | none |
| I146 | hw-nonla | nk-collar-navy | hd-lixi | none | head translate(34 9.95) scale(0.7); torso translate(35 21.5); fore_f translate(34.02 34.25) | 0.98 | none | - | none | 13.5 | none | none |
| I147 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.25); item2 translate(18 44) | 1.00 | none | - | none | 13.5 | chain | hd-lantern + pt-lantern@float |
| I148 | none | none | none | pt-goat | root translate(20 61) | 1.00 | none | - | au-swirl | 16.5 | skulllamp | none |
| I150 | none | nk-collar-red | none | none | torso translate(35 20.5); item translate(20 61) | 0.98 | none | - | none | 14.5 | lantern | pt-goat |
| I151 | hw-nonla | nk-collar-pink | none | none | head translate(34 10.45) scale(0.7); torso translate(35 22.5) | 1.00 | none | - | none | 14.4 | hide | none |
| I152 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 34.25); item2 translate(18 44) | 1.00 | none | - | none | 14.5 | knuckles | hd-lantern + pt-lantern@float |
| I153 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 34.75); item2 translate(18 44) | 0.98 | none | - | none | 13.5 | astrolabe | hd-lantern + pt-lantern@float |
| I154 | none | none | none | pt-goat | root translate(20 61); item translate(30 10) scale(0.7); item2 translate(18 44) | 0.98 | none | - | none | 13.2 | dagger_f + dagger_b | hw-blossompin + pt-lantern@float |
| I155 | none | nk-collar-navy | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | cards | pt-lantern |
| I157 | none | nk-collar-pink | hd-lantern | none | torso translate(35 21.5); fore_f translate(34.02 34.25); item translate(20 61) | 1.00 | none | - | none | 14.5 | pack | pt-lantern |
| I158 | hw-khanvan | nk-collar-navy | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 13.2 | glass + satchel | none |
| I159 | hw-khandong | nk-collar-red | none | none | head translate(34.1 9.5) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | rapier | none |
| I160 | hw-nonla | nk-collar-pink | none | none | head translate(33 7.2) scale(0.7); torso translate(35 21.5) | 0.94 | none | - | none | 15 | torch | none |
| I161 | hw-khanvan | nk-collar-navy | none | none | head translate(36.3 13.7) scale(0.85); torso translate(37 22.5) | 1.00 | none | - | none | 15.1 | none | none |
| I162 | hw-khandong | nk-collar-red | hd-lixi | none | head translate(32.88 8.7) scale(0.85); torso translate(35 18.5); fore_f translate(33 38.6) | 0.98 | none | - | none | 13.2 | none | none |
| I163 | none | none | none | pt-goat | root translate(20 61); item translate(31.25 37.5); item2 translate(18 44) | 1.00 | none | - | none | 19 | coin | hd-lantern + pt-lantern@float |
| I164 | none | nk-collar-navy | hd-maibranch | none | torso translate(35 20.5); fore_f translate(34.5 39); item translate(20 61) | 0.98 | none | - | none | 14 | sack | pt-goat |
| I165 | hw-khandong | nk-collar-red | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 1.00 | none | - | none | 14.5 | mirror | none |
| I166 | hw-nonla | nk-collar-pink | none | none | head translate(35.5 13.7) scale(0.7); torso translate(36 23.5) | 1.00 | none | - | none | 16.4 | cage | none |
| I167 | hw-khanvan | none | hd-scroll | none | head translate(36 10.9) scale(0.85); fore_f translate(34 36) | 1.00 | none | - | none | 12.6 | none | none |
| I168 | hw-khandong | nk-collar-red | none | none | head translate(34.33 9) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | spindle | none |
| I169 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.8) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.3 | quill + scroll | none |
| I170 | none | none | hd-lixi | none | fore_f translate(34 36.3); item translate(20 61) | 1.00 | none | - | none | 14.8 | none | pt-goat |
| N171 | none | none | none | pt-goat | root translate(20 61) | 0.98 | none | - | au-swirl | 14.5 | pitchfork | none |
| N172 | none | none | none | pt-goat | root translate(20 61); item translate(31.38 38.75); item2 translate(18 44) | 1.00 | none | - | none | 20.5 | doll | hd-lantern + pt-lantern@float |
| N173 | none | nk-collar-navy | none | none | torso translate(35 24.5); item translate(20 61) | 1.00 | none | - | none | 16 | tankard | pt-lantern |
| N174 | none | none | none | pt-goat | root translate(20 61) | 0.96 | none | - | au-swirl | 14 | spear | none |
| N175 | none | none | hd-lantern | none | fore_f translate(35.7 44.4); item translate(20 61) | 1.00 | none | - | none | 22.5 | none | pt-lantern |
| N176 | hw-khanvan | nk-collar-navy | none | none | head translate(34 9.7) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | none | 14 | mirror | none |
| N177 | hw-blossompin | none | none | none | head translate(28 18.4) scale(0.8) | 1.00 | none | - | au-swirl | 20.5 | top | none |
| N179 | hw-nonla | nk-collar-navy | none | none | head translate(34 9.7) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14 | candle | none |
| N180 | hw-khanvan | nk-collar-red | none | none | head translate(34.33 9) scale(0.85); torso translate(35 21.5) | 1.00 | mt-kieu | 44 | none | 14 | moon | none |
| N181 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61); item2 translate(31.5 34.75) | 0.96 | none | - | none | 13.4 | halo + mask | pt-lantern + hd-lantern |
| N182 | none | none | none | none | item translate(31.38 34.25) | 1.00 | none | - | au-swirl | 13 | none | hd-lixi |
| N183 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 12.5 | frame | pt-lantern |
| N184 | hw-nonla | nk-collar-pink | none | none | head translate(34 9.7) scale(0.7); torso translate(35 21.5) | 0.98 | none | - | none | 14.5 | ribbon | none |
| N185 | none | none | none | pt-goat | root translate(20 61) | 1.00 | none | - | au-swirl | 14.5 | bell | none |
| N186 | hw-khandong | none | none | none | head translate(34 16.2) scale(0.85); item translate(20 61) | 1.00 | none | - | none | 20.5 | lantern | pt-goat |
| N187 | none | nk-collar-pink | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 15.5 | stick + pack | pt-lantern |
| N188 | hw-khanvan | nk-collar-navy | none | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5) | 0.98 | none | - | au-swirl | 14 | mask | none |
| N189 | none | nk-collar-red | none | none | torso translate(35 21.5); item translate(20 61) | 1.00 | none | - | none | 14.5 | flag + whistle | pt-lantern |
| N190 | hw-nonla | none | none | none | head translate(34 9.95) scale(0.7); item translate(20 61) | 0.96 | none | - | none | 14 | pawn | pt-goat |
| N191 | hw-khanvan | none | hd-scroll | none | head translate(34 9.7) scale(0.85); fore_f translate(34 34.75) | 0.98 | none | - | none | 14.8 | none | none |
| N192 | hw-blossompin | nk-collar-red | none | none | head translate(37 10.6) scale(0.8); torso translate(35 21.5); item translate(20 61) | 0.98 | none | - | none | 14.5 | hourglass | pt-goat |
| N193 | hw-nonla | none | none | none | head translate(34 9.7) scale(0.7); item translate(20 61) | 0.98 | none | - | none | 14.5 | scroll | pt-lantern |
| N194 | hw-khanvan | nk-collar-navy | hd-lixi | none | head translate(34 9.95) scale(0.85); torso translate(35 21.5); fore_f translate(34.02 34.25) | 0.98 | none | - | none | 13.4 | none | none |
| N195 | none | none | none | pt-goat | root translate(20 61); item translate(31.5 35.4); item2 translate(18 44) | 0.98 | none | - | none | 14.8 | wand | hd-lantern + pt-lantern@float |
