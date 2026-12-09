# WI-20261204-02 QA test cases (Part 1, test design)

Brief: SB-WI-20261204-02-v2. Target: production build via `npm run build && npx vite preview` (http://localhost:4173), page `arena.html`, headed Chrome (`channel: 'chrome'`, A-113). Written from the Brief only; no build was read. Stories behind the Brief: discovery-package.md v4, Story 3.1 (Watch the race), Story 2.5 (language), Story 2.3/1.6 (finish, stop), FR-16/17/21/25/26/27/31/32/45/47/49/50, NFR-01..03, 08..10, 14..16. Jira keys: none.

Automation key: **auto** = Playwright spec in `specs/`; **cmd** = shell command check run by QA, recorded in results JSON; **manual** = by hand, reason given.

## Selector contract (section 8 of the Brief lists no test IDs; this is a proposal, see Gaps G-01)

Roles and names are used where the Brief fixes them (`role="timer"`, `aria-pressed`, `aria-disabled`, polite live region, status chip texts "Chuẩn bị" / "Đang đua" / "Đã về đích"). The rest are PROVISIONAL test IDs: `arena-overlay` (overlay root, carries `lang`), `arena-status`, `controls-slot`, `caption-plate`, `leaderboard-row`, `find-input`, `find-result` (list items), `find-live` (live region), `follow-leader`, `perf-panel`, `strip-pin`.

## Cases from the Brief

| TC | AC / story | Preconditions and data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01 / FR-32 build hygiene | Clean clone of merged branch; npm, network | Run the AC-FE-01 command: pin check script, `git ls-files pnpm-lock.yaml`, `npm ci`, `npm run typecheck`, `npm test`, `npm run build` | Every command exits 0; phaser is `4.2.1`; no `^`/`~` anywhere; pnpm-lock.yaml not tracked; `e2e` script is `playwright test`; other scripts unchanged vs main | cmd |
| TC-02 | AC-FE-02, AC-FE-03 / FR-31, FR-49 | `preloadArt` with V001 run strip 404, W076 run strip 1024x120, I131 good | Run preloadArt(['V001','W076','I131']) in the harness page (route-intercept the two strips); read result and console | `{loaded:1, failed:[V001,W076]}`; one `console.warn` per failed role naming role and reason; V001 and W076 draw the placeholder for idle, run, victory, defeat, tinted with faction colour | auto (assets spec) + vitest by FE |
| TC-03 | AC-FE-03 / FR-31 | public/art/fallback/PLACEHOLDER present | `check_sprites.py --self-test`; `check_sprites.py public/art/fallback --fallback`; `check_sprites.py public/art/sprites --totals`; `vitest run src/arena/placeholder.test.ts` | All exit 0; totals say 195 roles | cmd |
| TC-04 | AC-FE-04 / FR-17 | 200 runners, 14 inside span; then find target ranked 48th outside span | Plan camera; plan camera with cut to target | 10 drawn, leader 1.0x, rest 0.75x; with cut: span ends 1% ahead of target, target at 1.0x, still 10 lanes | manual: pure function, covered by `camera.test.ts` (FE); QA cross-checks drawn-count <= 10 in browser (TC-Q12) |
| TC-05 | AC-FE-04 / FR-16 | 200 runners at race time 0 | Open `arena.html?n=200&seed=1&clock=60` before start / READY frame | Lanes 0 to 9 drawn; depth row = lane mod 4 (baselines 282/314/346/378), back rows first | auto (arena-overlay spec reads caption-plate order) + vitest by FE |
| TC-06 | AC-FE-05 / FR-25 | n = 1, 2, 199, 200; runners at 0 and at finish | Plan strip; also look at the strip in the browser | 100 bins, counts sum to n; top-10 dots; pin label flips left within 15% of finish | manual: pure function, `strip.test.ts` (FE); visual check by screenshot in Part 2 |
| TC-07 | AC-FE-06 / A-104, A-105 | Fake Game recording calls | 5 frames RACING, 3 FINISHED; then run the AC-FE-06 grep and git diff | advance x5 with increasing now; snapshot x8; no other command; index.html, src/main.ts, src/engine unchanged | cmd |
| TC-08 | AC-FE-07 / A-106 | 120 distinct roles drawn over time; later a find on a rank-150 runner with no texture | Run residency tests; in browser read resident strip count via `window.__arenaTest` | Never > 48 strip textures; oldest last-wanted evicted, never one wanted this frame; placeholder + pop-in counted; cut starts within 250 ms with the role's own texture | manual: needs fake texture manager (`residency.test.ts`, FE); browser half automated only if hook exists (G-04) |
| TC-09 | AC-FE-08 / FR-47, NFR-09, NFR-10, NFR-14 | 1920x1080 and 1280x720; five 40-code-point Vietnamese names among 200; V060 | Run vi then en; measure `getBoundingClientRect`, computed font-size, scroll vs client size, contrast, `lang` | Names >= 12 px, no ellipsis, no overflow; clock digits >= 48 px at 1080p and `role=timer`; contrast >= 4.5:1; overlay `lang` vi then en | auto |
| TC-10 | AC-FE-09, AC-FE-10 / NFR-01 | Production build; Mac 1920x1080; seeds 1,2,3; n=200 clock=60 | Run harness 3 times; wait for FINISHED; read `window.__arenaPerf` | All ten perf fields present; page shows the same; report row says "Apple M4 Pro, not reference" | auto (perf spec) + report text by cmd |
| TC-11 | AC-FE-11 / FR-26, A-66 | Runners "Thu Hà", "Linh An", "Linh Bảo", "Linh Chi", "Đức" | Search `thu ha`, `Linh`, `duc`, `Zed` | one 3 s cut to Thu Hà; three listed; one 3 s cut to Đức; not found in active language | auto (needs names control, G-03) + vitest `find.test.ts` |
| TC-12 | AC-FE-11 / FR-27, BR-07 | A 3 s cut in progress; separately the START_COUNTDOWN | Press Follow leader; in countdown activate find and Follow leader | Camera back to leader next frame, toggle `aria-pressed=true`; in countdown nothing happens, both `aria-disabled` | auto |
| TC-13 | AC-FE-12 / FR-21, FR-50 | Winner drawn with 9 others; second scenario a timeout pick ranked 150th | Wait for the winner event; observe animations and `onFinishShown` count and time | Winner victory loop, 9 others defeat once and hold last frame; onFinishShown once at +1500 ms; timeout: camera cut to pick at 1.0x, victory | auto (needs hooks G-04, G-05) |
| TC-14 | AC-FE-13 / FR-45 | vi race, find cut in progress | `setStrings(en)` | All overlay strings English within 200 ms; focus unchanged; camera, cut, clock, leaderboard order unchanged | auto (needs hook G-04) |
| TC-15 | AC-FE-12 e | `prefers-reduced-motion: reduce` | Find cut and finish | Camera jumps; characters hold frame 0 | auto (emulateMedia) |
| TC-16 | AC-FE-14 / NFR-08, NFR-16 | Chrome with `--js-flags=--expose-gc`; `cycles=20` | Run 20 races stopped at 2 s; gc; read heap after cycle 1 and 20 | Heap within 10%; arena, sprites, textures reused | auto |
| TC-17 | AC-FE-10 | Spike report and handoff.md | grep for "Task 3.a gate" heading and Virgo quote; `git log` order of T-FE-10 commits vs the handoff entry | Heading present with quote; no T-FE-10+ commit precedes it | cmd |
| TC-18 | AC-DC-01, AC-DC-02 | Merged branch | `grep -q '^## Arena$' README.md`; `grep -c 'Erratum (2026-12' design-spec.md` = 2; `git diff main -- design-spec.md` shows only the two errata; doc_audit.py | Section holds harness params, API, seam table; exactly two dated errata, no other changed line | cmd |

## Cases the Brief lacks

| TC | AC / story | Preconditions and data | Steps | Expected | Mode |
|---|---|---|---|---|---|
| TC-Q01 | AC-FE-09 | Build served | Open `arena.html` with n=0, n=201, clock=21, clock=901, n=abc, seed missing | Page lists allowed ranges (n 1-200, clock 22-900) and does not start the race | auto |
| TC-Q02 | AC-FE-09 | n=1, n=200, clock=22, clock=900 | Open each | Race starts; no range message | auto |
| TC-Q03 | AC-FE-09 c | `npm run build` output | `test -f dist/arena.html dist/.nojekyll`; grep for `(src\|href)="/` | Files exist, no absolute asset paths; assets resolve under a sub-path (vite preview with `--base`-style path or file served from `/x/`) | cmd |
| TC-Q04 | AC-FE-08 a / NFR-03 | Race running | Sample `role=timer` text against wall clock every frame for 10 s | Shown value never differs from engine remaining by more than 100 ms; status chip follows Chuẩn bị, Đang đua, Đã về đích (EN equivalents per strings); `controls-slot` empty | auto |
| TC-Q05 | AC-FE-08 b, c / FR-47, DA-16 | 40-code-point names | Inspect leaderboard rows and caption plates | Leaderboard is an `ol` of exactly 10 in rank order; font shrinks 15 to 13 px before wrapping; captions at most 2 lines; one plate per drawn character, at most 10 plates | auto |
| TC-Q06 | AC-FE-11 a | Names as TC-11 | Search "", "   ", "ĐỨC", "thu hà" typed as NFD, " linh " | Empty/blank: no result and no panel; ĐỨC and NFD and trimmed forms match as TC-11 | auto |
| TC-Q07 | AC-FE-11 a, c | 12 runners named "Linh ..." | Search "Linh" | Exactly 10 listed, in rank order | auto |
| TC-Q08 | AC-FE-11 c | Several matches | ArrowDown/ArrowUp, Enter; observe live region | Selection moves; Enter starts cut to chosen runner; live region (polite) announces result; not-found text in vi and in en | auto |
| TC-Q09 | AC-FE-11 b / Q-07 | Cut in progress at t=1.5 s; new find | Find second name | 3 s restarts with the new target; a target already drawn gets no replacement, 1.0x, span re-centres | auto |
| TC-Q10 | AC-FE-11 d, e | State FINISHED | Inspect find input and Follow leader; pressed state during/after cut | Both `aria-disabled=true` and activation ignored in FINISHED; pressed while following, released during cut, press while released returns at once | auto |
| TC-Q11 | AC-FE-02, Q-12 | Route-abort `art/sprites/**` | Run n=200 | Race runs normally; every role listed failed; all drawn characters placeholder; one warn per role; no popInFrames counted | auto |
| TC-Q12 | AC-FE-02 b, c | Route fulfils run strip with `text/html` (200); another with a 1024x127 and a 1023x128 image | preloadArt | Each role in failed, with reason in warn; its other three strips not used | auto |
| TC-Q13 | AC-FE-04 / Q-06 | n=1 | Open harness | One character at 1.0x, one caption, one dot on strip, one leaderboard row; race finishes with that runner winner | auto |
| TC-Q14 | AC-FE-04 a | n=200 over a whole race | Poll plate count each frame | Never more than 10 plates; never fewer than min(n,10) | auto |
| TC-Q15 | AC-FE-12 a | START_COUNTDOWN then RACING | Observe frame cadence via test hook | Idle 150 ms/frame, run 80 ms/frame | manual: needs frame hook (G-04); `animation.test.ts` by FE |
| TC-Q16 | AC-FE-12 d | One race | Count `onFinishShown` calls and timing | Exactly once at +1500 ms, not repeated after FINISHED | auto (needs hook G-05) |
| TC-Q17 | AC-FE-14 a | Active arena | `setActive(false)`; read DOM visibility; count snapshot reads; `setActive(true)` | Hidden, no drawing, snapshot still read once per frame; resumes drawing | auto (hook G-04) |
| TC-Q18 | AC-FE-14 d | Mounted arena | `destroy()` | No canvas, overlay, listeners (count via getEventListeners in CDP), arena textures | auto (hook G-04) |
| TC-Q19 | AC-FE-09 b | Race running, then FINISHED | Read `window.__arenaPerf` before and after; `heapBytes` | Undefined/absent until FINISHED, complete at FINISHED; peak texture bytes <= 64 MB check recorded (DRV-03); heapBytes number in Chrome | auto |
| TC-Q20 | DRV-04 / AC-FE-10 | dist | Sum bytes of dist without `art/`; sum of `dist/art` | Initial download <= 15 MB; art <= 15 MB | cmd |
| TC-Q21 | NFR-09 | Arena page, vi and en | axe-core scan, colour-contrast and aria rules | No violations in overlay | auto |
| TC-Q22 | AC-FE-03 c / FR-31 | One role forced to placeholder | Screenshot at 1.0x | Greyscale figure tinted faction colour; faction symbol on caption plate only | manual: visual judgement |
| TC-Q23 | NFR-12 | Firefox, Safari on this Mac; Safari on iPhone | Open harness, run n=200 | Renders, finishes, text legible | manual: no automation in those browsers (A-33) |
| TC-Q24 | Q-04 | Hidden tab through the finish | Hide tab, wait past finish, return | FINISHED shown, finish moment starts; no catch-up animation | manual: tab visibility |
| TC-Q25 | Out-of-scope guard | Build | Open `index.html` | App shell does not mount the arena (AC-FE-06 f) | auto |

## Counts per acceptance criterion

| AC | Cases |
|---|---|
| AC-FE-01 | TC-01 (1) |
| AC-FE-02 | TC-02, TC-Q11, TC-Q12 (3) |
| AC-FE-03 | TC-02, TC-03, TC-Q22 (3) |
| AC-FE-04 | TC-04, TC-05, TC-Q13, TC-Q14 (4) |
| AC-FE-05 | TC-06 (1) |
| AC-FE-06 | TC-07, TC-Q25 (2) |
| AC-FE-07 | TC-08 (1) |
| AC-FE-08 | TC-09, TC-Q04, TC-Q05, TC-Q21 (4) |
| AC-FE-09 | TC-10, TC-Q01, TC-Q02, TC-Q03, TC-Q19 (5) |
| AC-FE-10 | TC-10, TC-17, TC-Q20 (3) |
| AC-FE-11 | TC-11, TC-12, TC-Q06 to TC-Q10 (7) |
| AC-FE-12 | TC-13, TC-15, TC-Q15, TC-Q16 (4) |
| AC-FE-13 | TC-14 (1) |
| AC-FE-14 | TC-16, TC-Q17, TC-Q18 (3) |
| AC-DC-01, AC-DC-02 | TC-18 (1) |

Total 43 cases (18 Brief, 25 added).

## Gaps (go to the user, not guessed)

- G-01 Section 8 gives no test IDs. The selector contract above is a proposal; FE must adopt or replace it before Part 2.
- G-02 The Task 3.a answer "Reference laptop: same as this Mac" contradicts AC-FE-10, which requires the row to say "Apple M4 Pro, not reference", and A-120 ("never stand in for a reference row"). Which wins? The iPhone model is still unnamed, so no reference phone row exists; DRV-02 cannot be tested yet.
- G-03 The harness has no way to set participant names or roles (only n, seed, clock, lang, cycles). TC-11, Q06 to Q09 need known names (a `names=` parameter or a hook). Also unspecified: which five lanes get the 40-code-point names (TC-09), and the harness default `lang` when omitted.
- G-04 No test hook is specified for the arena handle (`setStrings`, `setActive`, `destroy`), resident texture counts, frame timing or listener counts (TC-08, TC-14, TC-Q15 to Q18). A `window.__arenaTest` (or the harness's own controls) is needed; otherwise these stay manual or unit-only.
- G-05 `onFinishShown` and `onEvents` are callbacks with no observable output in the harness; TC-13 and TC-Q16 need an event log on the page.
- G-06 A deterministic timeout-pick scenario (TC-13 second part) needs a known seed and clock (min 22 s) at which the engine picks by timeout; the Brief states none. Found by search in Part 2, not by assumption.
- G-07 Harness behaviour when `createArena` throws `WEBGL_UNAVAILABLE` is unspecified (the Brief leaves the message to WI-03); no case written.
- G-08 NFR-01 and NFR-02 targets (median 55 fps, 1% low 45 fps) are measured data for the gate, not pass/fail on QA run, since the Mac is "not reference"; AC-FE-10 says "all TC pass". Is TC-10 pass = fields present, or = targets met?
- G-09 Phone, Firefox and Safari checks are manual with no named device; the iPhone model is not named (see G-02).
- G-10 AC-FE-08 e (contrast against "first opaque background") over canvas-backed text, and AC-FE-05's strip drawn in Phaser graphics, cannot be asserted from the DOM; strip checks are by screenshot only.
- G-11 AC-FE-12 c: "before (b)" ordering of cut vs victory for a timeout pick is stated but with no timing bound.
