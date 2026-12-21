# Release notes: race music from public/music (WI-20261220-01)

**Why:** Adding a race track meant a code change to `src/app/audio/tunes.ts` and two strings per file.
**What:** Every `.mp3` in `public/music/` becomes a race-music track when the app is built. No code change is needed.
**Target:** Copying a file, running `pnpm build` and deploying adds its track to the dropdown, with "Race beat" still the default.
**Not in scope:** Uploads from the browser, and a list that updates without a rebuild.

## Action required

Copy `werewolf-howl.mp3` and `werewolf-start.mp3` into `public/music/`, commit them, then rebuild and deploy. The root copies in the repository root stay until you say they can go. The steps are in [Adding race music](../../../README.md#adding-race-music).

## Changed

- Race music picks from the built-in tracks and one track per `.mp3` in `public/music/`. Today that is nine tracks once the two Werewolf files are added.
- Each file track is labelled from its file name, so `wolf-run.mp3` shows as "Wolf Run".
- Every file track plays at a fixed gain of −8 dB.
- `pnpm build` prints one `music:` line per file track, with its label, file name and size in bytes, so you can check what ships.

## Stops the build

- A file over 4 MiB (4,194,304 bytes).
- Two files with the same ID, or the same label ignoring case, or a file that repeats a built-in track.
- A name with no Latin letter or digit, such as `日本.mp3`.

A name with accents ships under an ASCII name, so `Sói Chạy Đêm.mp3` is fetched as `soi-chay-dem.mp3`. Its label keeps the accents.

## Notes

- A file added or removed takes effect at the next build and deploy.
- Only `.mp3` files you add, or ask to be added, ship in the public game. This is the approval of 2026-12-20 recorded in R-024.
