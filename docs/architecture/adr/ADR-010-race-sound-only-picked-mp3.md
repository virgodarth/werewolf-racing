# ADR-010: Race sound is only the picked mp3, through the existing Web Audio module cut down to one music bed

**Status:** accepted (Virgo, 2026-12-21, with SB-WI-20261221-01-v1)
**Date:** 2026-12-21
**Decision-makers:** Virgo (at G0 of SB-WI-20261221-01-v1) · **Consulted:** solution-strategist-agent · **Informed:** the FE lane, project-governance-agent
**Work item:** WI-20261221-01 · **Analysis record:** AR-WI-20261221-01 (§3 of `docs/delivery/WI-20261221-01/solution-brief.md`) · **Readiness:** RR-WI-20261221-01-r1 (READY-WITH-ASSUMPTIONS)
**Requirements:** `docs/discovery/werewolf-chase/wi-20261221-01/requirements-delta.md` (version 10 delta, accepted by Virgo on 2026-12-21)
**Supersedes in part:** ADR-006 (status proposed, WI-20261204-05): its choice to synthesise every cue in code goes; its module boundary (the audio code reads views only and never touches the race), the first-tap unlock, mute and hidden-tab pause stay. ADR-008 (accepted, WI-20261216-01): its synthesised tunes go; the picked track as the parameter of the music cue stays, now always a file. ADR-009 (the music folder listed by a build plugin) stands, with its reserved names narrowed to North Pole GP.

**Terms.** C4 is the cue ID of the race music, the only cue left. The cue log is the list of music start, cut and drop entries the audio module publishes for tests. A cut ramps the music to silence within 200 ms. GO is the moment the race starts after the countdown; G0 is Virgo's acceptance gate for a Brief.

> In the context of Virgo's request "remove the noise, audio only play the mp3 file", facing R-024's new wording (`docs/steering/principles.md`; approved by Virgo on 2026-12-21, register update pending) that the game's only sound is his mp3 files played with the Web Audio API, we decided to cut the existing Web Audio module down to one music bed and delete every synthesised sound, and neglected silencing the recipes in place, a media-element player and deferring, to achieve a game whose only sound is the picked file from GO through the podium and results, accepting a large diff, recommended to be reviewed in four parts (Brief §12).

## Context and problem statement

Since WI-20261204-05 the audio module maps race moments to 14 cue IDs and renders every one from code; since WI-20261216-01 the picker offers six synthesised tracks before the files of `public/music/`. Virgo wants his files only: the picker lists the folder, the first file is the default and is fetched at page load, and the picked file plays from GO until a confirmed stop, Race again or New race (FR-145 to FR-153; his answers Q-111 to Q-114).

## Decision drivers

The IDs are the Brief's (§4).

- DRV-01 Only Virgo's music: the cue log holds only C4 entries; a source check finds no synthesised recipe, no oscillator and no other cue ID in `src/app/audio/` (FR-148, NFR-67).
- DRV-02 The music plays on through Verification, Podium and Results and ends only at the three cut events (FR-147).
- DRV-03 Light download: gzipped JS and audio payload no larger than at WI-20261220-01's merge (475,708 B and 5,615 B measured at `d06c358`, re-measured at the merge-base if its inputs differ; a folder over three files adds 100 B each, pending Virgo's confirmation of A-507), and one request to `music/` before GO (NFR-65, NFR-66).
- Also weighed: reuse of the tested unlock, mute and hidden-tab code, and review effort.

## Considered options

- OPT-0 Defer: keep the synthesised tracks and cues.
- OPT-1 Silence in place: drop the synthesised tracks from the list and make every other recipe play nothing; keep the cue map, mixer and recipes.
- OPT-2 Cut down the Web Audio module to one music bed.
- OPT-3 Replace the module with an HTML media-element player.

## Decision outcome

Chosen option: "OPT-2 Cut down the Web Audio module", because it meets DRV-01 to DRV-03 and keeps R-024's Web Audio route and the tested unlock, mute and hidden-tab code. OPT-3 also leaves no synthesised code, but it breaks R-024's wording and rewrites that tested code.

### Consequences

- Good, because the audio code shrinks to the loader, one bed, the cue log and the file voice, and the JS payload drops.
- Good, because the cue log keeps C4 and its shape (A-494), so the timing checks carry over.
- Bad, because the diff is large (Brief §1) and touches trunk files; four review parts are recommended.
- Bad, because every page load downloads the default file (3,073,329 B for North Pole GP), and its decoded copy, about 49 MB, is held from the first tap (RK-47, RK-48).
- Bad, because with no synthesised fallback a file that fails leaves the race silent (FR-151), and the room hears no cue at GO or at the finish (RK-49).

### Confirmation

`seam.test.ts` runs the source check of DRV-01. `src/app/audio/music.test.ts` and `e2e/audio-music.spec.ts` check the play-on and the cuts of DRV-02. `journey-budget.spec.ts` and `audio-budget.spec.ts` check DRV-03's bytes and the one request. A build with an empty `public/music/` must fail (FR-152, AC-FE-02 of the Brief).

## Pros and cons of the options

### OPT-0 Defer

- Bad, because it ignores Virgo's request and his accepted delta.

### OPT-1 Silence in place

- Good, because the diff is small and nothing is rewritten.
- Bad, because the recipes, tunes and cue IDs stay in the source, so NFR-67's source check fails, and dead code remains.

### OPT-2 Cut down the Web Audio module

- Good, because the file voice, loader and cue-log shape it keeps are the ones WI-20261220-01 just had reviewed.

### OPT-3 HTML media-element player

- Good, because the player code would be smallest.
- Bad, because R-024 as approved says the file is decoded and played with the Web Audio API, so it needs another rule change.
- Bad, because the unlock, mute and hidden-tab code would be rewritten and re-proved.

## More information

Revisit when Virgo wants sound effects from files (NG-42), or when the decoded copy's memory becomes a problem on a phone (RK-48). Owner: Virgo, through a new work item.
