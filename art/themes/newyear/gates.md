# New Year theme gates

**Work item:** WI-20261223-02 · **Theme folder:** `public/art/themes/newyear/` · **Checked by:** `tools/art/theme_gates.py --theme newyear --check public/art/themes/newyear art/themes/newyear/gates.md`

One row per gate (the kit pilot gate: one row per approved pilot role placed), added only after Virgo's own message approves that gate's contact sheet (R-007, FR-220). Approved ids are the roles moved under `public/` at that gate; dropped ids race in their normal look. The words are quoted verbatim from `docs/discovery/werewolf-chase/handoff.md`.

The byte cap is its own row (A-707, NFR-103), written after sprite gate 1 from Virgo's words: `| cap | date | folder N; role M | - | "words" |`, the folder cap in bytes and, if he raises it, the per-role cap for the four WebP strips (15,000 B otherwise). Until that row exists `--check` fails, so nothing is placed under `public/`.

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

V020, W095, W076 and I156 were approved at the kit pilot gate too; by the run-ledger ruling of 2026-12-24T05:07Z they take the visible item (Virgo: "Yes, add a visible item (Recommended)") and are shown again at kit gate 2, so their rows come with that gate. At kit gate 2 Virgo also answered the pet-only roles V015, W091, W097, W104: "Yes, enough", and the rig scales 0.94 to 0.98: "Yes (Recommended)".
