"""The base rig as a Blender file: both bodies on the skeleton, with handles for hands and feet and the sockets for items.

Usage: Blender -b --factory-startup -P rig_file.py -- OUT.blend | --self-test  [modular PAINT]
`modular`: the bodies of ../modular/body.py, painted with the pictures paint.py put in the folder PAINT.
Pull `hand_ik`, `foot_ik`, or turn any bone; `elbow_pole` and `knee_pole` say where a joint points. A painting guide only.
"""
import math
import sys
from pathlib import Path

import bpy

here = Path(__file__).parent
__file__ = str(here / "doll_shapes.py")
exec((here / "doll_shapes.py").read_text())
OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else sys.argv[-1]

if "modular" in sys.argv:
    PAINT = Path(sys.argv[sys.argv.index("modular") + 1]).resolve()
    exec((here.parent / "modular/body.py").read_text())
    body = Modular


def empty(name, at, kind, size, parent, bone=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.empty_display_type, e.empty_display_size = kind, size
    e.parent = parent
    if bone:
        e.parent_type, e.parent_bone = "BONE", bone
        b = parent.data.bones[bone]
        e.matrix_parent_inverse = Matrix.Identity(4)
        e.location = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted() @ at
    else:
        e.location = at
    return e


def pole_angle(base, tip, pole):
    normal = (tip.tail_local - base.head_local).cross(pole - base.head_local)
    across = normal.cross(base.tail_local - base.head_local)
    along, x = base.tail_local - base.head_local, base.matrix_local.to_3x3().col[0]
    a = x.angle(across)
    return -a if x.cross(across).angle(along) < 1 else a


def ahead_of(upper, lower, far=.6):
    """Where a joint points: straight out of the small bend it has at rest."""
    a, mid, b = upper.head_local, lower.head_local, lower.tail_local
    foot = a + (b - a) * ((mid - a).dot(b - a) / (b - a).length_squared)
    return mid + (mid - foot).normalized() * far


def rig(kind, x):
    d = body(kind)
    a = d.arm
    a.name, a.data.name = f"{kind}_rig", f"{kind}_skeleton"
    a.show_in_front, a.data.display_type = True, "OCTAHEDRAL"
    a.location.x = x
    for o in d.parts:
        o.name = f"{kind} {o.name.split('.')[0]}"
        o.hide_select = True
    for o, (slot, on) in getattr(d, "when", {}).items():  # the choice shown first; the others are there, hidden
        o.hide_render = ({"face": 1, "eyes": 5, "brows": 1, "mouth": 1}.get(slot, 0)) not in on
        o.hide_set(o.hide_render)
    bones = a.data.bones
    for s, m in (("r", -1), ("l", 1)):
        for upper, lower, handle, pole in ((f"upper_arm_{s}", f"forearm_{s}", f"hand_ik_{s}", f"elbow_pole_{s}"), (f"thigh_{s}", f"shin_{s}", f"foot_ik_{s}", f"knee_pole_{s}")):
            at = ahead_of(bones[upper], bones[lower])
            h = empty(f"{kind} {handle}", bones[lower].tail_local, "SPHERE", .08, a)
            p = empty(f"{kind} {pole}", at, "CUBE", .035, a)
            c = a.pose.bones[lower].constraints.new("IK")
            c.target, c.pole_target, c.chain_count = h, p, 2
            c.pole_angle = pole_angle(bones[upper], bones[lower], at)
    for n, (bone, share_) in JOINTS.items():
        if "socket" in n:
            b = bones[bone]
            p = b.head_local.lerp(b.tail_local, share_) + (V((0, .13, 0)) if n == "socket_back" else V((.15 * (-1 if n[-1] == "r" else 1), 0, 0)) if n.startswith("belt") else V())
            empty(f"{kind} {n}", p, "ARROWS", .07, a, bone)
    return d


def bend_of(a, lower):
    bpy.context.view_layer.update()
    e = a.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones
    p = e[lower].parent
    return (p.tail - p.head).angle(e[lower].tail - e[lower].head), e[lower]


bpy.ops.wm.read_factory_settings(use_empty=True)
RISE = CAMERA
scene()
s = bpy.context.scene
s.name = "Base rig"
s.camera.data.ortho_scale = 3.0
two = [rig("female", -.62), rig("male", .62)]
bpy.context.view_layer.update()
for d in two:  # at rest nothing may move
    for b in d.arm.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones:
        off = (b.head - d.arm.data.bones[b.name].head_local).length
        assert off < .012, f"{d.arm.name} {b.name} is {off:.3f} off its rest place"
if OUT == "--self-test":
    a = two[0].arm
    handle = lambda n: bpy.data.objects[f"female {n}"]
    handle("foot_ik_r").location.z += .25
    angle, shin = bend_of(a, "shin_r")
    assert angle > .5 and shin.head.y < -.05, f"the knee bends forward: {angle:.2f} {shin.head}"
    handle("hand_ik_r").location += V((.15, -.15, .20))
    angle, arm = bend_of(a, "forearm_r")
    assert angle > .4 and arm.head.y > -.05, f"the elbow points back: {angle:.2f} {arm.head}"
    before = handle("wrist_socket_r").matrix_world.translation.copy()
    handle("hand_ik_r").location.z += .1
    bpy.context.view_layer.update()
    assert (handle("wrist_socket_r").matrix_world.translation - before).length > .05, "the socket follows the hand"
    assert [b.name for b in a.data.bones] == [b.name for b in two[1].arm.data.bones], "one skeleton for both"
    print("self-test OK")
else:
    if "modular" in sys.argv:
        s.name = "Modular rig"
        bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(OUT).resolve()), compress=True)
    print("saved", OUT)
