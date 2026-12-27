# ADR-018: Gaps between runners are drawn wider than true, with the leader at 65% of the width

**Status:** accepted (Virgo, at G0, 2026-12-27)
**Date:** 2026-12-27
**Decision-makers:** Virgo (at G0) · **Consulted:** solution-strategist · **Informed:** the WI-20261225-03 session
**Work item:** WI-20261227-01 · **Analysis record:** AR-WI-20261227-01 · **Readiness:** RR-WI-20261227-01-r1 (READY-WITH-ASSUMPTIONS)
**Extends:** ADR-014 (course length follows the clock), which stays in force

> In the context of races with up to 200 runners, facing a pack squeezed into the left 40% of the track, we decided for drawing the leader at 65% and the gaps wider than they are, and neglected smaller sprites, a closer camera and doing nothing, to achieve runners the audience can tell apart, accepting that distances look larger than they are until the last stretch.

## Context and problem statement

At 60 s, 81% of runners on screen (Normal) cover, or are covered by, another by more than half. Zooming in would change run speed (ADR-014).

## Decision drivers

- DRV-01 crowding ≤ 60% Normal, ≤ 50% New Year at 60 to 180 s; ≤ 65% and ≤ 55% at 30 s
- DRV-02 at most 8% of runners sliding back at 60 to 180 s; 15% at 30 s
- DRV-03 results and order unchanged
- DRV-04 run speed and frame rate as today

## Considered options

- OPT-0 Defer
- OPT-1 Spread the pack
- OPT-2 Spread the pack, sprites 20% smaller
- OPT-3 Closer camera for the first 6 s

## Decision outcome

Chosen option: "OPT-1 Spread the pack", because the prototype meets DRV-01 and DRV-02 and keeps the order, and Virgo chose it ("A: spread the pack", then "Smooth start").

**Scope:** 50 or more names, clock 180 s or less, leader followed. Everything eases back to today's view from 85% to 97% of the course. Other races, a found runner and the Verification still keep today's view.

Only the runners are widened, by one factor measured from the leader, so the order can't change.

### Consequences

- Good, because the empty right side of the track is used.
- Bad, because a runner can pass a 10% marker on screen later than it does in the race.

### Confirmation

`spread.stat.test.ts` (DRV-01, DRV-02, order), the seeded replay (DRV-03), `speed.stat.test.ts` and `tet-speed.spec.ts` (DRV-04).

## Pros and cons of the options

### OPT-0 Defer

- Bad, because crowding at 60 s stays 81 / 72 (Normal / New Year).

### OPT-1 Spread the pack

- Good, because crowding at 60 s falls from 81 / 72 to 55 / 45.
- Bad, because a few runners (8 or 9 of 200) are off the left edge at times.

### OPT-2 Spread the pack, sprites 20% smaller

- Good, because crowding falls furthest, to 39 / 30 without the smooth start.
- Bad, because characters are drawn below the 0.5x size Virgo accepted.

### OPT-3 Closer camera for the first 6 s

- Bad, because the start runs three times faster, against ADR-014, for 4 points.

## More information

Revisit when the slanted road merges. Figures: `docs/delivery/WI-20261227-01/evidence/figures-a647a12f.txt`.
