# RV-code-2: second code review, WI-20261224-01

**Reviewed:** `git diff 92ee3060..c20c482e -- src e2e` on `feat/WI-20261224-01` (1ced95a1, faa53eaf, 7665a634)
**Date:** 2026-12-26
**Verdict: PASS.** No open S1, S2 or S3. Nothing in the code must change before the merge. Two checks must run on this commit first (see "Before the merge").

Method: reading, typecheck (clean), unit tests of `src/app`, `src/styles` and two arena files, and calculations. No browser was started, so the new browser tests were read, not run.

## The fixes

| Finding | Solved? | Why |
|---|---|---|
| CR-01 names on the plaque (S2) | Yes | `fitText` in `stand.ts` tries 25, 20, 17, 14 px (winner 35, 29, 24, 20) and keeps the first that fits by the height drawn. It runs after each render, a language switch included, and again when a font arrives late. The plaque text area grew from 76 to 82 px; it stays on the plain part of all five drawings |
| CR-02 Cảnh tĩnh in other themes (S2) | Yes | The switch now counts only for a theme with the suite. The unit test covers all three themes; the browser test follows the whole route there and back |
| CR-03 forced colours (S3) | Yes, by reading | The knob keeps a colour of its own, and "on" has a thicker border on the still switch. Not seen in a browser |
| CR-04 role V060 (S3) | Yes | A role name of two lines goes to 12 px: about 209 px of 210, so it is close. If it still wraps, the name shrinks, so nothing leaves the plaque |
| CR-05 height in the test (S3) | Yes | Every name length from 15 to 40 in four letter sets, and all 195 roles in both languages, on all five stands |
| CR-06 the 5 s end (S4) | Yes | The end is set in every case |
| CR-09 leftovers (S4) | Yes | The delay has one source with the same values; `keptOut` is undone; the comment is right |

**faa53eaf, petal places:** right. With the old formula the petals lay exactly on a straight line at some moments (fit 1.00 of 1); now the worst is 0.21 on `street` and 0.11 on `porch`. The new test fails on the old formula. Still a fixed place for each part, no random source.

**7665a634, start moment:** right. Playwright's `pauseAt` installs the clock itself, so both races start at the same page time. The comparison of calls and snapshots is not weakened. The old order remains in `journey-follow`, `theme-newyear` and `theme-suite`; they may show the same small drift under load. That is not part of this change.

## CR-07 and CR-08: I agree with leaving both

- **CR-07:** agreed. It needs a press in the same step as the last finisher, costs at most 4 s, and never touches the result. New state between shell and arena would be a larger risk than the fault.
- **CR-08:** agreed. The reason holds while the scenery is loaded: the finale's fireworks have fixed places on the screen, wherever the camera is. It does not hold when the scenery files failed: then no firework is drawn, and the pieces show only with the finish arch in view. That is rare and only a wait.

CR-10 (scene ids outside `themes.ts`) was not answered. It is a nit that the contracts allow, so it can stay.

## New, all S4, none blocking

- On the bánh chưng stand the taller text area covers a few corner pixels of the drawing (under 3% of a 6 px strip). Look at it once in the gate pictures.
- One unit test in `themes.test.ts` failed in my first run, with the machine very busy, and passed alone (38 of 38). This diff does not touch that file. I did not capture the message; a time limit is likely. Confirm with one clean `pnpm test`.

## Before the merge

1. Run the short set on the final commit, as T-FE-20 plans. faa53eaf moves petals and ripples, so a flash scan of the screens from before it does not count. The new stand tests must pass in a browser too.
2. Take the gate pictures of the screens after faa53eaf. Petals and ripples no longer lie where Virgo saw them in the preview, so tell him in one line.

## Not checked

Rendering, axe, the flash scan, frame rate and pixel records. The speed report d316d655 is from before the petal change; the cost of that change is a few multiplications a part, so I expect no difference.
