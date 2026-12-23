# SB-WI-20261222-01-v2: Solution brief

## 1. Header

**Brief:** SB-WI-20261222-01-v2
**Work item:** WI-20261222-01
**Type:** feature
**Version:** 2
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted
**Accepted by:** Virgo, 2026-12-22, "Accept Brief v1 (Recommended)" (quoted in `handoff.md`)
**Version 2, 2026-12-23:** AC-FE-24 and NFR-77 raise the Christmas folder cap from 7,000,000 B to 7,100,000 B, accepted by Virgo ("Raise cap to 7.1 MB (Recommended)", quoted in `handoff.md`). Nothing else changes.
**Risk tier:** trunk (it changes the sprite loader every race uses, the scenery draw, the arena frame, the session options, the shell's preload and the budget test; no flag client, and Normal runs through the new code, so only a revert removes it; trunk paths in §10)
**Readiness:** RR-WI-20261222-01-r1 (READY-WITH-ASSUMPTIONS; challenges CH-01 to CH-10, none blocking)
**ADR:** ADR-011 (`docs/architecture/adr/ADR-011-themes-as-data-with-theme-art-folders.md`), extending ADR-002 and ADR-007
**Analysis record:** AR-WI-20261222-01 (§3 of this Brief)
**Date:** 2026-12-22
**Source:** `docs/discovery/werewolf-chase/wi-20261222-01/requirements-delta.md` (requirements version 12 delta, accepted by Virgo at P2 on 2026-12-22 with the recommended answers to Q-125, Q-128 to Q-131), Epic-10 Stories 10.1 to 10.6, Task 10.a
**Base:** `main` at `ffc6dc5`

**In one line:** a Setup theme list, Normal and Christmas (default); Christmas dresses 75 roles in their sheet's outfit, 120 in a Santa hat, and the course in snow, stars, trees, lights and falling snow, all code-drawn; Normal looks as today.

**Targets:** 195 sets and the 4 landscape parts (snowy settings: palettes and `snowCaps`; night sky: `sky` and `stars`; trees, lights and arch: `trees`, `lights`, `arch`; falling snow: `snow`) approved and merged by 2026-12-24; the measured ACs AC-FE-04, AC-FE-08, AC-FE-10 to AC-FE-13 and AC-FE-25.

**Decision and accepted cost:** OPT-1, themes as one data list with a sprite folder per theme and decorations switched in the existing draw code (ADR-011). We accept a trunk change to the sprite loader and the scenery draw every race runs, about 1,730 counted changed lines reviewed in five parts, because only it gives a picker, keeps Normal in the same build and makes New Year data.

**Decisions for Virgo at G0** (§12): **1** accept v1 and ADR-011; **2** confirm A-556 to A-567, chiefly A-556 (a role index per theme folder), A-559 (Normal proven by canvas hashes) and A-560 (stars and lights never blink); **3** review in five parts (recommended); **4** gate 1 (the pilot) comes once the pilot is drawn, tonight if G0 is early, else 23 Dec morning, not "today" as Q-128 put it.

## 2. Goal

The host picks Christmas or Normal on Setup, and the race shows characters and course in that look, winner untouched. **Done when:** every AC passes, and anything not approved by the merge is named in the closing report.

## 3. Chosen approach

**Analysis record AR-WI-20261222-01.** Problem: `spriteUrl` returns one folder and both strip caches are keyed by role only; the scenery reads fixed palettes and nine fixed colours (delta §3). Mode: feature in Race Setup and Race Spectacle; no engine change (BR-29).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: no Christmas look this year | the 75 approved sheets stay unused; Christmas passes |
| OPT-1 | Theme list as data (`src/styles/themes.ts`); a sprite folder per theme with `index.json`; per-role fallback to the normal set; decorations switched per theme in `scenery-draw.ts` and a new `decor.ts` | trunk change; about 1,730 counted lines in five parts |
| OPT-2 | A separate Christmas build (a Vite mode with other palettes and sprite path) deployed in place of Normal | no picker; two deploys; New Year is a third build |
| OPT-3 | Runtime paint-over: normal strips with a hat drawn per frame at the head, the scenery tinted by a filter | cannot show the 75 outfits; head positions are not in the strips |

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| Meets the accepted delta: picker, outfits, hats, landscape (DRV-02, DRV-03) | 0.35 | 1: none | 5: all of it | 2: no picker (FR-170), no Normal in the same build | 2: no outfits (FR-176) |
| Normal and fairness kept, reversibility (DRV-01, DRV-06) | 0.20 | 5: nothing changes | 4: trunk files, Normal proven by hash, one revert | 4: Normal build untouched, two sites to keep apart | 3: per-runner draw code in the arena frame |
| Frame rate and bytes (DRV-04, DRV-05) | 0.20 | 5: as today | 4: one more graphics pass; about 1 MB per theme of strips | 4: same draw cost | 2: 200 extra draws per frame plus a filter |
| Next theme as data (FR-172, NFR-80) | 0.15 | 1: nothing to reuse | 5: one entry and one folder | 2: one more build mode | 3: a new overlay per theme |
| Build effort before 2026-12-24 | 0.10 | 5: none | 3: about a day of code plus art | 3: similar code, simpler loader | 2: head tracking is new work |
| **Weighted total** | **1.00** | **3.00** | **4.40** | **2.90** | **2.35** |

Security lens: no new input; `options.set` refuses an id not in the list; nothing reaches the address or storage (R-016); only gated, committed files load.

The Y-statement is ADR-011's.

**Revisit when:** a theme needs a new decoration kind (NG-60), or a third theme's strips push the site past R-011's 15 MB initial download.

**Figure: How a theme pick reaches the strips and the scenery**

```mermaid
flowchart LR
    T["themes.ts THEMES (data)"] --> O["options.theme (default: entry marked default)"]
    S["Setup #setup-theme"] -->|"pick"| O
    O --> A["assets.setArtTheme: new generation, clear store"]
    A --> I{"theme folder index.json lists role?"}
    I -->|"yes"| TS["strips from art/themes/<theme>/<id>/"]
    I -->|"no, or a strip fails"| NS["strips from art/sprites/<id>/ (FR-174)"]
    NS -->|"fails too"| P["placeholder (FR-31)"]
    O --> R["arena.setTheme: residency.reset, scenery theme"]
    R --> D["drawScenery(theme): palettes, colours, decorations, snow"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | The host picks Normal (FR-186) | canvas sha256 of 7 views (S1 to S5, bridge, finish) under reduced motion equals the merge base's; 0 bytes changed under `public/art/sprites/` |
| DRV-02 | A New Year item adds a theme (FR-172, NFR-80) | a test adds a third entry with no other source change and sees it in the picker with its URLs resolved; 0 lines naming "christmas" in `src/` outside the list and tests |
| DRV-03 | The host switches theme between races (FR-173 to FR-175, NFR-78) | the next race shows only the new theme's strips; at most 780 strip requests plus 4 per fallback role; strips ready within 10 s of the pick at 50 Mbps |
| DRV-04 | 200 runners race under Christmas with snow (NFR-79) | NFR-01 on the reference Mac: median ≥ 55 fps and 1% low ≥ 45 fps over 3 seeded 60 s races; NFR-02 v2 (phone) only on an iPhone Virgo names, never proven under Normal either, so not a merge check |
| DRV-05 | A host loads the game (NFR-83, NFR-84) | gzipped JS ≤ merge base + 10,240 B; 0 image files added outside `public/art/themes/<theme>/<id>/` |
| DRV-06 | The same seed and names run under both themes (BR-29, NFR-82) | identical calls, places and step hashes; the engine imports nothing of the theme |
| DRV-07 | Tags sit over the night sky and snow (FR-188, NFR-85, NFR-86) | each plate at 92% or its rim ≥ 3:1 over every Christmas colour; text thresholds unchanged; reduced-motion frames identical 1 s apart |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is stored (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent as the TypeScript lane (A-46), run as two agents on two branches with no shared file (FAQ Q-15). **FE/code** on `feat/WI-20261222-01-fe`: `src/styles/themes.ts` (new), `scene.ts`, `tokens.css`, `arena.css`; `src/app/options.ts`, `shell.ts`, `screens/setup.ts`, `screens/podium.ts` (only if needed); `src/arena/assets.ts`, `residency.ts`, `arena.ts`, `scenery-draw.ts`, `decor.ts` (new), `overlay.ts`, `harness.ts`, `index.ts`; their unit tests; `e2e/theme-art.spec.ts`, `e2e/theme-landscape.spec.ts` (new), `journey-budget.spec.ts`, `journey-fairness.spec.ts`, `app-setup.spec.ts`, `app-perf.spec.ts`, `qa-harness.spec.ts`, `app-reveal.spec.ts`; `docs/delivery/WI-20261222-01/merge-base-js-*.json`, `normal-scene-hashes.json`, `forge-ledger-lines.txt`. **FE/art** on `feat/WI-20261222-01-art`, branched from FE/code's T-FE-01 commit so it carries the recorded files, as the art lane of WI-04 (code-drawn route, `art/README.md`): `tools/art/code_pack.py`, `hat_rig.py`, `theme_contact.py`, `theme_gates.py` (new); `art/themes/christmas/santa-hat.svg`, `gates.md` (new); `public/art/themes/christmas/` (sets and `index.json`); staging and renders under git-ignored `art/work/` | AC-FE-01 to AC-FE-16 (code), AC-FE-20 to AC-FE-25 (art) | G0; for FE/art, each gate before its sets move under `public/` | code, tests, audit report, budget and hash records, frame-rate report; tools with self-tests, theme sets, contact sheets, landscape gate screenshots, gate reports |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe, TypeScript parts 1, 2a, 2b, 3) + engineering:code-review (RV-cr, all five parts; the only reviewer of the Python tools in part 4) | each review part's diff (§5 "Review size"), with break-it passes (trunk): a pick during a running preload; a pick of the same theme twice; a role listed in `index.json` with a 404 strip; an `index.json` that is not JSON; Normal after Christmas with a found runner zoomed at 1.0x; the podium after a switch; reduced motion toggled mid-race; snow at the 4% blends and at the finish; `options.set({ theme: 'x' })`; the theme reaching the engine; a hat rig shrunk below 90% | each reviewer PASS per part; no open S1 or S2; at least three `break-it:` rows per code reviewer per part | FE | one review envelope per reviewer per part |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | in Chrome on the production build served by `vite preview` on this Mac at 1920×1080, Playwright with `--trace=off` (disk, FAQ Q-14): TC-01 to TC-09; TC-10 as the art tools' self-tests and checker runs; TC-11 is the whole suite | all TC pass | G3 | test cases, run report, JUnit |
| DC | technical-writer-agent | `art/README.md` new section "Theme sets" (outfit and hat route, `index.json`, gates file, checks); `README.md` new "Themes" section under "App" (the picker, the default, Normal as the plain look, adding a theme as data, making Normal the default); ADR-011 status line after G0 | AC-DC-01, AC-DC-02 | G3 | doc diffs, doc_audit report |

**Acceptance criteria:**

| AC | Statement | Task | Check |
|---|---|---|---|
| AC-FE-01 | Theme list as data (FR-172, NFR-80, DRV-02): (a) `THEMES` holds `normal` and `christmas` with every field of FR-172 and FR-186; exactly one has `isDefault`, `christmas` (Q-125); (b) a test that pushes a third entry with a folder finds it in the picker's options, which `themeOptions(lang)` builds from `THEMES` alone, and resolves `spriteUrl` under that folder; (c) no line in `src/` outside `src/styles/themes.ts` and tests names "christmas" | T-FE-02, T-FE-03 | `pnpm exec vitest run src/styles/themes.test.ts src/app/options.test.ts -t AC-FE-01 && test -z "$(git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts')"` |
| AC-FE-02 | Picker (FR-170, FR-171, A-541, A-542): `#setup-theme`, a native select on its own row after the music row, lists each theme's label in the interface language ("Thường"/"Normal", "Giáng Sinh"/"Christmas"); Christmas is picked on a fresh load and after a reload; the pick survives Race again and New race; it is locked from Start the race until the result or the standings; 0 clipped strings in both languages at 1280×720 and 1920×1080 | T-FE-03 | `pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g theme` |
| AC-FE-03 | Theme strips, fallback and caches (FR-173 to FR-175, NFR-78, A-556, DRV-03): (a) for a theme other than Normal the loader reads `<folder>/index.json` once and loads listed roles from the theme folder, unlisted roles from `art/sprites/`; every role that does not show its theme set logs `arena: role <id> theme <theme> uses <normal\|placeholder> (<unlisted\|failed>)` once per load (FR-174): an unlisted role loads its normal set, a listed role whose strip fails loads its normal set, then the placeholder; a missing or bad index lists no role; (b) a pick bumps a generation: answers and progress of an earlier pick are dropped (in `assets.ts` and in the shell's `ctx.art`), the store and failed set are cleared, and `arena.setTheme` calls `residency.reset()`, after which strips load again (a unit test switches twice and sees role strips resident after each); (c) `spriteUrl` returns the folder the role's strips came from, so the find list and podium follow; (d) in Chrome, after Christmas then a pick of Normal, the next race requests only `art/sprites/` strips, at most 780 strip requests per load plus 4 per fallback role, and strips are ready within 10 s of the pick with the network throttled to 50 Mbps; (e) on a fresh load under Christmas with the same throttle, Deal the roles pressed after 30 s on Setup has every strip ready within 10 s (NFR-17 through NFR-78); (f) in the app, not the harness, a fresh load draws the Christmas scenery (the shell calls `arena.setTheme` with the default at load) and a pick of Normal then a deal draws Normal's: the arena root's `data-scene-theme` attribute, set by `ArenaHandle.setTheme` and read in the app page, names the theme the scenery draws with | T-FE-04 | `pnpm exec vitest run src/arena/assets.test.ts src/arena/residency.test.ts -t AC-FE-03 && pnpm build && pnpm exec playwright test e2e/theme-art.spec.ts` |
| AC-FE-04 | Normal unchanged (FR-186, A-559, DRV-01): (a) the Normal entry's palettes deep-equal `SCENE.s1` to `s5` and its scenery colours equal today's `COLOR` values; it has no decoration and `tagRim` off; (b) under Normal, the sha256 of a Playwright screenshot clipped to the canvas box at each of the 7 views of `normal-scene-hashes.json` (harness, reduced motion, 1920×1080) equals the merge base's, and each capture, taken with the HTML overlay hidden, holds at least 8 distinct colours (not a cleared buffer) | T-FE-02, T-FE-05 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-04 && pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal` |
| AC-FE-05 | Snowy night settings (FR-182, FR-183, A-550): on a recording graphics stub, with a theme entry built from Christmas and every switch forced on (so a part switched off later, FAQ Q-13, leaves the test passing): each of S1 to S5 draws from the theme's own palette; snow caps are drawn on roofs, trees, hills and the fence; stars are drawn in the sky band only; the same calls at two phases 5 s apart give the same star and cap rectangles; under Normal none of them is drawn. Sky clause: each sky band the shipped Christmas entry defines has relative luminance ≤ 0.05 (A-567); if the night-sky fallback is in use (`stars` off, Normal `sky`, FR-187), the clause checks instead that those bands equal Normal's, and the forced-on entry takes its night bands from a test fixture | T-FE-06 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-05` |
| AC-FE-06 | Trees, lights, arch (FR-184, R-019, A-560): with every switch forced on as in AC-FE-05, trees and string lights are drawn along the far side of the track and the fence in every setting, and between the S5 lantern poles; the finish arch gets a garland, lights and a wreath; S5 lanterns are still drawn; no colour a theme other than Normal defines for itself equals `#FFD23F` (a Normal value restored by a fallback is exempt, FR-187); lights draw the same at any two phases and under reduced motion | T-FE-06 | `pnpm exec vitest run src/arena/decor.test.ts src/styles/themes.test.ts -t AC-FE-06` |
| AC-FE-07 | Falling snow (FR-185, A-551): `flakes(view, phaseMs, reduced)` returns 180 to 220 flakes over the 1280×720 stage, a pure function of index, world position and phase (same inputs, same output; `decor.ts` holds no `Math.random`, `Date.now` or `performance.now`); under reduced motion the result does not change with phase; flakes are drawn last on the scenery graphics, below the sprites and the HTML tags | T-FE-07 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-07 && ! grep -nE "Math\.random\|Date\.now\|performance\.now" src/arena/decor.ts` |
| AC-FE-08 | Tag rim and contrast (FR-188, NFR-85, CH-07, DRV-07): (a) while the theme has `tagRim`, the arena root carries `data-rim` and tags, chips and find-list rows show a 1 px `#C9C3EE` outline; the canvas marker posts, arch board plate and ring edge get a 1 px rim, checked on a recording graphics stub under Christmas (the ring through a new `arena-ring.test.ts` over the ring-drawing function moved out of the frame loop into `draw.ts`); under Normal none does; (b) `journey-contrast.test.ts` keeps today's text and mark thresholds for every theme and, for each theme with `tagRim`, finds the plate at 92% or the rim ≥ 3:1 against every colour that theme defines for itself (palettes, scenery colours, stars, trees, lights, arch dressing, snow); a slot fallen back to its Normal value is exempt and held to the Normal tests (FR-187, NFR-85 b), so AC-FE-15's fallbacks leave this test passing | T-FE-08 | `pnpm exec vitest run src/arena/journey-contrast.test.ts && pnpm exec vitest run src/arena/scenery-draw.test.ts src/arena/arena-ring.test.ts -t AC-FE-08 && pnpm build && pnpm exec playwright test e2e/journey-tags.spec.ts -g rim` |
| AC-FE-09 | Ring centre and finish line (CH-01, FR-186): `arena.ts` fills the ring centre with the theme's `road`; the Verification finish line is drawn with `COLOR.signal` under every theme | T-FE-05 | `! grep -n "COLOR\.road" src/arena/arena.ts && pnpm exec vitest run src/arena/scenery-draw.test.ts -t AC-FE-09` |
| AC-FE-10 | Reduced motion still (NFR-86): under Christmas with reduced motion, in READY with every runner on the start line, two screenshot hashes of the canvas box taken 1 s apart, with the HTML overlay hidden, are equal, and each holds at least 8 distinct colours | T-FE-07 | `pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts -g reduced` |
| AC-FE-11 | Fairness (BR-29, NFR-82, DRV-06): (a) `journey-fairness.spec.ts` runs seeds 1, 2, 3 under Normal and Christmas and gets one log (calls, places, step hashes); (b) `seam.test.ts` finds no import of `themes.ts` or `options` in `src/engine/` and no `theme` key in the `confirmSetup` argument | T-FE-09 | `pnpm exec vitest run src/app/seam.test.ts && pnpm build && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| AC-FE-12 | Budgets (NFR-83, NFR-84, DRV-05): `journey-budget.spec.ts` reads the one `docs/delivery/WI-20261222-01/merge-base-js-*.json`, passes only if gzipped JS ≤ `gzipBytes` + 10,240, and fails on any file added under `public/` or `src/` with an image extension outside `public/art/themes/<theme>/<id>/`; `audio-budget.spec.ts` is unchanged and passes | T-FE-01, T-FE-09 | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` |
| AC-FE-13 | Frame rate (NFR-79, DRV-04): with `PERF=1`, headed with the GPU on the reference MacBook Pro M4 Pro, 3 seeded 200-runner 60 s races under Christmas (the default) with every decoration and snow give median ≥ 55 fps and 1% low ≥ 45 fps each; the report is written to `docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md` | T-FE-10 | `PERF=1 PERF_REPORT=docs/delivery/WI-20261222-01/perf/frame-rate-christmas.md pnpm exec playwright test e2e/app-perf.spec.ts` |
| AC-FE-14 | Landscape gate pack (FR-187, Q-131): taken after T-FE-08, so tags carry their rim, the spec writes 14 screenshots at 1920×1080 (S1 to S5, bridge, finish under Christmas, then the same 7 under reduced motion) to git-ignored `art/work/landscape-gate/` | T-FE-06, T-FE-07, T-FE-08 | `pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts -g gate && test "$(ls art/work/landscape-gate/*.png \| wc -l)" -eq 14` |
| AC-FE-15 | Part fallback (FR-187, Q-130): each landscape part can fall back alone through the theme entry: with one switch off (`trees`, `lights`, `arch`, `snow`), or `stars` off with Normal `sky`, or `snowCaps` off with Normal palettes and scenery colours, the recording stub shows that part's draw calls equal Normal's and the other parts unchanged | T-FE-06 | `pnpm exec vitest run src/arena/decor.test.ts -t AC-FE-15` |
| AC-FE-26 | Landscape gate record (FR-187): `docs/delivery/WI-20261222-01/landscape-gate.md` lists each of the 4 parts as approved, with Virgo's quote, or not approved; a test fails if an approved part's quote is not verbatim in `docs/discovery/werewolf-chase/handoff.md`, or if a part not approved has its switches on (or its Christmas values) in the Christmas entry | T-FE-10 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-26` |
| AC-FE-16 | Frozen files and the whole suite (R-015): `package.json`, `pnpm-lock.yaml`, `src/engine/` unchanged against the merge base; install, typecheck, unit tests, build and e2e pass | T-FE-10 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- package.json pnpm-lock.yaml src/engine && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off` |
| AC-FE-20 | Art tools (FR-177, FR-178, FR-180): (a) `code_pack.py --theme <id> --source-rig <rig> [--sheet <sheet.webp>]` adds `theme`, `source_rig_sha256` and, for outfit roles, `sheet_sha256` to `provenance.json`, other fields unchanged; (b) `hat_rig.py` copies a normal rig, inserts the one `santa-hat.svg` group inside the `head` group with a per-role translate, scale and rotate, and optionally scales the whole rig to a factor ≥ 0.90 with feet on y = 120, refusing below 0.90; (c) `theme_contact.py` lays out each role's normal idle at 4×, its theme idle and run frames, and for outfit roles its concept sheet, noting any rig scale; (d) `theme_gates.py --check` passes only when the folders under the theme folder, the ids in `index.json` and the ids of the gate rows in `gates.md` are the same set, each gate row's quote appears verbatim in `docs/discovery/werewolf-chase/handoff.md` (self-tested with a row whose quote is absent), and NFR-77's byte caps hold; `--check-sheets <dir>` passes only when every outfit role there has `sheet_sha256` equal to its sheet's sha256; `--check-hats <dir>` passes only when every hat role's rig has exactly one hat group inside `head` and a rig scale from 0.90 to 1.00; `--expect outfits\|hats <dir>…` passes only when the dirs together hold a set for every role of that list (the 75 and the 120 of WI-20261221-02's closing report) except roles `gates.md` names as dropped (FR-181), and fails at 0 sets | T-FE-21 | `.venv-art/bin/python tools/art/code_pack.py --self-test && .venv-art/bin/python tools/art/hat_rig.py --self-test && .venv-art/bin/python tools/art/theme_contact.py --self-test && .venv-art/bin/python tools/art/theme_gates.py --self-test` |
| AC-FE-21 | Pilot (Task 10.a, Q-128): 8 sets staged in `art/work/staging/christmas/`: outfits V001, W076, I131, N172; hats for a four-legged role, a floating role (V020 or I150), a role whose normal set reaches row 8, and one more; `check_sprites.py` exits 0 over the staging folder; one contact sheet shown to Virgo with the landscape gate pack | T-FE-22 | `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/christmas && test "$(ls -d art/work/staging/christmas/*/ \| wc -l)" -ge 8` |
| AC-FE-22 | Outfit sets (FR-176, BR-30): each outfit role's set is a copy of its normal rig wearing its sheet's outfit, keeping face, build, species, identity colours and signature prop; its anim file is reused unless a moving part needs a keyframe (A-544); its provenance names the sha256 of `art/concept-sheets/<id>/sheet.webp` | T-FE-23 | `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/christmas && .venv-art/bin/python tools/art/theme_gates.py --check-sheets art/work/staging/christmas && .venv-art/bin/python tools/art/theme_gates.py --expect outfits art/work/staging/christmas public/art/themes/christmas` |
| AC-FE-23 | Hat sets (FR-177, Q-129): each hat role's rig holds exactly one Santa hat group inside `head`; rows 0 to 7 of every cell are empty (`check_sprites.py` clause c); any rig scale is between 0.90 and 1.00 and listed on its contact sheet | T-FE-24 | `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/christmas && .venv-art/bin/python tools/art/theme_gates.py --check-hats art/work/staging/christmas && .venv-art/bin/python tools/art/theme_gates.py --expect hats art/work/staging/christmas public/art/themes/christmas` |
| AC-FE-24 | Gated placement (FR-180, FR-181, NFR-76, NFR-77): every set under `public/art/themes/christmas/` passes the sheet-sha and hat checks of AC-FE-22 and AC-FE-23 there, and is listed in `index.json` and in a gate row of `art/themes/christmas/gates.md` that quotes Virgo's message as recorded in `handoff.md`; the folder holds ≤ 7,100,000 B and each role's four WebP strips ≤ 15,000 B; `check_sprites.py` exits 0 over it, and with `--totals` when 195 sets are present | T-FE-25 | `D=public/art/themes/christmas && .venv-art/bin/python tools/art/check_sprites.py $D && .venv-art/bin/python tools/art/theme_gates.py --check $D art/themes/christmas/gates.md && .venv-art/bin/python tools/art/theme_gates.py --check-sheets $D && .venv-art/bin/python tools/art/theme_gates.py --check-hats $D && { test "$(ls -d $D/*/ \| wc -l)" -lt 195 \|\| .venv-art/bin/python tools/art/check_sprites.py $D --totals; }` |
| AC-FE-25 | Hands off (FR-179, NFR-81, NFR-82, A-562): 0 changed bytes under `public/art/sprites/` against the merge base; no concept sheet under `public/` or `src/`; no `concept-sheets` path in `src/`; `.forge/ledger.jsonl` has the line count recorded at T-FE-01 | T-FE-25 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat "$B" HEAD -- public/art/sprites)" && test -z "$(git ls-files public src \| grep -i sheet.webp)" && ! git grep -n "concept-sheets" -- src && L="$(git rev-parse --path-format=absolute --git-common-dir)/../.forge/ledger.jsonl" && test "$(wc -l < "$L")" -eq "$(cat docs/delivery/WI-20261222-01/forge-ledger-lines.txt)"` |
| AC-DC-01 | `art/README.md` "Theme sets" says how an outfit and a hat set are made, staged, gated, listed in `index.json` and checked; it keeps the disclosure "code-drawn, no image model" and calls no role official | T-DC-01 | `python3 <technical-writer-agent>/scripts/doc_audit.py art/README.md && grep -q 'index.json' art/README.md && grep -q 'code-drawn, no image model' art/README.md` |
| AC-DC-02 | `README.md` "Themes" names the picker, Christmas as this release's default, Normal as today's look, how a theme is added as data and how Normal is made the default again; it links ADR-011 | T-DC-02 | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'ADR-011' README.md && grep -q 'themes.ts' README.md` |

In the table cells above and below, `\|` is Markdown escaping and stands for `|` in the shell command.

**Tasks:**

AC-FE-21 to AC-FE-23 are proven at their task, before T-FE-25 moves the sets out of staging; QA re-checks the shipped sets. FE/code and FE/art work their tasks in order, side by side, one commit per task on their own branch (R-021); the orchestrator merges both into `feat/WI-20261222-01-int` for QA (FAQ Q-15).

| Task | Lane | AC | Review part | Files or area | Proving command |
|---|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-12 (its base), AC-FE-04 (its hashes), AC-FE-25 (its count) | 1 | Before any code change: build the merge base in a scratch worktree; write `merge-base-js-<sha7>.json` as WI-20261221-01's file states the method; capture `normal-scene-hashes.json` (7 views, harness, reduced motion, 1920×1080) with a new capture helper `e2e/scene-hash.ts` (FAQ Q-09), run against that build; write `forge-ledger-lines.txt` | `ls docs/delivery/WI-20261222-01/merge-base-js-*.json docs/delivery/WI-20261222-01/normal-scene-hashes.json docs/delivery/WI-20261222-01/forge-ledger-lines.txt` |
| T-FE-02 | FE | AC-FE-01, AC-FE-04 | 1 | `src/styles/themes.ts` (types, Normal entry from `SCENE` and the nine scenery colours, Christmas entry with palettes, colours, switches, `tagRim`, labels); the nine colours move to `scene.ts` and `COLOR` keeps its keys by reading them; `themes.test.ts` | `pnpm typecheck && pnpm exec vitest run src/styles` |
| T-FE-03 | FE | AC-FE-01, AC-FE-02 | 1 | `options.ts` (`theme`, default from the list, unknown ids refused; `themeOptions(lang)`), `options.test.ts`, `screens/setup.ts` (the theme row), `strings.ts` (the row label only), `app-setup.spec.ts` (`theme` cases) | `pnpm exec vitest run src/app && pnpm build && pnpm exec playwright test e2e/app-setup.spec.ts -g theme` |
| T-FE-04 | FE | AC-FE-03 | 1 | `assets.ts` (`setArtTheme`, index read, generation, fallback, `spriteUrl` by source folder), `residency.ts` (`reset`), `arena.ts` and `index.ts` (`ArenaHandle.setTheme`), `shell.ts` (preload and `arena.setTheme` at load and on a pick), `arena.ts` (`data-scene-theme` on the arena root, set in `setTheme`), `harness.ts` (`?theme=`; Normal when absent, so existing harness specs draw as today), `assets.test.ts`, `residency.test.ts`, new `e2e/theme-art.spec.ts`; `qa-harness.spec.ts`, `app-reveal.spec.ts` follow-ups (FAQ Q-08) | AC-FE-03's command |
| T-FE-05 | FE | AC-FE-04, AC-FE-09 | 2a | `scenery-draw.ts` (`drawScenery` takes the theme; palettes cached per theme; the nine colours from it; the Verification line from `COLOR.signal`), `arena.ts` (passes the theme; ring centre), new `e2e/theme-landscape.spec.ts` (`normal` case) | `pnpm exec vitest run src/arena && pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal && pnpm exec playwright test e2e/journey-scenery.spec.ts` |
| T-FE-06 | FE | AC-FE-05, AC-FE-06, AC-FE-14, AC-FE-15 | 2b | new `src/arena/decor.ts` (snow caps, stars, trees, lights, arch dressing) called from `drawScenery` per switch; Christmas palette values in `themes.ts`; `decor.test.ts`; `theme-landscape.spec.ts` (`gate` case) | `pnpm exec vitest run src/arena/decor.test.ts src/styles && pnpm build && pnpm exec playwright test e2e/theme-landscape.spec.ts -g gate` |
| T-FE-07 | FE | AC-FE-07, AC-FE-10, AC-FE-14 | 2b | `decor.ts` (`flakes` and their draw, last on the scenery graphics), `decor.test.ts`, `theme-landscape.spec.ts` (`reduced` case) | AC-FE-07's command, then AC-FE-10's |
| T-FE-08 | FE | AC-FE-08, AC-FE-14 | 3 | `overlay.ts` (`data-rim` on the root from the theme), `arena.css` (one outline rule), `tokens.css` only if a token is needed, `scenery-draw.ts`, `arena.ts` and `draw.ts` (canvas rims; the ring draw moves to a function in `draw.ts`), new `arena-ring.test.ts`, `journey-contrast.test.ts` (over every theme), `journey-tags.spec.ts` (`rim` case) | AC-FE-08's command |
| T-FE-09 | FE | AC-FE-11, AC-FE-12 | 3 | `e2e/journey-budget.spec.ts` (base dir, +10,240 B, image guard over `public/` and `src/` with the theme exemption), `journey-fairness.spec.ts` (both themes), `src/app/seam.test.ts` | AC-FE-11's command, then AC-FE-12's |
| T-FE-10 | FE | AC-FE-13, AC-FE-16, AC-FE-26 | 3 | `landscape-gate.md` and its test in `themes.test.ts`, switches set from the gate; `e2e/app-perf.spec.ts` (`PERF_REPORT` path, theme in the report), the run on the reference Mac, the report; then the whole suite | AC-FE-26's command, AC-FE-16's, then AC-FE-13's |
| T-FE-21 | FE | AC-FE-20 | 4 | `tools/art/code_pack.py` (three provenance fields), new `hat_rig.py`, `theme_contact.py`, `theme_gates.py`, each with `--self-test`; `art/themes/christmas/santa-hat.svg`; `art/themes/christmas/gates.md` (empty table) | AC-FE-20's command |
| T-FE-22 | FE | AC-FE-21 | - (art, judged at gate 1) | 8 pilot sets in `art/work/staging/christmas/`; one contact sheet; with AC-FE-14's screenshots, shown to Virgo as gate 1 and the landscape gate | AC-FE-21's command |
| T-FE-23 | FE | AC-FE-22 | - (art, gate 2) | the other 71 outfit sets, staged; contact sheets; redraws of gate 1 rejections (FR-181) | AC-FE-22's command |
| T-FE-24 | FE | AC-FE-23 | - (art, gate 3) | the other 116 hat sets, staged; contact sheets; redraws of gate 2 rejections | AC-FE-23's command |
| T-FE-25 | FE | AC-FE-24, AC-FE-25 | 4 (the `index.json` and `gates.md` diff only) | after each gate: move that gate's approved sets to `public/art/themes/christmas/`, add their ids to `index.json`, add the gate row to `gates.md` | AC-FE-24's command, then AC-FE-25's |
| T-DC-01 | DC | AC-DC-01 | - | `art/README.md` | AC-DC-01's command |
| T-DC-02 | DC | AC-DC-02 | - | `README.md` | AC-DC-02's command |

### Review size

Trunk limit: 500 counted lines per part, counted as WI-20261221-01 did. Art files under `public/art/themes/` are listed, not counted; Virgo judges them at the gates.

| Part | Tasks | Reviewers | Counted lines (estimate, judgment) |
|---|---|---|---|
| 1 Theme list, picker, loader | T-FE-01 to T-FE-04 | RV-fe, RV-cr | about 480 |
| 2a Scenery by theme | T-FE-05 | RV-fe, RV-cr | about 200 |
| 2b Decorations and snow | T-FE-06, T-FE-07 | RV-fe, RV-cr | about 300 (Christmas palette data is about 60) |
| 3 Rim, budgets, fairness, frame rate | T-FE-08 to T-FE-10 | RV-fe, RV-cr | about 300 |
| 4 Art tools and the theme index | T-FE-21, T-FE-25 | RV-cr | about 450 |

A part over 500 is split at its task commits, never by cutting code.

### Schedule against 2026-12-24

Each gate waits on Virgo's own message.

| When | FE/code | FE/art | Gate |
|---|---|---|---|
| 22 Dec, after G0 | T-FE-01 to T-FE-04 | T-FE-21, then T-FE-22 (8 pilot sets) | - |
| 22 Dec night to 23 Dec morning | T-FE-05 to T-FE-08; gate screenshots after T-FE-08 (AC-FE-14) | pilot contact sheet | **Gate 1** (pilot 8) **and the landscape gate**, 23 Dec morning |
| 23 Dec | T-FE-09, T-FE-10; review parts 1 to 3 (with 2a, 2b) as each closes | T-FE-25 for gate 1; T-FE-23 (71 outfits, 6 to 12.5 h, A-546) and T-FE-24 (116 hats, about 4 h) in parallel (A-557) | **Gate 2** (71 outfits), 23 Dec evening |
| 24 Dec morning | landscape fixes from the gate, if any | T-FE-25 for gate 2; hats contact sheets with gate 1 and 2 redraws | **Gate 3** (116 hats), 24 Dec late morning |
| 24 Dec afternoon | frame-rate run; after G3, DC's T-DC-01 and T-DC-02, then QA (TC-11 last) | T-FE-25 for gate 3; review part 4 | G3, then G4: Virgo approves the merge on or before 24 Dec 23:59 |

If gate 2 or 3 slips past 24 Dec midday, the merge goes ahead with the approved roles listed and the rest on their normal sets (Q-130).

## 6. Data delta

**Migration intent:** none stored; static data and an in-memory pick (R-016).

```dbml
// Static data and in-memory state only; no table is stored.
Table Theme {
  id varchar [pk, note: 'normal | christmas; a later item adds newyear (NG-53)']
  label_en varchar
  label_vi varchar
  folder varchar [note: 'art/sprites for normal; art/themes/<id> otherwise']
  is_default boolean [note: 'exactly one; christmas this release (Q-125)']
  palettes varchar [note: 'five SettingPalette, S1 to S5']
  scenery_colors varchar [note: 'treeDark, tree, flower, fence, field, road, roadDark, speck, laneLine (FR-186)']
  decorations varchar [note: 'snowCaps, stars, trees, lights, arch, snow: booleans']
  tag_rim boolean
}

