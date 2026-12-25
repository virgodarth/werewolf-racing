# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- New Year theme, a Tết market race: every role keeps its look and adds Tết items, with lân and kiệu mounts, auras, a podium `celebrate` clip, painted market layers, animations, a lion dance, fireworks and a "Still scenery" switch on the race screen. Only the first setting is painted; the other four reuse it (WI-20261223-02).
- The theme Setup opens on follows the date: Christmas 1 to 26 December, New Year from 27 December to 20 February 2027, Normal otherwise (WI-20261223-02).
- A 10-minute Marathon clock preset (600 s), the seventh button on Setup (WI-20261223-03).
- Race music from files: every `.mp3` in `public/music/` becomes a race-music track, listed when the app is built. Its label comes from the file name. The build prints one `music:` line per track, stops on a file over 4 MiB or a name clash, and plays each file at −8 dB. See README, "Adding race music" (WI-20261220-01).
- `pnpm build` also stops when `public/music/` holds no `.mp3` (WI-20261221-01).

### Changed

- Runners cross the screen at the 180 s speed at every clock, until the leader is at 85% of the course. At the default 60 s the arena shows about 3 times as much of the track as before. The final-stretch zoom waits for the leader at 85%. Race results for a given seed are unchanged at 30 to 300 s (WI-20261223-03).
- **Breaking:** The race plays only the `.mp3` file picked in the "Race music" dropdown. The dropdown lists the files of `public/music/` only, and the first one is selected at every page load. "Race beat" and the five synthesised tunes are gone. See README, "Sound" (WI-20261221-01).
- The default track's file downloads when the page opens. A file not ready at GO joins the race when ready. A file that fails leaves the race silent, with a message by the dropdown.
- The music plays on through Verification, the podium and the results, and stops at a confirmed stop, "Race again" or "New race".
- R-024 now reads: race sound is only the race music. Virgo approved it on 2026-12-21 (Q-114).

### Removed

- **Breaking:** The synthesised sounds: countdown ticks, start horn, final-stretch music, crowd, finish chimes, time-up horn, skip sweep, verification bed, fanfare, stop tone and closing chord, with the ducking under them. The cue log now holds only music (C4) entries.