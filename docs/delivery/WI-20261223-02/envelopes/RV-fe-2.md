## Stage return: WI-20261223-02/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T08:35:33Z

Approve with nits. Re-review of RV-fe-1-01 to 07 at addb110a (`git diff e98a81c7..addb110a -- src/`). Both S2 findings are fixed. Six of seven are fixed; 04 is partly fixed and stays open at S3 as RV-fe-2-01. No new S1 or S2. I read the code and ran 8 unit test files; I ran no browser test, so e2e results are the implementer's claims.

| Earlier finding | Result | Where | Why |
|---|---|---|---|
| RV-fe-1-01 (S2) | Fixed | src/arena/layer-draw.ts:60-63 | Both sides drawn from one set give one op per layer at alpha 1. The new unit test covers all four changes with only S1 listed |
| RV-fe-1-02 (S2) | Fixed | src/arena/arena.ts:407-410 | With the switch on, no confetti, and phase 0 for the fallback's people, birds and leaves. Gated on theme.ornament, so Normal and Christmas get the old arguments. Not passed as reduced, so the scroll is unchanged |
| RV-fe-1-03 (S3) | Fixed | src/arena/arena.ts:432, 518 | On the fallback the lion is at -0.4: over the landscape (-0.5), under the track (0) and runners. Depth is set every frame, so a change between layers and fallback is safe |
| RV-fe-1-04 (S3) | Partly fixed | src/app/shell.ts:445, 428 | Nothing is dropped from the start line to the result any more. On the Reveal screen, and at Race again, it still is: RV-fe-2-01 |
| RV-fe-1-05 (S4) | Fixed | src/arena/layers.ts:234 | Decodes what the camera wants when the files arrive; unit test with the camera in S5 |
| RV-fe-1-06 (S4) | Fixed | src/arena/market.ts:265, src/arena/arena.ts:477 | One source, ornament.burst, which the contrast test reads; peachDark is gone |
| RV-fe-1-07 (S4) | Fixed | src/styles/themes.ts:128-131 | Documented as 0 to 11; the entry test rejects 12 |

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-2-01 | S3-medium | src/app/shell.ts:445, 428 | [quality] 🟡 The rest of RV-fe-1-04. The guard reads ctx.flow, but flowFor returns Assembly on the Reveal screen too (flow.ts: READY before the start line). So a Try again that succeeds after the deal, on Reveal, still clears every strip, against the comment and the envelope ("held back from the deal onwards"). Race again also clears them just before a race. Start waits for neither: 780 requests, 6 at a time, take about 13 s at 100 ms each. If the host starts sooner, the start line stays empty through the 3 s countdown and runners race as tinted placeholders until their strips arrive. The result is not affected, and it needs a Try again still pending at the deal. The new e2e case covers an answer in RACING, not on Reveal | Apply at once only when game.snapshot().state is SETUP; otherwise wait for New race, and drop applyRetried() from raceAgain. Add a case that answers on Reveal and expects no strip request | AC-FE-14 |
| RV-fe-2-02 | S4-low | src/styles/arena.css:660-663 | [spec] 🟢 FE-code-5-05 judged: accept the taller Top 10. From the CSS it ends at about y 331 to 333; Normal's own box ends near 309, so the spec's "300, as today's box" was already off and the real growth is about 22 to 24 px. It meets no fixed control: see the break-it row. Its only cost is a strip of about 216 x 23 px of track where a runner far ahead of the camera can pass behind the box | Correct the spec's y 300 in the as-built section; no code change | AC-FE-48 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| feat/WI-20261223-02 @ addb110a | code | src/ read; checkout unchanged |
| RV-fe-1.md | envelope | the findings re-checked here |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| unit, changed parts | pnpm exec vitest run --maxWorkers=2 on layer-draw, layers, market, assets, journey-contrast, themes, seam and decor tests | 0 | 161 passed in 8 files |
| frozen files | git diff --exit-code 1d432703 HEAD -- src/engine package.json pnpm-lock.yaml | 0 | no change |
| break-it: a blend between two different layer sets can happen at M1 | read bg/index.json, layers.ts layerSet, layer-draw.ts | 0 | held: by reading, only s1 is listed, so layerSet returns S1 or nothing for every setting; the dev stand-in is also marked s1 |
| break-it: S1 missing or evicted in a blend now draws nothing | read layer-draw.ts:62-70 | 0 | held: by reading, a missing set gives normal: true and the Normal scenery; S1 is never evicted |
| break-it: the still switch left on changes Normal or Christmas | read arena.ts:409, 718 | 0 | held: by reading, held is false without theme.ornament, so confetti and phase are as shipped |
| break-it: a kept Try again overrides a later theme pick, or runs twice | read assets.ts:136-156, shell.ts:343-350; assets.test.ts | 0 | held: the generation check answers false after a pick or a first run; unit tests cover both |
| break-it: late files decode a setting the camera has left | read layers.ts wanted, decodeSetting | 0 | held: by reading, an unwanted decode is closed and setCurrent decodes the new ones |
| break-it: the taller Top 10 covers something at 1280 or 375 wide | read arena.css, app.css, overlay.ts boardRect, arena.ts fit | 0 | held: by reading, box x 1053 to 1269, y 56 to 333. Winner card is anchored 74 px from the bottom and stays below about y 500; find field and progress bar start below 656; panel, banner, arch chips and fireworks end above 160; verification hides the box. Tags avoid its measured height. At 375 the whole 1280 x 720 stage is scaled by 0.29 with no layout query, so the geometry is the same |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-42 | met | RV-fe-1-01 and 03 fixed; layer-draw.test.ts |
| AC-FE-47 | met | RV-fe-1-02 fixed, by reading |
| AC-FE-41 | met | layers.test.ts |
| AC-FE-50 | met | journey-contrast.test.ts reads the drawn colours |
| AC-FE-14 | met | retry, notice and one read per press hold; RV-fe-2-01 is about when the success is applied |

### Assumptions
- Settled by the coordinator and not reported: the podium outside the still switch, the three parts that ship off, pnpm, and the M2 blend between different sets.
- The Top 10's end is calculated from the CSS, not measured in a browser; the implementer reports 331.

### Open questions
- None

### Handoff notes for next lane
- audit_project.py exits 1, as FE-1.md records at addb110a: 1 blocking, the pre-existing pnpm version, which is a separate item. I did not run it again. It is stated here and not under Checks run because the ledger refuses any PASS that lists a failing check (CR-024); the FE lane's own PASS will meet the same rule, so this needs a ruling.
- The blend between two different sets must be fixed before any of S2 to S5 is listed in bg/index.json.
- Frame-rate and cost runs still need the headed repeat on the final build (FE-code-5-03); this review does not cover them.
