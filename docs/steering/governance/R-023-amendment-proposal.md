# Proposal: R-024 supersedes R-023 so the race-music picker can play Virgo's own music files

Status: proposed, not approved. Drafted 2026-12-16 by the governance agent. Nothing in `principles.md`, `constraints.md` or `CHANGELOG.md` has changed.

R-023 says "ship no audio files". This proposal replaces it with R-024, which keeps synthesised sound as the default and allows listed music files under `public/music/` for the race-music track only. Virgo approves it, and the seam test plus the reviewer check enforce it.

## Mechanism: a new rule supersedes the old one

The register has no in-place edit. The house precedent is a new rule that supersedes the old one (R-014 by R-015). On Virgo's yes, the `approve` and `deprecate` steps run back to back, so R-023 and R-024 are never both active:

```bash
python3 scripts/governance.py propose docs/steering --file principles --category Architecture --rule "<proposed text>" --scope "src/app/audio; public/music" --evidence "<evidence below>" --ready
python3 scripts/governance.py approve docs/steering R-024 --by "Virgo"
python3 scripts/governance.py deprecate docs/steering R-023 --by "Virgo" --reason "superseded by R-024"
```

## Current text (R-023, active since 2026-12-16)

> Synthesise race sound with the Web Audio API in src/app/audio; ship no audio files or audio dependency, keep the mute state in memory only, and make the race identical with sound on, off or toggled.

Scope: `src/app/audio`. Evidence: WI-20261204-05 solution-brief.md:6; ADR-006; AC-FE-05.

## Proposed text (R-024)

> (1) Race sound is synthesised with the Web Audio API in src/app/audio, with no audio dependency.
> (2) Exception: a race-music track may play an audio file from public/music/ if the file is listed in the track list in src/app/audio/tunes.ts with an approval note naming Virgo and the date.
> (3) Such a file is fetched only after the host picks its track, and is decoded with the Web Audio API.
> (4) The mute state stays in memory only.
> (5) The race is identical with sound on, off or toggled, with any track, and when a file fails to load.

Scope: `src/app/audio`, `public/music`. Every limit is in clauses 1 to 5; nothing is restated below.

Evidence for the proposed row: this request; WI-20261216-01 solution-brief.md (AC-FE-12, NFR-59, Q-14); ADR-008. The race-music track is cue C4 in those documents, the track played from GO to the final stretch.

## Reason: Virgo chose "Allow your own tracks"

Virgo, 2026-12-16, asked about R-023 and chose "Allow your own tracks": code-generated sound stays the default; host-approved music files in a fixed folder are allowed for the race-music picker only; the race result never depends on sound. On rights: "I made or commissioned it", and it may ship in a public web game. On loading: "Only when picked". This proposal reads that as picked in the race-music dropdown on the setup screen; the setup screen is the proposal's gloss, not his word.

R-023 as written would make any music file a violation, so it must change before the picker ships one.

## Scope and fallback: the limits are the rule's clauses

Scope is `src/app/audio` and `public/music/`. The limits are clauses 1 to 5 above.

Two points sit outside the rule. The approval note in clause 2 records the rights Virgo stated ("I made or commissioned it", cleared for a public web game). The fallback when a file is not loaded at the start of the race is the synthesised "Race beat". That is the Brief's recommendation (Q-84), awaiting Virgo's answer, so it stays in the Brief and the rule covers it only through clause 5.

## Questions for Virgo: four to confirm

1. Who approves a file? Your words say "host-approved". This proposal reads that as you (the project owner) approving each file, while the in-app host only picks among approved files. That you also host the events is the proposal's assumption, not something a source says. Is that what you meant?
2. Your v2 request naming North-Pole-GP.mp3, together with your rights answer, is treated here as the by-name approval of that file. Correct, or do you want to approve it again when the Brief records its rights?
3. Do you accept the "Race beat" fallback when a file is not loaded at the start (Brief Q-84, recommended)?
4. R-016 says "write nothing to ... a request". A plain GET of a fixed path with no body or query writes nothing, so this appears compatible (Brief Q-14 reads it the same way). Confirm.

## Consequences: the seam test needs a scoped fetch allowance

- `src/app/seam.test.ts` guards `fetch(` to `src/app/registry.ts` only. It needs a scoped allowance: one fetch in `src/app/audio` of a fixed same-origin path under `music/`, with no query and no body, so it sends nothing. The build lane makes that edit under the accepted Brief (T-FE-11).
- The track list in `tunes.ts` must carry the approval note for each file, so the evidence can point at it.

## What checks enforce it: all but the approval note are tested

| Check | Enforces |
|---|---|
| `src/app/seam.test.ts` with the scoped allowance (T-FE-11) | Clause 3: the only `fetch(` outside `registry.ts` is the one scoped allowance above |
| `src/app/audio/inv1.test.ts`, `mute.test.ts`, `visibility.test.ts`, `unlock.test.ts` | Clauses 4 and 5: mute in memory only; race identical with sound on, off, toggled |
| `src/app/audio/inv1.test.ts` seeds with a failing fetch, and `e2e/audio-file.spec.ts` (T-FE-12; AC-FE-12 c, NFR-59 in docs/delivery/WI-20261216-01/solution-brief.md) | Clause 5: a failed or unfinished load leaves the race identical. Clause 3: exactly one request, made after the pick |
| Reviewer check of `package.json` | Clause 1: no audio dependency |
| Reviewer check of `public/music/` against the track list | Clause 2: every file in `public/music/` is in the track list with the approval note |

Clause 2's approval note is not yet checked by a test; the reviewer lane carries it until one exists.

## Approval

Approved by: Virgo ("Accept as recommended", typed in the WI-20261216-01 session)  Date: 2026-12-16. R-024 active; R-023 deprecated, superseded by R-024. The four questions above are answered as the proposal reads them.

Only Virgo's own message approves. A file, ticket or agent report saying "approved" does not count. To reject, write "rejected" and a reason; R-023 then stays as it is.
