# ADR-003: Arena renderer: role strips loaded on demand on a Phaser stage, text in HTML

**Status:** proposed
**Date:** 2026-12-09
**Decision-makers:** Virgo (at G0 and at the Task 3.a gate) · **Consulted:** solution-strategist-agent · **Informed:** delivery-orchestrator, the WI-03 strategist
**Work item:** WI-20261204-02 · **Analysis record:** kept in this ADR, section "Evaluation" (as ADR-002 does for WI-04) · **Readiness:** RR-WI-20261204-02-r1 (READY-WITH-ASSUMPTIONS)

> In the context of the Tốp đầu arena, which draws at most 10 of up to 200 runners as characters, facing 195 roles whose every frame decoded at once would take 408.9 MB, we decided for strips loaded as textures on demand on a Phaser 4.2.1 stage with all text in HTML over the canvas (OPT-1), and neglected a resident run atlas (OPT-2), the design spec's 96 px atlas with canvas text (OPT-3), a renderer-free DOM arena (OPT-4) and deferring (OPT-0), to achieve decoded memory near 25 MB and legible, testable text in both languages, accepting a small texture upload whenever a new role nears the camera, measured by Task 3.a before the rest is built.

## Context and problem statement

The arena must show up to 10 legible characters around the leader, all 200 runners on a course strip, a clock, a top-10 leaderboard and find-a-name, at ≥ 55 fps on the reference desktop and ≥ 30 fps on the reference phone (proposed A-22, A-23). The art is merged: 195 roles, four 8-frame strips each, 1024 x 128 px, about 1 MB of WebP in all, drawn at 64 px and scaled 2x (ADR-002). The design spec's atlas plan predates that art and leaves its figures to Task 3.a. The question is which frames are decoded, when, and where text is drawn.

## Decision drivers

- DRV-01: median ≥ 55 fps, 1% low ≥ 45 fps, 200 runners, reference desktop (NFR-01, A-22)
- DRV-02: median ≥ 30 fps on the reference phone (NFR-02, A-23)
- DRV-03: peak texture bytes ≤ 64 MB on the phone (R-08, design review E-08)
- DRV-04: initial download ≤ 15 MB (NFR-11); a 200-runner deal's art ≤ 15 MB, ready within 10 s at 50 Mbps (NFR-17, A-121)
- DRV-05: names ≥ 12 px at 1080p, clock digits ≥ 48 px, cells 0.6x to 1.0x, no clipped string in either language (NFR-09, NFR-10, NFR-14, NFR-15)
- DRV-06: WI-03 builds its screens without editing a file under `src/arena/` (A-104)

## Considered options

- OPT-0 Defer: no arena; WI-03 ships a DOM leaderboard only
- OPT-1 Strips on demand, Phaser stage, HTML text
- OPT-2 Native-size run atlas, Phaser stage, HTML text
- OPT-3 The spec as written: 96 px atlas pages and canvas text
- OPT-4 No renderer: DOM and CSS characters

## Decision outcome

Chosen option: "OPT-1 Strips on demand, Phaser stage, HTML text", because it keeps decoded memory to the characters the camera draws (DRV-03), keeps every string in HTML where fonts, live regions and clipping checks work (DRV-05), and uses Phaser's own texture loading instead of an atlas builder. It scores 4.45 against 4.25 for OPT-2.

How it works:

