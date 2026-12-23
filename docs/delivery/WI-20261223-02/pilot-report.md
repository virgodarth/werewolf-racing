# Sprite pilot report (WI-20261223-02, T-FE-34, FR-221 b)

**Status:** interim. The 4 kit sets are staged; the 4 outfit sets wait on sheet gate 1, so the projection is not computed yet and `theme_gates.py --theme newyear --pilot-report` fails until they exist. Measured on commit 78efad3 from `/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear` (git-ignored).

## Staged sets

Bytes are every file of the set folder (four strips as PNG and WebP, rig, anim, provenance).

| Role | Kind | Bytes |
|---|---|---|
| V020 | kit (pet) | 38863 |
| W095 | kit (pet) | 40875 |
| I156 | kit | 32934 |
| V028 | kit | 38599 |

The four WebP strips per role: V020 6,920 B, W095 7,260 B, I156 4,938 B, V028 7,166 B, all under the 15,000 B role cap. The same roles' normal sets are 34,772, 35,562, 30,175 and 33,173 B, so the kit adds 2,759 to 5,426 B a role (mean 4,397 B).

Kit mean: 37,818 B. For the 120 kit roles alone, 120 × 37,818 × 1.15 = 5,218,884 B (an interim figure, not the projection below).

## Projection

Projection: pending (needs the 4 outfit sets, two of them mounted, after sheet gate 1). Formula: (75 × mean outfit bytes without mount + 15 × extra bytes of a mounted outfit + 120 × mean kit bytes) × 1.15.

## Frame rate

[frame-rate-pilot.md](perf/frame-rate-pilot.md): FE/code's run (AC-FE-11) with `PILOT_DIR=/Users/devvirgo/Workspace/primetech/werewolf-racing/art/work/staging/newyear`. Not run yet; it needs the 8 staged sets.
