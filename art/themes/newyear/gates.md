# New Year theme gates

**Work item:** WI-20261223-02 · **Theme folder:** `public/art/themes/newyear/` · **Checked by:** `tools/art/theme_gates.py --theme newyear --check public/art/themes/newyear art/themes/newyear/gates.md`

One row per sprite gate, added only after Virgo's own message approves that gate's contact sheet (R-007, FR-220). Approved ids are the roles moved under `public/` at that gate; dropped ids race in their normal look. The words are quoted verbatim from `docs/discovery/werewolf-chase/handoff.md`.

The byte cap is its own row (A-707, NFR-103), written after sprite gate 1 from Virgo's words: `| cap | date | folder N; role M | - | "words" |`, the folder cap in bytes and, if he raises it, the per-role cap for the four WebP strips (15,000 B otherwise). Until that row exists `--check` fails, so nothing is placed under `public/`.

| Gate | Date | Approved ids | Dropped ids | Virgo's words |
|---|---|---|---|---|
