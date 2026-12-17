## Stage return: WI-20261216-01/RV attempt 2

**Verdict:** PASS
**Brief:** SB-WI-20261216-01-v2 · **Skill:** nextjs-reviewer-agent · **Date:** 2026-12-17T03:05:00Z

Reviewer RV-fe-2, re-review of part B at head 5ae2259. I read the fix delta `review/round1-delta.diff` (7af3bcf to 5ae2259) for part B's files: `shell.ts`, `audio/index.ts`, `loader.ts`, `app.css`, `seam.test.ts`, `file.test.ts`, the two new `app-setup.spec.ts` cases, and `synth.ts` `dropTunes` (called from `index.ts`). Tier: trunk.

All four part B findings are closed, and AC-FE-12 b is now met. The new `tellAudio()` is the only place the track reaches the audio module, and the two regression cases would fail on the old code. The fix for RV-fe-2-03 added one redundant clause, which turns a load rejected with an `undefined` reason into a status stuck on "Loading music…": a nit. RV-fe-2-05 stays open as a pre-existing follow-up. Approve with nits.

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV-fe-4-01 | S4-low | `src/app/audio/index.ts:141` (`\|\| (!buffer && e === undefined)`) | 🟢 Nit: this clause, added with the RV-fe-2-03 fix, is redundant and has one bad edge. The pick-away check (`:149`) and `settle` are one microtask apart, and the pick changes only in event handlers. So when the check returns `null`, `settle` already drops the result through `file !== me` or `tune !== t`. The clause also treats any rejection whose reason is `undefined` as a drop: `file` is cleared and no `failed` is ever notified, so Setup keeps "Loading music…". Browsers reject `fetch` and `decodeAudioData` with an Error or DOMException, so this needs an injected loader or a polyfill that throws `undefined`. Reproduced with a throwaway unit test: the statuses were only `[["north-pole-gp","loading"]]` | Remove the clause: `if (tune !== t) return void (file = null);`. If a marker is wanted, return a unique `DROPPED` symbol from the decode step and check for it, never for the error's value | AC-FE-10 b, AC-FE-12 b |
| RV-fe-2-05 | S4-low | `src/app/audio/index.ts:221`; `src/app/shell.ts:303-313` (late chunk, A-308) | 🟢 Pre-existing (WI-05), not from this change, and it does not block; kept open as the follow-up the coordinator ruled. If the audio chunk arrives after GO, the first `update` has `prev === null`, so C3 is never seen and `ended` stays `true`. That race gets no C4 and no C6 until the final stretch; the next race is normal. Once the module is loaded, Start's own sync always passes Countdown first, so the gap can't occur | Later work item, optional: on the first view, when `prev === null` and the flow is `Racing` and `remainingMs > 0`, clear `ended` and reconcile once | none (WI-05 behaviour) |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /private/tmp/claude-502/s/803458362929/scratchpad/rvfe2-guard/src/app/audio/rvfe4-undefined.test.ts | evidence | Throwaway RV-fe-4-01 repro. It sits in a scratch copy now synced to 5ae2259, with no `.git`; nothing is committed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (from FE-2 envelope's T-FE-08 run at 5ae2259; not re-run) | python3 …/nextjs-principal-agent/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | FE-2 records no new audit row; FE-1's clean run stands, since the delta touches no dependency or Next.js surface |
| re-check RV-fe-2-01 (S2) | read `shell.ts:283-290`, `:309`, `:319`, `:411`; `seam.test.ts` one-site pin; `e2e/app-setup.spec.ts:508-554` | 0 | closed. All three hand-offs (the import, `playCues`, `pickMusic`) go through `tellAudio()`. With `noAudio` and a file track picked, nothing reaches the module, so there is no fetch and no `loading`. The status is set to `failed` only while it isn't already, so there is no per-frame repaint. Both regression cases match my repros: one deletes `window.AudioContext`, the other holds the chunk. Each asserts the text and also `seen` = [] music requests, so they fail on the old code even when the mp3 is absent (the 404 would end in `failed`, but the request is still seen). FE-2 records them red on 7af3bcf's `shell.ts` and green at 92a7a2e |
| re-check RV-fe-2-02 (S3) | read `app.css:1316-1318` | 0 | closed: the `:empty { display: none }` rule is gone, so the `role="status"` node stays in the accessibility tree. The display assertion I suggested was not added, so nothing would catch the rule coming back; not reopened |
| re-check RV-fe-2-03 (S4) | read `index.ts:146-153`; `file.test.ts` (e) asserts `decoded` = 0 | 0 | closed: a pick-away during the download skips `decodeAudioData` and `prepareFile` (side effect: RV-fe-4-01) |
| re-check RV-fe-2-04 (S4) | read `loader.ts:6-7`; `seam.test.ts:115` | 0 | closed: `fetch(FILES[track].file)`, and the guard pins exactly that |
| RV-fe-4-01 repro | scratch copy at 5ae2259: `vitest run src/app/audio/rvfe4-undefined.test.ts` | 1 | fails as predicted: only `loading` was notified after a load rejected with `undefined` |
| break-it: a code path still hands the file track to a context-less module, or `tellAudio` throws before `ctx` exists | `grep -n "setTune(" src/app/*.ts src/app/screens/*.ts`; read `shell.ts:283-319` | 0 | held: the one `audio?.setTune(` is inside `tellAudio` (also pinned by `seam.test.ts`). Its first caller is the import's `then`, which runs after `startApp` has declared `ctx`; the others run from events and frames |
| break-it: in a no-audio browser, `playCues` runs `tellAudio` every frame and repaints Setup 60 times a second | read `shell.ts:287-288`, `setup.ts:84-89` | 0 | held: `ctx.musicStatus === 'failed' \|\|` skips `showMusic` once the status is failed. A re-pick sets `loading` and then `failed` in the same change handler |
| break-it: the new pick-away check drops a download for a track the host picked again | read `index.ts:134-153`, `:291-298` | 0 | held: a re-pick while the download runs keeps `file === me` (the early return at `:135`), so the decode proceeds. The check and `settle` are one microtask apart with no event between them. A re-pick after a drop starts a new fetch |
| break-it: `dropTunes()` on a file pick leaves a fallback race without race-beat, or drops the samples of a tune a race is playing | read `synth.ts:167-187`, `index.ts:291-297` | 0 | held: race-beat's C4 is keyed `C4:0:<rate>`, which `^C4:[a-z]` doesn't match, so a fallback finds it prewarmed. Picks are locked mid-race, so a playing tune's cache entry is never dropped during its race |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-03 | met | Part B side unchanged except `dropTunes`; the catch-up coverage is part A's |
| AC-FE-04 | met | `options.ts` unchanged; `seam.test.ts` passes per FE-2's T-FE-08 run |
| AC-FE-05 | met | Unchanged apart from the status line's CSS; fit and contrast are QA's runs |
| AC-FE-06 | met | `inv1.test.ts` and the track seams unchanged; `tellAudio` passes the track only to `setTune` |
| AC-FE-09 | met | Clause c: the loader pin is `fetch(FILES[track].file)`; the approval guard unchanged |
| AC-FE-10 | met | `file.test.ts` (a) to (f), with (e) now asserting `decoded` = 0. RV-fe-4-01 is an edge that only an `undefined` rejection reaches |
| AC-FE-12 | met | b: both no-context load orders keep the failure text and make no music request (`app-setup.spec.ts:521`, `:537`) |

### Assumptions
- I did not re-run the two regression e2e cases or the suite. Reading settles them, and FE-2 records them red on the old `shell.ts`, then green, plus the full T-FE-08 run at 5ae2259 (528 unit tests; 144 e2e passed, 1 skipped).
- Part A's fixes (RV-fe-1-01 to RV-fe-1-07) belong to the other reviewer. I read `dropTunes` only because `index.ts` now calls it.
- With no audio context, the module keeps its previous track (FE-2's assumption). That is harmless: nothing plays without a context, and the race is unchanged.
- Severity map from the skill: 🟢 = S4-low. CodeGraph unavailable: I used grep.

### Open questions
- None.

### Handoff notes for next lane
- RV-fe-4-01 is a one-line removal and can ride with any later change. RV-fe-2-05 goes to the report as a WI-05 follow-up.
- The launch notes from attempt 1 stand: a hung download allows no retry short of a reload (RK-34), and "Pick it again to retry" needs another track first.
- Read these yourself (trunk): `src/app/shell.ts:283-290` (`tellAudio`) and its three callers at `:309`, `:319` and `:411`; `src/app/audio/index.ts:134-153` (`fetchFile` with the pick-away check) and `:291-297` (`setTune` with `dropTunes`).
