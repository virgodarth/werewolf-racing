## Stage return: WI-20261222-01/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261222-01-v2 · **Skill:** engineering:code-review · **Date:** 2026-12-23T03:42:00Z

Reviewed `feat/WI-20261222-01-int` at `3142dbc`, parts 1a, 1b, 1c, 2a, 2b, 3, 4a, 4b, 4c (the 195 art sets are out of scope). No S1 or S2. No AC found missing or misunderstood, and no extra feature. The API contract (`index.json` as a list of ids, folder `art/themes/<theme>`) matches.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| CR-01 | S3-medium | src/styles/themes.test.ts:72-73 (handoffPath at :46); tools/art/theme_gates.py `check` | [3][4c] The gate quotes exist only in the main checkout's UNCOMMITTED handoff.md; neither `3142dbc` nor `main` HEAD holds them. On a clean checkout of the branch, `pnpm test` fails (AC-FE-26) and `theme_gates.py --check` fails 3 rows. Reproduced: both pass only with HANDOFF / --handoff pointing at the working copy. R-015 | Commit handoff.md (with the rest of the item's paperwork) as part of the merge, on Virgo's ask; then run `pnpm test` in a fresh clone | AC-FE-24, AC-FE-26 |
| CR-02 | S3-medium | src/arena/assets.ts:75-81 (`listed`) | [1c] One failed `index.json` request (503, network drop) is cached as an empty list: all 195 roles race in their normal art for the whole session, with no `console.warn` (only 195 info lines saying "unlisted") and nothing shown to the host. No retry. Reproduced with a throwaway vitest (503 on index: 0 theme strips requested, 0 warnings, 1 index request over two preloads). Behaviour matches A-556; the silence and no-retry are the risk at a live event | In `listed()`, `console.warn` when `!r.ok` or the fetch rejects, and retry once (non-404) before settling on an empty set. Until then: picking Normal then Christmas on Setup re-reads it, or reload | AC-FE-03 a |
| CR-03 | S4-low | src/arena/assets.ts:90-110 (`loadRole`) | [1c] `loadRole` reads the module global `theme` after its awaits: after a pick during a load, a stale worker's fallback warning names the new theme. The data is dropped correctly (generation check), only the log is wrong | Capture `const t = theme` at the top of `loadRole` and use `t` | AC-FE-03 a |
| CR-04 | S4-low | src/styles/themes.test.ts:89-92 | [3] "the guard catches a planted miss" asserts `toContain` on two string literals and never calls the guard, so it cannot fail. AC-FE-26 is still proven by the two tests above it | Delete it, or move the row check into a function and feed it a planted row | AC-FE-26 |
| CR-05 | S4-low (pre-existing pattern) | e2e/journey-budget.spec.ts:25-26 | [3] After the merge `git merge-base HEAD main` is HEAD, so the added-image guard sees only untracked files; the previous version did the same | When the next item touches it, diff against the `ref` recorded in merge-base-js-*.json | AC-FE-12 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `feat/WI-20261222-01-int` @ `3142dbc` | code | reviewed, not edited |

### Checks run
Throwaway vitest ran on a `git archive` copy in the session scratchpad (removed afterwards); nothing was written to the worktree.

| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: [1a] Normal draws or colours differently after the nine colours moved to scene.ts | read scene.ts SCENERY_COLORS against the removed COLOR literals; themes.test.ts AC-FE-04 | 0 | held: all nine hex values identical and tested against COLOR |
| break-it: [1a] the hash check passes on a blank (cleared) buffer | read e2e/scene-hash.ts | 0 | held: needs at least 8 distinct colours per view and uses screenshots, not toDataURL |
| break-it: [1a] a Christmas colour uses the reserved #FFD23F | read themes.ts; decor.test.ts AC-FE-06 | 0 | held: flower is #E8404A, no own colour is #FFD23F |
| break-it: [1b] options.set({ theme: 'x' \| '' \| null \| undefined }) or a set while locked changes the theme | read options.ts set() and options.test.ts | 0 | held: non-string or unlisted refused, locked ignored |
| break-it: [1b] a language switch resets the picker to the first option | read setup.ts setLang | 0 | held: options rebuilt, then value restored from ctx.options |
| break-it: [1b] theme pick before the roster or arena exists, or with no WebGL, is lost or crashes | read shell.ts applyTheme and boot path | 0 | held: returns without arena; boot calls applyTheme with the stored pick |
| break-it: [1c] a pick while index.json is still pending lets the old load write strips | throwaway vitest (switch before index resolves) | 0 | held: nothing stored, no strip requested |
| break-it: [1c] the same theme picked twice restarts or clears the load | read setArtTheme, arena.setTheme, applyTheme; assets.test.ts AC-FE-03 b | 0 | held: all three return early |
| break-it: [1c] residency.reset leaves a sprite drawing a removed texture, or a found runner keeps its 1.0x strip from the last theme | read residency.ts reset and pending, arena.ts frame loop | 0 | held: reset removes @1 keys too; Phaser steps only while active, after every pool sprite is re-textured or hidden |
| break-it: [1c] the podium or find list shows the last theme's strip after a switch | grep of spriteUrl callers (podium.ts, overlay.ts); source.clear() | 0 | held: picker is on Setup only and spriteUrl follows the stored strips' folder |
| break-it: [1c] listed role with a 404 strip, or index.json that is not JSON | read assets.ts loadRole/listed; assets.test.ts AC-FE-03 a | 0 | held: whole normal set, then placeholder; bad index lists none (see CR-02) |
| break-it: [2a] the ring or finish line keeps Normal's colours, or Verification's line turns theme red | read arena.ts road, scenery-draw.ts finish line; scenery-draw.test.ts AC-FE-09 | 0 | held: road set in setTheme, line uses COLOR.signal |
| break-it: [2a] the cached palette of one theme is reused for another | read themed() | 0 | held: WeakMap keyed by the Theme object, PAL assigned at the top of every draw |
| break-it: [2a] the harness `?theme=` with an unknown id races with a half-set theme | read harness.ts | 0 | held: stops with a status before preload |
| break-it: [2b] a snow cap leaves its fill colour on the next shape (blends and finish included) | throwaway vitest: 401 camera centres, snowCaps on against off with snow-colour fills removed | 0 | held: identical fill sequences at every centre |
| break-it: [2b] snow moves under reduced motion, or jumps wrongly when it is toggled mid-race | read decor.ts flakes and arena.ts reducedMotion.matches; decor.test.ts AC-FE-07 | 0 | held: read every frame, phase fixed at 0 while on |
| break-it: [2b] 200 runners with snow drop under the frame gate | FE-4 envelope AC-FE-13 row (headed, GPU) | 0 | held: median 120.5 fps, 1% low 106.4 fps |
| break-it: [3] the theme reaches the engine or the deal | read seam.test.ts, journey-fairness AC-FE-11 a; grep of confirmSetup | 0 | held: no import or argument; e2e compares calls, hashes, places |
| break-it: [3] the rim rule overrides the find list's selected or focus indicator | read arena.css :303-306, :728-732, :783 | 0 | held: selection is an inset box-shadow, focus outline is on the input and Follow button |
| break-it: [3] the followed ring or posts change under Normal after the refactor | read draw.ts drawRing and scenery-draw.ts tagRim branches | 0 | held: with rim off the same three ellipses and post rect as before |
| break-it: [4a] hat rig below 0.90 or NaN, or a second hat, is accepted | hat_rig.py --rig-scale nan; hat_rig.py on an already hatted rig | 0 | held: both refused with an error |
| break-it: [4a] code_pack leaves a half-written set when the source rig or sheet is missing | read code_pack.pack_role | 0 | held: stage removed on any exception, --theme without --source-rig refused |
| break-it: [4a] a gate row lists ids that do not add up to the placed sets | theme_gates.py --check with the working handoff.md | 0 | held: PASS (the committed handoff.md fails, CR-01) |
| break-it: [4b] index.json lists an id with no folder, repeats one, or misses a roster role | python set comparison of index.json, folders and role-roster-195.json | 0 | held: 195 entries, 195 unique, equal to folders and roster |
| break-it: [4b] theme_contact on an empty or missing set folder writes a misleading sheet | theme_contact.py on a missing folder | 0 | held: errors "no role folders" |
| break-it: [4b] a theme strip path breaks under the Pages sub-path | read stripUrl and listed (BASE_URL prefix) | 0 | held: relative to BASE_URL like the normal strips |
| break-it: [4c] theme_gates passes on an unreadable index.json or a malformed gate row | read check() and gate_rows | 0 | held: bad index is an error; a skipped row leaves its ids "not listed in gates.md" |
| break-it: [4c] --expect passes with zero sets | read expect(); self-test case | 0 | held: fails when no role of the kind is present |
| break-it: [4c] a rig with no or non-numeric data-rig-scale passes --check-hats | read hat_report/check_hats | 0 | held: None and nan both fail the range test |

### Acceptance criteria status
None

### Assumptions
- Lane exit codes are taken from FE-4.md; the suite was not re-run.
- AC-FE-16: the only full e2e run had 5 app-qa timeouts under load, re-run alone 13/13 (lane's record). Not judged as a code finding.

### Open questions
- None

### Handoff notes for next lane
- CR-01 matters at merge time: handoff.md must go in with the merge.
- The int worktree holds untracked `e2e/qa-theme-*.ts` files (not part of `3142dbc`, not reviewed).
