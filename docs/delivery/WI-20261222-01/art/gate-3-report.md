# Christmas Santa hats, gate 3

**Work item:** WI-20261222-01 · **Task:** T-FE-24 (AC-FE-23) · **Date:** 2026-12-23 · **For:** Virgo, at gate 3

**What to look at:** five contact sheets, git-ignored (A-98): `art/work/contact/christmas/gate-3-hats-1.png` to `gate-3-hats-5.png` (V020 to V043, V044 to V069, V070 to W112, W113 to I156, I157 to N195). Each row shows the role's normal idle frame and its Christmas idle frame at 4x, and the Christmas idle and run strips at 2x. A rig scale below 1.00 is written in the row.

**Where the sets are:** `art/work/staging/christmas-hats/<id>/`, 116 folders, git-ignored. Nothing is under `public/`. A set moves there only after your message approves this gate.

**Which roles:** the 120 hat roles of WI-20261221-02's closing report, minus V046, V056, I150 and I161. Those 4 were approved at gate 1 and are already in `public/art/themes/christmas/`.

**How they were made:** the same way as the gate 1 pilot. Each rig is a copy of the role's normal rig with the one shared `santa-hat.svg` group inside the `head` bone, made by `tools/art/hat_rig.py`. It was rendered with `rig_animate.py --route pixel`, packed with `tools/art/code_pack.py --theme christmas` and checked with `tools/art/check_sprites.py`. No image model was called. Every anim file is the normal one, unchanged.

Placement was measured, not guessed. A helper rendered each normal rig with and without its head bone to find the top of the skull: the first row at least 7 px wide, which skips ears, horns and spikes. The hat's brim sits 2.5 px below that row. The rig is then scaled about the feet so the hat's tip sits no higher than y = 5.8, the pilot's height. Scales run from 0.90 to 1.00. I then checked every role by eye at 2x and redrew 8 of them by hand (the "Placement" column below). The helpers are in git-ignored `art/work/`: `headtop.py`, `gen.py`, `overrides.json` and `build-hats.sh`.

## Points for your decision

- **Headwear under the hat.** The Santa hat sits over the role's own hat or hood. With no room above the head (FR-177), it cannot sit on top. Where the old hat is tall, I set the Santa hat lower so it covers more of the old one: I153's fez, I155's bowler, N195's top hat and W105's fedora. The old hat still shows as a band or brim under the fur on these roles: V039, V040, V043, V061 (chef's hat, at the smallest scale of 0.90), V069, V072, I152, I153, I155, I163, I164, N189, N195, W103 (the nightcap tip), W105 and W122. I156's jester bells still show at the sides.
- **Hidden marks.** V020 Guardian Angel's halo is under the hat, as I150's top hat was at gate 1. W117 Fruit Brute's leaf crown is hidden.
- **Wolves.** On the 36 werewolf roles the hat sits on the skull behind the snout and covers the ears.
- **I167 Phantom.** Its head bone is only the face mask inside a sheet. The hat sits on top of the sheet but is still part of the head bone, so it moves with the mask.
- **Two smaller hats.** V025 uses a hat at 0.85 and I163 at 0.80, with I163's rig fixed at 0.92. At full size the hat pushed their first defeat frame off centre and failed `check_sprites` clause e. Their normal sets were already near that limit: 50.9 and 48.1 px, against a minimum of 48.

## Checks

| Check | Exit |
|---|---|
| `check_sprites.py art/work/staging/christmas-hats` (116 role folders) | 0 |
| `theme_gates.py --check-hats art/work/staging/christmas-hats` | 0 |
| `theme_gates.py --expect hats art/work/staging/christmas-hats public/art/themes/christmas` | 0 |
| `theme_contact.py` for each of the 5 parts | 0 |

Each role's four WebP strips total at most 6,824 B, under NFR-77's cap of 15,000 B. The raw renders were deleted once every set passed.

## Per role

The hat column is the `santa-hat` group's transform inside `head`, in the scaled rig's coordinates. Every role in the table passed `check_sprites.py` (clauses a to k) and `--check-hats`.

