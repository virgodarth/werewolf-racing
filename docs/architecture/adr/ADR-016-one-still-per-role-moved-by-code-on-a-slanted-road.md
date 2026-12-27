# ADR-016: One painted sheet a role, cut into parts that run, on a slanted road that a theme switches on

**Status:** accepted (Virgo, at G0: the road and theme fields with Brief version 1, the characters with version 3, both 2026-12-26)
**Date:** 2026-12-25
**Decision-makers:** Virgo (at G0)
**Work item:** WI-20261225-03 · **Analysis record:** AR-WI-20261225-03 (§3 of the Brief, version 3, in `docs/delivery/WI-20261225-03/`) · **Readiness:** RR-WI-20261225-03-r1 (READY-WITH-ASSUMPTIONS)
**Extends:** ADR-003 (textures on demand), ADR-011 (themes as data). Neither is superseded.

> In the context of Virgo's chibi dark-fantasy design for Normal, facing 195 characters who must run and turn and two other looks that must not change, we decided for one painted sheet of 8 figures a role, from which a tool builds 8 running poses, standing views moved by a pure function, and a slanted road and dark HUD switched on by the theme entry, and neglected four painted strips a role and a second arena, to achieve running characters in six directions for about 5.8 MB before a race, accepting a table of joints per body kind and running poses in one direction only.

**Amended 2026-12-26.** Version 1 moved one still for every state, with a hop for running. Virgo: "why it jump? I need it runner?". A second version, 8 painted running poses a role, was never accepted. He then approved the witch, whose run is built from her painted parts ("Yes, use her"), and asked for all six directions in the game. This page records that; the file name keeps the old wording.

## Context and problem statement

Virgo makes one sheet a role with his own tool. Today every role is four strips of 8 frames, the race is drawn at 1280 x 720 with hard pixel edges, and the road is level.

## Decision drivers

- DRV-01 200 runners at median ≥ 55 fps, 1% low ≥ 45 fps
- DRV-02 characters loaded before a race ≤ 8,000,000 B, all character files ≤ 45,000,000 B; textures ≤ 192 MB on this Mac, ≤ 64 MB in a phone-size window
- DRV-03 the race looks like Virgo's pictures at full HD
- DRV-04 Christmas and New Year: 0 changed pixels
- DRV-05 build cost

## Considered options

- OPT-0 Defer
- OPT-1 One painted sheet a role, cut into parts
- OPT-2 Four painted strips per role
- OPT-3 A second arena for Normal

## Decision outcome

Chosen option: "OPT-1 One painted sheet a role, cut into parts", because it meets DRV-02, needs 8 painted figures a role instead of 32, and keeps painted detail at every size (DRV-03). It scores the same as OPT-3 (4.40 each in the Brief). It wins because with two arenas every later fix to tags, find or finish would be made twice. The theme entry gains two fields, `stills` and `road`; where they are null the code path of today runs unchanged (DRV-04).

### Consequences

- Good, because the legs run, the characters turn, and a role costs 30 KB before a race, with about 97 MB of texture for all on this Mac.
- Good, because setting both fields to null restores today's Normal.
- Bad, because one leg movement does not suit every body: each body kind needs its own joints, and an odd body its own painted poses.
- Bad, because the arena keeps two ways to draw a character until Christmas and New Year move over.

### Confirmation

The hash checks of Christmas and New Year (AC-FE-10), the size and memory checks (AC-FE-02, AC-FE-13) and one measured race (AC-FE-11).

## Pros and cons of the options

### OPT-1 One painted sheet a role, cut into parts

- Good, because running poses share one painting, so they cannot flicker.
- Bad, because the podium and the find list need the same function.

### OPT-2 Four painted strips per role

- Good, because every state is drawn.
- Bad, because it needs 32 painted poses a role and about 17 MB before a race, over the limit.

### OPT-3 A second arena for Normal

- Good, because the other looks cannot be touched by mistake.
- Bad, because tags, find, finish and progress would exist twice.

## More information

**Revisit when:** a body kind among the first 8 roles does not run convincingly after three tries, or Christmas or New Year moves to this design.

