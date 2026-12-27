# Repository Guidelines

## Project Structure

- `src/main.ts` starts the bilingual app in `src/app/`. Keep screens and host controls there, and CSS and theme definitions in `src/styles/`.
- `src/engine/` computes race outcomes from a seed. Keep roles cosmetic so they never affect speed or winning odds.
- `src/arena/` renders the race with Phaser. Use `arena.html` to inspect the arena independently and `audio.html` to check audio levels.
- `public/art/` and `public/music/` ship with the app. Before copying role sprites into `public/art/sprites/`, run `tools/art/check_sprites.py` and obtain Virgo’s approval of the contact sheet.

## Setup and Development

Use Node.js 24 or another version supported by `package.json`, with pnpm 12.6.0. Keep `pnpm-lock.yaml` as the only lockfile.

- `pnpm install --frozen-lockfile` installs pinned dependencies.
- `pnpm exec vite` starts the development server. Open `/` for the full app.
- `pnpm typecheck` checks strict TypeScript without emitting files.
- `pnpm build` type-checks and bundles all three HTML entry points into `dist/`.

## Coding Style

Use two spaces, single quotes, semicolons, and explicit type imports. Follow existing names such as `race-on.ts`, `createGame`, and `GameState`. No formatter or linter is configured. Check new UI text in both Vietnamese and English for clipping.

## Testing

- Place Vitest tests beside the code as `*.test.ts`. Run `pnpm test` or target one file with `pnpm test src/engine/winner.test.ts`.
- Run `pnpm test:stat` for fairness checks. The default suite excludes `*.stat.test.ts`.
- Add browser scenarios in `e2e/*.spec.ts`. `pnpm e2e` builds the app and runs Playwright in installed Chrome. Leave ports 4173 and 4174 free for both preview servers.

No coverage percentage is configured. Before merging, ensure `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.

## Commits and Pull Requests

Keep implementation within the accepted Solution Brief and record progress in `docs/delivery/<work-item>/run-ledger.md`. Start commit subjects with the work item and optional task ID, for example `WI-20261223-01 T-DC-01: clarify track labels`.

In pull requests, link the work item, summarize behavior changes, and list checks run. Include screenshots for visible changes.
