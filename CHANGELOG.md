# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Race music from files: every `.mp3` in `public/music/` becomes a race-music track, listed when the app is built. Its label comes from the file name. The build prints one `music:` line per track, stops on a file over 4 MiB or a name clash, and plays each file at −8 dB. See README, "Adding race music" (WI-20261220-01).
