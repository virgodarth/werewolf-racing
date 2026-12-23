# New Year kit table (Tết parts)

One row per kit role (FR-216, A-706): the 120 roles without a New Year outfit (`extras.md` lists the 75 with one). Each row is one fixed combination of parts from `art/themes/newyear/kit/`, the same on every render. `tools/art/hat_rig.py --kit ID` builds the role's rig from its row, and `tools/art/theme_gates.py --theme newyear --check-kits` rebuilds it and compares.

- The parts are FR-216's Tết minimums: headwear khăn đóng, khăn vấn, nón lá and blossom hairpins; áo dài collars in red, pink and navy; held lì xì, lantern, mai branch, paper fan, bánh chưng and a blank calligraphy scroll; pets Goat kid, small lân and lantern companion. Revision 1's gala parts are gone (A-799).
- **Headwear** (`hw-`) goes on `head`, **neck** (`nk-`) on `torso`, **held** (`hd-`) on `fore_f`, **pet** (`pt-`) on `root`. `none` leaves a part out.
- A role whose `fore_f` already holds its signature prop gets no held item (FR-216).
- **Transforms** are in the rig's own 64 px coordinates, one per bone used. **Rig scale** is 0.90 to 1.00, feet on y = 120 (FR-177).
- FE/art proposes each row, avoiding the role's identity colours (A-630); Virgo approves it on the contact sheet.

The first four rows are the sprite pilot (FR-221: two with a Goat pet). This repository has no four-legged rig (every role has the two-legged bones of A-629), so W095 Siege Wolf, a heavy beast with a tail, stands in for "a four-legged kit role".

| Role | Headwear | Neck | Held | Pet | Transforms | Rig scale |
|---|---|---|---|---|---|---|
| V020 | hw-blossompin | nk-collar-pink | none | pt-goat | head translate(30 14) rotate(-20); torso translate(35.5 21); root translate(20 61) | 0.96 |
| W095 | hw-khanvan | nk-collar-red | hd-banhchung | pt-goat | head translate(34.5 9.2) scale(0.8); torso translate(36.5 21.5); fore_f translate(33 37.5); root translate(19 61) | 1.00 |
| I156 | hw-khandong | nk-collar-navy | hd-lixi | pt-lan | head translate(33.5 9.8) scale(0.7); torso translate(35.5 21); fore_f translate(34 35.5); root translate(20 61) | 1.00 |
| V028 | hw-nonla | nk-collar-red | hd-maibranch | pt-lantern | head translate(34 9.8) scale(0.9); torso translate(35.5 21); fore_f translate(34 35); root translate(21 61) | 0.94 |
