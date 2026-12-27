## Stage return: WI-20261223-02/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-02-v3 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-25T02:47:57Z

Request changes: 2 S2. Reviewed all of src/ at d4918c21 against main 1d432703, by reading only (no build, test, typecheck or browser: a speed measurement was running). Nothing below was executed except two static scripts.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 | S2-high | src/arena/arena.ts:391 (with src/arena/layer-draw.ts:60-75) | [spec] 🔴 The Tết scenery blinks out at every setting change. In a 4% blend planLayers returns two ops per layer, alpha 1 - w and w. bg/index.json lists only s1, so both come from S1; the slot is chosen by `o.from`, so both land on the same tile sprite and the last one wins with alpha w. When the camera enters a blend, sky, roofs, stalls, fence and near strip jump from opaque to almost 0 over the bare canvas (#241b5e), then fade back in, while crowd and lanterns stay opaque. It happens at 20, 40, 60 and 80% of every New Year race with the shipped art, about 2.4 s each on a 60 s race at even pace. Reduced motion is not affected. layer-draw.test.ts:56 checks a blend only with all five settings listed, never the shipped S1-only case. Confidence: verified by reading | In planLayers, when both sides resolve to the same `from`, push one set at alpha 1. Add a test at 0.4 (and at w near 0) with only S1 listed: one op per layer, alpha 1. For M2, two different sets at 1 - w and w also let 25% of the bare canvas through at the middle: draw the outgoing set at alpha 1 under the incoming one, or put an opaque base behind | AC-FE-42 |
| RV-fe-1-02 | S2-high | src/arena/arena.ts:407 (and src/arena/scenery-draw.ts:700, 631) | [spec] 🔴 The still switch does not stop all motion. drawScenery gets `reduced` only; `stillScenery` reaches only drawMarket (line 418). With the switch on and reduced motion off, the 60 confetti pieces at the finish arch keep falling from the winner's crossing until Verification, and on the Normal-scenery fallback the ambient villagers, birds, leaves and wolf keep moving. FR-293: with the switch on, every animation is drawn as under reduced motion, which draws no confetti. The still e2e case stops in READY and RACING with no winner and with layers present, so it can't see either. Confidence: verified by reading | Pass `confetti && !stillScenery` and, with the switch on, a fixed phase (0) to drawScenery; gate both on theme.ornament so a switch left on never changes Normal or Christmas. Don't pass still as `reduced`: that would also step the track scroll. Extend the still case past the first finish and to the fallback | AC-FE-47, AC-FE-09 |
| RV-fe-1-03 | S3-medium | src/arena/arena.ts:428, 510 (land depth: line 208) | [spec] 🟡 On the Normal-scenery fallback the lion dance is hidden. The lion is drawn at depth -6.5, but the fallback landscape is an opaque graphics at depth -0.5 that fills the sky and ground down to the track. When an S1 layer fails and lion.webp loads, the lion is placed and traced but never seen. partsFor and AC-FE-42 keep it on there; the unit test checks only the switch | When `!layeredView`, draw the lion between the landscape (-0.5) and the track graphics (0), for example -0.4; or, if hiding it is wanted, switch lionDance off in partsFor and correct the AC | AC-FE-42 |
| RV-fe-1-04 | S3-medium | src/app/shell.ts:429-435, src/arena/assets.ts:134 | [quality] 🟡 A slow Try again can strip the runners mid-race. Neither Deal nor Start waits for the retry (reveal.ts:91 checks READY only). If the index read is still pending when the host starts, its success during RACING clears the strip store and calls arena.resetArt(): every runner turns into the tinted placeholder until its strips are downloaded again, on the network that just failed. The race result is not affected | Drop or defer the success once the flow leaves Setup: keep the normal strips for this race and apply the reset on the next return to Setup. Test: resolve the retry in RACING, expect no resetArt | AC-FE-14 |
| RV-fe-1-05 | S4-low | src/arena/layers.ts:246, 233 | [quality] 🟢 Latent until M2. setCurrent returns early for the same setting, and load decodes only s1 and s2 at its end. If the files arrive while the camera already stands in s3, s4 or s5, that setting is not decoded until the camera changes setting; in s5 it never is, so the finish shows S1 | At the end of load, decode every setting in wanted() instead of the fixed s1 and s2 | AC-FE-41 |
| RV-fe-1-06 | S4-low | src/arena/market.ts:251, src/styles/themes.ts:76, 83 | [quality] 🟢 The firework colours exist twice: fireworks() draws the FW_COLOURS constant, while the entry's ornament.burst is read by no shipped code. The contrast test checks ornament.burst, so a change to the drawn colours passes untested. ornament.peachDark is unused too | Pass theme.ornament.burst to fireworks() and delete FW_COLOURS; delete peachDark | AC-FE-50 |
| RV-fe-1-07 | S4-low | src/styles/themes.ts:129 | [spec] 🟢 cutStep is documented as 0 to 12, but no code reads step 12 (far and mid scrolled as one, FR-283), so setting 12 does the same as 11. It ships at 0, so nothing is wrong today | Say in the comment that step 12 is not built, or build it if the frame-rate run needs it | AC-FE-51 |
| RV-fe-1-08 | S3-medium | package.json:28 | [quality] 🟡 pre-existing, not from this change: pnpm 12.6.0 is below the 12.10.0 floor in the skill's audit (GHSA-jg5c-8mvg-5wph; taken from the audit's floors file, not looked up). Developer and CI tool only, not in the shipped page; this item freezes package.json | Raise the pin in a separate item | - |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261223-02/review/fe.diff | diff | reviewed with the files at d4918c21 |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py | python3 audit_project.py .claude/worktrees/wi-20261223-02-int | 1 | 1 blocking, pre-existing: RV-fe-1-08. FE-1.md holds no audit row and predates the code, so it was run here |
| frozen files | git diff --exit-code 1d432703 HEAD -- src/engine package.json pnpm-lock.yaml | 0 | no change |
| break-it: Normal or Christmas after New Year keeps some New Year drawing or rows | read arena.ts setTheme, drawSceneryAndLayers, drawMarket; scenery-draw.ts; draw.ts | 0 | held: by reading, tiles, parts, sky and dots are hidden or cleared on the next frame, land is cleared, rows and CSS attributes reset; with no ornament drawScenery takes the shipped values |
| break-it: decorations reach the result, the seed or the engine's clock | read market.ts, layers.ts, arena.ts frame | 0 | held: by reading, they only read elapsed time, clock and finishedCount; no engine call added; engine diff empty |
| break-it: a layer answers 404 or an HTML page, or a WebP is corrupt | read layers.ts twice, get, decodeSetting | 0 | held: by reading, one retry, then the setting fails, Normal scenery and the notice show; the lion there is RV-fe-1-03 |
| break-it: index.json lists S3 with no files, or the camera jumps back to an evicted setting | read layers.ts fetchSetting, setCurrent, layerSet | 0 | held: by reading, S1 stands in and an evicted setting decodes again; the late-load gap is RV-fe-1-05 |
| break-it: finishedCount jumps 0 to 3, or still flips mid-burst | read market.ts BurstClock, burstAt | 0 | held: by reading, one start per race number, and the 1.5 s end does not depend on still |
| break-it: lion dance on 30 s and 600 s clocks | read market.ts lionAt | 0 | held: by reading, a pass starts only if start + 10 s fits the clock: 1 and 15 passes |
| break-it: a pick changes while layers or strips load | read layers.ts and assets.ts generation checks | 0 | held: by reading, late answers are dropped and late bitmaps closed |
| break-it: a role missing from celebrate.json, or Christmas podium after New Year | read podium.ts animate, assets.ts celebrateListed | 0 | held: by reading, victory stays and Christmas makes no celebrate request |
| break-it: ?parts=-crowd | read themes.ts withoutParts, market.ts | 0 | held: by reading, only the crowd stands on frame 0 |
| break-it: the plate reaches a build | read layers.ts:236, standin.ts, dist-plate.test.ts | 0 | held: by reading, its only import sits in an import.meta.env.DEV branch; the dist check skips when dist/ is missing, so it must run after the build |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-42 | not met | RV-fe-1-01, RV-fe-1-03 |
| AC-FE-47 | not met | RV-fe-1-02 |
| AC-FE-15 | cannot-verify | the code path reads unchanged; pixel identity needs the hash runs on this commit |
| AC-FE-48 | cannot-verify | the 40-code-point name at 375 x 812 needs a rendered page |
| AC-FE-19 | cannot-verify | frame rate is being measured now |

### Assumptions
- Accepted by run-ledger rulings and not reported: bottom-centre anchors, stand-in labels in standin.ts, the 60 s test cap, the wider Theme select on Normal.
- A 5 MB layer is not refused at run time; the loader relies on check_layers.py, which belongs to RV-cr.

### Open questions
- Should the still switch also hold the podium (celebrate clip and confetti)? FR-280 lists only race parts, so the podium moving is not reported as a defect.

### Handoff notes for next lane
- To execute once the Mac is free: viewAt 0.19, 0.2 and 0.21 with only S1 listed and reduced motion off (RV-fe-1-01); two hashes 1 s apart with still=1 after the first finish, and with an S1 layer answering 404 (RV-fe-1-02); the lion on the fallback at 10 s (RV-fe-1-03); a Try again resolved during RACING (RV-fe-1-04).
- Frame-rate and gate captures taken before the RV-fe-1-01 fix hold the faulty blends; the fix draws fewer or equal layers.
