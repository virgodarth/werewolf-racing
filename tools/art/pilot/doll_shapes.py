"""The pose body: Virgo's skeleton with a female and a male body on it. Nothing here resets, renders or writes.

The joints and the proportions are those of his assembly picture (reference/sheets/V002-assembly.webp); both bodies share every
bone, so a pose, an item and a guide fit both. Forward is -Y, her right side is -X, one unit is half a grown figure.
"""
import hashlib
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector

rig = (Path(__file__).parents[1] / "rig3d/rig.py").read_text()  # its shapes, ink and materials; not its skeleton or main()
_argv, sys.argv = sys.argv, ["", "--", ".", ".", "."]
exec(rig[:rig.index("def main()")])
sys.argv = _argv

CAMERA = 35
DIRECTIONS = {"S": 0, "SE": 45, "E": 90, "NE": 135, "N": 180, "NW": -135, "W": -90, "SW": -45}
PAINTED = ("S", "SE", "E", "NE", "N")

# --- the skeleton: parent, head and tail of each bone, standing with the arms a little out; elbows and knees are bent a
# hair, so that a pulled hand or foot knows which way to bend -------------------------------
BONES = {"root": (None, (0, 0, 0), (0, 0, .08)), "pelvis": ("root", (0, 0, .72), (0, 0, .82)), "spine_01": ("pelvis", (0, 0, .82), (0, 0, .96)),
         "spine_02": ("spine_01", (0, 0, .96), (0, 0, 1.17)), "neck": ("spine_02", (0, 0, 1.17), (0, 0, 1.28)), "head": ("neck", (0, 0, 1.28), (0, 0, 1.90))}
for _s, _x in (("r", -1), ("l", 1)):
    BONES |= {f"clavicle_{_s}": ("spine_02", (.03 * _x, 0, 1.15), (.175 * _x, 0, 1.14)), f"upper_arm_{_s}": (f"clavicle_{_s}", (.175 * _x, 0, 1.14), (.31 * _x, .014, .945)),
              f"forearm_{_s}": (f"upper_arm_{_s}", (.31 * _x, .014, .945), (.435 * _x, 0, .765)), f"hand_{_s}": (f"forearm_{_s}", (.435 * _x, 0, .765), (.49 * _x, 0, .685)),
              f"thigh_{_s}": ("pelvis", (.095 * _x, 0, .70), (.10 * _x, -.014, .41)), f"shin_{_s}": (f"thigh_{_s}", (.10 * _x, -.014, .41), (.105 * _x, 0, .10)),
              f"foot_{_s}": (f"shin_{_s}", (.105 * _x, 0, .10), (.11 * _x, -.10, .035)), f"toe_{_s}": (f"foot_{_s}", (.11 * _x, -.10, .035), (.112 * _x, -.16, .03))}
JOINTS = {"head_socket": ("head", .55), "neck": ("neck", 0), "socket_back": ("spine_02", .55), "spine": ("spine_01", 0), "pelvis": ("pelvis", 0), "root": ("root", 0)}
for _s in "rl":
    JOINTS |= {f"shoulder_{_s}": (f"upper_arm_{_s}", 0), f"elbow_{_s}": (f"forearm_{_s}", 0), f"wrist_socket_{_s}": (f"hand_{_s}", 0),
               f"hip_{_s}": (f"thigh_{_s}", 0), f"knee_{_s}": (f"shin_{_s}", 0), f"ankle_{_s}": (f"foot_{_s}", 0), f"belt_socket_{_s}": ("pelvis", .6)}
LOCKED = "48d8587e4e95848f"  # Virgo, 2026-12-26: "Yes, use it". Every guide and every item place hangs on these bones
if hashlib.sha256(repr(sorted(BONES.items())).encode()).hexdigest()[:16] != LOCKED:
    raise SystemExit("the skeleton is locked: a change needs Virgo's yes and new guides for every role")
SOCKET = {}
FACE = V((0, 0, 1.585))
SKULL = V((.283, .275, .315))

BODIES = {  # radii: hips to shoulders, thigh to ankle, upper arm to wrist; jaw: how much the face narrows
    "female": {"torso": (.150, .172, .122, .150, .148, .075), "leg": (.108, .092, .070, .066, .046), "arm": (.060, .050, .042, .040, .034), "jaw": .34, "skin": (.95, .79, .68), "brow": .009},
    "male": {"torso": (.150, .160, .148, .186, .186, .092), "leg": (.110, .098, .077, .074, .052), "arm": (.076, .066, .052, .052, .040), "jaw": .24, "skin": (.90, .73, .61), "brow": .016}}