Table ThemeIndex {
  theme_id varchar [ref: > Theme.id, note: 'public/art/themes/<id>/index.json']
  roles varchar [note: 'JSON array of role ids moved after their gate (A-556)']
}

Table RuleOptions {
  theme varchar [ref: > Theme.id, note: 'new; default from is_default; in memory only']
}

Table ThemeProvenance {
  role_id varchar
  theme varchar [note: 'new field (FR-178)']
  source_rig_sha256 varchar [note: 'new field']
  sheet_sha256 varchar [note: 'new field, outfit roles only']
}
```

## 7. API sketch

Module interfaces and one static file; no HTTP API.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `THEMES`, `themeById`, `defaultTheme` | `src/styles/themes.ts` | - | `readonly Theme[]`; `Theme \| undefined`; the entry with `isDefault` | a unit test fails on zero or two defaults |
| `setArtTheme` | `src/arena/assets.ts` | `(theme: Theme)` | generation number; clears `store` and the failed set | none thrown |
| `preloadArt` | `src/arena/assets.ts` | unchanged | unchanged; reads the index first for a theme other than Normal | never rejects (as today); late answers of an old generation are dropped |
| `spriteUrl` | `src/arena/assets.ts` | `(roleId, anim)` unchanged | the URL in the folder the role's strips came from | - |
| `ArenaHandle.setTheme` | `src/arena/arena.ts` | `(theme: Theme)` | void; `residency.reset()`; the scenery uses the theme from the next frame | - |
| `Residency.reset` | `src/arena/residency.ts` | - | new: removes every resident role strip, keeps the placeholder set, clears `broken`, bumps a generation so a create still pending from before is removed when it lands; unlike `clear` (destroy) it leaves the residency open | - |
| `drawScenery` | `src/arena/scenery-draw.ts` | adds `theme: Theme` | unchanged | - |
| `flakes` | `src/arena/decor.ts` | `(view, phaseMs, reduced)` | `{ x, y, size }[]`, 180 to 220 entries | - |
| GET | `art/themes/<theme>/index.json` | - | `["V001", …]` | 404 or bad JSON: no role listed, normal sets used (A-556) |

## 8. UI states

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup: theme select `#setup-theme` | no line; the picked theme's strips load behind Setup, and the Reveal screen's art progress shows as today if the host deals before they finish | not reachable: the list always holds Normal and exactly one default (unit test) | a role with no theme set, or a failed one, races in its normal look; the console names role and theme; nothing shows on screen | both labels in the interface language, the current pick selected; locked during a race |
| Arena under a theme | as today | - | as above | the theme's strips, palettes and decorations; tags with a rim when `tagRim` |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02

