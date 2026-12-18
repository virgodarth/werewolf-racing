# SB-WI-20261211-01-v6: Solution brief

## 1. Header

**New in v4:** three requests from Virgo of 2026-12-16. (1) "reduce the race lane, more surrounding space": the track band shrinks from 632 to 536 px at 1080p and the scenery above it grows 43% (design spec v5, amendment 2, option O1; AC-FE-18, T-FE-21). (2) "only show when racing", "All top-bar buttons": VI/EN, sound and fullscreen show only on the race screen (AC-FE-19, T-FE-22). (3) "the screen is so lagging when change the lead": a profile on `267ef30` could not reproduce it, so v4 adds a frame-time guard around lead changes, not a code fix (AC-FE-20, T-FE-23).
**New in v3:** each runner's tag gains a second line with its role name from the 195-role registry, in the UI language, display only (Story 7.6, AC-FE-16, AC-FE-17).
**In one line:** the race becomes a journey through five places drawn in code from where the camera is on the course, the leader and the followed runner get distinct marks (crown, triangle, runner number, pointer), the header names the place, the bar marks halfway and the finish, find works by runner number, and a found runner stays followed to the line with its finishing order and time.
**Decision:** draw the five settings in code into the arena's one canvas from a pure plan of the camera view, with ambient details placed by a hash of world position; expose each runner's engine crossing time read-only in the snapshot (ADR-007). No image, no texture, no new dependency.
**Decisions for Virgo before G0** (the numbered list in §12; recommendation in brackets):

