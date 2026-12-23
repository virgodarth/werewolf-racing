# Launch evidence: WI-20261222-01, merge commit 965105f

Gathered 2026-12-23. No launch row is closed here. Run in `.claude/worktrees/wi-20261222-01-int`, detached at 965105f
(Node v26.14.0), then restored to `feat/WI-20261222-01-int`.

| Row | Command | Exit | Figure |
|---|---|---|---|
| L3 | `pnpm exec vitest run src/styles/themes.test.ts -t AC-FE-04` | 0 | 1 passed, 4 skipped (filtered) |
| L3 | `pnpm build` then `pnpm exec playwright test e2e/theme-landscape.spec.ts -g normal --trace=off --workers=2` | 0 / 0 | 1 passed: the 7 Normal views hash as at the merge base |
| L4 | `pnpm build`, gzipSync over `dist/assets/*.js` | 0 | 473,936 B; base ffc6dc5 471,193 B; +2,743 B of 10,240 B (limit 481,433 B). Recorded in `merge-js-965105f.json` |
| L4 | `pnpm exec playwright test e2e/journey-budget.spec.ts --trace=off --workers=2` | 0 | 2 passed |
| L4 | `git diff --name-only --diff-filter=A ffc6dc5 965105f -- public src`, images outside theme sets | - | 0 |
| L5 | not re-run; quoted from the two reports below | - | see below |
| L7 | count of `public/art/themes/christmas/index.json` against `role-roster-195.json`; switches in `src/styles/themes.ts` | 0 | 195 listed, 195 unique, 0 roster roles unlisted, 0 without `run.webp`; `snowCaps`, `stars`, `trees`, `lights`, `arch`, `snow` all `true` |

**L5 figures** (both reports: median fps / 1% low fps; gate 55 / 45):

| Report | Seed 1 | Seed 2 | Seed 3 |
|---|---|---|---|
| `perf/frame-rate-christmas.md` (run on 3142dbc) | 120.5 / 106.4 | 120.5 / 106.4 | 120.5 / 106.4 |
| `qa/frame-rate-christmas-qa.md` (commit not stated) | 120.5 / 106.4 | 120.5 / 106.4 | 120.5 / 106.4 |

Neither frame-rate run is stated to be on 965105f.

**L7:** no role and no landscape part ships in its Normal look.

**Note on L4:** the image test in `journey-budget.spec.ts` diffs against `git merge-base HEAD main`, which is HEAD itself
on the merge commit, so it checks nothing there. The `git diff` from ffc6dc5 above covers it.
