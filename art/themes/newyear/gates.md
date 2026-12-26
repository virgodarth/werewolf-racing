# New Year theme gates

**Work item:** WI-20261223-02 · **Theme folder:** `public/art/themes/newyear/` · **Checked by:** `tools/art/theme_gates.py --theme newyear --check public/art/themes/newyear art/themes/newyear/gates.md`

One row per gate (the kit pilot gate: one row per approved pilot role placed), added only after Virgo's own message approves that gate's contact sheet (R-007, FR-220). Approved ids are the roles moved under `public/` at that gate; dropped ids race in their normal look. The words are quoted verbatim from `docs/discovery/werewolf-chase/handoff.md`.

The byte cap is its own row (A-707, NFR-103), written after the kit pilot gate from Virgo's words: `| cap | date | folder N; role M | - | "words" |`, the folder cap in bytes and, if he raises it, the per-role cap for the four WebP strips (15,000 B otherwise). Until that row exists `--check` fails, so nothing is placed under `public/`.

| Gate | Date | Approved ids | Dropped ids | Virgo's words |
|---|---|---|---|---|
| pilot | 2026-12-24 | I149 | - | "I149 lân, N178 kiệu,V001, W080 (aura),V020, W095 (Goat only),W076, I156 (lì xì)" |
| pilot | 2026-12-24 | N178 | - | "I149 lân, N178 kiệu,V001, W080 (aura),V020, W095 (Goat only),W076, I156 (lì xì)" |
| pilot | 2026-12-24 | V001 | - | "I149 lân, N178 kiệu,V001, W080 (aura),V020, W095 (Goat only),W076, I156 (lì xì)" |
| pilot | 2026-12-24 | W080 | - | "I149 lân, N178 kiệu,V001, W080 (aura),V020, W095 (Goat only),W076, I156 (lì xì)" |
| celebrate pilot | 2026-12-24 | I149, N178, V001, W080 | - | "I149 lân, N178 kiệu,V001, W080 (aura),V020, W095 (Goat only),W076, I156 (lì xì)" |
| cap | 2026-12-24 | folder 10000000 | - | "10 MB (Recommended)" |
| 2 | 2026-12-24 | I156, V002, V003, V006, V007, V009, V010, V012, V013, V015, V016, V019, V020, V021, V022, V023, V024, V025, V026, V027, V028, V029, V030, V031, V032, V033, V034, V035, V036, V037, V038, V039, V040, V041, V042, V043, V044, V045, V046, V047, V048, V049, V050, V051, V052, V053, V054, V055, V056, V057, V058, V059, V060, V061, V062, V063, V064, V065, V066, V067, V068, V069, V070, V071, V072, V073, V074, V075, W076, W077, W078, W083, W086, W088, W089, W091, W092, W094, W095, W096, W097, W098, W099, W100, W101, W102, W103, W104, W105, W106, W107, W108, W109, W110, W111, W112, W113, W114 | - | "Approve all 98" |
| celebrate 2 | 2026-12-24 | I156, V002, V003, V006, V007, V009, V010, V012, V013, V015, V016, V019, V020, V021, V022, V023, V024, V025, V026, V027, V028, V029, V030, V031, V032, V033, V034, V035, V036, V037, V038, V039, V040, V041, V042, V043, V044, V045, V046, V047, V048, V049, V050, V051, V052, V053, V054, V055, V056, V057, V058, V059, V060, V061, V062, V063, V064, V065, V066, V067, V068, V069, V070, V071, V072, V073, V074, V075, W076, W077, W078, W083, W086, W088, W089, W091, W092, W094, W095, W096, W097, W098, W099, W100, W101, W102, W103, W104, W105, W106, W107, W108, W109, W110, W111, W112, W113, W114 | - | "Approve all 98" |
| 3 | 2026-12-24 | I131, I132, I133, I134, I135, I136, I137, I138, I139, I140, I141, I142, I143, I144, I145, I146, I147, I148, I149, I150, I151, I152, I153, I154, I155, I157, I158, I159, I160, I161, I162, I163, I164, I165, I166, I167, I168, I169, I170, N171, N172, N173, N174, N175, N176, N177, N178, N179, N180, N181, N182, N183, N184, N185, N186, N187, N188, N189, N190, N191, N192, N193, N194, N195, V004, V005, V008, V011, V014, V017, V018, W079, W081, W082, W084, W085, W087, W090, W093, W115, W116, W117, W118, W119, W120, W121, W122, W123, W124, W125, W126, W127, W128, W129, W130 | - | "Approve all 95" |
| celebrate 3 | 2026-12-24 | I131, I132, I133, I134, I135, I136, I137, I138, I139, I140, I141, I142, I143, I144, I145, I146, I147, I148, I149, I150, I151, I152, I153, I154, I155, I157, I158, I159, I160, I161, I162, I163, I164, I165, I166, I167, I168, I169, I170, N171, N172, N173, N174, N175, N176, N177, N178, N179, N180, N181, N182, N183, N184, N185, N186, N187, N188, N189, N190, N191, N192, N193, N194, N195, V004, V005, V008, V011, V014, V017, V018, W079, W081, W082, W084, W085, W087, W090, W093, W115, W116, W117, W118, W119, W120, W121, W122, W123, W124, W125, W126, W127, W128, W129, W130 | - | "Approve all 95" |
| 3 update | 2026-12-24 | I134, I137, I138, I143, I147, I152, I153, I154, I163, N172, N195, V004, W084, W120 | - | "Yes, all 14 (Recommended)" |
| redraw | 2026-12-25 | I164, N181, N182, V043, V058, V071, V072, W076, W079, W081, W103, W109, W115 | - | "Approve all 13 (Recommended)" |
| headwear | 2026-12-25 | I142, N177, N192 | - | "Approve all three" |
| ears | 2026-12-25 | I135, W077, W078, W079, W080, W085, W086, W087, W089, W092, W094, W098, W099, W100, W106, W108, W110, W111, W112, W113, W114, W115, W116, W118, W119, W121, W123, W124, W126, W127, W129 | - | "Approve all 31" |
| outfit 1 | 2026-12-26 | V001, V002, V004, V016, V017, V018, V029, V031, V032, V046, V049, V050, V053, V054, W079, W081, W082, W084, W085, W086, W087, W092, W097, W116, I131, I132, I133, I141, I142, I144, I145, I149, I151, I167, N171, N173, N178, N180, N187 | - | "Approve all 39" |

