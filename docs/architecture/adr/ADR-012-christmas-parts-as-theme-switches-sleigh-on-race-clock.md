# ADR-012: Christmas suite parts are theme-entry switches; the sleigh follows the race clock; wording reaches three screens only

**Status:** accepted, 2026-12-23 (Virgo at G0: "Accept Brief v1 (Recommended)", SB-WI-20261223-01-v1, ADR-012)
**Date:** 2026-12-23
**Decision-makers:** Virgo (at G0) · **Consulted:** solution-strategist-agent · **Informed:** the FE lane (arena and screens), QA
**Work item:** WI-20261223-01 · **Analysis record:** AR-WI-20261223-01 (§3 of `docs/delivery/WI-20261223-01/solution-brief.md`) · **Readiness:** RR-WI-20261223-01-r1 (READY-WITH-ASSUMPTIONS)
**Requirements:** `docs/discovery/werewolf-chase/wi-20261223-01/requirements-delta.md` (version 13 delta, accepted by Virgo on 2026-12-23)
**Extends:** ADR-011 (themes as data) and ADR-007 (scenery by course position), with one exception to ADR-007 for the sleigh. Neither is superseded.

> In the context of Virgo's Christmas "full suite", facing one working day and a Normal look that must stay pixel-identical, we decided for eight part switches in the theme entry, a sleigh placed by elapsed race time from the snapshot, HTML greeting chips, and words and décor handed to three screens only. We neglected a page-wide theme class, an all-canvas build and deferring, to get parts that ship or switch off one by one, accepting another change to trunk (shared code every race runs) and one scenery part that moves with race time.

## Context and problem statement

ADR-011 keeps a theme as one entry in `src/styles/themes.ts`. No screen's décor or wording depends on it (NG-54 of version 12), and every scenery part follows course position (ADR-007, BR-16). Version 13 adds a sleigh timed by the race, text in the race and themed screens, each approved or switched off alone by 2026-12-24 (Q-134).

## Decision drivers

| ID | Driver |
|---|---|
| DRV-01 | Normal identical |
| DRV-02 | nothing reaches the engine |
| DRV-03 | each part off alone |
| DRV-04 | frame rate |
| DRV-05 | byte budgets |
| DRV-06 | words on three screens only |
| DRV-07 | greetings readable, never over a runner |

## Considered options

| Option | Approach | Verdict |
|---|---|---|
| OPT-0 | Defer: ship version 12 only | rejected: meets none of the ask |
| OPT-1 | Switches in the theme entry; arena parts on the scenery graphics; sleigh from snapshot elapsed time; HTML greeting chips; worded strings and décor passed to three screens | chosen |
| OPT-2 | A page-wide `data-theme` class, overrides merged into `ctx.strings`, a sleigh tweened on the scene clock | rejected: rewords five screens (A-575), sleigh on wall time (FR-190) |
| OPT-3 | All in the canvas: greetings as Phaser text, screen décor as a canvas backdrop | rejected: canvas fonts break Vietnamese (A-573), no panel hide rule (FR-193), no screen-reader text |

## Decision outcome

Chosen option: "OPT-1", because it alone meets DRV-03, DRV-06 and DRV-07 together, reusing ADR-011's entry, the arch-chip pattern and `Texts.setLang`.

### Consequences

- Good, because a part goes off by one boolean, and Normal has every switch off.
- Good, because the sleigh is a pure function of `clockSeconds` and `remainingMs`.
- Bad, because `scenery-draw.ts`, `arena.ts`, `overlay.ts` and `shell.ts` are trunk files again.
- Bad, because BR-16 gains an exception a later change could widen (RK-71).

### Confirmation

Brief AC-FE-02 (switches), AC-FE-03 (sleigh purity), AC-FE-07 and AC-FE-14 (greetings, frame rate), AC-FE-11 (15 Normal hashes), AC-FE-12 (fairness), AC-FE-13 (budgets), AC-FE-15 (wording scope).

## Pros and cons of the options

| Option | Good | Bad |
|---|---|---|
| OPT-0 | no risk | no Santa, greeting or dressed screens |
| OPT-1 | every part is data | the shell routes a theme to three screens |
| OPT-2 | least code | the two rejections above |
| OPT-3 | one draw path | fonts, hide rule, accessibility |

## More information

Revisit when a part must react to runners or places (crosses BR-31), or a theme needs words on other screens.
