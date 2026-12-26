"""The pose doll itself: its shapes and poses. Nothing here resets, renders or writes. Used by doll.py and by a live Blender."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector

rig = (Path(__file__).parents[1] / "rig3d/rig.py").read_text()  # its skeleton, shapes and materials; not its main()
_argv, sys.argv = sys.argv, ["", "--", ".", ".", "."]
exec(rig[:rig.index("def main()")])
sys.argv = _argv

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


# degrees added to the right arm (forward, out), so that an item in that fist stays clear of the face
CLEAR = {"SE": (-34, 34), "SW": (0, 10), "E": (22, 0)}


def put(d, move, i, where="S"):
    more, out = CLEAR.get(where, (0, 0))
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
        turn("UpperArm_R", x=(-58 + 5 * s if run else -34 + 3 * s) - more, y=(8 if run else 14) + out)  # the item hand stays in front, clear of the body
        turn("Forearm_R", x=-40)
        turn("UpperArm_L", x=34 * cos(w) * big, y=6)
        turn("Forearm_L", x=-70 if run else -25)
        lift = (0, 0, 0, .055)[i % 4] if run else 0
    else:
        (rf, ro, re), (lf, lo, le), chest, head, knee = (IDLE if move in ("idle", "stand") else CAST)[i]
        high = ro > 60  # a raised arm is clear already, it only goes further out
        turn("UpperArm_R", x=-rf - (0 if high else more), y=ro - (12 if high and out > 30 else -out if not high else 0))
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
