# Tech stack

**Status:** draft

Draft by project-governance-agent, 2026-12-09. Versions come from `package.json` and the Briefs; Phaser is not installed yet (WI-02 task T-FE-01).

| Layer | Choice | Version | Why |
|---|---|---|---|
| Language | TypeScript, strict, `noUncheckedIndexedAccess` | 7.0.2 (`package.json`) | reason not recorded beyond `context-scan.md` |
| Build | Vite | 8.4.1 (`package.json`) | reason not recorded |
| Tests | Vitest | 5.1.2 (`package.json`) | reason not recorded |
| Package manager | npm, `package-lock.json` | Node ^22.12.0 or ^24.0.0 or >=26.0.0 | `README.md` target is `npm ci`. An untracked `pnpm-lock.yaml` also exists: unresolved, see observations |
| Race engine | Pure TypeScript, one `createGame` facade, fixed 60 Hz step, seeded random streams, wall clock passed in by the caller | in `src/engine` | ADR-001 (status proposed): one provable winner, seed replay, renderer independent |
| Renderer | Phaser 4.2.1 stage, text in HTML over the canvas, role strips loaded on demand, at most 48 resident | 4.2.1 (`context-scan.md`; not installed yet) | ADR-003 (status proposed): memory near 27 MB, not 408.9 MB for every frame; Phaser 3.90.0 was the spec's choice |
| Art | Hand-written SVG rig per role, rendered by agent-sprite-forge `codeart2d`, 64 px scaled 2x to 1024x128 strips, WebP; checked by `tools/art/check_sprites.py` (Python) | in `art/`, `tools/art/`, `public/art/sprites` | ADR-002 (accepted): no image model or key available |
| Deploy | GitHub Pages, static `dist/` over HTTPS | n/a | Virgo's answer, 2026-12-09 |

## Budgets Virgo accepted on 2026-12-09

| Budget | Value |
|---|---|
| Desktop frame rate, 200 runners | median at least 55 fps, 1% low at least 45 fps |
| Phone frame rate (iPhone, Safari) | median at least 30 fps |
| Phone texture memory | at most 64 MB |
| Initial download | at most 15 MB; art at most 15 MB for the roster |
| Browsers | latest 2 stable of Chrome, Edge, Firefox, Safari |

Source: `docs/discovery/werewolf-chase/handoff.md`, "WI-02 Brief: Virgo's answers on 2026-12-09". Reference devices are not named yet.
