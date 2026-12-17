# Writing brief: WI-20261216-01 shape, "pick the race music by name"

Audience: Virgo (product owner, decides P2 and G0), then the build lanes.

Goal: shape WI-20261216-01 to a Solution Brief Virgo can accept at G0.

Virgo's request, word for word (2026-12-16): "new requirements, I can select the audio by name like merry christmas when play"

His answers to three scope questions (2026-12-16, relayed by the parent session):

1. Music source: "Code-played tunes". The synth plays well-known public-domain melodies, such as We Wish You a Merry Christmas or Jingle Bells. No audio files and no audio library (R-023).
2. What it replaces: "Race music only". The chosen tune replaces the race music bed (cue C4). The final-stretch bed (C5), the verification music (C11), the countdown, the finish, the crowd and the one-shots stay as they are.
3. Picker: "Setup screen". A dropdown of track names next to the race clock, chosen before Start.

In scope: a list of tunes, each with an ID, an English and a Vietnamese display name and its public-domain basis; the setup-screen dropdown; the picked tune as the C4 bed, looping for any race clock; the WI-05 volume limits per bed; the rule that the pick never changes the race.

Out of scope: C5, C11 and every one-shot; audio files or libraries; a tune preview; host-uploaded music.

Baseline: local `main` at 267ef30, with WI-20261204-05 (sound) merged at 3222146 and not launched.

Constraints:
- Steering R-001 to R-023 bind. R-023: sound is synthesised in `src/app/audio`. R-016: nothing is written to storage, the address or a request. R-002: no text calls anything official.
- Only public-domain melodies are used, and the arrangement is written new.
- Markdown, Mermaid 12, DBML and Gherkin only; never YAML.
- Approvals come only from Virgo's own messages.
