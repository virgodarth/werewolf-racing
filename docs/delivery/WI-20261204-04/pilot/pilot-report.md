# WI-20261204-04 pilot report (Task 4.a)

**Status:** pilot gate open. The code-drawn route is complete. The Codex route made no set: after Virgo signed in again (2026-12-08, 15:43 local), Codex runs, but this ChatGPT sign-in does not offer Codex's native `image_gen` tool, so no image can be made.
**Brief:** SB-WI-20261204-04-v1, AC-FE-05. **Date:** 2026-12-08. **Driven by:** the active Claude session (ruling in run-ledger.md).
**Boards (git-ignored, they hold example crops):** `art/work/pilot/board-V001.png`, `board-W076.png`, `board-I131.png`, `board-N172.png`.
**Checker:** `check_sprites.py art/pilot/code art/pilot/codex --report docs/delivery/WI-20261204-04/pilot/checker-report.md`, which exits 0 and writes one row per set.

## Results per role and route

Minutes are wall-clock time for the route on that role. Image calls count calls to an image model. "Checker" is `check_sprites.py` clauses (a) to (k); a pilot set may fail clauses (AC-FE-05).

| Role | Route | Minutes | Image calls | Retakes | Quota stops | WebP bytes: idle / run / victory / defeat | WebP per role | Checker | Plugin QA, quoted |
|---|---|---|---|---|---|---|---|---|---|
| V001 | code-drawn, no image model | about 2.5 (4 roles in about 10) | 0 | 2 re-renders (all roles: repeated victory frames, then figures too tall for the cell) | 0 | 1492 / 1656 / 1390 / 1604 | 6,142 | pass (a to k) | `l_corners` fail, value 13, threshold 10; `seam:idle` fail, value 1.4062, threshold [0.8, 1.25] |
| V001 | Codex image route | about 1 | 3 attempted, 0 made | 0 | 0 | none | none | no set | no set: 3 master takes at 08:51Z to 08:52Z failed with "TOOL_UNAVAILABLE: the CLI does not offer its native image tool to this sign-in" |
| W076 | code-drawn, no image model | about 2.5 | 0 | 2 re-renders (shared with all roles) | 0 | 1478 / 1572 / 1382 / 1594 | 6,026 | pass (a to k) | `l_corners` fail, value 11, threshold 10 |
| W076 | Codex image route | about 2 (5 failed calls) | 5 attempted, 0 made | 0 | 0 (no image tool, not quota) | none | none | no set | no set: take 1 (07:59Z) failed on an expired sign-in; after the new sign-in, 3 master takes (08:50Z) and the doctor's route check (`forge_doctor.py --verify-route codex-cli --execute`) failed with "TOOL_UNAVAILABLE: the CLI does not offer its native image tool to this sign-in". Asked directly, Codex answered "No. There is no tool named `image_gen` in this session", listing only the connected Canva and Figma app tools |
| I131 | code-drawn, no image model | about 3.5 | 0 | 3 re-renders (2 shared with all roles, 1 to darken the hair, which read as a faceless head) | 0 | 1464 / 2072 / 1502 / 1642 | 6,680 | FAIL (e) under the provisional 64 ± 12 (run cells 0 to 2 at x = 51.0 to 51.8); pass after Virgo widened (e) to ± 16 at the pilot gate | `l_corners` fail, value 20, threshold 10; `seam:idle` fail, value 1.6171, threshold [0.8, 1.25]; `seam:victory` fail, value 1.2689, threshold [0.8, 1.25] |
| I131 | Codex image route | about 1 | 3 attempted, 0 made | 0 | 0 | none | none | no set | no set: 3 master takes at 08:51Z to 08:52Z failed with "TOOL_UNAVAILABLE: the CLI does not offer its native image tool to this sign-in" |
| N172 | code-drawn, no image model | about 2.5 | 0 | 2 re-renders (shared with all roles) | 0 | 1070 / 1694 / 1216 / 1640 | 5,620 | pass (a to k) | `l_corners` fail, value 16, threshold 10 |
| N172 | Codex image route | about 1 | 3 attempted, 0 made | 0 | 0 | none | none | no set | no set: 3 master takes at 08:51Z to 08:52Z failed with "TOOL_UNAVAILABLE: the CLI does not offer its native image tool to this sign-in" |

No clause (k) warning was raised: no code-drawn cell is within 10 bits of any of the 112 example frames.

## What the numbers say

**Size.** Code-drawn sets run about 6 KB of lossless WebP per role, against the 640 KB proxy of A-88. That is about 1.2 MB for 195 roles, well inside the 124.8 MB limit. Flat palettes compress far better than the proxy, which came from the painted example sheet.

