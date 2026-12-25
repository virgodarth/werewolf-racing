# Ears under Tết headwear

Virgo, 2026-12-25: "don't hide ears", "Every character's ears (Recommended)", "Ears through the hat (Recommended)".

One row per role with animal or pointed ears. **Ears** are the positions of the ear shapes among the head bone's own shapes in the Normal rig, counted from 0, the back ear first; `bone NAME` is an ear with a bone of its own; `hidden N` is an ear that is drawn but never shows; `none` means no ear to guard. Any row but two ears needs a reason in the note. Where the role wears Tết headwear, `hat_rig.py` draws these shapes again over it, unchanged. `theme_gates.py --theme newyear --check-ears` compares each ear with the same set without its kit and fails one that shows less than 90% in any clip or less than half in any frame, or a role whose description names a wolf or ears and has no row here. In idle and run it also fails a set whose hat stands behind the top half of an ear, where Normal shows the background.

It checks the rows too, because `hat_rig.py` draws from the same file (RV-cr-3-02). Read from the Normal rig:

- a listed shape must stand on top of the head, or sit high at its back;
- under Tết headwear, every shape that stands above the head must be listed, `none` is refused, and a `hidden` ear must show 0 px without the kit.

What no rule catches: whether the reason in a note is true for a role that wears no Tết headwear; an ear low at the back of the head (like those of I131 and I135) that a row leaves out while giving a reason; and pointed ears on a role outside the W group whose description does not mention them. Those need a look by eye.

Two limits of the top-half rule, both accepted by the delivery coordinator on 2026-12-25:

- 1 px of the hat per frame may touch an ear's top half: the band's line in the notch between the two ears (`EAR_TOUCH` in `theme_gates.py`).
- V012 is left out of it. Its floppy ear has a bone of its own and hangs beside the hat, so it has no upright top half. The 90% rule still applies to it, and the ear shows in full.

| Role | Ears | Note |
|---|---|---|
| W080 | 3, 4 | - |
| W095 | none | its own helmet covers them |
| W076 | 3, 4 | - |
| V012 | bone ear | long floppy ear, a bone of its own on the torso |
| W077 | 1, 2 | - |
| W078 | 2, 3 | - |
| W083 | 3, 4 | - |
| W086 | 2, 3 | - |
| W088 | none | its own nightcap covers them |
| W089 | 1, 2 | - |
| W091 | 2 | only one is drawn, on its hood of leaves |
| W092 | 1 | only one is drawn |
| W094 | 1, 2 | - |
| W096 | 1, 2 | - |
| W097 | 2, 3 | ears of its wolf-skin cap |
| W098 | 1, 2 | pinned back |
| W099 | 4, 5 | - |
| W100 | 3, 4 | - |
| W101 | 1, 2 | - |
| W102 | none | its own hood covers them |
| W103 | none | its own nightcap covers them |
| W104 | 1 | its own veil covers the other |
| W105 | none | its own fedora covers them |
| W106 | 1, 2 | - |
| W107 | 2, 3 | - |
| W108 | 2, 3 | - |
| W109 | 1, 2 | - |
| W110 | 2, 3 | - |
| W111 | 3, 4 | - |
| W112 | 2, 3 | - |
| W113 | 2, 3 | - |
| W114 | 2, 3 | - |
| W079 | 2, 3 | - |
| W081 | 3 | only one is drawn, on its cloak's hood |
| W082 | none | its own bone helm covers them |
| W084 | 1 | the other ear is behind its crown |
| W085 | 1, 2 | - |
| W087 | 3, 4 | - |
| W090 | none | its own hood covers them |
| W093 | 2, 3 | - |
| W115 | 2, 3 | - |
| W116 | 2, 3 | - |
| W117 | 2 | only one is drawn, among the leaves of its crown |
| W118 | 2, 3 | - |
| W119 | 2, 3 | - |
| W120 | 2, 3 | - |
| W121 | 1, 2 | - |
| W122 | 2 | its own cap covers the other |
| W123 | 2, 3 | - |
| W124 | 3, 4 | - |
| W125 | 2, 3 | - |
| W126 | 2, 3 | - |
| W127 | 2, 3 | - |
| W128 | none | its own horned helmet covers them |
| W129 | 4, 5 | - |
| W130 | 1, 2 | - |
| I131 | hidden 2 | its pointed ear is drawn at the side of the head but never shows at 64 px, in Normal or on the lân |
| I135 | 1 | huge pointed ear; only one is drawn |
| N172 | none | the ears of its wolf-pelt hood hang down the back, away from any headwear |
| N174 | 2, 3 | ears of its wolf-pelt hood |
