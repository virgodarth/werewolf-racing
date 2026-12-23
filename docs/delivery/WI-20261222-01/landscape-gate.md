# WI-20261222-01 landscape gate (FR-187, AC-FE-26)

Virgo was shown 7 landscape screenshots (S1 to S5, the bridge and the finish under Christmas, without reduced motion)
and answered on 2026-12-23. The gate spec captured 14; the other 7, the same views under reduced motion, were not part
of the question. His answer is recorded in `docs/discovery/werewolf-chase/handoff.md` on the line
that begins "WI-20261222-01 landscape gate". That line, copied here:

> WI-20261222-01 landscape gate, Virgo in this session, 2026-12-23: "Approve all 4 parts (Recommended)", to the question showing the 7 landscape screenshots (S1 to S5, bridge, finish) and naming the parts: snowy settings, night sky with stars, trees, lights and the dressed finish arch, and falling snow.

Every part is approved, so every switch of the Christmas entry in `src/styles/themes.ts` stays on and no part ships in
its Normal form. `src/styles/themes.test.ts` (AC-FE-26) reads the table below.

| Part | Switches | Status | Quote |
|---|---|---|---|
| Snowy settings | snowCaps | approved | Approve all 4 parts (Recommended) |
| Night sky with stars | stars | approved | Approve all 4 parts (Recommended) |
| Trees, lights and the dressed finish arch | trees, lights, arch | approved | Approve all 4 parts (Recommended) |
| Falling snow | snow | approved | Approve all 4 parts (Recommended) |

The 7 reduced-motion views (the same scenes with reduced motion on) were shown to Virgo on 2026-12-23 after QA-02 and approved with the same parts: "Approved, same parts" (quoted in `handoff.md`).
