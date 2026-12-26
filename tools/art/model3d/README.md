# The 3D test: one Aura Seer

Virgo asked for real 3D on 2026-12-26, as a test of one character. ADR-017 (painted pictures, no 3D) stays in force until he has seen the test.

| File | What it does |
|---|---|
| `skeleton.py` | the master skeleton: 61 bones (body, twist, fingers, face, cape, hair), 16 sockets, 6 targets to pull; the main joints stand where the locked skeleton has them |
| `inputs.py` | clean pictures on white from his painting, for an image-to-3D generator |

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P tools/art/model3d/skeleton.py -- --self-test
```

Next, once Virgo has switched on a generator in Blender: the body of the woman as a model, then fitted and weighted to this skeleton, face shapes, one outfit cut into slots, and a score against his painting from the same 11 steps.