- **Blocking, new in v4:** **24** accept v4 at G0 (yes); **25** track band option, Q-70 (O1: 5 rows at a 101 px pitch, band 536 px; on the design's one dense frame at cap 18: 50 of 50 tags with 0 tag overlaps, but 13 tags at the small size, up from 2, and 35% more figure pairs over 20% overlap); **26** sound outside the race, Q-73 (recommended: the mute set during the race carries over to Verification, the Podium and Results, which have no toggle; so Verification's music C11 plays unless the host muted before the race ended, and once muted he cannot unmute until the next race's start line).
- **Non-blocking, new in v4:** **27** Q-71 freed height one third sky, two thirds strip (yes); **28** Q-72 accept +35% figure overlap, reported not gated (yes); **29** Q-74 Verification counts as not racing, toggles hidden (yes); **30** Q-75 language set only on the race screen, kept in memory for later screens and races (yes); **31** Q-76 fullscreen only from the start line on (yes); **32** Q-77 where Virgo saw the lag: browser, machine and a short screen recording (please send); **33** the v4 assumptions (A-430 to A-434, A-440 to A-448); **34** Q-78 the lead-change frame guard reports in `pnpm e2e` and gates only in the Task 7.a and 7.b runs on the reference Mac (yes).
- **Already answered (v1 to v3), not reopened:** 1 P2 delta, 2 P3 direction A, 3 WI-05 first, 4 code-drawn art, 5 persistent follow, 6 read-only crossing time, 7 plate glyphs and icons, 8 "Runner N", 9 lane + 1, 10 detail spacing, 11 75% with find closed, 12 status under find, 13 phones later, 14 six named departures (14d withdrawn in v2), 15 only scenery waits for the 7.a go, 16 no flag, 17 NFR-44 means the bar icons; v3: 18 v3 accepted, 19 role line on key tags and top 10, 20 cap 22 with the 18 fallback, 21 UI language, 22 with Story 7.2, 23 amendment assumptions.

**Risk tier:** trunk (it changes the engine's public snapshot type, the arena's one draw path, the follow and camera hand-off, the tag layout and the bar every race screen uses; there is no flag, so it is undone only by a revert; eleven trunk paths in §10; v4 adds the shared row geometry `draw.ts` and the app shell's toggle placement)
**Why no flag:** the repository has no flag client, the precedent for every work item is none, and a build-time flag would keep two scenery paths and two follow modes in the trunk; reduced motion already stills every moving part at runtime. Kill switch: revert, rebuild, push to `gh-pages`, a few minutes.
**Order:** after WI-20261210-01 merges. One rule for starting and merging (A-371): before T-FE-01 the strategist re-checks this Brief against WI-20261210-01's merged `## 13. As built` (its fix round reworks the markers, the footer and the camera). T-FE-01 to T-FE-05 may then be built and measured in their own worktree while WI-05 builds (Q-40). Before that worktree merges, and before T-FE-06 or any later task starts, the Brief is re-checked against WI-05's merged §13, the branch is rebased on it, and T-FE-05's measurement is re-run on the rebased head if WI-05 touched `arena.ts`, `overlay.ts` or `arena.css`. A changed file, API, marker, band or camera rule means a new Brief version. **Re-check of 2026-12-16:** both work items have merged (`main` at `267ef30`) and the re-check for both ran in one pass (`recheck-2026-12-16.md`), so the worktree split of A-386 is moot: the build starts from `main`.
**How we know it works (v4 adds AC-FE-18 band geometry, AC-FE-19 toggles only while racing, AC-FE-20 lead-change frame times):** frame rate on the reference MacBook Pro M4 Pro (Chrome, 1920x1080, 200 runners) holds median ≥ 108 fps and 1% low ≥ 86 fps (NFR-40); at least 4 of 5 viewers name halfway with the bar covered, and point to their runner, within 3 s (NFR-48); for each seed the arena, run under a fake clock, calls the engine with the same `nowMs` sequence and gets the same snapshot sequence with scenery on or stubbed and reduced motion on or off, and a source guard finds 0 random, time or seed reads and no engine import in the scenery code (NFR-47); 10 seeds × 4 modes in every `pnpm e2e`, 100 seeds in Task 7.b. **Task 7.a stop:** S1, S4 and S5 are not drawn until Virgo's own go on the Task 7.a report (S2, S3, the bridge and their moving details at 200 runners); a miss on NFR-40 cuts moving details first. NFR-01 on an iPhone stays NOT PROVEN: phones belong to WI-05 (NG-21). All targets: §4.
**Brief:** SB-WI-20261211-01-v6
**Work item:** WI-20261211-01
**Type:** feature
**Version:** 4
**Status:** accepted
**Accepted:** v6 by Virgo on 2026-12-18 in the WI-20261211-01 session, answering the review-round questions: "Cut at once", "Keep the follow", "Enlarge follow status", "Show triangle and name" (decisions 36 to 39, each the recommended option)
**Accepted:** v5 by Virgo on 2026-12-18 in the WI-20261211-01 session: "Accept 21 of 50" (the box asked: may the busiest-frame target change from 48 of 50 tags to the 21 measured; decision 35), after "Restore cap 22" the same day
**Accepted:** v4 by Virgo on 2026-12-16 in the WI-20261211-01 session: "Accept v4" (the box asked: accept Brief v4 as recommended, decisions 24 to 34)
**Accepted:** v3 by Virgo on 2026-12-16, "Accept v3 as recommended" (relayed by the parent session, then given by him in this session) (decisions 18 to 20 as recommended)
**History:** v1 accepted by Virgo on 2026-12-16 ("go ahead with your proposal": every recommendation, decisions 1 to 17); v2 accepted the same day, the D-01 change he chose ("Drop phone clauses (v2)"), kept as `solution-brief.v2.md`; v3 adds Story 7.6, the role name on the tag (Virgo, 2026-12-16: "display roles with name on chars", "Second line under name", "Add it to the journey"), accepted by him the same day; the run ledger was initialised on v2 and carries v3 by ruling. v3 accepted by Virgo 2026-12-16; v4 awaits him. The build is paused at FE attempt 2, head `8210b92` on `feat/WI-20261211-01-fe` (T-FE-01 to T-FE-04 built, T-FE-05 not run); it resumes only when Virgo accepts v4.
**Readiness:** RR-WI-20261211-01-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** ADR-007 (accepted 2026-12-16 with v1: OPT-1 code-drawn settings, XT-1 read-only crossing time)
**Analysis record:** AR-WI-20261211-01, kept in ADR-007 section "Evaluation" (no separate file, as ADR-002 to ADR-006)
**Date:** 2026-12-15
**Source:** `docs/discovery/werewolf-chase/wi-20261211-01/requirements-delta.md` (requirements v7 delta, proposed), backlog item Epic-7 (Stories 7.1 to 7.5, Tasks 7.a and 7.b)

## 2. Goal

A viewer in the room tells where the race is from the scenery alone, never confuses the leader with their own runner, finds that runner by number or name and watches it to the line.

**Done when:** every AC in §5 is met, AC-FE-16 to AC-FE-20 included, on the merged head; `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm e2e` exit 0, WI-20261210-01's `race-layout.spec.ts` included; the Task 7.a report carries Virgo's go and the Task 7.b report states `NFR-40: PASS` and NFR-48 with numbers (a FAIL goes to Virgo as NEEDS-DECISION with ADR-007's cut order, AC-FE-15 e); Virgo approves G4. Launch (G5) follows a deployment and one rehearsal race on the projector.

**Scenery never changes the race (BR-15):** for each of 10 seeds (100 under `FAIR=100` in Task 7.b), the arena runs a 200-runner race at the 30 s preset under Playwright's fake clock with frozen snapshots, four ways (scenery on, scenery stubbed, reduced motion on, off); the arena's engine calls (`advance` with its `nowMs`, `snapshot`) and the hashes of every snapshot it receives are identical across the four runs. A source guard finds in the scenery modules no `Math.random`, `crypto`, `Date.now`, seed read, engine command or engine import at all, and in `arena.ts` no `Math.random`, `crypto`, `Date.now` or engine import other than `src/engine/index.ts` (AC-FE-03). The engine draws no randomness or time of its own (R-001, R-003): the new snapshot field is a copy of a value the engine already keeps.

**Out of scope:**

- the WI-20261210-01 fix round's items: overlapping ranks, the clipped footer, conflicting markers, the leaderboard crossfade (NG-20, NG-24);
- phone and tablet layouts of the new elements, and the iPhone frame rate (NG-21; Q-55);
- persistent nameplates for two runners only (NG-22, rejected by Virgo); numbers on every tag (NG-23); the followed runner pinned under the Top 10 (NG-25); full names on focus (NG-26); regrouping "Thời gian còn lại" (NG-27, only if Virgo says so);
- ambient sound or music changes (NG-28, WI-05); more settings, day and night, weather, random scenery (NG-29);
- scenery images (only by a new Brief version if Q-42 picks them); deploying and pushing (Virgo's steps).

## 3. Chosen approach

1. **Engine field, plan and fairness first** (T-FE-01 to T-FE-03). `Snapshot.crossedAtMs` by lane, read-only (Q-46); the pure `planJourney` (setting pair, blend weight, landmarks, label candidate); the scenery drawing moved out of `arena.ts` into the guarded `scenery-draw.ts`, the source guard, and the arena-level fairness test before any new drawing.
2. **Task 7.a gate** (T-FE-04, T-FE-05). Draw S2 rice fields, the S2-to-S3 blend, S3 riverside, the halfway bridge and their moving details (the egret, the sampan) on the baseline's tags, markers and find; measure 12 races on the reference Mac; run the halfway viewer test; stop for Virgo's go before S1, S4 and S5.
3. **Marks, find and follow** (T-FE-09 to T-FE-14), which may proceed while the go is awaited (Q-56). Header label, runner number and tags, the role name as the tag's second line (Story 7.6, T-FE-19, v3), bar, find by number with sprite and rank, persistent follow, the followed runner's finish line.
4. **The rest of the journey, after the go** (T-FE-06 to T-FE-08). S1, S4, S5, the arches and the other blends; the remaining moving details and confetti.
5. **Proof** (T-FE-15 to T-FE-18). Tags and camera over seeded races, legibility and clipping, Task 7.b measurement and viewer test, the whole suite. **Seams kept:** the arena still calls only `advance` and `snapshot` and imports only `src/engine/index.ts` (R-004); all text stays HTML (R-010); no package is added.

**Figure: the camera view drives the journey plan; the snapshot drives marks and follow; nothing flows back to the engine**

```mermaid
flowchart LR
    subgraph ENG["src/engine"]
        G["Game: snapshot with crossedAtMs (new, read-only)"]
    end
    subgraph ARN["src/arena"]
        CAM["camera.ts: eased view (unchanged)"]
        JP["journey.ts: planJourney(view, reduced), pure"]
        AMB["ambient.ts: details by world-position hash, wall-clock phase"]
        DR["arena.ts drawScenery: 5 settings, blends, landmarks"]
        TG["tags.ts: crown, triangle, number, pointer, role line"]
        PB["progress.ts: crown, labels, bridge, flag"]
        FC["find.ts: number match, persistent follow"]
        OV["overlay.ts: location label, find rows, follow status"]
    end
    G -->|"positions, top10, winner, crossedAtMs"| ARN
    CAM --> JP --> DR
    AMB --> DR
    FC -->|"followed lane"| CAM
    G --> TG
    G --> PB
    FC --> OV
    ARN -->|"advance, snapshot only"| G
    JP -.->|"never"| G
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Scenery never changes the race (BR-15, NFR-47) | identical arena engine-call and snapshot-hash sequences over 10 seeds × 4 modes in `pnpm e2e`, 100 seeds in Task 7.b; 0 guard hits in the scenery modules and `arena.ts` |
| DRV-02 | Frame rate with the journey (NFR-40) | reference MacBook Pro M4 Pro, Chrome headed, 1920x1080, 200 runners, 60 s and 300 s, leader followed and a runner followed: median ≥ 108 fps, 1% low ≥ 86 fps (and NFR-01's 55 and 45) |
| DRV-03 | Bytes and texture (NFR-42, R-011) | 0 image bytes added under `public/`; ≤ 40 KB gzipped of added JavaScript; peak texture ≤ 62 MB |
| DRV-04 | The plan is pure (NFR-43) | 0 differences over 1,000 sampled views; blend 4% ± 0.5%; label hysteresis 0.5% |
| DRV-05 | Tags and camera hold (NFR-45, NFR-46) | 3 seeded races at 60 s: 0 overlapping visible tags, key tags visible in 100% of RACING frames, ≤ 50 tags; followed runner at 35% to 45% in ≥ 95% of frames; pans ≤ 400 ms from their start |
| DRV-06 | Legible over every setting (NFR-44, NFR-49) | text ≥ 4.5:1 on its plate; marks ≥ 3:1 against every scene colour; header label ≥ 18 px, numbers and bar labels ≥ 12 px; 0 clipped new strings at 1280x720 and 1920x1080 in both languages; race area ≥ 75%, band ≤ 10% |
| DRV-07 | The journey reads (NFR-48) | ≥ 4 of 5 viewers name halfway within 3 s with the bar covered; ≥ 4 of 5 point to their runner within 3 s of an overtake |
| DRV-09 | Rights and lead time (BR-19, R-005, R-013) | original art, no publisher card art; 0 images needing a contact sheet before the build |
| DRV-10 | Role line holds (v3; NFR-50 to NFR-54) | NFR-50 = NFR-40's bounds with two-line tags in Task 7.b; dense frame 0 overlaps, tag count reported (v5: measured 21 of 50 at cap 22, accepted by Virgo, AC-FE-17 d); NFR-45 races 0 overlaps and visible tag mean ≥ 85% of Task 6.a's (NFR-52); role text ≥ 12 px and ≥ 4.5:1; 0 role lines in the old language from the second frame after a switch |
| DRV-11 | Track band and scenery (v4; design amendment 2) | band 536 px at 1080p, 5 rows at a 101 px pitch, row 4's baseline at y 880; sky 128 px and strip 192 px; race area ≥ 75% and band ≤ 10% unchanged; dense frame 0 tag overlaps |
| DRV-12 | Toggles only while racing (v4) | VI/EN, sound and fullscreen present in Ready, Countdown, Racing, FinalStretch and Finishing, absent on every other screen and on Verification |
| DRV-13 | No stall at a lead change (v4; proposed, not yet run) | gate in the Task 7.a and 7.b runs on the reference Mac with nothing else running: 200 runners, 60 s, seeds 1 to 3, worst frame < 33 ms in the 500 ms after each lead banner and no run of 3 or more consecutive frames over 33 ms; reported, not gated, in `pnpm e2e` (Q-78) |
| DRV-08 | Cost of change | 0 new dependencies; `package.json` and `pnpm-lock.yaml` unchanged |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is persisted, the follow state and the snapshot field live in memory (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no flow state or decision changes (delta D19, D20); the BPMN and DMN files are analysis models, not a process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server, a static site on GitHub Pages; the one engine change (Q-46) is TypeScript in the browser and sits in the FE lane as in WI-01 to WI-20261210-01 (A-46) | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-20261210-01 (A-46) | `src/engine/types.ts`, `src/engine/game.ts` (one read-only field), `src/arena/**` (new `journey.ts`, `ambient.ts`, `scenery-draw.ts`; `scenery.ts`, `harness.ts` (test params `scenery=0`, `log=1`), `arena.ts`, `tags.ts`, `progress.ts`, `find.ts`, `overlay.ts`, `strings.ts`), `src/styles/**` (scene and mark tokens), `e2e/**`, `docs/delivery/WI-20261211-01/spike/` | AC-FE-01 to AC-FE-20 | G0; WI-20261210-01 and WI-05 merged and this Brief re-checked against both §13 (done 2026-12-16, `recheck-2026-12-16.md`; A-371); Virgo's go after Task 7.a before T-FE-06 to T-FE-08 (Q-56); T-FE-22's `setup.ts` line after WI-20261216-01 (music picker) merges (run-ledger ruling of 2026-12-16) | code, tests, the Task 7.a and 7.b reports, one screenshot per state in §8 in both languages, `audit_project.py` report |
| MO | mobile-principal-agent | not applicable: no native app or store build; phone browsers are WI-05's FE work, and this item adds no phone layout: the journey ships on the one scaled 1280x720 stage like every other screen, and phones move with WI-05's parked phone half (Q-55) | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe, two slices: engine field and journey; marks, find and follow) + engineering:code-review (RV-cr, engine field and `find.ts`) + ui-ux-designer-agent in review mode (RV-ux) + playwright-qa-agent (RV-qa, the e2e specs) | per-slice diffs with break-it passes (trunk). Engine: a setter or shared array on the snapshot, a change to per-step hashes or draw counts, a time read. Journey: `Math.random`, a seed read, a plan that depends on wall time, a prop below the fence, a detail that runs under reduced motion, confetti after a random pick or a stop. Marks and follow: a key tag that hides, a tag overlap with the pointer counted, the follow lost at FINISHED, a find that sends an engine command, a name written through `innerHTML`, a WI-05 phone layout changed. RV-ux checks every §8 state against the design spec | each reviewer PASS; no open S1 or S2; at least three `break-it:` rows per code reviewer | FE | one review envelope per reviewer |
| QA | playwright-qa-agent | TC-01 to TC-21 on the production build served by `vite preview` on this Mac, Chrome at 1280x720 and 1920x1080, both languages; plus the Task 7.b device rows | all TC pass | G3 | run report, JUnit, traces, screenshots |
| DC | technical-writer-agent | `README.md` section "The race as a journey"; dated erratum lines in the WI-20261211-01 design spec for what the build settles | AC-DC-01, AC-DC-02 | G3 | doc diffs, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Crossing time in the snapshot (FR-110, Q-46, ADR-007, A-376, R-003, R-004): (a) `Snapshot.crossedAtMs` holds one entry per lane whenever a race exists: the interpolated crossing time in race ms through `stepsToMs`, or `null`; empty before a race; (b) it is a fresh array per call, so a caller's write changes nothing in the engine; (c) at FINISHED it equals `rankings[].crossedAtMs` for every lane; (d) for 20 seeds, per-step position hashes, places and `drawCounts` are identical to the merge base's; (e) `index.ts` runtime exports stay `createGame` and `validateRegistry`; the time-and-entropy scan of `boundary.test.ts` still finds nothing | `pnpm exec vitest run src/engine/game.test.ts src/engine/boundary.test.ts` |
| AC-FE-02 | Journey plan (FR-90, FR-91, FR-92, FR-98, NFR-43, A-333, A-334, A-372): (a) `planJourney(view, reduced)` is pure and returns the setting pair, blend weight w = smoothstep over 4% centred on 20%, 40%, 60% and 80%, the landmarks in the camera window (0%, 50%, 100%) and the label candidate, from `view.center`; (b) over 1,000 sampled views, equal inputs give equal plans (0 differences) and each blend spans 4% ± 0.5%; (c) moving `center` from 41% back to 38% passes back through the S2-to-S3 blend; (d) the shown label changes only after `center` passes a boundary by more than 0.5% in the direction of travel; (e) layer offsets still come from `TrackScroll` and stay world-fixed through a span ease, as built; the fence moves at parallax 1.0 (A-335) | `pnpm exec vitest run src/arena/journey.test.ts src/arena/scenery.test.ts` |
| AC-FE-03 | Scenery never changes the race (NFR-47, BR-15, BR-16, R-001, R-003, R-004): (a) arena-level: the scenery drawing moves out of `arena.ts` into `src/arena/scenery-draw.ts`; `arena.html` gains test params `scenery=0` (no scenery or ambient drawn, planner not called) and `log=1` (records each engine call the arena makes, `advance` with its `nowMs` and `snapshot`, and a hash of every snapshot it receives: positions, `crossedAtMs`, `top10`, `finishedCount`, winner, places); for each of 10 seeds a 200-runner race at the 30 s preset runs under Playwright's `page.clock` with `freeze=1` (frozen snapshots, so any write into game state throws) four ways, scenery on and `scenery=0`, each with reduced motion emulated on and off, and the four call-and-hash logs are identical; with `FAIR=100` the same runs 100 seeds; (b) a source guard finds in `src/arena/journey.ts`, `ambient.ts`, `scenery.ts` and `scenery-draw.ts` no `Math.random`, `crypto`, `Date.now`, `seed`, no engine command (`advance(`, `snapshot(`, `startRace(`, `restart(`, `stopRace(`, `skipToResults(`) and no import from `src/engine` at all (they receive the view, world positions, wall-clock phase and a `finishWinner` boolean); and in `arena.ts` no `Math.random`, `crypto`, `Date.now` and no engine import other than `src/engine/index.ts`, so the rng and seed stream (`rng.ts`) are unreachable; (c) ambient placement reads world position only; wall-clock phase sets animation only; (d) v3, role line (BR-20): the same call-and-hash logs are identical with role lines on and with the harness param `rolelines=0` (tags name-only), both with scenery on; the guard of (b) also covers `src/arena/tags.ts` (no `Math.random`, `crypto`, `Date.now`, `seed`, engine command or import from `src/engine`) and `src/arena/overlay.ts`, which holds the role lookup (no `Math.random`, `crypto`, `Date.now`, `seed`, engine command, and engine imports of types from `src/engine/index.ts` only), and the role line's text comes from the registry roles the arena already holds, looked up by the snapshot's `roleId`, with no engine call | `pnpm exec vitest run src/arena/journey-guard.test.ts && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| AC-FE-04 | Task 7.a gate (FR-93, FR-94 for 50%, NFR-40, NFR-42, NFR-20, NFR-48 halfway, A-380, A-381): (a) S2, the S2-to-S3 blend, S3, the halfway bridge with its "50%" banner chip (replacing the built 50% chip) and the two settings' moving details (the egret, the sampan) are drawn on the baseline's tags, markers and find, so the gate measures the detail cost its fallback would cut; (b) on the v4 band geometry (T-FE-21 first), `spike/measure-7a.mjs` runs 12 headed 200-runner races on the reference Mac (seeds 1 to 3; 60 s and 300 s; leader followed and `find=5`) and `spike/task-7a-report.md` records median, 1% low, peak texture, tag collisions, key-tag visibility and, per race, the worst frame and the count of frames over 33 ms in the 500 ms after each lead banner and the longest run of consecutive frames over 33 ms, with `Lead frames: PASS` or `FAIL` against DRV-13's proposed gate (v4, Q-78), with `NFR-40: PASS` or `NFR-40: FAIL`; (c) the report records the added gzipped JavaScript against the merge base and 0 added images; (d) it records `NFR-48 halfway: k/5 (Virgo, <date>)` or `NOT RUN (Virgo, <date>)`; (e) T-FE-06 to T-FE-08 wait for Virgo's own go (Q-56); a miss on NFR-40 cuts the measured moving details first, then bakes one layer (ADR-007 fallback order) | `node docs/delivery/WI-20261211-01/spike/measure-7a.mjs && grep -qF -e 'NFR-40: PASS' -e 'NFR-40: FAIL' docs/delivery/WI-20261211-01/spike/task-7a-report.md && grep -qF 'NFR-48 halfway: ' docs/delivery/WI-20261211-01/spike/task-7a-report.md` |
| AC-FE-05 | All five settings (FR-90, FR-91, FR-93, FR-94; design "The five settings", "Landmarks"): (a) S1 to S5 draw with the design's sky, far, strip, tall-prop and fence layers, S4 with its bamboo frame; each blend sweeps the next setting in from the right with a hash-dithered edge; (b) the starting arch at 0% and the finish arch at 100% stand side-on, with HTML board chips "XUẤT PHÁT" / "START" and "ĐÍCH" / "FINISH"; (c) nothing new is drawn on the running surface: below the fence line only the built road, lane lines, dither, 10% lines, start line and checkered finish; (d) a landmark chip under a panel (list, "Nước rút", banner, winner card) is not shown; (e) no image file is added under `public/` | `pnpm exec vitest run src/arena/journey.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts` |
| AC-FE-06 | Ambient details, confetti, reduced motion (FR-95, FR-96, FR-97, BR-16, BR-17, A-336, A-374): (a) one detail anchor per 300 strip-layer scenery px (1,200 px at 1080p), at most 2 instances in view, placed by a hash of world position, animated by wall-clock phase (S1 villagers, S2 egret, S3 sampan, S4 drifting leaves and the wolf, which shows for 2 s of an 8 s render-only wall-clock cycle, S5 the crowd); the S2 and S3 details come with Task 7.a (AC-FE-04 a); (b) confetti plays at the finish arch in world position from the first frame whose snapshot has `winner.method === 'finish'` until Verification; none after a random pick, a stop, or with no crossing; (c) under `prefers-reduced-motion: reduce` layers are still, the track steps by 64 px, pans cut, details take their still poses (the S4 leaves drawn still, not hidden), no confetti; blends and the label still follow position (v6, decision 36) Under reduced motion a blend between two places is a cut, not a wipe: the strip, far and tall-prop layers switch from one setting to the next in one frame at the blend's 0.5 point; the header label rule is unchanged. | `pnpm exec vitest run src/arena/ambient.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts -g "confetti\|reduced"` |
| AC-FE-07 | Header location label (FR-98, FR-112, NFR-44, A-341, A-347): (a) from the start line to Finishing the top bar shows the current setting's name after the status chips, ≥ 18 px at 1080p, white on plate, with a visually hidden "Vị trí:" / "Location:" prefix and no live region; (b) it is absent on Verification, Podium, Results and the other screens; (c) the five labels, `loc_prefix`, `arch_start`, `arch_finish` and `halfway` exist in both languages and a missing key fails `pnpm typecheck` | `pnpm typecheck && pnpm exec vitest run src/arena/strings.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts -g label` |
| AC-FE-08 | Runner number and track tags (FR-99, FR-100, FR-101, FR-104, FR-111, BR-18, A-338, A-355, A-357, A-375, A-377; Q-54; design "Markers on the track"): (a) the runner number is lane + 1, display only, fed to no draw, row, rank or place; (b) the leader's tag shows the crown icon, its number and name, plate ink on the signal fill (Q-54 as recommended), and the leader is drawn at 0.5x unless it is a followed found runner (1.0x); (c) the followed runner's tag shows the triangle icon, its number and name with the white outline, keeps the ground ring, and has a pointer to the figure that still points at it when the tag sits above the head; (d) when the followed runner leads, one tag carries both icons, the number and the name; no second tag or bar label; (e) `layoutTags` counts icons, number and pointer inside the tag box, keeps at most 50 tags and never hides the two key tags; (f) each key tag carries hidden text "Dẫn đầu: người chạy {n}, {p}%" or "Đang theo dõi {n}"; (g) the followed runner keeps three cues that are not colour (the triangle shape, the ground ring, the pointer), and the leader two (the crown shape, rank 1 in the list) (NFR-44, SC 1.4.1) | `pnpm exec vitest run src/arena/tags.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts -g marks` |
| AC-FE-09 | Progress bar (FR-102, FR-103, NFR-44, A-342; design "Footer and bar"): (a) the crown replaces the diamond at the leader's distance, label "[crown] {n} · {p}%" above the bar, and for the combined runner "[crown][triangle] {n} · {p}%" above with none below; (b) the followed runner's triangle with "{n}" below the bar replaces the pin and its name label; (c) both labels are placed by `barLabelLefts` as built (opposite sides when they would read as one; both on the side with room at an end); neither is clipped or over the participant count; (d) a bridge mark at 50% and a flag at 100% sit on the bar, drawn under the runner markers, and the bar's `role="img"` name includes "Nửa đường 50%" and "Đích 100%" | `pnpm exec vitest run src/arena/progress.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts -g bar` |
| AC-FE-10 | Find by number or name (FR-105, FR-106, FR-26 restated, A-339, A-340, A-383; design "Find and follow"; Q-43): (a) `findRunners` matches a query that is only digits of 1 to N, or "Người chạy {n}" or "Runner {n}" after `foldName`, to that runner, in every caller; number matches first, then name prefix matches by rank, at most 10; "201" with 200 runners gives name matches or none; (b) each row shows the idle frame 0 of the sprite at 48 px or the faction placeholder, the name, and "Người chạy {n} · Hạng {r}" / "Runner {n} · Rank {r}"; no rank on the start line; (c) 0 matches shows "Không tìm thấy “{q}”" with `role="status"`; the list is a `listbox` of `option` rows ≥ 44 px; (d) names reach rows only through `textContent` | `pnpm exec vitest run src/arena/find.test.ts && pnpm exec playwright test e2e/arena-find.spec.ts` |
| AC-FE-11 | Persistent follow (FR-107, FR-108, FR-109, FR-26 and FR-27 restated, NFR-46, Q-45, A-373, A-384): (a) selecting a match closes the list and moves the triangle, ring, pointer and "Đang theo dõi {n}" (under the find field, Q-53) to that runner in the next drawn frame; the pan starts when its strip is ready or 250 ms after the selection and ends ≤ 400 ms after it starts, with the runner at 40% (35% to 45%); (b) the runner stays followed until another selection or "Theo dõi dẫn đầu", 30 s later included; `CUT_MS` is gone; (c) "Theo dõi dẫn đầu" is not pressed while a found runner is followed; pressing it follows whoever is first and shows it pressed; on a lead change the crown moves in the same frame and the camera pans (a cut under reduced motion); (d) the follow is kept through FINISHED until Verification; a new race, Race again or New race clears it; (e) selecting sends no engine command, and two runs of one seed, one with selections at set times, give the same places and crossing times (v6, decision 37) "Đếm lại" (countdown restarted with the same seed) keeps the followed runner and its marks; only a new seed (a new race) resets the follow to the leader. | `pnpm exec vitest run src/arena/find.test.ts src/arena/camera.test.ts && pnpm exec playwright test e2e/journey-follow.spec.ts` |
| AC-FE-12 | The followed runner's finish (FR-110, A-348, A-376): (a) within 100 ms of the frame in which the followed runner's `crossedAtMs` becomes non-null, the follow status gains "Về đích thứ {k} · {t} giây" / "Finished {k}{st/nd/rd/th} · {t} s", k by time then lane, t by `results-text.ts` `timeText` (comma decimals in Vietnamese); (b) it stays until Verification; (c) if time runs out first it shows "Chưa về đích" / "Did not finish"; when the runner fills a place by random pick it shows "Hạng {p} · Chọn ngẫu nhiên" / "Place {p} · Picked at random" from the FINISHED frame, reusing the results' `picked` string; (d) the status is a polite live region announced once per change; (e) the shown t equals the time Final results prints for that runner (v6, decision 38) The follow status is 20 px at 1920x1080 (13.33 stage px) with the outcome part in the signal colour; the find rows' sub-line and the bar's count are 14 px at 1080p; the role line stays 12 px. (v6, decision 39) While the leader is followed and running, the follow status reads "[triangle] {n}", then the outcome text once there is one, the same as a found runner. | `pnpm exec vitest run src/arena/follow-status.test.ts && pnpm exec playwright test e2e/journey-follow.spec.ts -g finish` |
| AC-FE-13 | Tags and camera over seeded races (NFR-45, NFR-46): over 3 seeded 200-runner races at the 60 s preset at 1920x1080, once with the leader followed and once with a found runner followed through search: (a) 0 frames with two visible tags overlapping, icons and pointer included; (b) the leader's and the followed runner's tags visible in 100% of RACING frames; (c) at most 50 tags; (d) the followed runner's centre at 35% to 45% of the race-area width in ≥ 95% of frames from 2 s after GO until it is within 10% of the finish; (e) every pan ≤ 400 ms from its start; the visible tag mean is reported against Task 6.a's (RK-27) | `pnpm exec playwright test e2e/journey-tags.spec.ts` |
| AC-FE-14 | Legibility and fit (NFR-44, NFR-49, R-018; 1280x720 is the 1080p layout scaled, design "Layout"): (a) every text-on-plate pair and every mark against every `scene.*` colour meets the design's contrast table (text ≥ 4.5:1; crown, triangle, ring, pointer and the bar's bridge and flag icons ≥ 3:1 by their better side, the "50%" chip text ≥ 4.5:1; the scenery bridge is decoration and not gated, Q-58), computed from the tokens the draw code uses; (b) at 1280x720 and 1920x1080, in both languages, on the start line, Countdown, Racing, FinalStretch and Finishing: 0 clipped strings among this item's new text, numbers and bar labels ≥ 12 px, the header label ≥ 18 px; (c) with the find list closed (Q-52), race area ≥ 75% and band ≤ 10% (R-018) still hold, and `e2e/race-layout.spec.ts` passes | `pnpm exec vitest run src/arena/journey-contrast.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts e2e/race-layout.spec.ts` |
| AC-FE-15 | Task 7.b, build and seams (NFR-40, NFR-50, NFR-42, NFR-48, R-004, R-015, R-016, DRV-08): (a) the fairness spec passes with `FAIR=100`; `measure-7a.mjs --full` re-runs the 12 races with all five settings and Stories 7.2 to 7.6 (two-line tags on, v3, NFR-50: the NFR-40 bounds; v4 band geometry; the lead-change frame line of AC-FE-04 b), a found runner followed through the product's search as well as the leader, and `spike/task-7b-report.md` records NFR-40, NFR-42 and the NFR-48 results (halfway and overtake, `k/5 (Virgo, <date>)` or `NOT RUN (Virgo, <date>)`); (b) `package.json` and `pnpm-lock.yaml` unchanged; no file added under `public/`; added gzipped JavaScript ≤ 40 KB against the merge base; (c) withdrawn in v2 (D-01: no phone classes exist; the journey ships on the one scaled 1280x720 stage); (d) `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm e2e` and `audit_project.py` exit 0; (e) the AC needs `NFR-40: PASS` in the Task 7.b report: on a FAIL the FE lane returns NEEDS-DECISION to Virgo with ADR-007's cut order (cut moving details, then bake one far layer within NFR-42's 6 MB, then Q-42 images by a new Brief version), and G4 waits for his ruling | `FAIR=100 pnpm exec playwright test e2e/journey-fairness.spec.ts && node docs/delivery/WI-20261211-01/spike/measure-7a.mjs --full && grep -qF 'NFR-40: PASS' docs/delivery/WI-20261211-01/spike/task-7b-report.md && git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts && pnpm e2e` |
| AC-FE-16 | Role line content (v3; FR-113, FR-114, FR-115, FR-119, BR-20, BR-21, BR-22, NFR-53, NFR-54; Q-63, Q-66, A-420, A-422): (a) a tag with its role line shows the participant name on line 1 (with the key tags' icons and number, AC-FE-08) and on line 2 the role's registry name for the UI language, `name_vi` or `name_en` of the 195-role registry entry whose id is the participant's `roleId`, 12 px at 1920x1080; nothing is added to the registry text; (b) the role name is cut at the cap of Q-66 (22 code points as recommended) of its NFC string, trailing spaces trimmed, then "…", by `tagText`'s rule; (c) after a language switch in RACING every shown role line is in the new language from the second frame; participant names are unchanged; (d) the role line carries the UI language's `lang`, the name keeps `lang="vi"`, and the tag's accessible text is "{name}, {role}", after the key tags' existing hidden prefixes; (e) neither the find list nor the ranked list shows a role; (f) R-002: no role line in either language contains "official" or "chính thức" (checked over all 195 registry names and over the rendered tags), and WI-10-01 FE-25 e's copy check in `seam.test.ts` still passes; (g) BR-22 and FR-113's states: on the start line, in START_COUNTDOWN, RACING, FinalStretch and Finishing, every tag that carries a role line by AC-FE-17 (a) (the first 10 names listed and the followed runner before GO; the key tags and ranks 1 to 10 from GO) shows a role equal to the role the Reveal card showed for that participant (same `roleId`, same language) | `pnpm exec vitest run src/arena/tags.test.ts src/arena/strings.test.ts src/app/seam.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts -g role` |
| AC-FE-17 | Role line layout, coverage and contrast (v3; FR-116, FR-117, FR-118, NFR-51, NFR-52, NFR-53; Q-65, A-421, A-423): (a) the role line shows on the leader's and the followed runner's tags always and on plain tags of ranks 1 to 10 (Q-65 as recommended); on the start line and in START_COUNTDOWN, before ranks exist, on the first 10 names listed (lanes 0 to 9, the order of row 24's "names only before start" list) plus the followed runner (A-427); other plain tags are name-only; any rank-driven show or hide of a role line holds for 2,000 ms after that tag's last rank-driven change, entering and leaving alike, so rank moves change a tag's height at most once per 2 s (A-426); the collision ladder of (b) is not held and is measured by (d); (b) a plain tag with a role line that collides first drops its role line, then takes the 12 px small size (never with a role line), then hides; key tags keep both lines and never hide; (c) `layoutTags` uses the height of the lines shown (41 px two-line, 27 px one-line at 1080p) for collisions, the list-avoid rule and FR-111's icons and pointer; `TAG_CAP` stays 50; (d) dense pack, a Brief-level target to verify (on the built band the design's 48 of 50 was measured, not rendered, at cap 18; on the v4 O1 band the design renders 50 of 50, also at cap 18): on the design's dense frame (the S2 pack at 30%, 92 runners drawn, seed 20261210, 60 s, 1920x1080, longest role names dealt first) 0 overlapping visible tags, and the number of tags shown is reported (v5, decision 35: the shipped layout shows 21 of 50 at cap 22 and at cap 18, 24 with no role line; the 48-of-50 target is withdrawn); the cap is 22 code points (Virgo, "Restore cap 22", 2026-12-18), so A-421's fall-back to 18 no longer applies; (e) in NFR-45's 3 seeded races: 0 overlapping visible tags, role lines included; the key tags' two-line tags visible in 100% of RACING frames; the visible tag mean ≥ 85% of Task 6.a's option D mean for the same preset, seed and follow mode, and the share of tags with a role line reported (NFR-52); no tag has more than one rank-driven role-line change in any 2 s window (collision-ladder drops are excluded here and measured by (d)); (f) contrast: role text #C9C3EE on the 92% plate ≥ 4.5:1 (design 7.18:1 worst over S1 to S5 and the track) and plate on the gold tag ≥ 4.5:1 (10.44:1), computed from the tokens; every role line ≥ 12 px and 0 clipped other than by the cap's "…" at 1280x720 and 1920x1080 in both languages | `pnpm exec vitest run src/arena/tags.test.ts src/arena/journey-contrast.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts` |
| AC-FE-18 | Track band and scenery proportions (v4; design spec v5 amendment 2, option O1; Q-70, Q-71, A-430 to A-434): (a) `draw.ts` `baselineY` is (476 + 101 × row) × H / 1080, so row 4 stays at y 880 at 1080p, and `laneOffset` steps 8.9 px (±31.1 px at 1080p, 11 × 101 / 125); `ROWS` 5 and the 0.5x and 1.0x scales unchanged; (b) `scenery-draw.ts` `SKY_END` is 200 px at 1080p, `TRACK_TOP` = `baselineY(0)` − 84 px at 1080p (476 − 84 = 392 px), `ROW_PITCH` 101 px at 1080p, `FENCE_TOP` keeps its rule; the strip fractions are unchanged and grow with the 192 px strip; (c) the 10% chips (`.ar-markers`, `arena.css`) sit at a fixed offset above `TRACK_TOP`, derived from it, not a fixed y: about 148 stage px (222 px at 1080p) against a track top of 261.3 stage px (392 px), as the design gives them; (d) the race area box, the top bar, the bottom band and the bar do not move: `e2e/race-layout.spec.ts` passes unchanged, race area ≥ 75%, band ≤ 10%; (e) on the dense frame 0 tag overlaps and the figure pairs over 20% overlap are reported, not gated (Q-72); (f) the AC-FE-03 call-and-hash logs are unchanged by the geometry (row y never feeds the engine) | `pnpm exec vitest run src/arena/draw.test.ts src/arena/journey.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts e2e/race-layout.spec.ts e2e/journey-fairness.spec.ts` |
| AC-FE-19 | Top-bar toggles only while racing (v4; Virgo 2026-12-16 "only show when racing", "All top-bar buttons"; Q-73 to Q-76, A-440 to A-444): (a) the VI/EN pair, the sound toggle and the fullscreen toggle are in the DOM and visible only on the race screen in Ready, START_COUNTDOWN, Racing, FinalStretch and Finishing; they are absent on Rules, Setup (Assembly), Reveal, Verification, the Podium, Results and Cancelled; `ctx.placeToggles` is called only by `screens/arena.ts`, and the arena hides the group when Verification shows; (b) the language, the sound state and fullscreen keep their state when the toggles disappear and reappear: the language chosen in the race stays for later screens and the next race (in memory, R-016), the mute state carries over to Verification, the Podium and Results (R-023, Q-73), and leaving fullscreen with Escape still works anywhere; (c) a page load starts in the default language with sound on, as built; (d) the specs that reached the toggles from Setup or Rules (`e2e/app-setup.spec.ts` TC-23, `app-language.spec.ts`, `app-qa.spec.ts`, `audio-flow.spec.ts`, `audio-unlock.spec.ts`) reach them on the start line instead, and a new check walks every screen and asserts presence or absence; (e) the audio unlock is unaffected: the first gesture on any screen still creates the context | `pnpm exec playwright test e2e/toggles-race-only.spec.ts e2e/app-setup.spec.ts e2e/app-language.spec.ts e2e/app-qa.spec.ts e2e/audio-flow.spec.ts e2e/audio-unlock.spec.ts` |
| AC-FE-20 | Frame-time guard around lead changes (v4; Virgo 2026-12-16 "the screen is so lagging when change the lead"; profile on `267ef30` not reproduced; Q-77, A-445 to A-448): (a) the arena's `PerfRecorder` keeps every frame time in the 500 ms after each lead banner and publishes them in `window.__arenaPerf` as `leadWindows` (banner time, worst frame, frames over 33 ms); (b) `e2e/lead-frames.spec.ts` runs `arena.html` with 200 runners at the 60 s preset, seeds 1 to 3, in `pnpm e2e` and REPORTS each window's worst frame and the longest run of frames over 33 ms (written to the run report, not asserted), because the loaded development Mac is flaky; (b2) the GATE is in the Task 7.a and 7.b runs on the reference Mac with nothing else running, as for NFR-40: worst frame < 33 ms in the 500 ms after each lead banner and no run of 3 or more consecutive frames over 33 ms (proposed figures, not yet run, A-446, Q-78); (c) no code path is changed to make it pass: if it fails, the lane returns NEEDS-DECISION with the trace, and a fix is a new Brief version | `pnpm exec vitest run src/arena/perf.test.ts && pnpm exec playwright test e2e/lead-frames.spec.ts && grep -qF -e 'Lead frames: PASS' -e 'Lead frames: FAIL' docs/delivery/WI-20261211-01/spike/task-7a-report.md` |
| AC-DC-01 | `README.md` gains "The race as a journey": the five places and what moves them (the camera's course position, never time), the marks, find by number, persistent follow and "Theo dõi dẫn đầu", reduced motion, and that scenery never changes the race; nothing calls a role official | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -qx '## The race as a journey' README.md && test "$(grep -ci official README.md)" = "$(grep -ci unofficial README.md)"` |
| AC-DC-02 | `design/wi-20261211-01/design-spec.md` gains dated erratum lines only, for what the build settles (measured frame cost, anything moved by the re-check) | `git diff --numstat main -- docs/discovery/werewolf-chase/design/wi-20261211-01/design-spec.md \| awk '{d+=$2} END{exit d>0}'` (0 deleted lines; passes when unchanged) |

**Tasks:**

Build order. The A-371 rule decides when work starts and merges (§1 Order). T-FE-01 to T-FE-03 prove the engine field and fairness before any new drawing. T-FE-05 ends with Virgo's go, recorded by the orchestrator; while it is awaited the lane works T-FE-09 to T-FE-14, and T-FE-06 to T-FE-08 start only after the go (Q-56). The table lists the tasks in that order. T-FE-21 and T-FE-23 (v4) build right after T-FE-04, so T-FE-05 measures the v4 band and the lead-change windows; T-FE-22 (v4) waits for WI-20261216-01 to merge, then builds after T-FE-14. T-FE-19 (v3) builds right after T-FE-10 and T-FE-20 right after T-FE-15 (Q-62). T-DC-01 and T-DC-02 run after G3. Each task commits on its own with its ID. Where a task replaces built behaviour, it amends that behaviour's WI-20261210-01 test in the same commit (A-382, §11).

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `src/engine/types.ts` (`crossedAtMs` on `Snapshot`), `src/engine/game.ts` `snapshot()`, `game.test.ts`, `boundary.test.ts` | `pnpm exec vitest run src/engine/game.test.ts src/engine/boundary.test.ts` |
| T-FE-02 | FE | AC-FE-02 | new `src/arena/journey.ts` (`planJourney`, settings table, label hysteresis), `journey.test.ts`; `scenery.ts` fence to parallax 1.0, `scenery.test.ts` | `pnpm exec vitest run src/arena/journey.test.ts src/arena/scenery.test.ts` |
| T-FE-03 | FE | AC-FE-03 | move `drawScenery` from `arena.ts` into new `src/arena/scenery-draw.ts` (no behaviour change), new `src/arena/ambient.ts` (placement), `harness.ts` params `scenery=0` and `log=1`, new `src/arena/journey-guard.test.ts`, new `e2e/journey-fairness.spec.ts` | `pnpm exec vitest run src/arena/journey-guard.test.ts && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| T-FE-04 | FE | AC-FE-04 | `scenery-draw.ts` (S2, S3, blend, bridge) and the egret and sampan in `ambient.ts`, `overlay.ts` bridge banner chip replacing the 50% chip, `src/styles/tokens.css` `scene.s2`, `scene.s3`, `scene.bridge`, new `e2e/journey-scenery.spec.ts` with its 7.a cases | `pnpm exec vitest run src/arena/ambient.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts -g 7a && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| T-FE-21 | FE | AC-FE-18 | v4 re-base of the T-FE-03 and T-FE-04 geometry on design O1: `draw.ts` `baselineY` and `laneOffset`, `draw.test.ts`; `scenery-draw.ts` `SKY_END`, `TRACK_TOP`, `FENCE_TOP`, `ROW_PITCH`; `arena.css:512` `.ar-markers` top from `TRACK_TOP`; re-run the 7a cases and the fairness spec | `pnpm exec vitest run src/arena/draw.test.ts src/arena/journey.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts e2e/race-layout.spec.ts e2e/journey-fairness.spec.ts` |
| T-FE-23 | FE | AC-FE-20 | `src/arena/perf.ts` `leadWindows`, `perf.test.ts`, `harness.ts` publishes it, new `e2e/lead-frames.spec.ts` (reports only); the lead-change line and gate in `measure-7a.mjs` (run by T-FE-05) | `pnpm exec vitest run src/arena/perf.test.ts && pnpm exec playwright test e2e/lead-frames.spec.ts` |
| T-FE-05 | FE | AC-FE-04 | new `docs/delivery/WI-20261211-01/spike/measure-7a.mjs` (from `measure-6a.mjs`), `task-7a-report.md`; then Virgo's go is awaited for T-FE-06 to T-FE-08 | `node docs/delivery/WI-20261211-01/spike/measure-7a.mjs && grep -qF -e 'NFR-40: PASS' -e 'NFR-40: FAIL' docs/delivery/WI-20261211-01/spike/task-7a-report.md && grep -qF 'NFR-48 halfway: ' docs/delivery/WI-20261211-01/spike/task-7a-report.md` |
| T-FE-09 | FE | AC-FE-07 | location label in `overlay.ts` top bar, `src/arena/strings.ts` keys, `strings.test.ts`, new `e2e/journey-chrome.spec.ts` label cases | `pnpm typecheck && pnpm exec vitest run src/arena/strings.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts -g label` |
| T-FE-10 | FE | AC-FE-08 | runner number, tag kinds `leader`, `followed`, `both`, icons and pointer in `tags.ts` and `overlay.ts`, `tags.test.ts`, new `e2e/journey-tags.spec.ts` marks cases | `pnpm exec vitest run src/arena/tags.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts -g marks` |
| T-FE-19 | FE | AC-FE-16, AC-FE-17 (a) to (c) | v3, Story 7.6 with Story 7.2 (Q-62): `tags.ts` two-line box, role-line ladder and coverage rule, `roleText` cap; `overlay.ts` tag rendering of line 2 from the arena's registry roles by `roleId`, `lang` per line, "{name}, {role}" accessible text, re-render on language switch; tokens for the role line; `harness.ts` param `rolelines=0`; `tags.test.ts`, the role cases of `journey-tags.spec.ts`, the R-002 check over the 195 registry names | `pnpm exec vitest run src/arena/tags.test.ts src/arena/strings.test.ts src/app/seam.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts -g role` |
| T-FE-11 | FE | AC-FE-09 | `progress.ts` (crown, followed label, bridge, flag, accessible name), `drawBar` in `arena.ts`, `overlay.ts` `placeBarLabels` keeping the per-text width cache `labelWidth` (RV-FE2-05), `progress.test.ts`, bar cases of `journey-chrome.spec.ts` | `pnpm exec vitest run src/arena/progress.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts -g bar` |
| T-FE-12 | FE | AC-FE-10 | `find.ts` `findRunners` number matching, `overlay.ts` `showOptions` rows (sprite, number, rank), `find.test.ts`, `e2e/arena-find.spec.ts` | `pnpm exec vitest run src/arena/find.test.ts && pnpm exec playwright test e2e/arena-find.spec.ts` |
| T-FE-13 | FE | AC-FE-11 | `find.ts` `FindCut` becomes a persistent follow (no `CUT_MS`), the cut notice's countdown and `find_selected` notice in `overlay.ts` replaced by the follow status, the FINISHED hold in `arena.ts`, follow status line and `following` key, `camera.test.ts`, new `e2e/journey-follow.spec.ts` | `pnpm exec vitest run src/arena/find.test.ts src/arena/camera.test.ts && pnpm exec playwright test e2e/journey-follow.spec.ts -g follow` |
| T-FE-14 | FE | AC-FE-12 | new `src/arena/follow-status.ts` (order k, `timeText`, DNF and picked wording), `follow-status.test.ts`, finish cases of `journey-follow.spec.ts` | `pnpm exec vitest run src/arena/follow-status.test.ts && pnpm exec playwright test e2e/journey-follow.spec.ts -g finish` |
| T-FE-22 | FE | AC-FE-19 | `ctx.placeToggles` removed from `screens/rules.ts:50`, `setup.ts:252` (only after WI-20261216-01, the music picker, merges; then rebase, per the run-ledger ruling), `reveal.ts:241`, `podium.ts:173`, `results.ts:65`, `cancelled.ts:61`; `screens/arena.ts:157` keeps it and hides the group on Verification; `context.ts` and `shell.ts` keep the state; the five specs of AC-FE-19 (d) and new `e2e/toggles-race-only.spec.ts` | `pnpm exec playwright test e2e/toggles-race-only.spec.ts e2e/app-setup.spec.ts e2e/app-language.spec.ts e2e/app-qa.spec.ts e2e/audio-flow.spec.ts e2e/audio-unlock.spec.ts` |
| T-FE-06 | FE | AC-FE-05 | `scenery-draw.ts`: S1, the starting arch, the S1-to-S2 blend; tokens `scene.s1`, `scene.landmark.*`; arch chips in `overlay.ts` | `pnpm exec playwright test e2e/journey-scenery.spec.ts -g "s1\|arch"` |
| T-FE-07 | FE | AC-FE-05 | `scenery-draw.ts`: S4 with the bamboo frame, S5, the finish arch, the S3-to-S4 and S4-to-S5 blends; tokens `scene.s4`, `scene.s5`; panel-over-chip rule | `pnpm exec vitest run src/arena/journey.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts` |
| T-FE-08 | FE | AC-FE-06 | `ambient.ts` S1, S4 and S5 details, the wolf's cycle, still poses, confetti at the arch, their drawing in `scenery-draw.ts`, `ambient.test.ts`, the confetti and reduced-motion cases of `journey-scenery.spec.ts` | `pnpm exec vitest run src/arena/ambient.test.ts && pnpm exec playwright test e2e/journey-scenery.spec.ts -g "confetti\|reduced" && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| T-FE-15 | FE | AC-FE-13 | the seeded-race cases of `e2e/journey-tags.spec.ts` (frame sampler as in WI-20261210-01's specs) | `pnpm exec playwright test e2e/journey-tags.spec.ts` |
| T-FE-20 | FE | AC-FE-17 (d) to (f), AC-FE-03 (d) | v3: the dense-pack case and the role-line counts of `journey-tags.spec.ts`, the role-line rows of `journey-contrast.test.ts`, the `rolelines=0` runs of `journey-fairness.spec.ts`, `tags.ts` and `overlay.ts` in the guard of `journey-guard.test.ts` | `pnpm exec vitest run src/arena/tags.test.ts src/arena/journey-contrast.test.ts src/arena/journey-guard.test.ts && pnpm exec playwright test e2e/journey-tags.spec.ts e2e/journey-fairness.spec.ts` |
| T-FE-16 | FE | AC-FE-14 | new `src/arena/journey-contrast.test.ts`, the fit cases of `journey-chrome.spec.ts` | `pnpm exec vitest run src/arena/journey-contrast.test.ts && pnpm exec playwright test e2e/journey-chrome.spec.ts e2e/race-layout.spec.ts` |
| T-FE-17 | FE | AC-FE-15 | `measure-7a.mjs --full`, `task-7b-report.md`, the 100-seed fairness run, new `e2e/journey-budget.spec.ts` (Node-side: no `public/` additions, gzipped JS against the recorded merge-base figure) | `node docs/delivery/WI-20261211-01/spike/measure-7a.mjs --full && grep -qF 'NFR-40: PASS' docs/delivery/WI-20261211-01/spike/task-7b-report.md && FAIR=100 pnpm exec playwright test e2e/journey-fairness.spec.ts && pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts` |
| T-FE-18 | FE | AC-FE-15 | the whole suite | `git diff --exit-code main -- package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |
| T-DC-01 | DC | AC-DC-01 | `README.md` section "The race as a journey" | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -qx '## The race as a journey' README.md` |
| T-DC-02 | DC | AC-DC-02 | erratum lines in `docs/discovery/werewolf-chase/design/wi-20261211-01/design-spec.md` | `git diff --numstat main -- docs/discovery/werewolf-chase/design/wi-20261211-01/design-spec.md \| awk '{d+=$2} END{exit d>0}'` |

## 6. Data delta

**Migration intent:** none: nothing is stored. The snapshot field is computed per call; the follow state and the journey plan live in memory for one race (R-016).

```dbml
// In memory only. Engine snapshot gains one read-only field (ADR-007, XT-1).
Table snapshot_crossed_at {
  lane int [pk, note: '0 to N-1; runner number is lane + 1 (BR-18)']
  crossed_at_ms double [note: 'interpolated crossing time in race ms via stepsToMs; null until crossed; a fresh copy per snapshot() call']
}

// Arena side, pure per frame (AC-FE-02)
Table journey_plan {
  setting_a varchar [not null, note: 'S1 to S5 at view.center']
  setting_b varchar [not null, note: 'the next setting inside a blend, else equal to setting_a']
  blend_w double [not null, note: '0 to 1, smoothstep over 4% centred on 20/40/60/80%']
  landmarks varchar [note: 'start_arch | bridge | finish_arch within the camera window']
  label_candidate varchar [not null, note: 'loc_s1 to loc_s5; the shown label adds 0.5% hysteresis in the caller']
}

// Arena side, one per race
Table follow_state {
  mode varchar [not null, note: 'leader | runner']
  lane int [note: 'followed lane when mode = runner']
  selected_at double [note: 'performance.now() of the selection; the pan waits for the strip, at most 250 ms']
}
```

### Process delta

not applicable

## 7. API sketch

Modules, not HTTP: Method = function, Path = module, Errors = how a failure shows.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `snapshot().crossedAtMs` (new field) | `src/engine/types.ts`, `game.ts`, exported through `src/engine/index.ts` | - | `(number \| null)[]` by lane; `[]` before a race | none; read-only copy |
| `planJourney(view, reduced)` | `src/arena/journey.ts` (pure) | camera `View`, reduced flag | the journey plan of §6 | none |
| `shownLabel(prev, center, direction)` | `src/arena/journey.ts` | previous label, centre, travel direction | label key with 0.5% hysteresis | none |
| `ambientAt(worldX, phaseMs, reduced)` | `src/arena/ambient.ts` | world position, wall-clock phase | detail kind, pose, offset | none |
| `findRunners(query, participants, ranked?)` | `src/arena/find.ts`, exported by `src/arena/index.ts` (signature unchanged) | query, participants, rank order | number matches first, then name matches, at most 10 | none; out-of-range numbers fall back to names |
| `FollowState.select(lane)`, `.followLeader()`, `.followed(leader)` | `src/arena/find.ts` (replaces `FindCut`'s cut) | lane | the followed lane each frame | none; cleared by a new race |
| `followStatus(snap, lane, lang)` | `src/arena/follow-status.ts` (pure) | snapshot, followed lane, language | "Đang theo dõi {n}" plus the finish, DNF or "Hạng {p} · Chọn ngẫu nhiên" text | none |

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/wi-20261211-01/design-spec.md` version 3, direction A "Đường làng" (accepted by Virgo at P3 on 2026-12-16, Q-50), sections "Screens and states", "Layout", "The five settings", "Blend, layers and the label", "Landmarks", "Markers on the track", "Footer and bar", "Follow status", "Find and follow", "Strings", "Tokens", "Accessibility", with `boards/` and `measures.json`. Binding for the FE lane (P3 decided, decision 2); an erratum that moves an AC is a new Brief version (A-389). The design's departures from the delta: A-355 plate glyphs on the gold leader tag and A-357 SVG crown and triangle icons for the ♛ and ▲ of FR-99, FR-100 and FR-102 (both Q-54, decision 7); A-360 follow status under the find field (Q-53, decision 12). This Brief's: A-374 confetti starts at the first snapshot with a `finish` winner, where the design's Landmarks table says the first FINISHED frame (the delta wins); Design specifics carried into the ACs: S4's landmark is the bamboo frame; one detail anchor per 1,200 px at 1080p, at most 2 in view (Q-51); the wolf shows for 2 s of an 8 s render-only wall-clock cycle; under reduced motion the S4 leaves are drawn still, not hidden; S5's moving detail is the crowd; the combined bar label is "[crown][triangle] {n} · {p}%"; a randomly filled place reads "Hạng {p} · Chọn ngẫu nhiên" / "Place {p} · Picked at random". An erratum that changes an AC means a new Brief version. Only the race screen changes; Rules, Setup, Reveal, Verification, Podium, Results, Cancelled and the stop dialog are unchanged. **v3 of this Brief:** the binding design is versions 3 and 4: version 4 adds the section "Role line on tags" (A-410 to A-417, Q-63, Q-64) with its `dense-1920-vi` board and `*-nameonly` and `rolecap10` rows in `measures.json`; that section binds AC-FE-16 and AC-FE-17 as reconciled by decisions 19 and 20. **v4 of this Brief:** the design is at version 5; amendment 2, "Track band and scenery proportions" (A-430 to A-434, Q-70 to Q-72, boards `band-*`), binds AC-FE-18 once Virgo answers decision 25. The binding design is versions 3 to 5.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Race screen, Ready and Countdown | scenery is code-drawn, nothing loads; runners show faction placeholders until strips load (built) | not reachable: a race has at least 1 runner | WebGL failure caught on Setup (built) | S1 and the starting arch; label "Quảng trường làng"; no crown or leader label; find offered, rows without rank |
| Race screen, Racing | as Ready | empty find field shows no list | find with no match: "Không tìm thấy “{q}”" | settings by course position with blends; crown and triangle tags, pointer, ring; bar with crown, triangle, bridge, flag; header label |
| Role line on tags (v3) | - | a tag at the small size, or a plain tag outside ranks 1 to 10, has no role line | a crowded plain tag drops its role line, then shrinks, then hides | from the start line to Finishing: line 2 under the name on the first 10 names and the followed runner before GO, then on the key tags and ranks 1 to 10, the registry role in the UI language, cut at the cap with "…"; a language switch rewrites it from the second frame |
| Track band (v4) | - | - | - | 5 rows in a 536 px band at 1080p; sky 128 px and strip 192 px carry the settings; the race area and bottom band are where they were |
| Top-bar toggles (v4) | - | absent on Rules, Setup, Reveal, Verification, the Podium, Results and Cancelled | - | VI/EN, sound and fullscreen in the race screen's top bar from the start line to Finishing; their state carries over to the screens without them |
| Race screen, FinalStretch | as Racing | as Racing | as Racing | built "Nước rút" panel over sky and strip; top-bar clock hidden (built); label kept; panels win over landmark chips |
| Race screen, Finishing | as Racing | no crossing yet: no confetti, no finish text | a stop confirmed in the deciding step is discarded (built) | finish arch; confetti after a real crossing; the followed runner's "Về đích thứ {k} · {t} giây" in the follow status |
| Time ran out, nobody across | - | no confetti (BR-17) | - | the followed runner shows "Chưa về đích", or "Hạng {p} · Chọn ngẫu nhiên" for a random pick; Verification as built |
| Find list | - | 0 matches: one status line | out of range ("201" of 200): names only, or the 0-match line | 1 match: the row alone, Enter follows; many: "{k} người khớp. Chọn một:", up to 10 rows, number match first |
| Follow modes | the pan waits for the run strip, at most 250 ms (built) | - | - | leader followed: "Theo dõi dẫn đầu" pressed, combined tag when it is the leader; found runner followed: not pressed, "Đang theo dõi {n}", 1.0x, ring, pointer, until changed |
| Reduced motion | - | - | - | layers still, track stepped, pans cut, frame 0, details still, no confetti; blends and label follow position |

## 9. Test cases

TC-01 covers: AC-FE-01

```gherkin
Scenario: Crossing time in the snapshot changes nothing
  Given 20 seeds and 200 runners at the 30 s preset
  When each race runs at fixed nowMs steps
  Then snapshot().crossedAtMs has one entry per lane, null until that runner crosses
  And at FINISHED it equals rankings[].crossedAtMs for every lane
  And per-step position hashes, places and draw counts equal the merge base's
  And writing to the returned array changes nothing in the next snapshot
```

TC-02 covers: AC-FE-02

```gherkin
Scenario: The journey follows the camera's subject, not time
  Given a seeded 200-runner race, the leader at 41% and runner 148 at 38%
  When the host selects runner 148
  Then during the pan the plan passes through the S2-to-S3 blend into S2
  And the header reads "Cánh đồng lúa" once the camera centre is below 39.5%
  And over 1,000 sampled views equal inputs give equal plans
```

TC-03 covers: AC-FE-03

```gherkin
Scenario: Scenery never changes the race
  Given 10 seeds and 200 runners at the 30 s preset in arena.html with log=1 and freeze=1, under Playwright's fake clock
  When each race runs with scenery on and with scenery=0, each with reduced motion emulated on and off
  Then the arena's engine calls, with their nowMs, and the hashes of every snapshot it receives are identical in the four runs
  And the scenery modules import nothing from src/engine and hold no Math.random, crypto, Date.now, seed or engine command
  And arena.ts holds no Math.random, crypto or Date.now and imports only src/engine/index.ts from the engine
```

TC-04 covers: AC-FE-04

```gherkin
Scenario: First scenery pass gate
  Given S2, the S2-to-S3 blend, S3 and the halfway bridge drawn on the baseline tags, and 200 runners
  When the 12 Task 7.a races run on the reference Mac, leader followed and find=5
  Then the report states NFR-40 as PASS or FAIL with median, 1% low and peak texture per race
  And it records the added gzipped JavaScript, 0 added images, tag collisions and key-tag visibility
  And it records the halfway viewer test with Virgo's name
  And no S1, S4 or S5 task starts before Virgo's go
```

TC-05 covers: AC-FE-05, AC-FE-07

```gherkin
Scenario Outline: Header label and setting by position
  Given the camera centre at <pos>
  Then the setting drawn is <s> and the header shows "<vi>" in Vietnamese and "<en>" in English
  Examples:
    | pos | s  | vi                | en               |
    | 5%  | S1 | Quảng trường làng | Village square   |
    | 30% | S2 | Cánh đồng lúa     | Rice fields      |
    | 50% | S3 | Bờ sông           | Riverside        |
    | 70% | S4 | Rừng tre          | Bamboo grove     |
    | 95% | S5 | Lễ hội đèn lồng   | Lantern festival |
```

TC-06 covers: AC-FE-05

```gherkin
Scenario: Landmarks and a quiet running surface
  Given the camera window holds 0%, then 50%, then 100% of the track
  Then the starting arch, the bridge with its "50%" banner, and the finish arch over the checkered line show in turn
  And nothing new is drawn below the fence line
  And no file is added under public/
```

TC-07 covers: AC-FE-06

```gherkin
Scenario: Confetti only at a real finish, nothing moving under reduced motion
  Given a race whose first place is a crossing, with the leader followed
  Then confetti plays at the finish arch from the first snapshot with a finish winner until Verification
  And given a race where time ran out with nobody across, or a stopped race, no confetti shows
  And given prefers-reduced-motion is reduce, layers are still, details are still, and no confetti shows
```

TC-08 covers: AC-FE-08, AC-FE-13

```gherkin
Scenario: The leader and the followed runner are unmistakable
  Given runner 169 leads and runner 148 is followed
  Then 169's tag shows the crown icon, "169" and its name on the gold tag, and its hidden text names the leader
  And 148's tag shows the triangle icon and "148", the ground ring is under 148's feet, and a pointer joins the tag to the figure
  And given the followed runner leads, exactly one tag carries both icons, the number and the name
  And over 3 seeded races no two visible tags overlap, the key tags show in every RACING frame, and at most 50 tags show
```

TC-09 covers: AC-FE-09

```gherkin
Scenario: Bar markers and landmarks
  Given the leader at 15% and the followed runner at 15% of the bar
  Then the crown label "169 · 15%" is above the bar and the triangle label "148" below, on opposite sides of their markers
  And neither label is clipped or over the participant count
  And the bridge sits at 50% and the flag at 100%, and the bar's accessible name includes "Nửa đường 50%" and "Đích 100%"
```

TC-10 covers: AC-FE-10

```gherkin
Scenario Outline: Find by number or name
  Given 200 runners, runner 148 named "Lan Anh"
  When the host types "<q>"
  Then <result>
  Examples:
    | q              | result                                    |
    | 148            | runner 148 is listed first                |
    | Người chạy 148 | runner 148 is listed first                |
    | nguoi chay 148 | runner 148 is listed first                |
    | Runner 148     | runner 148 is listed first                |
    | lan a          | runner 148 is among the name matches      |
    | 201            | only names starting "201", or "not found" |
```

TC-11 covers: AC-FE-10

```gherkin
Scenario: Match rows
  Given RACING and several matches
  Then each row shows the sprite or faction placeholder, the name, "Người chạy {n} · Hạng {r}"
  And on the start line no rank shows
  And with no match one status line reads "Không tìm thấy “{q}”"
```

TC-12 covers: AC-FE-11, AC-FE-13

```gherkin
Scenario: A found runner stays followed
  Given RACING, following the leader
  When the host selects runner 148
  Then in the next drawn frame 148 has the triangle, the ring and the pointer, and "Đang theo dõi 148" shows
  And the pan ends within 400 ms of its start with 148 at 35% to 45% of the width
  And "Theo dõi dẫn đầu" is not pressed, and 148 is still followed 30 s later and through Finishing
  When the host presses "Theo dõi dẫn đầu"
  Then the button is pressed, the camera follows whoever is first, and on a lead change the crown moves in the same frame
  And a second run of the same seed without selections gives the same places and crossing times
```

TC-13 covers: AC-FE-12

```gherkin
Scenario: The followed runner's finish
  Given runner 148 followed
  When 148 crosses as the 37th runner at 52.40 s
  Then "Về đích thứ 37 · 52,40 giây" shows in the follow status within 100 ms and stays until Verification
  And Final results shows the same time for 148
  And given time runs out before 148 crosses, "Chưa về đích" shows, or "Hạng 2 · Chọn ngẫu nhiên" if 148 fills place 2 by random pick
```

TC-14 covers: AC-FE-14

```gherkin
Scenario: Legible and unclipped over every setting
  Given 1280x720 and 1920x1080 in both languages, from the start line to Finishing, in each of the five settings
  Then no new string is clipped, numbers and bar labels are at least 12 px and the header label at least 18 px
  And every text pair is at least 4.5:1 on its plate and every mark at least 3:1 against every scene colour
  And with the find list closed the race area is at least 75% and the band at most 10%
```

TC-15 covers: AC-FE-15

```gherkin
Scenario: Full measurement, viewer test and build
  Given all five settings, the marks, find and follow built, and 200 runners
  When the 12 races run on the reference Mac with the leader followed and with a runner followed through search
  Then the Task 7.b report states NFR-40 as PASS or FAIL and records the viewer test with Virgo's name
  And package.json, pnpm-lock.yaml and public/ are unchanged and the added gzipped JavaScript is at most 40 KB
  And the whole suite passes
```

TC-17 covers: AC-FE-16, AC-FE-03

```gherkin
Scenario: Role name under the player name
  Given a 200-runner race in Vietnamese and runner "Lan" dealt the role "Sói Khổng Lồ" (name_en "Dire Wolf"), Lan in the top 10
  Then Lan's tag reads "Lan" on line 1 and "Sói Khổng Lồ" on line 2 at 12 px, and its accessible text is "Lan, Sói Khổng Lồ"
  And after the host switches to English, line 2 reads "Dire Wolf" from the second frame and line 1 still reads "Lan"
  And the role "Người Tạo Bằng Chứng Ngoại Phạm" shows its first 22 code points, trailing spaces trimmed, then "…"
  And neither the find list nor the ranked list shows a role, and no role line says "official" or "chính thức"
  And the arena's engine calls and snapshot hashes are identical with role lines on and with rolelines=0
```

TC-18 covers: AC-FE-17, AC-FE-15

```gherkin
Scenario: Two-line tags fit the dense pack and hold the frame rate
  Given the dense frame (S2 pack at 30%, 92 runners drawn) at 1920x1080 with the longest role names dealt first
  Then no two visible tags overlap and the number of tags shown is reported
  And the leader's and followed runner's tags keep both lines, ranks 1 to 10 carry a role line, and other plain tags are name-only
  And a crowded plain tag drops its role line before it shrinks, and shrinks before it hides
  And role text is at least 4.5:1 on the plate and on the gold tag
  And in the Task 7.b races with two-line tags the median is at least 108 fps and the 1% low at least 86 fps
```

TC-19 covers: AC-FE-18

```gherkin
Scenario: Narrower band, more scenery
  Given the race screen at 1920x1080
  Then row 4's baseline is at y 880, rows are 101 px apart, and the track top is at y 392
  And the sky ends at y 200 and the 10% chips sit at a fixed offset above the track top (about y 222 at 1080p)
  And the race area is at least 75% and the bottom band at most 10%, as before
  And the arena's engine calls and snapshot hashes are unchanged
```

TC-20 covers: AC-FE-19

```gherkin
Scenario: Top-bar buttons only while racing
  Given a host goes from Rules to Results through one race
  Then VI/EN, sound and fullscreen show only from the start line to Finishing
  And they are absent on Rules, Setup, Reveal, Verification, the Podium, Results and Cancelled
  When the host switches to English and mutes during the race
  Then Verification, the Podium and Results are in English and silent
  And the next race starts in English with sound off until the host unmutes
```

TC-21 covers: AC-FE-20, AC-FE-04

```gherkin
Scenario: No stall at a lead change
  Given arena.html with 200 runners at the 60 s preset, seeds 1 to 3
  When each lead banner shows
  Then pnpm e2e reports the worst frame in the next 500 ms and the longest run of frames over 33 ms, without failing on them
  And in the Task 7.a and 7.b runs on the reference Mac (proposed gate, not yet run) the worst frame is under 33 ms and no run of 3 or more consecutive frames exceeds 33 ms
  And the Task 7.a report states Lead frames: PASS or FAIL
```

TC-16 covers: AC-DC-01, AC-DC-02

```gherkin
Scenario: Documentation
  Given the merged build
  Then README.md has "## The race as a journey" and passes doc_audit
  And the design spec gained erratum lines only
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| The WI-20261210-01 fix round or WI-05 changes the markers, band, camera or `find.ts` this Brief builds on (RK-25, RK-29) | closed | re-checked 2026-12-16 against `main` at `267ef30`: the fix round changed the span ease (exponential, RV-FE2-01), the tag stacking order (RV-FE2-04), the bar-label width cache (RV-FE2-05), the list crossfade and the band count's CSS; WI-05 added sound only | errata applied (§12 re-check note); one change awaits Virgo (`recheck-2026-12-16.md` D-01) | strategist, orchestrator |
| Five code-drawn settings plus details cost frame time, hidden under the 120 Hz cap (RK-26) | medium | dropped frames in the room | NFR-40's 90% bound; Task 7.a, with the S2 and S3 details, before S1, S4, S5; fallback order: cut details, bake one layer, then Q-42 (ADR-007) | FE lane, Virgo at the gate |
| Wider key tags (icon, number, pointer) push plain tags small or hidden (RK-27) | medium | fewer names on the track | FR-111 counts them in the box; NFR-45; visible tag mean reported against Task 6.a | FE lane, RV-ux |
| Busy scenery behind tags and marks lowers legibility (RK-28) | medium | the room misreads marks | detail above the fence (FR-93); contrast from tokens in AC-FE-14; plates under all text | FE lane, RV-ux |
| Persistent follow of a runner far behind keeps the finish and confetti off screen (A-337) | certain when chosen | the room misses the first crossing on the track | the winner card carries the moment; "Theo dõi dẫn đầu" is one press away | Virgo (Q-45) |
| The engine type change breaks a consumer or a test that compares snapshots whole | low | a red suite | additive field; AC-FE-01 (d), (e); trunk read of `types.ts` and `game.ts` | FE lane, RV-cr |
| The viewer test is not run before launch (NFR-48 has no exit code) | medium | the journey's goal unproven | recorded with Virgo's name in 7.a and 7.b; a launch check | Virgo |
| Two-line tags lower the visible tag count in dense packs (RK-30): on the one dense frame at cap 18, 41 of 50 with the role line on every tag (rendered) | medium | fewer names on the track | role line only on the key tags and ranks 1 to 10 (48 of 50 on the design board, decision 19; the shipped layout shows 21 of 50, accepted in v5, decision 35); FR-116's ladder; AC-FE-17 (d) renders it; NFR-52 in Task 7.b (AC-FE-17 e) | FE lane, RV-ux |
| Long Vietnamese role names read badly when cut (RK-31) | medium | a role the viewer cannot recognise | the 22 cap cuts 6 of 195 `name_vi` (18 cuts 21); decision 20 and A-421 | Virgo, FE lane |
| Tags jump when a runner crosses rank 10 and 11 and its tag changes between 41 px and 27 px | high in a close pack | tags shift and re-collide every few frames | A-426's symmetric 2 s hold on rank-driven changes; AC-FE-17 (e) checks at most one rank-driven change per tag per 2 s; ladder drops are measured by AC-FE-17 (d) | FE lane, RV-ux |
| The narrower band raises figure overlap in the pack (+35% pairs over 20% on the dense frame) | certain on dense frames | a busier pack | reported, not gated (Q-72); the followed runner keeps 1.0x and its ring; tags stay at 0 overlaps | Virgo |
| With the toggles gone, a host cannot mute the podium or change language before the first race | certain | a sound on the podium the host did not want; a first race in the default language | mute before the race ends (carries over, Q-73); language set on the start line and kept (Q-75); the operating system's volume | Virgo |
| The lead-change lag Virgo saw is real in his environment but not on this Mac | medium | the room sees a hitch the guard does not catch | Q-77: his browser, machine and a recording; AC-FE-20 guards this Mac; a reproduction means a new Brief version | Virgo, FE lane |
| AC-FE-19 cannot complete until WI-20261216-01 (the music picker) merges, because both edit `setup.ts` | high | T-FE-22 and so G4 wait on another work item | T-FE-22 runs last among the FE tasks and its `setup.ts` line rebases after that merge (run-ledger ruling); the other toggle removals can be prepared before it | orchestrator |

**Irreversible steps needing human approval:** none in the build: nothing is migrated, downloaded or deployed. Human gates: G0; Virgo's go after Task 7.a (before T-FE-06); the viewer tests (Virgo runs them); G4; every commit and push only when Virgo asks (R-006).

**Trunk paths:** `src/arena/draw.ts`, `src/app/shell.ts`, `src/app/context.ts`, `src/engine/types.ts`, `src/engine/game.ts`, `src/arena/arena.ts`, `src/arena/scenery.ts`, `src/arena/find.ts`, `src/arena/tags.ts`, `src/arena/progress.ts`, `src/arena/overlay.ts`

### Rollout

**Flag:** none: the repository has no flag client and no work item so far has shipped behind one; the change replaces the arena's scenery and find behaviour in place, and a build-time flag would keep two scenery paths and two follow modes in the trunk for a game with one host (A-385)
**Kill switch:** revert the merge commit, `pnpm build`, push the build to `gh-pages` by the README's rollback step: about 1 minute to build and a few minutes for Pages (estimates). During an event, the operating system's reduced-motion setting stills parallax, details and confetti at once; it does not remove the settings
**Exposure steps:** production build on this Mac (`vite preview`) → deploy → one rehearsal race on the event laptop and projector → the first event
**Launch checks:**
- DRV-02 frame rate on the deployed site, 60 s preset, a runner followed: median ≥ 108 fps, 1% low ≥ 86 fps
- DRV-07 viewer test results recorded with Virgo's name (halfway and overtake, ≥ 4 of 5 each)
- DRV-03 on the deployed build: 0 added images, ≤ 40 KB added gzipped JavaScript
- the followed runner's finish time equals Final results in one rehearsal race (AC-FE-12 e)
- desktop layout at 1280x720 and 1920x1080 on the deployed site: race area ≥ 75%, band ≤ 10% (DRV-06)
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-110, Q-46, ADR-007 | AC-FE-01 | TC-01 |
| FR-90, FR-91, FR-92, FR-98, NFR-43, DRV-04 | AC-FE-02 | TC-02 |
| NFR-47, BR-15, BR-16, R-001, R-003, R-004, DRV-01 | AC-FE-03 | TC-03 |
| Task 7.a, NFR-40, NFR-42, NFR-20, NFR-48, DRV-02, DRV-03 | AC-FE-04 | TC-04 |
| FR-90, FR-91, FR-93, FR-94, BR-19 | AC-FE-05 | TC-05, TC-06 |
| FR-95, FR-96, FR-97, BR-16, BR-17 | AC-FE-06 | TC-07 |
| FR-98, FR-112, NFR-44 | AC-FE-07 | TC-05 |
| FR-99, FR-100, FR-101, FR-104, FR-111, BR-18, NFR-44 (non-colour cues), Q-54 | AC-FE-08 | TC-08 |
| FR-102, FR-103 | AC-FE-09 | TC-09 |
| FR-105, FR-106, FR-26 restated, Q-43, Q-44 | AC-FE-10 | TC-10, TC-11 |
| FR-107, FR-108, FR-109, FR-27 restated, NFR-46, Q-45 | AC-FE-11 | TC-12 |
| FR-110, A-348 | AC-FE-12 | TC-13 |
| NFR-45, NFR-46, DRV-05 | AC-FE-13 | TC-08, TC-12 |
| NFR-44, NFR-49, R-018, DRV-06 | AC-FE-14 | TC-14 |
| Task 7.b, NFR-40, NFR-42, NFR-48, R-015, DRV-07, DRV-08 | AC-FE-15 | TC-15 |
| Story 7.6, FR-113, FR-114, FR-115, FR-119, BR-20, BR-21, BR-22, NFR-53, NFR-54, R-002 | AC-FE-16 | TC-17 |
| Story 7.6, FR-116, FR-117, FR-118, NFR-51, NFR-52, NFR-53 | AC-FE-17 | TC-18 |
| NFR-50, BR-20 | AC-FE-15, AC-FE-03 | TC-18, TC-17 |
| design v5 amendment 2, Q-70 to Q-72, DRV-11 | AC-FE-18 | TC-19 |
| Virgo 2026-12-16 top-bar request, Q-73 to Q-76, R-023, DRV-12 | AC-FE-19 | TC-20 |
| Virgo 2026-12-16 lead-change lag (not reproduced), Q-77, DRV-13 | AC-FE-20, AC-FE-04 | TC-21 |
| Epic-7 documentation | AC-DC-01, AC-DC-02 | TC-16 |

Checked by review only, with no AC of their own: BR-19 (original art; the wolf is a generic shape, not a roster role or card), RV-ux and RV-fe; SR-6 and SR-7 (steering proposals, a governance step for Virgo), whose content AC-FE-03 (b) and AC-FE-05 (e) already enforce. NFR-44's non-colour cues are AC-FE-08 (g).

**Acceptance criteria of earlier Briefs this Brief amends** (A-382; criteria of SB-WI-20261210-01, written without the AC prefix so they are not read as this Brief's): FE-07 e (the find cut's strip wait stays, its 3 s hold goes); FE-10 e (tags gain icons and numbers for the two key runners, amending A-187 for them; plain tags unchanged); FE-11 c (unchanged timing; the pan is now also triggered by a persistent selection); FE-12 a (diamond to crown, pin and its name label to the triangle and number, bridge and flag added; `barLabelLefts` unchanged); FE-13 a, b (one landscape to five settings; fence parallax 0.5 to 1.0; the 50% chip becomes the bridge banner; still no image under `public/`); FE-14 a (the `find=5` test mode stays; the product find is now persistent); FE-20 d (the pressed state of "Theo dõi dẫn đầu" now also reads persistent follow). The tests of `find.test.ts` (`CUT_MS`), `progress.test.ts` (diamond, pin), `tags.test.ts` (name-only), `scenery.test.ts` (fence 0.5) and `e2e/arena-find.spec.ts` change in the task that changes their behaviour. Nothing in WI-05's Brief changes.

## 12. Open questions and assumptions

### Decisions for v1 and v2 (all answered by Virgo on 2026-12-16 as recommended; not reopened)

Virgo's decisions, one numbered list (the first screen refers to these numbers). Each AC is written to the recommended answer; the cost of a "no" is stated.

1. **P2: accept requirements v7 delta** (FR-90 to FR-112, restated FR-26 and FR-27, NFR-40 to NFR-49, BR-15 to BR-19, NG-20 to NG-29, A-330 to A-349). Recommendation: accept. (blocking, answered: Virgo accepted the recommendation on 2026-12-16)
2. **P3: accept design spec v3 and pick its direction (Q-50)**: A "Đường làng", B "Cờ hiệu" or C "Bản đồ hành trình" (A-350, A-355, A-357, A-360 to A-362, Q-50 to Q-54). Recommendation: A, the only direction that passes NFR-48's covered-bar test by construction. A runner-up means a new design pass and a new Brief version: B and C both put the place back on the bar. (blocking, answered: Virgo accepted the recommendation on 2026-12-16)
3. **Build order with WI-05 (Q-40).** Both are trunk work in `overlay.ts`, `arena.css` and `arena.ts`. Recommendation: WI-05 first, then this item, re-checked against WI-05's As built; Task 7.a may be drawn and measured in its own worktree while WI-05 builds, and merges after it (A-386). If this item goes first, WI-05's accepted Brief needs a new version for the new markers and labels. (blocking, answered: Virgo accepted the recommendation on 2026-12-16)
4. **Art route (Q-42).** Recommendation: code-drawn (ADR-007 OPT-1): 0 bytes, 0 texture, no contact sheet. Images from `agent-sprite-forge` only if Task 7.a shows the code-drawn look falls short, by a new Brief version within NFR-42's 1 MB and 6 MB and R-013's contact sheet. Never the publisher's card art (R-005, BR-19). (blocking, answered: Virgo accepted the recommendation on 2026-12-16)
5. **Persistent follow (Q-45).** A found runner stays followed until the host changes it, replacing the accepted 3 s find (FR-26, FR-27, A-32, A-67) and the "find" half of WI-20261210-01 FE-07 e and FE-14 a. Recommendation: yes. A "no" removes AC-FE-11 (b) and (d) and the "Đang theo dõi" line keeps a 3 s life, and FR-110's finish line can show only when the runner crosses within its 3 s. (blocking, answered: Virgo accepted the recommendation on 2026-12-16)
6. **Engine boundary (Q-46).** Add `Snapshot.crossedAtMs`, read-only, per lane (ADR-007 XT-1). Recommendation: yes; it is a copy of a value the engine keeps, draws no randomness or time, and makes the shown time equal Final results. A "no" takes XT-0 (order only, no time): AC-FE-01 drops and AC-FE-12 (a) and (e) lose the time. (blocking, answered: Virgo accepted the recommendation on 2026-12-16)
7. **Leader tag colours and icons (Q-54).** FR-99 says the crown and number in #FFD23F, but the built leader tag is a #FFD23F fill; and FR-99, FR-100 and FR-102 write the characters ♛ and ▲, which Be Vietnam Pro lacks. Recommendation: plate glyphs on the gold tag (10.44:1, design A-355) and 14 px SVG crown and triangle icons with hidden text (design A-357, Brief A-377); FR-99, FR-100 and FR-102's wording follows. A "no" on colours (gold glyphs on a plate tag) changes AC-FE-08 (b) and the contrast rows of AC-FE-14; a "no" on icons needs a font with ♛ and ▲ and a new Brief version. (blocking, answered: Virgo accepted the recommendation on 2026-12-16)
8. **"Runner N" in English (Q-43).** Recommendation: "Runner N"; both patterns accepted in both languages. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
9. **Runner number (Q-44).** Recommendation: lane + 1, shown only in key tags, bar labels, find rows and the follow status; not added to Reveal or the start line. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
10. **Moving detail frequency (Q-51).** Recommendation: one anchor per 1,200 px at 1080p (300 strip-layer scenery px), at most 2 instances in view; cut first if Task 7.a misses NFR-40. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
11. **Race area with the find list open (Q-52).** With the list open the race area is 65.1%. Recommendation: R-018's 75% is judged with the list closed, a transient overlay as the built list is; AC-FE-14 (c) is written to that. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
12. **Follow status position (Q-53).** "Đang theo dõi {n}" sits under the find field, not beside it as FR-108 says, because beside it would push the bar or the count (design A-360). Recommendation: accept; AC-FE-11 (a) is written to that. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
13. **Who designs the journey on phones (Q-55, new).** WI-05's delta sends the journey to this item (NG-14), this delta sends phones to WI-05 (NG-21). Recommendation: a short design amendment and a follow-up work item after both merge; until then phones show the one scaled 1280x720 stage like every other screen (v2, D-01). (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
14. **Named departures from delta requirements.** Each A-nn below changes the wording of a requirement Virgo accepts at decision 1. The ACs are written to the recommended "accept"; a "no" means a new Brief version for the ACs named.
    - 14a. **A-372 narrows FR-92 and NFR-43.** The 1,000-view purity check covers the setting pair, blend weight, landmarks and label candidate; layer offsets stay with the built path-dependent `TrackScroll`, and the label's 0.5% hysteresis is caller-held. A "no" means rewriting `TrackScroll` as a pure function of the view (AC-FE-02). Recommendation: accept. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
    - 14b. **A-373 changes FR-107's "pan ... in the same frame".** The marks and the follow status move in the next frame; the pan waits for the runner's strip (at most 250 ms, as built) and lasts ≤ 400 ms from its start. A "no" means dropping the strip wait, so a found runner may pan in as a placeholder (AC-FE-11 a). Recommendation: accept. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
    - 14c. **A-375 overrides FR-99's "keep drawing the leader at 0.5x"** for a followed found runner who takes the lead: it stays at 1.0x (row 33). A "no" shrinks the runner the host chose at the moment it leads (AC-FE-08 b). Recommendation: accept. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
    - 14d. **Withdrawn in v2** (D-01, Virgo 2026-12-16, "Drop phone clauses (v2)"). WI-05 shipped sound only, so no phone classes exist: the journey ships on the one scaled 1280x720 stage like every other screen, and phones move with WI-05's parked phone half (Q-55). (answered: withdrawn)
    - 14e. **A-384 extends FR-107 and FR-26.** The follow is kept through FINISHED until Verification, though find is not offered then. A "no" loses FR-110's finish line at FINISHED (AC-FE-11 d). Recommendation: accept. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
    - 14f. **A-390 changes FR-110's wording** in two ways (design "Follow status"). English uses ordinal suffixes, "Finished {k}st/nd/rd/th · {t} s", where FR-110 writes "Finished {k}th". In follow-leader mode the status line opens with the triangle icon and the number ("[triangle] {n} · Về đích thứ {k} · {t} giây") instead of "Đang theo dõi {n}". A "no" restores FR-110's literal strings in AC-FE-12 (a). Recommendation: accept. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
15. **Does Task 7.a's go hold only the scenery tasks (Q-56, new)?** The delta requires Virgo's go only before S1, S4 and S5 are drawn. Recommendation: yes; T-FE-06 to T-FE-08 wait for the go, and the marks, find and follow tasks (T-FE-09 to T-FE-14), which do not depend on scenery cost, proceed meanwhile. A "no" holds T-FE-09 onward too; the task order stays valid. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
16. **No flag for trunk work (Q-57, new).** The engine type changes and the WI-20261210-01 tests are amended, and the only kill switch is a revert and redeploy. Recommendation: accept. The revert of the one merge commit also restores the amended tests, nothing is persisted, and the site is static (a few minutes, §10). A "no" means a build-time flag and two scenery paths and two follow modes kept in the trunk, in a new Brief version. (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)
17. **NFR-44's "bridge and flag" (Q-58, new).** The scenery bridge deck is 1.32:1 against the river (decoration), while the bar's bridge icon is 8.99:1 and the "50%" chip 7.46:1. Recommendation: NFR-44 means the bar icons and the chip, not the scenery bridge; AC-FE-14 (a) is written to that. A "no" means recolouring the bridge or the river in the design (a design erratum and a new Brief version). (non-blocking, answered: Virgo accepted the recommendation on 2026-12-16)

### Decisions for v3 (Story 7.6, the role name on the tag; all answered by Virgo on 2026-12-16 as recommended)

The requirements amendment (delta §11) and the design amendment (design spec v4, "Role line on tags") disagree on coverage and on the cap. Each pair is reconciled into one decision below; the ACs are written to the recommended answer.

18. **G0: accept SB-WI-20261211-01-v3.** Story 7.6 with AC-FE-16, AC-FE-17, T-FE-19, T-FE-20 and the v3 extensions of AC-FE-03 and AC-FE-15; everything else is v2 as accepted. Recommendation: accept. (blocking; answered: Virgo accepted the recommendation on 2026-12-16)
19. **Role-line coverage (Q-65, reconciling delta Q-60 and design Q-64).** Before GO, when no ranks exist, the recommended option covers the first 10 names listed plus the followed runner (A-427). The delta puts the role line on every full-size tag (A-400) and bounds the cost by NFR-52: the visible tag mean in Task 7.b's seeded races ≥ 85% of Task 6.a's option D mean (A-408). The design has one dense frame (S2 pack at 30%, 92 drawn, longest names first, all at cap 18): every tag two-line shows 41 of 50 (rendered); the leader, the followed runner and ranks 1 to 10 show 48 of 50 (measured, not rendered); name-only shows 50. At normal density (`s3`, `fs` boards) every rule shows the same 14 tags. These are counts on one frame, not NFR-52's baseline, which only Task 7.b measures. Recommendation: the leader, the followed runner and ranks 1 to 10 (design Q-64), with FR-116's ladder for ranked plain tags and a 2 s hold at the rank 10 boundary (A-426): on the worst frame it keeps 7 more tags than every-tag coverage (48 against 41), and those are the tags viewers look for. AC-FE-17 (a) and (d) are written to it. A "no" (every tag) changes AC-FE-17 (a) and drops (d)'s 48 target; NFR-52 is then decided in Task 7.b. (blocking; answered: Virgo accepted the recommendation on 2026-12-16)
20. **Role-name cap (Q-66, reconciling delta Q-61, A-402 and design A-413).** 22 code points cut 6 of 195 `name_vi` and 0 `name_en`; 18 cut 21 and 3. At 12 px, 22 code points are about as wide as the 18-code-point name line at 15 px (A-402), so a two-line tag is never wider than the widest name tag, but a short name with a long role gets a wider tag. Every design figure (0 clipped, 41 and 48 of 50) was taken at 18; nothing has been measured at 22. Recommendation: 22, verified by AC-FE-17 (d) on the dense frame; if 22 misses, the cap becomes 18 without a new Brief version (A-421); if 18 also misses, NEEDS-DECISION to Virgo. A "no" (18 from the start) cuts 15 more Vietnamese role names and skips the 22 run. (blocking; answered: Virgo accepted the recommendation on 2026-12-16)
21. **Role line in the UI language (Q-63).** Both shape steps agree: `name_vi` in Vietnamese, `name_en` in English, switching with the toggle; names stay `lang="vi"`. Recommendation: yes. (non-blocking; answered: Virgo accepted the recommendation on 2026-12-16)
22. **Build Story 7.6 with Story 7.2 (Q-62).** Both change `tags.ts` and the tag box; T-FE-19 follows T-FE-10, and the frame cost is measured once, in Task 7.b. Recommendation: yes. (non-blocking; answered: Virgo accepted the recommendation on 2026-12-16)
23. **Amendment assumptions.** The delta's A-400 to A-409 and the design's A-410 to A-417 as reconciled by decisions 19 and 20 (A-400 and A-408 by 19; A-402 and A-413 by 20), and A-420 to A-427 below. Recommendation: accept. (non-blocking; answered: Virgo accepted the recommendation on 2026-12-16)

### Decisions open for v4

24. **G0: accept SB-WI-20261211-01-v4.** AC-FE-18 to AC-FE-20, T-FE-21 to T-FE-23, TC-19 to TC-21, the v4 lines in AC-FE-04, AC-FE-15 and AC-FE-17 (d); everything else is v3 as accepted. The paused build resumes at T-FE-21 on `8210b92`. Recommendation: accept. (blocking, open; answered: Virgo accepted the recommendation on 2026-12-16)
25. **Track band option (Q-70, design A-430).** O1 cuts the band 15% (632 to 536 px, pitch 101 px): the dense frame keeps 50 of 50 tags (from 48) with 0 overlaps, 13 of them small (from 2), and figure pairs over 20% overlap rise 35%; the scenery gains 43% height. O2 cuts 30% (pitch 78 px): 41 of 50 tags, overlap +58%. O3 tilts the rows (80 to 122 px pitches): 49 of 50, overlap +29%, and needs per-row code. All figures are one seeded frame at cap 18; the frame rate is measured in T-FE-05. Recommendation: O1. AC-FE-18 is written to it; O2 or O3 change AC-FE-18 (a) and (b). (blocking, open; answered: Virgo accepted the recommendation on 2026-12-16)
26. **Sound outside the race (Q-73).** Virgo asked for every top-bar button only while racing, so there is no sound toggle on Verification, the Podium or Results. Verification's music (C11) and the Podium cues play unless the host muted before the race ended. Once he has muted, he cannot unmute on those screens: sound comes back only on the next race's start line. Recommendation: accept that; the mute state set during the race carries over to those screens and to the next race (in memory, R-023). For a silent podium the host mutes during Finishing, or uses the computer's volume. The alternative, keeping the sound toggle on Verification and the Podium, departs from his "All top-bar buttons". AC-FE-19 (a) and (b) are written to the recommendation. (blocking, open; answered: Virgo accepted the recommendation on 2026-12-16)
27. **Height split (Q-71, design A-431).** The freed 96 px go one third to the sky (96 to 128 px) and two thirds to the strip (128 to 192 px), where the place cues live. Recommendation: yes. (non-blocking)
28. **Figure overlap (Q-72).** O1 raises figure pairs over 20% overlap by about 35% on the dense frame; overlap has been reported, not gated, since row 34. Recommendation: accept and keep reporting it in T-FE-05. (non-blocking)
29. **Is Verification racing (Q-74)?** Verification is a card over the arena after the race is decided. Recommendation: not racing, so the toggles hide there (A-440); the mute carries over by decision 26. (non-blocking)
30. **Language before the race (Q-75).** Rules, Setup and Reveal lose VI/EN, so the first race's setup runs in the default language. Recommendation: the host switches language on the start line; the choice stays in memory for every later screen and race of the page load (A-441). A "no" keeps VI/EN on Rules and Setup, a departure from the ask. (non-blocking)
31. **Fullscreen before the race (Q-76).** Fullscreen can be entered only from the start line on. Recommendation: accept; the start line is where the room starts watching (A-442). (non-blocking)
32. **Where did the lead-change lag happen (Q-77)?** A profile on `267ef30` (headed Chrome on this loaded Mac, seeds 1 to 7, 200 runners, 60 s, 1280x720, a CDP trace) found no cost on the lead-change path: the worst frame in the app was 16.4 ms, one 26 ms frame was seen once in the harness (at 13.4 s, not at a lead change), and the longest task was 4.2 ms. The 46 to 108 ms frames seen once were most likely machine load or the Claude desktop Browser pane, which was not measured. Please name the browser and machine, and send a short screen recording. If his environment reproduces it, the fix is a new Brief version; until then v4 adds only the AC-FE-20 guard. (non-blocking)
33. **v4 assumptions.** The design's A-430 to A-434 and A-440 to A-448 below. Recommendation: accept. (non-blocking)
34. **Lead-change frame guard: report or gate (Q-78, coordinator ruling of 2026-12-16).** The guard reports in `pnpm e2e`, because this development Mac is loaded and a frame-time assertion there would be flaky. It gates only in the Task 7.a and 7.b measurement runs on the reference Mac with nothing else running, as NFR-40 does: worst frame < 33 ms in the 500 ms after each lead banner, and no run of 3 or more consecutive frames over 33 ms. Both figures are proposals from the profile (16.4 ms worst in the app, one 26 ms frame in the harness) and have not been run as a gate. A 25 ms line is not used, since it sits 1 ms below an observed frame. Recommendation: yes. (non-blocking)
35. **Dense-frame target (AC-FE-17 d, v5).** The shipped tag layout shows 21 of 50 tags on the dense frame at cap 22 and at cap 18, 0 overlaps; 48 of 50 needs a new layout. Recommendation: accept the measured count and keep cap 22. (blocking; answered: Virgo, "Restore cap 22" and "Accept 21 of 50", 2026-12-18)
36. **Reduced-motion blend (RV-UX-Sa-07).** Under reduced motion the blend front still sweeps about 770 px. Recommendation: a cut at the 0.5 point. (blocking; answered: Virgo, "Cut at once", 2026-12-18)
37. **Follow through "Đếm lại" (RV-FE-S4-06, AC-FE-11 d).** Recommendation: keep the follow when the seed is unchanged. (blocking; answered: Virgo, "Keep the follow", 2026-12-18)
38. **Projector text size (RV-UX-Sc-06, RV-UX-Sb-04).** Recommendation: follow status 20 px with the outcome in signal colour, sub-line and bar count 14 px, role line unchanged. (blocking; answered: Virgo, "Enlarge follow status", 2026-12-18)
39. **Status while the leader is followed (RV-UX-Sb-06).** Recommendation: "[triangle] {n}" while running, then the outcome. (blocking; answered: Virgo, "Show triangle and name", 2026-12-18)



The other assumptions below are working choices that change no requirement; to decline one, name it.

Assumptions new in this Brief (A-372, A-373, A-375, A-384 and A-390 are decisions 14a to 14c, 14e and 14f; A-378 and 14d are withdrawn in v2; the rest await confirmation by name only):

- A-370: The baseline is `main` at `267ef30` (WI-20261210-01 merged at `c5d02c5`, WI-20261204-05 at `3222146`), re-checked on 2026-12-16 (`recheck-2026-12-16.md`); first read at `feat/WI-20261210-01-fe` `7ab0a87`. The Brief is aligned with design spec version 3 (sha1 `76a4dfad`).
- A-371: One rule. Before T-FE-01 the strategist re-checks this Brief against WI-20261210-01's merged §13 As built. T-FE-01 to T-FE-05 then run in their own worktree while WI-05 builds. Before that worktree merges, and before T-FE-06 or any later task starts, the Brief is re-checked against WI-05's merged §13, the branch is rebased on it, and T-FE-05's measurement is re-run on the rebased head if WI-05 touched `arena.ts`, `overlay.ts` or `arena.css`. A changed file, API, marker, band or camera rule means a new Brief version, not a lane ruling.
- A-372: NFR-43's 1,000-view check covers the pure plan (setting pair, blend weight, landmarks, label candidate); layer offsets stay with the built `TrackScroll`, and the label's 0.5% hysteresis is a caller-held rule tested on its own.
- A-373: The triangle, ring, pointer and follow status move in the next drawn frame after a selection; the pan keeps the built strip wait (at most 250 ms) and NFR-46's 400 ms counts from its start.
- A-374: Confetti starts at the first snapshot with a `finish` winner (FR-96; AC-FE-06 b), a departure from the design's wording, not from the delta.
- A-375: A followed found runner keeps 1.0x when it leads; in follow-leader mode the leader is 0.5x (row 33).
- A-376: The shape and tie rule of `crossedAtMs` are as AC-FE-01 and AC-FE-12 (a) state (ADR-007).
- A-377: Tests assert the icon elements plus hidden text; it follows decision 7 (A-357).
- A-378: Withdrawn in v2 (D-01): the journey ships on the one scaled 1280x720 stage like every other screen; phones move with WI-05's parked phone half (Q-55).
- A-379: The follow status uses the design's key `following` ("Đang theo dõi {n}" / "Following {n}"). Re-check 2026-12-16: WI-05 shipped sound only, so no `following` key exists on `main` and the earlier `following_num` name is not needed.
- A-380: The viewer tests are run by Virgo (or the QA lane with him) on the reference Mac or the projector; reports record `k/5 (Virgo, <date>)` or `NOT RUN (Virgo, <date>)`; it is also a launch check.
- A-381: `spike/measure-7a.mjs` is a copy of WI-20261210-01's `measure-6a.mjs` with the scenery fields, run on this Mac as the reference MacBook Pro M4 Pro (A-319), headed Chrome, nothing else running.
- A-382: Each WI-20261210-01 test of replaced behaviour (§11) is amended in the task that replaces the behaviour, and the commit says so.
- A-383: Number matching lives in `findRunners`, so Reveal and the arena both get it; `findRunners`'s signature is unchanged.
- A-384: The follow is kept through FINISHED until Verification (AC-FE-11 d; decision 14e).
- A-385: No flag; see §1 and §10 (decision 16).
- A-386: Moot since 2026-12-16: WI-05 merged before the build started, so T-FE-01 to T-FE-05 start from `main`, not a separate worktree.
- A-387: Virgo's go after Task 7.a comes only from his own message (R-007) and is recorded by the orchestrator in the run ledger; the lanes never write it.
- A-388: Added JavaScript is the gzipped size of `dist/assets/*.js` minus the same figure built at the merge base, both recorded in the Task 7.a report; `journey-budget.spec.ts` compares against that recorded figure.
- A-389: An erratum to design spec version 3 that moves an AC means a new Brief version.
- A-420: The role line is the tag's second line in the overlay's HTML (R-010), not canvas text; the role comes from the registry the arena already receives (`createArena`'s roles), looked up by the snapshot's `roleId`.
- A-421 (superseded in v5 by decision 35: the cap is 22 and the dense frame reports its count): If the dense-frame check of AC-FE-17 (d) at a 22-code-point cap shows fewer than 48 of 50 tags or any overlap, the cap becomes 18 (design A-413, the value every design figure used) and the lane records it; this is not a new Brief version (decision 20). If 18 also misses, the lane returns NEEDS-DECISION to Virgo.
- A-422: The R-002 check runs over all 195 registry entries in both languages and over the rendered tags; the role text is the registry string exactly, so no wording can be added.
- A-423: "Ranks 1 to 10" is the snapshot's `top10`, the same order the ranked list shows; the key tags are counted inside it when they rank there.
- A-424: Two-line tags are 41 px tall and one-line tags 27 px at 1080p (design "Role line on tags"); role text is 12 px Be Vietnam Pro 400 on a 14 px line, muted #C9C3EE on plate tags and plate on gold tags.
- A-425: The harness param `rolelines=0` renders tags name-only for the fairness comparison; it is test-only, like `scenery=0`.
- A-426: Role-line coverage settles symmetrically: a show or hide of a tag's role line caused by rank (entering or leaving `top10`) takes effect only when 2,000 ms of wall clock have passed since that tag's last rank-driven change (the length of the built `LEAD_QUIET_MS`); the first change of a race applies at once. So rank moves change a tag's height at most once per 2 s. Collision-ladder drops (FR-116) are not held: they follow each layout and are measured by AC-FE-17 (d). The hold is presentation state in `overlay.ts`, never fed back to rank or race.
- A-427: Before GO (start line, START_COUNTDOWN) no ranks exist, so the role line goes on the first 10 names listed (lanes 0 to 9, the order of the start-line list, handoff row 24) and the followed runner; from GO the key tags and ranks 1 to 10 take over, under A-426's hold.
- A-440: "Racing" for the toggles is the race screen from the start line (Ready) through Finishing; Verification's card over the arena is not racing.
- A-441: The language set on the race screen is kept in memory for every later screen and race of the page load; a reload starts in the default language (R-016: nothing stored).
- A-442: Fullscreen is entered from the race screen only; Escape leaves it on any screen, as the browser provides.
- A-443: The mute state carries over to the screens without toggles and to the next race, in memory only (R-023); a reload starts with sound on, as built.
- A-444: Only `screens/arena.ts` calls `ctx.placeToggles`; the toggle element stays one instance in the shell, so its state survives being removed from the DOM.
- A-445: The frame-time guard runs on `arena.html` in headed Chrome. In `pnpm e2e` it reports only; it gates in the Task 7.a and 7.b runs on this Mac, the reference device (A-319), with nothing else running (Q-78).
- A-446: Proposed, not yet run: the gate is a worst frame under 33 ms (two 60 Hz frames) in the 500 ms after each lead banner, and no run of 3 or more consecutive frames over 33 ms. The profile's worst frame was 16.4 ms in the app, and one 26 ms frame appeared in the harness, so no 25 ms line is used.
- A-447: The lead-change windows are the 500 ms after each lead banner, the moment the room sees; leader changes without a banner are covered by the run bound in the gated runs.
- A-448: No code is changed for the lag until it is reproduced (profile `wi-20261211-01-leader-stall-profile.md`, side-session notes, 2026-12-16).
- A-390: FR-110's English ordinals and the leader-mode status opening are decision 14f.


**Shape assumptions, requirements delta (proposed with it, decision 1):** A-330 to A-349 as listed in delta §5 (notably A-333 blend 4% and hysteresis 0.5%, A-334 course position is `view.center`, A-335 fence at 1.0, A-336 hash placement, A-337 confetti in world position, A-338 runner number lane + 1, A-340 rank in the find list, A-342 V-03 placement kept, A-343 viewer test 3 s and 4 of 5, A-344 the 90% regression bound, A-348 finish wording and 100 ms, A-349 code-drawn and 40 KB).

**Shape assumptions, design spec (proposed with it, decision 2):** A-350, A-355, A-357 and A-360 to A-362 as listed in design spec version 3 (A-355 and A-357 are decision 7, A-360 is decision 12, A-362 is decision 10); the design's other choices are stated in its body sections, which §8 names.

### Re-check of 2026-12-16

Against `main` at `267ef30` (WI-20261210-01 merged at `c5d02c5`, WI-20261204-05 at `3222146`), both §13 As built read, `git diff 7ab0a87 main -- src e2e`. Report: `recheck-2026-12-16.md`. Errata applied here, with no change to an AC, the API sketch, the scope or a marker, band or camera rule:

- A-370: the baseline is now `main` at `267ef30`.
- A-371 and A-386: the re-check ran for both work items in one pass. The worktree split is moot, and the FE lane's Depends-on cell, §1 Order and the §10 risk row say so.
- A-379 and T-FE-13: the key is `following`, the design's name. No `following` key exists on `main`, because WI-05's phone half was parked.
- T-FE-13: `overlay.ts` is in its file list. The built cut notice counts down from `CUT_MS` there (`overlay.ts:294`), and the follow status replaces the `find_selected` notice.
- T-FE-11: `placeBarLabels` keeps the fix round's per-text width cache `labelWidth` and its `progress.test.ts` guard (RV-FE2-05). The new labels need a class or text that tells the crown, triangle and combined labels apart in the cache key.
- §11 amended tests: three fix-round tests stay and must keep passing. `tags.test.ts` RV-FE2-04 covers leader stacking after the list move. `camera.test.ts` RV-FE2-01 covers the exponential span ease; AC-FE-02 (e)'s "world-fixed through a span ease" still holds with it. The `progress.test.ts` RV-FE2-05 guard stays too.
- Sound (WI-05): the cue map reads the flow, the countdown digit, `finishedCount`, `remainingMs`, the runner count and host commands only. No cue reads find, follow or the leader, so persistent follow, the follow status and confetti meet no cue. The audio seam guards in `seam.test.ts` stay untouched by this item.

One difference was a change, not an erratum: D-01 in the report, answered by Virgo on 2026-12-16 ("Drop phone clauses (v2)") and made in v2. WI-05 shipped sound only, so the phone classes and "WI-05's mobile specs" named in AC-FE-15 (c), DRV-08, T-FE-17, T-FE-18, TC-15, the §8 phone row and decision 14d (A-378) do not exist.

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade: what goes on Race again, New race or a reload? | Nothing is stored. The follow state resets to follow-leader, the label to S1, confetti stops; a reload starts fresh. The snapshot field is rebuilt by the engine per call | answered |
| Q-02 | Conflicting state: the followed found runner takes the lead | One combined tag (both icons), one bar label above; the figure stays 1.0x (A-375); "Theo dõi dẫn đầu" stays not pressed, because the host chose the runner, not the leader | answered |
| Q-03 | Conflicting state: the host selects a runner during the strip wait of an earlier selection | The newer selection wins; the markers move at once, the pan targets the newer runner (as the built `find` restart does) | answered |
| Q-04 | Conflicting state: the followed runner has crossed and the race goes on | The camera holds at the line (row 39) with that runner; the finish line text shows; the host presses "Theo dõi dẫn đầu" to watch the pack | answered |
| Q-05 | Access-control edge: who else can act? | n/a: one host on one device, no accounts, no server (A-11) | answered |
| Q-06 | Does scenery ever read the seed, the snapshot's positions, or wall time for placement? | Placement reads `view.center`, `view.span` and world x only; wall time sets animation phase only; the snapshot is read for confetti's winner method and nothing else (BR-15, BR-16) | answered |
| Q-07 | Where do new colours live? | `src/styles/tokens.css` as `scene.*`, `mark.*`, `tag.pointer`, `bar.*` per the design's Tokens; the draw code reads them through the built token path, never literals, so AC-FE-14's contrast test reads the same values | answered |
| Q-08 | Which percentage does the bar's crown label show, and when does the crown appear? | The leader's distance floored to a whole percentage, capped at 100, as built; no crown on the start line or in Countdown (built AC-FE-12 b) | answered |
| Q-09 | A number query with leading zeros ("007") or spaces ("Runner  7")? | Digits are read as a number after `foldName` and whitespace collapse, so "007" is runner 7; 0 and numbers over N give no number match | answered |
| Q-10 | A runner whose name is itself digits ("148")? | Number matches come first, then name matches; runner 148 and the runner named "148" both list, number first | answered |
| Q-11 | Does the arena compute anything from `crossedAtMs` besides the followed runner's line? | No. Top 10, rankings, places and the winner card keep their built sources | answered |
| Q-12 | The followed runner fills a place by random pick | From the FINISHED frame the status shows "Đang theo dõi {n} · Hạng {p} · Chọn ngẫu nhiên", reusing the results' `picked` string, and no time (FR-110, design "Follow status") | answered |
| Q-13 | What happens on a resize or a language switch mid-race? | The plan is recomputed from the view; labels switch language on the next frame; no layer state is lost (the scroll is world-fixed) | answered |
| Q-14 | Which design file binds, and which version? | `design/wi-20261211-01/design-spec.md` as Virgo accepts it at P3, after the alignment pass (A-389) | answered |
| Q-15 | Can Task 7.a's numbers be compared with Task 6.a's when the machine has changed? | Only on this Mac with nothing else running (A-381); if the Chrome version differs, the report re-runs the baseline at the merge base once and compares to that | answered |
| Q-16 | The tab is hidden and shown during a race | The loop catches up as built; the plan follows the view; ambient phase jumps, which is harmless; confetti starts only if a finish winner exists | answered |
| Q-17 | One or two runners | The journey and the marks work the same; with one runner the leader is always followed, so the combined tag shows | answered |

### Key to IDs, terms and sources

**Terms:** "setting" is one of S1 to S5 by course position (delta §3.1); "course position" is the eased `view.center` (A-334); "runner number" is lane + 1 (A-338); "key tags" are the leader's and the followed runner's; "the plan" is `planJourney`'s output; "the gate" is Virgo's go after Task 7.a.

| ID | Meaning | Defined in |
|---|---|---|
| FR-90 to FR-119, NFR-40 to NFR-54, BR-15 to BR-22, NG-20 to NG-29, RK-25 to RK-31, A-330 to A-349, A-400 to A-409, Q-40 to Q-46, Q-60 to Q-62 (FR-113 onward: amendment §11 of 2026-12-16) | requirements v7 delta | requirements-delta.md |
| A-350, A-355, A-357, A-360 to A-362, Q-50 to Q-54; A-410 to A-417, Q-63, Q-64 | design spec versions 3 and 4 ("Role line on tags") | design-spec.md |
| A-370 to A-390, A-420 to A-427, A-430 to A-434 (design), A-440 to A-448, Q-55 to Q-58, Q-65, Q-66, Q-70 to Q-72 (design), Q-73 to Q-78 | this Brief | §12 |
| Q-01 onward | this Brief's Implementation FAQ rows (not the package questions) | §12 |
| CH-nn | readiness challenges | readiness-review-r1.md |
| WI-10-01 FE-nn | acceptance criteria of SB-WI-20261210-01 | that Brief §5 |
| R-0nn | steering rules | `docs/steering/` |
| 1 to 34, 14a to 14f (bold) | Virgo's decisions (1 to 23 answered; 24 to 34 open for v4) | §12 "Decisions open for v1" |

**Change log:** v2 (2026-12-16) removes the phone clauses (AC-FE-15 c, DRV-08's mobile clause, the matching "Done when" words, T-FE-17's phone-class hiding, T-FE-18's mobile specs, TC-15's mobile line, the §8 phone row, the same clause in §11) and withdraws 14d and A-378, per Virgo's D-01 answer; nothing else changed.

**Change log v3:** v3 (2026-12-16) adds Story 7.6, the role name as a second tag line: AC-FE-16 and AC-FE-17, T-FE-19 and T-FE-20, TC-17 and TC-18, AC-FE-03 (d) and the two-line runs in AC-FE-15, decisions 18 to 23, A-420 to A-425; status back to proposed until Virgo accepts it. Observer round 1 on v3 applied: honest coverage figures, TC-17 and TC-18 in QA, DRV-10 and the §8 role-line row, the 2 s rank-boundary hold (A-426), `overlay.ts` in the guard, the 18-fails path, BR-22 and FR-113's states in AC-FE-16 (g), RK-31. Confirmation round: A-426 made symmetric with AC-FE-17 (e) scoped to rank-driven changes; A-427 sets the role-line tags before GO.

**Change log v6:** v6 (2026-12-18) adds decisions 36 to 39 from the wave-3 design and code review (RV-UX-Sa-07, RV-FE-S4-06, RV-UX-Sc-06 with Sb-04, RV-UX-Sb-06): reduced-motion blend cut (AC-FE-06), follow kept through "Đếm lại" (AC-FE-11), follow status 20 px and sub-line and bar count 14 px (AC-FE-12), "[triangle] {n}" while the followed leader runs (AC-FE-12). The role line stays 12 px, so AC-FE-17 (d) is unchanged. Accepted by Virgo on 2026-12-18.

**Change log v5:** v5 (2026-12-18) changes only AC-FE-17 (d), DRV-10 and TC-18's dense-frame line: 0 overlaps with the count reported, in place of ≥ 48 of 50 tags; the role-name cap stays 22. FE-4 to FE-7 measured the shipped layout at 21 of 50 on the dense frame at caps 22 and 18 and 24 with no role line; the 48 and 41 of RK-30 and decision 19 are design-board counts. Decision 35 added. Accepted by Virgo on 2026-12-18.

**Change log v4:** v4 (2026-12-16) adds the narrower track band (AC-FE-18, T-FE-21, TC-19), top-bar toggles only while racing (AC-FE-19, T-FE-22, TC-20) and a lead-change frame-time guard (AC-FE-20, T-FE-23, TC-21); changes AC-FE-04 (b), AC-FE-15 (a) and AC-FE-17 (d); adds DRV-11 to DRV-13, decisions 24 to 33, A-440 to A-448; status back to proposed until Virgo accepts it. Observer round 1 on v4: the lead-change guard reports in `pnpm e2e` and gates only in Task 7.a and 7.b (decision 34, Q-78), 33 ms rules labelled proposals, decision 26's cost stated, the band cost on the first screen, the profile's real figures, chip and TRACK_TOP offsets, design versions 3 to 5, AC-FE-18 to AC-FE-20 named on the first screen, the music-picker risk.