RIGHT, LEFT = (.95, .52, .20), (.27, .55, .90)  # cuffs and socks: which side is which


def no_ink_shadow():
    ink().use_backface_culling_shadow = True  # the ink is a shell round the body: it must not shade it


def on_face(x, z, out=1.0, jaw=.3):
    k = max(1 - (x / SKULL.x) ** 2 - ((z - FACE.z) / SKULL.z) ** 2, 0)
    return V((x, -SKULL.y * math.sqrt(k) * out, z))


def share(z, middle, half=.05):
    """1 above a joint, 0 below it, soft between."""
    return min(max((z - middle + half) / (2 * half), 0), 1)


def body(kind):
    no_ink_shadow()
    b = BODIES[kind]
    d = Doll.__new__(Doll)
    d.r, d.parts, d.hide = {"paint": kind}, [], 0
    d.skeleton()
    skin, cloth, shorts = material(f"skin {kind}", colour=b["skin"]), material("top", colour=(.62, .61, .50)), material("shorts", colour=(.44, .43, .36))
    dark, white, iris = material("line", colour=(.16, .10, .10), glow=True), material("white", colour=(.97, .96, .95), glow=True), material("iris", colour=(.38, .40, .50), glow=True)
    t = b["torso"]
    heights = (.64, .73, .91, 1.04, 1.13, 1.21)

    def spine(v):
        hips, chest = share(v.z, .84, .08), share(v.z, .99, .08)
        return {"pelvis": 1 - hips, "spine_01": hips - chest if hips > chest else 0, "spine_02": min(chest, hips) if hips else 0}
    trunk = lambda more, low, high: outward(Shape().tube([(0, 0, z) for z in heights[low:high]], [r + more for r in t[low:high]], 30, .74, steps=6), axis)
    d.add("Trunk", trunk(0, 0, 6), skin, weigh=spine)
    d.add("Top", trunk(.009, 1, 5), cloth, weigh=spine)
    d.add("Neck", outward(Shape().tube([(0, 0, 1.12), (0, 0, 1.34)], [t[5] * .82, t[5] * .74], 18), axis), skin, "neck", line=.006)
    seat = Shape().tube([(0, 0, z) for z in (.63, .68, .74, .82, .87)], [t[0] * .90, t[1] * .97, t[1] + .006, t[1] * .93, t[2] + .014], 30, .76, steps=5)
    d.add("Shorts", outward(seat, axis), shorts, "pelvis")
    # head
    s = Shape().ball(FACE, SKULL, 48)
    for v in s.v:
        low = max((FACE.z - v.z) / SKULL.z, 0)
        v.x *= 1 - b["jaw"] * low ** 1.7
        v.y *= 1 - .20 * low ** 2
    d.add("Head", outward(s, FACE), skin, "head")
    for x in (-1, 1):
        c = V((.277 * x, .02, FACE.z - .075))
        d.add("Ear", outward(Shape().ball(c, (.028, .05, .065), 14), c), skin, "head", line=.007)
        at = lambda dx, dz, out=1.0: on_face((.118 + dx) * x, FACE.z - .085 + dz, out)
        eye = Matrix.Rotation(math.atan2(at(0, 0).x, -at(0, 0).y), 3, "Z")
        d.add("Eye", Shape().ball(at(0, 0, .985), (.056, .018, .056), 20, eye), white, "head", line=0)
        d.add("Iris", Shape().ball(at(-.004, -.003, 1.0), (.034, .018, .046), 18, eye), iris, "head", line=0)
        d.add("Pupil", Shape().ball(at(-.004, -.003, 1.03), (.015, .012, .023), 12, eye), dark, "head", line=0)
        d.add("Lash", Shape().tube([at(-.058, .022, 1.02), at(-.02, .058, 1.03), at(.028, .054, 1.04), at(.066, .012, 1.05)], [.006, .013, .013, .006], 8), dark, "head", line=0)
        up = .004 if kind == "male" else .022
        d.add("Brow", Shape().tube([at(-.055, .096 - up * .2, 1.02), at(.005, .118, 1.03), at(.062, .098, 1.04)], [b["brow"] * .8, b["brow"], b["brow"] * .4], 8), dark, "head", line=0)
    z = FACE.z - .225
    d.add("Mouth", Shape().tube([V((x, on_face(x, z).y * .86 - .012, z + abs(x) * .06)) for x in (-.035, 0, .035)], [.004, .006, .004], 8), dark, "head", line=0)
    n = on_face(0, FACE.z - .155, .97)
    d.add("Nose", outward(Shape().ball(n, (.018, .028, .018), 12), n), skin, "head", line=.004)
    # limbs
    for side, x, sock in (("r", -1, material("right", colour=RIGHT)), ("l", 1, material("left", colour=LEFT))):
        sh, el, wr, end = (V(p) for p in ((.175 * x, 0, 1.14), (.31 * x, 0, .945), (.435 * x, 0, .765), (.49 * x, 0, .685)))
        r = b["arm"]
        along = [sh + V((-.035 * x, 0, .012)), sh.lerp(el, .22), sh.lerp(el, .65), el, el.lerp(wr, .4), wr]
        bend = lambda v, side=side: {f"upper_arm_{side}": share(v.z, .945), f"forearm_{side}": 1 - share(v.z, .945)}
        mid = lambda q, a=sh, c=wr: a.lerp(c, min(max((a.z - q.z) / (a.z - c.z), 0), 1))
        d.add(f"Arm_{side}", outward(Shape().tube(along, [r[0] * .9, r[0], r[1], r[2], r[3], r[4]], 18, steps=5), mid), skin, weigh=bend)
        d.add(f"Cuff_{side}", outward(Shape().tube([el.lerp(wr, .55), wr.lerp(end, .1)], [r[3] + .010, r[4] + .013], 18), mid), sock, f"forearm_{side}")
        c = wr.lerp(end, .62)
        fist = Shape().ball(c, (.058, .056, .058), 18)
        for k in range(4):  # knuckles of the closed fist
            fist.ball(c + V((-.030 * x + .006 * k * x, -.046 + .003 * k, .034 - .023 * k)), (.024, .020, .0145), 10)
        fist.ball(c + V((-.012 * x, -.052, .040)), (.018, .024, .018), 10)
        d.add(f"Fist_{side}", outward(fist, c), skin, f"hand_{side}", line=.008)
        g = b["leg"]
        hip, knee, ankle = V((.095 * x, 0, .70)), V((.10 * x, 0, .41)), V((.105 * x, 0, .085))
        line = [hip.lerp(knee, .25), hip.lerp(knee, .5), knee, knee.lerp(ankle, .38), ankle]
        knees = lambda v, side=side: {f"thigh_{side}": share(v.z, .41), f"shin_{side}": 1 - share(v.z, .41)}
        inside = lambda q, x=x: V((.10 * x, 0, q.z))
        d.add(f"Leg_{side}", outward(Shape().tube(line, g, 18, steps=6), inside), skin, weigh=knees)
        d.add(f"Short_{side}", outward(Shape().tube([hip + V((0, 0, .02)), hip.lerp(knee, .5)], [g[0] * .96, g[1] + .016], 18), inside), shorts, f"thigh_{side}")
        d.add(f"Sock_{side}", outward(Shape().tube([knee.lerp(ankle, .55), ankle + V((0, 0, .01))], [g[3] + .008, g[4] + .014], 18), inside), sock, f"shin_{side}")
        c = V((.108 * x, -.045, .044))
        foot = Shape().ball(c, (.056, .112, .046), 20)
        for v in foot.v:
            v.z = max(v.z, .004)
        d.add(f"Foot_{side}", outward(foot, c), sock, f"foot_{side}")
    return d


