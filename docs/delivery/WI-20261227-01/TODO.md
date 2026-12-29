# To do: spread the runners (WI-20261227-01)

**Date:** 2026-12-27 · **State:** paused, **not ready to merge** · **Branch:** `feat/WI-20261227-01` · **Plan:** [solution-brief.md](solution-brief.md), accepted by Virgo on 2026-12-27

## Done

- The spread rule, camera, scenery, progress bar and arena code, with unit tests and slow checks (Brief tasks T-FE-01 to T-FE-05).
- Crowding with 200 runners, Normal / New Year: 60.0 / 50.4 at 30 s, 55.5 / 45.3 at 60 s. Today: 89 / 83 and 81 / 72. Order always right, run speed within 1% of today's, at least 191 runners on screen.
- One full browser run before the scenery edge fix: 510 passed, 14 skipped, 8 failed. Six of the 8 also fail on `main` at `a647a12f`.
- 22 test cases written (`qa/test-cases.md`). None has been run.

## To do, in this order

Run browser tests on a local build only, never the live site, with no other browser run on the Mac.

1. [ ] **Scenery edge fix** (`blendFront` in `src/arena/scenery-draw.ts`): written, never run, not even a type check. Run `pnpm typecheck`, `pnpm test`, and `pnpm vitest run --config vitest.stat.config.ts src/arena`.
2. [ ] **Flash safety, blocks the merge.** `e2e/tet-flash.spec.ts` "race" fails for seeds 1 and 2 (New Year, 200 names, 30 s): one screen area of 450 goes over 3 flashes in a second only with the Tết suite on. It passes without the spread, so the spread is the likely cause. Run `qa/flash-probe/run.sh <checkout of a647a12f> <checkout of this branch>` (15 to 25 minutes, never run yet). Fix the cause; don't loosen the test. If any excess stays, show Virgo the numbers.
3. [ ] **Independent code review** of the diff. The camera is shared code, so also try to break it: the lead changing during a pan, finding a runner near the finish.
4. [ ] **New browser tests:** move `qa/specs/*.ts` into `e2e/` and run them. `qa/results-a647a12f.json` stays where it is.
5. [ ] **Frame rate** with `spread-perf.spec.ts`: 200 names, 30 s, New Year, 1920 x 1080, night off and on. Needed: median at least 55 fps, 1% low at least 45. Run it alone.
6. [ ] **README:** where the leader stands and when gaps are widened.
7. [ ] **Full `pnpm e2e`** on the last commit (about 3.6 hours). First take in `feat/WI-20261227-02` once it is on `main`: it fixes "arch c" and the two old scene records. Three `theme-art` failures (lines 37, 54, 77) also happen on `main`; find out why.
8. [ ] **Virgo:** read the seven shared files or choose to skip it (`camera.ts`, `spread.ts`, `arena.ts`, `scenery.ts`, `scenery-draw.ts`, `journey.ts`, `progress.ts` in `src/arena`), watch one race per theme, then say yes to the merge. The release needs a second yes.

## Good to know

- To resume the delivery run: `run_ledger.py next docs/delivery/WI-20261227-01`. Four rulings are in `run-ledger.md`. The build lane has not filed its report.
- **Switched off on 2026-12-29** (Virgo: "Switch off, release"): PR 7 was merged and live before item 2 was solved, and seeds 1 and 2 failed on the live code. `SPREAD_FROM` in `src/arena/spread.ts` is `Infinity`. To switch it on again, set it to 50 and restore the 50-names case in `spread.test.ts`, but only once item 2 passes.
- WI-20261225-03 (slanted road) changes the same `arena.ts` and `camera.ts`. Whether its road spreads is for its own plan.
- Pictures and films are not in git. They are on the build Mac in the shared session notes, folder `WI-20261227-01-pictures`.
- The first shape work used the number WI-20261225-02, which belongs to the five-lane track.