**Detail.** The code-drawn figures are flat-shaded cut-out puppets, drawn on a 64 px canvas (figure 37 to 56 px tall) and scaled 2x with nearest sampling. Beside the example sheet they read clearly at 0.6x and 0.75x, but they do not reach its painted detail at 1.0x or 2.0x. ADR-002 and the plugin's style envelope predicted this ("programmer-art ceiling: flat shading").

**Plugin QA.** Every code-drawn set fails the plugin's `l_corners` gate (values 11 to 20 against 10): rotated rectangles leave stair-step corners. Two idle and one victory loop fail the plugin's seam gate: the step from the last frame back to the first is larger than the others. The checker's own clauses do not test either. They are craft issues, fixable per role if the code route is chosen.

## Checker numbers to confirm or change (A-97)

Measured on the four code-drawn sets. Each value is the range over the four roles.

| Clause | Provisional rule | Measured | Comment |
|---|---|---|---|
| (c) baseline | rows 0 to 7 and 120 to 127 empty; a pixel with alpha 128 or more on row 119 | all strips pass | the packer puts the lowest pixel of each animation on row 119 |
| (e) centroid x | 64 ± 12 px | 51.0 to 72.6 px | I131 run fails at 51.0 to 51.8: the forward cane widens the box the packer centres, so the body sits left. A prop held forward can break the rule; ±16 would pass all four |
| (f) height in run and idle | within ±10% of the strip median | at most 2.1% off | comfortable |
| (g) run cells i and i+4 | alpha-mask IoU below 0.95 | 0.719 to 0.850 | comfortable; NEAR and FAR legs differ in width in every rig |
| (h) per-role bytes | warning above 640 KB | 5.6 to 6.7 KB | the per-role figure could be reset after the image route is measured |
| (k) lookalike | warning at 10 bits or fewer; public fail at 4 or fewer | no warning | the self-test shows a shifted, an 80% scaled and a hue-rotated example frame all warn. But the recipe cuts the sheet into 128 px bands, while its character rows sit on about a 143 px pitch, so 15 of 16 bands fall back to 7 equal slices that cut characters and take in parts of the row above. The guard therefore compares against crude crops. A recipe that crops by the sheet's real rows would be a Brief change (AC-FE-02 k) |

## Pilot gate outcome (2026-12-08, quoted in handoff.md)

- Route: code-drawn ("Decide on code only"); the Codex route had no image tool on Virgo's sign-in.
- Approved pilot roles: all four ("All four").
- Clause (e): widened to 64 ± 16 px ("Widen to ±16 px"); the other A-97 numbers stay provisional.
- A-88 per-role warning: lowered to 64 KB ("Lower to 64 KB"); the 124.8 MB total limit stands.

## Decisions put to Virgo at the pilot gate

1. **An image route.** Codex now runs on your sign-in but offers no image tool to it: native image generation in Codex depends on the ChatGPT plan or workspace the account belongs to. Ways to get route (a): sign Codex in with an account whose plan includes Codex image generation; or add an image API key (OpenAI, Gemini, xAI, BytePlus or fal.ai), which the plugin uses first, at API prices (your own action; ADR-002 OPT-3 prices video, not stills). Without one, the only evidence for route (a) is the ADR's judgment.
2. **The route** (Brief §12 question 1): (a) Claude drives the plugin with Codex as the image tool, or (b) code-drawn only, as on these boards, with C-02's style wording changed first at P2.
3. **Approved pilot roles:** which of V001, W076, I131 and N172 you approve for the chosen route. The Brief needs at least 3 of 4.
4. **The A-97 numbers:** keep them, or widen (e) to ±16 px.
5. **The A-88 per-role figure:** keep 640 KB as the warning, or reset it once the chosen route is measured.

## What this pilot did not do

- No Codex set exists, so DRV-01 (style against the example) and DRV-03 (minutes and image calls per role on the image route) are unmeasured for route (a).
- The code-drawn sets share one timing table across the four clips. Each role has its own hand-written rig: body, costume, props and secondary bones (scarf, tail, coat tails and ponytail, hood).
- No `sheet_qc.py` run applied: it checks image-route sheets.
- The rigs were rendered without `--strict-qc`, which T-FE-05 names, because the plugin's `l_corners` gate fails on every rig and `--strict-qc` would publish nothing. Every failed plugin check is quoted in the table above.
- The boards crop the example characters by the sheet's real rows, not by the checker's 128 px bands.
