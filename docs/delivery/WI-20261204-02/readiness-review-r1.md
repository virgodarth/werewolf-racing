# RR-WI-20261204-02-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261204-02-r1
**Work item:** WI-20261204-02 (Epic-3 Arena at 200 runners: Task 3.a first, Stories 3.1, 3.2)
**Round:** 1
**Date:** 2026-12-09
**Documents reviewed:** `docs/discovery/werewolf-chase/discovery-package.md` version 4 (accepted at P2 2026-12-08); `handoff.md` (answers to 2026-12-09, FU-01 to FU-04); `design/design-spec.md` version 2 (approved at P3 2026-12-07) and the boards `design-canvas/project/LeadPack*.dc.html`; `context-scan.md`; `src/engine/index.ts`, `types.ts`, `game.ts` on main (b241460 engine, d336f20 art); `README.md`; `art/README.md`; `public/art/sprites/` (195 role folders, measured 2026-12-09); `docs/delivery/WI-20261204-01/solution-brief.md` and `launch.md`; `docs/delivery/WI-20261204-04/solution-brief.md` (v2) and `launch.md`; ADR-001, ADR-002; `package.json`, `package-lock.json`, `vite.config.ts`

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
The requirements for the arena are clear and testable. Five blocking challenges rest on Virgo's answers: the performance targets, the reference devices, the art byte budget and the deploy target are proposed values (A-119 to A-122), and the stale frame counts are answered by his own decision. Options may proceed; the Brief cannot be accepted until he answers the four open questions.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | NFR-01, NFR-02, NFR-03, NFR-08, NFR-09, NFR-10, NFR-11, NFR-12, NFR-16, FR-26 | nfr | The arena is judged by targets Virgo never confirmed one by one: A-22, A-23, A-24, A-25, A-26, A-28, A-29, A-32 and A-33 are all "proposed". A gate that measures against unconfirmed numbers decides nothing | discovery-package.md §7 Assumptions rows A-21 to A-33 (status "proposed"); handoff.md "Still assumed" | Ask Virgo for each number, with the package's value as the recommendation (Brief §12 items 1 to 10). A-119 names the proposed values; Virgo's answers are a precondition for G0 | Virgo (A-119 awaiting confirmation) | accepted-risk | yes |
| CH-02 | NFR-01, NFR-02, Task 3.a | clarity | A-10 names a class of desktop ("mid-range laptop with integrated GPU") and A-18 a class of phone. The only machine in reach is an Apple M4 Pro (Mac16,7, `sysctl` 2026-12-09), well above mid-range, and no lane can reach a phone. Numbers from this Mac would overstate NFR-01, and NFR-02 cannot be measured at all | `sysctl -n machdep.cpu.brand_string hw.model`; discovery-package.md A-10, A-18 | Virgo names the reference desktop and phone (Brief §12 item 11). The spike labels every number from this Mac "not reference". Reference numbers are Virgo's inputs at the Task 3.a gate (A-120) | Virgo (A-120 awaiting confirmation) | accepted-risk | yes |
| CH-03 | NFR-17, A-88 | conflict | WI-04's hard limit for art is 124.8 MB of WebP (A-88, AC-FE-08). NFR-17 needs a 200-runner deal's art ready within 10 s at 50 Mbps, which is at most 62.5 MB before decoding. The ceiling allows art that breaks the requirement. As built, the 780 WebP strips total 1,032,510 bytes, so the ceiling is stale, not a live risk. NFR-11 v4 already keeps character art out of the 15 MB initial download | `find public/art/sprites -name '*.webp'` sum 2026-12-09: 1,032,510 bytes over 780 files; WI-04 Brief AC-FE-08; discovery-package.md NFR-11, NFR-17, A-17 | Set the arena's art budget at 15 MB for the whole roster, and ask Virgo to lower AC-FE-08's 124.8 MB to the same figure in WI-04's checker (Brief §12 item 12, A-121) | Virgo (A-121 awaiting confirmation) | accepted-risk | yes |
| CH-04 | NFR-02, launch | completeness | No deployment target is named anywhere. Launch row L1 of WI-01 and of WI-04 waits on one, this WI's launch needs one, and the phone in Task 3.a must reach the build somehow | WI-01 `launch.md` L1 open; WI-04 `launch.md` L1 open; `git remote -v` prints nothing | Task 3.a reaches the phone over the local network with `vite preview --host`. For launch, Virgo names a static host for `dist/` (Brief §12 item 13, A-122) | Virgo (A-122 awaiting confirmation) | accepted-risk | yes |
| CH-05 | design-spec.md "Art cell and sizes", "Asset and manifest rules" | consistency | The approved design spec still says idle 4, victory 6 and defeat 6 frames, with strips of 512 and 768 px. Virgo set 8 frames for every animation on 2026-12-08; FR-49 v4 and the merged sprites follow it (1024 x 128 for all four) | design-spec.md lines 100 and 118; handoff.md "Frames per animation"; discovery-package.md FR-49, A-63; `file public/art/sprites/V001/*.png` | The Brief binds the as-built layout. DC adds a dated erratum to the two spec sections (AC-DC-02) | Virgo (Virgo 2026-12-08: 8 frames for every animation) | answered | yes |
| CH-06 | design-spec.md "Arena atlas pages"; R-08 | feasibility | The spec's atlas plan (built at load, 96 px tier, 4 pages grouped by faction, leader drawn from the 128 px strip, about 64 MB) predates the art. FR-17 draws at most 10 characters, and idle, victory and defeat are needed only for those 10 (FR-50). Decoding every frame at 128 px would cost 408.9 MB (WI-04 Brief §4); decoding only what the camera draws costs a few MB. The spec itself leaves the figures to Task 3.a | design-spec.md "Asset and manifest rules"; WI-04 Brief §4 table; FR-17, FR-50 | Load each role's strips as textures on demand for the characters the camera draws, with a resident cap (ADR-003, A-106). The native-size run atlas is the measured fallback. Shown to Virgo at the Task 3.a gate | Virgo (A-106 awaiting confirmation) | accepted-risk | no |
| CH-07 | WI-02 and WI-03 seam | completeness | Nothing says who owns `src/main.ts`, `index.html`, `package.json`, the sprite loader, the registry loader, the frame loop, the Stop race control in the arena top bar, or the arena's strings. Sources contradict: WI-04's Brief and `art/README.md` give "the asset manifest, the loader" to WI-03, while the design spec names both WI-02 and WI-03 | WI-04 Brief §2 "Out of scope"; `art/README.md` "Not in scope"; design-spec.md "Asset and manifest rules"; `src/main.ts` comment | One owner per file, as in the Brief's seam table (A-104): WI-02 owns `src/arena/**`, the sprite loader and the frame loop; WI-03 owns `index.html`, `src/main.ts`, the registry loader, the portrait half of the manifest and Stop race | Virgo (A-104 awaiting confirmation) | accepted-risk | no |
| CH-08 | FR-31, A-72 | completeness | FR-31 needs a generic placeholder sprite set for all four animations. `public/art/` holds only `sprites/`, and no WI owns making the placeholder | `ls public/art` 2026-12-09; WI-04 Brief (M = 0, no placeholder delivered) | WI-02 draws it with WI-04's code route into `public/art/fallback/PLACEHOLDER/` (A-109) | Virgo (A-109 awaiting confirmation) | accepted-risk | no |
| CH-09 | Task 3.a | consistency | Task 3.a reads "195 distinct placeholder atlases at the 128 px art cell". The real art is merged (d336f20), so a spike on stand-ins measures the wrong pixels | discovery-package.md Epic-3 Task 3.a; handoff.md WI-04 merge 2026-12-09 | Run the spike on the merged `public/art/sprites/` | Virgo (the art is merged; Virgo approved all 8 batches) | answered | no |
| CH-10 | design-spec.md "Cell ... drawn with linear filtering" | consistency | The figures are drawn at 64 px and scaled 2x with nearest sampling (`provenance.json`). The spec draws non-leaders at 0.75x (96 px, 1.5 screen pixels per drawn pixel; 2.25 at 1080p). Linear filtering blurs pixel art; nearest gives uneven pixel widths. Neither was seen at real size | `public/art/sprites/V001/provenance.json` (`native_canvas_px` 64, `sampling` nearest); design-spec.md DA-03 | Default to nearest (A-107). Show both filters side by side at 1.0x and 0.75x at the Task 3.a gate; Virgo picks | Virgo (A-107 awaiting confirmation) | accepted-risk | no |
| CH-11 | C-01 | simpler-alternative | With at most 10 characters on screen, a DOM and CSS arena would need no renderer at all and add nothing to `package-lock.json` | FR-17; ADR-003 OPT-4 | Keep Phaser 4.2.1: Virgo chose it (decision 9, 2026-12-07). OPT-4 is scored in ADR-003 "Evaluation" and loses on that fit | Virgo (Virgo's decision 9: Phaser 4.2.1) | answered | no |
| CH-12 | FU-02; fonts | security-compliance | Adding Phaser, fonts and Playwright changes `package-lock.json`, which nobody has reviewed (FU-02). Loading fonts from Google's CDN would send every visitor's address to a third party | handoff.md FU-02; design-spec.md "Vietnamese gate" (fonts checked in Google Fonts CSS) | `package-lock.json` is a trunk path, read before the merge and before the first deployment. Fonts are self-hosted from npm packages (A-111). `npm audit` is a check row | Virgo (FU-02 places the review before the first deployment) | answered | no |
| CH-13 | design-spec.md "360 px" lines | consistency | The spec gives a 360 px arena layout, while Epic-5 owns "mobile". NFR-02 still needs a phone measurement here | discovery-package.md Epic-5 scope; design-spec.md 3 Arena "360 px" | WI-02 measures the phone in landscape with the 1280 x 720 stage; the 360 px reflow and sound go to WI-05 (A-112) | Virgo (A-112 awaiting confirmation) | accepted-risk | no |
| CH-14 | FR-17, FR-25, FR-26, NFR-03 | edge-case | Edge cases a lane would guess: a hidden tab that passes the finish, a timeout pick far behind the leader, a 1-runner race, 200 runners sharing the span at the start, a find whose target is already drawn, find during the countdown | A-16, A-34, A-74, BR-07; design-spec.md "Camera rules" and 3 Arena states | Each answered in the Brief's Implementation FAQ from the cited rules | strategist (from A-34, A-74, BR-07 and the design spec) | answered | no |
| CH-15 | FR-21, FR-50 | completeness | "WHEN all runners have stopped" has no duration, and no frame timing is stated for the four animations | FR-21; `public/art/sprites/V001/V001.anim.json` clips: idle 150 ms, run 80 ms, victory 120 ms, defeat 120 ms per frame | Frame timings come from the shared motion template; the finish moment lasts 1.5 s before the arena reports it (A-115) | Virgo (A-115 awaiting confirmation) | accepted-risk | no |
| CH-16 | FR-46 | completeness | FR-46 wants one string table, owned by the screens (WI-03), but the arena is built first and has its own strings | FR-46; design-spec.md "String table" | The arena keeps its keys in `src/arena/strings.ts`; WI-03's table imports them and its build check covers them (A-116) | Virgo (A-116 awaiting confirmation) | accepted-risk | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| Task 3.a | CH-02 | CH-04 | CH-09 | clean | CH-06 | clean | clean | clean | CH-01 | clean |
| FR-16 | clean | clean | clean | clean | clean | clean | clean | CH-14 | clean | clean |
| FR-17 | clean | CH-07 | clean | clean | CH-06 | clean | CH-11 | CH-14 | clean | clean |
| FR-21, FR-50 | clean | CH-15 | CH-05 | clean | clean | clean | clean | CH-14 | clean | clean |
| FR-25 | clean | clean | clean | clean | clean | clean | clean | CH-14 | clean | clean |
| FR-26, FR-27 | clean | clean | clean | clean | clean | clean | clean | CH-14 | CH-01 | clean |
| FR-31, FR-49 | clean | CH-08 | CH-05 | clean | clean | clean | clean | clean | clean | clean |
| FR-45, FR-46 | clean | CH-16 | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-01, NFR-02 | CH-02 | clean | clean | clean | clean | clean | clean | clean | CH-01 | clean |
| NFR-10, NFR-15 | clean | clean | CH-10 | clean | clean | clean | clean | clean | CH-01 | clean |
| NFR-11, NFR-17 | clean | clean | clean | CH-03 | clean | clean | clean | clean | CH-01 | CH-12 |
| Design spec v2, arena sections | clean | CH-13 | CH-05 | clean | CH-06 | clean | clean | clean | clean | CH-12 |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | Requirements v4 passed P2 with an observer round; no blocking clarity finding remains here except CH-02, carried by A-120 |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | FR-16, FR-17, FR-25 to FR-27, FR-31, FR-49, FR-50 are EARS; Stories 3.1 and 3.2 have Gherkin |
| DoR-03 | Measurable NFRs | met | Every NFR has a number; the numbers wait on Virgo (A-119) |
| DoR-04 | Glossary, one meaning per term | met | "Lead pack", "Lane", "Course strip" in D5; "race clock" vs "start countdown" (A-06) |
| DoR-05 | No conflict with ADRs or invariants | met | ADR-001 (engine draws no time or randomness) and INV-1 to INV-3 hold; ADR-002 untouched; the A-88 conflict is CH-03 |
| DoR-06 | Data known at field level | met | `Snapshot`, `Participant`, `Role` in `src/engine/types.ts`; the A-87 sprite layout |
| DoR-07 | Dependencies and owners named | met | WI-01 and WI-04 merged; the WI-03 seam is CH-07; FU-02 and FU-03 placed |
| DoR-08 | Out of scope listed | met | At least five items in the Brief §2 |
| DoR-09 | Blocking challenges closed | met | CH-05 answered; CH-01 to CH-04 accepted-risk on A-119 to A-122, awaiting Virgo |

## 5. Requirement rewrites

**Task 3.a** (current: "Spike, 200 runners with 195 distinct placeholder atlases at the 128 px art cell, lead-pack camera and course strip, on the reference desktop and phone; report fps median, 1% low, GPU memory, caption size and character scale").

Proposed: WHEN the Task 3.a harness runs a 60 s race of 200 runners on the merged role art, THE SYSTEM SHALL report median fps, 1% low fps, peak texture bytes, art bytes fetched, initial download bytes, placeholder frames shown for loaded roles, caption name height and character cell height, for each device it runs on, labelled with that device's model and browser version.

```gherkin
Scenario: Task 3.a reports on the merged art
  Given the harness at arena.html with n=200, clock=60 and a fixed seed
  When the race ends
  Then window.__arenaPerf holds medianFps, low1Fps, peakTextureBytes, artBytes and popInFrames
  And the report row names the device model and the browser version
```

**design-spec.md "Animations" line** (current: "idle 4 frames … victory 6 frames … defeat 6 frames"). Proposed erratum: "Every animation has 8 frames in a 1024 x 128 strip (FR-49 v4, Virgo 2026-12-08)."

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-104 | Seam with WI-03: one owner per file, as in the Brief's seam table | awaiting confirmation |
| A-106 | Run strips become textures for drawn roles, the top 20 and find targets; idle, victory and defeat only for drawn roles; at most 48 resident; the run atlas is the fallback | awaiting confirmation |
| A-107 | Nearest filtering by default; linear is compared at the Task 3.a gate | awaiting confirmation |
| A-109 | WI-02 draws the FR-31 placeholder set with WI-04's code route | awaiting confirmation |
| A-112 | The 360 px reflow and sound belong to WI-05 | awaiting confirmation |
| A-115 | Frame timings from the shared template; a 1.5 s finish moment | awaiting confirmation |
| A-116 | Arena strings live in `src/arena/strings.ts`; WI-03's table imports them | awaiting confirmation |
| A-119 | Proposed values for the performance targets are the package's; they bind nothing until Virgo answers before G0 | awaiting confirmation |
| A-120 | Proposed: Virgo names the reference devices; this Mac's numbers are always labelled "not reference" | awaiting confirmation |
| A-121 | Proposed art budget: 15 MB for the whole roster | awaiting confirmation |
| A-122 | Proposed: static hosting for launch; the spike uses LAN preview whatever the answer | awaiting confirmation |

The full text of every assumption, A-104 to A-122, is in the Brief §12.

## 7. Next step

READY-WITH-ASSUMPTIONS: hand off to the analysis, kept in ADR-003 section "Evaluation" as for WI-04 (ADR-002). The Brief carries CH-01 to CH-04 as blocking questions for Virgo at G0.
