# Delivery report: WI-20261224-01, more fireworks and the Tết suite

**All 16 parts are built, tested and approved by Virgo ("Approve all 16", 26 December 2026). Live since 26 December 2026, 23:50, as `a647a12f` ("Merge it", "Release now").** The launch is not closed (G5): Virgo has not yet reported a race on the event machine.

**Checked on https://werewolf-racing.vercel.app:** four 30 s races with 200 names (New Year, New Year with Đua đêm, Christmas, Normal), each from Setup to Results with no console error and no failed file, each theme the default on its pinned date, a drawn stand on every Podium. All 24 new or changed picture and data files equal `main`. Version: `8369c1b0` on `feat/WI-20261224-01`; its game code and tests equal `08bc055a`, on which the checks below ran. Base: `main` at `399b8c46`, the live version.

## Checked on 08bc055a

| Check | Result |
|---|---|
| New parts, flash safety, fairness, unchanged themes, sizes (133 browser cases) | pass |
| Whole race, 200 names, 30 s, night, Rules to Results | no error, no failed file, full night by 60% of the course |
| Fairness, all 23 cases | same winners, order and times with every part on and off |
| Normal and Christmas outside the Podium, New Year with the parts off | equal to the live version, pixel for pixel, in the recorded views |
| Unit tests, typecheck, build | 874 of 874; pass |
| JavaScript and CSS added, gzipped | 11,068 of 15,360 B; 1,382 of 4,096 B |
| Code review (two rounds), design review | PASS; its one S2 is fixed, and a browser test covers it |
| Speed, on `1ced95a1` | race 120.5 fps median, 106.4 fps 1% low, 200 runners at night; Podium and Results at least 89 fps 1% low; +0.10 ms a frame |

## Accepted by Virgo

- **Flash finding.** In one extra race outside the test set (seed 2 at dusk) one window reaches 25.02%, limit 25%; the live version has 24.99% there. The finale also adds flicker around the arch, in windows where the live race is already over the limit. A whole moving race is therefore judged against the same race without the suite. He approved the parts knowing this.
- **Short test set** in place of the full browser suite (rule R-022): "Short set (Recommended)".

## Not tested

- The whole old browser suite. Its saved arena pictures still show the old track.
- Speed after `1ced95a1`. The changes since are the places of petals and ripples, spacing on the plaques, and one still-mode rule.
- A weaker laptop, a projector, a real phone, races over 60 s, sky passes after the first minute, speed with other seeds.

## Known and left

- Pressing "Xem kết quả" at the very moment the last runner finishes can leave a wait of up to 4 s (CR-07). The same wait shows if the scenery files fail to load (CR-08).
- In the race, the 50% bridge briefly passes in front of a câu đối pair (UX-04).

## Follow-ups

- Retake the arena records with the present track, so that the full browser suite can pass again; README.md still claims it does.
- `journey-follow`, `theme-newyear` and `theme-suite` start their test clock in the old way and may drift under load.
- WI-20261225-03 (chibi) merges after this: it takes the figure boxes from `stand.ts`, and second and third must stop within 5 s in Normal.

## Undo

On `main`, revert the merge commit with `git revert -m 1 a647a12f`. Rehearsed on 26 December: the files then equal the live version. One part: set its switch to false in `src/styles/themes.ts` (README, "Switch a suite part off after release"). Either needs a push of `main`, with Virgo's yes.
