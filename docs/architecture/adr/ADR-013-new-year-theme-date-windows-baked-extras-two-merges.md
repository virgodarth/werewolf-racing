# ADR-013: New Year is a third theme entry; the default follows date windows held as data; extras and kits are baked into the strips; one Brief ships in two merges

**Status:** accepted (Virgo at G0 of Brief v3, 2026-12-24). Amended by requirements revision 3 (2026-12-23): Tết kits, mounts and auras replace the outfits and extras; roles keep their own clothes. Superseded in part by ADR-015: the scenery is painted layers, not drawn landscape kinds, and there are 11 animation switches, not 14.
**Date:** 2026-12-23
**Decision-makers:** Virgo (at G0) · **Consulted:** solution-strategist-agent · **Informed:** the FE lane (code and art), QA
**Work item:** WI-20261223-02 · **Analysis record:** AR-WI-20261223-02 (§3 of `docs/delivery/WI-20261223-02/solution-brief.md`) · **Readiness:** RR-WI-20261223-02-r1 (READY-WITH-ASSUMPTIONS)
**Requirements:** `docs/discovery/werewolf-chase/wi-20261223-02/requirements-delta.md` (version 14, accepted by Virgo on 2026-12-23)
**Extends:** ADR-011 (themes as data) and ADR-012 (parts as theme switches). It replaces ADR-011's single `isDefault` flag with date windows; neither ADR is superseded.

> In the context of a New Year theme that must be on screen by 31 Dec and complete by Tết, with 200 runners and a 55 fps floor, we decided for a third theme entry with date windows and season rows as data read once at load, extras and kit parts drawn into each role's strips, 14 new part switches on version 13's `parts`, and one Brief delivered in two merges. We neglected runtime-layered kits and extras, a split into two work items, and deferring, to keep one sprite per runner and one cap decision, accepting larger strips, a trunk change to the loader, options and scenery, and a test suite that must pin the date.

## Context and problem statement

ADR-011 makes a theme one entry in `src/styles/themes.ts` with one default. ADR-012 adds per-part switches. Version 14 adds a theme whose default depends on the calendar, extras that enlarge each runner (wings, auras, mounts), kits for 120 roles, 14 landscape kinds, and a visible notice when a theme's index fails (CR-02).

## Decision drivers

| ID | Driver |
|---|---|
| DRV-01 | Normal identical |
| DRV-02 | Christmas as merged |
| DRV-03 | the theme and the date never reach the engine |
| DRV-04 | frame rate at 200 runners |
| DRV-05 | byte budgets and the art cap |
| DRV-06 | merges on 30 Dec and 4 Feb |
| DRV-07 | no flash, still under reduced motion, tags readable |

## Considered options

| Option | Approach | Verdict |
|---|---|---|
| OPT-0 | Defer: no New Year theme | rejected: Christmas stays the default through Tết |
| OPT-1 | Third entry; `windows` and `SEASONS` in `themes.ts`, one pure `pickDefault`; extras and kits drawn into strips; 14 switches on `parts`; CR-02 retry in the loader; one Brief, two increments | chosen |
| OPT-2 | As OPT-1, but kits and extras as a second sprite per runner from a shared atlas | rejected: 400 sprites per frame, no attach points in the strips, a mount cannot sit under a rider at 0.75 |
| OPT-3 | OPT-1 split into two work items, code and kits by 30 Dec, outfits by 4 Feb | rejected: a second G0 and shaping round in January, the cap and sheet rules decided twice, and the second item holds no code |

## Decision outcome

Chosen option: "OPT-1", because only it keeps one sprite per runner (A-628), keeps the date out of every module but the options module, and holds the cap and the gate trail in one place.

### Consequences

- Good, because a new season is one row and a new theme stays data plus draw code by part.
- Good, because the second increment changes only art files and their index, so it is reviewed as data.
- Bad, because extras make strips larger; the cap is set only after the pilot (RK-81).
- Bad, because `themes.ts`, `options.ts`, `assets.ts`, `scenery-draw.ts` and `shell.ts` change again, after version 13.
- Bad, because the e2e suite now depends on the date unless `openApp` pins it.

### Confirmation

Brief AC-FE-03 (date rule), AC-FE-11 and AC-FE-19 (frame rate), AC-FE-14 (CR-02), AC-FE-15 (Normal and Christmas hashes), AC-FE-16 (fairness), AC-FE-17 (budgets), AC-FE-36 (cap).

## Pros and cons of the options

| Option | Good | Bad |
|---|---|---|
| OPT-0 | no risk | no New Year look; Christmas shown at Tết |
| OPT-1 | one sprite per runner; date as data | bigger strips; trunk files again |
| OPT-2 | far fewer art bytes for kits | doubles sprites; new anchor data per frame |
| OPT-3 | smaller first review | two Briefs for one theme |

## More information

Revisit when a theme needs an effect that reacts to runners (crosses BR-42), or when the shipped art passes R-011's 15 MB initial download.
