# SB-WI-20261223-02-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261223-02-v1
**Work item:** WI-20261223-02
**Type:** feature
**Version:** 1
**Track:** full (not eligible for the fast track: the item is `trunk`)
**Status:** accepted
**Risk tier:** trunk (the default rule every load runs, the sprite loader, the scenery draw, setup, the shell and the shared e2e `openApp`; no flag client and Normal runs through it, so only a revert removes it; trunk paths in §10)
**Readiness:** RR-WI-20261223-02-r1 (READY-WITH-ASSUMPTIONS; challenges CH-01 to CH-13, none blocking)
**ADR:** ADR-013 (`docs/architecture/adr/ADR-013-new-year-theme-date-windows-baked-extras-two-merges.md`), extending ADR-011 and ADR-012
**Analysis record:** AR-WI-20261223-02 (§3 of this Brief)
**Date:** 2026-12-23
**Source:** `docs/discovery/werewolf-chase/wi-20261223-02/requirements-delta.md` (version 14, accepted at P2 on 2026-12-23), Epic-12, Tasks 12.a and 12.b
**Base:** `main` at `8f6256a`; merges after WI-20261223-01 (version 13) per A-639
**Design:** `docs/discovery/werewolf-chase/design/wi-20261223-02/design-spec.md`, direction A, approved at P3 with A-657 (binding, §8)

**In one line:** a third theme, "Happy New Year" / "Chúc Mừng Năm Mới", picked by date from 27 Dec to 20 Feb 2027; 75 roles in outfits from new concept sheets, each with one extra; 120 in a fixed kit; a giao thừa town at night along the course; a notice when a theme index fails. Normal, Christmas and the winner unchanged.

**Success figures:** median ≥ 55 fps and 1% low ≥ 45 fps at 200 runners under New Year with every kept part on, at the pilot, M1 and M2 (NFR-102); the art folder within a byte cap Virgo sets at sprite gate 1 from the pilot projection, still pending (NFR-103); JS ≤ base + 10,240 B.

**Increments:** **INC-1** ends in merge **M1** (gate G4a) by 2026-12-30 23:59: all code, the 120 kits, the kept landscape parts, and every outfit approved at its sprite gate before M1 (at least the 4 pilot outfits); outfit roles not yet approved show their normal sets until M2. **INC-2** ends in merge **M2** (G4b) by 2027-02-04: every outfit approved after M1, as art files, `index.json` and gate rows only (A-708). Until M1 is deployed, 27 to 30 Dec still default to Christmas. Virgo chooses at G0 between the M1 deploy on 31 Dec morning (planned) and a deploy on 30 Dec evening right after M1.

**Decision and accepted cost:** OPT-1 (ADR-013). We accept larger strips with the cap set after the pilot, another trunk change after version 13, an e2e suite that pins the date, and about 3,000 counted lines in nine review parts over 7 to 10 working days. We accept it because, unlike OPT-2, it keeps one sprite per runner, and unlike OPT-3 it needs one Brief, one G0 and one gate trail for both merges.

**Decisions for Virgo at G0** (§12): **1** accept v1 and ADR-013; **2** confirm A-690 to A-714, chiefly A-691, A-692 and A-695; **3** Q-166, sheet-tool findings fixed here; **4** Q-167, New Year sheets committed to git.

## 2. Goal

The host races the characters through a New Year night, picked on Setup or by date, Normal, Christmas and the result untouched (G-20). **Done when:** every AC passes at its increment; anything not approved by the last merge is named in the closing report and shows its normal look or ships off.

## 3. Chosen approach

**Analysis record AR-WI-20261223-02.** Problem: one `isDefault` flag cannot follow a calendar; the loader hides a failed index (CR-02); there is no New Year art, kit tool or night landscape (delta §3). Mode: feature in Race Setup and Race Spectacle; no engine change (BR-40).

| Option | Approach | Main cost |
|---|---|---|
| OPT-0 | Defer: no New Year theme | Christmas stays the default through Tết; the brief Virgo pasted goes unused |
| OPT-1 | Third entry; `windows` per theme and a `SEASONS` table in `themes.ts`; `pickDefault(today)` pure, `options.ts` the only `Date` reader; extras and kit parts drawn into the strips; 14 switches added to version 13's `parts`; draw code named by part in `decor-night.ts`; `retryArtTheme()` and a setup notice; one Brief, two increments | trunk again; bigger strips; about 3,000 counted lines |
| OPT-2 | As OPT-1, but kits and extras as a second sprite per runner from one shared atlas | 400 sprites a frame; the strips carry no bone positions, so 8 × 4 × 195 anchors are new data; a rider cannot sit at 0.75 on a separate mount |
| OPT-3 | OPT-1's design split into two work items (code and kits; outfits) | a second shaping round and G0 in January; the cap and sheet rules decided in one item and used in the other |

| Criterion | Weight | OPT-0 | OPT-1 | OPT-2 | OPT-3 |
|---|---|---|---|---|---|
| Meets the accepted delta: date default, outfits with extras, kits, 15 parts, CR-02 (DRV-07) | 0.30 | 1: none | 5: all of it | 3: extras as objects break A-628 and FR-218's single cell | 5: all of it |
| Normal, Christmas and fairness kept (DRV-01 to DRV-03) | 0.20 | 5: nothing changes | 4: trunk files, hashes for both themes, date in one module | 3: a per-runner draw path every theme runs | 4: as OPT-1 |
| Frame rate and bytes (DRV-04, DRV-05) | 0.20 | 5: as today | 3: 14 kinds and fireworks on frames; extras on bytes; pilot first | 2: twice the sprites | 3: as OPT-1 |
| Dates: 31 Dec on screen, full by Tết (DRV-06) | 0.20 | 1: misses both | 4: INC-1 needs version 13 by 24 Dec | 2: anchor data delays INC-1 | 4: as OPT-1 |
| One cap, one gate trail, next season as data | 0.10 | 1: nothing to reuse | 5: one record of both | 3: as OPT-1 | 3: two Briefs share one folder and cap |
| **Weighted total** | **1.00** | **2.60** | **4.20** | **2.60** | **4.00** |

| Note | Text |
|---|---|
| Security lens | no new input but the browser clock, read once; nothing stored or sent (R-016); `?parts=` can only turn parts off (A-614); `?season=` and `?phasestep=` are harness-only; only gated, committed files load |
| Increments, not a split | INC-2 adds no code (A-708), so a second Brief would restate this one; one G0, one cap and the same tools carry both merges. A `src/` change after INC-1 makes a v2 of this Brief |
| Y-statement | ADR-013's |
| Revisit when | a part must react to runners (BR-42), or shipped art passes R-011's 15 MB |

**Figure: The date only picks the look; gates decide the art; nothing reaches the engine**

```mermaid
flowchart LR
    D["browser local date, read once at load"] --> O["options.ts createOptions"]
    O --> P["themes.ts pickDefault(today): theme + season row"]
    S["Setup #setup-theme"] -->|"host pick"| O
    P --> A["assets.ts setArtTheme / retryArtTheme"]
    A --> I{"newyear/index.json"}
    I -->|"ok"| TS["strips from art/themes/newyear (outfit or kit set)"]
    I -->|"fails twice"| N["normal strips + Setup notice (FR-232)"]
    P --> R["arena.setTheme(theme, season)"]
    R --> SC["drawScenery: 15 parts by switch, fireworks by wall phase"]
    G["Virgo's gates in handoff.md"] -->|"gates.md rows"| TS
    P -.->|"never"| E["engine"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | The host picks Normal (NFR-100) | the 7 arena hashes of `WI-20261222-01/normal-scene-hashes.json` and the non-setup screen hashes of `WI-20261223-01/normal-screen-hashes.json` match; setup matches with `#setup-theme` masked |
