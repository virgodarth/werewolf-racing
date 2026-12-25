# Budget base (WI-20261225-03 T-FE-02, AC-FE-11, NFR-187)

**Commit:** `40eb35d5` (`main` at this branch's start: the merge of WI-20261223-02).

| Kind | Gzipped bytes at 40eb35d5 | Allowance (NFR-187) | Limit |
|---|---|---|---|
| JS | 488,333 | 10,240 | 498,573 |
| CSS | 9,139 | 4,096 | 13,235 |

**Method:** `git archive 40eb35d5` unpacked in a scratch folder, node_modules linked from this worktree (the lockfile is the same), `vite build`. Each kind is summed over `dist/assets/*.<kind>` with Node's `gzipSync` at its default level, as `e2e/journey-budget.spec.ts` does. Node v26.14.0, measured 2026-12-26.
