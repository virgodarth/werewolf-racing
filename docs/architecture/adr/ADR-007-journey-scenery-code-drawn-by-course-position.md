# ADR-007: Journey scenery code-drawn by course position, and a read-only crossing time in the snapshot

**Status:** accepted (with SB-WI-20261211-01-v1, Virgo, 2026-12-16)
**Date:** 2026-12-15
**Decision-makers:** Virgo (at G0 of WI-20261211-01; Q-42 and Q-46 are his) · **Consulted:** solution-strategist-agent · **Informed:** delivery-orchestrator, the WI-20261211-01 lanes
**Work item:** WI-20261211-01 · **Analysis record:** kept in this ADR, section "Evaluation" (as ADR-002 to ADR-006 do; no separate file) · **Readiness:** RR-WI-20261211-01-r1 (READY-WITH-ASSUMPTIONS)

> In the context of MA SÓI RACE's race screen, which must show a five-place journey (village square, rice fields, riverside with a halfway bridge, bamboo grove, lantern festival) keyed to where the camera is on the course, facing a frame-rate bound measured against a 120 fps baseline, 9.6 MB of texture headroom under R-011's 64 MB and a fairness rule that presentation never touches the race, we decided to draw every setting in code into the arena's one canvas from a pure plan of the camera view, with ambient details placed by a hash of world position, and to expose each runner's engine crossing time read-only in the snapshot, and neglected painted scenery images, baked scenery textures, deferring the journey and an arena-side crossing estimate, to achieve 0 image bytes, 0 added texture, a race provably identical with scenery on or off, and a finish time that matches Final results, accepting an unmeasured frame-time cost that Task 7.a must clear before three of the five settings are drawn.

## Context and problem statement

WI-20261210-01 draws one generic code-drawn landscape (`src/arena/scenery.ts` on `feat/WI-20261210-01-fe` at `7ab0a87`: far hills 0.15, a mid layer 0.3, near trees and fence 0.5, foreground 1.0, `SCENERY_TEXTURE_BYTES = 0`). Viewers read race distance only from the progress bar (requirements v7 delta §1). Epic-7 asks for five recognisable places by course position, blends between them, landmarks at 0%, 50% and 100%, and one moving detail per place (FR-90 to FR-97). Two questions follow: how the settings are made and drawn (Q-42), and, for FR-110's "Về đích thứ {k} · {t} giây", where the followed runner's crossing time comes from while the race is still running (Q-46). The snapshot carries `rankings[].crossedAtMs` only at FINISHED (`src/engine/types.ts`), and the arena may call only `advance` and `snapshot` (R-004).

## Decision drivers

Driver ids are shared with the Brief's §4; DRV-05, DRV-06 and DRV-08 there are Brief-only measures that do not separate the options.

