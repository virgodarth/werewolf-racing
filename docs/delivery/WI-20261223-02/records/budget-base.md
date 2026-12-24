# Budget base and records commit (WI-20261223-02 T-FE-11, AC-FE-01, AC-FE-17)

**Commit:** `4ed2742` (version 13's merge on `main`, "Merge WI-20261223-01: Christmas full suite"). `main`'s head was `1d43270`, which adds only records and docs after it. Version 15 is not merged. Under the merge-order rule, T-FE-11 runs again on version 15's merge if that lands before M1, and this file and the records are replaced.

| Kind | Gzipped bytes at 4ed2742 | Allowance (NFR-105, NFR-133) | Limit |
|---|---|---|---|
| JS | 478,498 | 10,240 | 488,738 |
| CSS | 8,360 | 4,096 | 12,456 |

**Method:** `pnpm build` in a scratch worktree detached at `4ed2742` (node_modules linked from this item's worktree; `package.json` and `pnpm-lock.yaml` are the same). Each kind is summed over `dist/assets/*.<kind>` with Node's `gzipSync` at its default level, as `e2e/journey-budget.spec.ts` does. Node v26.14.0, measured 2026-12-24.

The records in this folder were taken on the same commit and build with `RECORDS_WRITE=1 pnpm exec playwright test e2e/theme-records.spec.ts`. Each was taken twice, and a record was written only when both takes agreed. A third take on the same build, in compare mode, matched all four (2026-12-24, 4 passed):

- `normal-setup-hashes.json`: Normal setup, empty and with 12 names, VI and EN. Masked: `#setup-theme`, the theme select, whose option list gains New Year by design.
- `christmas-arena-hashes.json`: the 7 harness views under Christmas, reduced motion.
- `christmas-screen-hashes.json`: Christmas setup (same mask), podium and results, VI and EN.
- `race-ui-hashes.json`: the FinalStretch panel, the lead-change banner and the Top 10 under Normal and Christmas, VI and EN. Seed 7, 12 runners, 30 s clock, reduced motion, Playwright's clock stepped 100 ms at a time; the WebGL canvas hidden.

The Normal arena and screen hashes stay in WI-20261222-01's `normal-scene-hashes.json` and WI-20261223-01's `normal-screen-hashes.json`. `theme-landscape.spec.ts` and `theme-screens.spec.ts` compare them as before.
