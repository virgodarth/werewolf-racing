## RV fe slice 1 (trunk and shell): WI-20261204-03

**Reviewer:** nextjs-reviewer-agent (TypeScript lane; Vite + plain DOM, so the Next.js/RSC rules have nothing to match) · **Date:** 2026-12-10 · **Code:** feat/WI-20261204-03 @ a1ca8c5 (worktree wi03-int-wt)
**Slice:** src/app/shell.ts, shell.test.ts, seed.ts, seed.test.ts, registry.ts, registry.test.ts, src/main.ts, index.html, src/app/context.ts, src/app/screens/arena.ts, src/arena/index.ts, src/arena/loop.test.ts, package.json
**Tier:** trunk (Brief §1). **Slice read:** no S1 or S2. The seam (A-126), the single arena (A-127), the seeds (A-129) and the roster load (FR-43, FR-44) are built as the Brief says and their tests assert behaviour. Two S3 and two S4 findings follow.

### Findings
| ID | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-FE-S1-01 | S3-medium | src/arena/loop.test.ts:81 with src/arena/index.ts:10 | 🟡 The index-surface guard (WI-02 AC-FE-06 e) reads only the first `export {` on a line (`/^export \{.../gm`), and A-133 puts two exports on one line. So `foldName`, and anything later appended after a `;` on that line, is never checked. Shown with a node script: appending `export { secretThing } from './x';` after the first export on a line passes the regex (`runtime.includes('secretThing') === false`). The FE envelope states the blind spot (§Assumptions, last bullet) but does not fix it. A rationale in an envelope does not lower the severity. | FE | Keep the one export line (A-133). Make the test see every export on a line: `/(?:^|;\s*)export \{([^}]*)\}/gm` in place of `/^export \{([^}]*)\}/gm`. It is one character class in a line the FE lane already edited (FE1-01). |
| RV-FE-S1-02 | S3-medium | src/arena/loop.test.ts:79-82 | 🟡 Spec compliance, Extra: Brief §2 puts "any change under `src/arena/` beyond the export line of A-133" out of scope, and this test edit is outside the FE file list. It was needed for `pnpm test` to exit 0 (AC-FE-11 e), and the edit is correct apart from S1-01. It is still a departure that no one has recorded (R-009). | FE / orchestrator | Record the edit as a Brief erratum or an orchestrator ruling (allow-list plus S1-01's regex fix) before G4, so the Brief and the diff agree. |
| RV-FE-S1-03 | S4-low | src/app/shell.ts:132, 142 with src/app/shell.ts:95-101 | 🟢 The seed is drawn when the command is called, before the engine accepts it. `restart(nextRaceSeed())` and `confirmSetup({... seed: nextRaceSeed()})` advance `last` even when the engine returns `[]` (restart outside WINNER_CELEBRATION, engine game.ts:152). With `?seed=`, any rejected Deal or Race again activation moves the sequence one step, so the same page actions no longer replay the same winners (FR-33, AC-FE-08 d). It needs a rejected activation to reach the shell, which the hidden or `aria-disabled` buttons make unlikely. | FE | Commit the seed only when the engine accepts the command, as `start` already does for `startedAt`: give `seedSequence` a `peek()`/`commit()` pair, or call `g.snapshot().state` first and skip the command when it would be rejected. Add a shell.test case: a rejected restart does not advance the sequence. |
| RV-FE-S1-04 | S4-low | src/app/shell.ts:198-205 | 🟢 If `createArena` (or `attach`, or `createShell`) throws anything other than `WEBGL_UNAVAILABLE`, the error is re-thrown inside the `loadRoster(...).then` callback and becomes an unhandled rejection. `ctx.roster.status` stays `'loading'`, `data-roster` is never set and `screens.setup.update` never runs. Setup then shows "loading" forever with Deal disabled and gives no reason. Today only a bug can reach this path: arena.ts throws only `WEBGL_UNAVAILABLE`. | FE | In the `catch`, keep the WebGL branch. For any other error, call `console.error`, set a blocking status (the `'webgl'` panel or a new `'unavailable'`), then fall through to `root.dataset.roster = …; screens.setup.update(BOOT)` in place of the re-throw. |

Not raised: AC-FE-11(a)'s "a second call throws" rests on the `started` guard at shell.ts:107-111 with no test, because a test needs a DOM, which Q-20 rules out. The guard is correct by reading. The `onSync`/`data-state`/`data-roster` hooks are test and styling targets with one caller, so they are not an API change.

### Break-it (trunk)
| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: a stop that catches up to a finish loses the winner, or leaves the dialog open, or never reaches Winner | read shell.ts:141,167-171,190-191 and arena.ts:292-330 (finish is driven by `snap.winner` every frame, whatever command set it; the frame loop runs while inactive) | 0 | held: `stopRace` events go through `apply` → `onEvent` closes the dialog on `winner`. `sync` keeps the arena screen for FINISHED. The arena's `finish.frame(snap.winner…)` fires `onFinishShown` → `celebrationStarted` → Winner |
| break-it: a throwing handler or a throwing `show()` breaks the arena frame or leaves the wrong screen (A-126, TC-16) | read shell.ts:58-83; ran `pnpm exec vitest run src/app/shell.test.ts …` | 0 | held: both try blocks log and never re-throw. `current = null` before `show` makes the next sync retry it. The test asserts 2 `console.error` calls, `current === null`, then Winner after `celebrationStarted`. One gap: a throw on event k skips the handling of events k+1… in that batch, but the real `onEvent` only closes the dialog and resets a flag, and `place()` closes the dialog anyway in FINISHED |
| break-it: a second `createArena`, or arena active off its screen | read shell.ts:107-111,185,62; seam.test.ts AC-FE-11 a; shell.test AC-FE-05 d | 0 | held: one call site, inside the once-only `.then`, behind the module `started` guard. `setActive(want === 'arena')` runs on every sync, and the test asserts `[false,true,true,true,false,false]` |
| break-it: a clock or a randomness source other than `performance.now()` / `crypto` / A-129 reaches the engine | grep of shell.ts and seed.ts; seam.test `Date.now`; seed.test vectors and the crypto stub | 0 | held: every `nowMs` is `performance.now()` (shell.ts:136,141). Seeds come from `crypto.getRandomValues` or `nextSeed` (fmix32 vectors checked). `debugSeed` rejects `+1`, `1.5`, `-1`, an empty value and 2^32 with one warning each. Only the seed-consumption order is off (S1-03) |
| break-it: the roster answer at the edge (HTML 200 from Pages, `null` body, a non-object role) throws out of `loadRoster` or reaches the engine unchecked | read registry.ts:10-25 and engine roles.ts:20-35 (`validateRegistry(unknown)` guards non-arrays and reads fields through `text()`); registry.test.ts | 0 | held: fetch, status, content type and parse sit in one try. `null?.roles` is handled. Only a validated array becomes `Role[]` |
| break-it: a typed Deal before the roster loads, or before WebGL is known, starts a game on nothing | read shell.ts:119,194-196 | 0 | held: `run` is a no-op while `game`/`shell` are null. Both are set only after `createArena` succeeds |

### Acceptance criteria this slice bears on
| AC | Status | Evidence |
|---|---|---|
| AC-FE-01 (a)(b)(c) | met | registry.ts. registry.test.ts serves the real roster file (195 roles, 75/55/40/25, fetched from the given URL), 404, text/html, a bad parse, `roles: 3` and a network failure each give `unavailable`, and faction "village" gives `invalid` with REGISTRY_FACTION_INVALID V001. shell.ts:3 imports the roster `?url` |
| AC-FE-05 (a)(d) | met | shell.ts:134-140 (one `performance.now()`, `startedAt` only on accepted events). shell.test "AC-FE-05 d" |
| AC-FE-06 (c)(d) | met (shell side) | shell.ts:141,168; screens/arena.ts:19,35-38 (Stop only in START_COUNTDOWN/RACING, dialog closed otherwise); shell.test "AC-FE-10 c" |
| AC-FE-08 (a)(d) | met, with S1-03 | shell.ts:142, seedSequence. seed.test.ts (fmix32 vectors, crypto stub, `?seed=` edges) and shell.test seedSequence |
| AC-FE-10 (a)(b)(c)(d) | met | shell.ts:58-91; shell.test.ts (state-only choice, throwing handler and show, command events on the onEvents path); seam.test `Date.now` |
| AC-FE-11 (a)(c) | met | seam.test one `createArena(` site; `git diff --stat main -- src/engine` empty; package.json diff is the `packageManager` line only. The second-call throw is proven by reading only |
| AC-FE-12 (b), index.html part | met (code side) | index.html `./src/main.ts` with `base: './'`; the run itself is TC-18, QA's |
| AC-FE-14 (c) | met | `git diff main -- package.json`: only `"packageManager": "pnpm@12.6.0"` |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| focused unit tests | `pnpm exec vitest run src/app/shell.test.ts src/app/seed.test.ts src/app/registry.test.ts src/arena/loop.test.ts src/app/seam.test.ts` | 0 | 5 files, 37 tests passed |
| surface-test blind spot | node one-liner applying loop.test.ts's regex to index.ts plus a planted second export on the same line | 0 | planted `secretThing` and the real `foldName` are both invisible (RV-FE-S1-01) |
| engine and arena untouched | `git diff --stat main -- src/engine src/arena package.json` | 0 | src/engine empty; src/arena/index.ts +1, loop.test.ts 2 lines; package.json +1 field |
| audit (from FE-1 envelope) | `audit_project.py <worktree>` | 0 | taken from the envelope, not re-run (no FE change since) |

SLICE /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-03-20261209T1613/slices/fe-s1.md S1/S2=0
