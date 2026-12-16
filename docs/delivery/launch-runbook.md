# Launch runbook: first GitHub Pages deployment

Prepared 2026-12-10 for `main` at 404ee06. It covers WI-20261204-01 to WI-20261204-04. Every step here is Virgo's own: nothing in it has been run against GitHub. The procedure is the README's "Deploy the production build to GitHub Pages" section (`README.md#deploy-the-production-build-to-github-pages`), split into one command per block, with checks added before and after.

## Where things stand

The state was checked on 2026-12-10 with read-only calls:

- The repository already exists: `origin` is `https://github.com/virgodarth/werewolf-racing.git`, and it is public (the GitHub API answers 200 without sign-in).
- `main` is already pushed: `origin/main` is 404ee06, the same as local `main`.
- There is no `gh-pages` branch on `origin`, and `https://virgodarth.github.io/werewolf-racing/` answers 404. Pages is not on yet.

The steps left are publishing `dist/` to `gh-pages` and turning Pages on. The site will be at:

**https://virgodarth.github.io/werewolf-racing/**

The arena harness, which stays deployed by gate decision 5, will be at `https://virgodarth.github.io/werewolf-racing/arena.html?n=200&seed=1&clock=60`.

Two things for Virgo to decide before the launch rows, both explained in [WI-03's launch evidence](WI-20261204-03/launch-evidence.md):

- **Favicon 404.** The app declares no icon, so every first load logs one 404 for `https://virgodarth.github.io/favicon.ico`, on the app and the harness alike. Count it as an error for WI-03 L10 and WI-02 L13 and L14, or not?
- **WI-03 L6 cannot be read on the app.** Only the harness publishes `popInFrames`, and it measures 1 to 2 there, above the bar of 0.

## 1. Preflight

Run these in the main checkout.

```bash
cd /Users/devvirgo/Workspace/primetech/werewolf-racing
```

`HEAD` should print `404ee06`. All the evidence in the `launch-evidence.md` files is for that commit: if you ship another one, rerun `pnpm build` and `pnpm e2e` on it first.

```bash
git rev-parse --short HEAD
```

This should print `## main...origin/main` with no "ahead" or "behind".

```bash
git status -sb | head -1
```

This should print nothing (it printed nothing on 2026-12-10, as did the two `gh-pages` checks below). The main checkout has staged review diffs under `docs/delivery/WI-20261204-02/review/`; they are not build inputs and do not reach `dist/`.

```bash
git status --short -- src public index.html arena.html vite.config.ts package.json pnpm-lock.yaml tsconfig.json
```

This should list only `refs/heads/main` (and `HEAD`), with no `gh-pages`.

```bash
git ls-remote origin
```

These two should print nothing and "No such file or directory".

```bash
git branch --list gh-pages
```

```bash
ls ../werewolf-racing-pages
```

The lockfile precondition (FU-02) is already met: Virgo read `pnpm-lock.yaml` before the WI-03 merge (WI-03 launch row L7).

## 2. Build

```bash
pnpm install --frozen-lockfile && pnpm build
```

`dist/` should hold `.nojekyll`, `index.html`, `arena.html`, `assets/` and `art/`:

```bash
ls -a dist
```

## 3. Publish `dist/` to `gh-pages`

```bash
git worktree add --orphan -b gh-pages ../werewolf-racing-pages
```

```bash
rsync -a --delete --exclude .git dist/ ../werewolf-racing-pages/
```

```bash
cd ../werewolf-racing-pages
```

```bash
git add -A && git commit -m "Deploy build 404ee06"
```

```bash
git push -u origin gh-pages
```

```bash
cd ../werewolf-racing && git worktree remove ../werewolf-racing-pages
```

These steps were rehearsed against a local bare repository on 2026-12-10 (see each WI's `launch-evidence.md`): the pushed `gh-pages` tree matched `dist/` file for file. If the push is rejected, run `git pull --rebase origin gh-pages` in the worktree and push again. Never force the push.

## 4. Turn Pages on

On GitHub, open the repository's Settings, then Pages. Set Source to "Deploy from a branch", choose `gh-pages` and `/ (root)`, and save.

If you prefer the GitHub CLI, signed in as the owner, this command should do the same (not run here, so the UI path is the tested one):

```bash
gh api -X POST repos/virgodarth/werewolf-racing/pages -f "source[branch]=gh-pages" -f "source[path]=/"
```

Pages takes a few minutes (an estimate) to serve the first build.

## 5. Check the site is up

Each of these should print `200`.

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://virgodarth.github.io/werewolf-racing/
```

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://virgodarth.github.io/werewolf-racing/arena.html
```

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://virgodarth.github.io/werewolf-racing/art/sprites/V001/run.webp
```

Then run the launch checks in the next section.

## 6. Launch rows the live site makes closable

Close a row only with what you saw, through the ledger script:

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-0N --set L1 --status done --evidence "…" --by "Virgo"
```

`<skills>` is the folder of the installed delivery-orchestrator skill. Draft evidence text for each row is in `docs/delivery/WI-20261204-0N/launch-evidence.md`.

### One race on the live site closes four rows

On `https://virgodarth.github.io/werewolf-racing/`, paste a few names, deal, start, and let the race finish. Check one role's character: its card on the Reveal and its sprite in the race are the right role, not a grey placeholder. Keep the DevTools console and Network tab open.

| WI | Row | What to check |
|---|---|---|
| WI-03 | L8 | One race with one role checked on the deployed app |
| WI-03 | L1 | The same race reaches Winner. This is the main test case in the target environment |
| WI-01 | L1 | Closed by WI-03 L8 (engine runs in the target environment) |
| WI-04 | L1 | Closed by WI-03 L8 (role art loads from `art/sprites/` on Pages) |
| WI-02 | L1 | Closed by WI-03 L8 |

Gate decision 5 kept `arena.html` deployed, so WI-02 L8 asks for the harness check as well: open `arena.html?n=200&seed=1&clock=60`, let it finish, and check one role there. That closes WI-02 L8 and gives the same L1 evidence through the harness.

### Rows the live site makes measurable

| WI | Row | What to check on the live site |
|---|---|---|
| WI-03 | L3 | Count host actions from pasting names to RACING (≤ 4). Time from Deal the roles to the race start, Reveal plus countdown (≤ 10 s) |
| WI-03 | L4 | Race again and Stop race each reach their screen within 1 s. Heap after cycle 20 within 10% of cycle 10 (Chrome `performance.memory`, or the harness `cycles=20` run) |
| WI-03 | L5 | DevTools Network, "Fast 4G" or a 50 Mbps custom profile, cache disabled: Setup interactive ≤ 5 s, transferred bytes before any art ≤ 15 MB. After Deal the roles with 200 names, the art is ready within 10 s |
| WI-03 | L6 | `popInFrames` = 0 per race on the deployed app. The app does not show it; only `arena.html` does (perf panel, `window.__arenaPerf`), so Virgo rules how to read it. Record `finishPlaceholderFrames` too. Above 0 is a fail for Virgo to decide |
| WI-03 | L10 | Virgo opens the site: console has no errors, no request fails, no request leaves `virgodarth.github.io` |
| WI-02 | L13 | Same as WI-03 L10, on `arena.html` |
| WI-02 | L14 | Same as WI-03 L10, on the app's race screen |
| WI-02 | L3 | `arena.html?n=200&seed=1&clock=60` on the reference laptop: median ≥ 55 fps and 1% low ≥ 45 fps in the perf panel. Already met locally (120.5 / 106.4); the live run confirms it from Pages |
| WI-02 | L6 | Initial download ≤ 15 MB and art ≤ 15 MB. Local figures are in WI-02's `launch-evidence.md`; the live Network tab confirms them |

### Rows the live site does not close

| WI | Row | Why, and what closes it |
|---|---|---|
| WI-02 | L4 | Phone median ≥ 30 fps. No phone has been measured. Open `arena.html?n=200&seed=1&clock=60&device=<model>` on an iPhone, or Virgo waives it |
| WI-02 | L5 | Peak texture ≤ 64 MB on the phone. Same phone run, or waiver. The laptop figure (27.3 MB) depends on the strip cap, not the device |
| WI-02 | L10 | Exposure step on the phone over the local network. Same phone run, or `n/a` now that the site is live, by Virgo's ruling |
| WI-02 | L7 | It names `package-lock.json`, which WI-03 deleted when the project moved to pnpm. Virgo read `pnpm-lock.yaml` instead (WI-03 L7). Virgo rules: `done` pointing at WI-03 L7, or `n/a` |
| WI-02 | L9, L11, L12 | Earlier exposure steps (harness on this Mac, Task 3.a gate, full arena in the harness). They happened before the merge; the evidence is in the Task 3.a report. Closable now, live site or not |
| WI-02 | L15 | Follow-ups in the backlog. The delivery report's section 7 already routes each one. Closable now |
| WI-03 | L11 | One rehearsal race with real names on the event screen before the first event |

## Roll back

Push the previous build as a new commit, never a force push:

```bash
git worktree add ../werewolf-racing-pages gh-pages
```

```bash
cd ../werewolf-racing-pages
```

```bash
git revert --no-edit HEAD
```

```bash
git push origin gh-pages
```

```bash
cd ../werewolf-racing && git worktree remove ../werewolf-racing-pages
```

After the first deployment there is no previous build, so reverting it empties the site. To take the site down instead, turn Pages off in Settings, Pages.
