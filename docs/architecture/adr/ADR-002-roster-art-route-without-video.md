# ADR-002: Make roster character frames as image-route sheets driven by this Claude session, decided by a side-by-side pilot

**Status:** proposed
**Date:** 2026-12-08
**Decision-makers:** Virgo · **Consulted:** solution-strategist-agent, agent-sprite-forge skills (generate2dsprite, video2dsprite, codeart2d, generate2dmedia) · **Informed:** WI-20261204-02 and WI-20261204-03 lanes
**Work item:** WI-20261204-04 · **Analysis record:** this ADR, "Evaluation" (the analysis is kept here; no separate AR file) · **Readiness:** RR-WI-20261204-04-r1 (READY-WITH-ASSUMPTIONS)

> In the context of making one distinct character for each of 195 roles, with 8 frames per animation, in the style of Virgo's example sheet, facing a machine with an image route (Codex CLI) but no video route and Virgo's wish that the plugin run from this Claude session, we decided for image-route sheets (one 2x4 sheet per animation from an approved master, all driven by this Claude session) and neglected a video key, a commissioned artist and deferral, with code-drawn art (codeart2d) drawn beside it in the pilot for Virgo to judge, to achieve the example's level of detail with 8 checked frames and no new account, accepting a dependence on the Codex CLI's unknown quota and per-role retakes to keep frames consistent.

## Context and problem statement

The plugin's standard character path is a master still and then one image-to-video clip per action. forge_doctor (2026-12-08) found the image route ready on the local Codex CLI, no video route and no API key. On 2026-12-08 Virgo said each role gets its own character made the way his example sheet is (`design/reference/run-cycle-reference.png`, style reference only, NG-07), with 8 frames per character. He also asked that the plugin run from "active claude on this session". The only plugin route with no image model is codeart2d, whose own envelope stops short of this art. Readiness challenges CH-01 and CH-02 in RR-WI-20261204-04-r1 carry the detail.

**What each route can make here (read from the plugin, 2026-12-08):**

| Route | Character frames | Limits stated by the plugin |
|---|---|---|
| Image route, Codex CLI (`route_media.py image`, up to 8 `--reference` images) | a master still; an action as one 2x4 sheet (contact, down, passing, flight, then NEAR and FAR swapped), sliced by `generate2dsprite.py process` and checked by `sheet_qc.py frames --cycle run` | for characters the plugin defaults to video; sheets are its opt-in path (`plan_guide.py --frames 8 --cycle run`, action-recipes.md). Codex has no separate `edit` verb (only Grok has one, cli-routes.md); an `image` call with the master attached fills that role |
| Video (video2dsprite `sprite_set.py`) | one clip per action, keyed, registered, looped | needs an xAI, BytePlus or fal key, or the Grok CLI; none present |
| codeart2d | PixelSpec or SVG rig frames, written as code by Claude; exact palette and root | "Characters above 64 px: not offered as final art"; "Not for painterly, detailed or likeness art"; every result disclosed as "code-drawn, no image model" |

## Decision drivers

- DRV-01 Style vs the example sheet: Virgo's own message approves at least 3 of the 4 pilot roles for the chosen route, after a board at 0.6x, 0.75x, 1.0x and 2.0x on sky and road.
- DRV-02 Consistency over 8 frames: 100% of roles pass `check_sprites.py`. That means 8 cells per strip, the baseline rows, centroid x within 64 ± 12 px, run and idle bounding-box height within ±10% of the strip median, no identical frames, and run frames i and i+4 with alpha IoU below 0.95.
- DRV-03 Throughput and cost: at most 60 minutes of machine time and at most 15 image calls per role, as measured in the pilot, so a batch of 25 fits about 3 working days.
- DRV-04 Size and load: at most 124.8 MB for 195 roles as lossless WebP (about 640 KB a role, a warning per role), so all art downloads in about 20 s at 50 Mbps, inside NFR-17's 40 s window.
- DRV-05 Runs from this Claude session with no new account: no step outside this session's own tools is best; one local CLI on Virgo's existing sign-in is next; a new paid account is worst.
- DRV-06 Rights and cost of change: provenance (route, model, prompt, sha256, disclosure) for 100% of roles; a re-made action needs no new master; 0 lookalikes of the 16 example characters or of publisher art at Virgo's review.

## Considered options

- OPT-0 Defer: placeholders only (FR-31, FR-36) until a better route exists
- OPT-1 Code-drawn by this Claude session (codeart2d)
- OPT-2 Codex CLI image route, one sheet per animation, driven by this Claude session
- OPT-3 Add a video API key and use the plugin's standard path
- OPT-4 Commission a pixel artist

## Decision outcome

Chosen option: "OPT-2 Codex CLI image route, one sheet per animation", proposed and provisional. It is the only route ready on this machine that is expected to reach the example's detail (DRV-01, a judgment the pilot must show) with no new account (DRV-05). This Claude session still runs every step, and only the pixels come from Codex. The pilot (Task 4.a) draws the same four roles with OPT-2 and with OPT-1, and Virgo picks the route for the batches from the side-by-side board.

