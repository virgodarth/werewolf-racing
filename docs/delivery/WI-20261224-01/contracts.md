# WI-20261224-01: contracts between the build groups

Written by T-FE-02 at the end of wave 0; the race part was brought up to date when the groups were joined (T-FE-16). Each group writes only its own files. A signature marked **exists** is in the branch now; change it only after telling the groups that call it. A signature marked **to write** is an agreed name whose body its owner writes.

| Group | Tasks | Owns |
|---|---|---|
| Drawings | T-FE-03 to T-FE-06 | `public/art/**` pictures and records, `anim/parts.json`, `tools/art/` |
| Race | T-FE-07 to T-FE-09 | `src/arena/**`, `src/styles/arena.css`, `bg/s1/anchors.json` |
| Scenes | T-FE-10 to T-FE-12 | `src/app/scene.ts`, `shell.ts`, `context.ts`, `screens/backdrop.ts`, `screens/arena.ts`, `screens/rules.ts`, `screens/results.ts`, `screens/cancelled.ts`, `src/styles/glass.css` |
| Podium and Setup | T-FE-13, T-FE-14 | `screens/podium.ts`, `screens/stand.ts`, `screens/dress.ts`, `screens/setup.ts`, `strings.ts`, `src/styles/stand.css`, `src/styles/app.css` |
| Tests | T-FE-15 | `e2e/**` |

`src/styles/themes.ts`, `src/arena/burst.ts`, `src/app/options.ts` and `suite-gate.md` belong to no group. If one must change, tell the lead.

## Theme data: `src/styles/themes.ts` (exists)

| Export | What it gives | Who reads it |
|---|---|---|
| `SUITE_KEYS` | the 16 switch names | tests |
| `suiteOn(theme, key): boolean` | whether a part is on, with the switch it needs (`fireworksAll` and `nightRace` need `skyTint`; `glassPanels` and `sceneMotion` need `screenBackground`) | everyone. Never read `theme.parts[key]` directly for these 16 |
| `theme.suiteCut`, `theme.screenCut` | the cut steps applied, listed on the fields | race; scenes |
| `theme.scenes: ScreenScene[]` | `id` (`street`, `porch`, `river`), `edge` colours, `podium` and `results` fireworks with their start times | scenes |
| `theme.stands: VictoryStand[]` | `id`, `plaque` colour for places 2 and 3, `bursts` by scene id where the stand changes the podium's fireworks | scenes, Podium |
| `theme.suite: SuiteColors \| null` | night, night rim, burst pairs, cakes, mai, đào, cloth, lantern glow. Gold and the dusk rose stay in `theme.ornament` | race, scenes |
| `theme.wording` | the five Tết labels; the shell already puts them on Setup, Podium and Results | Podium and Setup |

- Podium fireworks: `stand?.bursts?.[scene.id] ?? scene.podium`. With no scene (plain dark blue), use the first scene of the list for the places.
- All 16 switches are on now and pending in `suite-gate.md`, so every group sees its part. `?parts=-name,-name` turns parts off.
- The design's mai yellow `#F9B944` is CIEDE2000 8.6 from the signal yellow, under the limit of 10. `suite.mai` has the `#F9B240` that the drawings use instead.
- No code outside `themes.ts` and tests names a theme (R-026). Scene and stand ids are data, so they may appear.

## Fireworks: `src/arena/burst.ts` (exists)

| Export | In | Out |
|---|---|---|
| `burstDots(r, pair, core)` | radius; `suite.bursts[i % 3]`; `suite.burstCore` | squares `{x, y, size, colour}` from the centre, in whole px. Pure: draw once into a picture or texture and keep it |
| `burstStage(s)` | seconds since the burst began | `{scale, alpha, fall}`, or null when it is over |
| `OPEN`, `BURST_LIFE` | | the still form; 1.8 s |

In the ring stage, draw `burstDots(Math.round(r * 0.6), …)`. Callers: `sky-show.ts` (race) and `backdrop.ts` (scenes).

## Race

### The arena handle: `src/arena/arena.ts`

| Call | State | Notes |
|---|---|---|
| `setNight(on: boolean): void` | exists | The host's option as it is. The arena draws night only while `suiteOn(theme, 'nightRace')`. It must survive `setTheme` and a new race |
| `arenaTrace(handle).suite: SuiteTrace` | exists | The tests group reads it as `window.__arenaTest.trace().suite` |
| `data-night` on `.ar-root` | exists | `on` while Night race is drawn, `full` once the drawn weight reaches 1, else absent. `arena.css` sets the rim from it; TC-08 reads it in the app |

Test page: `arena.html?…&night=1` calls `setNight(true)` (exists). `only=` and `off=` take the 16 names too.

### Modules (exist; called only by the race group's own files)