```gherkin
Scenario: Christmas is picked by default and a new theme is data only
  Given the page has just loaded
  When the setup screen shows in Vietnamese and then in English
  Then the theme select lists "Thường" and "Giáng Sinh", then "Normal" and "Christmas", with Christmas picked
  And a test theme list with a third entry shows three options and resolves its strip URLs under its folder
```

TC-02 covers: AC-FE-03

```gherkin
Scenario: Switching theme uses only the new theme's strips, with fallback
  Given index.json of the Christmas folder lists V001 and V020, V020's theme strips answer 404, and V002 is not listed
  When a race runs under Christmas
  Then V001 shows strips from art/themes/christmas, V020 and V002 their normal strips
  And the log names V020 with christmas and failed, and V002 with christmas and unlisted
  When the host picks Normal and deals again
  Then every strip requested is under art/sprites and none comes from a cache of Christmas
```

TC-03 covers: AC-FE-04, AC-FE-09

```gherkin
Scenario: Normal draws exactly as before
  Given the harness under Normal with reduced motion at 1920x1080
  When the view is set to S1, S2, S3, S4, S5, the bridge and the finish
  Then each canvas screenshot hash equals the merge base's in normal-scene-hashes.json
```

TC-04 covers: AC-FE-05, AC-FE-06, AC-FE-14, AC-FE-15, AC-FE-26

