## Stage return: WI-20261218-01/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261218-01-v2 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-18T19:16:45Z

Reviewed the merged head `ec94db8` of `feat/WI-20261218-01`: fe.diff, cr.diff and qa.diff. Tier: trunk (the Brief's rating; it changes `package.json`, `pnpm-lock.yaml` and the renderer every race screen runs on). Verdict: Approve with nits. There are 0 S1/S2 findings, 1 S3 and 2 S4. I tried to break the change eight ways, and all eight held.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-1-01 | S3-medium | `src/arena/arena.ts:183`; probe `e2e/arena-race-reset.spec.ts:89-106` | 🟡 `miterLimit: 1` on the `bar` Graphics has no effect, and its comment ("sdfShapes does not cover miter joins") contradicts the installed library. **Why:** Phaser 4.3.0's own source shows it three ways. (1) `node_modules/phaser/src/gameobjects/graphics/Graphics.js:270`: the miter limit "has no effect when the `render.sdfShapes` game config setting is off". (2) `StrokePath.js:402` reads the limit only when the submitter is the SDF shape batcher, and with `sdfShapes: false` it is not. (3) The bar's only stroke is `strokeRect` (`arena.ts:683`), which `Graphics.js:1202` draws as four separate 2-point lines, so there is no join to cut. `Graphics.js:267` adds "Rectangles always have square corners". That is why the FE lane's control without the lever also read 0 px (AC-FE-05 status in FE-3). So the Brief's Q-90 (b) premise, "4.3's miter joins reach the bar window's 1.5 px strokeRect" (§1, Q-90), is wrong, the case RK-41 names. The code matches AC-FE-05 b as written. The real costs are a false comment in a trunk file, which will mislead whoever reconsiders SDF, and the AC-FE-05 b probe. That probe pins a Phaser-internal property (`defaultMiterLimit`) through an `Object.prototype` setter, and its expected list `[10, 10, 1]` breaks if a Graphics is added before the bar. It proves that a no-op arrives. This is no correctness risk: the 0-px diff shows the look is unchanged. | Rewrite the comment to match the library. For example: `// Q-90 (b), A-465: inert while sdfShapes is false, and strokeRect draws no joins (Phaser 4.3.0 Graphics.js:267-271); kept as Virgo accepted`. Whether to drop the lever and its probe is Virgo's call, because A-465 is an accepted assumption (see Open questions). A comment-only change adds no bytes to the minified bundle, so it needs no new timing pair (AC-FE-07 e) | AC-FE-05 b, TC-05 |
| RV-fe-1-02 | S4-low | `e2e/journey-budget.spec.ts:1-3` and `:28` | 🟢 The header comment still says "at most 40 KB of gzipped JavaScript against the merge base's recorded figure". The test now bounds 64,213 B against the fixed `8c2f911` file. The bound also equals the measured growth exactly, so it leaves 0 B of headroom. On `main`, the first byte any later change adds turns `pnpm e2e` red. So does a gzip output that differs under another Node/zlib build: `engines` allows Node 22, 24 and ≥ 26, and this Mac runs Node 26.14 with zlib 1.2.12 on arm64. I could not test a second Node here. The bound itself follows the orchestrator's ruling and is not in dispute | Update lines 1-3 to say the base is the recorded `8c2f911` figure, with this item's bound under Brief v2 Q-103. Make sure the next Brief records the fresh base that Q-102 (b) promises before any work item adds JS | AC-FE-06, TC-06 |
| RV-fe-1-03 | S4-low | `src/arena/harness.ts:157-175`, `:204-207` | 🟢 `remount()` mounts with the `arenaOptions` built at first mount. After `setLang('vi')`, a remount draws in the first language. It also does not destroy a live handle, so a remount without `destroy()` leaves two arenas stepping one game. This is test-page only and no current spec hits either case | `remount: () => { handle.destroy(); created.arenas++; handle = createArena(host, { ...arenaOptions, strings: arenaStrings[lang], lang }); }`. A second `destroy()` is already a no-op (`arena.ts:731`) | AC-FE-04 c, TC-04 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261218-01-20261218T1210/RV-fe-2.md` | review | This envelope. No review file was written in the repository, and no fixes were applied |
| `feat/WI-20261218-01` @ `ec94db8` | code (read only) | Merge tree equals the FE head `71a05d4` (`git diff 71a05d4 ec94db8` is empty) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit_project.py (copied from FE-3, T-FE-08 at `847f8c5`) | not re-run: `git diff --stat 847f8c5 ec94db8 -- src e2e package.json pnpm-lock.yaml` is empty | 0 | 0 blocking, 0 should-fix (FE-3). No code changed after that run |
| AC-FE-04 a, both dist files | `grep -c 'window.onblur\|window.onfocus\|\.onblur\s*=\|\.onfocus\s*=' node_modules/phaser/dist/phaser.esm.js node_modules/phaser/dist/phaser.js` | 1 | 0 matches in each file (grep exits 1 on no match); `exports['.'].import` is `phaser.esm.js` |
| AC-FE-05 c, independent | `cmp` of `evidence/fe/shapes-baseline2-{shadows,ring,trees,bar}.png` with `shapes-after2-*.png` | 0 | All four pairs byte-identical, so 0 differing pixels |
| AC-FE-08 a | `git diff --stat 3b4f32c HEAD -- src/engine src/app` | 0 | Only `src/engine/qa/gap.test.ts`, 1 line: the pin to `4.3.0`. R-003 is untouched: no time or randomness in the engine diff |
| R-002 | `git diff 7e9c106 HEAD -- src e2e \| grep -in '^+.*official'` | 1 | No match; no text calls a role official |
| break-it: 4.3's new `visibilitychange`/`blur`/`focus` listeners restart Phaser's own loop after a hide, show, blur or focus, so it steps twice (RK-37) | read `node_modules/phaser/src/core/Game.js:439-466, 485-556, 577-586, 697-791`, `TimeStep.js:471-520, 556-575, 809-860`; read the AC-FE-02 spec (`arena-race-reset.spec.ts:53-86`) | 0 | held: `onHidden`/`onVisible`/`onBlur`/`onFocus` call `loop.pause`/`resume`/`blur`/`focus`, which only reset timers. Only `start()` and `wake()` call `raf.start`, and nothing calls them after our READY `loop.stop()`. `Game.step` returns early only on `isPaused`, which `onHidden` does not set, so our `phaser.step` keeps rendering. The spec dispatches all four events and asserts `phaserLoopRunning` false and ticks advancing |
| break-it: a destroy before READY, or a destroy then remount, leaves 4.3's document/window listeners on a dead game | read `Game.js:412-466` (listeners added in `start()`, after READY), `:547-556` (removed on DESTROY), `:858-889`, `TimeStep.js:946-955`, `dom/RequestAnimationFrame.js:96-104, 161-187`; `arena.ts:330-337, 730-740` | 0 | held: before READY no listener exists. If destroyed first, our READY handler returns without stopping the loop, `start()` adds the listeners, and the first RAF step runs `runDestroy`. That emits DESTROY, which removes all three listeners, and `loop.destroy` stops RAF with no re-request. After READY, `destroy()` steps the pending destroy at once. Gap: no spec destroys before READY. The app never destroys (`shell.ts:476`), so only the harness can reach this path |
| break-it: `__arenaTest.remount()` (FE-2-01) reaches the production app | read `vite.config.ts:7`, `arena.html:22`, `grep -rn harness src index.html` | 0 | held: `harness.ts` is the entry of `arena.html` only, and no module in `src/app` or `src/arena` imports it, so the `index.html` bundle cannot contain it. It ships in `dist/` on the `arena.html` test page, as the whole `__arenaTest` surface has since Task 3.a (A-114, pre-existing) |
| break-it: the lockfile changes something outside Phaser's tree, or the installed copy is not the locked one | `git diff 7e9c106 HEAD -- pnpm-lock.yaml \| grep -c '^[-+][^-+]'`; `node_modules/phaser/package.json` dependencies; `grep -A1 '^  phaser@' node_modules/.pnpm/lock.yaml pnpm-lock.yaml` | 0 | held: 10 changed lines, all `phaser` (importer specifier/version, `packages`, `snapshots`). Phaser 4.3.0 needs `eventemitter3 ^5.0.4`, and the lock keeps 5.0.4. The installed integrity equals the locked `sha512-3/VFxWdV…` |
| break-it: `sdfShapes` is misspelt or misplaced and Phaser ignores it | read `node_modules/phaser/src/core/Config.js:401`, `types/phaser.d.ts:104192, 104551`; the PNG `cmp` above | 0 | held: Phaser reads `render.sdfShapes` (falling back to the top level), and both config types declare `sdfShapes?: boolean`, so a typo in the object literal fails typecheck. The held views are byte-identical |
| break-it: the after2 timing does not cover the code being merged, or baseline2 and after2 ran different procedures | `git diff --stat b629bdb HEAD -- src e2e package.json pnpm-lock.yaml index.html arena.html vite.config.ts tsconfig.json public`; `git diff --stat 0b1bff7 b629bdb -- src e2e package.json pnpm-lock.yaml`; `git diff 675120a HEAD -- docs/delivery/WI-20261218-01/spike/measure.mjs`; `grep` of the two `*2-report.md` headers | 0 | held: nothing changed after `b629bdb`, the after2 commit. Between attempt 1's after run and `b629bdb`, only e2e specs and the `gap.test.ts` pin changed: the test-only commits of AC-FE-07 e (`0890559`, `4807c53`, `8f4db3e`, `7d431e5`), all measured by after2 anyway. `measure.mjs` changed only the A-463 constant and the report text, not timing, shots or the pixel compare. Both reports show Chrome 159.0.8154.112 and the same boot time; after2 reads `NOT-WORSE: PASS` |
| break-it: the budget spec passes on a missing base file | read `e2e/journey-budget.spec.ts:19-22`; read `docs/delivery/WI-20261211-01/spike/merge-base-js-8c2f911.json` | 0 | held: an `existsSync` expect runs before the read, and a missing `dist/assets` throws in `readdirSync`. The file holds `ref 8c2f911`, `gzipBytes 411341` |
| break-it: `measure.mjs` wrote into WI-20261211-01's folder | `git diff --stat 7e9c106 HEAD -- docs/delivery/WI-20261211-01` | 0 | held: empty |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 | met | Partly verified: `measure.mjs` sits outside the three diffs and was not line-reviewed, only its diff since `675120a`. The WI-20261211-01 folder is unchanged. The run itself is a recorded result; QA recomputes it (TC-01) |
| AC-FE-02 | met | The four counters are fed by `Phaser.Core.Events` (`arena.ts:338-341`). The spec does a-e as written, and its assertions are behavioural |
| AC-FE-03 | met | `"phaser": "4.3.0"` exact. The lockfile changes only `phaser`. The diff has no typing fixes and no `!`, `as`, `any` or ignore |
| AC-FE-04 | met | a: 0 assignments in both dist files. b: save and restore deleted. c: the mid-race pair (test d) and the before-mount pair (new test) survive destroy and a second mount and destroy |
| AC-FE-05 | met | Met, with RV-fe-1-01. a: `render: { sdfShapes: false }` with a Q-90 comment. b: present, but has no effect (RV-fe-1-01). c: PNG pairs byte-identical |
| AC-FE-06 | met | a: reads `merge-base-js-8c2f911.json` whatever the merge base, citing the Brief. b: 64,213 B, per the orchestrator's ruling (FE-2-02). c: a recorded run only |
| AC-FE-07 | met | Only e verified. e: no shipped or test code after `b629bdb`. a-d: recorded runs; the same Chrome version and boot time were read in both reports |
| AC-FE-08 | met | Only a verified. a: git diff as above. b, c: recorded T-FE-08 run (FE-3) |

### Assumptions
- Part 1, spec compliance:
  - Missing: none.
  - Extra: none counted. FE-2-01 (`remount()`) is the minimal hook AC-FE-04 c needs for a second mount, it has no production reach (break-it row), and FE-3 explains the departure from R-009. So no S3 is raised under the house rule.
  - Misunderstood: none in the code. The Brief's premise behind AC-FE-05 b is wrong (RV-fe-1-01).
- The Next.js passes (Server Actions, Route Handlers, RSC/Next CVE floors, auth) do not apply. This is a static Vite + Phaser site with no server, and `package.json` has no `next` or `react`. `security-review.md` was read in full; its checklist has no applicable item beyond the dependency-integrity check above.
- CodeGraph is unavailable (the impact files say so), so blast radius came from grep.
- Phaser behaviour was read from the 4.3.0 `src/` shipped in `node_modules`, assuming `dist/phaser.esm.js` is built from it.
- `solution-brief-contract.md` §7 is outside the files I may read. Severities use the envelope's S1 to S4 scale with the skill's mapping (🔴 correctness S2, 🟡 S3, 🟢 S4).
- Files read beyond the diffs, one focused check per named risk:
  - `arena.ts:150-360, 600-760`, `harness.ts`, `shell.ts:465-515`, `vite.config.ts`, `arena.html`;
  - the Phaser 4.3.0 sources cited in Checks run.

### Open questions
- For Virgo at G4, not blocking: `miterLimit: 1` has no effect (RV-fe-1-01). Keep it under A-465 with a corrected comment, or drop it and the AC-FE-05 b probe in a follow-up?
- For the orchestrator, before the launch gate: two lines of Brief v2 still say "at most 40 KB" over `8c2f911`, the §10 launch check and the header's "In one line". This build is +62.7 KB, so the launch check fails as written. Amend them to v2 Q-103's bound.

### Handoff notes for next lane
- Read these yourself:
  - `src/arena/arena.ts:183` and `:219`. These are the two Q-90 levers; only `sdfShapes` does anything.
  - `e2e/journey-budget.spec.ts:1-3` and `:28`: a stale header and 0 B of headroom.
  - `package.json:25` and the three `phaser` hunks of `pnpm-lock.yaml`.
- Q-102 (b): after the merge, the spec on `main` has 0 B of headroom. The next Brief must record the fresh base before any item adds JS.
- No spec covers a destroy before READY. The path holds by reading (break-it row), and the app never reaches it.

ENVELOPE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261218-01-20261218T1210/RV-fe-2.md PASS S1/S2=0
