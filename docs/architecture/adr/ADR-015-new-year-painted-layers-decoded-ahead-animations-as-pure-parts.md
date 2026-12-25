# ADR-015: New Year scenery is painted image layers, decoded a setting ahead; its animations are pure parts with one switch each; the race UI is dressed from the theme entry

**Status:** accepted (Virgo at G0 of Brief v3, 2026-12-24). Amended by requirements revision 3.1 (A-840): the layers are drawn without an image model, not with agent-sprite-forge. The blend between two different layer sets is not fixed yet, so only S1 is listed.
**Date:** 2026-12-23
**Decision-makers:** Virgo (at G0 of Brief v2) · **Consulted:** solution-strategist-agent · **Informed:** the FE lane (code and art), QA, RV
**Work item:** WI-20261223-02 · **Analysis record:** AR-WI-20261223-02-v2 (§3 of `docs/delivery/WI-20261223-02/solution-brief-v2.md`) · **Readiness:** RR-WI-20261223-02-r1 (READY-WITH-ASSUMPTIONS), re-checked in Brief v2 §12
**Requirements:** `docs/discovery/werewolf-chase/wi-20261223-02/requirements-delta.md` (version 14 revision 2, accepted by Virgo at P2 on 2026-12-23)
**Extends:** ADR-013 (date windows, extras in strips and two merges stand). **Departs from** ADR-007 (scenery code-drawn by course position) for the New Year theme only, and adds BR-50's race-clock exception as ADR-012 did for the sleigh. Neither is superseded.

> In the context of Virgo's Tết-market mockup, with 200 runners, a 55 fps floor and a 3.5 MB image cap, we decided for four painted WebP layers per setting drawn as parallax tile sprites, a manifest of approved settings with the Chợ Tết layers as fallback, decoding off the main thread one setting ahead, and every animation a pure function with its own switch. We neglected one long painted panorama, a code-drawn imitation of the mockup and deferring, to get the mockup's look with a bounded memory and decode cost, accepting the first image scenery in the game and a new loader with its own failure path.

## Context and problem statement

Revision 1 drew New Year in code (ADR-007). Virgo replaced it with his mockup: painted layers made with agent-sprite-forge, ten animations (seven on), fireworks at the finish, a New Year race UI and a celebrate clip. Normal and Christmas must stay pixel-identical, the result untouched, and the decode must cause no hitch in a race (NFR-132).

## Decision drivers

| ID | Driver |
|---|---|
| DRV-01 | Normal and Christmas identical, race UI included |
| DRV-03 | nothing new reaches the engine; lion dance and burst read only the clock and `finishedCount` |
| DRV-04 | frame rate at 200 runners with every kept part |
| DRV-05 | image cap 3.5 MB, texture memory ≤ 64 MB, 0 decode long tasks |
| DRV-06 | M1 on 30 Dec with one setting's layers, M2 on 4 Feb with five, M2 as data only |
| DRV-07 | still under reduced motion and on the still toggle; flash-safe fireworks |

## Considered options

| Option | Approach | Verdict |
|---|---|---|
| OPT-0 | Defer: no New Year theme this season (revision 1's night cannot ship: Virgo replaced it) | rejected: Christmas stays the default through Tết |
| OPT-1 | 4 layers per setting as tile sprites with parallax; `bg/index.json` lists approved settings, the rest reuse S1; decode by `createImageBitmap`, at most S1 + current + next resident; animations as pure functions on anchors; race UI ornaments by CSS from the entry | chosen |
| OPT-2 | One long painted panorama per setting, no tiling, no parallax | rejected: 5 × 2,731 px wide per depth or a 20,000 px strip breaks NFR-131's 4,096 px and 64 MB caps; no depth |
| OPT-3 | Imitate the mockup in code (no image model) | rejected: misses "Image layers (sprite-forge)"; the code would exceed the 10,240 B JS allowance |

## Decision outcome

Chosen option: "OPT-1", because it alone meets the mockup look within NFR-130 to NFR-132 and lets M2 add four settings as files and a manifest, with no code change beyond switch data.

### Consequences

- Good, because a setting that fails, decodes late or is not approved shows the S1 layers, never a blank.
- Good, because every animation goes off by one boolean, and the still toggle and reduced motion share one still path.
- Bad, because image files now ship for a theme's scenery (NFR-133 widens NFR-84's rule for New Year only).
- Bad, because `scenery-draw.ts`, `arena.ts`, `overlay.ts` and the arena screen change again, and Normal runs beside the new path.
- Bad, because the lion dance and the finish burst widen BR-16's exception (BR-50).

### Confirmation

Brief v2 AC-FE-41 (loader, residency, decode), AC-FE-42 (renderer), AC-FE-44 (lion dance purity), AC-FE-15 (Normal and Christmas hashes, race UI), AC-FE-16 (fairness), AC-FE-19 and AC-FE-51 (frame rate and cost).

## Pros and cons of the options

| Option | Good | Bad |
|---|---|---|
| OPT-0 | no risk | no New Year look this season |
| OPT-1 | mockup look; bounded memory; M2 as data | first image scenery; new loader |
| OPT-2 | simplest draw | breaks texture caps; flat |
| OPT-3 | no image files | not the asked route; JS budget |

## More information

Revisit when a second theme wants image layers (make the loader theme-neutral data), or when NFR-131's texture memory blocks a weaker event machine.
