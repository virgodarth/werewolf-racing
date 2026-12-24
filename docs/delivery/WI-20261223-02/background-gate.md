# WI-20261223-02 background gate record

**Work item:** WI-20261223-02 · **Brief:** SB-WI-20261223-02-v3 · **AC:** AC-FE-20 (FR-266, FR-267, FR-283, FR-286)
**Placed under:** `public/art/themes/newyear/bg/<setting>/` and `public/art/themes/newyear/anim/`, with `bg/index.json` = `["s1"]`
**Source:** Claude Design canvas https://claude.ai/artifact/HkTUSeWLiMNQyjszFPnnMM, version 1798092454-5a10 (T-FE-48 revision 2)

Every quote below appears verbatim in `docs/discovery/werewolf-chase/handoff.md`, under "WI-20261223-02 background gate 1 (S1 revision 2), pack overlap, plate in git, 2026-12-24".

## Settings

| Setting | Gate | Date | Layers | Painted text checked letter by letter (FR-266) | Status | Virgo's words |
|---|---|---|---|---|---|---|
| s1 | background gate 1 | 2026-12-24 | far-sky, far-roofs, mid, fence, near (`bg/s1/*.webp`, `anchors.json`, `provenance.json`) | None. S1 has no painted text: every banner, sign board and câu đối scroll is blank red | approved | "Approve as is (Recommended)" |
| s2 to s5 | background gate 2 | - | - | - | not drawn (T-FE-49, M2); they fall back to S1's layers (FR-267) | - |

Revision 1 was rejected at the same gate: "Redraw richer (Recommended)". None of its files were placed.

## Scene sprites and motion (A-841, FR-270 to FR-279, FR-285)

There were two approvals at this gate, both quoted in handoff.md:
- **Still art:** the layers and sprites as shown on the gate boards (`art/work/newyear-bg-gate/s1-art/`): "Approve as is (Recommended)".
- **Motion:** FE/code's harness captures (AC-FE-12) of each animation that is on and of the finish fireworks: "Approve all (Recommended)".

| Part | Files (`anim/parts.json` key) | Switch | Still art | Motion | Virgo's words |
|---|---|---|---|---|---|
| Crowd (FR-270) | crowd.webp, crowd-2.webp, crowd-3.webp (`crowd`) | on | approved | approved | "Approve as is (Recommended)"; "Approve all (Recommended)" |
| Lanterns (FR-271) | lantern.webp (`lanterns`) | on | approved | approved | "Approve as is (Recommended)"; "Approve all (Recommended)" |
| Petals (FR-272) | code-drawn (A-822) | on | - | approved | "Approve all (Recommended)" |
| Sun and clouds (FR-276) | sun.webp (`sun`), cloud-1.webp, cloud-2.webp, cloud-3.webp (`clouds`) | on | approved | approved | "Approve as is (Recommended)"; "Approve all (Recommended)" |
| Lion dance (FR-277) | lion.webp (`lion`) | on | approved | approved | "Approve as is (Recommended)"; "Approve all (Recommended)" |
| UI animate-in (FR-278) | code | on | - | approved | "Approve all (Recommended)" |
| Finish burst (FR-279) | code-drawn (A-822) | on | - | approved | "Approve all (Recommended)" |
| Finish fireworks (FR-285) | code-drawn | on | - | approved | "Approve all (Recommended)" |
| Sparkles (FR-273) | code-drawn | off (Q-180) | - | not shown; stays off | - |
| Branches (FR-274) | branch-peach.webp, branch-mai.webp, branch-kumquat.webp (`branches`) | off (Q-180) | approved, drawn upright at rest | not shown; stays off | "Approve as is (Recommended)" |
| Awnings (FR-275) | awning.webp (`awnings`) | off (Q-180) | approved, drawn on frame 0 at rest | not shown; stays off | "Approve as is (Recommended)" |

## Cut steps (FR-283, Q-193)

No cut step beyond 4 and 5 has been approved at this gate.

## Notes

- **Anchors:** sprites are anchored at their bottom centre, as arena.ts draws them (the sun, clouds and awnings included). The design spec's sheet table says centre and top centre. This is a note for FE/code (FE-art-scene-2-03).
- **Crowd:** three crowd sheets are placed, so neighbouring groups differ. Virgo did not object at this gate.
- **Checks:** `check_layers.py` on the placed files gives tag-band share 100.00%, and 100.00% on the composited race and finish views. Measured perceptual-hash distance is at least 15 bits from the plate and at least 23 from the mockup.
