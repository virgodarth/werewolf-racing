## Stage return: WI-20261223-02/RV attempt 7

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v4 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T15:18:00Z

No S1, S2 or S3. A fast review of 0989c005..7b8f9aed (src/ and S1's art) for what could hurt a live event. Read with git and grep only: no test, build or browser run, and this envelope's format check was not run.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-7-01 | S4-low | src/arena/track-scenery.fixture.json | [quality] 🟢 The guard for Normal and Christmas was recorded again from the new code, so it can't show that only the track changed. The counts I could see support it (the same 64 more shapes in each view compared), and the drawing code outside the track is unchanged by reading | In the smoke test, look once at Normal and Christmas at the start, the bridge and the finish | AC-FE-15 |
| RV-fe-7-02 | S4-low | docs/delivery/WI-20261223-02/background-gate.md:15, 49 | [quality] 🟢 The record still says the taller sky awaits approval and names the old canvas. handoff.md in the main checkout holds his approval ("I approve this look for all three themes. Start the tests.") | Update the row and the note, and bring handoff.md to the branch before the merge | AC-FE-20 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02-code @ 7b8f9aed | code, art | read from the commits |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| engine untouched | git diff --name-only 0989c005..7b8f9aed -- src/engine package.json | 0 | no file |
| break-it: a crash at some runner count | read draw.ts footY and every caller | 0 | held: by reading, a runner is centred exactly when no second runner shares its lane; every call passes the count; 1 to 200 have no special case left |
| break-it: a crash in the larger fireworks | read market.ts fireworks | 0 | held: by reading, at the largest radius the height range is still 1, so no division by zero; the circle stays between y 50 and 106 |
| break-it: faster or brighter flashing | read market.ts FW, arena.ts drawSky | 0 | held: by reading, the 4 s cycle is unchanged, so each burst flashes at most once in 4 s; each draws about 330 px at up to 4 places, far under the 21,824 px limit. The dusk only fades in |
| break-it: an image fails and the scene goes blank | read scenery-draw.ts fallback, layer-draw.ts | 0 | held: by reading, the Normal landscape is squashed to the new track top, and the track is always drawn by code |
| break-it: runners or tags leave the picture | read draw.ts, scenery-draw.ts, arena.ts | 0 | held: by reading, feet positions under New Year are as before and Normal's lone runners move at most about 21 px to their lane's middle; tags still use the same race area |
| break-it: work grows with race length | read scenery-draw.ts dashes | 0 | held: by reading, about 60 dashes a frame at any length, placed by the scroll modulo 144 |
| break-it: the new far images do not fit their band | git show of the far-sky and far-roofs headers | 0 | held: both are 4,096 x 191 px, which fits the 191 px band and the anchors' width |

### Acceptance criteria status
None

### Assumptions
- Unit results at 7b8f9aed are not claimed here.

### Open questions
- None

### Handoff notes for next lane
- For the smoke test: 1 runner and 7 runners in Normal, one New Year race to the finish, one Christmas start.
- The flash, pack, tag and greeting records predate this look.