```gherkin
Scenario: Christmas dresses the landscape and each part can fall back alone
  Given the Christmas theme is picked
  When the camera crosses S1 to S5 and reaches the finish
  Then every setting shows snow caps, a night sky with stars, trees and string lights
  And the finish arch has its garland, lights and wreath, and the S5 lanterns stay
  When the trees switch is turned off
  Then the trees' draw calls equal Normal's and the other parts are unchanged
```

TC-05 covers: AC-FE-07, AC-FE-10

```gherkin
Scenario: Snow falls, and stands still under reduced motion
  Given the Christmas theme is picked and the race is in READY on the start line
  When two frames are drawn 1 s apart without reduced motion
  Then the flakes have moved and number 180 to 220
  When reduced motion is set and two frames are drawn 1 s apart
  Then the two canvas screenshot hashes are equal
```

TC-06 covers: AC-FE-08

```gherkin
Scenario: Tags stand apart from the night sky
  Given the Christmas theme is picked
  When a race shows tags, chips and the find list over S1 to S5
  Then each has a 1 px #C9C3EE rim and the contrast test finds plate or rim at least 3:1 on every Christmas colour
  And white tag text on the 92% plate is still at least 4.5:1
```

TC-07 covers: AC-FE-11, AC-FE-12

```gherkin
Scenario: The theme never changes the winner, and the budgets hold
  Given seeds 1, 2 and 3 with 200 names
  When each race runs under Normal and under Christmas
  Then the call logs, places and step hashes are identical
  And gzipped JS is at most the recorded merge base plus 10,240 B and no image is added outside public/art/themes/<theme>/<id>/
```