| Role | Rig scale | Hat | WebP bytes | Placement |
|---|---|---|---|---|
| V020 | 0.94 | `translate(34.4 13.8) rotate(-4) scale(1)` | 5,754 | measured |
| V021 | 0.96 | `translate(34.2 13.7) rotate(-4) scale(1)` | 5,858 | measured |
| V022 | 0.94 | `translate(34.1 13.8) rotate(-4) scale(1)` | 5,616 | measured |
| V023 | 0.94 | `translate(34.1 13.8) rotate(-4) scale(1)` | 5,950 | measured |
| V024 | 0.94 | `translate(34.2 13.8) rotate(-4) scale(1)` | 6,256 | measured |
| V025 | 0.96 | `translate(34.2 12.5) rotate(-4) scale(0.85)` | 5,314 | by hand: `{"hs": 0.85}` |
| V026 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,010 | measured |
| V027 | 0.95 | `translate(34.4 13.5) rotate(-4) scale(1)` | 5,080 | measured |
| V028 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,696 | measured |
| V029 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,660 | measured |
| V030 | 0.96 | `translate(33.8 13.5) rotate(-4) scale(1)` | 5,410 | measured |
| V031 | 0.95 | `translate(33.8 13.7) rotate(-4) scale(1)` | 5,118 | measured |
| V032 | 0.95 | `translate(33.9 13.5) rotate(-4) scale(1)` | 5,348 | measured |
| V033 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,562 | measured |
| V034 | 0.94 | `translate(34.2 13.3) rotate(-4) scale(1)` | 5,630 | measured |
| V035 | 0.94 | `translate(33.8 13.5) rotate(-4) scale(1)` | 5,228 | measured |
| V036 | 0.94 | `translate(33.6 13.3) rotate(-4) scale(1)` | 5,592 | measured |
| V037 | 1.00 | `translate(35.8 15) rotate(-4) scale(1)` | 5,880 | measured |
| V038 | 0.94 | `translate(33.9 13.5) rotate(-4) scale(1)` | 5,788 | measured |
| V039 | 0.93 | `translate(33.9 13.6) rotate(-4) scale(1)` | 5,016 | measured |
| V040 | 0.93 | `translate(33.9 13.3) rotate(-4) scale(1)` | 6,310 | measured |
| V041 | 0.96 | `translate(33.6 13.5) rotate(-4) scale(1)` | 5,052 | measured |
| V042 | 0.94 | `translate(32.4 13.5) rotate(-4) scale(1)` | 5,432 | measured |
| V043 | 0.92 | `translate(33.7 13.2) rotate(-4) scale(1)` | 6,142 | measured |
| V044 | 0.95 | `translate(34.3 13.5) rotate(-4) scale(1)` | 5,860 | measured |
| V045 | 0.94 | `translate(33.8 13.3) rotate(-4) scale(1)` | 5,190 | measured |
| V047 | 0.92 | `translate(34 13.6) rotate(-4) scale(1)` | 5,118 | measured |
| V048 | 0.95 | `translate(33.2 13.5) rotate(-4) scale(1)` | 5,574 | measured |
| V049 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,110 | measured |
| V050 | 1.00 | `translate(33.1 19.5) rotate(-4) scale(1)` | 4,984 | measured |
| V051 | 0.95 | `translate(34.3 13.5) rotate(-4) scale(1)` | 5,272 | measured |
| V052 | 0.95 | `translate(34.3 13.5) rotate(-4) scale(1)` | 4,840 | measured |
| V053 | 1.00 | `translate(36.1 15.2) rotate(-4) scale(1)` | 5,258 | measured |
| V054 | 1.00 | `translate(34.1 18.5) rotate(-4) scale(1)` | 5,434 | measured |
| V055 | 0.94 | `translate(33.9 13.3) rotate(-4) scale(1)` | 5,852 | measured |
| V057 | 0.95 | `translate(34.3 13.7) rotate(-4) scale(1)` | 5,092 | measured |
| V058 | 0.95 | `translate(34.3 13.5) rotate(-4) scale(1)` | 5,540 | measured |
| V059 | 0.94 | `translate(32.8 13.8) rotate(-4) scale(1)` | 5,406 | measured |
| V060 | 0.94 | `translate(34.2 13.8) rotate(-4) scale(1)` | 5,230 | measured |
| V061 | 0.90 | `translate(33.7 12.6) rotate(-4) scale(1)` | 5,028 | measured |
| V062 | 0.95 | `translate(34.3 13.5) rotate(-4) scale(1)` | 5,458 | measured |
| V063 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,494 | measured |
| V064 | 0.94 | `translate(32.8 13.5) rotate(-4) scale(1)` | 5,908 | measured |
| V065 | 1.00 | `translate(34.2 14) rotate(-4) scale(1)` | 5,080 | measured |
| V066 | 0.95 | `translate(34.3 13.5) rotate(-4) scale(1)` | 5,198 | measured |
| V067 | 0.97 | `translate(33.8 13.7) rotate(-4) scale(1)` | 5,140 | measured |
| V068 | 0.95 | `translate(34 13.7) rotate(-4) scale(1)` | 5,020 | measured |
| V069 | 0.93 | `translate(33.7 13.6) rotate(-4) scale(1)` | 5,852 | measured |
| V070 | 0.96 | `translate(33.8 13.5) rotate(-4) scale(1)` | 5,316 | measured |
| V071 | 1.00 | `translate(34.4 17.5) rotate(-4) scale(1)` | 5,222 | measured |
| V072 | 0.94 | `translate(33.8 13.3) rotate(-4) scale(1)` | 5,426 | measured |
| V073 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,624 | measured |
| V074 | 0.92 | `translate(33.5 13.4) rotate(-4) scale(1)` | 6,172 | measured |
| V075 | 0.96 | `translate(34 13.5) rotate(-4) scale(1)` | 5,688 | measured |
| W095 | 0.95 | `translate(34.3 13.5) rotate(-4) scale(1)` | 6,824 | measured |
| W096 | 0.91 | `translate(32.5 13.5) rotate(-4) scale(1)` | 5,064 | measured |
| W097 | 0.96 | `translate(34 13.7) rotate(-4) scale(1)` | 5,582 | measured |
| W098 | 0.94 | `translate(31.9 13.5) rotate(-4) scale(1)` | 5,182 | measured |
| W099 | 0.93 | `translate(32.8 13.6) rotate(-4) scale(1)` | 5,262 | measured |
| W100 | 0.93 | `translate(32.8 13.6) rotate(-4) scale(1)` | 5,700 | measured |
| W101 | 0.94 | `translate(33.3 13.3) rotate(-4) scale(1)` | 6,528 | measured |
| W102 | 0.97 | `translate(33.9 14) rotate(-4) scale(1)` | 5,838 | measured |
| W103 | 1.00 | `translate(37.1 14.2) rotate(-4) scale(1)` | 5,616 | measured |
| W104 | 1.00 | `translate(37.4 13.8) rotate(-4) scale(1)` | 5,472 | measured |
| W105 | 0.95 | `translate(33.5 13.5) rotate(-4) scale(1)` | 5,502 | by hand: `{"dy": 4.5}` |
| W106 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,496 | measured |
| W107 | 0.94 | `translate(33.2 13.8) rotate(-4) scale(1)` | 5,902 | measured |
| W108 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 6,228 | measured |
| W109 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,206 | measured |
| W110 | 0.94 | `translate(33.4 13.8) rotate(-4) scale(1)` | 5,492 | measured |
| W111 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,642 | measured |
| W112 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,586 | measured |
| W113 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,522 | measured |
| W114 | 0.94 | `translate(33.4 13.8) rotate(-4) scale(1)` | 5,230 | measured |
| W115 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,442 | measured |
| W116 | 0.94 | `translate(33.2 13.8) rotate(-4) scale(1)` | 6,390 | measured |
| W117 | 0.91 | `translate(33.9 13.5) rotate(-4) scale(1)` | 5,678 | measured |
| W118 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,588 | measured |
| W119 | 0.93 | `translate(33.3 13.6) rotate(-4) scale(1)` | 6,460 | measured |
| W120 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,400 | measured |
| W121 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 6,026 | measured |
| W122 | 0.92 | `translate(31.8 13.2) rotate(-4) scale(1)` | 5,690 | measured |
| W123 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,810 | measured |
| W124 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,980 | measured |
| W125 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,810 | measured |
| W126 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 6,032 | measured |
| W127 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,848 | measured |
| W128 | 0.91 | `translate(32.9 13.5) rotate(-4) scale(1)` | 5,932 | measured |
| W129 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,694 | measured |
| W130 | 0.94 | `translate(33.3 13.8) rotate(-4) scale(1)` | 5,678 | measured |
| I151 | 0.96 | `translate(34 13.7) rotate(-4) scale(1)` | 5,530 | measured |
| I152 | 0.94 | `translate(33.8 13.5) rotate(-4) scale(1)` | 5,226 | measured |
| I153 | 0.96 | `translate(33.8 13.5) rotate(-4) scale(1)` | 5,366 | by hand: `{"dy": 5}` |
| I154 | 0.95 | `translate(33.8 13.7) rotate(-4) scale(1)` | 5,772 | measured |
| I155 | 0.94 | `translate(34 13.3) rotate(-4) scale(1)` | 5,288 | by hand: `{"dy": 3.5}` |
| I156 | 0.94 | `translate(33.6 13.8) rotate(-4) scale(1)` | 5,484 | measured |
| I157 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 5,646 | measured |
| I158 | 0.96 | `translate(33.7 13.5) rotate(-4) scale(1)` | 5,946 | measured |
| I159 | 0.94 | `translate(34.2 13.8) rotate(-4) scale(1)` | 4,908 | measured |
| I160 | 0.93 | `translate(32.9 13.3) rotate(-4) scale(1)` | 5,808 | measured |
| I162 | 0.94 | `translate(33.8 13.5) rotate(-4) scale(1)` | 5,128 | measured |
| I163 | 0.92 | `translate(34 16.6) rotate(-4) scale(0.8)` | 4,710 | by hand: `{"hs": 0.8, "dy": 4, "f": 0.92}` |
| I164 | 0.92 | `translate(33.5 13.4) rotate(-4) scale(1)` | 5,540 | measured |
| I165 | 0.95 | `translate(34.1 13.5) rotate(-4) scale(1)` | 4,856 | measured |
| I166 | 1.00 | `translate(35.6 15) rotate(-4) scale(1)` | 5,272 | measured |
| I167 | 0.91 | `translate(33.6 13.4) rotate(-4) scale(1)` | 4,474 | by hand: `{"dx": -2, "dy": -3.8}` |
| I168 | 0.94 | `translate(34.1 13.5) rotate(-4) scale(1)` | 6,440 | measured |
| I169 | 0.95 | `translate(34.1 13.7) rotate(-4) scale(1)` | 5,900 | measured |
| I170 | 1.00 | `translate(34.4 15) rotate(-4) scale(1)` | 4,944 | by hand: `{"dx": -1.5}` |
| N189 | 0.93 | `translate(33.9 13.3) rotate(-4) scale(1)` | 5,298 | measured |
| N190 | 0.94 | `translate(34.2 13.8) rotate(-4) scale(1)` | 5,706 | measured |
| N191 | 0.94 | `translate(34.1 13.8) rotate(-4) scale(1)` | 5,334 | measured |
| N192 | 0.94 | `translate(34 13.5) rotate(-4) scale(1)` | 5,838 | measured |
| N193 | 0.94 | `translate(34.1 13.8) rotate(-4) scale(1)` | 5,208 | measured |
| N194 | 0.96 | `translate(33.8 13.5) rotate(-4) scale(1)` | 4,434 | measured |
| N195 | 0.95 | `translate(33.8 13.5) rotate(-4) scale(1)` | 5,696 | by hand: `{"dy": 5}` |
