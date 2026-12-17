# Test execution report — WI-20261216-01 race music picker

**Environment**: vite preview of pnpm build on 127.0.0.1:4173, Chrome channel, 1280x720 and 1920x1080, head c4dd0ec · **Date**: 2026-12-17 · **Executed by**: Claude (playwright-qa-agent)

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 50 | 49 | 0 | 0 | 1 | 100% |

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
| TC-09 | Nothing else moved; README |  | ✅ Pass |  |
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
| TC-Q23 | Roster failure state |  | ✅ Pass |  |
| TC-Q24 | Source guard and call sites |  | ✅ Pass |  |
| TC-Q25 | Audio guard |  | ✅ Pass |  |
| TC-Q26 | C4 tune ID and latency, five synthesised tracks |  | ✅ Pass |  |
| TC-Q27 | Mute and hidden tab with a tune |  | ✅ Pass |  |
| TC-Q28 | 300 s repeat with Deck the Halls |  | ✅ Pass |  |
| TC-Q29 | Pick before audio chunk or gesture |  | ✅ Pass |  |
| TC-Q30 | No display names in log |  | ✅ Pass |  |
| TC-Q31 | Race again keeps track |  | ✅ Pass |  |
| TC-Q32 | Payload baseline and growth |  | ✅ Pass |  |
| TC-Q33 | AC-FE-09 a, b diff |  | ✅ Pass |  |
| TC-Q34 | README race music paragraph |  | ✅ Pass |  |
| TC-Q35 | Race beat control run equals TC-01 sequence |  | ✅ Pass |  |
| TC-Q36 | Validation errors leave pick unchanged |  | ✅ Pass |  |
| TC-Q37 | File track through a hidden tab |  | ✅ Pass |  |
| TC-Q38 | G3 changes: no AudioContext keeps failure text, no request (shell tellAudio, status line) |  | ✅ Pass |  |

### TC-Q20 — Open-list screenshot in headed Chrome, per language (⏸ Not run)

| # | Action | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Open-list screenshot in headed Chrome, per language | see test-cases.md | headed Chrome launched, but `screencapture -x` fails ("could not create image from display": no screen-capture access for this session). Native popup cannot be captured; stays a manual case for Virgo | ⏸ Not run |  |

Notes: headed Chrome launched, but `screencapture -x` fails ("could not create image from display": no screen-capture access for this session). Native popup cannot be captured; stays a manual case for Virgo

## Passed cases — evidence

- TC-01 Note tables vs references
- TC-02 Loop, levels, duck, seam, six+file tracks
- TC-03 Picked track plays as C4, fixed once playing
- TC-04 Pick lives in session options only
- TC-05 Dropdown on setup (AC-FE-05)
- TC-06 Pick never changes the race (INV-1)
- TC-07 merry-christmas replaces C4 only
- TC-08 Byte budget v2 and one audio file
- TC-09 Nothing else moved; README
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
- TC-Q23 Roster failure state
- TC-Q24 Source guard and call sites
- TC-Q25 Audio guard
- TC-Q26 C4 tune ID and latency, five synthesised tracks
- TC-Q27 Mute and hidden tab with a tune
- TC-Q28 300 s repeat with Deck the Halls
- TC-Q29 Pick before audio chunk or gesture
- TC-Q30 No display names in log
- TC-Q31 Race again keeps track
- TC-Q32 Payload baseline and growth
- TC-Q33 AC-FE-09 a, b diff
- TC-Q34 README race music paragraph
- TC-Q35 Race beat control run equals TC-01 sequence
- TC-Q36 Validation errors leave pick unchanged
- TC-Q37 File track through a hidden tab
- TC-Q38 G3 changes: no AudioContext keeps failure text, no request (shell tellAudio, status line)