def bones_only():
    """The skeleton alone, to look at: sticks for the bones, balls for the joints."""
    no_ink_shadow()
    d = Doll.__new__(Doll)
    d.r, d.parts, d.hide = {"paint": "bones"}, [], 0
    d.skeleton()
    stick, ball = material("bone", colour=(.62, .86, .88)), material("joint", colour=(.20, .82, .42))
    for n, (_, a, b) in BONES.items():
        a, b = V(a), V(b)
        w = .034
        if n == "head":  # a ring round the skull instead of a long stick
            b = a.lerp(b, .5)
            for turn_ in (Matrix.Identity(3), Matrix.Rotation(pi / 2, 3, "Z")):
                ring = Shape().tube([FACE + turn_ @ V((SKULL.x * sin(k * pi / 8), 0, SKULL.z * cos(k * pi / 8))) for k in range(17)], [.009] * 17, 8)
                d.add("Skull", ring, stick, "head", line=0)
        d.add(f"Bone {n}", outward(Shape().tube([a, a.lerp(b, .25), b], [.012, w * .5, .012], 12), lambda q, a=a, b=b: a.lerp(b, min(max((q - a).dot(b - a) / (b - a).length_squared, 0), 1))), stick, n, line=.006)
    for n, (bone, at) in JOINTS.items():
        a, b = V(BONES[bone][1]), V(BONES[bone][2])
        p = a.lerp(b, at) + (V((0, .13, 0)) if n == "socket_back" else V((.15 * (-1 if n[-1] == "r" else 1), 0, 0)) if n.startswith("belt") else V())
        d.add(f"Joint {n}", outward(Shape().ball(p, .034, 14), p), ball, bone, line=.006)
    for side in "rl":  # what stands on the ground, for put()
        c = V((.108 * (-1 if side == "r" else 1), -.045, .02))
        d.add(f"Foot_{side}", outward(Shape().ball(c, (.03, .09, .02), 12), c), stick, f"foot_{side}", line=.006)
    return d


