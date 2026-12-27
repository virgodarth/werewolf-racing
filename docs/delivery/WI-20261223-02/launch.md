# Launch checklist: WI-20261223-02

**Work item:** WI-20261223-02 · **Run:** RUN-WI-20261223-02-20261223T1239
**Risk tier:** trunk · **Flag:** none

Merge-ready is not launched. Each row is closed by a person, with evidence: `done` (what was seen, where),
`n/a` (why) or `waived` (who accepts the risk). Rows are edited only through `run_ledger.py launch --set`.

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open | | |
| L2 | A person has read the trunk files (src/styles/themes.ts, src/app/options.ts, src/app/shell.ts, src/app/screens/setup.ts, src/app/screens/arena.ts, src/app/screens/podium.ts, src/arena/assets.ts, src/arena/scenery-draw.ts, src/arena/arena.ts, src/arena/overlay.ts, src/arena/layers.ts, src/arena/layer-draw.ts, src/arena/market.ts, src/arena/draw.ts, src/styles/arena.css, src/styles/app.css, src/app/strings.ts, src/arena/strings.ts, e2e/app-helpers.ts, e2e/journey-budget.spec.ts) and owns the change | open | | |
| L3 | Performance measured against the Brief's drivers (section 4), with the numbers | open | | |
| L4 | Exposure step `the merge to local `main` exposes nothing`: errors and alerts watched before the next step | open | | |
| L5 | Exposure step `Christmas stays the live default until `main` is pushed to GitHub, asked separately and planned for 30 Dec evening. That push changes both live themes too: Normal and Christmas show the new track at once, for every host, with no step in between`: errors and alerts watched before the next step | open | | |
| L6 | Exposure step `New Year then until 20 Feb`: errors and alerts watched before the next step | open | | |
| L7 | Exposure step `M2 adds the S2 to S5 layers (and, under Q-202 (a), S1 and the scene animation art)`: errors and alerts watched before the next step | open | | |
| L8 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open | | |

## Released on 26 December 2026

New Year went live on 26 December, not on 30 December as planned. Asked in the MaSoi Racing session "When should the Happy New Year theme go live?" ("Keep 30 December" or "Release it now"), Virgo answered: "Release it now".

- **What went out:** the MaSoi Racing session pushed `main` to GitHub, `250d4496..d1a7972c`, no force. It reports the Vercel deployment completed at about 11:31. Live site: https://werewolf-racing.vercel.app
- **Checked in this session:** `origin/main` is `d1a7972c`, and the live site answers.
- **Reported by MaSoi Racing, before the push:** typecheck, build and 782 unit tests pass; `src` and `public` equal `2453b6f2`.
- **Reported by MaSoi Racing, on the live site:** it serves the same JS file name as the local build. One 30 s race with 200 names per theme (New Year pinned to 27 December, Christmas to 26 December, Normal to 1 March) ran from Setup to Results with no console error and no failed file. With `bg/s1/mid.webp` blocked, Setup shows its notice and the race still runs.

**Still open.** Every row above stays open until a person closes it, so the launch is not closed (G5).

- No result of Virgo's 60 s race per theme on the event machine has been reported.
- L2: the core files are unread ("No, not read", Virgo, 2026-12-25).
- L3: the full tests were skipped ("No, skip them").
- L5 still names 30 December, because the script wrote it before the release.
- The default theme changes from Christmas to New Year by date on 27 December. The live check pinned that date; nobody has seen the real change yet.

**Any later push of `main` also releases to the live site and needs Virgo's own yes.** The yes above covered this one push.

## Undo

1. On `main`, in this order: `git revert -m 1 d1a7972c` (the riders' eyes), then `git revert -m 1 40eb35d5` (the theme). Both are merge commits. Tried in a throwaway copy on 2026-12-26: no conflict, and the files equal the version before New Year. If a pull request was used, revert its squashed commit instead.
2. `git push origin main`, with Virgo's yes, and wait for the deployment.
3. The live site then shows Normal and Christmas as they were before 26 December, with the old track.

On the spot, without a release: the host picks Normal on Setup. That avoids the New Year scene, but not the new track.