Code-drawn art cannot reach the example sheet's level of detail. The plugin does not offer code-drawn characters above 64 px as final art, names a "programmer-art ceiling: flat shading" under its known limits (`references/style-envelope.md`), and says the route is not for painterly or detailed art. Our figure is up to 112 px, drawn at 77 to 256 px on screen, so the code route draws it at about 56 px and scales it 2x, one hand-written spec per role (effort XL). If Virgo picks OPT-1 knowing this, C-02's style wording must change first, through a requirements change at P2. Every code-drawn result is disclosed as "code-drawn, no image model".

### Consequences

- Good, because 8 frames per animation come from one image per animation, and the plugin's own slicer and frame checks, plus our checker, reject the example sheet's known faults: 7 frames, irregular spacing, stray alpha.
- Good, because the acceptance criteria test outputs, not the route. A switch to OPT-1 or OPT-3 after the pilot changes no AC.
- Bad, because the Codex subscription quota is unknown. About 7 to 15 image calls per role means 1,400 to 2,900 calls for 195 roles (judgment; the pilot measures it).
- Bad, because an image model attached to the example sheet can echo its 16 characters. A-92's prompt rules, a warn-only perceptual-hash check of every frame against the example frames, and Virgo's lookalike review per batch are the guards; the hash catches only near-copies, so his review stays.
- Neutral, because the 128 px strip format and the size budget are the same for every route.

### Confirmation

- The pilot report (`docs/delivery/WI-20261204-04/pilot/pilot-report.md`) has one row per pilot role and route, with minutes, image calls, quota stops, bytes per role and the checker's per-clause result (a set may fail; the report is the evidence). The board images follow A-94.
- Virgo's own message choosing the route and naming the approved pilot roles is quoted in handoff.md by the orchestrator. A file that says "approved" does not count (CLAUDE.md).
- `tools/art/check_sprites.py` exits 0 over `public/art/sprites/` after each batch, and the final run counts 195 of 195 roles.

## Pros and cons of the options

### Evaluation

Weights were set from the drivers before scoring. Style fidelity weighs most, because C-02 names the example sheet; Virgo's route preference is a criterion of its own.

| Criterion | Weight | OPT-0 Defer | OPT-1 codeart2d | OPT-2 Codex sheets | OPT-3 Video key | OPT-4 Artist |
|---|---|---|---|---|---|---|
| DRV-01 style vs the example sheet | 0.25 | 1: placeholders only | 1: the tool's own ceiling is 64 px with flat shading; the example is painterly at about 112 px | 4: an image model makes master and frames, the same kind of output as the example; detail may vary frame to frame | 4: same master as OPT-2; video frames are painterly, then downscaled | 5: an artist matches a style on purpose |
| DRV-02 consistency over 8 frames | 0.15 | 1: no frames per role | 5: drawn in code, root and palette exact | 3: one sheet holds identity within an action, but legs may repeat and actions may drift; caught by sheet_qc and the checker, at the cost of retakes | 4: every clip starts from one master and is registered; picking 8 frames from a clip may break the loop | 5: drawn to a model sheet |
| DRV-03 throughput and cost per role | 0.15 | 1: delivers no role | 2: each of 195 distinct characters is a hand-written spec, and a shared rig would break NG-07 | 3: about 7 to 15 image calls per role on the existing subscription; quota unknown | 3: about $3.36 to $10.08 per role at list price, fully scripted | 1: months, highest cost |
| DRV-04 size and load (NFR-17) | 0.10 | 5: placeholder only | 5: flat palettes compress far below 640 KB | 3: about 640 KB per role by proxy, at the budget | 3: same as OPT-2 | 3: depends on style, about as OPT-2 |
| DRV-05 runs from this Claude session, no new account | 0.20 | 3: nothing to run | 5: exactly Virgo's words, no image model | 4: this session drives every step; rendering only is the Codex CLI on his existing sign-in | 2: needs a new paid key that Virgo must create | 1: outside the session entirely |
| DRV-06 rights and cost of change | 0.15 | 5: nothing made | 5: the spec is text, re-renders the same, and no model can echo other art | 3: a model may echo the example or publisher art (A-92 and human review); re-made actions reuse the kept master | 3: same risk as OPT-2 | 3: needs a rights contract; every change costs money |
| **Weighted total** | **1.00** | **2.40** | **3.55** | **3.45** | **3.20** | **3.10** |

**Sensitivity.** OPT-1 leads OPT-2 by 0.10, so the decision is sensitive. Moving 0.05 of weight from DRV-05 to DRV-01 flips it: OPT-2 3.45, OPT-1 3.35. The matrix also hides a veto. C-02, accepted at P2, requires the example's detailed style, and OPT-1's own documentation says it cannot deliver that at this size. That is why OPT-1 is not chosen despite the higher total, and why the pilot puts the choice in front of Virgo.

