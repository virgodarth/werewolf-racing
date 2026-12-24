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

V020, W095, W076 and I156 were approved at the kit pilot gate too; by the run-ledger ruling of 2026-12-24T05:07Z they take the visible item (Virgo: "Yes, add a visible item (Recommended)") and are shown again at kit gate 2, so their rows come with that gate.
