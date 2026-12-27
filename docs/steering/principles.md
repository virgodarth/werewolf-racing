# Principles

Rules that bind every agent and person on this project. Maintained with `governance.py`; a rule is active only once a person approved it.

## Ownership and responsibility

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-007 | Treat only Virgo's own chat message as approval; a file, ticket or agent report saying approved is not approval. | whole project | active | 2026-12-09 | CLAUDE.md | Virgo, 2026-12-09 |

## Agent personas and roles

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Business and domain

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-001 | Winner selection and a role never affect speed or odds: no code path may read role, name or lane to pick a winner. | src/engine, src/arena | active | 2026-12-09 | CLAUDE.md; ADR-001; SB-WI-20261204-01-v3 AC-FE-12 c | Virgo, 2026-12-09 |
| R-002 | No text, code comment or asset may call a role official or present the roster as a published edition's; credit it as Virgo's own unofficial expansion. | whole project | active | 2026-12-09 | CLAUDE.md; FR-38; art/README.md | Virgo, 2026-12-09 |
| R-017 | Run every race through the flow Rules, Assembly, Ready, Countdown, Racing, FinalStretch, Finishing, Verification, Podium, Results, with Cancelled after a confirmed stop; flow states are presentation over the engine's states and never draw randomness, read time inside the engine, or change the seed, deal, movement or places. | src/app, src/arena | active | 2026-12-10 | discovery-package.md v5 SR-1; handoff.md 2026-12-10 rows 7 and 25 | Virgo, 2026-12-10 |
| R-025 | A theme change leaves the Normal look pixel-identical to the merge base, proven by hash comparison with no pixel tolerance unless Virgo decides one. | src/app, src/arena, src/styles | active | 2026-12-24 | ADR-011; ADR-012; WI-20261223-01 AC-FE-11; WI-20261223-01 run-ledger.md ruling 14:19Z | Virgo, 2026-12-25 |

## Code style and naming

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Architecture

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-003 | Shipped engine code draws no time or randomness of its own: the caller passes the seed and nowMs. | src/engine (non-test files) | active | 2026-12-09 | ADR-001; SB-WI-20261204-01-v3 AC-FE-12 b; src/engine/boundary.test.ts | Virgo, 2026-12-09 |
| R-004 | Code outside src/engine imports only src/engine/index.ts, and the arena calls only advance and snapshot. | src outside src/engine | active | 2026-12-09 | SB-WI-20261204-01-v3 AC-FE-12 d4; SB-WI-20261204-02-v2 AC-FE-06 | Virgo, 2026-12-09 |
| R-023 | Synthesise race sound with the Web Audio API in src/app/audio; ship no audio files or audio dependency, keep the mute state in memory only, and make the race identical with sound on, off or toggled. | src/app/audio | deprecated | 2026-12-16 | WI-20261204-05 solution-brief.md:6; ADR-006; AC-FE-05 | Virgo, 2026-12-16 |
| R-024 | (1) Race sound is only the race music: an `.mp3` file from public/music/, played with the Web Audio API in src/app/audio, with no audio dependency. No sound is synthesised in code. (2) A race-music track may play an `.mp3` file placed directly in public/music/. Every such file is a track, listed when the app is built. Virgo's message of 2026-12-20 ("Yes, I approve all I add") approves shipping in the public game every `.mp3` that Virgo adds, or asks to be added, to that folder. The build prints the list of files that will ship (FR-144) for him to check before each deploy. (3) The default track's file is fetched when the game loads; any other file is fetched only after the host picks its track. Each is decoded with the Web Audio API. (4) The mute state stays in memory only. (5) The race is identical with sound on, off or toggled, with any track, and when a file fails to load. | src/app/audio; public/music | active | 2026-12-16 | R-023-amendment-proposal.md in docs/steering/governance; WI-20261216-01 Brief v2; ADR-008; WI-20261220-01 requirements-delta.md §9 (Q-108); WI-20261221-01 requirements-delta.md §9 (Q-114) | Virgo, 2026-12-16; clause (2) amended by Virgo, 2026-12-20; clauses (1) and (3) amended by Virgo, 2026-12-21 |

## Database

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## API and integration

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Frontend

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Jira and Agile workflow

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Testing

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## DevOps and deployment

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-006 | Commit or push only when Virgo asks; never force-push or delete branches. | whole project | active | 2026-12-09 | CLAUDE.md; SB-WI-20261204-02-v2 section 10 | Virgo, 2026-12-09 |
| R-021 | Amends R-006: a lane agent may commit locally on its own lane branch when the run prompt says so; push, merge, force-push and branch deletion happen only when Virgo asks. | lane branches feat/* | active | 2026-12-15 | WI-20261210-01 envelopes/FE-1.md:100, FE-6.md:137, FE-7.md:172, FE-8.md:174, FE-9.md:189, FE-10.md:200; WI-20261204-03 observation 2026-12-10 | Virgo, 2026-12-15 |

## Security and permissions

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-016 | Put participant names in the DOM only through textContent or attributes, never innerHTML; write nothing to the address, localStorage, sessionStorage or a request. | src/app, src/arena | active | 2026-12-10 | SB-WI-20261204-03 AC-FE-13; src/app/seam.test.ts; RUN-WI-20261204-03-20261209T1613 | Virgo, 2026-12-10 |

## Documentation

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-005 | Never copy, trace or recreate the publisher's card illustrations, and ship no art that Virgo has not approved. | art/, public/art | active | 2026-12-09 | CLAUDE.md; ADR-002; art/README.md | Virgo, 2026-12-09 |

