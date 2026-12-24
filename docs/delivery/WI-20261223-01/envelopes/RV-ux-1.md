## Stage return: WI-20261223-01/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261223-01-v1 · **Skill:** ui-ux-designer-agent · **Date:** 2026-12-24T00:30:40Z

Part 1 (spec compliance): no S1 or S2. Nothing missing or misunderstood; one minor token drift (F-02). Part 2 (quality): no WCAG 2.2 AA failure introduced by this change on the primary path; one S3 and one pre-existing S3. Screens rendered from a scratch build of the integration branch (630e340; the later head f07fc23 changes README.md only).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| F-02 | S4-low | src/app/screens/dress.ts:16-17 | [spec] Lane FE. The design spec (Tokens) puts screen colours in theme data or theme-scoped custom properties. Night #140E38 and unlit window #2E2660 are constants in dress.ts, so a second theme that switches a screen décor on would draw the Christmas night. The shown colours are correct today. | When a second theme needs this village, add night and unlit to DecorColors in src/styles/themes.ts. No change needed before merge. | AC-FE-02, AC-FE-17 |
| F-01 | S3-medium | src/arena/overlay.ts:830 | [quality] Lane FE. The greeting chip is rarely readable on the track banners in a big race. The lead banner (stage y about 56 to 95) covers the banner chips' row (y 74.67 to 92.67). Sampled every 100 ms, vi, seed 1, 60 s: 200 runners, 25 percent chip shown 7 of 24 board-on-screen samples (0.7 s), 75 percent 12 of 23 (1.2 s), finish 47 of 52; 12 runners 29/34, 24/30, 37/46. The code follows the FR-193 hide rule and NFR-96 passes, because it counts only panel-free frames. The design spec's estimate of about 77 percent was mine and left out the lead banner. | No change before merge. Follow-up design decision: put the banner greeting on a line below the lead-banner band (as the finish chip is, at y 128), then re-run the visibility case. | AC-FE-06, AC-FE-07, AC-FE-14 |
| F-03 | S3-medium | src/app/screens/setup.ts:112 (select #setup-theme), src/app/dom.ts fitStage | [quality] pre-existing. Lane FE. At 375 x 812 the letterboxed stage makes the theme select about 37 x 13 CSS px (SC 2.5.8; axe target-size). Same result with Normal picked; this diff does not cause it (design spec A-586). | Separate phone-layout work item; nothing in this change. | NFR-95 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/evidence/rv-ux/ | screenshots | 12 PNGs: EN 1920, VI 1920 reduced motion, VI 375 x 812; setup, countdown, racing, winner, podium, results |

### Direction fidelity (direction A, Đêm làng, and the spec's arena parts)
| Element | State in the build | Seen |
|---|---|---|
| Village band, đình, lit and unlit windows, fir, moon with halo, bright star, still flakes (setup, podium, results) | present, matches the mock's places | rendered |
| Greeting line: one p[lang] after h1, 24 px Barlow Condensed 700, not live | present on the 3 screens, EN and VI | rendered |
| 5 reworded keys, word for word with the wording table | present; Normal words on the arena bar | rendered (setup, podium, results) |
| Removal when Normal is picked; keyboard focus stays on the select | present | rendered (keyboard change in EN) |
| State: success | correct | rendered |
| State: empty (no names), 1 or 2 places, 200 rows | décor independent of data | code only; not rendered by me |
| State: error (roster, CR-02 sprite fallback), loading | décor follows the theme pick only | code only; not rendered by me |
| Sleigh, reduced-motion still beside the moon, moon, star | present | rendered (app, reduced motion) and gate shot (mid-pass) |
| Greeting chips on banners and finish arch (y 128 to 146), hide rule | present; 0 overlaps with any text or control in the app samples | rendered |
| Big tree, props, lit windows S1 and S5 | present | rendered and gate shots |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| Scratch build | pnpm exec vite build --outDir <scratch>/dist --emptyOutDir | 0 | built; worktree dist untouched |
| App walk, 3 configurations | node app.cjs (Playwright + axe, scratch script) | 0 | axe wcag2a to 22aa: 0 violations at 1920 on setup, podium, results; at 375 only target-size on #setup-theme; no page errors; no sideways scroll |
| Keyboard and focus | same run | 0 | Tab order follows layout; 3 px solid outline on every stop; setup to results buttons reachable; initial focus on Final results and Race again; décor adds no focus stop |
| Accessible names | same run | 0 | names equal visible text, all distinct per screen, EN and VI; no clipped button |
| Contrast (computed) | python3 relative-luminance calculation | 0 | greeting on plate 13.05:1; chip text on green 8.17:1; lit window on plate 7.36:1 |
| Greeting chip visibility | node vis.cjs (harness, paused clock) | 0 | figures in F-01 |
| Normal at 375 x 812 | node n.cjs | 0 | same target-size result; 0 greeting or décor elements |
| Lane audit (from FE-2 envelope, not re-run) | audit_project.py | 0 | 0 findings |
| Unit, typecheck, build (from FE-2 envelope, not re-run) | pnpm test, pnpm typecheck, pnpm build | 0 | as reported by the lane |

### Acceptance criteria status
None

### Assumptions
- SC 2.2.2: the 8 s sleigh pass is decorative motion. I treat it as part of the race animation, stilled by prefers-reduced-motion (FR-197), as the design spec did; there is no in-page pause control.
- The diff's tests were read for the UI side only where the diff pages showed them; I judge no test as vacuous from that reading, but code and security lanes own test review.
- Web lookups: none needed.

### Open questions
- None

### Handoff notes for next lane
- The integration worktree had uncommitted changes that are not mine while I reviewed (perf/greeting-visibility.md, and untracked QA e2e files); I wrote nothing there.