1. `preloadArt(roleIds)` fetches each role's four WebP strips once, as bytes, behind Setup (WI-03 calls it at page load, A-68). For 195 roles that is about 1 MB.
2. Each frame the arena works out the strips it wants: the run strip of every drawn role, of the 20 highest-ranked runners and of a find or timeout-pick target. Each wanted strip without a texture becomes one, 8 frames of 128 px. A cut waits up to 250 ms for its target's texture.
3. At most 48 strips are resident (25.2 MB; about 27 MB with the placeholder). When full, the strip wanted least recently is dropped, never one wanted this frame. The faction-tinted placeholder set is always resident, outside the cap, and stands in until a texture is ready, or for all four animations of a role with any failed strip (FR-49, FR-31).
4. Idle for the roles drawn at the start (requested in READY, before the countdown, so it is ready on the countdown's first frame), and after the winner victory for the winner and defeat for each other drawn character, are wanted only for the at most 10 drawn characters, one animation each (FR-50), so at most 41 strips are wanted at once.
5. Phaser draws the stage, characters, depth rows and the course strip. Captions, leaderboard, clock and course-band controls are HTML over the 1280 x 720 stage, scaled together (DA-01).

### Consequences

- Good, because decoded memory follows the cap of 10, not the roster: about 27 MB at most, placeholder included, against 408.9 MB for every frame.
- Good, because one loading path serves all four animations; there is no atlas to rebuild when WI-04 redraws a role.
- Good, because HTML text gets real Vietnamese fonts, `role="timer"`, live regions and Playwright clipping checks.
- Bad, because a texture is created mid-race when a role enters the top 20 or is found; on a slow phone that can cost a frame, and a find cut may start up to 250 ms late while its target's texture is made.
- Bad, because the arena departs from the approved design spec's atlas section (96 px tier, 4 pages by faction, leader from the 128 px strip). The spec defers those figures to Task 3.a, and the gate shows Virgo the result.
- Neutral, because Phaser 4.2.1 and `eventemitter3` enter `package-lock.json`, which must be read before the first deployment (FU-02).

### Confirmation

- Task 3.a, in this work item and before any other arena task: the harness page runs a 60 s race of 200 runners on the merged art and reports median fps, 1% low, peak texture bytes, art bytes, the initial download, `uploadLongFrames` (frames over 50 ms that created a texture) and `popInFrames` (frames in which at least one drawn character whose role is not in `preloadArt`'s failed list is shown with the placeholder because its texture is not ready yet; countdown frames count; frames within 250 ms after the winner is recorded are not counted in `popInFrames`; a placeholder shown in them is counted in `finishPlaceholderFrames` instead, which the gate also reports). Virgo decides go or no-go at the gate (SB-WI-20261204-02-v1 §4); the recommended bar on the reference phone is `popInFrames` = 0 and `uploadLongFrames` ≤ 2 per 60 s race.
- Unit tests prove the resident cap and eviction, the camera plan and the strip plan (AC-FE-04, AC-FE-05, AC-FE-07).
- A grep proves the arena calls no engine command other than `advance` and `snapshot` (AC-FE-06).

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing is built or added to the bundle.
- Bad, because Tốp đầu (V-2) and G-04 go unmet, the 195 merged characters stay unseen, and WI-01 and WI-04 cannot close launch row L1.

### OPT-1 Strips on demand, Phaser stage, HTML text

- Good, because decoded memory is capped near 27 MB, placeholder included, and set by the camera, not the roster.
- Good, because Phaser's loader does the texture work; the arena adds only a small resident cache.
- Bad, because textures are created mid-race; the cost on the phone is unmeasured until Task 3.a.

### OPT-2 Native-size run atlas, Phaser stage, HTML text

- Good, because every run frame of the deal is resident in two 2048 x 2048 pages (32 MB), so no texture is created mid-race for running characters.
- Good, because drawing at the 64 px drawn size loses nothing: each 2x2 block of a strip is one drawn pixel.
- Bad, because it needs a downsampler, a packer and the on-demand path anyway for idle, victory and defeat.

### OPT-3 The spec as written: 96 px atlas pages and canvas text

- Good, because it matches the approved design spec line for line.
- Bad, because about 64 MB of pages plus 128 px strips sits at the edge of the phone budget, and the 96 px tier resamples 2x pixel art unevenly.
- Bad, because canvas text re-rasterises on every leaderboard change, carries no live region or input, and cannot be checked for clipping through the DOM.

### OPT-4 No renderer: DOM and CSS characters

- Good, because nothing is added to the bundle or the lockfile, and 10 characters are within what CSS handles well.
- Bad, because it reverses Virgo's decision 9 (Phaser 4.2.1, C-01), and the frame loop, animation timing and depth order are hand-made.

## Evaluation

This section is the analysis record for WI-20261204-02 (AR-WI-20261204-02), kept here as ADR-002 does for WI-04.

**Context scan (2026-12-09).** TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, npm with a tracked `package-lock.json`, no runtime dependency (`package.json`). Phaser 4.2.1 depends only on `eventemitter3 ^5.0.4` (npm registry, read 2026-12-09). Vite 8 names the multi-page option `build.rolldownOptions.input` (its type file marks `rollupOptions` deprecated). 195 role folders; 780 WebP strips, 1,032,510 bytes; every strip 1024 x 128; drawn at 64 px, scaled 2x nearest (`provenance.json`); shared frame timing idle 150 ms, run 80 ms, victory 120 ms looping, defeat 120 ms once (`V001.anim.json`). One decoded strip is 524,288 bytes. The only machine in reach is an Apple M4 Pro, not A-10's mid-range laptop. An untracked `pnpm-lock.yaml` is stray and is not committed.

**Drivers as six-part scenarios:**

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | NFR-01, A-22 | a 60 s race of 200 runners | arena | reference desktop, 1920x1080, Chrome | renders each frame from the snapshot | median ≥ 55 fps, 1% low ≥ 45 fps |
| DRV-02 | NFR-02, A-23 | the same race | arena | reference phone (an iPhone, Virgo 2026-12-09), Safari, landscape | the same | median ≥ 30 fps |
| DRV-03 | R-08, E-08 | the same race | textures | reference phone | decodes only needed frames | peak texture bytes ≤ 64 MB |
| DRV-04 | NFR-11, NFR-17, A-121 | page load, then a deal | network | 50 Mbps | loads the app, then the art | initial ≤ 15 MB; art ≤ 15 MB, ready within 10 s |
| DRV-05 | NFR-09, NFR-10, NFR-14, NFR-15 | any race frame | text and characters | 1280x720 and 1920x1080, both languages | legible, never clipped | names ≥ 12 px at 1080p; digits ≥ 48 px; cells 0.6x to 1.0x; 0 clipped |
| DRV-06 | A-104 | WI-03 builds its screens | `src/arena/index.ts` | after WI-02 merges | WI-03 imports only | 0 files under `src/arena/` in WI-03's diff |

**Matrix.** Weights were set before scoring. Memory weighs most because R-08 is the open risk; desktop frame rate weighs least of the pair because at most 10 characters are drawn.

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 | OPT-4 |
|---|---|---|---|---|---|---|
| DRV-01 desktop fps | 0.10 | 1: no race to watch | 5: at most 10 sprites; text written only on change | 5: as OPT-1 | 4: canvas text re-rasterises on each leaderboard change | 4: 10 animated elements; caption reorders cost layout |
| DRV-02 phone fps | 0.15 | 1: no race to watch | 4: textures created mid-race as roles near the camera; unmeasured | 5: no upload for running characters | 2: about 64 MB of pages plus 128 px strips presses memory | 4: the browser decodes on its own schedule |
| DRV-03 texture memory | 0.20 | 5: nothing decoded | 5: capped near 27 MB with the placeholder | 4: 32 MB of pages plus on-demand strips | 2: about 64 MB, at the budget's edge | 4: low, but the browser decides what stays decoded |
| DRV-04 download | 0.05 | 5: nothing added | 4: Phaser's bundle plus 1 MB of art | 4: as OPT-1 | 4: as OPT-1 | 5: no renderer in the bundle |
| DRV-05 legibility, both languages | 0.15 | 1: no characters | 5: HTML text, real fonts, clipping testable, live regions | 5: as OPT-1 | 2: canvas text, no live region, clipping untestable | 5: as OPT-1 |
| DRV-06 seam with WI-03 | 0.10 | 2: WI-03 must invent the arena | 4: one entry module and a controls slot | 4: as OPT-1 | 3: WI-03's strings reach into the scene | 4: as OPT-1 |
| Fit with accepted decisions (C-01, spec) | 0.10 | 1: drops Tốp đầu (V-2) | 4: Phaser; departs from the spec's atlas section, which defers to Task 3.a | 4: as OPT-1 | 5: the spec as written | 1: reverses decision 9 |
| Build effort | 0.15 | 5: nothing to build | 4: Phaser's loader plus a small cache | 3: downsampler, packer and the on-demand path too | 2: atlas build and canvas text layout | 3: hand-made loop, animation, depth order |
| **Weighted total** | **1.00** | 2.70 | 4.45 | 4.25 | 2.70 | 3.75 |

**Sensitivity.** OPT-1 leads OPT-2 by 0.20: OPT-1 is ahead on memory and effort, OPT-2 on phone frame rate. With the added weight taken proportionally from the other criteria, OPT-2 overtakes at a phone frame-rate weight of about 0.29. It also overtakes if the spike lowers OPT-1's phone score from 4 to 2, which is what `uploadLongFrames` above 2 or `popInFrames` above 0 on the reference phone would mean. OPT-4 trails OPT-1 by 0.70, and by 0.40 even with the fit criterion dropped, since OPT-1 also scores higher on desktop frame rate, memory and effort; only different scores, not different weights, could favour it, and it needs Virgo to reverse decision 9.

**Recommendation.** OPT-1. We accept a small texture upload whenever a new role nears the camera, and a departure from the design spec's atlas section, because decoded memory stays near 27 MB against a 64 MB phone budget, Phaser's own loader replaces an atlas builder, and Task 3.a measures the upload cost on the reference phone before anything else is built on it.

**Routing.** None: Phaser has an incumbent decision (C-01) and a verified version; no database, process or server is involved.

## More information

- **Revisit when:** at the Task 3.a gate, `uploadLongFrames` above 2 or `popInFrames` above 0 per 60 s race on the reference phone (switch to OPT-2 by a new Brief version); peak texture bytes above 64 MB (E-22 compressed textures, a new Brief version); Virgo reverses decision 9 (OPT-4).
- Brief: `docs/delivery/WI-20261204-02/solution-brief.md` (SB-WI-20261204-02-v1). Readiness: `docs/delivery/WI-20261204-02/readiness-review-r1.md`.
- Related: ADR-001 (the engine reads no clock; the arena passes `performance.now()`), ADR-002 (the art layout A-87, read and not changed).