# --- the poses, in degrees ---------------------------------------------------------------------------------------------
STRIDE = ((38, 8), (26, 32), (4, 26), (-20, 14), (-36, 38), (-20, 90), (14, 98), (40, 60))  # thigh forward, knee bent
WALK = ((24, 4), (15, 16), (2, 8), (-12, 4), (-22, 16), (-12, 44), (5, 46), (20, 18))
# right arm (forward, out, elbow), left arm, chest forward, head forward, knees bent
IDLE = (((30, 12, 45), (8, -6, 20), 0, 0, 4), ((33, 15, 47), (10, -9, 24), -4, -3, 1), ((30, 12, 45), (8, -6, 20), 0, 0, 4), ((26, 9, 42), (6, -3, 16), 4, 4, 9))
CAST = (((-25, 18, 55), (20, -8, 40), 12, 8, 24), ((60, 16, 60), (35, -18, 50), 2, 0, 10), ((14, 118, 4), (10, -94, 15), -9, -12, 2), ((14, 110, 14), (10, -86, 22), -6, -8, 6))
UP = 14  # the head is raised towards the camera, or the face would be lost at 35 degrees
# added to the right arm (forward, out), so that an item in that fist stays clear of the face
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
        for side, j in (("l", i), ("r", i + 4)):
            f, k = (STRIDE if run else WALK)[j % 8]
            turn(f"thigh_{side}", x=-f)
            turn(f"shin_{side}", x=k)
            turn(f"foot_{side}", x=max(-20, min(35, (f - k) * -.25)))
        s, big = sin(w), 1 if run else .5
        turn("pelvis", x=9 * big if run else 1, z=5 * s * big)
        turn("spine_01", x=4 if run else 1, z=-4 * s * big)
        turn("spine_02", x=4 if run else 0, z=-5 * s * big)
        turn("head", x=(-13 if run else -1) - UP)
        turn("upper_arm_r", x=(-58 + 5 * s if run else -34 + 3 * s) - more, y=(4 if run else 8) + out)  # the item hand stays in front, clear of the body
        turn("forearm_r", x=-40)
        turn("upper_arm_l", x=34 * cos(w) * big, y=10)
        turn("forearm_l", x=-70 if run else -25)
        lift = (0, 0, 0, .055)[i % 4] if run else 0
    else:
        (rf, ro, re), (lf, lo, le), chest, head, knee = (IDLE if move in ("idle", "stand") else CAST)[i]
        high = ro > 60  # a raised arm is clear already
        turn("upper_arm_r", x=-rf - (0 if high else more), y=ro + (0 if high else out))
        turn("forearm_r", x=-re)
        turn("upper_arm_l", x=-lf, y=lo)
        turn("forearm_l", x=-le)
        turn("spine_01", x=chest * .5)
        turn("spine_02", x=chest * .5)
        turn("head", x=head - UP)
        for side, x in (("r", 1), ("l", -1)):
            turn(f"thigh_{side}", x=-knee, y=7 * x)
            turn(f"shin_{side}", x=2 * knee)
            turn(f"foot_{side}", x=-knee, y=-7 * x)
    bpy.context.view_layer.update()
    g = bpy.context.evaluated_depsgraph_get()
    a.location.z = lift - min((o.evaluated_get(g).matrix_world @ v.co).z for o in d.parts if o.name.startswith("Foot") for v in o.evaluated_get(g).data.vertices)
