# Release notes: only your mp3 plays (WI-20261221-01)

**Why:** You asked to remove the noise so that audio plays only the mp3 file.
**What:** The race plays only the `.mp3` picked in "Race music". The code-made music and sound effects are gone.
**Target:** In a 60 s race, with sound on or toggled, you hear nothing but your file.
**Not in scope:** Sound effects from files, and a track list that updates without a rebuild.

## Changed

- The dropdown lists only the files of `public/music/`, and the first one is the default. With today's folder: "North Pole GP", "Werewolf Howl", "Werewolf Start".
- The default file downloads when the page opens (about 3 MB for North Pole GP), so a slow venue network can delay the music. A file not ready at GO joins the race when ready.
- The music starts at GO and plays on through Verification, the podium and the results. It stops at a confirmed stop, "Race again" or "New race".
- If the file fails to load, the race runs in silence and a message by the dropdown says so. Reload the page to retry.
- The speaker button still mutes and unmutes.

## Removed

- Countdown ticks, start horn, crowd, finish chimes, time-up horn, skip sweep, verification bed, fanfare, stop tone, closing chord, final-stretch music, and "Race beat" with the five tunes.

## Stops the build

- A `public/music/` with no `.mp3`, besides the rules in [Adding race music](../../../README.md#adding-race-music).

## Action required

Before you deploy, run one 60 s race with the default track and one with sound toggled off and on, and check that you hear only your music. To roll back, follow [Deploy the production build to GitHub Pages](../../../README.md#deploy-the-production-build-to-github-pages), then revert the merge on `main`.

## Notes

- Only files you add, or ask to be added, ship. R-024 records two approvals: on 2026-12-20 you approved every `.mp3` you add, or ask to be added, to the folder ("Yes, I approve all I add"), and on 2026-12-21 you approved the new clauses (1) and (3), that the game's sound is only the race music and the default file loads with the page ([ADR-010](../../architecture/adr/ADR-010-race-sound-only-picked-mp3.md)).
