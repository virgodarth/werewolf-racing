# Builder notes: WI-20261225-03

Small points the reviewers left open in documents that passed. They change no decision; the builder settles them.

| From | Point | What to do |
|---|---|---|
| Design m-18 | The lead message's plate is 40 px high; two lines of 16 px type plus a 2 px border need about 42 px | Use 15 px type for two lines, and check a 40-character Vietnamese name |
| Design m-19 | "190 of 200 in view" holds at the five measured points, not in the last moments | Measure at 10, 30, 50, 70 and 90% (NFR-182) |
| Requirements N-13 | FR-362 ties the fall of the gap factor to the camera only | Let it fall as fast as the 95% rule needs, also when the pack spreads |
| Requirements N-14, Brief h-01 | RK-162 does not name its script | It is `docs/discovery/werewolf-chase/wi-20261225-03/bench/final-stretch.mjs`; the README beside it says how to run it |
| Brief v2 x-01 | No task names the spec that measures the first download | T-FE-16: add it to `e2e/normal-look.spec.ts -g download`. It counts everything fetched up to a ready start line, the default music track included |
