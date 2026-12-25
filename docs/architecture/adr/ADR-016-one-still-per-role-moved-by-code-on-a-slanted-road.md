# ADR-016: One picture per role, moved by code, on a slanted road that a theme switches on

**Status:** accepted (Virgo, at G0, 2026-12-26)
**Date:** 2026-12-25
**Decision-makers:** Virgo (at G0)
**Work item:** WI-20261225-03 · **Analysis record:** AR-WI-20261225-03 (§3 of `docs/delivery/WI-20261225-03/solution-brief.md`) · **Readiness:** RR-WI-20261225-03-r1 (READY-WITH-ASSUMPTIONS)
**Extends:** ADR-003 (textures on demand), ADR-011 (themes as data). Neither is superseded.

> In the context of Virgo's chibi dark-fantasy design for Normal, facing 195 painted characters with one pose each and two other looks that must not change, we decided for one still per role moved by a pure function, and a slanted road and dark HUD switched on by the theme entry, and neglected frame strips baked from the stills and a second arena, to achieve a cast of about 1.3 MB that hops at the screen's frame rate, accepting that legs do not run.

## Context and problem statement

Virgo's picture shows each role once, and he chose "Hop and bounce". Today every role is four strips of 8 frames, the race is drawn at 1280 x 720 with hard pixel edges, and the road is level.

## Decision drivers

- DRV-01 200 runners at median ≥ 55 fps, 1% low ≥ 45 fps
- DRV-02 the cast ≤ 3,000,000 B; textures ≤ 128 MB on this Mac, ≤ 64 MB in a phone-size window
- DRV-03 the race looks like Virgo's pictures at full HD
- DRV-04 Christmas and New Year: 0 changed pixels
- DRV-05 build cost

## Considered options

- OPT-0 Defer
- OPT-1 One still per role, moved by code in the arena
- OPT-2 Four strips per role, baked from the still by the art tools
- OPT-3 A second arena for Normal

## Decision outcome

Chosen option: "OPT-1 One still per role, moved by code in the arena", because it meets DRV-02 with room to spare and keeps painted detail at every size (DRV-03). It scores the same as OPT-3 (4.60 each in the Brief). It wins because with two arenas every later fix to tags, find or finish would be made twice. The theme entry gains two fields, `stills` and `road`; where they are null the code path of today runs unchanged (DRV-04).

### Consequences

- Good, because 195 stills weigh about 1.3 MB and hold about 29 MB of texture.
- Good, because setting both fields to null restores today's Normal.
- Bad, because legs do not run, and a later wish for running legs needs new artwork.
- Bad, because the arena keeps two ways to draw a character until Christmas and New Year move over.

### Confirmation

The hash checks of Christmas and New Year (AC-FE-10), the size and memory checks (AC-FE-02, AC-FE-13) and one measured race (AC-FE-11).

## Pros and cons of the options

### OPT-1 One still per role, moved by code in the arena

- Good, because the movement is continuous, not tied to 8 drawn frames.
- Bad, because the podium and the find list need the same function.

### OPT-2 Four strips per role, baked from the still by the art tools

- Good, because no code that loads or draws characters changes.
- Bad, because simpler converted characters already came to 6.4 to 17.8 MB, and a found runner at twice the size is blurred.

### OPT-3 A second arena for Normal

- Good, because the other looks cannot be touched by mistake.
- Bad, because tags, find, finish and progress would exist twice.

## More information

**Revisit when:** Virgo rejects the hop at the first gate, or Christmas or New Year moves to this design.
