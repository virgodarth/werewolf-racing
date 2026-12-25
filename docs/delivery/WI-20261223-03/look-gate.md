# Look gate: same speed at every clock, and the Marathon (WI-20261223-03)

**Status: look approved; not a merge approval.**

## Virgo's answers, 2026-12-25

1. **Do the screens look right to ship?** "Approve the look". This allows the re-recording of the screenshot checks that change by design (task T-FE-11).
2. **In Marathons with about 10 runners, the leader's crown covers the progress-bar marks of runners who are out of view. What should happen?** "Fine as it is (Recommended)". This differs from the accepted Brief, which says that in 300 s and 600 s races with 8 to 10 runners, the runners out of view "show on the progress strip" (the bar at the bottom). The crown covers the mark in about 94% of the cases where a runner is out of view, an estimate from 30 simulated 10-runner Marathons; the script was not kept. The runners' names stay in the Top 10 list.
3. **How should the name-tag check at 180 s be judged?** "New 180 s baseline (Recommended)". The check now compares with main's own figures at 180 s, and its floor stays at 85%. The figures are in `docs/delivery/WI-20261223-03/evidence/nfr-52-main-180s.md`.

**Also open before the merge:**
- the code review;
- the re-recording of the screenshot checks (T-FE-11);
- the QA run;
- the frame-rate runs at 30 s and 600 s, which wait for an idle Mac;
- one clean run of the whole test suite;
- Virgo's separate approval of the merge.

The 14 screenshots are in this folder on the Mac:
`/Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a04b09562491abcb2/art/work/speed-gate/`
They were taken by `e2e/same-speed.spec.ts -g gate` on 2026-12-24, at 1920x1080 unless a row says otherwise.

## What the stills can and cannot show

Stills show the layout: how much of the course fits on screen, where the settings and the finish sit, and how the setup screen looks. They cannot show speed or the moment the camera zooms in.

- **Speed** was measured, and the figures are in `docs/delivery/WI-20261223-03/perf/speed.md`. Until the leader has covered 85% of the course, the track scrolls within 3.1% of the 180 s speed at every clock. In the browser, that part ran at 1.010 times the 180 s speed at 30 s and 1.001 times at 600 s. The last 15% of the course is not matched: it is reported only, and there the speed is up to 1.88 times the 180 s figure for the same stretch (60 s with 8 runners: 232.4 against 123.6 pixels per second).
- **To watch it live:** the main checkout does not have this code yet, so run this in the work-in-progress copy:

  ```bash
  cd /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a04b09562491abcb2 && pnpm build && pnpm exec vite preview --host 127.0.0.1 --port 4183 --strictPort
  ```

  If it says port 4183 is in use, pick another number and use it in the addresses below too. Then open:
  - `http://127.0.0.1:4183/arena.html?n=200&seed=1&clock=30&lang=vi` for a 30 s race;
  - `http://127.0.0.1:4183/arena.html?n=200&seed=1&clock=600&lang=vi` for a Marathon;
  - `http://127.0.0.1:4183/` for the app itself. Paste some names, pick a clock and start.
- **The "Nước rút" (final stretch) panel and the zoom** show only in the app (the last address), never on the two test-page addresses. To see what changed, run a 30 s or 60 s race there: the panel appears a few seconds before the camera zooms in, because the zoom now waits until the leader has covered 85% of the course. At the longer clocks the leader is already past 85% when the panel appears, so the two come together. The three app stills at the end of the table show the first 2 seconds of the wait at 30 s.

## Themes

- The race-area stills come from the test page, which opens without a theme, so they show the **Normal** look. These are the six start, blend and finish stills and the 10-runner still.
- The setup and app stills use the default theme, **Christmas**.

## The screenshots

| File | Theme | What it shows |
|---|---|---|
| `arena-30-start.png` | Normal | 30 s, 200 runners waiting on the start line. The camera shows 6 times as much of the course as at 180 s |
| `arena-30-blend-s2-s3.png` | Normal | 30 s, the camera moved to 40% of the course, where the rice field gives way to the lake. The blocky edge between them is about 40% of the way across the screen; it sweeps past while the camera covers 16% of the course. The 50% bridge is also in view. No runners: they are still on the start line (the name tag at the left edge is explained below) |
| `arena-30-finish.png` | Normal | 30 s, the camera moved to the finish line: the "ĐÍCH" sign on its post, the checkered line across the track, and the 90% marker at the left. No runners |
| `arena-600-start.png` | Normal | Marathon (600 s), 200 runners on the start line. The camera shows 0.3 times as much of the course as at 180 s |
| `arena-600-blend-s2-s3.png` | Normal | Marathon, the camera at 40%: the same change, with the edge at the same place on screen; here it sweeps past within 1.2% of the course. No runners |
| `arena-600-finish.png` | Normal | Marathon, the camera moved to the finish line: the same sign and checkered line; the 90% marker is too far back to be in view. No runners |
| `arena-600-10-runners-outside-view.png` | Normal | Marathon, 10 runners, 3:52 left, the leader at 68%. Three runners are in view and seven have fallen behind the left edge. On the progress bar at the bottom, light marks just left of the leader's crown are runners at the back |
| `setup-presets-vi-1920.png`, `setup-presets-en-1920.png` | Christmas | The setup screen with seven clock buttons. "Marathon · 10:00" is selected and the expected first finish reads 510 to 570 s; Vietnamese and English |
| `setup-presets-vi-375.png`, `setup-presets-en-375.png` | Christmas | The same on a phone-sized window (375x812). The whole page scales down and the seven buttons stay on one line |
| `app-30-final-stretch-0s.png`, `-1s.png`, `-2s.png` | Christmas | The app at 30 s with 200 runners: the first frame of the "Nước rút" panel, then 1 s and 2 s later. In the first frame the leader is at 65% and the camera is still wide |

## How the stills were taken

- **Start, blend and finish stills:** the race was held on the start line, and the test moved the camera to a point on the course. This way the Marathon stills did not need a 10-minute wait. The camera keeps the race's own width at that clock, so the blend and finish stills show the right amount of course but no runners.
- **The "Người chạy 001" tag at the left edge of the four blend and finish stills:** the game always shows the leader's name tag and keeps it inside the picture. Here the test moved the camera away from the start line, so the tag of the first runner is held at the edge nearest to that runner. In a race the camera follows the leader unless you follow another runner, so the leader's tag sits next to the leader.
- **The 10-runner still:** taken during a live race (seed 27), at a moment picked because the marks show. Most of the time they do not (answer 2).
