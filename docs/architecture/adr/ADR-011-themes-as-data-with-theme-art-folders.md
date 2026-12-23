# ADR-011: Themes are one data list; each theme has its own sprite folder and switches code-drawn decorations

**Status:** accepted (Virgo at G0 of SB-WI-20261222-01-v1, 2026-12-22: "Accept Brief v1 (Recommended)")
**Date:** 2026-12-22
**Decision-makers:** Virgo (at G0) · **Consulted:** solution-strategist-agent · **Informed:** the FE lane (code and art), QA
**Work item:** WI-20261222-01 · **Analysis record:** AR-WI-20261222-01 (§3 of `docs/delivery/WI-20261222-01/solution-brief.md`) · **Readiness:** RR-WI-20261222-01-r1 (READY-WITH-ASSUMPTIONS)
**Requirements:** `docs/discovery/werewolf-chase/wi-20261222-01/requirements-delta.md` (version 12 delta, accepted by Virgo on 2026-12-22)
**Extends:** ADR-002 (code-drawn roster art: theme sets are made on the same route) and ADR-007 (code-drawn scenery by course position: palettes and decorations now come from the picked theme). Neither is superseded.

> In the context of Virgo's request to race the characters and the landscape in a Christmas look picked as a theme, "the next is new year concept", facing a two-day deadline, a 10,240 B JS allowance and a Normal look that must not change, we decided for a theme list held as data in `src/styles/themes.ts`, one sprite folder per theme with a role index and a per-role fallback to the normal set, and code-drawn decorations switched on per theme, and neglected a separate Christmas build, runtime paint-over and deferring, to achieve a theme the host picks on Setup that a New Year item can add as one entry and one folder, accepting a trunk change to the sprite loader and the scenery draw that every race runs.

## Context and problem statement

Sprite URLs come from one function, `spriteUrl` (`src/arena/assets.ts`), and both strip caches are keyed by role id only. The scenery reads fixed palettes (`SCENE.s1` to `s5`) and fixed colours (`COLOR` in `scenery-draw.ts`, plus the ring centre in `arena.ts`). Christmas needs other strips and other colours, picked on Setup, with Normal intact and New Year next.

## Decision drivers

DRV-01 Normal unchanged; DRV-02 a new theme is data; DRV-03 the right strips after a switch, with fallback; DRV-04 200 runners at NFR-01 with snow; DRV-05 ≤ 10,240 B gzipped JS and no landscape image; DRV-06 fairness (Brief §4).

## Considered options

- OPT-0 Defer: no Christmas look this year.
- OPT-1 Theme list as data, a sprite folder per theme with `index.json`, decorations switched per theme in the existing draw code.
- OPT-2 A separate Christmas build (a Vite mode with other palettes and sprite path), deployed instead of Normal.
- OPT-3 Runtime paint-over: keep the normal strips; draw the hat on the canvas per frame at the head position, and tint the scenery with a filter.

## Decision outcome

Chosen option: "OPT-1", because it is the only one that gives a picker (Virgo: "select as theme"), keeps Normal reachable in the same build and makes the next theme an entry plus a folder. OPT-2 has no picker and doubles the deploy; OPT-3 cannot show the 75 outfits and needs per-frame head positions the strips do not carry.

### Consequences

- Good, because `spriteUrl` stays the only path (FR-32): the find list and podium follow the theme with no change of their own.
- Good, because the Normal entry is today's values, and a hash check proves it.
- Bad, because `assets.ts`, `scenery-draw.ts`, `arena.ts`, `shell.ts` and `options.ts` are trunk files every race runs.
- Bad, because the Christmas folder adds up to 7,100,000 B to the site (NFR-77, Brief v2, raised by Virgo on 2026-12-23) and a switch loads about 1 MB of strips.
- Neutral: a new decoration kind (fireworks) still needs code (NG-60).

### Confirmation

`themes.test.ts` adds a third entry and resolves its URLs (NFR-80). `e2e/theme-landscape.spec.ts` matches the Normal hashes recorded at the merge base. `journey-budget.spec.ts` bounds the JS and the images. The Brief's AC-FE-01 to AC-FE-16 carry the rest.

## Pros and cons of the options

### OPT-0 Defer

- Bad, because Christmas is on 2026-12-25 and the 75 approved sheets stay unused.

### OPT-1 Theme list as data

- Good, because Normal's code path and data are the same objects, checked by hash.
- Bad, because the loader learns a second folder and a fallback.

### OPT-2 Separate build

- Good, because the Normal build is untouched.
- Bad, because there is no picker, two sites to deploy, and New Year is a third build.

### OPT-3 Runtime paint-over

- Good, because no new sprite files.
- Bad, because outfits cannot be painted over, and hats per frame need head positions and a draw call per runner at 200 runners.
