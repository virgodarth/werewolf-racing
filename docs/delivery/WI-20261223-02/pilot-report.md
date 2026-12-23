# Sprite pilot report (WI-20261223-02, T-FE-34, FR-221 b)

**Status:** the 8 pilot sets are staged for sprite gate 1. Bytes and projection are measured from `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear` (git-ignored); the tools that drew them are at commit b6d2e34 plus this report's commit. The frame rate is FE/code's run (AC-FE-11), not yet made.

## Staged sets

Bytes are every file of the set folder: the four strips as PNG and WebP, rig, anim and provenance, as they would ship under `public/art/themes/newyear/`.

| Role | Kind | Bytes | Four WebP strips | Normal set |
|---|---|---|---|---|
| V001 | outfit | 45557 | 8386 | 36999 |
| W076 | outfit | 43599 | 8214 | 35615 |
| I149 | outfit, mounted | 43996 | 5872 | 34588 |
| N178 | outfit, mounted | 37148 | 4434 | 30963 |
| V020 | kit (pet) | 39519 | 7028 | 34772 |
| W095 | kit (pet) | 41204 | 7312 | 35562 |
| I156 | kit | 35458 | 5876 | 30175 |
| V028 | kit | 39184 | 7322 | 33173 |

Every role's four WebP strips are under the 15,000 B role cap (largest V001, 8,386 B).

## Projection

Means: outfit without mount 44,578 B; mounted outfit 40,572 B; kit 38,841.25 B. A mounted set is 4,006 B *smaller* than an unmounted outfit here: the rider at 0.75 height carries fewer detailed pixels than the full figure, and the mount is a few flat colours. So the mount term is negative.

(75 × 44,578 + 15 × (40,572 − 44,578) + 120 × 38,841.25) × 1.15

Projection: 9135842 B

That is under the 10,000,000 B warning line, by about 0.86 MB (9 %). For comparison the Christmas folder is about 7.05 MB. Virgo sets the folder cap at sprite gate 1 (A-707, a `cap` row in `art/themes/newyear/gates.md`).

## Frame rate

[frame-rate-pilot.md](perf/frame-rate-pilot.md): FE/code's run (AC-FE-11) with `PILOT_DIR=/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear`. Its figures go here when it is made.
