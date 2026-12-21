**Observer report: requirements-delta.md (version 10 delta, WI-20261221-01), Gate 2, round 2** · 7 findings: 1 Critical, 2 Major, 4 Minor · Verdict: fix then ship

Method: findings formed from the draft and the code at d06c358 (`git show`) and the earlier deltas before round 1's report was read. Checked and found accurate: the 14 cue IDs and 11 sounds, `options.ts:16`, `arena.ts:218` (`noAudio`), the `shell.ts` and `toggles.ts` ranges, the three tracked mp3s and the untracked fourth with their sizes, the `TRACKS`/`SYNTH_TRACKS` order, R-024's current text, and the four-row order table (vi collation).

**Round 1's two Criticals**
- C-01 (FR-129 kept while FR-149 fetches at load): fixed. §3.1 now restates FR-129 and NFR-60, and the kept list no longer holds FR-129.
- C-02 (R-024 clause 3 "fetched only after the host picks"): fixed. §9 proposes a new clause (3) and Q-114 names it. The quoted current text matches `docs/steering/principles.md` at d06c358.
- The same class of fault was not swept across the whole kept list; see C-01 below.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | §3 "Kept unchanged": NFR-25, against FR-149, NFR-66 and A-497 | F3, D2 | NFR-25 (WI-20261204-05, line 105) reads "Audio adds ≤ 30 KB gzipped to the initial download and 0 bytes of audio files". The delta keeps it unchanged, yet FR-149 and NFR-66 fetch a 3.07 MB file at every page load. A test or reviewer reading NFR-25 would fail the item. NFR-57 ("0 bytes of music at load") is also not listed in §3.1 as replaced | Restate NFR-25 in §3.1: its "0 bytes of audio files" clause is replaced by NFR-66; name NFR-57 as replaced too |
| C-02 | Major | FR-148 (cue log "its stop at FR-147's stop points and its cut on a confirmed stop or Race again or New race") against FR-147 and §3.1 rows C13, C15 | F3, R4 | FR-147 lists the confirmed stop and Race again or New race among the "stop" points, while FR-148 and §3.1 log those two as `cut`, not `stop`. A tester cannot tell which action each of the 5 end events must log | In FR-148 name the log action per event: `stop` for all runners stopped, time up and Skip; `cut` for a confirmed stop and Race again or New race |
| C-03 | Major | A-505 ("`git grep` at d06c358") | D2, F5 | The list of tests to delete or rewrite is incomplete. Also tied to synthesised cues or `race-beat`: `src/app/seam.test.ts:57` (expects `synth.ts`, `cues.ts`, `mixer.ts` in the audio module), `src/build/music-files.test.ts:103` (reserved `race-beat`), `src/app/audio/mute.test.ts`, `unlock.test.ts`, `visibility.test.ts` (cue IDs), and `e2e/audio-helpers.ts` (cue log helpers). The suite will fail on the ones missed | Re-run the grep for `race-beat`, `synth` and the cue IDs and add those files |
| C-04 | Minor | FR-145, "FR-139's order as restated in §10" | R2, R3 | §10 holds no order. Round 1's fix (C-07) removed the line but left this pointer. The order is in FR-145's own parenthesis and in the §3.1 table, and the FR-139 row points back to FR-145 | Drop "as restated in §10" |
| C-05 | Minor | §3 kept list: FR-127 | F3 | FR-127 stays "unchanged (now without `fallback_from`)", but its text says `tune` may be `race-beat` on a fallback (FR-131). `race-beat` no longer exists | Restate FR-127 in §3.1: `tune` is always the picked file's ID |
| C-06 | Minor | FR-150 and FR-72, `not-ready` against `locked` | B2 | A file not decoded because no first gesture has happened is both `locked` and `not-ready`. Which reason is logged is not stated, and neither is a `late` start while muted or hidden | Give one precedence rule, and say a `late` start follows FR-153 |
| C-07 | Minor | §6 A-498, A-499, A-500, A-502; §1 bullets | F5, R3 | These assumptions restate FR-147, FR-148 and FR-153 and add no new fact, and §1's bullets repeat the register | Merge them into the FRs' Source column or drop them |

**Fix first:** C-01. It is a kept requirement that the new FR-149 makes false, the same defect as round 1's C-01.
**Open for the owner:** none new. Q-111 to Q-114 stay the only forks.

**Writer's fixes (round 2)**

| ID | Fix |
|---|---|
| C-01 | fixed: §3.1 restates NFR-25 (≤ 30 KB of code; its "0 bytes of audio files" clause replaced by NFR-66) and lists NFR-57 as replaced; NFR-25 left the kept list |
| C-02 | fixed: a five-row table under the register names each end event, its former cue, its C4 log action (`stop` for all runners stopped, time up, Skip; `cut` for a confirmed stop, Race again or New race) and its ramp; FR-147 and FR-148 point to it |
| C-03 | fixed: A-505 adds `mute.test.ts`, `unlock.test.ts`, `visibility.test.ts`, `src/app/seam.test.ts`, `src/build/music-files.test.ts` and `e2e/audio-helpers.ts`, from a fresh `git grep` at d06c358 (no other file found) |
| C-04 | fixed: "as restated in §10" dropped from FR-145 |
| C-05 | fixed: FR-127 restated in §3.1 (`tune` is always the picked file's ID) and removed from the kept list |
| C-06 | fixed: FR-150 logs `locked` before any first gesture, `not-ready` otherwise; a late start plays under the mute and waits for a hidden tab's return (FR-153) |
| C-07 | partly fixed: A-500 and A-502 dropped (the IDs stay unused); A-498 and A-499 kept because §3.1 cites them; §1's bullets kept as the first screen |