| File | Exports | Rules |
|---|---|---|
| `sky.ts` | `nightStart(clockSeconds): number`; `tintTarget(center, clockSeconds, night): {dusk, night}`; `class SkyTint { step(dtMs, target): {dusk, night}; reset() }`; `nightTrack(theme, w)`: the track's inks and rim, or null | See "Night" |
| `sky-show.ts` | `class RaceShow { step(view, scroll, phaseMs, still, theme, trees); leave(ms, room); reset() }`: the race's bursts, and their 0.3 s fade when the finale begins; `finaleAt(ms, still, finishX, cut)`: bursts and pieces or null; `finishWait(finaleStartedMs, skipped): number`; `paintSheet` and the frame numbers of its sheet | At most 8 bursts are drawn, the fading ones included. The wait is 1,500 ms, or to the end of a running 4,000 ms finale. `FinishDirector` in `animation.ts` takes it |
| `passes.ts` | `passStarts(clockSeconds): {atMs, kind}[]`; `passAt(elapsedMs, clockSeconds, still): {kind, x, frame} \| null`; `passItems(pass, elapsedMs)`: its pictures | Times of requirements §4d; kinds are the `parts.json` keys |
| `props.ts` | `propsInView(anchors, mid, near, scroll, cut): {list, kind, frame, x, y}[]` | At most 14 on a screen |

**Night (final in the design spec).** One weight w rises in a straight line from 0 at the start position to 1 at 60% of the course. The start is **28% on the 30 s clock and 40% on every other clock**. Dusk fades out as 1 − w. Full strengths: far 0.65, mid, fence, near and what stands in them 0.30, track 0.40. No drawn alpha moves faster than 0.10 a second.

### Prop places: `bg/s1/anchors.json` (exists, final)

New keys: `skyLine` 106, `stall` (6), `decor` (5: `treeMai`, `treeDao`, `cauDoi`, `phao`), `drum` (1) in the **mid** tile, `nearProp` (6) in the **near** tile. `x` is the centre, `y` the feet, `kind` the cell's name below. Depths: stalls, then décor and drum at −6.55; near props at 12.1. `placed()` in `market.ts` needs a pad of 102 for stalls and 52 for décor. The drum is drawn once, at the start line.

### Loading

- `anim/parts.json` has three new keys, so `layers.sheet('dragon' | 'skyLanterns' | 'kites')` answers today. Nothing draws them.
- `props/*.webp` is not in `parts.json`. T-FE-09 adds its loading to `layers.ts`.
- `layers.failed()` raises the scenery notice on Setup. A failed new file must not (AC-FE-19), so T-FE-09 must keep these files, the three new `parts.json` keys included, out of it.

## Pictures (the real drawings, merged from 28b52b3a)

Lossless WebP; each folder has its `provenance.json`. Virgo has not approved them yet: that is the suite gate.

"Unit" is 2 stage px. Draw all of them without smoothing.

| File under the theme's folder | Size | Cells or rows |
|---|---|---|
| `props/stalls.webp` | 936 × 132 | 3 cells of 312: `pair`, `feast`, `garden` |
| `props/near.webp` | 432 × 54 | 4 cells of 108: `tet`, `chung`, `mai`, `dao` |
| `props/decor.webp` | 648 × 162 | 4 cells of 162: `treeMai`, `treeDao`, `cauDoi`, `phao` |
| `props/drum.webp` | 144 × 102 | 1 |
| `anim/dragon.webp` | 3480 × 75 | 8 frames of 435, stage y 50 to 100 |
| `anim/sky-lantern.webp` | 108 × 54 | 2 sizes, cells of 54, glow centred |
| `anim/kite.webp` | 384 × 90 | 4 cells of 96; the kite's centre at stage px (32, 16) of the cell |
| `ui/setup.webp` | 1920 × 1080 | the whole Setup stage |
| `ui/screens.webp` | 640 × 450 | 3 rows of 150, each units y 0 to 150: Podium branches, Podium lanterns, Results header |
| `bg/screens/{street,porch,river}-wide.webp` | 800 × 360 units | stage at x 80. `street` is 800 × 720: sky above, street below |
| `bg/screens/{street,porch,river}-tall.webp` | 640 × 1386 units | stage at y 513. `street` is 640 × 2772, the same way |
| `bg/screens/stalls.webp` | 640 × 1200 | 8 rows of 150, each units y 210 to 360: rules, cancelled, podium, results on tables, then the same four on boats for `river` |
| `bg/screens/parts.webp` | 480 × 60 | 8 cells of 60: hanging lantern radius 6 and 7 (hook at 30, 4); floating lantern 1 mai, 1 đào, 1.1 mai, 1.1 đào, 1.3 mai, 1.4 mai (centre at 30, 24). Hanging lanterns have no glow: code draws it |
| `stands/<id>.webp` | 640 × 810 units | 3 rows of 270 units from the stage's top, drawn in this order: left step, right step, centre with its back. `dinh` is 1920 × 2430, 3 px a unit |

`props/` and `anim/` are 1.5 px a stage px, like the shipped `anim/` files. A prop's feet are at its cell's centre x, 2 stage px above the cell's bottom. Stands: `lacquer`, `banhchung`, `dinh` in `themes/newyear/`, `porch` in `themes/christmas/`, `plain` in `sprites/`.

## Screens

### `src/app/context.ts` (exists)