| DRV-02 | The host picks Christmas (NFR-101) | 7 arena and the screen hashes recorded on the version 13 merge commit match; 0 bytes change under `public/art/themes/christmas/` and `art/concept-sheets/` |
| DRV-03 | The same seed runs under 3 themes and both season states (BR-40, NFR-110) | identical calls, places and step hashes; 0 lines under `src/engine/`; `Date` read only in `src/app/options.ts` |
| DRV-04 | 200 runners under New Year with every part on (NFR-102) | median ≥ 55 fps, 1% low ≥ 45 fps on each of 3 seeds, at the pilot, at M1 and at M2 |
| DRV-05 | A host loads New Year (NFR-103 to NFR-106) | JS ≤ base + 10,240 B, CSS ≤ base + 1,024 B; folder ≤ Virgo's cap; ≤ 780 strip requests + 4 per fallback role |
| DRV-06 | Event dates (NFR-113) | M1 merged by 2026-12-30 23:59 and deployed on 31 Dec morning; M2 merged by 2027-02-04 and deployed on 5 Feb |
| DRV-07 | The room watches fireworks (NFR-107 to NFR-109) | 0 windows over 3 flashes in any 1 s; reduced-motion frames identical 1 s apart; tag plates or rims ≥ 3:1 on every New Year colour |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database; nothing is stored (R-016) | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent as the TypeScript lane (A-46), run as **FE/code** and **FE/art** on disjoint files (FAQ Q-12). **FE/code** on `feat/WI-20261223-02-code` from `main`: `src/styles/themes.ts`, `src/app/options.ts`, `shell.ts`, `strings.ts`, `screens/setup.ts`, `src/arena/assets.ts`, `arena.ts`, `scenery-draw.ts`, `overlay.ts`, `decor.ts`, `decor-night.ts` (new), `harness.ts`, their tests; `src/app/seam.test.ts`; `src/styles/app.css`; `e2e/app-helpers.ts`, `app-setup.spec.ts` (theme cases), `app-perf.spec.ts`, `scene-hash.ts`, `screen-hash.ts`, `theme-newyear.spec.ts` (new), `theme-art.spec.ts`, `journey-*.spec.ts`; this item's records under `docs/delivery/WI-20261223-02/`. **FE/art** on `feat/WI-20261223-02-art` from `main`, up to two agents (sheets; sets): `tools/art/`, `art/themes/newyear/`, `art/concept-sheets-newyear/`, `public/art/themes/newyear/`, git-ignored `art/work/` | AC-FE-01 to AC-FE-21 (code), AC-FE-30 to AC-FE-37 (art) | G0; FE/art placement after each gate; T-FE-11 onward after the version 13 merge | code, tests, baselines, budget records, frame-rate reports, gate packs, gate records; tools with self-tests, concept sheets, sets, contact sheets, pilot report |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe, parts 1 to 6) + engineering:code-review (RV-cr, all parts; the only reviewer of the Python tools, parts 7 and 8) | each review part (§5 "Review size") with break-it passes (trunk): load at 23:59 on 26 Dec and on 20 and 21 Feb; a date with no season row; Try again pressed twice; a pick during the 2 s retry; an index that answers `[]`, `{}`, 500 and a network error; reduced motion toggled mid-burst; cut step 1 at the finish; the clocktower off; Normal after New Year with a found runner zoomed; `?parts=-fireworks`; a kit row naming a missing part; a rig scaled to 0.89; a sheet folder with a third file | each reviewer PASS per part; no open S1 or S2; at least three `break-it:` rows per reviewer per code part | FE | one review envelope per reviewer per part |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | Chrome on the production build served by `vite preview` at 1920×1080 and 375×812, `--trace=off`, `E2E_TODAY` 2026-12-20 and 2027-01-10: TC-01 to TC-12 at INC-1; at INC-2 TC-06, TC-09, TC-11 and TC-12 again; TC-13 is the whole suite at each | all TC pass | G3 of each increment | test cases, run report, JUnit |
| DC | technical-writer-agent | `README.md` "Themes": New Year, the date windows and season rows, the 15 parts and how to switch one off, the CR-02 notice; `art/README.md` "Theme sets": New Year sheets, families, extras, kit table, cap row; ADR-013 status line after G0 | AC-DC-01, AC-DC-02 | G3 of INC-1 | doc diffs, doc_audit report |

**Acceptance criteria:**

**Art inputs (FE/art):** the 75 outfit roles are "The 75 approved roles" of `docs/delivery/WI-20261221-02/batches/closing-report.md`; the other 120 are kit roles. Families by faction (Q-161): Village and Special wear the Eastern festival set (37), Werewolf and Independent the Western gala set (38); what each family wears is the delta's §2 "Family" row; FR-214's identity, palette and mask rules bind every sheet.

In the table cells, `\|` is Markdown escaping and stands for `|` in the shell command. `$D` is `docs/delivery/WI-20261223-02`; `$P` is `.venv-art/bin/python tools/art`; `$ART_WT` is the absolute path of the FE/art worktree (FAQ Q-12).

