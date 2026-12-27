# RV-code-1: independent code review, WI-20261224-01

**Reviewed:** `feat/WI-20261224-01` at 92ee3060 against `main` 399b8c46 (`src`, `e2e`, `tools/art`; no pictures or documents)
**Date:** 2026-12-26
**Verdict:** fix before merge. No S1. **2 open S2**, 3 S3, 5 S4. Both S2 fixes are one line each, plus a test.

Method: reading the code, four unit test files (33 tests, all pass), and a calculation of text widths from the fonts in `dist/`. No browser was started, so nothing here was seen on a screen.

## S2: wrong for users

### CR-01. Common Vietnamese names do not fit the plaque of second and third place

- **Where:** `src/app/screens/podium.ts:108` (`long` starts above 22 characters), `src/styles/stand.css` (25 px name), `src/app/screens/stand.ts:11-12` (plaque text area 288 x 76).
- **Trigger:** any theme, stand on, second or third place named "Nguyễn Thị Hồng Nhung" or "Nguyễn Thị Minh Hương" (21 characters), or the first of them in capitals.
- **What happens:** the name has 210 px. At 25 px these names are 218, 213 and 229 px wide, so they take two lines. Name, role and time then need 89 px in a 76 px box. The last 13 px, most of the time row, fall on the drawing. On the lacquer stand that is the gold and red border. This breaks NFR-206 (4.5:1, nothing clipped or overlapped): 17 to 21% of the pixels just under the plaque give white text less than 4.5:1, on all five stands.
- **Why no test caught it:** the stand tests use short names or 40 characters. 40 characters get the smaller font and need 80 px, about 4 px over, which is mostly empty line space. They check width and overlapping texts, never height.
- **Smallest fix:** `[...r.name].length > (r.place === 1 ? 22 : 18)`. Names of 19 to 22 characters then take one line at 20 px (60 px high). Add one 21-character name to the "read: stand" test and check that each place's `scrollHeight` is not above its `clientHeight`.

### CR-02. Cảnh tĩnh, switched on under New Year, freezes the Normal and Christmas Podium, which has no switch to undo it

- **Where:** `src/app/screens/backdrop.ts:122`: `still = () => ctx.still || ctx.reducedMotion()`, with no check of the theme. Used by `podium.ts:144, 148, 188, 201`.
- **Trigger:** New Year, press Cảnh tĩnh on any screen, New race, pick Normal or Christmas, race to the Podium.
- **What happens:** the winner and both others stand on frame 0 and the confetti hangs still. The switch is hidden under these themes, so the host must pick New Year again, or reload, to get the movement back. On `main` the race's switch never reached the Podium, so this is a regression in Normal and Christmas. FR-316 limits the switch to New Year. The arena already guards for it (`arena.ts`, `held = stillScenery && !!theme.ornament`).
- **Smallest fix:** `(ctx.still && !!ctx.theme.suite) || ctx.reducedMotion()`. Add a case to `backdrop.test.ts`: `ctx.still = true` under Normal gives `still === false`.

## S3: minor

### CR-03. In forced colours the Đua đêm switch looks the same on and off

- **Where:** `src/styles/app.css`, `.night-toggle i` and `i::before`.
- **Trigger:** Windows High Contrast, Setup, New Year.
- **What happens:** the knob is only a background colour, which the browser replaces with the page's own. An empty pill is left in both states. Screen readers are fine (`aria-checked`). The still switch also shows "on" by background only; that was already so in the race and is new on the four screens.
- **Smallest fix:** `@media (forced-colors: active) { .night-toggle i::before { forced-color-adjust: none; background: ButtonText; } }`, and a thicker border for `.still-btn[aria-checked='true']`.
- **Not confirmed in a browser.** It follows from the forced-colours rules.

### CR-04. One role name takes two lines on the plaque of second and third

- **Where:** `src/styles/stand.css`, `.podium-role`.
- **Trigger:** V060 "Người Tạo Bằng Chứng Ngoại Phạm" in second or third place, Vietnamese.
- **What happens:** 261 px in 210 px, so two lines: 80.5 px of 76 with a short name, 98 px with a 40-character name. It is the only one of the 195 roles, in either language, that is too wide.
- **Smallest fix:** a smaller role font on those two plaques when the role name is over 28 characters. Test it together with CR-01.

### CR-05. The test that all text shows on a stand does not check height

- **Where:** `e2e/tet-suite.spec.ts`, "read: the … stand with three, two and one places and 40-letter names: all of it shows".
- **What happens:** "all of it shows" is checked by `scrollWidth` only, so CR-01 and CR-04 pass it. This is the missing guard for both; the fix is in CR-01.

## S4: nits