| Field | Set by | Read by |
|---|---|---|
| `ctx.theme: Theme` | the shell on each theme pick; `?parts=` applied | every screen |
| `ctx.look: Look` = `{scene, stand}`, each may be null | the shell, from `pickLook` | backdrop, stand, dress. Read it in `show()`, never keep it: it changes with each race |
| `ctx.options.get().nightRace` | the Setup switch | Setup, shell |
| `ctx.act.pickNight()` | - | Setup calls it after `ctx.options.set({ nightRace })`; the shell hands the option to `arena.setNight` |

Still to do in `shell.ts` (T-FE-10): call `arena.setNight` on each theme pick and new race, pick a new look at New race and Race again, and tell Rules and Cancelled about a theme pick. `applyTheme` runs twice at opening, so a second run of the same theme must keep its look.

### `src/app/scene.ts` (exists; T-FE-10 completes it)

| Export | Notes |
|---|---|
| `pickLook(theme, prev): Look` | Gives the first of each list today. T-FE-10 makes the two random picks, adds the random source as a third argument, and reads `?scene=` and `?stand=` |
| `sceneUrl(theme, scene, 'wide' \| 'tall')`, `standUrl(theme, stand)`, `sheetUrl(theme, sheet)` | the only places that build these addresses |
| `picture(src): Promise<HTMLImageElement \| null>` | decoded once and kept; null when it fails, with no message |

After an `await picture(…)`, check that the theme and look are still the same: a late picture must not show under another theme.

### `src/app/screens/backdrop.ts` (exists, draws nothing; T-FE-11 fills it in)

`createBackdrop(kind, root, stage, ctx, onStill?): Backdrop`, with `still`, `show()`, `hide()`, `setTheme()` and `setLang(strings, lang)`.

- Callers: `rules.ts`, `results.ts` and `cancelled.ts` (scenes), `podium.ts` (Podium).
- It draws the scene, the moving parts, the screen fireworks, and the stalls of Rules and Cancelled, on one canvas as the stage's first child. It also puts in the still switch (`data-testid="still-toggle"`), on the Podium also when only `victoryStand` is on.
- `still` is true under reduced motion or Cảnh tĩnh. `podium.ts` reads it for poses and confetti, and stops or restarts them in `onStill`.
- Time comes from the `requestAnimationFrame` argument only, so a test can step it with Playwright's `page.clock`.
- Canvas: `data-testid="backdrop"`, `data-scene` with the scene's id once its picture shows, absent on plain dark blue.

### Order inside a stage

1. backdrop canvas
2. décor layer (`dress.ts`)
3. halo and stand
4. confetti
5. runners
6. glass panels
7. text and controls

Nothing between 1 and 6 may start a stacking context (no `z-index` with a position, `opacity`, `transform` or `filter` on a shared parent), or the glass stops blending with the scene.

### `src/styles/glass.css` (to write, T-FE-12)

| Class or attribute | On | Meaning |
|---|---|---|
| `data-scene-on` | the screen's `section` | a scene picture shows. Set by the backdrop. Without it the panels look as today |
| `data-glass` | the screen's `section` | `suiteOn(theme, 'glassPanels')`. With `data-scene-on` but without it, panels are solid `#241B5E` with white text |
| `.glass` | an empty `aria-hidden` element behind a panel's content | the multiply layer, `#736E9E` |
| `.glass-edge` | its sibling | the white border and inner top line |
| `.on-glass` | the panel's content | white text |

Outline buttons and the still switch get their glass from `[data-scene-on][data-glass] .btn-outline`, so `podium.ts` adds nothing for them. `glass.css` holds the glass colours itself, because its test reads the real CSS.

### `src/app/screens/dress.ts` (signature exists; T-FE-14 draws the Tết décor)

`dress(host, kind, theme, lang, scene = null)`. `results.ts` and `podium.ts` pass `ctx.look.scene`, and call it again in `show()`, because the scene changes with each race. Podium and Results stalls come from `bg/screens/stalls.webp`: row 2 or 3, or 6 or 7 when the scene is `river`. Rows count from 0.

### `src/app/screens/stand.ts` (to write, T-FE-13; called by `podium.ts` only)

`FIGURES`: the three figure boxes as data (`place`, `cx`, `feetY`, `size`), which WI-20261225-03 reads. `createStand(stage, ctx)`: shows the drawing, halo and plaques of `ctx.look.stand`, or reports that the blocks must stay. `animate` in `podium.ts` keeps its name and inputs.

### What the tests look for

| `data-testid` | Element | Owner |
|---|---|---|
| `backdrop`, `still-toggle` | above | scenes |
| `stand` | the stand's canvas, with `data-stand` = its id | Podium |
| `podium-place` with `data-place` | each step's text, on the stand as on the blocks | Podium (exists) |
| `victory-pose`, `idle-pose-2`, `idle-pose-3` | the three figures, with `data-clip` and `data-frame` | Podium (`victory-pose` exists) |
| `confetti-piece` | each piece | Podium (exists) |
| `screen-decor` | the décor layer | Podium (exists) |
| `night-toggle` | the Đua đêm switch, `role="switch"`; its label is the string key `night_race`: "Đua đêm" / "Night race" | Setup |