TC-08 covers: AC-FE-13

```gherkin
Scenario: 200 runners keep their frame rate under Christmas with snow
  Given the reference Mac, headed Chrome with the GPU, PERF=1
  When 3 seeded 200-runner races of 60 s run under Christmas
  Then each has median at least 55 fps and 1% low at least 45 fps
```

TC-09 covers: AC-FE-24, AC-FE-25

```gherkin
Scenario: Only gated sets ship, and the normal sets are untouched
  When the item closes
  Then every folder under public/art/themes/christmas is in index.json and in a gate row quoting Virgo
  And git diff on public/art/sprites prints nothing and the forge ledger has its recorded line count
```

TC-10 covers: AC-FE-20, AC-FE-21, AC-FE-22, AC-FE-23, AC-FE-24

```gherkin
Scenario: The art tools and the shipped sets pass their checks
  When the four tools run --self-test, and check_sprites.py and theme_gates.py run over public/art/themes/christmas
  Then every one exits 0, every hat sits in the head group with rows 0 to 7 empty, and every outfit names its sheet's sha256
```

TC-11 covers: AC-FE-16, AC-DC-01, AC-DC-02

```gherkin
Scenario: The whole suite and the documents
  Given the integration branch at its last commit
  When install, typecheck, unit tests, build, e2e and doc_audit run
  Then every one exits 0
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Art does not finish by 2026-12-24 (RK-60) | high | medium: some roles race in their normal look | pilot first; two art streams; per-role fallback and `index.json`; Q-130 | FE/art, Virgo |
| The Normal path changes by accident in the refactor | medium | high: today's look breaks for every host | AC-FE-04 hashes from the merge base; launch check L1 | FE/code, RV |
| A cache shows one theme's strips under the other (RK-64) | medium | medium | generation, clears, AC-FE-03 d; break-it rows | FE/code, RV |
| Snow and decorations drop the frame rate (RK-67) | medium | medium | one pass, still stars and lights (A-560); AC-FE-13 before the merge; lower the flake count before the landscape gate if needed | FE/code |
| The night sky swallows the tags (RK-66) | medium | medium | rim (FR-188), contrast test, gate screenshots | FE/code, Virgo |
| The disk fills during renders or Playwright | medium | medium: a lane stops | renders about 0.4 GB, contact sheets and screenshots about 0.2 GB, `--trace=off`; stop when free space is under 5 GiB (FAQ Q-14) | FE, QA |
| Review parts exceed 500 lines | medium | low | split at task commits | orchestrator |

**Irreversible steps needing human approval:**
- Each of the 3 sprite gates and the landscape gate: Virgo's own message, quoted in `handoff.md`, before any set moves under `public/` or any landscape part ships in its Christmas form.
- The merge to `main` on or before 2026-12-24 and the deploy to `gh-pages`: Virgo's steps (R-006, README).

**Trunk paths:** `src/arena/assets.ts`, `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `src/app/shell.ts`, `src/app/options.ts`, `src/styles/themes.ts`, `e2e/journey-budget.spec.ts`

### Rollout

