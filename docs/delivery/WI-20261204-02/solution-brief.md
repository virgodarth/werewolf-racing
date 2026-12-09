# SB-WI-20261204-02-v2: Solution brief

**Change log**

- **v2 (2026-12-09).** Virgo answered §12 items 1 to 13 (handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09"). Items 1 to 10: every recommended target accepted. Item 11: the reference devices are a mid-range laptop with integrated graphics and an iPhone; the phone is measured by hand in Safari (A-18 changes; QA automation stays on Chrome); naming the two models is now a precondition of T-FE-09, not of G0. Item 12: 15 MB art budget. Item 13: GitHub Pages from a repository Virgo creates and owns. Effects: DRV-02, AC-FE-02 (a), AC-FE-09 (c), AC-FE-10, T-FE-08, T-FE-09, the seam row for `vite.config.ts` (relative `base`), §7 `spriteUrl`, §10 steps, kill switch and exposure, §12 items 1 to 13 and A-119 to A-122. v1 is kept as `solution-brief-v1.md`.
- **v1 (2026-12-09).** Proposed; two observer rounds, fixes applied.

## 1. Header

**Brief:** SB-WI-20261204-02-v2
**Work item:** WI-20261204-02
**Type:** feature
**Version:** 2
**Status:** accepted
**Accepted:** by Virgo at G0, 2026-12-09 (handoff.md)
**Risk tier:** trunk (it adds the first runtime dependencies to `package.json` and `package-lock.json`, edits `vite.config.ts`, which is build configuration, and creates `src/arena/index.ts` and `src/arena/arena.ts`, the module WI-03 and WI-05 will call and the frame loop that drives the engine's time; it cannot be turned off by a flag. Undone by reverting the WI's commits; nothing is deployed. These five files are the trunk paths in §10)
**Readiness:** RR-WI-20261204-02-r1 (READY-WITH-ASSUMPTIONS)
**ADR:** ADR-003 (proposed: OPT-1, role strips loaded on demand on a Phaser 4.2.1 stage, text in HTML)
**Analysis record:** ADR-003, section "Evaluation" (the analysis is kept in the ADR, as for WI-04; no separate file)
**Date:** 2026-12-09
**Source:** docs/discovery/werewolf-chase/discovery-package.md version 4 (accepted at P2 2026-12-08), backlog item Epic-3 (Task 3.a, Stories 3.1 and 3.2); design spec v2 (approved at P3 2026-12-07); handoff.md answers to 2026-12-09, FU-02 to FU-04

**Decision:** the arena is a Phaser 4.2.1 stage that draws at most 10 characters around the leader and a course strip of every runner, with captions, leaderboard, clock and find in HTML over it. Each role's strips are fetched once as bytes; a run strip becomes a texture when its role is drawn, in the top 20 or a find target, and idle, victory and defeat only for the at most 10 drawn characters (one animation each), at most 48 strips resident (ADR-003). Task 3.a runs first on the merged art and ends at a gate where Virgo decides go or no-go against his confirmed targets: median ≥ 55 fps on the reference desktop, ≥ 30 fps on the reference phone, peak texture memory ≤ 64 MB. We accept a small texture upload whenever a new role nears the camera, because it keeps decoded memory near 27 MB (25.2 MB of role strips plus 2.1 MB of placeholder) against the 64 MB phone budget, and the spike measures that cost before the rest is built.
**Virgo's answers (2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09"):** every performance target as recommended; reference devices a mid-range laptop with integrated graphics and an iPhone measured in Safari, the two models named before T-FE-09; 15 MB art budget; GitHub Pages for deployment. §12 has no open question.
**Assumptions to confirm** (accepting the Brief accepts A-104 to A-118; to decline one, name it and the strategist issues v2 without it): the seam with WI-03 (A-104), the frame loop (A-105), strips on demand (A-106), nearest filtering (A-107), HTML text (A-108), the placeholder set (A-109), the measuring method (A-110), self-hosted fonts (A-111), the 360 px reflow in WI-05 (A-112), Playwright with installed Chrome (A-113), the harness page in the build (A-114), animation timing (A-115), arena strings (A-116), the Task 3.a time box (A-117) and the token file (A-118).
**Terms:** "the harness" is `arena.html`, a page that runs a race with test names and no screens. "The gate" is the Task 3.a gate, Virgo's own message after the spike report. WI-03 is the screens and host flow (WI-20261204-03). A "strip" is one animation of one role: 1024 x 128 px, 8 cells of 128 px (A-87). "Drawn" means placed on the stage by the camera plan (at most 10).
**Key to other IDs:** A-nn are assumptions (A-01 to A-74 in discovery-package.md §7; A-75 to A-81 in the WI-01 Brief, for example A-77, a stop near a finish; A-82 to A-103 in the WI-04 Brief, for example A-86 batches, A-87 the sprite layout, A-88 the art byte budget; A-46, the TypeScript lane, in the WI-01 Brief; A-104 to A-122 here). DA-nn are design assumptions and E-nn design-review items (`design/design-spec.md`, `design/design-review.md`; E-22 is compressed GPU textures). CH-nn are challenges in `readiness-review-r1.md`. FU-02 to FU-04 are backlog follow-ups in handoff.md. L1 is the first row of a launch checklist (`launch.md`): the merged commit runs in the target environment. Gates: G0 accepts this Brief, G1 starts the build, G3 is build complete after review, G4 approves the merge, G5 is launch (contract §2).

## 2. Goal

The room watches up to 200 runners race: the leaders as legible characters, everyone on a course strip, the clock and the top 10, and the host can find any name. It runs within the phone's memory and is proved on the real art before it is finished.

**Done when:** the Task 3.a gate is recorded in handoff.md with Virgo's go; every AC in §5 is met on main; and `npm ci`, `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e` exit 0. Launch (G5) follows the merge and the first GitHub Pages deployment.

**Out of scope:**

- the Setup, Reveal and Winner screens, the app shell, the registry loader, the portrait half of the asset manifest, Stop race and its dialog, and the language, sound and fullscreen toggles (WI-03);
- sound, pace-to-clock, confetti and the 360 px portrait reflow (WI-05, A-112);
- compressed GPU textures (E-22) and the native-size run atlas (ADR-003 OPT-2), unless the gate asks for one: either is a new Brief version;
- any change to the engine (`src/engine/**`) or to the art layout and checker of WI-04;
- deploying: the target is GitHub Pages (Virgo, 2026-12-09), and the deployment is Virgo's launch step, not a build task.

## 3. Chosen approach

1. **Task 3.a first** (T-FE-01 to T-FE-09): the real modules are built in their simplest complete form, driven by the harness on the merged art, and measured. The lane returns NEEDS-DECISION with the report. Nothing after T-FE-09 starts before Virgo's gate message.
2. **The frame loop** (A-105): one arena per page, bound to the one `Game`. Each rendered frame it calls `game.advance(performance.now())` while the state is START_COUNTDOWN or RACING, then `game.snapshot()` once, and draws from it. It calls no other command and attaches nothing to engine objects, which are frozen (FU-04). It keeps its own per-lane state in its own arrays.
3. **Textures** (ADR-003, A-106): `preloadArt` fetches each role's four strips as bytes behind Setup. Each frame the arena works out which strips it wants: the run strip of every drawn role, of the 20 highest-ranked runners and of a find or timeout-pick target; the idle strip of the roles drawn at the start (lanes 0 to 9, A-74), requested in READY, before the countdown, so they are ready on its first frame; once a winner is recorded, the victory strip of the winner and the defeat strip of each other drawn role. That is at most 41 strips at once (31 run plus 10 of one other animation). A wanted strip gets a texture; a cut waits up to 250 ms for its target's. At most 48 strips are resident; when full, the strip wanted least recently is removed, never one wanted this frame. The faction-tinted placeholder set (FR-31) is always resident, outside the cap, and stands in until a texture is ready, or for every animation of a role whose art failed (FR-49).
4. **Text** (A-108): captions, leaderboard, clock and course-band controls are HTML over the 1280 x 720 stage, scaled together by min(width / 1280, height / 720) (DA-01).

**Figure: WI-03 mounts the arena once and sends every engine command except two; the arena alone advances time and reads snapshots**

```mermaid
flowchart LR
    subgraph W3["WI-03 owns"]
        SH["index.html + src/main.ts: app shell, screens, registry loader"]
        ST["Stop race, toggles (mounted in controlsSlot)"]
    end
    subgraph W2["WI-02 owns: src/arena/**"]
        PA["preloadArt: strip bytes, behind Setup"]
        AR["createArena: frame loop, camera plan, course strip"]
        TX["Resident textures, at most 48, plus placeholder"]
        OV["HTML overlay: clock, captions, leaderboard, find"]
        HN["arena.html harness + perf recorder (Task 3.a)"]
    end
    EN["src/engine/index.ts (WI-01, frozen)"]
    ART["public/art/sprites/id/anim.webp (WI-04, A-87)"]
    SH -->|"calls at page load"| PA
    SH -->|"mounts once, passes game, roles, strings"| AR
    ST -->|"stopRace(nowMs) direct to the engine"| EN
    AR -->|"advance(now), snapshot() per frame"| EN
    AR -->|"onEvents, onFinishShown"| SH
    PA -->|"fetch once"| ART
    AR --> TX
    AR --> OV
    HN -->|"stands in for WI-03"| AR
```

### Seam with WI-03 (A-104)

WI-02's Brief comes first and WI-03 builds on it. One owner per file; WI-03 imports from `src/arena/index.ts` and edits nothing under `src/arena/`.

| Item | Owner | How the other side uses it |
|---|---|---|
| `index.html`, `src/main.ts` (the app shell) | WI-03 | WI-02 does not edit them (AC-FE-06). The harness has its own entry, `arena.html` |
| `package.json` dependencies | WI-02 adds `phaser` 4.2.1, `@fontsource/barlow-condensed`, `@fontsource/be-vietnam-pro` and, as a devDependency, `@playwright/test`, all pinned exactly, plus the `e2e` script | WI-03 adds its own after WI-02 merges; the two never edit it at the same time |
| `package-lock.json` | written by `npm install` only, in WI-02's T-FE-01 | read before the merge (trunk path) and before the first deployment (FU-02) |
| `vite.config.ts` | WI-02 adds `arena.html` as a second build input (`build.rolldownOptions.input`, Vite 8) and sets `base: './'`, so the build runs from a GitHub Pages project path (`https://<owner>.github.io/<repo>/`) without knowing the repository name | WI-03 keeps it; whether the harness stays in the deployed build is a gate decision |
| Registry loading (Story 4.1, FR-43, FR-44) | WI-03 | the arena receives the validated `roles` array |
| Sprite half of the asset manifest (FR-30, FR-32) | WI-02: `spriteUrl(roleId, anim)` maps a role id to `<base>art/sprites/<id>/<anim>.webp` (A-87). There is no manifest file | WI-03's Winner screen uses `spriteUrl` for the 256 px victory pose |
| Portrait half of the asset manifest (FR-36) | WI-03 | not used by the arena |
| Art preloading (A-68, NFR-17) | WI-02 provides `preloadArt(roleIds, onProgress)` | WI-03 calls it at page load and shows the progress on Reveal |
| FR-31 placeholder sprite set | WI-02 (A-109) | WI-03 may use it for a placeholder victory pose |
| Frame loop, `advance()` and `snapshot()` per frame | WI-02 (A-105) | WI-03 calls every other command: `confirmSetup`, `revealDone`, `startRace`, `stopRace`, `celebrationStarted`, `restart`, `newRace` |
| Arena top bar | WI-02 draws the clock and status chip and exposes an empty `controlsSlot` element | WI-03 mounts Stop race and the toggles in it |
| Arena strings | WI-02: `src/arena/strings.ts`, Vietnamese and English for the arena's keys, taken from the design string table (A-116) | WI-03's string table imports them; FR-46's build check is WI-03's |
| Name folding for find (A-66) | WI-02: `findRunners(query, participants)` in `src/arena/find.ts`, exported from `index.ts` | WI-03's Reveal find reuses it |
| Design tokens and fonts | WI-02: `src/styles/tokens.css` (the whole token table of the design spec, A-118) and `src/styles/fonts.css` | WI-03 imports both and does not edit them |

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | A 60 s race of 200 runners on the reference laptop (mid-range, integrated graphics) at 1920x1080 in Chrome (NFR-01) | median ≥ 55 fps and 1% low ≥ 45 fps (A-22, confirmed 2026-12-09) |
| DRV-02 | The same race on the reference phone, an iPhone, in Safari, landscape (NFR-02; A-18 as changed by Virgo 2026-12-09) | median ≥ 30 fps (A-23, confirmed 2026-12-09) |
| DRV-03 | The same race on the reference phone | peak texture bytes ≤ 64 MB (confirmed 2026-12-09); expected at most about 27 MB: 48 strips at 524,288 bytes (25.2 MB) plus the placeholder's 4 strips (2.1 MB) |
| DRV-04 | First load, then a 200-runner deal, at 50 Mbps (NFR-11, NFR-17) | initial download ≤ 15 MB (A-17, NFR-11), counted as the uncompressed bytes of `dist/` without `art/`; art ≤ 15 MB for the roster (Virgo, 2026-12-09), measured 1,032,510 bytes. The 5 s to an interactive Setup (A-26, confirmed 2026-12-09) is measured by WI-03, which owns Setup |
| DRV-05 | Any race frame at 1280x720 and 1920x1080, in both languages (NFR-09, NFR-10, NFR-14, NFR-15) | names ≥ 12 px tall at 1080p; clock digits ≥ 48 px at 1080p; character cells 77 to 128 px at 720p (115 to 192 at 1080p), leader at 1.0x; 0 clipped strings |
| DRV-06 | WI-03 builds the screens after this WI merges | 0 files under `src/arena/` in WI-03's diff; the arena calls only `advance` and `snapshot` |
| DRV-07 | Find a name during a race (FR-26, FR-27) | one match: camera cut within 250 ms (it waits for the target's texture, AC-FE-07 e), for 3 s (A-32, confirmed 2026-12-09), then back to the leader |

**Task 3.a gate.** After T-FE-09 the FE lane returns NEEDS-DECISION with `docs/delivery/WI-20261204-02/spike/task-3a-report.md`. Commands prove the harness and report the bytes, texture memory and this machine's frame rate, labelled "Apple M4 Pro, not reference". The reference laptop (Chrome) and iPhone (Safari, by hand) numbers are measured on the two models Virgo names before T-FE-09, reached over the local network with `vite preview --host` (A-122), and entered in the report. Virgo decides:

1. **Go or no-go** on ADR-003 OPT-1, from the measured median fps, 1% low, peak texture bytes, art bytes and initial download against the targets he set at G0. The recommended bar for go on the reference phone also needs `popInFrames` = 0 and `uploadLongFrames` ≤ 2 per 60 s race; above either, OPT-2 is the recommended next step. Frames within 250 ms after the winner is recorded are not counted in `popInFrames`; a placeholder shown in them is counted in `finishPlaceholderFrames` instead, which the gate also reports, so Virgo sees how long the finish shows placeholders.
2. **If no-go:** the native-size run atlas (ADR-003 OPT-2) when uploads cost frames, or compressed textures (E-22) when memory is over budget. Either is a new Brief version before the build goes on.
3. **Filtering:** nearest or linear, seen side by side at 1.0x and 0.75x at 1920x1080 (A-107).
4. **Camera:** the 15% span and the 0.75x scale of non-leaders, seen moving (DA-02, DA-03); keep or name new numbers.
5. **Harness in the deployed build:** keep `arena.html` deployed, so that the first deployment can close launch row L1 of WI-01, WI-04 and this WI, or build it only locally, so that L1 closes later on WI-03's deployed app.

The orchestrator quotes his message in handoff.md under a heading containing "Task 3.a gate". Time box: 2 working days of lane time from T-FE-01 to the report (A-117); past that, the orchestrator asks Virgo whether to go on.

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database (A-11, NG-03) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process or decision model; the D19 and D20 models are analysis only | - | - | - |
| BE | backend-principal-agent | not applicable: no server (A-11) | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 (A-46) | `src/arena/**`, `src/styles/**`, `arena.html`, `e2e/**`, `playwright.config.ts`, `vite.config.ts` (one input added), `package.json` and `package-lock.json` (T-FE-01 only), `public/art/fallback/PLACEHOLDER/`, `tools/art/check_sprites.py` (the `--fallback` option only), `docs/delivery/WI-20261204-02/spike/` | AC-FE-01 to AC-FE-14 | G0; FU-03 done first (the expired pins of nextjs-principal-agent, nextjs-reviewer-agent, qa-automation-agent and delivery-orchestrator refreshed); Virgo's two reference models named before T-FE-09; the Task 3.a gate before T-FE-10 | code, tests, spike report with screenshots, `audit_project.py` report |
| MO | mobile-principal-agent | not applicable: no native app; the phone runs the web page | - | - | - |
| RV | nextjs-reviewer-agent | FE diff, with a break-it pass (trunk): frame loop against INV-1 and FU-04, resident cache under eviction and failed loads, camera plan at the cap of 10 and during cuts, HTML overlay against NFR-14, and `package-lock.json` (FU-02). Virgo judges the look at the gate, not RV | reviewer PASS; no open S1 or S2; at least three `break-it:` rows; `npm audit --omit=dev` row | FE | one review envelope |
| QA | playwright-qa-agent | TC-01 to TC-18 on the production build served by `vite preview` on this Mac (Chrome, headed), plus the reference-device rows entered at the gate | all TC pass | G3 | run report, JUnit, traces, screenshots |
| DC | technical-writer-agent | `README.md`: an "Arena" section (harness, public API, seam with WI-03, how to measure); the erratum in `design/design-spec.md` (CH-05) | AC-DC-01, AC-DC-02 | G3 | doc diffs, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | (a) `package.json` `dependencies` holds `phaser` `4.2.1` (C-01, context-scan.md), `@fontsource/barlow-condensed` and `@fontsource/be-vietnam-pro`, and `devDependencies` adds `@playwright/test`, every version exact (no `^` or `~`). At T-FE-01 the FE lane reads each version with `npm view <pkg> version`, checks `@playwright/test` against the Playwright security floor of its own lane skill, and records the commands, their output, the floor and the date in its envelope. (b) `package-lock.json` is written by `npm install` only. (c) `pnpm-lock.yaml` is not tracked. (d) Scripts gain `"e2e": "playwright test"`; existing scripts are unchanged. (e) A clean install builds | `node -e "const p=require('./package.json');const all={...p.dependencies,...p.devDependencies};if(p.dependencies.phaser!=='4.2.1'\|\|Object.values(all).some(v=>/^[~^]/.test(v)))process.exit(1)" && test -z "$(git ls-files pnpm-lock.yaml)" && npm ci && npm run typecheck && npm test && npm run build` |
| AC-FE-02 | `src/arena/assets.ts`: (a) `spriteUrl(roleId, anim)` returns `${import.meta.env.BASE_URL}art/sprites/<roleId>/<anim>.webp`, so it works under a GitHub Pages project path, for `anim` in idle, run, victory, defeat; no other image path is used (FR-32). (b) `preloadArt(roleIds, onProgress?)` fetches each role's four strips once into memory, reports `loaded / total` after each role, and resolves with `{ loaded, failed }`, never rejecting; a fetch error, a non-image response or a decode error lists the role in `failed`. (c) A decoded strip that is not 1024 x 128 is rejected (FR-49), and then the role has no sprite set: it is listed in `failed` and uses the placeholder set for all four animations (FR-31), even if its other strips are good. (d) Each failed role id is logged once with `console.warn`, naming the role and the reason | `npx vitest run src/arena/assets.test.ts` (fake fetch and decoder: good set, 404, HTML response, wrong width, wrong height; a role with one bad strip uses the placeholder for all four) |
| AC-FE-03 | (a) `public/art/fallback/PLACEHOLDER/` holds the four strips (WebP and PNG), rig, anim file and `provenance.json`, made with WI-04's code route: one greyscale figure with a 2 px dark outline and no faction symbol baked in, 8 frames for every animation (A-109). (b) `tools/art/check_sprites.py` gains `--fallback`: it checks only the folder `PLACEHOLDER` under the given root, skips the roster-id check and clause (j) (the placeholder is no roster role and has no concept), and runs every other clause; its self-test gains a passing and a failing placeholder case. Today the checker rejects any folder that is not a roster id. (c) At runtime its frames are tinted with the role's faction colour from the registry (`setTint`), and the faction symbol is drawn on the caption plate, not the sprite. (d) `public/art/sprites/` is unchanged, so `--totals` still counts 195 | `.venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py public/art/fallback --fallback && .venv-art/bin/python tools/art/check_sprites.py public/art/sprites --totals && npx vitest run src/arena/placeholder.test.ts` |
| AC-FE-04 | `src/arena/camera.ts` `planCamera(snapshot, cut)` returns the drawn lanes with their scale, depth row and x: (a) at most 10 lanes, the highest-ranked inside a span of 15% of the course ending 0.8% ahead of the leader, ties by lane order (FR-17, A-74, DA-02); (b) at race time 0 the first 10 by lane; (c) during a cut, the span ends 1% ahead of the target, and a target not already drawn replaces the lowest-ranked drawn lane, so never more than 10; (d) the leader, or the cut target during a cut, at scale 1.0 and every other drawn lane at 0.75 (DA-03, NFR-15); (e) depth row = lane mod 4, baselines at stage y 282, 314, 346 and 378, back rows drawn first (FR-16, DA-04); (f) x within stage 70 to 890; (g) no input from role or name, and the result does not change the engine (INV-2) | `npx vitest run src/arena/camera.test.ts` |
| AC-FE-05 | `src/arena/strip.ts` `planStrip(snapshot, pinLane, span)` returns: (a) 100 density bins, one per 1% of the course, whose counts sum to the runner count for every input (INV-3, FR-25); (b) top-10 dots; (c) the found runner's pin and its label side, flipped left within 15% of the finish (DA-06); (d) the camera bracket matching `planCamera`'s span. The strip is drawn with Phaser graphics, with a 2 px plate ring on the bracket and dots | `npx vitest run src/arena/strip.test.ts` |
| AC-FE-06 | Frame loop and seam (A-104, A-105): (a) `createArena` runs one loop that, while the snapshot state is START_COUNTDOWN or RACING, calls `game.advance(performance.now())` once per rendered frame and then `game.snapshot()` once, and forwards every non-empty event list to `onEvents`; (b) in any other state it calls only `snapshot()`; (c) no file under `src/arena/` except `harness.ts` and tests calls another `Game` command; (d) nothing writes to an engine object (FU-04); (e) `src/arena/index.ts` exports nothing beyond `createArena`, `preloadArt`, `spriteUrl`, `arenaStrings` (from T-FE-07), `findRunners` (from T-FE-10, AC-FE-11 f) and types; (f) `index.html`, `src/main.ts` and `src/engine/**` are unchanged by this WI; (g) every file under `src/arena/` imports the engine only through `../engine` (its `index.ts`), which WI-01's `boundary.test.ts` d4 checks | `npx vitest run src/arena/loop.test.ts src/engine/boundary.test.ts && ! grep -rnE "\.(confirmSetup\|revealDone\|startRace\|stopRace\|celebrationStarted\|restart\|newRace)\(" src/arena --include=*.ts --exclude=*.test.ts --exclude=harness.ts && git diff --quiet "$(git merge-base HEAD main)" -- index.html src/main.ts src/engine` |
| AC-FE-07 | `src/arena/residency.ts` (A-106): (a) each frame the wanted strips are: run for every drawn role, the 20 highest-ranked runners and a find or timeout-pick target; idle for the roles drawn at the start (lanes 0 to 9), together with the run strips of the start's top 20, requested while the state is READY, before START_COUNTDOWN; once a winner is recorded, victory for the winner and defeat for each other drawn role; every wanted strip without a texture gets one; (b) at most 48 strip textures are resident; each wanted strip's last-wanted time is set to the current frame; when full, the strip with the oldest last-wanted time is removed from Phaser's texture manager before a new one is added, and a strip wanted this frame is never removed; the placeholder set is outside the cap; (c) `popInFrames` counts frames in which at least one drawn character whose role is not in `preloadArt`'s `failed` list is shown with the placeholder because its texture is not ready yet; countdown frames count; roles in `failed` never count; frames within 250 ms after the winner is recorded are not counted in `popInFrames`; a placeholder shown in them is counted in `finishPlaceholderFrames` instead, which the gate also reports; (d) `peakTextureBytes` is the running maximum of the sum of width x height x 4 over every texture in the texture manager; (e) a find cut and a timeout-pick cut start when the target's texture is ready or 250 ms after the request, whichever comes first; (f) `uploadLongFrames` counts frames longer than 50 ms in which a texture was created | `npx vitest run src/arena/residency.test.ts` (fake texture manager: wanted set per state, idle and run requested in READY, the 250 ms finish exclusion, cap, eviction by last-wanted time, a wanted strip never evicted, pop-in count with and without failed roles, byte sum) |
| AC-FE-08 | HTML overlay (A-108), at 1280x720 and 1920x1080, in both languages: (a) top bar: the clock as `role="timer"`, time remaining from `snapshot().remainingMs`, digits ≥ 48 px tall at 1080p (NFR-09) and updated on every frame where the shown value changes (NFR-03); the status chip ("Chuẩn bị", "Đang đua", "Đã về đích"); and an empty `controlsSlot`; (b) caption rail: one plate per drawn character in rank order, participant name on at most 2 lines, never cut, never with an ellipsis (FR-47), ≥ 12 px tall at 1080p (NFR-10); (c) leaderboard: an ordered list of the top 10, names shrinking from 15 to 13 px before wrapping (FR-47, DA-16); (d) the overlay root's `lang` attribute equals the active language, and `arenaStrings.vi` and `arenaStrings.en` have the same keys, none empty; (e) every overlay text element has a contrast ratio ≥ 4.5:1 against the first opaque background behind it (NFR-09) | `npx vitest run src/arena/strings.test.ts && npx playwright test e2e/arena-overlay.spec.ts` (sizes measured with `getBoundingClientRect` and computed font size; clipping as `scrollWidth > clientWidth` or `scrollHeight > clientHeight`, with five 40-code-point Vietnamese names and V060's role name in the samples, NFR-14; contrast computed from the computed `color` and the nearest ancestor's non-transparent `background-color` by the WCAG 2.2 formula; `lang` read from the overlay root) |
| AC-FE-09 | Harness and recorder (Task 3.a): (a) `arena.html?n=<1-200>&seed=<uint32>&clock=<22-900>&lang=<vi\|en>` builds a game from `docs/discovery/werewolf-chase/role-roster-195.json` (identical to the engine's test fixture, checked 2026-12-09; WI-01's `boundary.test.ts` d4 forbids a shipped file outside `src/engine/` from importing any engine path but `index.ts`) with generated names, preloads art, mounts the arena and starts the race; (b) `src/arena/perf.ts` records each frame's duration and, at FINISHED, sets `window.__arenaPerf` to `{ device, medianFps, low1Fps, longFrames, uploadLongFrames, peakTextureBytes, artBytes, popInFrames, finishPlaceholderFrames, heapBytes }` (`heapBytes` null where the browser has no `performance.memory`) and shows the same on the page; (c) `npm run build` emits `dist/arena.html` and `dist/.nojekyll` (from `public/.nojekyll`, so GitHub Pages serves every file as built), and neither HTML file refers to an asset by an absolute `/` path | `npx vitest run src/arena/perf.test.ts && npm run build && test -f dist/arena.html && test -f dist/.nojekyll && ! grep -qE '(src|href)="/' dist/index.html dist/arena.html` |
| AC-FE-10 | `docs/delivery/WI-20261204-02/spike/task-3a-report.md` has one row per device and browser run, each with model, browser version, viewport, median fps, 1% low, `uploadLongFrames`, peak texture MB, art MB, popInFrames, finishPlaceholderFrames, initial download (the uncompressed bytes of `dist/` without `art/`, as DRV-04), caption name px and leader and non-leader cell px at 1080p; screenshots of nearest and linear filtering at 1.0x and 0.75x; and the line "Apple M4 Pro, not reference" on this Mac's row. Virgo's gate answer is quoted in handoff.md | `test -s docs/delivery/WI-20261204-02/spike/task-3a-report.md && grep -q "not reference" docs/delivery/WI-20261204-02/spike/task-3a-report.md && grep -q "Task 3.a gate" docs/discovery/werewolf-chase/handoff.md` |
| AC-FE-11 | Find and follow (FR-26, FR-27, A-66, A-67, BR-07): (a) `findRunners(query, participants)` folds both sides by trim, NFC, case fold and diacritic removal with đ read as d, matches by prefix, and returns one lane, up to 10 lanes in rank order, or none; an empty query returns none and shows nothing; (b) one match pins the runner on the strip and cuts the camera to it (starting as AC-FE-07 e says) for 3,000 ms of wall clock, then returns to the leader; a new find during a cut restarts the 3 s with the new target; (c) several matches list up to 10 to choose from (arrow keys, Enter); none says not found in the active language; the result is announced in a polite live region; (d) Follow leader is a `aria-pressed` toggle: pressed while following, released during a cut, pressing it while released returns at once; (e) find and Follow leader are shown disabled (`aria-disabled`, activation ignored) in START_COUNTDOWN and FINISHED; (f) `src/arena/index.ts` exports `findRunners` | `npx vitest run src/arena/find.test.ts && npx playwright test e2e/arena-find.spec.ts` |
| AC-FE-12 | Animations by state (FR-50, FR-21, A-115): (a) idle at 150 ms a frame for drawn characters in START_COUNTDOWN; run at 80 ms in RACING; (b) on the `winner` event, victory (120 ms, looping) for the winner and defeat (120 ms, once, holding the last frame) for every other drawn character; (c) on a timeout pick the camera cuts to the picked runner, drawn at 1.0x, before (b); (d) 1,500 ms after the `winner` event the arena calls `onFinishShown()` exactly once per race; (e) under `prefers-reduced-motion` camera moves are cuts and characters hold frame 0 of their animation | `npx vitest run src/arena/animation.test.ts && npx playwright test e2e/arena-finish.spec.ts` |
| AC-FE-13 | Language (FR-45): `handle.setStrings(strings, lang)` replaces every overlay string within 200 ms, keeps focus where it was, and changes nothing in the game, the camera or the find state | `npx playwright test e2e/arena-language.spec.ts` |
| AC-FE-14 | Lifecycle (NFR-08, NFR-16, A-25): (a) `handle.setActive(false)` hides the arena and stops drawing, but the arena still reads `snapshot()` once per animation frame so that its wanted strips stay current (READY happens while WI-03 shows Reveal); `setActive(true)` resumes drawing; (b) after a race ends by a winner or a stop, the next race reuses the arena, its pooled sprites and its resident textures; (c) in the harness with `cycles=20` (each race stopped by the harness 2 s after it starts), JS heap after a forced garbage collection at the end is within 10% of heap after the first cycle; (d) `handle.destroy()` removes the canvas, the overlay, every listener and every texture it created | `npx playwright test e2e/arena-cycles.spec.ts` (Chrome launched with `--js-flags=--expose-gc`) |
| AC-DC-01 | `README.md` has a section "Arena" covering the harness and its query parameters, the public API of `src/arena/index.ts`, the seam table with WI-03, and how to measure on a phone over the local network | `grep -q '^## Arena$' README.md`; doc_audit.py exit 0 |
| AC-DC-02 | `docs/discovery/werewolf-chase/design/design-spec.md` gets a dated erratum under "Art cell and sizes" and "Asset and manifest rules": 8 frames for every animation in 1024 x 128 strips (FR-49 v4), and the atlas plan replaced by SB-WI-20261204-02-v1 and ADR-003. No other line of the spec changes | `grep -c 'Erratum (2026-12' docs/discovery/werewolf-chase/design/design-spec.md` prints 2; doc_audit.py exit 0 |

**Tasks:**

T-FE-01 to T-FE-09 are Task 3.a and end at the gate. T-FE-10 to T-FE-14 start only after Virgo's gate message, and only if he says go.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `package.json`, `package-lock.json` via `npm install --save-exact`; confirm `pnpm-lock.yaml` stays untracked | `node -e "const p=require('./package.json');const all={...p.dependencies,...p.devDependencies};if(p.dependencies.phaser!=='4.2.1'\|\|Object.values(all).some(v=>/^[~^]/.test(v)))process.exit(1)" && test -z "$(git ls-files pnpm-lock.yaml)" && npm ci && npm run build` |
| T-FE-02 | FE | AC-FE-02, AC-FE-07 | `src/arena/assets.ts`, `src/arena/residency.ts` and tests | `npx vitest run src/arena/assets.test.ts src/arena/residency.test.ts` |
| T-FE-03 | FE | AC-FE-03 | `--fallback` in `tools/art/check_sprites.py` with its self-test cases (about 30 lines); `public/art/fallback/PLACEHOLDER/` through `tools/art/code_anims.py` and `code_pack.py`; `src/arena/placeholder.ts` and test | `.venv-art/bin/python tools/art/check_sprites.py --self-test && .venv-art/bin/python tools/art/check_sprites.py public/art/fallback --fallback && npx vitest run src/arena/placeholder.test.ts` |
| T-FE-04 | FE | AC-FE-04 | `src/arena/camera.ts` and test | `npx vitest run src/arena/camera.test.ts` |
| T-FE-05 | FE | AC-FE-05 | `src/arena/strip.ts` and test | `npx vitest run src/arena/strip.test.ts` |
| T-FE-06 | FE | AC-FE-06 | `src/arena/index.ts`, `src/arena/arena.ts` (Phaser game, scene, pooled sprites, loop), `src/arena/loop.test.ts` | `npx vitest run src/arena/loop.test.ts && git diff --quiet "$(git merge-base HEAD main)" -- index.html src/main.ts src/engine` |
| T-FE-07 | FE | AC-FE-08 | `src/arena/overlay.ts`, `src/arena/strings.ts` and `strings.test.ts`, `src/styles/tokens.css`, `src/styles/fonts.css`, `playwright.config.ts` (web server `npm run build && npx vite preview`, `channel: 'chrome'`), `e2e/arena-overlay.spec.ts` | `npx vitest run src/arena/strings.test.ts && npx playwright test e2e/arena-overlay.spec.ts` |
| T-FE-08 | FE | AC-FE-09 | `arena.html`, `src/arena/harness.ts`, `src/arena/perf.ts` and test, `vite.config.ts` (`build.rolldownOptions.input`, `base: './'`), `public/.nojekyll` | `npx vitest run src/arena/perf.test.ts && npm run build && test -f dist/arena.html && test -f dist/.nojekyll && ! grep -qE '(src|href)="/' dist/index.html dist/arena.html` |
| T-FE-09 | FE | AC-FE-10 | precondition: Virgo has named the reference laptop and iPhone models. Run the harness on this Mac (Chrome, 1920x1080, n=200, clock=60, three seeds) and serve it with `vite preview --host` for the reference laptop (Chrome) and the iPhone (Safari, measured by hand, landscape); write `spike/task-3a-report.md` with screenshots; return NEEDS-DECISION | `test -s docs/delivery/WI-20261204-02/spike/task-3a-report.md && grep -q "not reference" docs/delivery/WI-20261204-02/spike/task-3a-report.md` |
| T-FE-10 | FE | AC-FE-11 | `src/arena/find.ts` and test, find and follow controls in the overlay, `e2e/arena-find.spec.ts` | `npx vitest run src/arena/find.test.ts && npx playwright test e2e/arena-find.spec.ts` |
| T-FE-11 | FE | AC-FE-12 | `src/arena/animation.ts` and test, finish moment in `arena.ts`, `e2e/arena-finish.spec.ts` | `npx vitest run src/arena/animation.test.ts && npx playwright test e2e/arena-finish.spec.ts` |
| T-FE-12 | FE | AC-FE-13 | `setStrings` in `overlay.ts`, `e2e/arena-language.spec.ts` | `npx playwright test e2e/arena-language.spec.ts` |
| T-FE-13 | FE | AC-FE-14 | `setActive`, `destroy`, pooled reuse in `arena.ts`; `cycles` in `harness.ts`; `e2e/arena-cycles.spec.ts` | `npx playwright test e2e/arena-cycles.spec.ts` |
| T-FE-14 | FE | AC-FE-04, AC-FE-10 | apply the gate's rulings on filtering and camera numbers (Phaser `pixelArt` setting, span and scale constants) and record them in the report; a ruling that changes an AC goes back to the strategist instead | `npm test && npm run e2e` |

## 6. Data delta

**Migration intent:** additive (new static files and in-memory structures only; no database; the art layout and the engine are unchanged)

```dbml
// Static files (new)
Table placeholder_set {
  path varchar [note: 'public/art/fallback/PLACEHOLDER/{idle,run,victory,defeat}.{webp,png}']
  frames int [note: '8 per animation, 128 px cells, as FR-49']
  tint varchar [note: 'faction colour from the registry, applied at runtime']
}

// In memory, src/arena (not persisted, A-11)
Table art_store {
  role_id varchar [pk]
  anim varchar [pk, note: 'idle | run | victory | defeat']
  bytes blob [note: 'the WebP strip, fetched once by preloadArt']
  status varchar [note: 'loaded | failed']
}

Table resident_texture {
  key varchar [pk, note: '<role_id>/<anim>']
  role_id varchar [ref: > art_store.role_id]
  last_drawn_ms double [note: 'for least-recently-drawn eviction']
  bytes int [note: '1024 x 128 x 4 = 524,288']
  Note: 'At most 48 rows (A-106); the placeholder set is resident outside this cap'
}

Table lane_view {
  lane int [pk, note: 'participant index from Snapshot.participants']
  depth_row int [note: 'lane mod 4 (FR-16)']
  drawn boolean
  scale double [note: '1.0 or 0.75']
  anim varchar
}
```

### Process delta

not applicable

## 7. API sketch

The arena is a TypeScript module, not an HTTP service, so the columns read as: Method = function, Path = module, Errors = how a failure shows. Everything below is exported from `src/arena/index.ts`.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `preloadArt(roleIds, onProgress?)` | `src/arena/index.ts` | role ids (WI-03 passes every registry id at page load); `onProgress(loaded, total)` | `Promise<{ loaded: number, failed: string[] }>`, never rejects | a failed role is listed, warned once and drawn with the placeholder (FR-31) |
| `spriteUrl(roleId, anim)` | `src/arena/index.ts` | role id, `'idle' \| 'run' \| 'victory' \| 'defeat'` | `${import.meta.env.BASE_URL}art/sprites/<id>/<anim>.webp`, relative under `base: './'` | none |
| `createArena(parent, options)` | `src/arena/index.ts` | `parent: HTMLElement`; `options: { game: Game, roles: readonly Role[], strings: ArenaStrings, lang: 'vi' \| 'en', onEvents(events: GameEvent[]): void, onFinishShown(): void }` | `ArenaHandle` (below); one per page | throws `ArenaError` with code `WEBGL_UNAVAILABLE` when WebGL cannot start; WI-03 shows its message |
| `handle.setStrings(strings, lang)` | `ArenaHandle` | the strings of one language | overlay updated within 200 ms (FR-45) | none |
| `handle.setActive(active)` | `ArenaHandle` | `boolean`: WI-03 passes true while the arena screen shows | drawing stopped or resumed; while inactive the arena still reads the snapshot and requests the strips it will need (AC-FE-07 a) | none |
| `handle.controlsSlot` | `ArenaHandle` | - | the empty top-bar element where WI-03 mounts Stop race and the toggles | none |
| `handle.destroy()` | `ArenaHandle` | - | canvas, overlay, listeners and arena textures removed | none |
| `findRunners(query, participants)` | `src/arena/index.ts` | query string; `Snapshot.participants` | `{ kind: 'one', lane } \| { kind: 'many', lanes } \| { kind: 'none' }`, at most 10 lanes | none; an empty query is `none` |
| `arenaStrings` | `src/arena/index.ts` | - | `{ vi: ArenaStrings, en: ArenaStrings }` | none |
| `onEvents(events)` | callback to WI-03 | the non-empty result of each `advance` call | - | - |
| `onFinishShown()` | callback to WI-03 | called once per race, 1,500 ms after the `winner` event (A-115) | WI-03 then calls `celebrationStarted()` and shows Winner | - |

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/design-spec.md` version 2, section "3 Arena", "Arena layout at 1280x720" and "Camera rules", and the boards `LeadPack.dc.html`, `LeadPackEN.dc.html` and `LeadPackStop.dc.html`. The spec is binding except where this Brief supersedes it: 8 frames for every animation in 1024 x 128 strips (CH-05), textures on demand instead of atlas pages (ADR-003), nearest filtering until the gate (A-107), and no 360 px reflow (A-112).

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Arena stage | A drawn role whose texture is not ready shows the faction-tinted placeholder that frame (counted as pop-in); at the start countdown the first 10 by lane are drawn in idle | Not reachable: a race has at least 1 runner. A 1-runner race draws one character at 1.0x | A strip that fails to load or fails FR-49's size check: placeholder for that role, one warning. WebGL unavailable: `createArena` throws `WEBGL_UNAVAILABLE` and WI-03 shows the message | Racing with the camera on the leader; a 3 s find cut; the finish moment with victory and defeat; a timeout pick cut to the picked runner |
| Top bar (arena part) | Clock shows the full race clock during the countdown | n/a | n/a | Clock counts down; status chip follows the state; `controlsSlot` holds WI-03's controls |
| Caption rail | Plates appear with the drawn characters | n/a | n/a | One plate per drawn character in rank order, full names on at most 2 lines |
| Leaderboard | Lane order at race time 0 | n/a | n/a | Top 10 in rank order, updated when the order changes |
| Course band: strip | All runners in the first bin at the start | n/a | n/a | Density bars, top-10 dots, the camera bracket, the found pin |
| Course band: find and Follow leader | Shown disabled in START_COUNTDOWN and FINISHED (BR-07) | Empty field shows nothing | "Không tìm thấy “…”" / "Not found"; several matches listed, up to 10 | One match: pin, 3 s cut, announced; Follow leader returns at once |
| Harness page | "Loading art 112/195" while `preloadArt` runs | `n` outside 1 to 200 or `clock` outside 22 to 900: the page lists the allowed ranges and does not start | Art failures listed with the perf result | The perf result on the page and in `window.__arenaPerf` |

## 9. Test cases

TC-01 covers: AC-FE-01

```gherkin
Scenario: Dependencies are pinned and the stray lockfile stays out
  Given a clean clone of the merged branch
  When npm ci, npm run typecheck, npm test and npm run build run
  Then each exits 0
  And package.json pins phaser 4.2.1 and every other version without ^ or ~
  And git ls-files pnpm-lock.yaml prints nothing
```

TC-02 covers: AC-FE-02, AC-FE-03

```gherkin
Scenario: A broken or missing strip falls back to the tinted placeholder
  Given role V001's run strip answers 404 and role W076's run strip decodes as 1024 x 120
  When preloadArt runs for V001, W076 and I131
  Then the result lists V001 and W076 as failed and I131 as loaded
  And each failed role is warned once, naming the role and the reason
  And V001 and W076 use the placeholder, tinted in their faction colours, for idle, run, victory and defeat
```

TC-03 covers: AC-FE-03

```gherkin
Scenario: The placeholder set passes WI-04's checker without changing the roster count
  Given public/art/fallback/PLACEHOLDER holds the four strips with provenance
  When check_sprites.py runs on public/art/fallback with --fallback and on public/art/sprites with --totals
  Then both exit 0
  And the totals still report 195 roles
```

TC-04 covers: AC-FE-04

```gherkin
Scenario: The camera never draws more than 10, and a found runner replaces the lowest-ranked
  Given 200 runners mid-race with 14 inside the span
  When the camera plan is made
  Then the 10 highest-ranked in the span are drawn, the leader at 1.0x and the rest at 0.75x
  When the host's find target ranks 48th and is outside the span
  Then the span ends 1% ahead of the target, the target is drawn at 1.0x and the plan still has 10 lanes
```

TC-05 covers: AC-FE-04

```gherkin
Scenario: At the start the first 10 by lane are drawn in fixed depth rows
  Given 200 runners at race time 0
  When the camera plan is made
  Then lanes 0 to 9 are drawn
  And each lane's depth row is lane mod 4 with back rows drawn first
```

TC-06 covers: AC-FE-05

```gherkin
Scenario: Every runner is on the course strip
  Given 1, 2, 199 and 200 runners at random positions, some at 0 and some at the finish
  When the strip plan is made
  Then the 100 bins sum to the runner count
  And the pin label flips left when the pinned runner is within 15% of the finish
```

TC-07 covers: AC-FE-06

```gherkin
Scenario: The arena drives time and reads state, and nothing else
  Given a fake Game that records every call
  When the arena renders 5 frames in RACING and 3 frames in FINISHED
  Then advance is called 5 times with increasing performance.now values and snapshot 8 times
  And no other Game command is called
  And index.html, src/main.ts and src/engine are unchanged against main
```

TC-08 covers: AC-FE-07

```gherkin
Scenario: Resident textures stay under the cap
  Given a race in which 120 distinct roles are drawn over time
  When the camera moves through the field
  Then no more than 48 strip textures are ever resident
  And the strip wanted least recently is removed first, never one wanted this frame
  And a drawn role without a ready texture shows the placeholder and adds one pop-in frame
  When the host finds a runner ranked 150th whose role has no texture
  Then the cut starts within 250 ms, drawing that role's own texture
```

TC-09 covers: AC-FE-08

```gherkin
Scenario: Names and digits are legible and never clipped, in both languages
  Given the harness at 1920x1080 with five 40-code-point Vietnamese names among 200
  When the race runs in Vietnamese and then in English
  Then every caption and leaderboard name is at least 12 px tall and shows no ellipsis
  And no overlay element's text overflows its box
  And the clock digits are at least 48 px tall and the clock has role timer
  And every overlay text has a contrast of at least 4.5 to 1 against its background
  And the overlay root's lang is vi, then en
```

TC-10 covers: AC-FE-09, AC-FE-10

```gherkin
Scenario: Task 3.a measures the merged art
  Given the production build served by vite preview
  When the harness runs n=200, clock=60 with seed 1, then seeds 2 and 3, on this Mac at 1920x1080
  Then window.__arenaPerf holds medianFps, low1Fps, longFrames, uploadLongFrames, peakTextureBytes, artBytes, popInFrames and finishPlaceholderFrames for each run
  And the report row for this Mac says Apple M4 Pro, not reference
```

TC-11 covers: AC-FE-11

```gherkin
Scenario Outline: Find a runner by a folded prefix
  Given a race with runners "Thu Hà", "Linh An", "Linh Bảo", "Linh Chi" and "Đức"
  When the host searches "<query>"
  Then the result is <result>
  Examples:
    | query | result                                   |
    | thu ha | one match, a 3 s cut to Thu Hà           |
    | Linh   | three runners listed to choose from      |
    | duc    | one match, a 3 s cut to Đức              |
    | Zed    | not found, in the active language        |
```

TC-12 covers: AC-FE-11

```gherkin
Scenario: Follow leader ends a cut at once, and find waits in the countdown
  Given a 3 s cut to a found runner
  When the host presses Follow leader
  Then the camera returns to the leader in the next frame and the toggle shows pressed
  Given the start countdown
  When the host activates find or Follow leader
  Then nothing happens and both show disabled
```

TC-13 covers: AC-FE-12

```gherkin
Scenario: The finish moment plays victory and defeat, then reports once
  Given a race whose winner is drawn with 9 others
  When the winner event arrives
  Then the winner plays victory and the 9 others play defeat once and hold the last frame
  And onFinishShown is called once, 1500 ms after the winner event
Scenario: A timeout pick cuts to the picked runner
  Given a race that times out and picks a runner ranked 150th
  When the winner event arrives
  Then the camera cuts to that runner at 1.0x and it plays victory
```

TC-14 covers: AC-FE-13

```gherkin
Scenario: Switching language mid-race changes text only
  Given a race in Vietnamese with a find cut in progress
  When setStrings switches to English
  Then every overlay string is English within 200 ms
  And the camera, the cut, the clock and the leaderboard order are unchanged
```

TC-15 covers: AC-FE-12

```gherkin
Scenario: Reduced motion
  Given the browser prefers reduced motion
  When a find cut and the finish moment happen
  Then the camera jumps instead of panning and characters hold frame 0
```

TC-16 covers: AC-FE-14

```gherkin
Scenario: Twenty races do not grow the heap
  Given the harness with cycles=20 in Chrome with garbage collection exposed
  When 20 races start and are stopped 2 s in
  Then heap after the last cycle is within 10% of heap after the first
  And the arena, its sprites and its textures are reused, not recreated
```

TC-17 covers: AC-FE-10

```gherkin
Scenario: The Task 3.a gate is recorded before the arena is finished
  Given the spike report with this Mac's rows and the reference devices' rows
  When Virgo answers at the gate
  Then handoff.md quotes his answer under a heading with "Task 3.a gate"
  And no commit for T-FE-10 or later precedes that entry
```

TC-18 covers: AC-DC-01, AC-DC-02

```gherkin
Scenario: The docs match what was built
  Given the merged branch
  When README.md and design-spec.md are read
  Then README.md has the Arena section with the harness, the API and the seam table
  And design-spec.md has two dated errata and no other changed line
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Creating textures mid-race costs frames on the phone (ADR-003) | medium | DRV-02 missed | Task 3.a counts `uploadLongFrames` and `popInFrames`; above 2 and 0 on the reference phone, the OPT-2 atlas is the recommended fallback, by a new Brief version | FE lane, Virgo at the gate |
| The two reference models are not named when T-FE-09 is ready | medium | Task 3.a waits | naming them is T-FE-09's precondition; this Mac's rows are always labelled "not reference" | Virgo |
| Safari on the iPhone behaves unlike Chrome (WebGL limits, no `performance.memory`) and is measured only by hand | medium | DRV-02 or DRV-03 unproven by automation | the harness shows its numbers on the page; `heapBytes` is null there; texture bytes come from Phaser's texture manager, so they do not depend on the browser | FE lane, Virgo |
| Phaser 4.2.1 behaves unlike the Phaser 3 examples lanes know | medium | rework in T-FE-06 | context-scan notes the migration guide; T-FE-06 is proved before any later task | FE lane |
| The lockfile brings packages nobody has read (FU-02) | low | supply-chain exposure at deployment | `package-lock.json` is a trunk path; RV runs `npm audit --omit=dev`; Virgo reads it before the first deployment | Virgo, RV |
| Nearest filtering at 0.75x makes uneven pixels; linear blurs | high | characters look rough at 96 px | both shown at the gate; Virgo picks (A-107) | Virgo |
| Vietnamese capitals clip in the condensed display face | low | NFR-14 | AC-FE-08 clipping check with real fonts in both languages | FE lane, QA |
| WI-03 needs something from the arena this Brief did not foresee | medium | WI-03 edits `src/arena/` | the WI-03 Brief asks for a new version of this module's API instead; DRV-06 counts it | strategist |
| A strip set redrawn by WI-04 later breaks FR-49's size | low | one role on the placeholder | runtime size check plus WI-04's checker at commit | FE lane |

**Irreversible steps needing human approval:** every commit and push, only when Virgo asks (CLAUDE.md). The Task 3.a gate before T-FE-10. Installing packages from npm in T-FE-01 (Virgo approves at G0 by accepting this Brief; nothing else is downloaded, and Playwright uses the installed Chrome, A-113). Any deployment, which also needs the lockfile review (FU-02). Virgo's own outward steps for GitHub Pages (item 13), each needing his approval: create the GitHub repository he owns; add it as the `origin` remote and push `main`; publish `dist/` to a `gh-pages` branch (built with `npm run build`, pushed by him or on his explicit request); set Pages to deploy from that branch. No workflow file is added: the repository has no CI, and Pages serves the pushed branch as is.

**Preconditions owned by the orchestrator:** FU-03, the refresh of the expired pins of nextjs-principal-agent, nextjs-reviewer-agent, qa-automation-agent and delivery-orchestrator, is done before G1 (it is in the FE row's "Depends on"). FU-02 is closed by the reading of `package-lock.json` at G4 and again before the first deployment. FU-04 is AC-FE-06 (d).

**Trunk paths:** `package.json`, `package-lock.json`, `vite.config.ts`, `src/arena/index.ts`, `src/arena/arena.ts`

### Rollout

**Flag:** none: the repo has no flag client, and the arena is reachable only through the harness page `arena.html`; the app shell (`index.html`, `src/main.ts`) does not mount it until WI-03
**Kill switch:** revert the WI's commits, rebuild (about 1 minute for `npm run build`) and push the rebuilt `dist/` to `gh-pages`; GitHub Pages usually serves the new build within about 10 minutes. Before the first deployment nothing reaches users
**Exposure steps:** harness on this Mac → harness on the reference phone over the local network → Task 3.a gate → full arena in the harness → deployed harness on GitHub Pages, only if gate decision 5 keeps it in the deployed build → mounted by WI-03 in the deployed app
**Launch checks:**
- median ≥ 55 fps and 1% low ≥ 45 fps on the reference desktop, 200 runners, 60 s race (DRV-01)
- median ≥ 30 fps on the reference phone (DRV-02)
- peak texture bytes ≤ 64 MB on the reference phone (DRV-03)
- initial download ≤ 15 MB and art ≤ 15 MB (DRV-04)
- `package-lock.json` read by Virgo before the first deployment (FU-02)
- if gate decision 5 keeps the harness deployed: one role checked in the deployed harness, which closes WI-04 launch row L1, and the engine running there, which closes WI-01 L1. If it does not: this row is `n/a` here, and L1 of WI-01, WI-04 and this WI closes when WI-03's deployed app runs a race with one role checked
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| Task 3.a; DRV-01 to DRV-04 | AC-FE-09, AC-FE-10 | TC-10, TC-17 |
| FR-16, INV-2 | AC-FE-04 | TC-05 |
| FR-17, A-74, NFR-15 | AC-FE-04, AC-FE-08 | TC-04, TC-09 |
| FR-25, INV-3 | AC-FE-05 | TC-06 |
| FR-26, FR-27, A-66, A-67, BR-07; DRV-07 | AC-FE-11 | TC-11, TC-12 |
| FR-21, FR-50 | AC-FE-12 | TC-13, TC-15 |
| FR-30, FR-31, FR-32, FR-49 | AC-FE-02, AC-FE-03 | TC-02, TC-03 |
| FR-45, FR-47, NFR-09, NFR-10, NFR-14; DRV-05 | AC-FE-08, AC-FE-13 | TC-09, TC-14 |
| NFR-03 (display), INV-1, FU-04; DRV-06 | AC-FE-06, AC-FE-08 | TC-07, TC-09 |
| R-08; DRV-03 | AC-FE-07 | TC-08 |
| NFR-08, NFR-16 (arena part) | AC-FE-14 | TC-16 |
| NFR-11, NFR-17, FU-02; DRV-04 | AC-FE-01 | TC-01 |
| CH-05 (8 frames), seam A-104 | AC-DC-01, AC-DC-02 | TC-18 |

## 12. Open questions and assumptions

Items 1 to 13 were asked in v1 and answered by Virgo on 2026-12-09 (handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09"). A-21 (paste to race), A-27 (engine statistics), A-30 (pacing) and A-31 (setup feedback) are not this WI's and were not asked.

1. A-22, desktop frame rate (NFR-01): median ≥ 55 fps and 1% low ≥ 45 fps, 200 runners, 60 s race (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
2. A-23, phone frame rate (NFR-02): median ≥ 30 fps (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
3. Phone texture memory (R-08, design review E-08): peak texture bytes ≤ 64 MB (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
4. A-24, clock display (NFR-03): within 100 ms of wall clock on every frame (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
5. A-25, heap over repeated races (NFR-08, NFR-16): within 10% after 20 cycles (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
6. A-26, first load (NFR-11): interactive within 5 s at 50 Mbps, initial download ≤ 15 MB including Phaser and fonts; WI-03 measures the 5 s (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
7. A-28, readability (NFR-09): contrast ≥ 4.5:1 and clock digits ≥ 48 px at 1080p (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
8. A-29, name size (NFR-10): ≥ 12 px at 1080p in captions, leaderboard and pin (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
9. A-32, find cut (FR-26): a 3 s cut, then back to the leader (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
10. A-33, browsers (NFR-12): the latest 2 stable versions of Chrome, Edge, Firefox and Safari. QA automation runs Chrome; Firefox and Safari are checked by hand on this Mac at launch, and Safari on the iPhone during Task 3.a; Edge is taken as covered by Chrome's engine (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
11. Reference devices (A-10, A-18): a mid-range laptop with integrated graphics (Chrome) and an iPhone (Safari, measured by hand); A-18 changes to say so. The two models are named by Virgo before T-FE-09 runs, a precondition of the Task 3.a run, not of G0 (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
12. Art byte budget (A-88 against NFR-17, CH-03): 15 MB of WebP for the whole roster, as this WI's launch check and as WI-04's `--totals` hard limit in place of 124.8 MB; changing WI-04's checker is a WI-04 backlog item, not this WI (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")
13. Deploy target (CH-04): GitHub Pages, static `dist/` over HTTPS, from a GitHub repository Virgo creates and owns. WI-02 sets `base: './'` in `vite.config.ts` (it owns that file's build settings per the seam), so no repository name is needed in the build; the outward steps are Virgo's, listed in §10 (answered: accepted by Virgo 2026-12-09, handoff.md, "WI-02 Brief: Virgo's answers on 2026-12-09")

Assumptions awaiting confirmation (accepting the Brief accepts A-104 to A-118; A-119 to A-122 are confirmed by Virgo's answers of 2026-12-09):

- A-104: the seam with WI-03 is the table in §3: one owner per file, WI-03 imports only from `src/arena/index.ts`. WI-04's Brief gave "the asset manifest, the loader" to WI-03; this splits it: the sprite half and the loader are WI-02's, the portrait half is WI-03's.
- A-105: one arena per page, bound to the one `Game` created by WI-03. The arena calls `advance(performance.now())` once per frame in START_COUNTDOWN and RACING and `snapshot()` once per frame, and no other command. It keeps per-lane state in its own arrays, since engine objects are frozen (FU-04).
- A-106: strips on demand (ADR-003 OPT-1): bytes fetched once by `preloadArt`. Textures are made for the strips wanted this frame: run for the drawn roles, the 20 highest-ranked runners and a find or timeout-pick target; idle for the roles drawn at the start, requested in READY before the countdown; after the winner, victory for the winner and defeat for each other drawn role. At most 48 resident, removed by oldest last-wanted time, never one wanted this frame; the placeholder set is always resident outside the cap. A cut waits up to 250 ms for its target's texture. No manifest file: `spriteUrl` follows the A-87 layout, and a failed fetch, decode or size check on any strip sends the whole role to the placeholder (FR-49, FR-31).
- A-107: nearest filtering (Phaser `pixelArt: true`) until the gate, where Virgo compares it with linear. The design spec says linear; the art is drawn at 64 px and scaled 2x with nearest.
- A-108: all text and controls are HTML over the canvas; Phaser draws the stage, characters and course strip.
- A-109: WI-02 draws the FR-31 placeholder set with WI-04's code route into `public/art/fallback/PLACEHOLDER/`, outside `public/art/sprites/`. WI-04's checker rejects any folder that is not a roster id, so WI-02 adds a `--fallback` option to it (AC-FE-03 b); WI-04 is merged, so no two WIs edit the file at once.
- A-110: frame rate is measured by the harness's own recorder (each `requestAnimationFrame` interval over the 60 s race; median, and the 99th-percentile frame time as the 1% low) in headed Chrome, not headless, and by hand in Safari on the iPhone; texture memory is the sum of width x height x 4 over Phaser's texture manager; art bytes come from Resource Timing; heap from `performance.memory` where Chrome offers it. The harness bundles `docs/discovery/werewolf-chase/role-roster-195.json` and generated names.
- A-111: fonts are self-hosted from the `@fontsource/barlow-condensed` and `@fontsource/be-vietnam-pro` packages (OFL-1.1), Latin and Vietnamese subsets; no request goes to a font CDN.
- A-112: the 360 px portrait reflow of the design spec and all sound go to WI-05. WI-02 measures the phone in landscape with the 1280 x 720 stage.
- A-113: `@playwright/test` runs with `channel: 'chrome'`, the Chrome installed on this Mac; no browser is downloaded.
- A-114: `arena.html` is a second input of the production build, so measurements run on minified code. It holds no data entry and sends nothing anywhere. Whether it stays in the deployed build is gate decision 5.
- A-115: frame timing comes from the shared motion template (idle 150 ms, run 80 ms, victory 120 ms looping, defeat 120 ms once, read from `V001.anim.json`); the finish moment lasts 1,500 ms before `onFinishShown`.
- A-116: the arena's strings live in `src/arena/strings.ts` in both languages, taken from the design spec's string table; WI-03's single table (FR-46) imports them, and its build check covers them.
- A-117: Task 3.a is time-boxed to 2 working days of lane time, from T-FE-01 to the report.
- A-118: `src/styles/tokens.css` holds the design spec's whole token table, written once by WI-02 so that WI-03 only imports it.
- A-119: confirmed 2026-12-09: the targets of items 1 to 10 are the recommended values, accepted as written.
- A-120: confirmed 2026-12-09: the reference devices are a mid-range laptop with integrated graphics and an iPhone measured in Safari; Virgo names the two models before T-FE-09. Numbers from this Mac are always labelled "Apple M4 Pro, not reference" and never stand in for a reference row.
- A-121: confirmed 2026-12-09: 15 MB of WebP for the whole roster, for the arena's launch check and WI-04's `--totals` limit (a WI-04 backlog item).
- A-122: confirmed 2026-12-09: GitHub Pages serves `dist/` from a repository Virgo creates and owns. Task 3.a still reaches the devices with `vite preview --host` on the local network, and nothing is deployed by this WI's build.

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | Deletion cascade: what happens to textures, pooled sprites and the art store when a race ends, on Race again, on New race or on a stop? | Nothing is deleted between races: the arena, its 10 pooled sprites, its resident textures and the art store are reused (AC-FE-14). Textures leave only by the 48-strip cap or by `destroy()`. The engine owns all race data; the arena holds none of it | answered |
| Q-02 | Conflicting state: WI-03 calls `stopRace` while the arena is mid-frame, or a winner arrives while WI-03's Stop dialog is open | The arena never sees WI-03's command results; it reads `snapshot().state` each frame. On SETUP it stops calling `advance` and clears the drawn characters; on FINISHED it plays the finish moment. A winner recorded before the stop is the engine's ruling (A-77), and the arena simply shows it | answered |
| Q-03 | Access-control edge: who may see or change arena data? | n/a: there are no accounts or server (A-11). The host's find text only filters names in memory. The harness reads only its own query parameters, holds no data entry and sends nothing | answered |
| Q-04 | A hidden tab passes the finish: what does the arena show when it comes back? | The first frame's `advance` catches up (at most 300 steps a call, A-16, A-34); the arena draws whatever the snapshot then says, including FINISHED, and the finish moment starts from that frame. No catch-up animation | answered |
| Q-05 | Which time does the arena pass to `advance`? | `performance.now()`, the same clock WI-03 passes to `startRace` and `stopRace`. Never a delta and never Phaser's own time step (INV-1) | answered |
| Q-06 | A 1-runner race, and 200 runners all in the span at the start? | One runner: one character at 1.0x, one caption, one dot. At the start: lanes 0 to 9 drawn (A-74); the rest are in the strip's first bin | answered |
| Q-07 | The find target is already drawn, or a second find comes during a cut | Already drawn: no replacement, it is scaled to 1.0x and the span re-centres on it. A second find restarts the 3 s with the new target | answered |
| Q-08 | Loading textures: Phaser's loader with object URLs, or `textures.addSpriteSheet` from a decoded image? | Either, as long as AC-FE-07 holds; the lane picks and says why in its envelope. The strip's frames are 128 x 128, 8 per strip | answered |
| Q-09 | `snapshot()` allocates new arrays for 200 positions each call: is that acceptable at 60 fps? | Yes for this WI: one call per frame. The spike's long-frame count shows whether garbage collection costs frames; if it does, that is a finding for an engine follow-up, not a change to the engine here | answered |
| Q-10 | Vite 8's multi-page key? | `build.rolldownOptions.input` with `index.html` and `arena.html` (Vite 8 marks `rollupOptions` deprecated) | answered |
| Q-11 | What names does the harness use? | `Người chạy 001` to `Người chạy 200`, with five of them replaced by 40-code-point Vietnamese names for the clipping checks; roles come from `docs/discovery/werewolf-chase/role-roster-195.json`, not the engine's fixture, which WI-01's boundary test forbids shipped code to import | answered |
| Q-12 | What if every strip fails to load (offline)? | Every role uses the tinted placeholder; the race runs normally; `preloadArt` lists all as failed | answered |
| Q-13 | Where do the depth rows, span and scale constants live, and how does the gate change them? | In `src/arena/camera.ts` as named constants with the spec reference in a comment; T-FE-14 changes the numbers Virgo names at the gate | answered |
| Q-14 | What about `pnpm-lock.yaml`? | It is stray and untracked. The lane never stages it and does not delete it (it is not this WI's file); npm is the package manager | answered |
