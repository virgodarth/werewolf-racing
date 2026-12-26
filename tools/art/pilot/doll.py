"""A plain pose doll at the pilot's camera, 35 degrees: a painting guide only, never a game picture.

Usage: Blender -b --factory-startup -P doll.py -- OUT     writes OUT/<move><n>-<direction>.png, 640 px, clear background,
and OUT/poses.json: where the ground point, the head and both fists are in each picture (px).
Her right side is orange, her left side blue, so front and back legs can be told apart. Both hands are empty fists.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Quaternion, Vector

WHERE = Path(sys.argv[sys.argv.index("--") + 1])
rig = (Path(__file__).parents[1] / "rig3d/rig.py").read_text()  # its skeleton, shapes and materials; not its main()
sys.argv = [*sys.argv[:sys.argv.index("--") + 1], ".", ".", "."]
exec(rig[:rig.rindex("main()")])
OUT = WHERE  # rig.py has set its own

CAMERA = 35
DIRECTIONS = {"S": 0, "SE": 45, "E": 90, "NE": 135, "N": 180, "NW": -135, "W": -90, "SW": -45}
PAINTED = ("S", "SE", "E", "NE", "N")
WALK = ((24, 4), (15, 16), (2, 8), (-12, 4), (-22, 16), (-12, 44), (5, 46), (20, 18))
# right arm (forward, out, elbow), left arm, chest forward, head forward, knees bent, all in degrees
IDLE = (((30, 22, 45), (8, -14, 20), 0, 0, 4), ((33, 25, 47), (10, -17, 24), -4, -3, 1), ((30, 22, 45), (8, -14, 20), 0, 0, 4), ((26, 19, 42), (6, -11, 16), 4, 4, 9))
CAST = (((-25, 25, 55), (20, -14, 40), 12, 8, 22), ((60, 25, 60), (35, -25, 50), 2, 0, 10), ((20, 125, 5), (10, -100, 15), -9, -12, 2), ((20, 118, 14), (10, -92, 22), -6, -8, 6))


def doll():
    d = Doll.__new__(Doll)
    d.r, d.parts, d.hide = {"paint": "V050"}, [], 0
    d.skeleton()
    plain, right, left = material("plain", colour=(.80, .78, .74)), material("right", colour=(.93, .56, .28)), material("left", colour=(.38, .60, .86))
    ink_ = material("mark", colour=(.12, .10, .12), glow=True)
    d.add("Head", outward(Shape().ball(HEAD, (.41, .39, .40), 40), HEAD), plain, "Head")
    s = Shape()
    for x in (-1, 1):
        s.ball(on_head(.16 * x, HEAD.z - .04, 1.0), (.05, .03, .08), 12)
    d.add("Eyes", outward(s, HEAD), ink_, "Head", line=0)
    d.add("Nose", outward(Shape().ball(on_head(0, HEAD.z - .13, 1.03), (.035, .07, .035), 12), HEAD), right, "Head", line=.008)
    d.add("Back_Mark", outward(Shape().ball((0, .37, HEAD.z + .05), (.10, .05, .10), 14), HEAD), left, "Head", line=.008)  # a knot of hair: the back of the head
    d.add("Torso", outward(Shape().tube([(0, 0, .42), (0, 0, .55), (0, 0, .72), (0, 0, .90), (0, 0, 1.02)], [.17, .19, .16, .19, .09], 24, .8), axis), plain, weigh=LEAN["torso"])
    for side, x, m in (("R", -1, right), ("L", 1, left)):
        g = GRIP[side]
        fist = Shape().ball(g, (.075, .07, .075), 18)
        d.add(f"Hand_{side}", outward(fist, g), m, f"Hand_{side}")
        arm = Shape().tube([(.17 * x, 0, .88), (.25 * x, 0, .82), (.33 * x, 0, .72), (.40 * x, 0, .63), (.44 * x, 0, .57)], [.075, .07, .062, .058, .055], 14)
        d.add(f"Arm_{side}", outward(arm, lambda q, x=x: V((abs(.88 - q.z) * .9 * x + .17 * x, 0, q.z))), m,
              weigh=lambda v, side=side: {f"UpperArm_{side}": 1.0} if v.z > .77 else {f"Forearm_{side}": 1.0} if v.z < .68 else {f"UpperArm_{side}": .5, f"Forearm_{side}": .5})
        leg = Shape().tube([(.12 * x, 0, .48), (.12 * x, 0, .25), (.12 * x, 0, .07)], [.10, .08, .065], 14)
        d.add(f"Leg_{side}", outward(leg, lambda q, x=x: V((.12 * x, 0, q.z))), m,
              weigh=lambda v, side=side: {f"Thigh_{side}": 1.0} if v.z > .28 else {f"Calf_{side}": 1.0} if v.z < .2 else {f"Thigh_{side}": .5, f"Calf_{side}": .5})
        c = V((.12 * x, -.04, .055))
        d.add(f"Shoe_{side}", outward(Shape().ball(c, (.075, .125, .058), 18), c), m, f"Foot_{side}")
    return d


def put(d, move, i):
    a = d.arm
    for b in a.pose.bones:
        b.rotation_quaternion = (1, 0, 0, 0)
    a.location.z = 0

    def turn(bone, x=0, y=0, z=0):
        q = Quaternion((0, 0, 1), math.radians(z)) @ Quaternion((0, 1, 0), math.radians(y)) @ Quaternion((1, 0, 0), math.radians(x))
        r = a.data.bones[bone].matrix_local.to_quaternion()
        a.pose.bones[bone].rotation_quaternion = r.inverted() @ q @ r
    lift = 0
    if move in ("run", "walk"):
        run, w = move == "run", 2 * pi * i / 8
        for side, j in (("L", i), ("R", i + 4)):
            f, k = (STRIDE if run else WALK)[j % 8]
            turn(f"Thigh_{side}", x=-f)
            turn(f"Calf_{side}", x=k)
            turn(f"Foot_{side}", x=max(-20, min(35, (f - k) * -.25)))
        s, big = sin(w), 1 if run else .5
        turn("Pelvis", x=9 * big if run else 1, z=5 * s * big)
        turn("Chest", x=7 if run else 1, z=-8 * s * big)
        turn("Head", x=-13 if run else -1)
        turn("UpperArm_R", x=-58 + 5 * s if run else -34 + 3 * s, y=8 if run else 14)  # the item hand stays in front, clear of the body
        turn("Forearm_R", x=-40)
        turn("UpperArm_L", x=34 * cos(w) * big, y=6)
        turn("Forearm_L", x=-70 if run else -25)
        lift = (0, 0, 0, .055)[i % 4] if run else 0
    else:
        (rf, ro, re), (lf, lo, le), chest, head, knee = (IDLE if move in ("idle", "stand") else CAST)[i]
        turn("UpperArm_R", x=-rf, y=ro)
        turn("Forearm_R", x=-re)
        turn("UpperArm_L", x=-lf, y=lo)
        turn("Forearm_L", x=-le)
        turn("Chest", x=chest)
        turn("Head", x=head)
        for side, x in (("R", 1), ("L", -1)):
            turn(f"Thigh_{side}", x=-knee, y=8 * x)
            turn(f"Calf_{side}", x=2 * knee)
            turn(f"Foot_{side}", x=-knee, y=-8 * x)
    bpy.context.view_layer.update()
    g = bpy.context.evaluated_depsgraph_get()
    a.location.z = lift - min((o.evaluated_get(g).matrix_world @ v.co).z for o in d.parts if o.name.startswith("Shoe") for v in o.evaluated_get(g).data.vertices)


bpy.ops.wm.read_factory_settings(use_empty=True)
RISE = CAMERA
scene()
s = bpy.context.scene
s.render.resolution_x = s.render.resolution_y = 640
s.eevee.taa_render_samples = 16
d = doll()
OUT.mkdir(parents=True, exist_ok=True)
where_is = {}


def on_picture(p):
    v = world_to_camera_view(s, s.camera, p)
    return [round(v.x * 640, 1), round((1 - v.y) * 640, 1)]


for where, t in DIRECTIONS.items():
    for move, n in (("stand", 1), ("run", 8), ("walk", 8), ("idle", 4), ("cast", 4)):
        if move != "stand" and where not in PAINTED:
            continue
        for i in range(n):
            put(d, move, i)
            d.arm.rotation_euler = (0, 0, math.radians(t))
            s.render.filepath = str(OUT / f"{move}{i + 1}-{where}.png")
            bpy.ops.render.render(write_still=True)
            m = d.arm.matrix_world
            bone = lambda n, share=1.0: m @ (d.arm.pose.bones[n].head.lerp(d.arm.pose.bones[n].tail, share))
            where_is[f"{move}{i + 1}-{where}"] = {"ground": on_picture(V((0, 0, 0))), "head": on_picture(bone("Head", .4)), "right": on_picture(bone("Hand_R")), "left": on_picture(bone("Hand_L"))}
(OUT / "poses.json").write_text(json.dumps(where_is, indent=1))