**Flag:** none: the repository has no flag client, and the theme list is itself the switch Virgo asked for: the host picks Normal on Setup, at once, no deploy. Normal runs through the new code, so a defect there needs the revert below
**Kill switch:** for the look, move `isDefault` to Normal in `themes.ts` and its two tests (AC-FE-01 a, AC-FE-02), then deploy; for a defect, the README's rollback (revert on `gh-pages`, then on `main`). Minutes each, not measured
**Exposure steps:** n/a: one static site; Christmas is the default from the deploy
**Launch checks:**
- L1: AC-FE-04 b's 7 Normal hashes match on the merge commit (DRV-01)
- L2: gzipped JS of the merge commit ≤ base + 10,240 B, and `docs/delivery/WI-20261222-01/merge-js-<sha>.json` recorded the same day as the next item's base (NFR-83)
- L3: the frame-rate report of AC-FE-13 shows median ≥ 55 fps and 1% low ≥ 45 fps for each seed (DRV-04)
- L4: on the live Pages site, a fresh load requests `art/themes/christmas/index.json` with 200 and no listed role's strip fails
- L5: the closing report names every role and landscape part shipped in its Normal look (FR-181, FR-187), or says none
- L6: Virgo runs one race under each theme on the event machine
**Flag cleanup:** n/a. After the event, making Normal the default is one data change (Q-125)

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-170, FR-171, A-541, A-542 | AC-FE-02 | TC-01 |
| FR-172, NFR-80, DRV-02 | AC-FE-01 | TC-01 |
| FR-173 to FR-175, NFR-78, DRV-03 | AC-FE-03 | TC-02 |
| FR-186, DRV-01, CH-01 | AC-FE-04, AC-FE-09 | TC-03 |
| FR-182, FR-183 | AC-FE-05 | TC-04 |
| FR-184 | AC-FE-06 | TC-04 |
| FR-185 | AC-FE-07 | TC-05 |
| FR-187 | AC-FE-14, AC-FE-15, AC-FE-26 | TC-04 |
| FR-188, NFR-85, DRV-07 | AC-FE-08 | TC-06 |
| NFR-86 | AC-FE-10 | TC-05 |
| BR-29, NFR-82, DRV-06 | AC-FE-11, AC-FE-25 | TC-07, TC-09 |
| NFR-83, NFR-84, DRV-05 | AC-FE-12 | TC-07 |
| NFR-79, DRV-04 | AC-FE-13 | TC-08 |
| FR-176, FR-178, BR-30 | AC-FE-20, AC-FE-22 | TC-10 |
| FR-177, Q-129 | AC-FE-20, AC-FE-23 | TC-10 |
| Task 10.a, Q-128 | AC-FE-21 | TC-10 |
| FR-179, FR-180, FR-181, NFR-76, NFR-77, NFR-81 | AC-FE-24, AC-FE-25 | TC-09 |
| R-015 | AC-FE-16 | TC-11 |
| README, `art/README.md` | AC-DC-01, AC-DC-02 | TC-11 |

## 12. Open questions and assumptions

1. Accept SB-WI-20261222-01-v1 and ADR-011. (non-blocking)
2. Confirm A-556 to A-567 below. (non-blocking)
3. Review in five parts, each ≤ 500 counted lines with art files listed (recommended), or as one? (non-blocking)
4. Gate 1 comes once the pilot is drawn, tonight if G0 is early, else 23 Dec morning; Q-128 said "today". (non-blocking)
5. Does the WI-20261221-02 backlog block this item? (answered: no, FAQ Q-16)

**IDs defined elsewhere:** CH-01 to CH-10 in RR-WI-20261222-01-r1; A-541 to A-555, RK-60 to RK-69, NG-53 to NG-60, Q-125 to Q-131 in the delta; A-46 (the TypeScript lane) in WI-01's Brief; R-001 to R-024 in `docs/steering/constraints.md`.

