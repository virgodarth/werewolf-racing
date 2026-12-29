# New theme checklist

How to make a new theme for MA SÓI RACE, taken from the two that exist: **Christmas** and **Happy New Year** (Tết).

**Version 2, 27 December 2026; corrected 29 December in Part 0, the "Needs" note in Part 2, C6, and steps F and G.** Audited against `main` at `a647a12f`: a made-up third theme was added in a throwaway copy by following version 1, and an independent reader checked the facts. [What the audit found](#audit-record) is at the end.

**How to use it:** copy this file for your theme. Fill in Part 1, choose in Part 2, then do Part 3 in order. **V** is Virgo, **C** is Claude. Tick a task only when its "done" is true.

**The rule above all others:** a theme changes looks only. It never changes speed, odds, places or the winner.

## Part 0. What checks a new theme by itself

Built once in [WI-20261227-02](delivery/WI-20261227-02/solution-brief.md). Every theme in the list is now checked for:

| Fault | Caught by |
|---|---|
| A colour too close to the leader's yellow; name tags hard to read on the track or décor colours | `pnpm test` |
| A part switched on without the colours or files it needs, such as background scenes without `suite` | `pnpm test` |
| A picture or list missing from the theme's folder | `pnpm test` |
| A part or stand that is on without **V**'s approval | `pnpm test` |
| Runner art that isn't listed, isn't approved or is too large | `.venv-art/bin/python tools/art/theme_gates.py --theme <id> --check` |
| An error in a whole race, an unfair result, flashing on the Podium, leftovers after switching themes | `pnpm e2e` |

For your own eyes, `.venv-art/bin/python tools/art/theme_contact.py --theme <id>` makes one picture with every themed runner beside its Normal look. Like the gate check, it needs runner pictures and `gates.md` (C6).

**Not checked by itself:** speed, flashing in the race and with every scene and stand, the colours inside painted scenery and stands, and how it looks. Steps F, G and Part 5 cover those.

**Still to build, task P5:** the blend between two different painted settings. Only a theme with a second painted setting needs it, and it must be done after Step B and before Step D.

- [ ] P5 **C** Fix that blend, if your theme needs it.

## Part 1. Theme brief (fill in first)

| Question | Christmas | Happy New Year | Your theme |
|---|---|---|---|
| Id, used in code and folders | `christmas` | `newyear` | |
| Name, EN / VI | Christmas / Giáng Sinh | Happy New Year / Chúc Mừng Năm Mới | |
| Greeting, EN / VI | Merry Christmas / Giáng Sinh an lành | Happy New Year / Chúc Mừng Năm Mới | |
| Default dates | 1 to 26 December | 27 December to Rằm tháng Giêng (20 February 2027) | |
| The place, in one sentence | A snowy Vietnamese village at night | A Tết market street at sunset | |
| Main colours (4 to 6) | Navy, snow white, pine green, red | Terracotta track, gold, red, peach, ivory | |
| 5 to 10 signs people know at once | Santa, sleigh, reindeer, fir, star, snowman, presents | Hoa mai, hoa đào, bánh chưng, bánh tét, lì xì, lân, câu đối | |
| What runners wear | 75 outfits, 120 Santa hats | 195 Tết outfits; 15 leaders ride a lân or a kiệu | |
| Which runners | Pixel characters | Pixel characters | Pixel or chibi? |
| The big moment | Sleigh crossing the sky | Fireworks finale at the finish arch | |
| Things to avoid (culture, rights, taste) | | Lit firecrackers: the strings are drawn unlit | |
| How pictures are made | Drawn by code | Drawn by code | |
| Release date you need | | | |

- [ ] **V** Fill in the table. *Done:* no empty cell in your column.
- [ ] **V** Collect 2 to 5 reference pictures. They set the style only: nothing is traced, copied or shipped.
- [ ] **V** Give the exact first and last day. If two themes' dates overlap, the one listed first in `themes.ts` wins.
- [ ] **V** For a lunar festival, give the dates **for each year**. The game's dates are fixed month and day. The only moving date it knows is the end of Tết, so another lunar festival needs new date code, or an edit and a release every year.
- [ ] **C** Check that the id and names are not ordinary code words. An id like `sea` fails a test, because it is part of "search".

## Part 2. Choose the size and the parts

### Three sizes

| Size | What you get | New code in the game |
|---|---|---|
| **S. Words and colours** | Scenery, track and tag colours, name, dates, greeting, five labels. Runners keep their Normal look | None |
| **M. Dressed** | S, plus outfits or a shared item for runners, a victory stand, your own décor on the screens | Some |
| **L. Full world** | M, plus painted scenery, moving scenery, sky events, props, night, fireworks, a finale, background scenes | A lot |

**Start with S or M and release it. Add L parts later, each with its own switch.** Both themes grew this way: Christmas in two steps, New Year in three.

### Menu of parts

**Reuse** says what a new theme can change today:
- **Data:** fill in the theme's entry in `themes.ts`.
- **Colours only:** Data, but the shapes stay what they were, Christmas or Tết.
- **Art:** draw new files with the same names, sizes and cells.
- **Code:** new shapes or behaviour must be programmed.

**Needs** names what must also be there. `ornament` and `suite` are two blocks of colours in the theme's entry; "painted" means painted scenery. **`suite` always needs `ornament` too**, with everything `ornament` brings.

| Part | Xmas | Tết | Reuse | Needs | Yours? |
|---|---|---|---|---|---|
| **Runners** | | | | | |
| Outfit or item for each role | yes | yes | Art | | |
| `celebrate` clip on the Podium | no | yes | Art | `ornament` | |
| Leaders ride something; small animals | no | yes | Art; New Year's drawing tools (`kit_batch.py`) need extending | | |
| **Race scenery** | | | | | |
| Colours of sky, ground, props, fence, track | yes | track | Data | | |
| Falling snow, dressed finish arch | yes | no | Colours only | `decorColors` | |
| Snow caps, stars, firs, string lights | yes | no | Colours only; hidden behind painted scenery | `decorColors` | |
| Moon, bright star, lit windows (`eveSky`) | yes | no | Colours only; hidden behind painted scenery | `decorColors` | |
| Christmas props (`props`) | yes | no | Colours only: reindeer, snowmen, canes, presents | `decorColors` | |
| Painted scenery | no | 1 of 5 | Art for **one** setting, which must be `s1`; the others reuse it. A second one needs P5 | `ornament` | |
| Names of the five settings | no | yes | Data (`locNames`) | | |
| Track props (`tetProps`) | no | yes | Art in the Tết cells; other kinds are Code | `ornament`, `suite`, painted, places in `anchors.json` | |
| **Movement and events** | | | | | |
| Sleigh | yes | no | Colours only; hidden behind painted scenery | `decorColors` | |
| Dragon, paper lanterns, kites (`skyPass`) | no | yes | Art in the same cells; other kinds are Code | `ornament`, painted | |
| Lion dance behind the fence | no | yes | Art in the same cells | `ornament` | |
| Crowd, lanterns, sun and clouds | no | yes | Art | `ornament`, painted | |
| Petals; more petals | no | yes | Colours only | `ornament`; `suite` for more | |
| Dusk; "Night race" switch | no | yes | Data | `ornament`, `suite`, painted, `skyTint` | |
| Fireworks through the race | no | yes | Data | the same | |
| Burst at the first finish (`finishBurst`) | no | yes | Colours only: lì xì and petals | `ornament` | |
| Finale | no | yes | Colours only: cakes, lì xì, flowers | `suite` | |
| **Screens** | | | | | |
| Greeting on banners, arch and screens | yes | yes | Data | `decorColors` or `ornament` for the banner | |
| Five reworded labels, EN and VI | yes | yes | Data (`wording`) | | |
| Frame on the race panels; panels slide in (`uiIn`) | no | yes | Colours only: gold line, blossom corners | `ornament` | |
| Night village on Setup, Podium, Results | yes | no | Colours only: snowy roofs and a **Christmas tree** | `decorColors` | |
| Drawn décor on those screens | no | yes | Art | `suite`, no `decorColors` | |
| Background scenes, 1 of 3 at random | no | yes | Art and Data | **`suite`, or the Podium breaks** | |
| Scene movement | no | yes | Only for scenes named `street`, `porch` or `river`, in the same places; others are Code | background scenes | |
| Screen fireworks | no | yes | Data | **`suite`, or the Podium breaks** | |
| Clear glass panels | no | yes | Data | background scenes | |
| Victory stand | 1 | 3 | Art and Data (`stands`); places of runners and text are fixed | | |
| **Sound** | | | | | |
| Race music | shared | shared | Add an `.mp3`, at most 4 MiB, to `public/music/`. It shows under **every** theme and becomes public. **V** must own it or hold its licence | | |

- [ ] **V** Mark each part yes, later or no.
- [ ] **C** Turn the choice into written requirements, reviewed by someone who didn't write them. *Done:* **V** accepts them.

> **Before you say yes to `ornament`:** it also switches on the painted-scenery loader, the lower horizon, the "Cảnh tĩnh" button and the panel frames with blossom corners. Christmas doesn't use it; New Year does.

## Part 3. Tasks, in order

### Step A. Design and plan (no code yet)

- [ ] A1 **C** Draw three directions **over real screenshots of the game**, each mid-race, at the finish, on the Podium and on Setup, next to today's look.
- [ ] A2 **V** Pick one, or mix them. Say what you don't like as well.
- [ ] A3 **C** Write the colour list. Nothing may look close to the yellow `#FFD23F` (CIEDE2000 distance 10 or more): it marks the leader and active buttons.
- [ ] A4 **C** Write all words in EN and VI. *Done:* **V** has read every word, accents included.
- [ ] A5 **C** List what each of the 195 roles wears, and the difficult ones.
- [ ] A6 **C** Write the Solution Brief from the picked design: tasks, tests, limits, dates, and how to undo it.
- [ ] A7 **V** Accept the Brief in chat. **Nothing is built before this, the pilot included.**

### Step B. Record today's look

- [ ] B1 **C** Start a branch from the current `main`. `main` stays releasable.
- [ ] B2 **C** Record every existing theme in a **new** records folder, EN and VI: Setup, Podium, Results, race panels and seven race views. *Done:* two takes agree exactly.
- [ ] B3 **C** Record the size of the code (JavaScript and CSS) there too.

### Step C. Runners (skip for size S)

- [ ] C1 **C** Draw a **pilot of 8 to 12 roles**: one human, one with a hat, one with long hair, one wolf, one with horns, one white, one black, one small, one leader.
- [ ] C2 **V** Approve the pilot, large and at race size, standing and moving.
- [ ] C3 **C** Draw the rest in boards of 30 to 50, original beside new.
- [ ] C4 **C** Run the art checks, then have someone who didn't draw them look at every frame. *Done:* a list of every known fault.
- [ ] C5 **V** Approve each board, with that list in front of you, or name the ids to change.
- [ ] C6 **C** Write **V**'s exact words in `docs/discovery/werewolf-chase/handoff.md`, then the same words in `art/themes/<id>/gates.md` with the approved ids and the size limit. *Done:* the gate check in Part 0 passes. It refuses a theme with no runner pictures at all, so skip it for size S.
- [ ] C7 **C** Put approved roles in `public/art/themes/<id>/<role>/` and list them in `index.json`. A role that isn't listed keeps its Normal look, so you can release with part of the roles.
- [ ] C8 **C** If you use `celebrate`: those clips need their own approval row, and `celebrate.json` lists exactly the roles in those rows. The gate check compares them.

Files for each role: `idle`, `run`, `victory` and `defeat` as `.webp`, plus `provenance.json`, which says how the pictures were made. No publisher art is copied, and no text calls a role official.

### Step D. Theme entry and scenery

- [ ] D1 **C** Add the entry to `THEMES` in `src/styles/themes.ts`, with every field **present**. What you don't use stays empty: `null` for `ornament`, `suite`, `decorColors`, `locNames`, `sceneryNotice`, `greeting` and `wording`; `0` for the three cut steps; `[]` for `scenes` and `stands`; `false` for switches.
- [ ] D2 **C** Set `windows`, the default dates. *Done:* the right theme opens on the day before, the first day, the last day and the day after.
- [ ] D3 **C** Add the files the game always asks for (table below), even when they list nothing.
- [ ] D4 **C** If you use `ornament`, write your own `sceneryNotice` in EN and VI. A copy of New Year's talks about Tết.
- [ ] D5 **C** Every part you use has a switch. Reuse the existing name where there is one. A new switch is added to all themes, off in the others.
- [ ] D6 **C** Name the theme in no other shipped file in `src/`, comments included (rule R-026). Tests may.
- [ ] D7 **C** Build the scenery, props and events. They may read the race clock but never affect the race.
- [ ] D8 **C** Every missing picture has a fallback, and the race never waits for one.

| File in `public/art/themes/<id>/` | Needed when | Empty version |
|---|---|---|
| `index.json` | **always, also for size S** | `[]` |
| `bg/index.json`, `celebrate.json` | `ornament` is used | `[]` |
| `anim/parts.json` | `ornament` is used | `{}` |
| `props/stalls.webp`, `decor.webp`, `near.webp`, `drum.webp` | `ornament` and `suite` are both used, even with `tetProps` off | none: draw them |

Without `index.json`, the host sees a red "could not load" message on Setup.

### Step E. Screens

- [ ] E1 **C** Setup: title, greeting, décor and labels. Nothing covers a control.
- [ ] E2 **C** Race: greeting banners, name tags, Top 10 and the lead message.
- [ ] E3 **C** Podium with 3, 2 and 1 finishers; Results; Rules; Cancelled.
- [ ] E4 **C** Every screen at 1920 × 1080 and 375 × 812, EN and VI: nothing cut off, no sideways scroll, every button reachable and named differently, no contrast faults.
- [ ] E5 **C** Everything moving stops with "reduce motion", and with "Cảnh tĩnh" where the theme has it. Without that button, second and third on the Podium stop within 5 seconds.

### Step F. Tests, on a local build only

- [ ] F1 **C** Update the three lists of themes: `src/styles/themes.test.ts` (list and dates), `src/app/options.test.ts` and `e2e/app-setup.spec.ts`. In `e2e/journey-budget.spec.ts`, point `BASE` at the size record from B3. The tests in Part 0 then cover the new theme. Two things are still done by hand: the approvals (G3) and the gate check (C6).
- [ ] F2 **C** `pnpm typecheck` and `pnpm build` pass. `pnpm test` fails only on approvals still missing from `parts-gate.md`, which G3 adds; every other test passes.
- [ ] F3 **C** One full `pnpm e2e` run passes, with nothing else running (rule R-022). If not, **V** agrees to a named shorter set, and everything left out is listed as **not tested** in the merge question.
- [ ] F4 **C** Same winners, order and times with every part on and off, for 10 seeds.
- [ ] F5 **C** The other themes equal Step B, pixel for pixel.
- [ ] F6 **C** Flash scan of the finish, finale, night, every sky event and the Podium, compared with the same race with the new parts off. *Done:* the new parts add nothing over the limit, or **V** has seen the number and decided. The limit is "Flashing" in Part 4. Today's live race already exceeds the limit in places near the finish arch.
- [ ] F7 **C** Speed: 200 names, 60 seconds, everything on, three races, plus Podium and Results. The Mac is left alone. *Done:* "Speed" in Part 4 is met.
- [ ] F8 **C** Watch one whole race yourself, from Setup to Results, with 200 names. F3 already checks it for errors and failed files; this is for faults only an eye sees.
- [ ] F9 **C** One picture of each kind blocked on purpose: the race still runs.
- [ ] F10 **C** A code review and a design review by someone who didn't build it.

### Step G. Your look check

- [ ] G1 **C** Prepare pictures, short films and a **preview you can play**. Add the **approval list**: every part, scenery switch and stand that is on, one line each. Scenery switches are the drawn extras such as falling snow, snow caps, firs and string lights.
- [ ] G2 **V** Answer each line of the approval list: approve, change or leave off. Part 5 says what to look for.
- [ ] G3 **C** Record the exact words in `handoff.md`, between double quotes, and in `art/themes/<id>/parts-gate.md`: one row for every line **V** approved. The file is needed even when nothing is on. [README.md](../README.md#themes), "Add a theme", shows the row. *Done:* `pnpm test` passes. A part without **V**'s yes ships switched off.

### Step H. Merge and release

- [ ] H1 **C** Update `README.md` and `art/README.md` on the branch, so they go out with the same release.
- [ ] H2 **C** Run the final tests on the **exact last version**. After any later fix, run them again.
- [ ] H3 **C** Rehearse the undo (`git revert -m 1` of the merge) in a copy. *Done:* the files equal today's live version, and the steps are written down.
- [ ] H4 **V** Say yes to the merge. It changes `main` on the Mac only.
- [ ] H5 **C** Start the final build on the Mac with `pnpm build` and `pnpm exec vite preview --host`, and give **V** the network address.
- [ ] H6 **V** Open that address on the **event computer**, on the same Wi-Fi, with the projector. Race once: smooth, names readable from the back, bright enough.
- [ ] H7 **V** Say yes to the release. This is a separate yes: **every push of `main` goes live at once.**
- [ ] H8 **C** After the push, read only the deployment status. No tests on the live site.
- [ ] H9 **V** Open the live site yourself.

**If something goes wrong at an event:** pick Normal on Setup. That needs no release.

## Part 4. Limits to stay inside

These are the numbers the last themes were held to. The Brief may set others.

| What | Limit |
|---|---|
| First download | 15 MB |
| Picture memory for painted scenery | 64 MB |
| One role's four race strips | 15,000 B; `celebrate` 4,000 B |
| All role folders of a theme | 10,000,000 B (New Year); 7,100,000 B (Christmas, whole folder) |
| One painted layer | 4,096 px wide, 250,000 B |
| Layers and moving sheets together | 3,500,000 B |
| One victory stand | 30,000 B |
| Three background scenes together | 400,000 B |
| Added code, zipped | 10,240 B JavaScript (the Tết suite was allowed 15,360 B), 4,096 B CSS |
| Speed with 200 runners, this Mac | typical 55 frames per second or more; slowest 1% at 45 or more |
| Flashing | at most 3 flashes in any second, in any area of 341 × 256 px of a 1280 × 720 picture |
| Text contrast | 4.5 to 1 |
| Name tags against the scenery | 3 to 1, for the plate or its rim |

For comparison, the live game's WebP pictures: Christmas about 1.1 MB, New Year about 1.9 MB.

## Part 5. What to look at before you approve

### Runners
- [ ] Can you still tell who it is? Face, ears, horns, tail and main item stay visible.
- [ ] Are the eyes there **at race size**, in every movement? Shrunk riders lost theirs once.
- [ ] Do small items read correctly? A bánh chưng looked like a first-aid box, and a fan like a lump.
- [ ] Do white items on white clothes, and dark on dark, still show?
- [ ] Is every held item in a hand?
- [ ] Have you watched them **move**? Still pictures hide faults.

### Race
- [ ] Are all five lanes the same height?
- [ ] Can you read the name tags in front of every prop and at every brightness?
- [ ] Can you follow the leader within a second?
- [ ] Is there enough happening mid-race, not only at the finish?
- [ ] Do props stay off the track and away from the panels?
- [ ] Is nothing left of the theme it was copied from? Look for firs, blossoms, lì xì and the word Tết.

### Screens
- [ ] Do ordinary long names fit, such as "Nguyễn Thị Hồng Nhung"?
- [ ] Do marks under letters, as in "ợ" and "ị", stay clear of the line below?
- [ ] Is every painted word right, letter by letter?
- [ ] Do dark runners in second and third place stand out?
- [ ] Does it look right in English, in Vietnamese and on a phone-size window?
- [ ] After switching to another theme, is nothing left behind?

## Part 6. Lessons from the first two themes

| What happened | Do this next time |
|---|---|
| New requests arrived during the build | Put new ideas on a list for the next step once building starts |
| The first background didn't look like the reference picture | Show drawings over the real game before building |
| Faults already on record weren't mentioned when a board was approved | List every known fault above the question |
| Names of ordinary length broke the Podium; tests had only short and very long ones | Test with a real guest list |
| "Cảnh tĩnh" in one theme froze the Podium in another | Test switching themes after using every button |
| Tests failed because the Mac was busy | Run the speed and final tests with nothing else running |
| New Year first merged with 19 of 46 requirements unproven | Decide early which tests may be skipped, and list them |
| Themes were ready shortly before their dates | Aim to be live a week before the first event |

**Time, from the project's commits:** Christmas took about 3 days (22 to 24 December). New Year took about 4 (23 to 26 December), with several agents side by side and your answers the same day. Allow more if you paint the pictures yourself, and time to answer each picture check.

## Where things are

| What | Where |
|---|---|
| Theme list, colours, dates, words, switches | `src/styles/themes.ts` |
| Theme pictures | `public/art/themes/<id>/` |
| Drawing and checking art | [art/README.md](../art/README.md) |
| Themes, switches, test addresses, "Add a theme" | [README.md](../README.md#themes) |
| Project rules | [constraints.md](steering/constraints.md) |
| Why themes are data | [ADR-011](architecture/adr/ADR-011-themes-as-data-with-theme-art-folders.md) |
| Christmas plans | [WI-20261222-01](delivery/WI-20261222-01/solution-brief.md), [WI-20261223-01](delivery/WI-20261223-01/solution-brief.md) |
| New Year plans | [WI-20261223-02](delivery/WI-20261223-02/solution-brief.md), [WI-20261225-01](delivery/WI-20261225-01/solution-brief.md), [WI-20261224-01](delivery/WI-20261224-01/solution-brief.md) |
| Example of a look-check record | [suite-gate.md](delivery/WI-20261224-01/suite-gate.md) |

## Audit record

**Tried, 27 December 2026.** A made-up "Halloween" theme in a throwaway copy of `a647a12f`, on a local build:

| Try | Result |
|---|---|
| Size S, 200 names, 30 s, Setup to Podium | Works. Two unit tests fail until their theme list is updated |
| Default dates: day before, first, last, day after | Right |
| Without `index.json` | Red message on Setup. With `[]`: no message, no error |
| `decorColors` village reused | Shows a Christmas tree |
| Everything on, no pictures | The race runs and falls back; two messages on Setup, one of them about Tết |
| Background scenes without `suite` | Three errors on the way to the Podium |
| Version 2 followed again for size S, unit tests only | Typecheck passes; only the picker's list in `options.test.ts` still had to be updated |
| Track painted in the reserved yellow `#FFD23F` | **Not caught:** all 460 theme and arena unit tests pass. Fixed since: Part 0 |

**Not tried:** drawing real art for a third theme, the art tools with a third id, the browser suite, speed, flash safety, and the event computer. 
