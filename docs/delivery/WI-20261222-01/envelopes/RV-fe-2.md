## Stage return: WI-20261222-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v2 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-23T03:44:13Z

Tier: trunk, as the Brief rates it. The change reaches the sprite loader, the scenery draw, the arena frame, the options and the shell preload, and Normal runs through all of it. There is no flag.

Reviewed: parts 1a, 1b, 1c, 2a, 2b and 3 of `feat/WI-20261222-01-int` at `3142dbc`, read against the head files in `.claude/worktrees/wi-20261222-01-int`. Part 4 and the 195 art sets are out of scope.

Overall: Approve with nits. Every frozen API in §7 is built as sketched, apart from one readonly type (RV-fe-1-05). The generation guard holds in `assets.ts`, in `Residency` and in the shell. Normal's draw path is unchanged in value. Two test gaps leave one AC clause each unproven, and both are S3. There is no S1 or S2.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 | S3-medium | [1b] `src/app/options.test.ts:85` | 🟡 AC-FE-01 b asks for a test that "resolves `spriteUrl` under that folder". The test calls `stripUrl(third.folder, 'V001', 'run')` instead. That function takes the folder as an argument, so the check passes whatever the loader does with a third theme. The loader is generic in practice: `assets.ts` reads only `theme.folder`, and AC-FE-03 a and c prove this for Christmas. Even so, the clause as written has no test that can fail. | In the same test, stub `fetch` as `assets.test.ts` `serve()` does: answer `art/themes/newyear/index.json` with `["V001"]` and any `.webp` with a 1024×128 image. Then call `setArtTheme(third)`, `await preloadArt(['V001'])` and `expect(spriteUrl('V001','run')).toMatch(/art\/themes\/newyear\/V001\/run\.webp$/)`. In `finally`, call `setArtTheme(normalTheme())`. | AC-FE-01 b / TC-01 |
| RV-fe-1-02 | S3-medium | [1c] `e2e/theme-art.spec.ts:67-68` | 🟡 AC-FE-03 d checks "only art/sprites strips" with `seen.every(...)` and an upper bound only, so it also passes when `seen` is empty. A loader that kept serving the Christmas blobs from its store after a Normal pick (RK-64) would make 0 requests and pass. The unit test AC-FE-03 b proves the store is cleared, and FE-4 recorded 780 requests, so this is a missing guard, not an open defect. | Before the `every` check, add `expect(seen.length).toBe(780)` (195 roles × 4 under Normal, no fallback), or at least `toBeGreaterThan(0)`. | AC-FE-03 d / TC-02 |
| RV-fe-1-03 | S4-low | [1c] `src/arena/assets.ts:101` | 🟢 After `await fetchSet(theme.folder, …)` fails, `loadRole` reads the module's `theme` again. Suppose the host picks another theme while a listed role's theme strip is failing. The tag is then built from the new theme, `fetchSet(NORMAL_FOLDER)` fetches 4 strips, and line 104 logs `arena: role <id> theme <new> uses normal (failed)`. `preloadArt` then drops the answer by generation (line 127). The result is one wrong FR-174 line and 4 wasted requests per such role. | At entry, capture `const t = theme, g = generation;` and use `t.folder` and `t.id` throughout. Before the fallback fetch, add `if (g !== generation) throw Object.assign(new Error('dropped'), { logged: true });`. | AC-FE-03 a |
| RV-fe-1-04 | S4-low | [1a] `src/styles/themes.test.ts:33` | 🟢 The AC-FE-04 a colour check is circular. `NORMAL.colors` is `SCENERY_COLORS`, and `COLOR`'s nine keys now read `SCENERY_COLORS` too, so `hex(n.colors[k]) === COLOR[k]` holds for any value. Only the 1920×1080 e2e hash (AC-FE-04 b) would catch a changed hex. I checked the nine values against the merge base's literals in the diff, and all are equal. | Pin the merge base's numbers: `expect(Object.fromEntries(NINE.map((k) => [k, hex(n.colors[k])]))).toEqual({ treeDark: 0x3f7f56, tree: 0x4f9a68, flower: 0xffd23f, fence: 0x8a5a3a, field: 0x6dbe8b, road: 0xc98b5a, roadDark: 0xb87c4d, speck: 0x9c6a42, laneLine: 0xe8c39a })`. | AC-FE-04 a / TC-03 |
| RV-fe-1-05 | S4-low | [1a] `src/styles/themes.ts:77` | 🟢 This departs from the §7 sketch, which types `THEMES` as `readonly Theme[]`. The code exports a mutable `Theme[]`, and only `options.test.ts` writes to it. As exported, any module can add or reorder themes at runtime, including a second default. | Use `export const THEMES: readonly Theme[] = [NORMAL, CHRISTMAS];`, and in `options.test.ts` use `(THEMES as Theme[]).push(third)` and `.pop()`. | AC-FE-01 / §7 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/RV-fe-1.md` | doc | this review (RV-fe, parts 1a, 1b, 1c, 2a, 2b, 3); the orchestrator decides whether OB reads it |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from FE-4) | `python3 …/nextjs-principal-agent/scripts/audit_project.py <worktree at 3142dbc>` | 0 | 0 findings; not re-run because no FE code changed after FE-4 (the head is still `3142dbc`) |
| diff read | `part-1a.diff`, `part-1b.diff`, `part-1c.diff`, `part-2a.diff`, `part-2b.diff`, `part-3.diff`, in order; head files `scenery-draw.ts`, `assets.ts`, `residency.ts`, `arena.ts`, `shell.ts`, `podium.ts`, `arena.css` read at `3142dbc` | 0 | tests read first; findings above |
| AC-FE-01 c | `git grep -il christmas -- src ':!*.test.ts' ':!src/styles/themes.ts'` | 1 | no match, so the AC passes (`decor.ts` dropped its "Christmas trees" comment in part 3) |
| security pass | read: new request paths, DOM writes, storage and URL writes | 0 | there are no server, action or handler files. The one new request is a same-origin GET of `index.json`, and its ids are only compared with roster ids, never put in a path. The theme is never stored or put in the URL (R-016, checked by app-setup theme (a)). Labels are set with `textContent` via `el()` |
| break-it: [1a] moving the nine scenery colours into `scene.ts` changes a Normal colour | read the part-1a hunks: the old `COLOR` literals against `SCENERY_COLORS` | 0 | held: all nine values equal the merge base's; `COLOR` keeps its keys; FE-4 records the 7 Normal canvas hashes equal at `3142dbc` |
| break-it: [1a] a later edit leaves zero or two `isDefault` entries, so `defaultTheme()` is undefined and `createOptions()` crashes at boot | `themes.ts:78-80`, `options.ts` `createOptions`, `themes.test.ts` AC-FE-01 a | 0 | held: the unit test pins exactly one default, `christmas` |
| break-it: [1a] the Normal hash record is taken from a cleared WebGL buffer, so base and head "match" while blank | `e2e/scene-hash.ts` `captureView`, `distinctColours` | 0 | held: `page.screenshot` is clipped to the canvas box (not `toDataURL`), and each capture must hold at least 8 distinct colours |
| break-it: [1b] `options.set({ theme: 'x' })` or a non-string stores an unknown theme | `options.ts` `set`, `shell.ts` `applyTheme`, `options.test.ts` | 0 | held: `set` refuses non-strings and ids not in `THEMES`; `applyTheme` also returns on an unknown id |
| break-it: [1b] a language switch rebuilds the options and shows Normal (the first option) while Christmas is picked | `setup.ts` `setLang` | 0 | held: after the rebuild, `setLang` sets `theme.value` again from the options; app-setup theme (e) checks it in English |
| break-it: [1b] the theme reaches the engine through a `confirmSetup` argument | `grep -rn "confirmSetup(" src`, `seam.test.ts` | 0 | held: `shell.ts:353` passes `{ names, clockSeconds, seed }`, `shell.ts:187` passes the engine's own last setup, and the harness passes explicit fields |
| break-it: [1b] a pick while the options are locked switches the art mid-race | `options.ts` `lock`, `shell.ts` `applyTheme` | 0 | held: `set` is ignored while locked, so `applyTheme` sees the same id and returns; Setup is hidden from Start the race until New race |
| break-it: [1c] a pick during a running preload lets the old load's late answers or progress overwrite the store or `ctx.art` | `assets.ts` `setArtTheme`, `preloadArt`; `shell.ts` `preload`; `assets.test.ts` AC-FE-03 b | 0 | held: workers check `generation` before each store write and leave their loop; the shell drops progress and the result through `artGeneration()`. Only a log line can leak (RV-fe-1-03) |
| break-it: [1c] the same theme picked twice clears the caches and fetches the 780 strips again | `shell.ts` `applyTheme`, `assets.ts` `setArtTheme`, `arena.ts` `setTheme` | 0 | held: all three return early on the same id; `assets.test.ts` AC-FE-03 b checks it |
| break-it: [1c] a role listed in `index.json` has a 404 strip, or the server answers with HTML and status 200 (vite preview, Pages) | `assets.ts` `fetchStrip`, `loadRole` | 0 | held: a non-image content type or a wrong size throws; the whole set falls back to the normal folder, logged as `failed`, then to the placeholder; unit test AC-FE-03 a |
| break-it: [1c] `index.json` is not JSON, a 404, an object or a list of numbers | `assets.ts` `listed()` | 0 | held: `r.ok ? r.json() : []`, a rejection is caught, and non-arrays and non-strings filter to an empty set; the unit test covers all four |
| break-it: [1c] Normal after Christmas with a found runner zoomed at 1.0x: `reset` removes a texture that a visible sprite still draws, and Phaser renders a destroyed frame | `residency.ts` `reset`, `update`; `arena.ts` 140-170, 476-560, `setActive` | 0 | held: `reset` also removes the full-strip keys. The pick happens on Setup, where the arena is inactive and Phaser is stepped only while active. On the next active frame, every pooled sprite is hidden or given a new texture before `phaser.step`. A create of an older generation is removed when it lands (residency test) |
| break-it: [1c] the podium after a switch shows the old theme's strip | `podium.ts:145`, `assets.ts` `spriteUrl` and `source` | 0 | held: a pick clears `source`, which then fills per role from the folder that actually loaded; `ctx.art.failed` is rebuilt on each load |
| break-it: [2a] a draw call still reads one of the nine `COLOR` keys, so Christmas keeps a summer colour such as yellow flowers | `grep -rnE "COLOR\.(treeDark\|tree\|flower\|fence\|field\|road\|roadDark\|speck\|laneLine)\b" src`, tests excluded (no match) | 0 | held: no draw outside the theme's `C` reads them |
| break-it: [2a] the module-level `PAL` carries one theme's palettes into another draw | `scenery-draw.ts`: every `PAL` reader | 0 | held: `PAL` is set at the top of each `drawScenery`, and every reader (S1 to S5 drawers, `drawArch`, sky, dither, fence) runs inside that call; there is one arena |
| break-it: [2a] moving the Verification line from `COLOR.flower` to `COLOR.signal` changes Normal | `scenery-draw.ts` `COLOR` | 0 | held: both are `0xFFD23F`; scenery-draw.test AC-FE-09 and the Normal hashes |
| break-it: [2b] a `cap()` call without `restore` leaves the snow colour as the current fill, so the next shape paints white | `scenery-draw.ts` 140-355 at head | 0 | held: each call without `restore` (communal house, houses, banyan, S4 culms, S3 tree) is the last fill in its loop body, and the next iteration or drawer sets its own fill first |
| break-it: [2b] snow at the 4% blends and at the finish: caps spill across the dithered edge, or flakes cover the header band | `drawScenery` dither loop, `decor.ts` `flakes` | 0 | held: caps go through `rect()`, clipped to [xa, xb) per column; flakes stay in [AREA.y0, BAND_Y − size) and are drawn after the checker and the arch |
| break-it: [2b] turning reduced motion on mid-race keeps the snow falling, or makes the stars or lights blink | `arena.ts:426` (read every frame), `decor.ts` | 0 | held: from the next frame the flakes hold phase 0 (one jump, then still); stars, lights and caps never read the phase |
| break-it: [2b] Normal draws a decoration | `drawScenery` `on()`, `CAP` | 0 | held: `on()` needs both the switch and non-null `decorColors`, and Normal has neither; with `CAP` null no cap is drawn; decor.test AC-FE-05 |
| break-it: [3] Christmas then Normal leaves `data-rim`, so Normal shows rims | `arena.ts` `setTheme`, `scenery-draw.ts` rims | 0 | held: `toggleAttribute('data-rim', t.tagRim)` both sets and clears it; the canvas rims read `theme.tagRim` every frame |
| break-it: [3] the theme reaches the engine | `seam.test.ts` AC-FE-11 b, `journey-fairness.spec.ts` AC-FE-11 a, the three `confirmSetup` call sites | 0 | held: no engine file imports `themes` or `options`; FE-4 records the same logs for seeds 1 to 3 under both themes |
| break-it: [3] the image guard lets a stray image through: an untracked file, an image under `src/`, or a loose image at the theme folder's root | `journey-budget.spec.ts` `strayImages`, `THEME_SET` | 0 | held: the guard reads both committed additions and untracked files under `public/` and `src/`. The exemption needs `<theme>/<RoleId>/<file>`, and the spec's self-check covers `themes/christmas/sky.webp` and `src/arena/tree.svg` |
| break-it: [3] the rim outline hides the find list's selected row or the focus | `arena.css` 321-332, 728-735, 783-786; `overlay.ts` `aria-activedescendant` | 0 | held: the selected row is marked with an inset box-shadow and focus stays on the input, so an outline at offset 0 sits outside both |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | (a) and (c) proven; clause (b) is met by construction, but its test cannot fail (RV-fe-1-01) |
| AC-FE-02 | met | `setup.ts` theme row, `options.ts` lock; app-setup theme (a), (e), (f) |
| AC-FE-03 | met | the generation guard and fallback traced; unit a to c; e2e d to f (d has no floor, RV-fe-1-02) |
| AC-FE-04 | met | the values match the merge base; Normal hashes per FE-4; unit (a) is circular (RV-fe-1-04) |
| AC-FE-05 to AC-FE-07 | met | `decor.ts` and the `drawScenery` switches traced; decor.test |
| AC-FE-08 | met | `data-rim` CSS, marker, arch and ring rims; journey-contrast over every theme |
| AC-FE-09 | met | ring centre from `road`; Verification line from `COLOR.signal` |
| AC-FE-10, AC-FE-14, AC-FE-15 | met | theme-landscape reduced and gate cases; decor.test AC-FE-15 |
| AC-FE-11, AC-FE-12 | met | seam test and fairness e2e; budget spec (FE-4: +2,720 B of 10,240 B) |
| AC-FE-13 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |
| AC-FE-16 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |
| AC-FE-26 | met | `themes.test.ts` gate record test |
| AC-FE-20 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |
| AC-FE-21 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |
| AC-FE-22 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |
| AC-FE-23 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |
| AC-FE-24 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |
| AC-FE-25 | n/a | out of RV-fe scope: part 4 and the art sets are reviewed by RV-cr; measurements and the full suite are checked by QA |

### Assumptions
- `solution-brief-contract.md` is not among the installed skill files, so I mapped severities with this skill's scale: 🔴 for security is S1, 🔴 for correctness is S2, 🟡 is S3 and 🟢 is S4.
- The repo is Vite with Phaser, not Next.js. The Next- and React-specific dimensions (Server Actions, RSC, caching, CVE floors) do not apply, and the diff changes neither `package.json` nor the lockfile.
- CodeGraph is unavailable (`fe.impact.md`), so I used grep for callers: `spriteUrl` (`podium.ts`, `overlay.ts`), `drawScenery` (`arena.ts` only) and `confirmSetup`.
- The measured figures and suite results are FE-4's. I re-ran no suite.

### Open questions
- None

### Handoff notes for next lane
- RV-fe-1-01 and RV-fe-1-02 are test-only and can land before or right after the merge. RV-fe-1-03 to 05 are nits.
- A person should read these files before the merge:
  - `src/arena/assets.ts`: the generation guard and the per-role fallback; every race's strips come through here.
  - `src/arena/residency.ts`, `reset`: it removes textures. It is safe only because a pick happens while the arena is inactive; keep it that way.
  - `src/app/shell.ts`, `applyTheme` and `preload`: the only place that switches the theme and owns `ctx.art`.
  - `src/arena/scenery-draw.ts`: the module-level `PAL` and `CAP`, and the `cap()` fill-colour convention.
  - `src/arena/arena.ts`, `setTheme`: residency reset, `road`, `data-rim`.
  - `src/app/options.ts` and `src/styles/themes.ts`: the refusal of unknown ids, and the one-default rule.
  - `e2e/journey-budget.spec.ts`: the new +10,240 B base and the image exemption.
- Rollout: there is no flag. To bring back the old look, move `isDefault` to Normal; for a defect, revert. Launch checks L1 to L6 stand as the Brief lists them.