| ID | Where | Trigger and effect | Smallest fix |
|---|---|---|---|
| CR-06 | `podium.ts:188` | Normal or Christmas Podium opened under reduced motion, which is then switched off on the device while the screen shows: the 5 s end was never set, so second and third loop without end (A-967) | Drop `&& !backdrop.still`; the end then counts from the clip's request in every case |
| CR-07 | `arena.ts`, `skipped` | Xem kết quả pressed in the very step in which the last runner crosses: `finishedCount` equals the field, so it does not count as a skip and the finale is waited for, up to 4 s. Very rare | Accept, or pass the shell's `skipStep` result |
| CR-08 | `arena.ts`, `finish.frame(...)` | The wait follows the finale's clock, not what is drawn. With the scenery files failed, or the camera on a runner far from the line, the room waits up to 4 s with little or nothing to see | Accept; it is only a wait |
| CR-09 | `stand.ts:22`, `podium.ts:209` | `piece()` returns `delay`, but `podium.ts` computes the delay again itself. The test checks the copy that nothing uses, so it cannot catch a change of the real one | Use `at.delay` in `podium.ts`, or remove the field |
| CR-10 | `backdrop.ts:66-79, 304`, `dress.ts:136` | Scene ids (`street`, `porch`, `river`) and cloud and ripple colours sit outside `themes.ts`. The contracts allow the ids, and no theme is named, so R-026 holds as written. A renamed scene would silently lose its lanterns or show stalls on water | Later: a `water` flag and the parts in the scene's own entry |

## What could be removed without losing a part

- The `delay` field (CR-09).
- `keptOut` in `market.ts`: a helper pulled out of `fireworks()` and still used only there. Undo that hunk.
- The comment on `MAX_PROPS` in `props.ts` says "over every list", but the code applies it to each list. The total of 14 holds because of the slots in `anchors.json` (`props.test.ts` proves it). Correct the comment.
- The cut steps (`suiteCut` 1 to 7, `screenCut` 1 and 2) run nowhere at 0. They are in the requirements (§4a), so keep them until the speed run; if it passes, they can go.

## Tried to break and could not

1. **Fairness.** No line changes in `src/engine/`. The look is drawn from its own `crypto` call in `scene.ts` and never meets the seed sequence. The arena still calls only `advance` and `snapshot`. The longer wait only delays `celebrationStarted`, after places are fixed.
2. **The end of the race.** Clock decides with nobody home: no finale, 1.5 s. Skip: 1.5 s. One runner, or all home together: the wait ends with the finale, at most 4 s. The finale's clock restarts with each race, and a stale one could only give 1.5 s.
3. **Late clips and pictures.** A clip after Race again, after New race or after the 5 s is dropped (`token`, `ends`). A scene or stand that arrives after the screen, race or theme changed is dropped too.
4. **Two loops, or loops that survive.** `backdrop.show()` always stops the last loop first; `hide()` cancels the frame, the resize observer and the canvases. The Podium cancels its frames. The five reduced-motion listeners are made once per page, not per race.
5. **Growth over 20 races.** The picture store has at most 6 scene files, 5 stands and the shared sheets. Race images come from fixed pools; burst drawings are cached by a few fixed keys.
6. **Theme picked on Setup while pictures load; two picks of one theme.** Each theme keeps its own look, so nothing of Tết reaches Normal, and going away and back gives the same scene.
7. **Language switched on the Podium.** Texts are rebuilt on their plaques, the poses go on, focus stays on the button, and the décor stays above the scene because of its layer, not its order.
8. **Stand file missing while the scene loads.** White text of today's blocks over all three scenes with their stalls: 0% of the pixels under 4.5:1.
9. **Names with HTML or right-to-left text.** Names go in by `textContent`, each in its own element, so markup shows as text and direction does not leak into the time. One and two finishers draw only their own steps.
10. **Normal and Christmas outside the Podium.** The new elements are hidden without a scene, no tint or track colour is applied, and only their own stand file is fetched. CR-02 is the one leak, and it is on the Podium.

## Old tests that changed

The changed checks in `theme-newyear.spec.ts` follow accepted requirements (fireworks from 5% of the course, three celebrations, new labels). One to know: in the moving race, the flash test compares with the same race without the suite, because today's race is already over the limit in many windows. It proves that the suite adds no window over the limit, not that the race is under it. The file says so itself.

## Not checked

Anything that needs a browser: real rendering, axe, frame rate, the flash scan, and pixel records. Nor the drawing tools in `tools/art/` line by line, or `tet-speed.spec.ts` beyond a read. Text widths were calculated without kerning, so a name within 2 to 3 px of the limit could fall either way; "Nguyễn Thị Minh Hương" (213 of 210) is such a case, "Nguyễn Thị Hồng Nhung" (218) is not.
