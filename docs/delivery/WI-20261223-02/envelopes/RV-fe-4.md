## Stage return: WI-20261223-02/RV attempt 4

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T10:07:13Z

Approve with nits: no S1 or S2, two S3, one S4. Reviewed b007d712..3008717e, src/ only, with git and grep only. Nothing was run: no test, build or script, this envelope's own format check included. PASS is a verdict on the code as read, not on the measurements listed under "Needs a run".

| Part | Result | Why |
|---|---|---|
| 1. Street band, still switch (5598aaea, b58a8491) | Right | The street band is now 72 to 181.3, 164 px at 1080p, the art's own height, so its tile is 2,730.67, the width the anchors use. The new test reads the shipped files, not stubs. The switch uses signal for an active state, as R-019 allows |
| 2. Merge of run speed (85bdcb38) | Right | Both sides are kept: camera.ts, journey.ts and src/engine equal d994fbf3; decor.ts differs only by this item's type change. Layers and dusk take the same course factor as the code-drawn scenery |
| 3. Fireworks hold still during the zoom (793985e0) | Right, no new side effect | They now use the travel the layers use, so they line up with the far sky also after a pan or a reset. Normal and Christmas never reach this code. An older fault next to it is RV-fe-4-02 |
| 4. R-026 | Broken in one place | RV-fe-4-01 |

New Year at the new course length, by reading, 30 to 600 s:

| What | Result |
|---|---|
| Layers and tiling | Offsets are the travel modulo the tile, so any length tiles. Travel per second does not depend on the clock |
| Blends | 16% of the course wide at 30 s (capped), 12% at 60 s, 1.2% at 600 s; they never overlap. With only S1 listed the scenery is one set at full opacity all the way |
| Dusk tint | Fades in over the same widened blend, from 72% of the course at 30 s |
| Anchors | Hang on the street's own tile, so they move with it at every clock |
| Finish show | Fireworks from 80% of the course, in the last setting only. The free sky left of the panel is wider than one 336 px cell, so at least one burst place is always there. The burst depends on the first finish, not on length |
| Lion dance | Race clock only: 1, 2, 2, 3, 5, 8 and 15 whole passes |

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-4-01 | S3-medium | src/app/strings.ts:49, 136 (shown at src/app/screens/setup.ts:201) | [quality] 🟡 R-026: the scenery notice says "New Year" and "Tết" outside themes.ts. It shows for any theme with scenery layers, so the next such theme would report New Year scenery. In the branch before this range; no code branches on a theme name. AC-FE-02's grep looks only for "newyear", so it can't catch it | Move the two sentences, word for word, into the New Year entry in themes.ts and have setup.ts read them from the picked theme. Widen the grep to the theme labels. About 15 comments also name New Year or Tết (arena.ts, market.ts, tags.ts, overlay.ts and others): read literally the rule covers them, so rule on that or reword them | R-026 |
| RV-fe-4-02 | S3-medium | src/arena/market.ts:269 (called at src/arena/arena.ts:482) | [spec] 🟡 With the still switch on and reduced motion off, the open bursts jump. fireworks() passes still to planScenery, which moves the scroll in 64 px steps; the far sky behind steps only under reduced motion. So while the camera travels through the last setting, each burst hops 16 px about every 0.4 to 1.2 s against a smoothly moving sky. Older than 793985e0, which did not change it. The still e2e case holds the camera, so it can't see it | Pass reduced for the scroll step and still for the stage only, as planLayers does. Test: with still on and reduced off, a burst moves a quarter of the travel, for any travel | AC-FE-47, AC-FE-46 |
| RV-fe-4-03 | S4-low | src/arena/market.ts:267 | [quality] 🟢 The new scroll argument is optional, and only tests leave it out. layer-draw.test.ts:245, the case that covers every clock, therefore checks the old placing and not the one the race draws | Make scroll required and pass the travel in that test | AC-FE-46 |

### What df024454 can touch in New Year
Its src/ diff merges with 3008717e without a conflict (git merge-tree, nothing written to the checkout). New Year's lines are all kept.

