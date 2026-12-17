# Test execution report — WI-20261216-01 race music picker

**Environment**: vite preview of pnpm build on 127.0.0.1:4173 (Playwright webServer), Chrome channel, 1280x720 and 1920x1080, head 7af3bcf · **Date**: 2026-12-17 · **Executed by**: Claude (playwright-qa-agent)

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 48 | 41 | 2 | 0 | 5 | 95% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-01 | Note tables vs references |  | ✅ Pass |  |
| TC-02 | Loop, levels, duck, seam, six+file tracks |  | ✅ Pass |  |
| TC-03 | Picked track plays as C4, fixed once playing |  | ✅ Pass |  |
| TC-04 | Pick lives in session options only |  | ✅ Pass |  |
| TC-05 | Dropdown on setup (AC-FE-05) |  | ✅ Pass |  |
| TC-06 | Pick never changes the race (INV-1) |  | ✅ Pass |  |
| TC-07 | merry-christmas replaces C4 only |  | ✅ Pass |  |
| TC-08 | Byte budget v2 and one audio file |  | ✅ Pass |  |
| TC-09 | Nothing else moved; README |  | ❌ Fail |  |
| TC-10 | File track in the audio module (AC-FE-10) |  | ✅ Pass |  |
| TC-11 | File levels and loop (AC-FE-11) |  | ✅ Pass |  |
| TC-12 | File track in the app (AC-FE-12) |  | ✅ Pass |  |
| TC-Q01 | TRACKS order |  | ✅ Pass |  |
| TC-Q02 | Tempo and length bounds |  | ✅ Pass |  |
| TC-Q03 | Provenance comment, no harmony |  | ✅ Pass |  |
| TC-Q04 | Reference check can fail |  | ✅ Pass |  |
| TC-Q05 | race-beat equals 267ef30 |  | ✅ Pass |  |
| TC-Q06 | loop=true for every track |  | ✅ Pass |  |
| TC-Q07 | setTune idempotent, attach renders |  | ✅ Pass |  |
| TC-Q08 | tune only on C4 start |  | ✅ Pass |  |
| TC-Q09 | mute and visibility tests unchanged |  | ✅ Pass |  |
| TC-Q10 | Invalid values ignored |  | ✅ Pass |  |
| TC-Q11 | Lock ignores pick |  | ✅ Pass |  |
| TC-Q12 | No storage or address |  | ✅ Pass |  |
| TC-Q13 | Select structure and order |  | ✅ Pass |  |
| TC-Q14 | Placement recorded |  | ✅ Pass |  |
| TC-Q15 | Keyboard and focus ring >= 3:1 |  | ✅ Pass |  |
| TC-Q16 | Language toggle keeps pick |  | ✅ Pass |  |
| TC-Q17 | Pick survives Race again/New race; reload resets |  | ✅ Pass |  |
| TC-Q18 | Contrast >= 4.5:1 |  | ✅ Pass |  |
| TC-Q19 | No clipping |  | ✅ Pass |  |
| TC-Q20 | Open-list screenshot in headed Chrome, per language |  | ⏸ Not run |  |
| TC-Q21 | Tokens, yellow only on focus |  | ✅ Pass |  |
| TC-Q22 | Loading state |  | ✅ Pass |  |
| TC-Q23 | Roster failure state |  | ⏸ Not run |  |
| TC-Q24 | Source guard and call sites |  | ✅ Pass |  |
| TC-Q25 | Audio guard |  | ✅ Pass |  |
| TC-Q26 | C4 tune ID and latency, five synthesised tracks |  | ✅ Pass |  |
| TC-Q27 | Mute and hidden tab with a tune |  | ✅ Pass |  |
| TC-Q28 | 300 s repeat with Deck the Halls |  | ⏸ Not run |  |
| TC-Q29 | Pick before audio chunk or gesture |  | ⏸ Not run |  |
| TC-Q30 | No display names in log |  | ✅ Pass |  |
| TC-Q31 | Race again keeps track |  | ✅ Pass |  |
| TC-Q32 | Payload baseline and growth |  | ✅ Pass |  |
| TC-Q33 | AC-FE-09 a, b diff |  | ✅ Pass |  |
| TC-Q34 | README race music paragraph |  | ❌ Fail |  |
| TC-Q35 | Race beat control run equals TC-01 sequence |  | ✅ Pass |  |
| TC-Q36 | Validation errors leave pick unchanged |  | ⏸ Not run |  |

