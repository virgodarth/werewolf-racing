# Budget base and records commit (WI-20261223-02 T-FE-11, AC-FE-01, AC-FE-17)

**Commit:** `4ed2742` (version 13's merge on `main`, "Merge WI-20261223-01: Christmas full suite"). `main`'s head was `1d43270`, which adds only records and docs after it. Version 15 is not merged. Under the merge-order rule, T-FE-11 runs again on version 15's merge if that lands before M1, and this file and the records are replaced.

| Kind | Gzipped bytes at 4ed2742 | Allowance (NFR-105, NFR-133) | Limit |
|---|---|---|---|
| JS | 478,498 | 10,240 | 488,738 |
| CSS | 8,360 | 4,096 | 12,456 |

**Method:** `pnpm build` in a scratch worktree detached at `4ed2742` (node_modules linked from this item's worktree; `package.json` and `pnpm-lock.yaml` are the same). Each kind is summed over `dist/assets/*.<kind>` with Node's `gzipSync` at its default level, as `e2e/journey-budget.spec.ts` does. Node v26.14.0, measured 2026-12-24.

The records in this folder were taken on the same commit and build with `RECORDS_WRITE=1 pnpm exec playwright test e2e/theme-records.spec.ts`. Each was taken twice, and a record was written only when both takes agreed. A third take on the same build, in compare mode, matched all four (2026-12-24, 4 passed):

- `normal-setup-hashes.json`: Normal setup, empty and with 12 names, VI and EN. `#setup-theme`, the theme select, is hidden in the capture (its place in the layout kept). Only its left, top and height are compared, hashed with the picture. Its width, text, colours, border and arrow are not.
- `christmas-arena-hashes.json`: the 7 harness views under Christmas, reduced motion.
- `christmas-screen-hashes.json`: Christmas setup (the select hidden the same way), podium and results, VI and EN.
- `race-ui-hashes.json`: the FinalStretch panel, the lead-change banner and the Top 10 under Normal and Christmas, VI and EN. Seed 7, 12 runners, 30 s clock, reduced motion, Playwright's clock stepped 100 ms at a time; the WebGL canvas hidden.

**Re-taken on 2026-12-25, for the capture method and not for a product change:** `normal-setup-hashes.json` and `christmas-screen-hashes.json`. The first takes covered the select with a mask of the select's own size. New Year's longer option widens the select, so the mask itself changed the hash. A pixel diff of the `4ed2742` build against `8db0d0eb` under Normal, empty and with 12 names, showed differing pixels only at x 324 to 449, y 358 to 424 (1920 x 1080). That is inside the select, which grew from 187.5 to 294 px, and no other element's box moved. The new takes were also made on the `4ed2742` build. They ran three times, two takes each, and all six takes agree.

The Normal arena hashes stay in WI-20261222-01's `normal-scene-hashes.json` (`theme-landscape.spec.ts`) and the Normal podium and results hashes in WI-20261223-01's `normal-screen-hashes.json` (`theme-screens.spec.ts`). That file's unmasked setup hashes no longer compare, because of the wider select; `theme-records.spec.ts` compares Normal setup instead.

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
| `theme-records` | Normal setup, the Christmas arena and screens, and the race UI under both, against this folder |
| `theme-landscape` | the Normal arena, 7 views, against WI-20261222-01's record |
| `theme-screens` | the Normal podium and results, against WI-20261223-01's record |

After a merge into `main`, the merge base is the merge commit itself, so take `B` as the commit `main` was at before it.