| ID | Assumption | Source |
|---|---|---|
| A-556 | Each theme folder other than Normal holds `index.json`, the ids of roles moved after their gate; the loader loads only those from the theme folder and every other role from its normal set, so no request fails for a role not yet drawn | CH-02 |
| A-557 | The 75 outfit roles and the 120 hat roles are drawn by two FE/art agents on disjoint role lists, on one art branch, so gates 2 and 3 can be ready in one day | RK-60 |
| A-558 | Gates are recorded in `art/themes/christmas/gates.md` (not shipped), which reads A-547's "beside the theme art" as beside its source | A-547 |
| A-559 | Normal is proven unchanged by canvas sha256 at 7 views under reduced motion, recorded at the merge base on the same Mac and Chrome as the head check | CH-05 |
| A-560 | Stars and string lights are always still, in any motion setting; only the snow moves | CH-06 |
| A-561 | The picker shows no loading line: the theme's strips load behind Setup and the Reveal screen's art progress covers a deal made before they finish | FR-173; UI states |
| A-562 | NFR-81 is checked as the line count of the main checkout's `.forge/ledger.jsonl` (git-ignored, so read through `git rev-parse --git-common-dir` from any worktree), recorded at T-FE-01 and unchanged at the end | CH-09 |
| A-563 | The landscape gate is shown with gate 1; a landscape part rejected there is redrawn once and shown with gate 2 | A-552; FR-187 |
| A-564 | Disk: renders about 0.4 GB, contact sheets and gate screenshots about 0.2 GB, a build about 20 MB: under 1 GB in all against 13 GiB free by `df -h /` on 2026-12-22 evening (the delta's 15 GiB was read earlier that day, before more renders); a lane stops and reports when free space falls under 5 GiB | `df -h`, `du art/work`, 2026-12-22 |
| A-565 | A rejected role's redraw is shown at the next gate; a role rejected at gate 3, or twice, is left out of `index.json` and races in its normal look (FR-181) | FR-181 |
| A-567 | "Night sky" means each sky band at relative luminance ≤ 0.05 (dark blue to near black, A-550) | A-550 |
| A-566 | The canvas rim (FR-188) covers the marker posts, the arch board plate and the followed ring's plate edge; the progress band sits on a solid plate and needs none | CH-07 |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted (deletion cascade)? | Nothing. The nine scenery colours move from `COLOR` to `scene.ts` and `COLOR` reads them, so every caller compiles unchanged. No file under `public/art/sprites/` changes (FR-179) | answered |
| Q-02 | The host picks a theme while the last pick's strips still load (conflicting state)? | `setArtTheme` bumps a generation; workers check it before each `store.set` and drop older answers; the store, failed set and residency are cleared; the new preload starts at once. The shell's `preload` checks the generation too, so an old load's progress and result never overwrite `ctx.art`. Picking the theme already picked does nothing | answered |
| Q-03 | Who can change the theme or the art (access control)? | Only the host on Setup, from the fixed list; `options.set` refuses an unknown id and the options are locked during a race. Only committed files load; a set enters `public/` only after Virgo's gate. There is no URL parameter for the app; the test harness `arena.html` reads `?theme=` for tests only | answered |
| Q-04 | Can the theme change between Results and Race again? | The picker lives on Setup only. Race again keeps the theme; New race returns to Setup, where a pick takes effect for the next deal | answered |
| Q-05 | Which roles make the pilot? | Outfits V001, W076, I131, N172 (one per faction, WI-20261221-02's approved pilot). Hats: a four-legged role (a hand-written anim file with four legs), V020 or I150 (floating), a hat role whose normal set reaches row 8 (alpha scan, delta §3), and one plain biped. The lane names its picks in the pilot report | answered |
| Q-06 | Where does the snow sit? | Last on the scenery graphics object, so below the sprite layer and the HTML tags (FR-185), and below the header plate band, which is drawn after it. Flakes are in stage coordinates (1280×720), so the count is the same at 1920×1080 | answered |
| Q-07 | Which plates get the rim? | HTML: `.ar-tag`, the landmark and marker chips and the find-list rows, by one CSS rule on `[data-rim]`. Canvas: as A-566. Under Normal, no rim anywhere (hash check) | answered |
| Q-08 | Which existing specs change? | `qa-harness.spec.ts` and `app-reveal.spec.ts` match `art/sprites/` URLs: they pick Normal first or accept the theme folder. `app-perf.spec.ts` gets `PERF_REPORT`. `journey-budget.spec.ts` changes its base folder and bound. Every proving command passes on its own commit | answered |
| Q-09 | How are the Normal hashes taken at the merge base, where no theme code exists? | T-FE-01 writes `e2e/scene-hash.ts`: open `arena.html?n=40&seed=7&clock=60&lang=vi&hold=1` (as `journey-scenery.spec.ts` does) with reduced motion at 1920×1080, wait for the harness status line, hide the HTML overlay for the capture, call `viewAt` for the 7 positions, wait 3 frames, take `page.screenshot({ clip })` of the canvas box and hash the PNG bytes. Not `canvas.toDataURL()`: the arena is WebGL without `preserveDrawingBuffer`, so it would read a cleared buffer. The harness opens Normal with no parameter, so the same call works at the merge base and the head | answered |
| Q-10 | Does the night sky touch the header label? | No: the label sits on a solid plate band drawn above the scene (delta §3) | answered |
| Q-11 | Signal yellow under Christmas? | No colour a theme defines for itself may be `#FFD23F` (R-019, FR-184); Christmas's `flower` is a snow-white or red. If the snowy settings fall back, Normal's `flower` (`#FFD23F`) returns with the rest of Normal's colours, as FR-187 says; lights never use it. The Verification finish line, drawn today with `COLOR.flower`, switches to `COLOR.signal`, the same value, so Normal's hash is unchanged | answered |
| Q-12 | A role is rejected at a gate? | A-565 | answered |
| Q-13 | A landscape part is rejected twice or not approved by the merge? | FE/code turns that part's switch off, or points it at Normal's values, in `themes.ts` (FR-187; AC-FE-15 proves each can fall back alone), and the closing report names it | answered |
| Q-14 | How much disk do the renders need? | A-564. Render each batch into `art/work/render/christmas/<id>-<n>/`, delete raw renders of a gated batch once its sets are in `public/`, and run Playwright with `--trace=off` (a single trace reached 2.9 GB in WI-20261221-01) | answered |
| Q-15 | Who owns which file? | FE/code: everything under `src/`, `e2e/` and this item's `docs/delivery/` records. FE/art: `tools/art/`, `art/themes/`, `public/art/themes/`, `art/work/`. The only contract between them is `index.json`'s shape (§7) and the folder path. DC: `README.md`, `art/README.md` after G3 | answered |
| Q-16 | Does the WI-20261221-02 backlog block this item? | No. Its review findings (RV-fe-1-01, 04, 06, 07 and the rest) gate approving new concept sheets; this item approves sprites drawn from the 75 sheets already approved and makes none (NG-55) | answered |
| Q-17 | R-013 names only `public/art/sprites`; does it bind theme sets? | This Brief applies its rule to them (AC-FE-24: checker exit 0 and a gate before `public/`); widening R-013's scope is left to project governance after the item | answered |
| Q-18 | Who records the merge commit's JS figure? | The orchestrator at the merge, launch check L2 (NFR-83) | answered |
| Q-19 | What do the stars, snow caps and lights depend on? | World position by hash and the theme only; never race state, randomness or time inside the engine (BR-15, BR-16). Snow adds wall-clock phase, held at 0 under reduced motion | answered |

## 13. As built

Written by `run_ledger.py report` for RUN-WI-20261222-01-20261222T1640; don't edit by hand.

**Rulings** (decided by the orchestrator during the build):

- FE/art branches from main (ffc6dc5) and starts with FE/code, not from FE/code's T-FE-01 commit / why: the two lanes share no file; T-FE-01's records reach the art branch at the integration merge; waiting would delay the pilot gate by hours with Christmas on 2026-12-25 / cost if wrong: one extra merge if the art branch needs a T-FE-01 record earlier
- QA G-02: the shell sets data-strips-ready="<theme>" on the app root when every strip of the picked theme is loaded or has fallen back; AC-FE-03 d/e time to that attribute / why: a test-only stand-in (progress line gone, last response) is flaky; one attribute is the cheapest honest signal / cost if wrong: a few bytes of JS; removable
- QA G-05: the 1 px #C9C3EE tag rim is a CSS outline (outline: 1px solid; outline-offset: 0) / why: outline does not change layout, so no clipping risk on tags / cost if wrong: QA selector adjust if FE needs box-shadow
- QA G-08: a listed role with any one of its 4 Christmas strips failing falls back whole to its normal set (FR-174 'the role's normal set') / why: mixed outfits between clips would look broken / cost if wrong: none: per-role fallback already specified
- QA G-03: 50 Mbps throttle = 50 Mbps down, 20 Mbps up, 20 ms latency in Chrome network emulation / why: the Brief gives only the downlink / cost if wrong: timing figures shift slightly
- The FE lane's envelope for G2 is one combined envelope written by FE/code at the end, carrying FE/art's AC-FE-20 to 25 rows from FE/art's envelopes; FE/art's partial envelopes (FE-art-n.md) are progress records, and the FE attempt-1 FAIL row is a format refusal of a partial envelope, not a defect / why: run_ledger record validates every FE AC per envelope, and the Brief splits the FE lane across two agents / cost if wrong: none to the product; one manual merge of rows
- The landscape gate is shown on its own when FE/code's screenshots are ready, not with sprite gate 1 (A-563) / why: the sprite pilot was ready hours before the landscape; waiting would delay the 187 remaining sets / cost if wrong: one extra question to Virgo
- QA keeps its AC-FE-24 case and reads the cap as 7,100,000 B at execution; no Part 1 re-design / why: Brief v2 changes one number in AC-FE-24; the case's steps are unchanged / cost if wrong: none
- Review runs on the Brief's task-commit parts, split further to stay under 500 lines: 1a (T-FE-01, 02), 1b (T-FE-03), 1c (T-FE-04), 2a, 2b, 3, 4a (code_pack, hat_rig, santa-hat, gates.md), 4b (theme_contact, index.json), 4c (theme_gates). The 195 art sets under public/art/themes/christmas/<id>/ and docs are not code-reviewed: they are generated data judged at Virgo's 3 gates and verified by check_sprites and theme_gates. e2e changes are reviewed inside their parts by both reviewers; no RV-qa / why: review-prep counted 183,888 art-data lines as code; the accepted Brief §5 sets review by task-commit parts under 500 lines and names only RV-fe and RV-cr / cost if wrong: a defect in a set file (rig/anim) would not be seen by a code reviewer; the checkers and gates cover it
- Ledger reviewers set to nextjs-reviewer-agent and engineering:code-review / why: the accepted Brief's RV row names both (RV-fe and RV-cr); init defaulted to one / cost if wrong: none
- FE's AC-FE-16 full-suite clause is proven by QA's TC-11 full run on the integration branch; FE re-emits its envelope (FE-6) citing that run, and the FE observer round 2 reads FE-6 / why: the only clean-machine full run in this wave is QA's; a second full run by FE would compete for the same CPU and repeat the load timeouts / cost if wrong: FE's G2 PASS waits for QA's run
- QA's six qa-theme-* specs stay as evidence under docs/delivery/WI-20261222-01/qa/specs/ and are not added to e2e/ / why: FE's e2e specs already prove every AC; the extra specs add about 6 minutes to every suite run for no new coverage of a seasonal feature / cost if wrong: a later change to theme loading has fewer browser guards; they can be moved in then

**Assumptions the lanes made:**

- DC-1: The run prompt's "Edit only README.md, art/README.md and the ADR-011 status line" overrides its own CHANGELOG and release-note steps and the skill default: `CHANGELOG.md` is not edited.
- DC-1: "ADR-011 status line": the file existed only untracked in the main checkout, so it was copied into the int worktree and committed with the status changed. Its text "up to 7 MB (NFR-77)" predates the 7.1 MB cap and is left as written.
- DC-1: "Accepted" rests on the handoff.md quote of Virgo's G0 answer, "Accept Brief v1 (Recommended)"; Brief decision 1 names v1 and ADR-011.
- DC-1: README's "Make Normal the default" lists four test files (themes, options, app-setup, theme-art), found by grep; the Brief's kill-switch line names two. No run with the default flipped was made.
- DC-1: References used: the technical-writer-agent skill body only; no reference file opened.
- DC-2: One commit for both tasks, as instructed for this fix round.
- DC-2: OB-05 cites FR-176, the requirement that states the keep rule.
- DC-3: The code diff 65a84c7..9d57037 in `themes.ts` and `assets.ts` was read; it changes nothing the docs state.
- FE-2: The integration worktree is outside this agent's git sandbox, so every check ran in this agent's own worktree, detached at `3142dbc`. The tree is identical. That worktree is back on `feat/WI-20261222-01-fe`, clean.
- FE-2: `node_modules` was installed here, not linked. `.venv-art` was a symlink to the main checkout's copy, now removed.
- FE-2: The 5 `app-qa` failures are counted as environment, not as merge defects. Two reasons: each took 25 to 250 times its normal time while the load average was about 8.5, and the same spec passes 13 of 13 alone on the same build.
- FE-2: AC-FE-13's re-run rewrote `frame-rate-christmas.md` in the worktree. I restored the committed file rather than commit on a detached head. This run's report is saved as `evidence/fe/frame-rate-christmas-int.md`. If you want the int branch to carry this run's figures, commit that file there.
- FE-2: AC-FE-21's literal command checks the staging folder, which held the pilot only until gate 1. It was re-proved on the same 8 sets in `public/`.
- FE-2: AC-FE-24 and AC-FE-26 need `--handoff`/`HANDOFF` until handoff.md is committed on `main` (FE/art's FA-04).
- FE-3: Test-red rows: FE/code saw tests fail first for T-FE-03 to T-FE-08 in attempt 1. There are none for T-FE-01, T-FE-02 (the test was written with the code), T-FE-09, T-FE-10, or FE/art's T-FE-21 to T-FE-25 (FE/art's own records hold their checks).
- FE-3: The integration worktree is outside this agent's git sandbox, so every check ran in this agent's own worktree, detached at `3142dbc`. The tree is identical. That worktree is back on `feat/WI-20261222-01-fe`, clean.
- FE-3: `node_modules` was installed here, not linked. `.venv-art` was a symlink to the main checkout's copy, now removed.
- FE-3: The 5 `app-qa` failures are counted as environment, not as merge defects. Two reasons: each took 25 to 250 times its normal time while the load average was about 8.5, and the same spec passes 13 of 13 alone on the same build.
- FE-3: AC-FE-13's re-run rewrote `frame-rate-christmas.md` in the worktree. I restored the committed file rather than commit on a detached head. This run's report is saved as `evidence/fe/frame-rate-christmas-int.md`. If you want the int branch to carry this run's figures, commit that file there.
- FE-3: AC-FE-21's literal command checks the staging folder, which held the pilot only until gate 1. It was re-proved on the same 8 sets in `public/`.
- FE-3: AC-FE-24 and AC-FE-26 need `--handoff`/`HANDOFF` until handoff.md is committed on `main` (FE/art's FA-04).
- FE-4: Test-red rows: FE/code saw tests fail first for T-FE-03 to T-FE-08 in attempt 1. There are none for T-FE-01, T-FE-02 (the test was written with the code), T-FE-09, T-FE-10, or FE/art's T-FE-21 to T-FE-25 (FE/art's own records hold their checks).
- FE-4: The integration worktree is outside this agent's git sandbox, so every check ran in this agent's own worktree, detached at `3142dbc`. The tree is identical. That worktree is back on `feat/WI-20261222-01-fe`, clean.
- FE-4: `node_modules` was installed here, not linked. `.venv-art` was a symlink to the main checkout's copy, now removed.
- FE-4: The 5 `app-qa` failures are counted as environment, not as merge defects. Two reasons: each took 25 to 250 times its normal time while the load average was about 8.5, and the same spec passes 13 of 13 alone on the same build.
- FE-4: AC-FE-13's re-run rewrote `frame-rate-christmas.md` in the worktree. I restored the committed file rather than commit on a detached head. This run's report is saved as `evidence/fe/frame-rate-christmas-int.md`. If you want the int branch to carry this run's figures, commit that file there.
- FE-4: AC-FE-21's literal command checks the staging folder, which held the pilot only until gate 1. It was re-proved on the same 8 sets in `public/`.
- FE-4: AC-FE-24 and AC-FE-26 need `--handoff`/`HANDOFF` until handoff.md is committed on `main` (FE/art's FA-04).
- FE-5: Test-red rows: FE/code saw tests fail first for T-FE-03 to T-FE-08 in attempt 1. There are none for T-FE-01, T-FE-02 (the test was written with the code), T-FE-09, T-FE-10, or FE/art's T-FE-21 to T-FE-25 (FE/art's own records hold their checks).
- FE-5: The integration worktree is outside this agent's git sandbox, so every check ran in this agent's own worktree, detached at `3142dbc`. The tree is identical. That worktree is back on `feat/WI-20261222-01-fe`, clean.
- FE-5: `node_modules` was installed here, not linked. `.venv-art` was a symlink to the main checkout's copy, now removed.
- FE-5: The 5 `app-qa` failures are counted as environment, not as merge defects. Two reasons: each took 25 to 250 times its normal time while the load average was about 8.5, and the same spec passes 13 of 13 alone on the same build.
- FE-5: AC-FE-13's re-run rewrote `frame-rate-christmas.md` in the worktree. I restored the committed file rather than commit on a detached head. This run's report was saved as `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/frame-rate-christmas-int.md`, and is now committed as the report in `d3686ba`.
- FE-5: AC-FE-21's literal command checks the staging folder, which held the pilot only until gate 1. It was re-proved on the same 8 sets in `public/`.
- FE-5: AC-FE-24 and AC-FE-26 need `--handoff`/`HANDOFF` until handoff.md is committed on `main` (FE/art's FA-04).
- FE-6: Test-red rows: FE/code saw tests fail first for T-FE-03 to T-FE-08 in attempt 1. There are none for T-FE-01, T-FE-02 (the test was written with the code), T-FE-09, T-FE-10, or FE/art's T-FE-21 to T-FE-25 (FE/art's own records hold their checks).
- FE-6: The integration worktree is outside this agent's git sandbox, so every check ran in this agent's own worktree, detached at `3142dbc`. The tree is identical. That worktree is back on `feat/WI-20261222-01-fe`, clean.
- FE-6: `node_modules` was installed here, not linked. `.venv-art` was a symlink to the main checkout's copy, now removed.
- FE-6: Attempt 2's own full e2e run at `3142dbc` exited 1. All 5 failures were load timeouts in `app-qa.spec.ts`, which then passed 13 of 13 alone. QA's clean run at `65a84c7` replaces that run as the AC-FE-16 evidence, so it is not listed as a Checks row.
- FE-6: AC-FE-13's re-run rewrote `frame-rate-christmas.md` in the worktree. I restored the committed file rather than commit on a detached head. This run's report was saved as `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/frame-rate-christmas-int.md`, and is now committed as the report in `d3686ba`.
- FE-6: AC-FE-21's literal command checks the staging folder, which held the pilot only until gate 1. It was re-proved on the same 8 sets in `public/`.
- FE-6: AC-FE-24 and AC-FE-26 need `--handoff`/`HANDOFF` until handoff.md is committed on `main` (FE/art's FA-04).
- FE-art-1: The branch was cut from main at ffc6dc5, by the orchestrator's ruling. It does not hold FE/code's recorded files, so forge-ledger-lines.txt is not on it.
- FE-art-1: `.venv-art` is a symlink in the worktree to the main checkout's venv. It shows as untracked, because the `.venv-art/` ignore rule matches directories only. It is not committed.
- FE-art-1: Outfit and hat lists come from the closing report's two sections. The self-test asserts 75 and 120, and that the 75 equal the roles with a concept sheet.
- FE-art-1: Hat roles: the rig is scaled before the hat goes in, so the hat's transform is in the output rig's coordinates. Scaling wraps each slot in a plain transform group, and pivots are scaled, because rig_animate refuses transforms on bones. The anim's translate tracks are not scaled, a difference under 1 px at 0.90.
- FE-art-1: Outfit roles keep rig scale 1.00. W076 and I131 have no room above the head, so their Santa caps sit back on the head instead of on top.
- FE-art-1: "Normal idle at 4x" is read as 4x native: cell 0 enlarged to 256 px.
- FE-art-1: XML parsing uses the stdlib ElementTree. A tool warned to use defusedxml, but the inputs are committed rigs and the tools' own SVG, and expat does not fetch external entities.
- FE-art-1: Free disk was 13 GiB at the end, above the 5 GiB stop line.
- FE-art-1: Only the nextjs skill's floors were checked, and nothing here touches Next.js or TypeScript. `audit_project.py`, `next build` and the screenshots of section 8 belong to FE/code.
- QA-1: QA specs stay in the main checkout under `docs/delivery/WI-20261222-01/qa/specs/`. They ran from the int worktree's `e2e/` and were removed afterwards, per the coordinator ("don't edit app code there"). Step 6's move into `e2e/` waits for the orchestrator.
- QA-1: Not committed. The main checkout is on `main`, and R-021 allows commits only on a lane's own feat/* branch; the int branch belongs to the orchestrator. R-006 holds.
- QA-1: `run_suite.py --skip-preflight`: the project's config starts its own `vite preview` on 127.0.0.1:4173 (`reuseExistingServer: false`), so a separate server would clash. The config's baseURL was used, not localhost:4173.
- QA-1: The perf report was written to qa/ (frame-rate-christmas-qa.md), so FE's AC-FE-13 file in the worktree stays as it is.
- QA-1: The art venv is the main checkout's `.venv-art`. The worktree has none.
- QA-1: The machine was not quiet: load average 7 to 15 during the suite and the perf run. Both still passed.
- QA-2: The QA specs ran from the int worktree's `e2e/` and were removed afterwards; the int worktree is left clean. They stay in `qa/specs/` (orchestrator ruling).
- QA-2: Nothing committed. The main checkout is on `main`; R-021 allows commits only on a lane's own feat/* branch.
- QA-2: `--skip-preflight`: the project config starts its own preview on 127.0.0.1:4173 (`reuseExistingServer: false`).
- QA-2: The 65a84c7 rows stand for 9d57037 outside the affected cases: 9c39764 changes only `themes.ts` (THEMES readonly), `assets.ts` (loadRole captures theme and generation) and three test files, and every case touching theme loading was re-run.
- QA-2: The art venv is the main checkout's `.venv-art`. Load average was 7 to 15 throughout.
- RV-cr-1: Lane exit codes are taken from FE-4.md; the suite was not re-run.
- RV-cr-1: AC-FE-16: the only full e2e run had 5 app-qa timeouts under load, re-run alone 13/13 (lane's record). Not judged as a code finding.
- RV-cr-2: Lane exit codes are taken from FE-4.md; the suite was not re-run.
- RV-cr-2: AC-FE-16: the only full e2e run had 5 app-qa timeouts under load, re-run alone 13/13 (lane's record). Not judged as a code finding.
- RV-fe-1: `solution-brief-contract.md` is not among the installed skill files, so I mapped severities with this skill's scale: 🔴 for security is S1, 🔴 for correctness is S2, 🟡 is S3 and 🟢 is S4.
- RV-fe-1: The repo is Vite with Phaser, not Next.js. The Next- and React-specific dimensions (Server Actions, RSC, caching, CVE floors) do not apply, and the diff changes neither `package.json` nor the lockfile.
- RV-fe-1: CodeGraph is unavailable (`fe.impact.md`), so I used grep for callers: `spriteUrl` (`podium.ts`, `overlay.ts`), `drawScenery` (`arena.ts` only) and `confirmSetup`.
- RV-fe-1: The measured figures and suite results are FE-4's. I re-ran no suite.
- RV-fe-2: `solution-brief-contract.md` is not among the installed skill files, so I mapped severities with this skill's scale: 🔴 for security is S1, 🔴 for correctness is S2, 🟡 is S3 and 🟢 is S4.
- RV-fe-2: The repo is Vite with Phaser, not Next.js. The Next- and React-specific dimensions (Server Actions, RSC, caching, CVE floors) do not apply, and the diff changes neither `package.json` nor the lockfile.
- RV-fe-2: CodeGraph is unavailable (`fe.impact.md`), so I used grep for callers: `spriteUrl` (`podium.ts`, `overlay.ts`), `drawScenery` (`arena.ts` only) and `confirmSetup`.
- RV-fe-2: The measured figures and suite results are FE-4's. I re-ran no suite.
