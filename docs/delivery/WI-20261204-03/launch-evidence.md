# Launch evidence: WI-20261204-03

Gathered 2026-12-10 on `main` 404ee06, before the first deployment. This file closes no row. Rows change only through `run_ledger.py launch <dir> --set L<n> --status … --evidence … --by "<name>"`. The deploy steps are in [the launch runbook](../launch-runbook.md).

**Everything below is local, not the target environment.** "Pages-shaped" means the rehearsed `gh-pages` tree served by `python3 -m http.server` under `/werewolf-racing/`, the same path layout Pages uses. Raw logs and the smoke spec are in the session notes folder `launch-prep-20261210/` (`build.log`, `e2e.log`, `http.log`, `result.json`, `smoke.spec.ts`, `tree.txt`).

## What was run

| Check | Result |
|---|---|
| `pnpm install --frozen-lockfile && pnpm build` | exit 0. `dist/` 2,189 files, 8,260,312 bytes; without `art/` 1,872,066 bytes; sprite WebP 1,032,510 bytes. One warning: the engine chunk is over 500 kB (1,400.97 kB, 369.79 kB gzip) |
| `pnpm e2e` (Chrome, builds and serves `dist/` itself) | 89 of 89 passed in 28.8 min, exit 0 |
| Deploy rehearsal: README first-deployment commands against a local bare repository | `git worktree add --orphan -b gh-pages`, `rsync`, commit, `git push -u origin gh-pages` all worked on git 2.54.0. `diff -r dist <pushed tree>` found no difference; `.nojekyll`, `index.html`, `arena.html`, `assets/`, `art/` all present |
| Rollback rehearsal: `git revert --no-edit HEAD` on the first deploy | Worked, and left 0 files: reverting the first deploy empties the site |
| Pages-shaped smoke, app: 200 names, clock 22, Deal, Start, race to Winner | Passed. Every request stayed under `/werewolf-racing/`, every one answered 200, and every path exists in the pushed tree with the same case |
| Pages-shaped smoke, harness: `arena.html?n=200&seed=1&clock=60` | Passed, same request checks |

## Finding for Virgo: one console error on every page

The browser asks for `/favicon.ico` at the site root, and the app declares no icon. On Pages that is `https://virgodarth.github.io/favicon.ico`, which answers 404 today (checked 2026-12-10), so the console will show one "Failed to load resource: 404" on the first page load. It was the only console message in the app smoke, and the harness smoke logged it too on its first run (its second run was clean, the icon request being cached). L9 recorded an empty console under `vite preview`; whether that run made the same request is not known. Virgo decides whether L10 counts it as an error, or whether a one-line `<link rel="icon">` goes into the debt work item.

## Finding for Virgo: L6 cannot be read on the app

`popInFrames` is only published by the harness (`window.__arenaPerf` in `src/arena/harness.ts`). The app records it but shows it nowhere, so "`popInFrames` = 0 per race on the deployed app" cannot be read as written. The harness, which does not hold READY, measured 1 or 2 here and 1 to 3 in Task 3.a: above the bar of 0. Options for Virgo: read it in the harness on the deployed site and rule on the figure, waive the row, or add a read-out in a later work item.

## Rows

| Row | Closable when | Local evidence now | What to check on the live site |
|---|---|---|---|
| L1 | Site live | e2e 89/89 on 404ee06; Pages-shaped app race reached Winner with no failed request | One race on `https://virgodarth.github.io/werewolf-racing/` reaches Winner |
| L3 | Site live | Host actions from paste to RACING: 3 (paste names, Deal the roles, Start the race); 4 if the clock is edited. 200 names: Deal to READY 2.93 s (Reveal), Start to RACING 3.36 s (countdown), 6.3 s together, under 10 s | Count actions and time Reveal plus countdown on the live site |
| L4 | Site live | e2e TC-13 (20 Race again rounds) heap cycle 20 / cycle 10 = 0.995; TC-20 (20 stops) 1.006; both within 10%. TC-13 and TC-20 also assert the slowest Race again and Stop race at ≤ 1,000 ms each, on localhost | Race again and Stop race each reach their screen within 1 s on the live site |
| L5 | Site live | Pages-shaped, no throttling: roster loaded 127 ms after navigation; initial transfer without art 1,659,498 bytes (uncompressed static server); e2e TC-18 under `vite preview`: 554,806 bytes. All 195 roles' strips requested at page load (781 sprite requests, all 200) | DevTools Network at 50 Mbps, cache off: Setup interactive ≤ 5 s, bytes before art ≤ 15 MB; 200-name deal art ready ≤ 10 s |
| L6 | Virgo's ruling (see finding) | Harness only: `popInFrames` 2 (Pages-shaped run), 1, 1, 2 (e2e seeds 1 to 3); `finishPlaceholderFrames` 1 | See the finding above |
| L8 | Site live | 195 of 195 roles' sprite strips loaded with status 200; the only fallback requests were for the 4 standard strips under `art/fallback/PLACEHOLDER/` (5 requests) | Pick one dealt runner, check its card on the Reveal and its sprite in the race show that role, not the grey placeholder |
| L10 | Site live, opened by Virgo | Pages-shaped: one console error (favicon, see finding), no failed request, no request outside `/werewolf-racing/` | Console and Network tab while Virgo opens the site |
| L11 | Rehearsal race before the first event | none | One race with real names on the event screen; TC-Q24 and TC-Q29 by hand (per L12) |

## Commands to paste once seen

Run them from the main checkout (`/Users/devvirgo/Workspace/primetech/werewolf-racing`), where the ledger lives. 
Replace each `<…>` with what you saw on the live site.

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-03 --set L1 --status done --evidence "<date>, https://virgodarth.github.io/werewolf-racing/ gh-pages <sha> from main 404ee06: one race reached Winner" --by "Virgo"
```

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-03 --set L8 --status done --evidence "<date>, live site: role <id> checked on Reveal card and race sprite" --by "Virgo"
```

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-03 --set L10 --status done --evidence "<date>, Virgo opened the live site: console <…>, no failed request, no request off virgodarth.github.io" --by "Virgo"
```
