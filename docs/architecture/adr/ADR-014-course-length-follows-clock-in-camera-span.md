# ADR-014: The course length follows the clock in the camera span; the engine track stays 1.0; the final-stretch zoom waits for 85%

**Status:** accepted (Virgo, at G0, 2026-12-23)
**Date:** 2026-12-23
**Decision-makers:** Virgo (at G0)
**Work item:** WI-20261223-03 · **Analysis record:** AR-WI-20261223-03 (§3 of `docs/delivery/WI-20261223-03/solution-brief.md`) · **Readiness:** RR-WI-20261223-03-r1 (READY-WITH-ASSUMPTIONS)
**Requirements:** `docs/discovery/werewolf-chase/wi-20261223-03/requirements-delta.md` (version 15, accepted 2026-12-23; Q-170, Q-173)
**Extends:** ADR-005 (pacing: a 600 s preset entry and row) and ADR-007 (settings keep their track shares; its 4% blend now scales with k up to 0.16 of the track, its 0.5% label distance with k). Neither is superseded.

> In the context of Virgo's ask that every clock runs at the 180 s on-screen speed (±10% of the 180 s scroll rate from the gun to the leader at 85% of the course), we decided to multiply the camera's span limits by k = 180 ÷ clock and, above 180 s, the fit to the top 10 by k too; to multiply the setting blend (capped at 0.16) and label switch by k and divide the snow drift by k; to hold the final-stretch zoom until the leader reaches 85%; and to add a 600 s Marathon preset with its pacing row. We neglected a longer engine track, accepting that small fields at long clocks lose part of their top 10 from view.

**Amended 2026-12-25 (Virgo, "Yes, widen it"):** the referee still uses max(k, 1) instead of k, because at 600 s place 2 or 3 was outside the picture in 13 of 120 simulated races. For the still only, this replaces assumption A-722 and the k scaling in AC-FE-05; `e2e/qa-wi03-harness.spec.ts` TC-Q09 checks it. The view limits during the race are unchanged. Separately, as a code review fix, the camera's settle distance scales with min(k, 1), so long races zoom without a last-frame jump.

## Context and problem statement

The track is 1.0 at every clock and the base crossing time about 0.9 × clock, so with 200 runners at the 5% span the speed is 905 px/s at 30 s against 155 at 180 s (`docs/discovery/werewolf-chase/wi-20261223-03/context-note.md`). The zoom (FR-57) starts on time remaining: about 37% of a 30 s race; without a hold, 30 s runs 10.5% to 13.8% above the 180 s rate, outside the ±10% gate (approximation, delta A-681).

## Decision drivers

| ID | Driver (Brief §4) |
|---|---|
| DRV-01 | speed: ±10% of R(N) to the leader at 85%, every preset |
| DRV-02 | replays: 100% same winner and order, 30 to 300 s |
| DRV-03 | 180 s: 7 arena hashes equal |
| DRV-04 | frame rate: median ≥ 55 fps, 1% low ≥ 45, 200 runners at 600 s and 30 s |
| DRV-05 | bytes: gzipped JS ≤ base + 10,240 B |
| DRV-06 | tags: NFR-45, NFR-46 pass at 30 s and 60 s |
| - | build cost beside WI-20261223-01 |

## Considered options

| Option | Approach | Verdict |
|---|---|---|
| OPT-0 | Defer | rejected: ask not met |
| OPT-1 | Span limits × k, fit × min(1, k); blend and label × k, snow drift ÷ k; zoom held to 85%; 600 s row | chosen |
| OPT-2 | Engine track length = clock ÷ 180 | rejected: every result changes; Virgo chose arena only (Q-170) |
| OPT-3 | Span from the pacing table for a fixed px/s | rejected: arena coupled to pacing; departs from FR-241 |

Q-173 (a), gating only to the time-based zoom, was declined by Virgo; not scored.

## Decision outcome

Chosen option: "OPT-1", the only one meeting DRV-01 and DRV-02 with FR-241's formula. At 180 s k is 1 and the hold changes nothing (A-690, approximation; AC-FE-07 checks each run).

### Consequences

| Kind | Consequence |
|---|---|
| Good | the engine changes by one preset entry and one row; 30 to 300 s replay identically |
| Good | `courseK`, the one function returning k, is the kill switch: returning 1 restores today's span (the 85% hold stays) |
| Good | the Marathon goes by dropping 600 from `PRESETS` and the harness copy (Brief §10) |
| Bad | the default 60 s race shows a view 3× wider |
| Bad | 60 s arena hashes change and every setup-screen hash changes (seventh button): re-recorded once (Q-171) |
| Bad | trunk files overlap WI-20261223-01's two unmerged branches: two build waves |
| Bad | 30 s draws far more runners; its frame floor is unproven (RK-95) |
| Bad | at 300 s and 600 s, 8 to 10 runners keep on average 74% to 90% of their top 10 in view (approximation, Q-172); at 30 s and 60 s the final-stretch panel shows before the zoom (RK-102) |

### Confirmation

Brief AC-FE-02 to AC-FE-05, AC-FE-07 to AC-FE-12; TC-Q09 for the amended referee still.

## Pros and cons of the options

| Option | Good | Bad |
|---|---|---|
| OPT-0 | no risk | ask not met |
| OPT-1 | appearance only, one seam | trunk camera; 30 s frame rate unproven |
| OPT-2 | a longer world | every result changes |
| OPT-3 | exact speed per field size | arena reads engine pacing |

## More information

Revisit for a non-preset clock (NG-80), or if 30 s misses NFR-122 and k needs a cap (RK-95).
