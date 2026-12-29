# Request 6: WebP packing and the updated new-character checklist

Virgo, 2026-12-26, pasted with seven sheets of the witch and the words "analyze and apply". The sheets are in `reference/witch/`
(one was sent twice, one is an earlier try of the idle sheet).

## WebP sprite packaging for web

- Transparent static atlases (WebP lossless or q=95): each 6-directional state (idle, run, cast, victory) as a trimmed, power-of-two-friendly horizontal strip (SE 150°, SW 210°, W 270°, NW 330°, NE 30°, E 90°) with premultiplied alpha, so dark ink outlines never show a `#232732` halo on light or dark UI cards.
- Animated previews: animated WebP with loop 0 for roster cards and hover previews (soft emissive glow on a separate additive or CSS layer if 60 fps pulsing is wanted without larger frames).
- Retina and responsive loading: 1x and 2x WebP sheets (or a JSON atlas manifest with pivot coordinates anchored to the stone plinth centre); `loading="eager"` only for the active party roster.

## Updated new-character checklist (design, 6-direction actions, WebP)

- [ ] Role identity and accent budget: role name and code, desaturated slate, charcoal or earthy base, one emissive accent (glow restrained against the roster).
- [ ] Head, hair and facial cues: compact chibi torso with oversized silhouette anchor; minimal or tucked hair that stays readable across rotations; explicit eye, visor or void treatment.
- [ ] Torso, limbs and equipment: layered armor or cloak with 2 to 3 tonal steps, one primary silhouette prop, compact secondary gear, clean hand and prop depth across turns.
- [ ] 6-directional rotation parity: all 6 angles share identical plinth geometry, baseline alignment and outline weight.
- [ ] Action matrix completeness: idle, run, cast/attack and victory each have distinct readable poses (breathing or glow, stride and dust arc, raised or channeled prop, triumphant silhouette) while preserving identity.
- [ ] WebP and atlas QA: alpha-trimmed with zero edge fringe, matching anchor and pivot metadata per frame, 100% zoom check against the existing roster, verified file-size and frame-rate budget for web.