| Change in df024454 | Effect on New Year |
|---|---|
| The referee still frames at least the 180 s view (frameK) | At 300 and 600 s the camera now zooms out at Verification with New Year's street behind it. The street, crowd and fireworks hold, because a zoom adds no travel; the track lines, finish arch and runners move against them. Before 793985e0 the bursts would have slid here, so keep that commit |
| The zoom settles at a smaller distance at long clocks | Only the last frames of the zoom. Layers and fireworks follow travel, not span: no effect |
| k still feeds blends, dusk and lion dance, not frameK | Right: they must follow the race's length, not the still's frame |
| New source checks in journey.test.ts and decor.test.ts | They match the merged arena.ts by reading; to be run after the merge |
| setup-parse.ts, engine tests | A comment and tests only: no effect |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02-code @ 3008717e | code | read only |
| fix/WI-20261223-03-marathon-polish @ df024454 | code | read only, against d994fbf3 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| conflict resolution | git show --remerge-diff 85bdcb38 -- src | 0 | 4 conflicted files in src/, each keeps both sides |
| run speed kept whole | git diff d994fbf3 3008717e -- src/engine src/arena/camera.ts src/arena/journey.ts | 0 | no difference |
| theme names | git grep on 3008717e, src/ without tests and themes.ts | 0 | RV-fe-4-01; no selector or branch names a theme |
| trial merge | git merge-tree 3008717e df024454 | 0 | no conflict |
| break-it: the layers or dusk use a different course factor from the track | read arena.ts:384, 477, 619, scenery-draw.ts:584 | 0 | held: by reading, both are 180 / clock from the same snapshot field; the tile loop's own k is a separate scope |
| break-it: a new clock keeps the last race's factor | read arena.ts race change block | 0 | held: by reading, k is set at every race change, Race again and recount included |
| break-it: at 600 s a pan wider than the view makes the street, crowd and fireworks part | read scenery.ts TrackScroll, layer-draw.ts, market.ts | 0 | held: by reading, a reset moves them all from the same number |
| break-it: at 30 s the finish is in view long before the end, so the show or burst starts early | read market.ts fireworks, BurstClock | 0 | held: by reading, they need the camera past 80% and a first finish, not the arch in view |
| break-it: fireworks part from the sky under reduced motion | read arena.ts:384, 482, market.ts:269 | 0 | held: by reading, both step the same travel by 64 px. Under the switch alone they do not: RV-fe-4-02 |
| break-it: the taller street band covers a track row or the lion dance | read layer-draw.ts:22, arena.ts DEPTH | 0 | held: by reading, it ends on the track top and stays behind crowd, lion dance and fence |
| break-it: the switch's new colours or the tighter notices reach Normal or Christmas | read app.css, setup.ts | 0 | held: by reading, the switch is hidden there, and both notices together need scenery layers |

### Needs a run
| What | Why |
|---|---|
| pack-overlap.md, tag-rule.md (ce196d41) | Taken before the merge. At 60 s the view is now 3 times as wide a share of the course, so the pack is denser on screen. Virgo's accepted 91.7% and the tag shares describe the old course |
| greeting-visibility.md (b58a8491) | Before the merge. At 30 and 60 s both banners and an arch can share the screen, and chips hide where they meet |
| flash-v2.md (ce196d41) | Before the merge and before the fireworks' new placing |
| frame-rate-m1.md, animation-cost.md (d4918c21) | Older still; the headed repeat is already planned |
| Records at d994fbf3 against the merged branch; 18 unrun and 1 cut-off case | FE-1.md says so itself |
| Setup with seven presets and both notices, VI and EN | RV-ux checked e322682a, before the Marathon button |
| Clocks above 60 s on the page | Under Virgo's 60 s test cap: not tested. Unit cases cover them; the 600 s referee still under New Year is worth one look |
| Unit suite, typecheck and build after df024454 | The merge is clean as text only |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-42 | met | by reading; layer-draw.test.ts on the shipped files |
| AC-FE-44 | met | by reading; passes at every preset |

### Assumptions
- FE-1.md's results (766 unit tests, audit exit 0 at 3008717e) are the implementer's claims; I did not repeat them.
- Rulings already made are not reported again: small fireworks, phone-size stage, the banner's motion, the M2 blend between two sets.

### Open questions
- Does R-026 cover comments, or only code and shipped text?

### Handoff notes for next lane
- Validate this envelope with run_ledger.py record --check once scripts are allowed.
- Every AC resting on a record under "Needs a run" (AC-FE-13, 15, 19, 46, 51, 56, 57) is not claimed here.