V020, W095, W076 and I156 were approved at the kit pilot gate too; by the run-ledger ruling of 2026-12-24T05:07Z they take the visible item (Virgo: "Yes, add a visible item (Recommended)") and are shown again at kit gate 2, so their rows come with that gate. At kit gate 2 Virgo also answered the pet-only roles V015, W091, W097, W104: "Yes, enough", and the rig scales 0.94 to 0.98: "Yes (Recommended)".

At kit gate 3 the 95 ids include I149 and N178 again: their seated-`defeat` redraws replace the pilot sets. Virgo also answered the rider size: "OK as drawn (Recommended)", and the light kits of W120, I134, I137, I138, I143, I147, I152, I153, I154, I163, N172, N195, V004 and W084: "Try harder". Those 14 sets then gained the lantern companion; he approved them ("Yes, all 14 (Recommended)", row `3 update`) and they are placed (commit afd2a22f).

The redraw row holds the 13 sets whose held item was moved or swapped after review RV-cr-1. On the same board Virgo kept W099, W105 and W111 as placed: "Keep the current ones (Recommended)", and accepted the 11 unchanged cases: "Fine as they are (Recommended)". `ACCEPTED` in `tools/art/theme_gates.py` holds 11 overlaps, each with its pixel limit: 8 of those unchanged cases (V028, V063, W077, W083, W089, W107, W113, W123) plus the three kept sets W099, W105 and W111. The other 3 unchanged cases, I144, V017 and W079's fangs, are not in it: there the mount or the rider's size hides the prop, and the check notes that by its own rule.

The headwear row holds the three sets whose Tết headwear hid the role's own head piece; N192 also gains the Goat.

The ears row holds the 31 sets whose own ears now show through the Tết hat (`ears.md`). The board marked what else changed: W077, W086 and W100 no longer lift their feet in celebrate, W079, W098 and I135 change hat type, and I131 stays as placed because its ear never shows.

Twelve smaller changes in the ears row were not marked on that board (RV-cr-3-04). W080, W092, W098, W111, W113, W121, W123, W127, W129 and I135 bounce higher in celebrate: W080's hips by 4 rig units, I135's by 2, the others' by 1. W079's lì xì sits 1.75 units higher and W115's lantern 1 unit lower. The coordinator told Virgo about all twelve on 2026-12-25, after "Approve all 31", and said he could have them changed back. He has not objected so far; this is not an approval.

The outfit row holds the 39 full Tết outfits of WI-20261225-01, board 1. An `outfit N` row marks folders that hold an outfit instead of a kit: WebP only, checked by `tools/art/tet_gates.py`; the kit-only checks of `theme_gates.py` skip them. The weak spots were named to Virgo before he answered.