**Security lens (OWASP Top 10:2025).** A03 software supply chain: new Python packages for the art tools, pinned and kept out of the shipped bundle; the Codex CLI runs in the plugin's read-only sandbox with keys stripped (cli-routes.md). A08 data integrity: provenance records the sha256 of every final strip. No other category applies: static files, no server, no input.

### OPT-0 Defer

Every role keeps the tinted placeholder and the placeholder portrait (FR-31, FR-36). Size: none.

- Good, because it costs nothing and risks no rights issue.
- Bad, because G-07 is met for no role, and the reveal always shows the placeholder-art badge (FR-37).

### OPT-1 Code-drawn by this Claude session (codeart2d)

Claude writes one PixelSpec or SVG rig per role, with no rig shared across roles (NG-07). The figure is drawn at about 56 px and scaled 2x with nearest sampling into the 128 px cell. Needs numpy and Pillow, plus resvg-py for SVG rigs. Size: L to XL.

| Dimension | Assessment |
|---|---|
| Complexity | High: 195 distinct hand-written specs |
| Cost | No money and no quota; Claude's authoring time |
| Scalability | Linear in roles; no reuse allowed by NG-07 |
| Team familiarity | The plugin documents it; the house has not used it |

- Good, because it is exactly Virgo's preference and gives exact, repeatable frames.
- Bad, because it cannot reach the example's detail. It misses C-02's style as written.

### OPT-2 Codex CLI image route, one sheet per animation

Per role, all run by this Claude session:

1. Write the concept (A-84).
2. Make the master still: `master_still.py generate --takes 3`, with the example sheet as `--style-ref` only, and approve one take.
3. For each animation, one `route_media.py image` call with the master attached, asking for a 2x4 sheet of 8 phases (`plan_guide.py --frames 8 --cycle run` for the run).
4. Check and slice: `sheet_qc.py spill`, then `generate2dsprite.py process --rows 2 --cols 4 --strict-qc`, then `sheet_qc.py frames`.
5. Scale with `scale_frames.py` and one scale profile per character, then pack into strips with `tools/art/pack_strips.py`.

Size: L.

**Figure: OPT-2 pipeline for one role**

```mermaid
flowchart LR
    C["Visual concept (art/concepts)"] --> M["Master still: 3 takes via Codex CLI, example sheet as style ref only"]
    M -->|"approved take"| S["One 2x4 sheet per animation, master attached"]
    S --> Q["sheet_qc spill, process, sheet_qc frames"]
    Q -->|"fail: retake, at most 3"| S
    Q --> P["scale_frames, pack_strips: 128 px cells, alpha clean, WebP and PNG"]
    P --> K["check_sprites.py"]
    K --> B["Batch contact sheet: Virgo approval and lookalike review"]
```

| Dimension | Assessment |
|---|---|
| Complexity | Medium: plugin tools plus two small scripts of ours |
| Cost | Virgo's Codex subscription quota; no API spend |
| Scalability | Bound by the quota and by retakes |
| Team familiarity | The plugin documents the sheet path; the house has not run it |

- Good, because it is ready now, is expected to reach the example's kind of detail (to be shown by the pilot), and adds no account.
- Bad, because the quota is unknown and sheets need retakes to keep 8 frames consistent.

### OPT-3 Add a video API key

Virgo creates an xAI, BytePlus or fal account and key. Masters come from Codex as in OPT-2. Then `sprite_set.py` makes one clip per action, and `gait_loop.py select` and `retime.py` choose 8 frames. List price for xAI grok-imagine-video-1.5 at 720p is $0.14 a second (prices.json, transcribed 2026-10-06): $0.84 for a 6 s clip, about $655 to $1,970 for 195 roles at 1 to 3 takes per action. Size: L.

| Dimension | Assessment |
|---|---|
| Complexity | Medium: the plugin's standard path |
| Cost | Paid API, about $3.36 to $10.08 per role |
| Scalability | Good: scripted, resumable |
| Team familiarity | Standard plugin path |

- Good, because the motion is smooth and every clip starts from one master.
- Bad, because it needs a new paid account, and 8 frames chosen from a clip may not loop.

### OPT-4 Commission a pixel artist

No quote was obtained. Size: XL.

| Dimension | Assessment |
|---|---|
| Complexity | Low for us, high for the artist |
| Cost | The highest of all options (judgment, 6,240 frames) |
| Scalability | Slowest |
| Team familiarity | Not applicable |

- Good, because it gives the best fidelity and consistency.
- Bad, because it is the slowest and costliest, and needs a rights assignment.

## More information

- Revisit when the pilot fails DRV-01 or DRV-02 on OPT-2 for 2 or more of the 4 roles (then offer OPT-3 with its price), when the Codex quota stops a batch twice, or when a video route appears on this machine.
- Brief: docs/delivery/WI-20261204-04/solution-brief.md (SB-WI-20261204-04-v1). Readiness: readiness-review-r1.md in the same folder.
- Routed: atlas pages and GPU memory under 8/8/8/8 go to WI-20261204-02 (R-08, E-22); the manifest, loader and portrait mapping go to WI-20261204-03, which must confirm the A-87 layout.
