# Budget base and records commit (WI-20261223-02 T-FE-11, AC-FE-01, AC-FE-17)

**Commit:** `df024454` (`fix/WI-20261223-03-marathon-polish`: run speed's polish on d994fbf3, `main`'s merge of WI-20261223-03). Not on `main` yet; the coordinator ruled on 2026-12-25 to build on it. It replaces `d994fbf3`, as the merge-order rule asks.

| Kind | Gzipped bytes at df024454 | Allowance (NFR-105, NFR-133) | Limit |
|---|---|---|---|
| JS | 478,830 | 10,240 | 489,070 |
| CSS | 8,360 | 4,096 | 12,456 |

**Method:** `pnpm build` in a scratch worktree detached at `df024454` (node_modules linked from this item's worktree; `package.json` and `pnpm-lock.yaml` are the same). Each kind is summed over `dist/assets/*.<kind>` with Node's `gzipSync` at its default level, as `e2e/journey-budget.spec.ts` does. Node v26.14.0, measured 2026-12-25.

The records in this folder were taken on the same commit and build with `RECORDS_WRITE=1 pnpm exec playwright test e2e/theme-records.spec.ts`. Each was taken twice and written only when both takes agreed. A third take on the same build, in compare mode, matched them all.

| Record | What it holds |
|---|---|
| `normal-setup-hashes.json` | Normal setup, empty and with 12 names, VI and EN. `#setup-theme`, the theme select, is hidden in the capture (its place in the layout kept). Only its left, top and height are compared, hashed with the picture. Its width, text, colours, border and arrow are not |
| `normal-arena-hashes.json` | 7 harness views under Normal on the 60 s clock, reduced motion |
| `christmas-arena-hashes.json` | the same views under Christmas, 60 s |
| `christmas-arena-180-hashes.json` | the same views under Christmas, 180 s |
| `christmas-screen-hashes.json` | Christmas setup (the select hidden the same way), podium and results, VI and EN |
| `race-ui-hashes.json` | the FinalStretch panel, the lead-change banner and the Top 10 under Normal and Christmas, VI and EN. Seed 7, 12 runners, 30 s clock, reduced motion, Playwright's clock stepped 100 ms at a time; the WebGL canvas hidden |

## What changed from the records at 4ed2742, and why

- **Arena at 60 s, both themes, all 7 views:** run speed ties the course's length to the clock. At 60 s the camera shows three times as much of it (factor 180 / 60). At 180 s the factor is 1, and there the Christmas arena equals the old 60 s record in all 7 views. The wider view is therefore the whole difference.
- **Setup, both themes:** a seventh clock button, "Marathon · 10:00".
- **Christmas podium and results:** unchanged.
- **Race UI:** unchanged. The record at 4ed2742 meant to hide the scenery behind the panels, but its selector exists only on the harness page, so the scenery showed through the Top 10 board and round the corners of the panel and banner. With the scenery really hidden, all 6 pictures (panel, banner and Top 10, Normal and Christmas, VI) are the same on both commits. This record is taken that way.

Between d994fbf3 and df024454 nothing changed in these records: all 45 hashes are equal.

Run speed owns two older records: `normal-scene-hashes.json` in WI-20261222-01 (60 s) and the setup entries of `normal-screen-hashes.json` in WI-20261223-01. df024454 brings its own update of both, so every case of `theme-landscape` and `theme-screens` counts again, its 180 s record `scene-hashes-180.json` included.

## The merge check for Normal and Christmas (AC-FE-15)

AC-FE-15's own command checks the still switch and the requests only; it compares no picture. The check on a merge commit is all of these, on one build:

```bash
B=$(git merge-base HEAD main)
test -z "$(git diff --stat "$B" HEAD -- public/art/sprites public/art/themes/christmas art/concept-sheets)"
pnpm build
pnpm exec playwright test e2e/theme-newyear.spec.ts -g unchanged
pnpm exec playwright test e2e/theme-records.spec.ts e2e/theme-landscape.spec.ts e2e/theme-screens.spec.ts
```

| Spec | What it compares |
|---|---|
| `theme-newyear` `unchanged` | no still switch and no New Year request under Normal or Christmas |
| `theme-records` | Normal setup, the Normal arena at 60 s, the Christmas arena at 60 and 180 s and its screens, and the race UI under both, against this folder |
| `theme-landscape` | the Normal arena, 7 views, at 180 s against WI-20261223-03's record; at 60 s against WI-20261222-01's as run speed updated it |
| `theme-screens` | the Normal podium and results, against WI-20261223-01's record |

After a merge into `main`, the merge base is the merge commit itself, so take `B` as the commit `main` was at before it.
