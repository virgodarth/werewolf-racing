# Budget base and records commit (WI-20261224-01 T-FE-01, AC-FE-01, AC-FE-15)

**Commit:** `399b8c46` (`main`, the merge of WI-20261225-01)

| Kind | Gzipped bytes at 399b8c46 | Allowance (NFR-168, D-1) | Limit |
|---|---|---|---|
| JS | 488,333 | 15,360 | 503,693 |
| CSS | 9,139 | 4,096 | 13,235 |

**Method:** `pnpm build` in a clean worktree at `399b8c46`, before any change to `src/`. Each kind is summed over `dist/assets/*.<kind>` with Node's `gzipSync` at its default level, as `e2e/journey-budget.spec.ts` does. Node v26.14.0, measured 2026-12-26.

## The records

153 pictures, kept as sha256 hashes, taken on that same build with `RECORDS_WRITE=1`. Each was taken twice and written only when both takes agreed. Taken with Google Chrome 159.0.8154.113, 1920 × 1080, reduced motion, seed 7.

| Files (each theme, VI and EN) | What they hold | Address |
|---|---|---|
| `<theme>-arena-<lang>.json` | 7 race views on the harness page, at 60 s and at 180 s. The canvas only | Normal and Christmas as shipped; New Year with the 16 parts off |
| `<theme>-screens-<lang>.json` | Setup empty and with 12 names, Podium, Results, after a real 60 s race | the same, but the Podium of Normal and Christmas has `?parts=-victoryStand` |
| `<theme>-race-ui-<lang>.json` | Lead-change banner, NƯỚC RÚT panel, Top 10 and the whole race page 19.5 s into a 30 s race, over a hidden canvas; then Cancelled, its standings and the Rules card after a stop. Reveal in VI | as the arena |

The 16 parts are `skyTint`, `nightRace`, `fireworksAll`, `finale`, `screenFireworks`, `skyPass`, `tetProps`, `petalsMore`, `setupDecor`, `podiumDecor`, `resultsDecor`, `wording`, `screenBackground`, `victoryStand`, `glassPanels`, `sceneMotion`. The game ignores a name it does not know, so a wrong name would switch nothing off and say nothing. One case therefore fails if any theme entry has some of the 12 new names but not all 16.

Another case checks that no file under `public/art/sprites/` and `public/art/themes/christmas/`, and no picture elsewhere under `public/art/`, differs from `399b8c46` or is gone. New files pass.

**Against the older records** (`WI-20261223-02/records`, taken at `df024454`): setup under Normal and Christmas, the Christmas Podium and Results, and the race panels are the same. All 7 arena views at 60 s differ under both themes, as expected: `2ec79931` put Virgo's own track in every theme after they were taken. Those older arena records stay red.

## Proof that they hold and that they catch a change

Two comparisons in a row on the unchanged build passed, 24 of 24 cases each, the budget spec included. Then these changes, each meant for a different record (the first four in a scratch copy, the last in this worktree and put back):

| Change | Red | Still green |
|---|---|---|
| Normal's track `#C98B5A` to `#C98B5B`, one step of blue | the Normal arena, all 14 pictures, VI and EN | the arenas of Christmas and New Year |
| Rules card, white to `rgb(254 254 254)` | the Rules picture in all three themes, VI and EN | the 7 other race pictures beside it |
| The line between Results rows, 15% to 17% white | New Year's Results, VI (the only one run) | its Setup and Podium |
| `skyTint` in the New Year entry alone | the switch-name case | |
| One byte added to `bg/s1/mid.webp`, one to Christmas's `index.json` | the picture-file case, for each | |

## What the records do not cover

- **Motion.** All pictures are taken under reduced motion: no petals in flight, crowd steps, flying confetti, fades or running clips.
- **Words, tags and chips over the race**, except at one moment (19.5 s of a 30 s race, 12 runners). The arena views hide them, so their VI and EN hashes are equal.
- **The picture behind the panels** on the race page: the canvas is hidden there.
- **The finish**: Finishing and Verification, the finish burst and the wait before the Podium. The `finish` view is the camera's place, not a finished race.
- **Sizes and states:** phones and any window but 1920 × 1080; 1 or 2 finishers; 200 runners; a race the clock decides; hover, focus and error notices; the stop dialog.
- **The Reveal in English**, and Rules as it first opens. Rules is taken after New race, with the theme already picked.
- **The theme select on Setup**: hidden, with only its left, top and height compared.
- **Which pixel changed.** The files hold hashes, not pictures: a red case names the screen and nothing more.

## Running them

```bash
pnpm exec playwright test e2e/theme-records.spec.ts e2e/journey-budget.spec.ts
```

About 13 minutes with one worker, 4 with `--workers=4 --fully-parallel`.

**If Chrome has updated since**, every hash can change with no change in the game. Then record again at `399b8c46` in a clean worktree with this item's `e2e/` files, and compare with those. If `main` is merged in and it changed the game, record again at the new merge base and change the commit and the two sizes above.