### TC-09 — Nothing else moved; README (❌ Fail)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Nothing else moved; README | see test-cases.md | AC-FE-09: git diff main on package.json, lock, cues.ts, mixer.ts exit 0; frozen install, typecheck, 517 unit tests, build, full e2e all exit 0. AC-DC-01: README "Sound" has no "Race music" at 7af3bcf (grep exit 1); DC lane (T-DC-01) not merged on this head | ❌ Fail |  |

Notes: AC-FE-09: git diff main on package.json, lock, cues.ts, mixer.ts exit 0; frozen install, typecheck, 517 unit tests, build, full e2e all exit 0. AC-DC-01: README "Sound" has no "Race music" at 7af3bcf (grep exit 1); DC lane (T-DC-01) not merged on this head

### TC-Q20 — Open-list screenshot in headed Chrome, per language (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Open-list screenshot in headed Chrome, per language | see test-cases.md | not executed: needs headed Chrome and an OS capture. FE evidence setup-music-open-en/vi.png draws the list with size=7, not the native popup | ⏸ Not run |  |

Notes: not executed: needs headed Chrome and an OS capture. FE evidence setup-music-open-en/vi.png draws the list with size=7, not the native popup

### TC-Q23 — Roster failure state (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Roster failure state | see test-cases.md | not executed: only the loading half is tested by FE; no case drives a failing roster with the picker | ⏸ Not run |  |

Notes: not executed: only the loading half is tested by FE; no case drives a failing roster with the picker

### TC-Q28 — 300 s repeat with Deck the Halls (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | 300 s repeat with Deck the Halls | see test-cases.md | not executed: 260 s real-time run; loop equality covered by TC-02 | ⏸ Not run |  |

Notes: not executed: 260 s real-time run; loop equality covered by TC-02

### TC-Q29 — Pick before audio chunk or gesture (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Pick before audio chunk or gesture | see test-cases.md | not executed as a spec; FE audio-file.spec covers the module-load failure path only | ⏸ Not run |  |

Notes: not executed as a spec; FE audio-file.spec covers the module-load failure path only

### TC-Q34 — README race music paragraph (❌ Fail)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | README race music paragraph | see test-cases.md | README "Sound" has no race music paragraph at 7af3bcf; DC lane not merged | ❌ Fail |  |

Notes: README "Sound" has no race music paragraph at 7af3bcf; DC lane not merged

### TC-Q36 — Validation errors leave pick unchanged (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Validation errors leave pick unchanged | see test-cases.md | not executed as a spec; app-setup (loading) keeps a pick across a roster reload only | ⏸ Not run |  |

Notes: not executed as a spec; app-setup (loading) keeps a pick across a roster reload only

## Passed cases — evidence

- TC-01 Note tables vs references
- TC-02 Loop, levels, duck, seam, six+file tracks
- TC-03 Picked track plays as C4, fixed once playing
- TC-04 Pick lives in session options only
- TC-05 Dropdown on setup (AC-FE-05)
- TC-06 Pick never changes the race (INV-1)
- TC-07 merry-christmas replaces C4 only
- TC-08 Byte budget v2 and one audio file
- TC-10 File track in the audio module (AC-FE-10)
- TC-11 File levels and loop (AC-FE-11)
- TC-12 File track in the app (AC-FE-12)
- TC-Q01 TRACKS order
- TC-Q02 Tempo and length bounds
- TC-Q03 Provenance comment, no harmony
- TC-Q04 Reference check can fail
- TC-Q05 race-beat equals 267ef30
- TC-Q06 loop=true for every track
- TC-Q07 setTune idempotent, attach renders
- TC-Q08 tune only on C4 start
- TC-Q09 mute and visibility tests unchanged
- TC-Q10 Invalid values ignored
- TC-Q11 Lock ignores pick
- TC-Q12 No storage or address
- TC-Q13 Select structure and order
- TC-Q14 Placement recorded
- TC-Q15 Keyboard and focus ring >= 3:1
- TC-Q16 Language toggle keeps pick
- TC-Q17 Pick survives Race again/New race; reload resets
- TC-Q18 Contrast >= 4.5:1
- TC-Q19 No clipping
- TC-Q21 Tokens, yellow only on focus
- TC-Q22 Loading state
- TC-Q24 Source guard and call sites
- TC-Q25 Audio guard
- TC-Q26 C4 tune ID and latency, five synthesised tracks
- TC-Q27 Mute and hidden tab with a tune
- TC-Q30 No display names in log
- TC-Q31 Race again keeps track
- TC-Q32 Payload baseline and growth
- TC-Q33 AC-FE-09 a, b diff
- TC-Q35 Race beat control run equals TC-01 sequence