| AC | Statement | Task | Check |
|---|---|---|---|
| AC-FE-01 | Records (NFR-100, NFR-101, NFR-105, NFR-111, Task 12.a): `$D/forge-ledger-lines.txt` holds the main checkout's `.forge/ledger.jsonl` line count at G0; on the version 13 merge commit, built in a scratch worktree before this item's code merges onto it: `normal-setup-masked-hashes.json` (Normal setup EN and VI, empty and 12 names, `#setup-theme` masked) and `christmas-scene-hashes.json` (7 arena views and the screen hashes with Christmas picked, setup masked, reduced motion, 60 s clock, fonts loaded); each hash taken twice and equal; `budget-base.md` names version 13's `merge-js-<sha>.json` and `merge-css-<sha>.json` as the bases | T-FE-01, T-FE-11 | `pnpm exec vitest run src/app/records.test.ts -t AC-FE-01` (new test: each record exists, every hash entry's two takes are equal, the ledger count is an integer, and both files `budget-base.md` names exist) |
| AC-FE-02 | Entry and picker (FR-210, FR-227, FR-228, NFR-112, A-704): `THEMES` holds `newyear` third, labels "Happy New Year" / "Chúc Mừng Năm Mới", folder `art/themes/newyear`, the design spec's palettes, colours and decoration colours, `tagRim` on, the 6 version 12 switches off; the 14 keys of FR-227, false in Normal and Christmas, true in New Year until T-FE-16 (on version 12's shape a provisional `nightParts` field; T-FE-12 moves them into version 13's `parts`, A-704); no New Year colour within CIEDE2000 10 of `#FFD23F`; no line in `src/` outside `themes.ts` and tests names "newyear" | T-FE-02 | `pnpm typecheck && pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-02 && test -z "$(git grep -il newyear -- src ':!*.test.ts' ':!src/styles/themes.ts')"` |
| AC-FE-03 | Date default (FR-211, FR-212, NFR-110, BR-40, A-705): `pickDefault` gives Christmas on 1 to 26 Dec, New Year on 27 Dec 2026 to 20 Feb 2027, Normal otherwise, for every date from 2026-11-25 to 2027-03-05; for the unlisted 2027-28 season New Year on 2027-12-27 and 2028-01-01, Normal on 2028-01-02, and no season row; outside every window the next listed season, else the latest; `isDefault` is gone; `Date` appears in no `src/` module but `options.ts` (tests and `src/engine/test-support/` excepted); in the app, `E2E_TODAY` 2027-01-10 shows New Year picked and 2027-02-21 Normal; `openApp` pins `E2E_TODAY`, default 2026-12-20 | T-FE-03 | `pnpm exec vitest run src/styles/themes.test.ts src/app/options.test.ts -t AC-FE-03 && test -z "$(git grep -lw Date -- src ':!*.test.ts' ':!src/engine/test-support' ':!src/app/options.ts')" && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g date` |
| AC-FE-04 | Sky, fireworks, mist (FR-223, FR-229, A-652, A-653, A-661): on a recording graphics stub with every part forced on: indigo bands and the moon at (236, 76) in every setting, the moon kept with `fireworks` off; bursts only with y − r ≥ 50 and y + r ≤ 131, at most 1 / 2 / 2 / 2 / 6 in view in S1 to S5, at most 3 with cut step 1 (even cells), no centre within r + 8 of an arch board (T-FE-04), a track banner board or a greeting chip (T-FE-12); the same output for the same inputs and no `Math.random`, `Date` or `performance.now` in `decor-night.ts`; reduced motion draws every shown burst fully open in place; mist only between y 232 and 248, never in the track rows | T-FE-04, T-FE-12 | `pnpm exec vitest run src/arena/decor-night.test.ts -t AC-FE-04 && ! grep -nE "Math\.random\|Date\|performance\.now" src/arena/decor-night.ts` |
| AC-FE-05 | Road props (FR-225, FR-227, FR-229, FR-231, A-651, A-672): with every part forced on, the course table of the design spec holds: lanterns on S1 eaves and between S5 poles, đào and mai trees with envelopes and the foreground pots, market stalls (S1), koi pond and arched bridge once per 1,280 px (S3), frosted pines (S2, S4), braziers and wish tree (S2), drum stage (S4), mortar crates (S4, S5); one prop per 240 px cell at offset 180 by a hash of the cell; tops at y ≤ 192 except lantern strings; nothing between `TRACK_TOP` and `TRACK_END`; the same calls at two phases; nothing reacts to runners or input | T-FE-05, T-FE-06 | `pnpm exec vitest run src/arena/decor-night.test.ts -t AC-FE-05` |
| AC-FE-06 | Finish (FR-224 arch dressing, FR-225 Goat, FR-226, A-654, A-666): the cổng chào at arch x ± 43 (under a provisional switch until T-FE-12 ties it to `greeting`, A-672); the clocktower at arch x + 125 whose box clears the greeting chip by ≥ 50 px; the dial with both hands on 12 and no digits; the year sign and the Goat drawn from the season row and absent with none; the champagne table at arch x + 76; with `clocktower` off the dial stands on a post beside the champagne; no bottle or sign carries brand text (A-698) | T-FE-07 | `pnpm exec vitest run src/arena/decor-night.test.ts -t AC-FE-06` |
| AC-FE-07 | Switches and cut order (FR-222, FR-227, FR-230, A-704): each of the 14 new switches turned off alone leaves every other part's draw calls unchanged; the five cut steps of FR-222 map to switches (step 1: `fireworksSparse`, even cells only; 2: `mist`; 3: `drumStage`, `mortarCrates`, `braziers`, `wishTree`; 4: `marketStalls`, `koiPond`; 5: `clocktower`) and, from T-FE-12, `?parts=-<key>` removes each and `greeting` off alone leaves the 14 unchanged | T-FE-08, T-FE-12 | `pnpm exec vitest run src/arena/decor-night.test.ts src/styles/themes.test.ts -t AC-FE-07` |
| AC-FE-08 | Scene contrast (NFR-107 scene side, A-659): `journey-contrast.test.ts` covers every New Year scene, decoration and burst colour: each tag, chip and mark plate at 92% or its rim ≥ 3:1, white on the greeting chip ≥ 4.5:1, every colour ΔE ≥ 10 from `#FFD23F` | T-FE-08 | `pnpm exec vitest run src/arena/journey-contrast.test.ts` |
| AC-FE-09 | Still (NFR-108): under New Year with every part on and reduced motion, in READY and in RACING with the camera held, two canvas hashes 1 s apart are equal (overlay hidden, ≥ 8 colours); NFR-86 and NFR-93 cases still pass | T-FE-09 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g still && pnpm exec playwright test e2e/theme-landscape.spec.ts -g reduced` |
| AC-FE-10 | Flash (NFR-109, A-695): the harness at `?theme=newyear&phasestep=1`, reduced motion off, 1280×720, S5 at the finish and S2: 3,600 frames scanned with a 341 × 256 window every 32 px find no window with more than 3 general or red flashes in any 1 s, by NFR-109's rule; counts in `$D/perf/flash.md` | T-FE-09 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g flash && grep -q "windows over 3: 0" $D/perf/flash.md` |
| AC-FE-11 | Pilot frame rate (FR-221 a, FR-222, NFR-102, A-690): with `PERF=1` headed on the reference Mac, the app page under New Year with every part on, the perf spec routing all role folders to the 8 staged pilot sets round-robin: 3 seeded 200-runner 60 s races; then the same with pilot strips under Normal's landscape and with Normal strips under New Year's; `$D/perf/frame-rate-pilot.md` gives median and 1% low per seed and run, and any cut step applied | T-FE-10 | `PERF=1 PERF_THEME=newyear PILOT_DIR="$ART_WT/art/work/staging/newyear" PERF_REPORT=$D/perf/frame-rate-pilot.md pnpm exec playwright test e2e/app-perf.spec.ts && test -s $D/perf/frame-rate-pilot.md` |
| AC-FE-12 | Landscape gate pack (FR-230): 1920×1080 in git-ignored `art/work/newyear-gate/`: S1 to S5, bridge, finish, a track banner, the arch greeting, setup, podium and results greeting lines in EN and VI, the same under reduced motion (at least 30 stills), and 600 frames (10 s) of fireworks at the finish in `art/work/newyear-gate/fireworks/` | T-FE-14 | `pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g gate && test "$(ls art/work/newyear-gate/*.png \| wc -l)" -ge 30 && test "$(ls art/work/newyear-gate/fireworks/*.png \| wc -l)" -eq 600` |
| AC-FE-13 | On version 13's shape (A-639, FR-224, FR-228, A-654, A-655): `main` with version 13 merged in; the New Year entry fills every version 13 field: `parts` off except `greeting` and the 14, `greeting` "Happy New Year" / "Chúc Mừng Năm Mới", `wording` null; greeting chips on plate `#8E1F2A`, banner corners with lanterns, not bows; the setup greeting line at x 1248 when `setupDecor` is off; in VI the greeting line and chips show "Chúc Mừng Năm Mới" with `scrollWidth ≤ clientWidth` and a box tall enough for the marks (box height ≥ the font's ascent plus descent), and Virgo judges the marks on the landscape gate pack; a `visibility` case in `theme-newyear.spec.ts` samples version 13's greeting trace under `?theme=newyear` (0 chips over an obstacle; each chip ≥ 90% of clear samples) into `$D/perf/greeting-visibility.md`; `theme-suite.spec.ts` passes as before | T-FE-12 | `pnpm typecheck && pnpm exec vitest run src/styles src/arena && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g "greeting\|visibility" && pnpm exec playwright test e2e/theme-suite.spec.ts` |
| AC-FE-14 | CR-02 (FR-232, A-656, A-657, A-696): a theme index that answers non-OK, fails on the network or is not an array of strings is fetched again after 2 s; a valid `[]` is success; after the second failure Setup shows the notice under the Theme row (`role="alert"`, FR-232 text, "Try again" / "Thử lại", names box 110 px); pressing it shows "Trying again…" / "Đang thử lại…" with `aria-disabled="true"`, and `retryArtTheme()` reloads the theme; on success the notice goes and focus on its button moves to `#setup-theme`; picking another theme removes it; it shows under Christmas too; never under Normal | T-FE-13 | `pnpm exec vitest run src/arena/assets.test.ts -t AC-FE-14 && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g cr02` |
| AC-FE-15 | Normal and Christmas unchanged (NFR-100, NFR-101, NFR-112): the 7 Normal arena hashes, the Normal screen hashes and the masked setup hashes match; the Christmas arena and screen hashes match `christmas-scene-hashes.json`; 0 bytes differ under `public/art/sprites/`, `public/art/themes/christmas/`, `art/concept-sheets/` | T-FE-15 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat "$B" HEAD -- public/art/sprites public/art/themes/christmas art/concept-sheets)" && pnpm build && pnpm exec playwright test e2e/theme-newyear.spec.ts -g unchanged` |
| AC-FE-16 | Fairness (BR-40, BR-42, NFR-110): `journey-fairness.spec.ts` gets one log for seeds 1 to 3 under Normal, Christmas and New Year, New Year with `?season=2026-27` and with no season row (the date's only output besides the theme, AC-FE-03); `seam.test.ts` finds no import of `themes.ts`, `options.ts` or `decor-night.ts` in `src/engine/`; 0 lines differ under `src/engine/` | T-FE-15 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine && pnpm exec vitest run src/app/seam.test.ts && pnpm build && pnpm exec playwright test e2e/journey-fairness.spec.ts` |
| AC-FE-17 | Budgets (NFR-105, NFR-106): `journey-budget.spec.ts` reads `budget-base.md`'s files and passes only if gzipped JS ≤ base + 10,240 B and CSS ≤ base + 1,024 B; it fails on an image file added under `public/` or `src/` outside `public/art/themes/newyear/<id>/` and on any `data:image/` in `src/` | T-FE-15 | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts && ! git grep -n "data:image/" -- src` |
| AC-FE-18 | Loads (NFR-104, NFR-17): `theme-art.spec.ts` gains a New Year case: a fresh load under New Year requests ≥ 1 and ≤ 780 strips plus 4 per fallback role; after a pick of Normal only `art/sprites/` strips load; strips ready within 10 s of the pick at 50 Mbps | T-FE-15 | `pnpm build && pnpm exec playwright test e2e/theme-art.spec.ts` |
| AC-FE-19 | Merge frame rate (NFR-102, A-691): as AC-FE-11's full run on the merge candidate with only the gate-approved parts on: at M1 the shipped folder plus routed pilot outfit sets for every outfit role not yet in `index.json`, the mounted pilot sets on the mount-assigned roles first (`$D/perf/frame-rate-m1.md`); at INC-2 the shipped folder alone (`frame-rate-m2.md`); median ≥ 55 and 1% low ≥ 45 on each seed | T-FE-16, T-FE-17 | `PERF=1 PERF_THEME=newyear PILOT_DIR="$ART_WT/art/work/staging/newyear" PILOT_FILL=1 PERF_REPORT=$D/perf/frame-rate-m1.md pnpm exec playwright test e2e/app-perf.spec.ts` (M2: without `PILOT_DIR` and `PILOT_FILL`, report `frame-rate-m2.md`) |
| AC-FE-20 | Landscape gate record (FR-230): `$D/landscape-gate.md` lists the 15 parts as approved with Virgo's quote or not; a test fails if an approved part's quote is not verbatim in `docs/discovery/werewolf-chase/handoff.md`, or a part not approved has its switch on in the New Year entry | T-FE-16 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-20` |
| AC-FE-21 | Frozen files and the whole suite (R-015): `src/engine/`, `package.json` and `pnpm-lock.yaml` unchanged against the merge base; install, typecheck, unit tests, build and e2e pass, the e2e at `E2E_TODAY` 2026-12-20 and again for `app-*.spec.ts` at 2027-01-10 | T-FE-16, T-FE-17 | `B=$(git merge-base HEAD main) && git diff --exit-code "$B" -- src/engine package.json pnpm-lock.yaml && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test --trace=off && E2E_TODAY=2027-01-10 pnpm exec playwright test e2e/app-*.spec.ts --trace=off` |
| AC-FE-30 | Sheet tools (FR-213, NFR-111, A-627, A-702, CH-01): WI-20261221-02 findings RV-fe-1-01 to 12 fixed, each with a self-test case that fails without its fix; `sheet_prompt.py`, `check_sheets.py` and `sheet_board.py` take `--theme newyear` (folder `art/concept-sheets-newyear/`, the family by faction (Q-161), the role's extra, FR-214's mask rule in the prompt), refuse a fifth take for a role and a call past 240 in the item's ledger span; `check_sheets.py --ledger-span <start line> --max <n> [--sheets-only]` fails when the rows since the start line exceed `n` or, with `--sheets-only`, include a call that is not a New Year sheet take of an outfit role; with no `--theme` they behave as before | T-FE-31 | `$P/sheet_prompt.py --self-test && $P/check_sheets.py --self-test && $P/sheet_board.py --self-test` |
| AC-FE-31 | Sheets (FR-213, FR-214, BR-41, NFR-111): each approved role folder in `art/concept-sheets-newyear/` holds only `sheet.webp` and `provenance.json` naming family and extra; `check_sheets.py --theme newyear --all` exits 0; the ledger rows since `forge-ledger-lines.txt` are ≤ 240 and name only outfit roles' sheet takes; no sheet under `public/` or `src/` | T-FE-32, T-FE-36 | `$P/check_sheets.py --theme newyear --all && $P/check_sheets.py --theme newyear --ledger-span "$(cat $D/forge-ledger-lines.txt)" --max 240 && test -z "$(git ls-files public src \| grep -i sheet.webp)"` |
| AC-FE-32 | Set tools (FR-215, FR-216, FR-219, FR-220, NFR-103, NFR-107, A-706, A-707): `hat_rig.py` takes repeated `--part <bone>=<svg>` and a row of `art/themes/newyear/kits.md`, refusing a missing bone, a scale under 0.90 or a held item on a signature-prop hand; `code_pack.py --theme newyear` writes `sheet_sha256` or the four kit part ids; `theme_contact.py --theme newyear` lays out FR-220's sheet; `theme_gates.py --theme newyear` adds `--pilot-report`, `--check-kits`, `--check-mounts` (rider group scale ≥ 0.75 in the rig; lowest opaque row of the mount at y = 120), the cap row of `art/themes/newyear/gates.md`, the strip colour rule (no new opaque colour within ΔE 10 of `#FFD23F`) and `--expect outfits\|kits`; Christmas self-tests unchanged | T-FE-33 | `$P/hat_rig.py --self-test && $P/code_pack.py --self-test && $P/theme_contact.py --self-test && $P/theme_gates.py --self-test` |
| AC-FE-33 | Pilot sets and projection (FR-221 b, NFR-103, A-703): 8 sets in `art/work/staging/newyear/` (4 outfits from sheet gate 1, 4 kits, two with a pet); `check_sprites.py` exits 0 over them; `$D/pilot-report.md` gives each set's bytes, the projection (75 × mean outfit bytes without mount + 15 × extra bytes of a mounted outfit + 120 × mean kit bytes) × 1.15, a warning first if over 10,000,000 B, and the frame-rate figures of AC-FE-11 | T-FE-34 | `.venv-art/bin/python tools/art/check_sprites.py art/work/staging/newyear && $P/theme_gates.py --theme newyear --pilot-report $D/pilot-report.md art/work/staging/newyear` (recomputes each set's bytes and the projection from staging, and fails when a figure differs, the 10,000,000 B warning is missing when due, or the report does not link `frame-rate-pilot.md`) |
| AC-FE-34 | Kit sets (FR-216, FR-231, BR-42): every kit role has one `kits.md` row (≥ 4 headwear, 3 neck pieces, 6 held items, 3 pets in the set of parts); two renders of a row are byte-identical; `--check-kits` passes | T-FE-35 | `$P/theme_gates.py --theme newyear --check-kits art/work/staging/newyear && $P/theme_gates.py --theme newyear --expect kits art/work/staging/newyear public/art/themes/newyear` |
| AC-FE-35 | Outfit sets (FR-215, FR-217, FR-218, BR-41): each outfit role's set is its rig wearing its approved sheet's outfit and its one extra, in the same 1024 × 128 strips; a mounted rider ≥ 0.75 of normal height, feet or cloud base on y = 120, rows 0 to 7 empty; provenance names the sheet's sha256 | T-FE-34, T-FE-37 | `S=art/work/staging/newyear && .venv-art/bin/python tools/art/check_sprites.py $S && $P/theme_gates.py --theme newyear --check-sheets $S && $P/theme_gates.py --theme newyear --check-mounts $S && $P/theme_gates.py --theme newyear --expect outfits $S public/art/themes/newyear` |
| AC-FE-36 | Gated placement (FR-219, FR-220, NFR-103, NFR-113): every set under `public/art/themes/newyear/` passes AC-FE-34 or AC-FE-35's check there and is in `index.json` and a `gates.md` row quoting `handoff.md`; the folder ≤ the cap row; each role's four strips ≤ 15,000 B unless the cap row raises it; with 195 sets, `check_sprites.py --totals` exits 0 | T-FE-38 | `D=public/art/themes/newyear && .venv-art/bin/python tools/art/check_sprites.py $D && $P/theme_gates.py --theme newyear --check $D art/themes/newyear/gates.md && $P/theme_gates.py --theme newyear --check-sheets $D && $P/theme_gates.py --theme newyear --check-kits $D && $P/theme_gates.py --theme newyear --check-mounts $D && { test "$(ls -d $D/*/ \| wc -l)" -lt 195 \|\| .venv-art/bin/python tools/art/check_sprites.py $D --totals; }` |
| AC-FE-37 | Hands off (NFR-111, NFR-112, FR-179): 0 changed bytes under `public/art/sprites/`; 0 image-model calls for sets, kits or landscape (ledger rows since the record name only sheet takes) | T-FE-38 | `B=$(git merge-base HEAD main) && test -z "$(git diff --stat "$B" HEAD -- public/art/sprites)" && $P/check_sheets.py --theme newyear --ledger-span "$(cat $D/forge-ledger-lines.txt)" --max 240 --sheets-only` |
| AC-DC-01 | `README.md` "Themes" names New Year, the date windows, how to add a season row, the 15 parts and how to switch one off, and the CR-02 notice; links ADR-013 | T-DC-01 | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && grep -q 'ADR-013' README.md && grep -q 'SEASONS' README.md` |
| AC-DC-02 | `art/README.md` "Theme sets" covers New Year sheets, families, extras, `kits.md`, the cap row; keeps "code-drawn, no image model" for sets; calls no role official | T-DC-02 | `python3 <technical-writer-agent>/scripts/doc_audit.py art/README.md && grep -q 'kits.md' art/README.md && grep -q 'code-drawn, no image model' art/README.md` |

**Tasks:**

| Task rule | Text |
|---|---|
| Order | one commit per task on the lane's branch (R-021); FE/code and FE/art side by side; the orchestrator merges both into `feat/WI-20261223-02-int` for QA |
| Before version 13 merges | T-FE-01 to T-FE-10 on a provisional entry on version 12's shape (Task 12.b); T-FE-11 onward after it |
| Unit tests | a part's tests use an entry built from New Year with that part forced on, so they pass whatever ships |
| e2e on-cases | `test.skip(!themeById('newyear')!.parts.<key>, 'shipped off')` |

| Task | Lane | AC | Inc | Review part | Files or area | Proving command |
|---|---|---|---|---|---|---|
| T-FE-01 | FE/code | AC-FE-01 (ledger) | 1 | 1 | `$D/forge-ledger-lines.txt`, counted from the main checkout's ledger (`git rev-parse --git-common-dir`, as A-562 of WI-20261222-01's Brief); FE/art commits the same file at T-FE-31 | `test -s $D/forge-ledger-lines.txt` |
| T-FE-02 | FE/code | AC-FE-02 | 1 | 1 | `themes.ts` (provisional `newyear` entry, `nightParts` with the 14 switches and `fireworksSparse`, colours from the design spec), `themes.test.ts`, `app-setup.spec.ts` (three theme labels) | AC-FE-02's command |
| T-FE-03 | FE/code | AC-FE-03 | 1 | 1 | `themes.ts` (`windows`, `SEASONS`, `pickDefault`; `isDefault` removed), `options.ts` (one `new Date()`), `options.test.ts`, `shell.ts` (season to the arena), `harness.ts` (`?season=`), `e2e/app-helpers.ts` (`openApp` pins `E2E_TODAY`), `theme-art.spec.ts` and `app-setup.spec.ts` (their default cases set their own date, 2026-12-20, so they pass at any `E2E_TODAY`), new `e2e/theme-newyear.spec.ts` (`date`) | AC-FE-03's command |
| T-FE-04 | FE/code | AC-FE-04 | 1 | 2 | new `src/arena/decor-night.ts` (sky, moon, `bursts`, mist), `scenery-draw.ts` (calls per switch), `arena.ts` (`setTheme(theme, season)`), `decor-night.test.ts` | AC-FE-04's command |
| T-FE-05 | FE/code | AC-FE-05 | 1 | 3 | `decor-night.ts` (lanterns, đào and mai with envelopes and pots, stalls, koi pond and bridge, frosted pines) | `pnpm exec vitest run src/arena/decor-night.test.ts` |
| T-FE-06 | FE/code | AC-FE-05 | 1 | 3 | `decor-night.ts` (braziers, wish tree, mortar crates, drum stage) | AC-FE-05's command |
| T-FE-07 | FE/code | AC-FE-06 | 1 | 4 | `decor-night.ts` (cổng chào, clocktower, dial, year sign, champagne, Goat) | AC-FE-06's command |
| T-FE-08 | FE/code | AC-FE-07, AC-FE-08 | 1 | 4 | `decor-night.test.ts`, `themes.test.ts` (switch isolation, cut map), `journey-contrast.test.ts` | AC-FE-07's command, then AC-FE-08's |
| T-FE-09 | FE/code | AC-FE-09, AC-FE-10 | 1 | 4 | `harness.ts` (`?phasestep=`), `theme-newyear.spec.ts` (`still`, `flash`), `$D/perf/flash.md` | AC-FE-09's command, then AC-FE-10's |
| T-FE-10 | FE/code | AC-FE-11 | 1 | 5 | `app-perf.spec.ts` (`PERF_THEME`, `PILOT_DIR` routes, split runs, report path); the run starts once T-FE-34 has staged the 8 sets, and its figures go into T-FE-34's pilot report; cut steps 1 and 2 applied if needed (`fireworksSparse`, `mist`) | AC-FE-11's command |
| T-FE-11 | FE/code | AC-FE-01 (baselines) | 1 | 5 | after version 13 merges: scratch worktree at its merge commit; `e2e/screen-hash.ts` and `scene-hash.ts` with a mask option; the three records; new `src/app/records.test.ts` | AC-FE-01's command |
| T-FE-12 | FE/code | AC-FE-13, AC-FE-04, AC-FE-07 | 1 | 6 | merge `main`; `themes.ts` (version 13 fields; `nightParts` merged into `parts`; arch dressing under `greeting`), `overlay.ts` and `decor.ts` (banner corner lanterns by a decoration colour, not by theme), `app.css` (greeting line place), `shell.ts` (greeting colour as a CSS variable from the entry), `theme-newyear.spec.ts` (`greeting`, `visibility`) | AC-FE-13's command |
| T-FE-13 | FE/code | AC-FE-14 | 1 | 6 | `assets.ts` (retry after 2 s, `retryArtTheme`, `indexFailed` in the preload result), `assets.test.ts`, `shell.ts` (notice state, retry, focus), `screens/setup.ts` (notice row), `strings.ts` (4 strings, 2 languages), `app.css` (names box height), `theme-newyear.spec.ts` (`cr02`) | AC-FE-14's command |
| T-FE-14 | FE/code | AC-FE-12 | 1 | 6 | `theme-newyear.spec.ts` (`gate`) | AC-FE-12's command |
| T-FE-15 | FE/code | AC-FE-15, AC-FE-16, AC-FE-17, AC-FE-18 | 1 | 6 | `theme-newyear.spec.ts` (`unchanged`), `journey-fairness.spec.ts` (3 themes, 2 season states), `seam.test.ts`, `journey-budget.spec.ts` (base from `budget-base.md`, CSS +1,024, image guard), `theme-art.spec.ts` (New Year loads) | AC-FE-15's to AC-FE-18's commands |
| T-FE-16 | FE/code | AC-FE-19, AC-FE-20, AC-FE-21 | 1 | 9 | on `feat/WI-20261223-02-int`: `landscape-gate.md` and its test; switches from the gate; the M1 frame-rate run; then the whole suite | AC-FE-20's, AC-FE-21's, then AC-FE-19's (M1) |
| T-FE-17 | FE/code | AC-FE-19, AC-FE-21 | 2 | 9 | INC-2: re-run AC-FE-15 to AC-FE-18, the M2 frame-rate run, the whole suite; no `src/` change | AC-FE-19's (M2), then AC-FE-21's |
| T-FE-31 | FE/art | AC-FE-30 | 1 | 7 | `tools/art/check_sheets.py`, `sheet_prompt.py`, `sheet_board.py` (12 findings, `--theme`; the ledger read through `git rev-parse --git-common-dir` from any worktree); a copy of T-FE-01's `forge-ledger-lines.txt` | AC-FE-30's command |
| T-FE-32 | FE/art | AC-FE-31 | 1 | - (art, sheet gate 1) | 4 pilot sheets (A-703) and the mounts list (A-709) on one board | AC-FE-31's command |
| T-FE-33 | FE/art | AC-FE-32 | 1 | 8 | `hat_rig.py`, `code_pack.py`, `theme_contact.py`, `theme_gates.py`; `art/themes/newyear/kit/*.svg` (16 parts), `kits.md`, `gates.md` (empty, cap row pending) | AC-FE-32's command |
| T-FE-34 | FE/art | AC-FE-33, AC-FE-35 | 1 | - (art, sprite gate 1 and the cap) | 8 pilot sets staged; contact sheet; `$D/pilot-report.md` with bytes and projection, linking T-FE-10's `frame-rate-pilot.md` (read with `git show` from the code branch) | AC-FE-33's command |
| T-FE-35 | FE/art | AC-FE-34 | 1 | - (art, sprite gate 2) | 116 kit rows and sets, staged; contact sheets | AC-FE-34's command |
| T-FE-36 | FE/art | AC-FE-31 | 1 and 2 | - (art, sheet gates 2 and 3) | 71 sheets in two batches (36, 35); redraws | AC-FE-31's command |
| T-FE-37 | FE/art | AC-FE-35 | 1 and 2 | - (art, sprite gate 3) | 71 outfit sets, staged; any drawn by 28 Dec are shown at sprite gate 2 and ship at M1, the rest at sprite gate 3 and M2 | AC-FE-35's command |
| T-FE-38 | FE/art | AC-FE-36, AC-FE-37 | 1 and 2 | 8 (`index.json`, `gates.md` diff only) | after each gate: approved sets to `public/art/themes/newyear/`, ids to `index.json`, the gate row; the cap row after sprite gate 1; sheets committed after each sheet gate (Q-167) | AC-FE-36's command, then AC-FE-37's |
| T-DC-01 | DC | AC-DC-01 | 1 | - | `README.md` | AC-DC-01's command |
| T-DC-02 | DC | AC-DC-02 | 1 | - | `art/README.md` | AC-DC-02's command |

### Review size

Trunk limit: 500 counted lines per part, counted as WI-20261222-01 did; art files are listed, not counted.

| Part | Tasks | Reviewers | Counted lines (estimate, judgment) |
|---|---|---|---|
| 1 Entry and date rule | T-FE-01 to T-FE-03 | RV-fe, RV-cr | about 380 (with about 60 lines of palette data) |
| 2 Sky, fireworks, mist | T-FE-04 | RV-fe, RV-cr | about 300 |
| 3 Road props | T-FE-05, T-FE-06 | RV-fe, RV-cr | about 450 |
| 4 Finish, switches, contrast, still, flash | T-FE-07 to T-FE-09 | RV-fe, RV-cr | about 420 |
| 5 Pilot frame rate, baselines | T-FE-10, T-FE-11 | RV-fe, RV-cr | about 180 |
| 6 Version 13 shape, greeting, CR-02, checks | T-FE-12 to T-FE-15 | RV-fe, RV-cr | about 480 |
| 7 Sheet tools | T-FE-31 | RV-cr | about 350 |
| 8 Set tools and the index | T-FE-33, T-FE-38 | RV-cr | about 400 |
| 9 Gate record, merge runs | T-FE-16, T-FE-17 | RV-cr | about 80 |

A part over 500 is split at its task commits, never by cutting code.

### Schedule and Virgo's gates

Every gate is Virgo's own message, quoted in `handoff.md`.

| When | FE/code | FE/art | Gate |
|---|---|---|---|
| 23 to 24 Dec, after G0 | T-FE-01 to T-FE-04 | T-FE-31, then T-FE-32 (4 sheets) | **Sheet gate 1** (4 pilot sheets, mounts list), 24 or 25 Dec |
| 25 to 26 Dec | T-FE-05 to T-FE-10; T-FE-11 once version 13 has merged | T-FE-33, T-FE-34 | **Sprite gate 1 and the cap**: 8 pilot sets, frame rate, bytes, projection; Virgo sets the byte cap; cut steps 3 to 5 need his approval (FR-222) |
| 26 to 28 Dec | T-FE-12 to T-FE-14 | T-FE-35 (116 kits, about 5 h); T-FE-36 batch 1; T-FE-37 on sheets already approved | **Sprite gate 2** (kits, and every outfit drawn by then, for M1); **landscape gate** (FR-230); **sheet gate 2** |
| 29 to 30 Dec | T-FE-15, T-FE-16; review parts 1 to 6 | T-FE-38 for each gate; T-FE-37 on approved sheets (sets not shown by sprite gate 2 go to sprite gate 3 and M2); review parts 7, 8 | G3, then **G4a: Virgo approves merge M1** by 30 Dec 23:59 |
| 30 Dec, after M1 | - | - | L10: Virgo runs a 60 s race under each theme on the event machine from the M1 build |
| 31 Dec, morning (or 30 Dec evening, Virgo's choice at G0) | - | - | **Deploy M1 to `gh-pages`: Virgo approves and runs it** (launch rows L1 to L9), so New Year is live for the 31 Dec evening |
| Jan 2027 | - | T-FE-36 batch 2, T-FE-37 | **Sheet gate 3**; **sprite gate 3** (outfits), by 1 Feb |
| by 4 Feb | T-FE-17 | T-FE-38 | G3, then **G4b: Virgo approves merge M2** |
| 5 Feb | - | - | **Deploy M2 to `gh-pages`: Virgo approves and runs it**, before Tết on 6 Feb |

| Rule | Text |
|---|---|
| Version 13 late | each day it merges after 24 Dec moves M1 by about a day; Virgo is told at the next gate (RK-91); T-FE-01 to T-FE-10 and all art go on |
| Rejection | a sheet gets at most 3 more takes, then the role becomes a kit role (FR-213); a set is redrawn once (FR-220); a part rejected twice ships off (FR-230) |
| Change after approval | a part or set changed after its gate is shown again before the merge |

## 6. Data delta

**Migration intent:** none stored; static data, art files and an in-memory pick (R-016).

```dbml
// Static data and in-memory state only; no table is stored.
Table Theme {
  id varchar [pk, note: 'normal | christmas | newyear']
  windows varchar [note: 'new, replaces is_default: list of {from MM-DD, to MM-DD or "tet"}; christmas 12-01..12-26, newyear 12-27..tet']
  parts varchar [note: 'version 13 booleans plus 14 new: fireworks, lanterns, blossoms, goat, midnightClock, clocktower, marketStalls, mist, koiPond, pines, braziers, wishTree, mortarCrates, drumStage; false in normal and christmas; plus fireworksSparse (cut step 1, default false, set from the pilot or merge report)']
  decor_colors varchar [note: 'gains the ny.* tokens of the design spec for newyear']
}

Table Season {
  id varchar [pk, note: '2026-27']
  starts date [note: '2026-12-27']
  tet_end date [note: '2027-02-20, Rằm tháng Giêng (A-620)']
  year_sign varchar [note: '2027']
  zodiac varchar [note: 'goat (A-632)']
}

Table RuleOptions {
  theme varchar [ref: > Theme.id, note: 'default from pickDefault(today), read once at load; in memory only']
  season varchar [ref: > Season.id, note: 'new; null in a New Year window with no row']
}

Table KitRow {
  role_id varchar [pk, note: 'art/themes/newyear/kits.md, one row per kit role']
  headwear varchar
  neck varchar
  held varchar [note: 'none where fore_f holds the signature prop']
  pet varchar [note: 'optional']
  transforms varchar
  rig_scale decimal [note: '0.90 to 1.00']
}

Table ThemeProvenance {
  role_id varchar
  theme varchar [note: 'newyear']
  source_rig_sha256 varchar
  sheet_sha256 varchar [note: 'outfit roles']
  kit_parts varchar [note: 'kit roles: four part ids (FR-219)']
}
```

## 7. API sketch

Module interfaces, harness parameters and one static file; no HTTP API.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `pickDefault` | `src/styles/themes.ts` | `(today: { y, m, d })` | `{ theme: Theme; season: Season \| null }` | none; pure |
| `createOptions` | `src/app/options.ts` | unchanged; reads `new Date()` once | `RuleOptions` with `theme` and `season` | unknown theme refused, as today |
| `setArtTheme` | `src/arena/assets.ts` | unchanged | generation | - |
| `retryArtTheme` | `src/arena/assets.ts` | `()` | new generation; index and store cleared | - |
| `preloadArt` | `src/arena/assets.ts` | unchanged | adds `indexFailed: boolean` | never rejects; the index is fetched again once after 2 s |
| `ArenaHandle.setTheme` | `src/arena/arena.ts` | `(theme, season)` | void; `residency.reset()` | - |
| `bursts` | `src/arena/decor-night.ts` | `(view, phaseMs, reduced, cut)` | `{ x, y, r, colour, stage }[]` | - |
| harness | `arena.html` | `?theme=newyear&season=<id>&phasestep=1` | test only | unknown season: first row |
| GET | `art/themes/newyear/index.json` | - | `["V020", …]` | non-OK, network or not a string array: retried once, then the notice |

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/wi-20261223-02/design-spec.md` (binding; RV checks it). One override: screen colours such as `ny.greet` come from the theme entry, set by the shell as a CSS variable, not from CSS under a theme attribute, so NFR-112 holds.

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Setup | greeting line from first paint; notice hidden during the index load and its retry | 0 names: Deal disabled as shipped; notice unaffected | notice under the Theme row after the retry fails; Try again → "Trying again…" (`aria-disabled`); failure again re-announces | notice absent; New Year picked in its window |
| Podium, Results | as version 13 | as version 13 | greeting follows the pick, not the load | greeting line at x 1248 |
| Arena | scenery draws at once; strips as shipped | - | CR-02 fallback: normal runners, New Year landscape | design spec's `A-race-en.png`; still under reduced motion |

## 9. Test cases

TC-01 covers: AC-FE-03

```gherkin
Scenario: The date picks the theme, and the date reaches nothing else
  Given E2E_TODAY is 2027-01-10
  When the app loads
  Then the theme select shows "Happy New Year" picked
  And with E2E_TODAY 2027-02-21 it shows "Normal", and with 2026-12-26 "Christmas"
```

TC-02 covers: AC-FE-02, AC-FE-07

```gherkin
Scenario: New Year is data with its own switches
  Given the theme list
  When the setup screen shows in Vietnamese
  Then the select lists "Thường", "Giáng Sinh" and "Chúc Mừng Năm Mới"
  And ?parts=-fireworks draws the night sky and moon with no bursts
```

TC-03 covers: AC-FE-04, AC-FE-09

```gherkin
Scenario: Fireworks stay in the sky and stand still under reduced motion
  Given New Year with every part on
  When the camera passes S1 to S5
  Then bursts never leave the sky band, at most 6 show at the finish
  And with reduced motion two frames 1 s apart are identical
```

TC-04 covers: AC-FE-05, AC-FE-06, AC-FE-08

```gherkin
Scenario: Tết on the road, midnight at the finish
  When the camera reaches the finish under New Year
  Then the cổng chào, the clocktower at midnight with "2027", the champagne and the Goat show
  And no prop stands in a track row and every tag keeps its contrast
```

TC-05 covers: AC-FE-10

```gherkin
Scenario: No flash hazard
  Given 3,600 stepped frames at the finish
  When each 341 by 256 window is scanned
  Then no window holds more than 3 flashes in any second
```

TC-06 covers: AC-FE-11, AC-FE-19

```gherkin
Scenario: 200 runners hold the frame floor
  Given New Year sets on all 200 runners and every approved part on
  When 3 seeded 60 s races run on the reference Mac
  Then each has a median of at least 55 fps and a 1% low of at least 45
```

TC-07 covers: AC-FE-12, AC-FE-13

```gherkin
Scenario: The greeting follows the language
  Given New Year is picked in English
  When the race reaches the finish and the podium
  Then "Happy New Year" shows on the banners, the arch and the podium line
  And in Vietnamese "Chúc Mừng Năm Mới" shows without clipped marks
```

TC-08 covers: AC-FE-14

```gherkin
Scenario: A failed theme index is visible and retryable
  Given New Year's index.json answers 500 twice
  When Setup shows
  Then the notice "Theme pictures could not load" appears with Try again
  And after the index answers, Try again removes the notice and the New Year strips load
```

TC-09 covers: AC-FE-15, AC-FE-37

```gherkin
Scenario: Normal and Christmas are untouched
  When Normal, then Christmas is picked at the merge candidate
  Then every recorded hash matches and public/art/sprites and public/art/themes/christmas are unchanged
```

TC-10 covers: AC-FE-16

```gherkin
Scenario: Neither theme nor date changes the result
  Given seeds 1, 2 and 3 and 200 names
  When each race runs under Normal, Christmas and New Year, with and without a season row
  Then calls, places and step hashes are identical
```

TC-11 covers: AC-FE-01, AC-FE-17, AC-FE-18, AC-FE-36

```gherkin
Scenario: Budgets and loads
  When the merge candidate is built and loaded under New Year
  Then JS and CSS stay within their allowances, the folder within Virgo's cap, and strips within 780 requests
```

TC-12 covers: AC-FE-30, AC-FE-31, AC-FE-32, AC-FE-33, AC-FE-34, AC-FE-35

```gherkin
Scenario: Art tools and staged sets
  When every art tool's self-test and checker runs over staging and the sheet folders
  Then every one exits 0, each kit row renders byte-identically twice, and every outfit names its sheet's sha256
```

TC-13 covers: AC-FE-20, AC-FE-21, AC-DC-01, AC-DC-02

```gherkin
Scenario: Gate record, the whole suite and the documents
  Given the integration branch at its last commit
  When the gate-record test, install, typecheck, unit tests, build, e2e at two dates and doc_audit run
  Then every one exits 0
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Fireworks, mist and 14 kinds drop below 55 fps (RK-80) | medium | high | pilot split runs (AC-FE-11); cut order; stop and ask | FE/code, Virgo |
| Extras push bytes past a sane cap (RK-81) | high | medium | projection at the pilot; Virgo's cap; 15 mounts at most | FE/art, Virgo |
| Version 13 slips (RK-84, RK-91) | medium | high: M1 moves | T-FE-01 to T-FE-10 and all art wait for nothing; slip rule | orchestrator |
| Forge quota or sign-in stalls sheets (RK-82, A-701) | medium | medium: outfits move to M2 or kits | pilot first; kits and landscape in parallel; FR-213 fallback | FE/art |
| Date-dependent e2e failures (CH-04) | high without the pin | medium | `openApp` pin; QA at two dates | FE/code, QA |
| JS allowance overrun (CH-09) | medium | medium | per-task record; Virgo told at the landscape gate | FE/code |
| A merge conflict in `themes.ts`, `shell.ts`, `setup.ts` with version 13 | high | low | T-FE-02 and T-FE-03 keep `themes.ts` and `shell.ts` edits additive (a separate entry, `nightParts`, one call); T-FE-12 resolves the merge in one reviewed commit; `setup.ts` and the notice wait for T-FE-13 | FE/code |
| Disk fills (A-700) | medium | medium | stop under 5 GiB; delete raw renders of gated batches | FE, QA |

**Irreversible steps needing human approval** (each is Virgo's own message, quoted in `handoff.md`):

| Approval point | What it releases |
|---|---|
| Sheet gates 1, 2, 3 | a sheet counts as approved; its commit puts it in git history for good (about 26 MB in all, Q-167) |
| Sprite gate 1 and **the byte cap** | the cap row, set from the pilot projection; no set moves under `public/` before it (NFR-103) |
| Cut steps 3 to 5 (FR-222) | that cut; if step 5 or the strips-only run still misses, his choice of the three ways out |
| Sprite gates 2, 3 and the landscape gate | sets under `public/`; parts shipped on |
| G4a (M1), G4b (M2), each `gh-pages` deploy | the merges and deploys (R-006, README) |

**Trunk paths:** `src/styles/themes.ts`, `src/app/options.ts`, `src/app/shell.ts`, `src/app/screens/setup.ts`, `src/arena/assets.ts`, `src/arena/scenery-draw.ts`, `src/arena/arena.ts`, `e2e/app-helpers.ts`, `e2e/journey-budget.spec.ts`

### Rollout

**Flag:** none: no flag client. The picker turns the look off at once; the 15 part switches and the date window are data
**Kill switch:** one part: `parts.<key>` false and its gate row not approved (AC-FE-20), then deploy; the date default: remove New Year's `windows`, so dates give Normal; one role: drop its id from `index.json`; a shared-code defect: the README rollback (revert `gh-pages`, then `main`). Minutes each, not measured
**Exposure steps:** until the M1 deploy (31 Dec morning, Virgo's approval), 27 to 30 Dec still default to Christmas (or 27 to 29 Dec if Virgo picks the 30 Dec evening deploy at G0); from the M1 deploy New Year is the default until 20 Feb; the M2 deploy adds the remaining outfits
**Launch checks:**
- L1: Normal hashes and masked setup hashes match on each merge commit (DRV-01)
- L2: Christmas hashes match `christmas-scene-hashes.json` on each merge commit (DRV-02)
- L3: gzipped JS ≤ base + 10,240 B and CSS ≤ base + 1,024 B; `merge-js-<sha>.json` and `merge-css-<sha>.json` recorded for the next item (NFR-105)
- L4: `frame-rate-m1.md` and `frame-rate-m2.md`: median ≥ 55 fps, 1% low ≥ 45 on each seed (DRV-04)
- L5: folder ≤ Virgo's cap at each merge (NFR-103)
- L6: live site, a machine dated in the window: New Year by default, `index.json` 200, no listed strip fails
- L7: live site, `index.json` blocked in DevTools: the notice after the retry; unblocked, Try again loads the theme (FR-232)
- L8: the closing report names every role in its normal look and every part shipped off (NFR-113)
- L9: forge ledger rows in the item's span ≤ 240, sheet takes only (NFR-111)
- L10: Virgo runs a 60 s race under each theme on the event machine on 30 Dec after M1, before the deploy
**Flag cleanup:** n/a. After 20 Feb the date gives Normal; 2027-28 needs a `SEASONS` row

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-210, FR-227, FR-228, NFR-112 | AC-FE-02 | TC-02 |
| FR-211, FR-212, NFR-110, BR-40 | AC-FE-03 | TC-01 |
| FR-223, FR-229 | AC-FE-04, AC-FE-09 | TC-03 |
| FR-225, FR-227, FR-231 | AC-FE-05 | TC-04 |
| FR-224, FR-226 | AC-FE-06, AC-FE-13 | TC-04, TC-07 |
| FR-222, FR-227 | AC-FE-07 | TC-02 |
| NFR-107 | AC-FE-08, AC-FE-32 | TC-04, TC-12 |
| NFR-108 | AC-FE-09 | TC-03 |
| NFR-109 | AC-FE-10 | TC-05 |
| FR-221, FR-222, NFR-102, DRV-04 | AC-FE-11, AC-FE-19, AC-FE-33 | TC-06, TC-12 |
| FR-230 | AC-FE-12, AC-FE-20 | TC-07, TC-13 |
| A-639, FR-224, FR-228 | AC-FE-13 | TC-07 |
| FR-232 | AC-FE-14 | TC-08 |
| NFR-100, NFR-101, DRV-01, DRV-02, Task 12.a | AC-FE-01, AC-FE-15 | TC-09, TC-11 |
| BR-40, BR-42, DRV-03 | AC-FE-16 | TC-10 |
| NFR-105, NFR-106, DRV-05 | AC-FE-17 | TC-11 |
| NFR-104 | AC-FE-18 | TC-11 |
| R-015 | AC-FE-21 | TC-13 |
| FR-213, FR-214, NFR-111, BR-41 | AC-FE-30, AC-FE-31 | TC-12 |
| FR-215 to FR-220 | AC-FE-32, AC-FE-34, AC-FE-35 | TC-12 |
| NFR-103, NFR-113, DRV-06 | AC-FE-36 | TC-11 |
| NFR-111, NFR-112, FR-179 | AC-FE-37 | TC-09 |
| README, `art/README.md` | AC-DC-01, AC-DC-02 | TC-13 |

## 12. Open questions and assumptions

1. Accept SB-WI-20261223-02-v1 and ADR-013. (non-blocking)
2. Confirm A-690 to A-714 below. (non-blocking)
3. **Answered G0 2026-12-23: fix here (recommended, not overridden by Virgo).** Q-166: fix the sheet tools' twelve open findings (WI-20261221-02 RV-fe-1-01 to 12) here, before sheet gate 1's approve (recommended), or approve new sheets with the gaps of 01, 04 and 06 open? (non-blocking)
4. **Answered G0 2026-12-23, Virgo: "Commit them (Recommended)".** Q-167: commit approved New Year sheets (about 26 MB) as Christmas's were (recommended), or keep them out of git, so the sheet sha256 points at a file only this Mac holds? (non-blocking)

**IDs defined elsewhere:** CH-01 to CH-13 in RR-WI-20261223-02-r1; G-20, A-620 to A-643, RK-80 to RK-91, NG-70 to NG-78, Q-160 to Q-165 in the delta; A-650 to A-672 in the design spec; A-614 in version 13's Brief; A-46 in WI-01's Brief; R-001 to R-024 in `docs/steering/constraints.md`.

| ID | Assumption | Source |
|---|---|---|
| A-690 | The pilot frame run routes every New Year role folder to one of the 8 staged pilot sets round-robin and serves a 195-id index, about 25 runners per set; nothing under `public/`, no app code | CH-02 |
| A-691 | NFR-102 at M1 uses the shipped folder plus routed pilot outfit sets, mounted first, for each outfit role not yet shipped; at M2 the folder alone | CH-03 |
| A-692 | `openApp` pins the browser date with `page.clock.setFixedTime` to `E2E_TODAY`, default 2026-12-20; date cases set their own | CH-04 |
| A-693 | Version 13 merges first; FE/code starts on `main` with a provisional entry; baselines on the version 13 merge commit in a scratch worktree | CH-05, A-639 |
| A-694 | New Year draw code is named by part (`decor-night.ts`), never by theme | CH-06 |
| A-695 | NFR-109 is measured on 3,600 frames drawn at a phase stepped by 1000/60 ms (`?phasestep=1`), screenshotted and scanned in the page with `createImageBitmap`; no new dependency | CH-07 |
| A-696 | `retryArtTheme()` reloads the same theme under a new generation; a valid `[]` index is success; the notice shows for any theme whose folder is not Normal's | CH-08 |
| A-697 | Each landscape task records gzipped JS growth; over 9,216 B before T-FE-13, Virgo hears at the landscape gate | CH-09 |
| A-698 | Prompts and draw code name no product, brand or known character; no brand text on bottles or the year sign | CH-10, BR-41 |
| A-699 | The season row reaches the arena with the theme; the harness takes `?season=`, default the first row | CH-11 |
| A-700 | 9.9 GiB free on 2026-12-23; under 1 GB of sheets and renders; a lane stops under 5 GiB | CH-12 |
| A-701 | The Codex CLI is installed; its sign-in is unverified; if the forge route fails, sheets stop and the rest goes on | CH-13 |
| A-702 | All twelve sheet-tool findings are fixed in T-FE-31 before any New Year approve | CH-01, Q-166 |
| A-703 | Pilot outfits: V001 Seer (Eastern, lantern aura), N178 Broken Crown (Eastern, cloud carriage), I149 Shadow King (Western, kirin), W076 Alpha Wolf (Western, twin banners); pilot kits: V020 Guardian Angel (floating, pet), a four-legged kit role (pet), a kit role whose normal set reaches row 8, a plain biped | FR-221; design spec samples |
| A-704 | The 14 switches extend version 13's `parts`, so `?parts=` and the gate-record test cover them unchanged | FR-227; A-614 |
| A-705 | `windows` per theme and `SEASONS` rows live in `themes.ts`; `pickDefault(today)` is the only rule | FR-211, FR-212 |
| A-706 | The kit table is `art/themes/newyear/kits.md` (Markdown, one row per kit role); `hat_rig.py` gains repeated `--part`; Christmas behaviour unchanged | FR-216; A-627 |
| A-707 | The byte cap is a row of `art/themes/newyear/gates.md` with Virgo's quote; `theme_gates.py` reads it | NFR-103 |
| A-708 | INC-2 changes only `public/art/themes/newyear/`, its `index.json`, `gates.md`, sheets and this item's records; a `src/` change makes a v2 of this Brief | Q-160 |
| A-709 | Mounts go to at most 15 rulers and leaders of the 75; the list is shown at sheet gate 1 | Q-162 |
| A-710 | The later 71 sheets come in two batches, 36 then 35; outfits drawn from them by 28 Dec are shown at sprite gate 2 and ship at M1 if approved (NFR-113); the 4 pilot outfits are the expected minimum | Task 12.b; Q-160 |
| A-711 | `page.clock.setFixedTime` fakes `Date` only; `performance.now` and timers run as before, so frame timing is unchanged | A-692 |
| A-712 | The banner corner lanterns and the setup greeting place follow a decoration colour and the `setupDecor` switch, never the theme id | NFR-112 |
| A-713 | On version 12's shape the 14 switches and `fireworksSparse` sit in a provisional `nightParts` field; T-FE-12 moves them into `parts` | CH-05 |
| A-714 | Mount geometry is checked in the rig (`--check-mounts`), and readability at 1× is judged by Virgo at the sprite gate | FR-218; A-631 |

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted (deletion cascade)? | `isDefault` and `defaultTheme()`: every caller (`options.ts`, `themes.test.ts`, `options.test.ts`, `theme-art.spec.ts`, version 13's specs) moves to `pickDefault`. ADR-011's kill switch "move `isDefault`" becomes "edit `windows`". No file under `public/art/sprites/` or `public/art/themes/christmas/` changes | answered |
| Q-02 | The host picks a theme during the 2 s retry (conflicting state)? | The pick bumps the generation; the retry's answer is dropped, and the new theme's index is fetched. The notice is removed on any pick | answered |
| Q-03 | Try again pressed while a retry runs? | The button is `aria-disabled`; a press does nothing until the attempt ends | answered |
| Q-04 | The index fails while a race runs? | It is fetched only on load, pick and Try again, all on Setup. A strip that fails mid-race falls back per role as shipped (FR-174) | answered |
| Q-05 | Who can change the default or the art (access control)? | Only the browser's own clock chooses the default, which the host sees and can change in the picker. `?parts=` only removes parts; `?season=` and `?phasestep=` exist on the harness page only. Only committed, gated files load | answered |
| Q-06 | A page open across midnight on 26 Dec? | It keeps its default (A-622); the date is read once at load | answered |
| Q-07 | Which time zone? | The browser's local calendar date (`getFullYear`, `getMonth`, `getDate`), never UTC | answered |
| Q-08 | Which existing specs change? | `app-setup.spec.ts` (three theme labels; its default case sets its own date) and `theme-art.spec.ts`; version 13's suite specs pass through `openApp`'s pin, and any case that asserts the default sets its own date; `app-perf.spec.ts` gains `PERF_THEME`, `PILOT_DIR`, `PILOT_FILL`; `journey-budget.spec.ts` reads `budget-base.md`. Every proving command passes on its own commit | answered |
| Q-09 | How are the pilot sets served to 200 runners? | A-690: `page.route('**/art/themes/newyear/**')` in the perf spec maps role `i` to pilot set `i mod 8` from `PILOT_DIR`; the split runs route `art/sprites/` to pilot sets under Normal, and New Year's index to `[]` | answered |
| Q-10 | Version 13 ships its greeting switched off for Christmas? | The mechanism is code; FR-224 uses it through New Year's own `greeting` switch | answered |
| Q-11 | A role is rejected or never approved? | FR-213 (a sheet after 3 more takes: kit role), FR-220 (a set redrawn once, then its normal set); named in the closing report | answered |
| Q-12 | Who owns which file? | §5's FE row. Shared: none. The contract between FE/code and FE/art is the folder path, `index.json`'s shape and `PILOT_DIR`, which FE/code sets to the absolute path of the art worktree's `art/work/staging/newyear` (git-ignored, so not on its own branch) | answered |
| Q-13 | What does a kit row look like? | A Markdown table row: role id, headwear, neck, held (or `none`), pet (or `none`), transforms per part, rig scale; FE/art proposes it, Virgo approves it on the contact sheet (A-630) | answered |
| Q-14 | Where does the season come from when the host picks New Year outside its window? | `pickDefault` still returns the next listed season, else the latest (FR-212) | answered |
| Q-15 | Disk and traces? | A-700; Playwright `--trace=off`; raw renders of a gated batch deleted once its sets are in `public/` | answered |
| Q-16 | Who records the merge commits' JS and CSS figures? | The orchestrator at each merge, launch check L3 | answered |
| Q-17 | A cut step needs Virgo's approval and he has not answered? | No batch starts and that step is not applied; the pilot gate waits (FR-222) | answered |


## G0 record (2026-12-23)

Virgo's answers, verbatim: Brief: "Accept Brief v1 (Recommended)". Version 13 not merged: "Start now on main (Recommended)". Q-167: "Commit them (Recommended)". M1 deploy: "30 Dec evening" (right after M1 and launch check L10; replaces the 31 Dec morning plan, so 27 to 29 Dec default to Christmas and New Year shows from the evening of 30 Dec). Q-166: recommended answer stands (he was told it would unless he said otherwise).