- DRV-01 Fairness: the arena, run under a fake clock for each seed four ways (scenery on or stubbed, reduced motion on or off), makes the same engine calls with the same `nowMs` and receives the same snapshot sequence (10 seeds in `pnpm e2e`, 100 in Task 7.b); the scenery modules hold no `Math.random`, `crypto`, `Date.now`, seed read or engine command and import nothing from the engine, and `arena.ts` reaches the engine only through `src/engine/index.ts` (NFR-47, BR-15, R-001, R-003, R-004)
- DRV-02 Frame rate: reference MacBook Pro M4 Pro, Chrome headed, 1920x1080, 200 runners, 60 s and 300 s presets: median ≥ 108 fps and 1% low ≥ 86 fps (NFR-40, against Task 6.a's 120.5 and 96.2 to 107.5)
- DRV-03 Bytes and texture: 0 image bytes under `public/`, ≤ 40 KB gzipped of added JavaScript, peak texture ≤ 62 MB (NFR-42, R-011; Task 6.a peak 54.4 MB)
- DRV-04 Determinism: the plan is a pure function of (`view.center`, `view.span`, reduced); 0 differences over 1,000 sampled views (NFR-43)
- DRV-07 The journey is readable: at least 4 of 5 viewers say "halfway" within 3 s of the camera passing 50% with the bar covered (NFR-48)
- DRV-09 Rights and lead time: original art, no publisher card art, no R-013 contact sheet blocking the build (BR-19, R-005, R-013)

## Considered options

Scenery (Q-42):

- OPT-0 Defer: keep the built landscape; build only the markers, find and follow (Stories 7.2 to 7.5)
- OPT-1 Code-drawn settings in the one canvas: extend `planScenery` into a pure journey plan (setting, blend weight, layer offsets, landmarks, label) and draw each setting with Phaser graphics, as the built scenery and WI-04's 195 code-drawn sets do
- OPT-2 Painted scenery images: per-setting parallax layers from `agent-sprite-forge`, loaded behind Setup as textures (≤ 1 MB download, ≤ 6 MB texture, NFR-42's image route)
- OPT-3 Code-drawn, then baked: the same drawing code renders each setting's far, strip and prop layers once into render textures at load; the frame scrolls textures instead of redrawing shapes

Crossing time (Q-46):

- XT-0 Defer: show the followed runner's finishing order only (from `finishedCount`), no time
- XT-1 Read-only snapshot field: `Snapshot.crossedAtMs`, one entry per lane, the engine's interpolated crossing time in race ms or `null`, present whenever a race exists; a copy built from `race.crossedAt` with the existing `stepsToMs`
- XT-2 Arena estimate: the arena notes the first frame in which the followed runner's position is ≥ 1 and computes `clockSeconds × 1000 − remainingMs` for that sync

## Decision outcome

Chosen option: "OPT-1 Code-drawn settings in the one canvas", because it is the only option that adds no bytes and no texture (DRV-03), needs no image approval before the build (DRV-09), and keeps the whole scenery path in a pure function and a draw routine our own source guard can scan (DRV-01, DRV-04). It scores 4.30 against 4.00 (OPT-2, OPT-3) and 3.80 (OPT-0); see Evaluation. Its one unproven driver is frame rate (DRV-02), so the build is gated on Task 7.a.

Chosen option for the crossing time: "XT-1 Read-only snapshot field", because it gives the same number Final results shows (`results-text.ts` `timeText` over the same interpolated time), adds no clock to the arena, and draws no randomness or time in the engine: it copies a value the engine already keeps.

How it works:

1. **Plan.** `planJourney(view, reduced)` returns the setting pair and blend weight w = smoothstep((c − (b − 2%)) / 4%) for course position c = `view.center` and boundary b in {20%, 40%, 60%, 80%}, the landmarks in the camera window (0%, 50%, 100%) and the setting label's candidate. It is pure. Layer offsets keep coming from `TrackScroll`, which is world-fixed but path-dependent by design (RV-FE-S2-04), and the header label adds a 0.5% hysteresis held by the caller; neither is part of the pure plan (RR CH-02).
2. **Draw.** `drawScenery`, moved out of `arena.ts` into `scenery-draw.ts` so the source guard covers it, draws the sky bands (lerped by w), then far (0.15), strip (0.3) and tall props (0.5) for the two settings in the blend, the front sweeping in from the right with a hash-dithered edge, then the fence, arches, bridge and foreground at track speed (1.0). Nothing new is drawn on the running surface (FR-93).
3. **Ambient details.** One detail anchor per 300 strip-layer scenery px (1,200 px at 1080p, at most 2 in view), placed by a hash of world position like `ditherSpecks`, animated by wall-clock phase only; still poses under reduced motion; confetti at the finish arch after a `finish` winner only (BR-15 to BR-17).
4. **Snapshot field.** `Snapshot.crossedAtMs: (number | null)[]` by lane. The arena reads it only for the followed runner; finishing order k = 1 + the number of lanes whose time is lower, or equal with a lower lane, the tie rule of `leaderboard.ts` `crossedFirst`. `rankings[].crossedAtMs` keeps its meaning. `index.ts` runtime exports do not change; the type is exported as before through `Snapshot`.
5. **Fallback order if Task 7.a misses DRV-02.** Task 7.a measures S2 and S3 with their moving details, so the first cut is a measured one: cut ambient details (delta §4 Task 7.a), then bake only the far layer of the two settings on screen (OPT-3 for one layer, inside NFR-42's 6 MB), then return to Virgo. Images (OPT-2) only by a new Brief version after Q-42.

### Consequences

- Good, because the journey costs 0 image bytes and 0 texture, so R-011's headroom stays for role art.
- Good, because the scenery is one pure plan plus one draw routine, so fairness is a source guard plus a four-way behaviour test, and NFR-43 is a unit test.
- Good, because the followed runner's time cannot disagree with Final results.
- Bad, because five settings of shapes are redrawn every frame; the cost is unknown until Task 7.a (RK-26), and the 120 Hz cap hides a cost under 8 ms, hence NFR-40's 90% regression bound.
- Bad, because code-drawn pixel art is plainer than painted scenery; the viewer test (NFR-48) decides whether it reads.
- Bad, because the snapshot gains one array per call (200 numbers at most), and the engine's public type changes, which makes `src/engine/types.ts` and `game.ts` trunk files for this item.

### Confirmation

- `src/arena/journey.test.ts`: NFR-43 over 1,000 sampled views; blend width 4% ± 0.5%; label hysteresis 0.5% (Brief AC-FE-02).
- `src/arena/journey-guard.test.ts`: the source guard over `journey.ts`, `ambient.ts`, `scenery.ts`, `scenery-draw.ts` and `arena.ts`; `e2e/journey-fairness.spec.ts`: the arena's engine-call and snapshot-hash logs under Playwright's fake clock with frozen snapshots, identical across the four modes (Brief AC-FE-03).
- `src/engine/game.test.ts` and `boundary.test.ts`: the new field equals `rankings[].crossedAtMs` at FINISHED for every lane, per-step position hashes and draw counts are unchanged, and the time-and-entropy scan still finds nothing (Brief AC-FE-01).
- Task 7.a and 7.b reports on the reference Mac against NFR-40 and NFR-42; `e2e/journey-budget.spec.ts` finds no added image under `public/` and ≤ 40 KB gzipped of added code (Brief AC-FE-04, AC-FE-15).

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing is added to the frame and the race cannot change.
- Bad, because the place is still read from the bar only, so G-04's journey goal and NFR-48's covered-bar test fail.

### OPT-1 Code-drawn settings in the one canvas

- Good, because it reuses the built pipeline (`planScenery`, `TrackScroll`, `ditherSpecks`, Phaser graphics) and adds no asset, loader or approval step.
- Bad, because per-frame shape drawing for two blended settings plus details is the most CPU-heavy option, and its cost is unmeasured.

### OPT-2 Painted scenery images

- Good, because painted layers can carry richer detail, and scrolling a texture is cheap per frame.
- Bad, because it spends up to 6 of the 9.6 MB texture headroom and adds up to 1 MB of download and a loading state; each image needs R-013's contact sheet and Virgo's approval, and `agent-sprite-forge` needs a provider key or a signed-in CLI. Style drift from the role art is a further risk.

### OPT-3 Code-drawn, then baked

- Good, because it keeps the art original and in code while cutting per-frame draw calls.
- Bad, because baked layers are textures: at 1080p a full-width strip layer is roughly 1920 × 300 × 4 bytes ≈ 2.3 MB (estimate), so three layers for each of two blended settings is about 14 MB, over the 9.6 MB headroom; baking only the far layer fits. Bakes must also be redone on a resize and for the reduced-motion still poses.

### XT-0 Defer the time

- Good, because the engine does not change.
- Bad, because FR-110 asks for the time, and order alone is half the answer the viewer wants.

### XT-1 Read-only snapshot field

- Good, because it is exact and costs one array copy per snapshot; it is the field `rankings` already exposes at FINISHED.
- Bad, because it changes the engine's public type, so the change goes through `boundary.test.ts` and a trunk read.

### XT-2 Arena estimate

- Good, because the engine stays untouched.
- Bad, because the sync after a crossing can be one frame or a catch-up of up to 5 s late (A-16, A-34), so the shown time can differ from Final results, and the arena would hold a second idea of race time.

## Evaluation

This section is the analysis record for WI-20261211-01 (AR-WI-20261211-01).

**Context scan (2026-12-15).** Baseline is `feat/WI-20261210-01-fe` at `7ab0a87`, read with `git show` (A-370); `main` does not hold it. TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, `@playwright/test` 1.65.2, Phaser 4.2.1, pnpm 12.6.0 (`package.json` on that branch). No flag client, no server, nothing persisted. Scenery: `scenery.ts` (109 lines, `planScenery`, `TrackScroll`, `ditherSpecks`), drawn by `drawScenery` in `arena.ts:215`. Find: `find.ts` `FindCut` with `CUT_MS` 3000 and a 250 ms wait for the run strip. Tags: `tags.ts` `layoutTags`, kinds `leader`, `followed`, `plain`, `TAG_CAP` 50. Bar: `progress.ts` `planProgress`, `barLabelLefts`. Engine: `game.ts` keeps `race.crossedAt` per lane in steps (NaN until crossed) and exposes it only through `rank()` at FINISHED. Task 6.a (`docs/delivery/WI-20261210-01/spike/task-6a-report.md`): median 120.5 fps, 1% low 96.2 to 107.5, peak texture 53.4 to 54.4 MB. WI-20261210-01 has no §13 As built yet; its fix round is still moving.

**Frame.** Problem: the viewer cannot tell where the race is without the bar, and confuses the leader with the followed runner. In scope: Epic-7, Stories 7.1 to 7.5, Tasks 7.a and 7.b. Out of scope: the fix round's items (NG-20), small screens (NG-21), persistent nameplates only (NG-22), IDs on every tag (NG-23), the leaderboard crossfade (NG-24), more settings, day and night or random scenery (NG-29). Constraints: R-001, R-003, R-004, R-005, R-010, R-011, R-013, R-016, R-018, R-019; no new dependency.

**Drivers as six-part scenarios:**

| ID | Source | Stimulus | Artifact | Environment | Response | Measure |
|---|---|---|---|---|---|---|
| DRV-01 | BR-15, NFR-47 | seeded 200-runner races, four modes | the arena driving the engine | Chrome, fake clock, frozen snapshots | identical engine calls and snapshots | 0 differences over 10 seeds (100 in Task 7.b); 0 guard hits |
| DRV-02 | NFR-40 | a 200-runner race at 60 s and 300 s | arena with five settings and details | reference Mac, Chrome headed, 1920x1080 | holds frame rate | median ≥ 108 fps, 1% low ≥ 86 fps |
| DRV-03 | NFR-42, R-011 | `pnpm build`, a measured race | `dist/`, GPU memory | reference Mac | no image, small code, bounded texture | 0 image bytes; ≤ 40 KB gzipped; peak ≤ 62 MB |
| DRV-07 | NFR-48 | camera passes 50%, bar covered | race screen | projector or reference Mac, 5 viewers | viewers name halfway | ≥ 4 of 5 within 3 s |
| DRV-04 | NFR-43 | 1,000 sampled views | `planJourney` | Node | equal inputs, equal plan | 0 differences |
| DRV-09 | BR-19, R-005, R-013 | the first build task | scenery art | before G0 | nothing waits on art approval | 0 images needing a contact sheet |

**Mode: feature.**

| Field | Content |
|---|---|
| BA source | `requirements-delta.md` (v7, proposed): FR-90 to FR-112, restated FR-26 and FR-27, NFR-40 to NFR-49, BR-15 to BR-19, Stories 7.1 to 7.5, Tasks 7.a and 7.b |
| Actors and goals | host and spectators; AG-06 (find one runner), AG-13 (a readable race); no new actor |
| Affected contexts | Race Spectacle gains the journey plan, markers and follow mode; Race gains one read-only snapshot field (D13, R-004 holds) |
| Data impact | in memory only: the snapshot field and the arena's follow state (Brief §6) |
| UI impact | race screen only: scenery, tags, bar, header label, find list, follow status (design spec version 3, direction A) |
| Rollout | no flag (no flag client); kill switch is revert and redeploy (Brief §10) |

**Security lens (OWASP Top 10:2025).** No access control, authentication, cryptography, storage or network change. A03 Software Supply Chain Failures: no option adds a package; OPT-2 adds generated images, covered by R-013. A05 Injection: names reach the new find rows and follow status only through `textContent` (R-016). A08 read as result integrity: scenery could change the race only by calling the engine or drawing from a shared random stream; the guard and the four-way test cover both, and XT-1 adds a read-only copy, never a setter.

**Matrix (scenery).** Weights first: the journey being readable is why the item exists (0.30); fairness and frame rate are the promises to the room (0.20 each); bytes and texture bind the phone budget (0.15); rights and lead time (0.10); determinism is cheap for every option except where bakes intervene (0.05).

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| DRV-01 fairness provable | 0.20 | 5: nothing added | 5: one pure plan and one draw routine under the guard | 5: images carry no randomness; placement is the same code | 5: same code as OPT-1 |
| DRV-02 frame rate | 0.20 | 5: no added cost | 3: per-frame shapes for two settings plus details, unmeasured (RK-26) | 4: texture scrolls are cheap on the GPU | 4: fewer draw calls after the bake |
| DRV-03 bytes and texture | 0.15 | 5: nothing added | 5: 0 bytes, 0 texture, code only | 2: up to 1 MB and 6 MB of the 9.6 MB headroom | 2: about 14 MB for two baked settings (estimate), over the headroom unless only one layer is baked |
| DRV-07 journey readable | 0.30 | 1: the place lives on the bar only | 4: five distinct palettes and landmarks on the boards; viewer test not yet run | 5: richest detail | 4: the same look as OPT-1 |
| DRV-04 determinism | 0.05 | 5: built | 5: plan is pure; NFR-43 a unit test | 4: plan pure, but load order and image readiness add states | 4: bake timing and resize add states |
| DRV-09 rights and lead time | 0.10 | 5: nothing new | 5: original, in code, no approval wait | 2: contact sheet per batch, Virgo's approval, a provider key | 5: original, in code |
| **Weighted total** | **1.00** | **3.80** | **4.30** | **4.00** | **4.00** |

**Sensitivity.** OPT-1 leads by 0.30. It falls behind OPT-3 only if Task 7.a scores its frame rate 1 (a miss), which costs it 0.40 (4.30 → 3.90). That is exactly the case the fallback order covers: cut details, then bake one layer. OPT-2 overtakes OPT-1 only if weight moves from bytes and texture to frame rate until bytes and texture weigh under about 0.07 (the gap is −0.30 + 4x for x moved), which R-011's phone budget does not allow.

**Matrix (crossing time).** Weights: exact match with Final results 0.40, engine boundary untouched 0.25, fairness provable 0.25, effort 0.10.

| Criterion | Weight | XT-0 | XT-1 | XT-2 |
|---|---|---|---|---|
| exact match with Final results | 0.40 | 1: no time shown | 5: the same interpolated value | 2: off by a frame, or by a catch-up |
| engine boundary untouched | 0.25 | 5: unchanged | 3: one additive read-only field in `types.ts` and `game.ts` | 5: unchanged |
| fairness provable | 0.25 | 5 | 5: a copy; per-step hashes and draw counts tested unchanged | 4: a second clock in the arena to guard |
| effort | 0.10 | 5 | 4: about 20 lines and tests | 4: about 20 lines and tests |
| **Weighted total** | **1.00** | **3.40** | **4.40** | **3.45** |

**Recommendation.** OPT-1 with XT-1. We accept an unmeasured frame-time cost and plainer art than paintings, because the journey then costs no bytes, no texture and no approval wait, the race stays provably untouched, and Task 7.a stops the work before most of the drawing if the cost is too high. We accept one additive field on the engine's snapshot type, because the followed runner's time must equal the one Final results prints.

**Routing:** none. No new technology (`technical-researcher-agent`), no database, process engine or mobile app. If Virgo picks images at Q-42, `agent-sprite-forge` produces them under R-013 in a new Brief version.

## More information

- Revisit when Task 7.a misses NFR-40 after cutting details (bake one layer, then Q-42 again); when the viewer test fails the halfway part (richer landmarks or images); or when WI-05's phone classes show the scenery cost on a named iPhone.
- Related: ADR-001 (holds: the engine draws no time or randomness; the new field is a copy), ADR-003 (holds: one canvas, HTML text over it, strips on demand), ADR-005 (holds: flow states over the engine's states), ADR-006 (unaffected).
- Brief: `docs/delivery/WI-20261211-01/solution-brief.md`; readiness: `readiness-review-r1.md` in the same folder.
