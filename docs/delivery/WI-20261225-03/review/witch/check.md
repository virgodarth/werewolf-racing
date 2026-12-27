# The witch against Virgo's checklist (2026-12-26)

Sheets: `docs/discovery/werewolf-chase/wi-20261225-03/reference/witch/`. Result: `board.png`, `run.mp4`, `in-race.png`, `after-finish.png`.

| Point | Result | Why |
|---|---|---|
| Role identity, one accent | Pass, code open | One violet light on dull cloth. The sheets say "Witch Apprentice, W042 / A019", which is not in the 195 roles; she is used as V018 Witch (Phù Thủy) |
| Head, hair, face | Pass, one doubt | The hat gives a clear outline. The long braids break "minimal or tucked hair", and the SW victory face has other eyes |
| Body and equipment | Two faults | The staff is missing in idle W and E. The run E view has two hands at the hip, repaired in the cut; the cast W and E views show the same fault, not repaired |
| Six directions | One fault | SW is drawn facing right, the same as SE, in idle, run and victory; the cast sheet has SE and SW swapped. In the strips SW is SE mirrored, and cast is swapped back |
| Four actions | Pass | Four distinct poses. Run is one pose; the game's eight running poses are made from the painted parts |
| WebP and atlas | Pass, 2x open | Shared pivot and trim in `atlas.json`; no soft edge pixel near `#232732`; glow in its own strips. The sheets are 1344 px wide, too small for real 2x strips |

For all 195 roles, by calculation from this one: a run cycle at 104 px and three standing views at 192 px, WebP quality 85, is about 46 KB a role, 9 MB in all; the run cycles take about 67 MB of graphics memory. The witch's own files are larger (249 KB loaded) because they are kept at 256 px.
