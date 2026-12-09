## Stage return: WI-20261204-02/RV attempt 1

**Verdict:** PASS
**Brief:** SB-WI-20261204-02-v2 · **Skill:** engineering:code-review · **Date:** 2026-12-09T00:00:00Z

Scope note: `review/cr.diff` holds only .gitignore, package-lock.json, public/art/fallback/PLACEHOLDER, and tools/art/check_sprites.py. It does not contain `package.json`, `vite.config.ts`, `src/arena/index.ts` or `src/arena/arena.ts`. I read those four from the checkout (3da12d7) as the Part 3 trunk paths. `cr.impact.md` is a file list with no caller analysis (CodeGraph unavailable).

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV1-01 | S3-medium | `src/arena/loop.ts:15-16`; `src/arena/arena.ts:291-294` | `onEvents` and `onFinishShown` are WI-03 callbacks and run unguarded. If `onEvents` throws, it throws after `game.advance` has already consumed the transition. `tick()` never assigns `this.last`, the rest of the frame (draw, residency, overlay) is skipped, and the event list is lost for good: the next frame sees a stale RACING, `advance` returns [] because the engine is FINISHED, and WI-03 never gets the `winner` event. A throw in `onFinishShown` skips the frame the same way. | Wrap both callbacks in try/catch that reports the error (`console.error`, or `queueMicrotask(() => { throw e; })`) and carry on, so a UI bug in WI-03 cannot drop an event or stall a frame. Reproduce: fake Game with `advance` returning a winner event, `onEvents` throwing, then call `tick()` twice and check that the event is never redelivered. | AC-FE-06 a |
| RV1-02 | S3-medium | `src/arena/index.ts:1-9`; `src/arena/arena.ts:19-26` | The engine accepts any `nowMs >= 0` but ignores `advance` with `nowMs < lastNowMs`, silently (`game.ts:92-95`). The arena calls `advance(performance.now())`, so WI-03 must pass `performance.now()` to `startRace` and `stopRace`. If it passes `Date.now()`, the race sits in START_COUNTDOWN forever with no error. The public surface and `ArenaOptions` say nothing about this. | State it in the `index.ts` header and on `ArenaOptions.game`: "the Game must be driven with `performance.now()` timestamps". Optionally `console.warn` once when the state stays START_COUNTDOWN for more than 10 s. | AC-FE-06 a |
| RV1-03 | S3-medium | `src/arena/arena.ts:122-123` | "One per page" (A-105, Brief section 7) is not enforced. A second `createArena` (double mount, or a missed `destroy` on a route change) starts a second rAF loop and a second Phaser game on the same `Game`. The first keeps ticking, calling `advance` and `onEvents`, and nothing reclaims it. A handle used after `destroy()` is also unguarded: `setStrings` goes to a destroyed overlay. | Keep a module-level `live` handle. Throw or destroy the old one when a second is created. Make handle methods no-ops after `destroy`. | AC-FE-14 d |
| RV1-04 | S4-low | `src/arena/arena.ts:75-78` | `webglAvailable()` creates a WebGL context and never releases it (`WEBGL_lose_context`). Browsers cap live contexts at about 16. | Call `getExtension('WEBGL_lose_context')?.loseContext()` on the probe. | AC-FE-14 d |
| RV1-05 | S4-low | `src/arena/arena.ts:83-95`; `src/arena/residency.ts:82-91` | `destroy()` does not stop a texture creation that is still in flight. When `decode()` resolves, `game.textures` is already torn down and `create` throws. Residency catches that and adds a "texture failed" warn for each pending key. That is noise only, not a leak. | Add a `destroyed` guard in `phaserHost.create`. | AC-FE-14 d |
| RV1-06 | S4-low | `src/arena/arena.ts:58-66`; `vite.config.ts:6` | `setGateFilter` and `setGateCamera` are module-level mutable state that affects every arena. They are exported from `arena.ts` (not `index.ts`) and ship in the production bundle, and `arena.html` plus the harness are deployed with the build. Brief AC-FE-09 asks for the harness build, so this is accepted. Pre-existing in the design, not a defect. | None for this WI. At WI-05, consider excluding the harness from the Pages artifact. | AC-FE-09 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| `/private/tmp/claude-502/s/481336860969/scratchpad/wi02-review-wt` @ 3da12d7 | code | Checkout read. `src/arena/arena.ts`, `loop.ts`, `loop.test.ts`, `residency.ts`, `index.ts`, `package.json`, `vite.config.ts`, `harness.ts` (partly) |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| break-it: the arena stops the engine from advancing or double-steps Phaser (`phaser.loop.stop()` in READY, then our own `phaser.step`) | Read `arena.ts:195-198, 334-338`; `ARENA` e2e evidence in FE-6 (21 Playwright tests, cycles ratio 1.003) | 0 | held: the harness-measured fps and cycles tests would show double stepping. Not independently reproduced, because Phaser is not installed in either checkout and I did not download it. Open question 1 |
| break-it: a hidden tab or long gap sends a huge `advance` and freezes the frame | Read `game.ts:92-128` (`simulate`, `MAX_STEPS_PER_CALL` of 300, deciding step stops the loop) | 0 | held: at most 300 steps per call, so catch-up is spread over frames |
| break-it: `setActive(false)` leaves the root visible or stops the engine feed | Read `arena.ts:348-351`, `arena.css:10-12`, `frame()`; `FrameLoop.tick` runs regardless of `active` | 0 | held: `.ar-root[hidden]` sets `display:none`, rAF and `snapshot()` continue, strips still requested (AC-FE-14 a) |
| break-it: the texture cache exceeds 48 strips or evicts a strip wanted this frame | Read `residency.ts:update/evictOne` (a strip wanted this frame has `t === now`, so `t < at` never selects it; pending counts toward the cap) | 0 | held: cap and no-evict-wanted both hold by construction, and `residency.test.ts` covers them |
| break-it: a bad dependency or build setting (floating versions, wrong lock, relative base) | Read `package.json` (all exact pins, `engines` kept), the lock diff (integrity hashes present, resolved from registry.npmjs.org, phaser pulls only eventemitter3), `vite.config.ts` (`base './'`, `rolldownOptions.input` with two pages; vitest `include` is `src/**` so e2e specs are not run by vitest) | 0 | held: no finding |
| break-it: a throwing WI-03 callback loses an engine event | Traced `loop.ts` / `arena.ts` | 0 | FAILED: finding RV1-01 |
| break-it: WI-03 passes a different clock to `startRace` | Traced `game.ts:92-95` | 0 | FAILED: finding RV1-02 |
| Test read: `loop.test.ts` | Read | 0 | The tests assert the actual calls and arguments (`advance` then `snapshot`, `nows`, the exact event list, the frozen snapshot). They assert real behaviour, not only that a mock was called. `arena.ts` has no unit test; its ACs rest on the e2e specs, which I did not re-run |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-06 | met | Clauses a, b, d, e, g: `loop.ts`, `loop.test.ts`, `index.ts` (only the five named runtime exports plus types). RV1-01 and RV1-02 are robustness and contract notes, not misses |
| AC-FE-01 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-02 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-03 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-04 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-05 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-07 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-08 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-09 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-10 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-11 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-12 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-13 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-FE-14 | met | Clauses a, b, d by reading `setActive`, pooled reuse and `destroy()`; e2e not re-run. RV1-03 to RV1-05 are edges |
| AC-DC-01 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |
| AC-DC-02 | n/a | outside this reviewer's diff; covered by RV-fe, RV-ux, RV-qa and DC |

Part 1 notes: nothing missing in the trunk files. Extra: `setGateCamera`/`cam=` and `arenaTrace`, both harness-only, both disclosed in the envelope and accepted by Virgo; `findRunners(query, participants, ranked?)` changes the section 7 sketch and Virgo accepted it on 2026-12-09. R-001 to R-004: arena code reads no role/name/lane to pick a winner (roles are used only to choose art), imports the engine only through `../engine`, and calls only `advance` and `snapshot`.

### Assumptions
- The 21 Playwright and 199 unit tests passed as the FE-6 envelope says; I did not re-run them.

### Open questions
- Does Phaser 4.2.1 restart its own loop after `phaser.loop.stop()` in the READY handler (for example on a `visibilitychange` resume)? Phaser is not installed in the checkouts, so I could not read its source. If it does, Phaser steps twice per frame. A one-line check in the harness: count `phaser.loop.running` after hiding and showing the tab.

### Handoff notes for next lane
- RV1-01 to RV1-03 are small and can be fixed in this WI or logged for WI-03, where the callbacks and the clock are owned. A person reading the trunk should look first at `arena.ts:291-294` and `loop.ts:15-16`.
