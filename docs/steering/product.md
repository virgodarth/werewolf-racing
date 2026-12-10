# Product: MA SÓI RACE

**Status:** draft

Draft by project-governance-agent, 2026-12-09. Nothing here is approved until Virgo changes the Status line to `approved` or says so.

## What it is

A browser 2D race for events. The host enters a race clock (22 to 900 seconds) and 1 to 200 names. Each name is dealt one role from a shuffled deck and runs as that character. The first character over the finish line wins. If the clock runs out first, one runner is picked uniformly at random. Source: `README.md`, `CLAUDE.md`, `docs/delivery/WI-20261204-01/solution-brief.md`.

## For whom

The host of an event and the room watching a shared screen. Players do not log in or play: they are names in a list. Unknown: the event types and audience sizes beyond "up to 200 names".

## Fixed facts

| Fact | Source |
|---|---|
| A role decides appearance only, never speed or odds. Winner selection is unbiased and independent of role, name and lane | `CLAUDE.md` |
| The roster is Virgo's own 195-role roster "Ma Sói: The Grand Grimoire". It is original and unofficial; no text may call a role official or present it as part of a published edition | `CLAUDE.md`, FR-38, `art/README.md` |
| Characters are code-drawn, 8 frames per animation, flat-shaded; Virgo's card images are his own art and are not copied or recreated | ADR-002 |
| The arena is the Tốp đầu view: up to 10 characters shown around the leader, all runners on a course strip | ADR-003 |
| Interface in Vietnamese and English | WI-02 Brief, A-116 |

## What it does not do

- No extra "random role" feature: roles come from the shuffled deck.
- No accounts, no server, no stored names: reload loses the list. A stop control is planned (Story 2.4, WI-03).
- No role gives a speed or odds advantage.
- No use of the publisher's Ultimate Deluxe card illustrations.

## Where the work stands

| WI | State |
|---|---|
| WI-20261204-01 engine | merged, not launched |
| WI-20261204-04 roster art | merged, not launched |
| WI-20261204-02 arena | Brief accepted 2026-12-09, build starting |
| WI-20261204-03 screens and host flow | Brief not written |
| WI-20261204-05 polish | no Brief |

Deploy target: GitHub Pages, static `dist/`, from a repository Virgo creates (handoff.md, 2026-12-09, item 13).
