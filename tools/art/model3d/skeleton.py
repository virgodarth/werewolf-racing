"""The 3D master skeleton for modular characters: 61 bones, 16 sockets, 6 IK targets. One skeleton for the woman and the man.

Usage: Blender -b --factory-startup -P skeleton.py -- OUT.blend [PICTURE.png] | --self-test
The main joints stand exactly where the locked skeleton of ../pilot/doll_shapes.py has them; it only gains bones.
"""
import math
import sys
from pathlib import Path

import bpy

here = Path(__file__).parent
ARGS = sys.argv[sys.argv.index("--") + 1:]
__file__ = str(here.parent / "pilot/doll_shapes.py")
exec((here.parent / "pilot/doll_shapes.py").read_text())

GROUPS = {"body": (.55, .84, .88), "twist": (.98, .66, .25), "fingers": (.95, .52, .62), "face": (.98, .86, .35), "cloth": (.62, .56, .92)}


def bones():
    """name -> (parent, head, tail, group)"""
    L = {n: (p, V(a), V(b)) for n, (p, a, b) in BONES.items()}
    out = {n: (*L[n], "body") for n in ("root", "pelvis", "spine_01")}
    p, a, b = L["spine_02"]
    mid = a.lerp(b, .5)
    out |= {"spine_02": (p, a, mid, "body"), "spine_03": ("spine_02", mid, b, "body"), "neck": ("spine_03", *L["neck"][1:], "body"), "head": ("neck", *L["head"][1:], "body")}
    f = V((0, 0, 1.585))
    out["jaw"] = ("head", f + V((0, -.06, -.12)), f + V((0, -.24, -.235)), "face")
    for s, x in (("r", -1), ("l", 1)):
        eye = f + V((.118 * x, -.17, -.085))
        out[f"eye_{s}"] = ("head", eye, eye + (V((0, -1.0, 1.50)) - eye).normalized() * .09, "face")
        limb = lambda n, parent=None, s=s: (parent or L[f"{n}_{s}"][0], *L[f"{n}_{s}"][1:], "body")
        out[f"clavicle_{s}"] = limb("clavicle", "spine_03")
        for n in ("upper_arm", "forearm", "hand", "thigh", "shin", "foot", "toe"):
            out[f"{n}_{s}"] = limb(n)
        for n in ("upper_arm", "forearm", "thigh", "shin"):  # lies in the half next to the joint that turns
            _, a, b = L[f"{n}_{s}"]
            out[f"{n}_twist_{s}"] = (f"{n}_{s}", a.lerp(b, .5), b, "twist") if n in ("forearm", "shin") else (f"{n}_{s}", a, a.lerp(b, .5), "twist")
        _, a, b = L[f"hand_{s}"]
        down = (b - a).normalized()
        front, out_ = V((0, -1, 0)), down.cross(V((0, -1, 0)))
        for finger, side, start, long in (("thumb", .034, .30, .062), ("index", .024, .92, .075), ("fingers", -.012, .95, .078)):
            way = (down + front * .75).normalized() if finger == "thumb" else down
            at, parent = a + down * (b - a).length * start + front * side, f"hand_{s}"
            for i, share_ in enumerate((.42, .32, .26), 1):
                tip = at + way * long * share_
                out[f"{finger}_0{i}_{s}"] = (parent, at.copy(), tip, "fingers")
                at, parent = tip, f"{finger}_0{i}_{s}"
        braid = [V((.19 * x, -.15, 1.38)), V((.19 * x, -.19, 1.21)), V((.19 * x, -.20, 1.04))]
        out |= {f"braid_01_{s}": ("head", braid[0], braid[1], "cloth"), f"braid_02_{s}": (f"braid_01_{s}", braid[1], braid[2], "cloth")}
    back = [V((0, .15, 1.13)), V((0, .22, .86)), V((0, .27, .60)), V((0, .30, .34))]
    for i in range(3):
        out[f"cape_0{i + 1}"] = (f"cape_0{i}" if i else "spine_03", back[i], back[i + 1], "cloth")
    hair = [V((0, .20, 1.50)), V((0, .24, 1.24)), V((0, .25, 1.0))]
    out |= {"hair_01": ("head", hair[0], hair[1], "cloth"), "hair_02": ("hair_01", hair[1], hair[2], "cloth")}
    return out


def sockets():
    """name -> (bone, place, what goes there)"""
    j = {n: V(a) for n, (_, a, _) in BONES.items()}
    out = {"socket_head": ("head", V((0, 0, 1.90)), "hood, helmet, crown"), "socket_face": ("head", V((0, -.27, 1.50)), "mask, glasses"), "socket_neck": ("neck", V((0, -.09, 1.17)), "amulet, scarf"),
           "socket_chest": ("spine_03", V((0, -.13, 1.06)), "brooch, armour plate"), "socket_back": ("spine_03", V((0, .14, 1.07)), "cape, wings, quiver"), "socket_pelvis": ("pelvis", V((0, .13, .76)), "tail, back of the belt")}
    for s, x in (("r", -1), ("l", 1)):
        a, b = V(BONES[f"forearm_{s}"][1]), V(BONES[f"forearm_{s}"][2])
        h, t = V(BONES[f"hand_{s}"][1]), V(BONES[f"hand_{s}"][2])
        out |= {f"socket_shoulder_{s}": (f"clavicle_{s}", j[f"upper_arm_{s}"] + V((.03 * x, 0, .06)), "pauldron"), f"socket_forearm_{s}": (f"forearm_twist_{s}", a.lerp(b, .6), "bracer, small shield"),
                f"socket_hand_{s}": (f"hand_{s}", h.lerp(t, .62) + V((0, -.03, 0)), "staff, weapon, shield"), f"socket_belt_{s}": ("pelvis", V((.17 * x, -.03, .78)), "lantern, pouch"), f"socket_foot_{s}": (f"foot_{s}", j[f"foot_{s}"], "boot cuff, spur")}
    return out


def empty(name, kind, size, at, rig, bone=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.empty_display_type, e.empty_display_size = kind, size
    e.parent = rig
    if bone:
        e.parent_type, e.parent_bone = "BONE", bone
        b = rig.data.bones[bone]
        e.location = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted() @ at
    else:
        e.location = at
    return e


def pole_angle(base, tip, pole):
    normal = (tip.tail_local - base.head_local).cross(pole - base.head_local)
    along, x = base.tail_local - base.head_local, base.matrix_local.to_3x3().col[0]
    across = normal.cross(along)
    a = x.angle(across)
    return -a if x.cross(across).angle(along) < 1 else a


def build():
    data = bpy.data.armatures.new("master_skeleton")
    rig = bpy.data.objects.new("master_rig", data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    all_ = bones()
    for n, (_, a, b, _) in all_.items():
        e = data.edit_bones.new(n)
        e.head, e.tail = a, b
    for n, (p, _, _, _) in all_.items():
        if p:
            data.edit_bones[n].parent = data.edit_bones[p]
    bpy.ops.object.mode_set(mode="OBJECT")
    for g in GROUPS:
        c = data.collections.new(g)
        for n, v in all_.items():
            if v[3] == g:
                c.assign(data.bones[n])
    for n, (bone, at, _) in sockets().items():
        empty(n, "ARROWS", .06, at, rig, bone)
    B, P_ = data.bones, rig.pose.bones
    for s in "rl":
        for upper, lower, target in ((f"upper_arm_{s}", f"forearm_{s}", f"ik_hand_{s}"), (f"thigh_{s}", f"shin_{s}", f"ik_foot_{s}")):
            a, m, b = B[upper].head_local, B[lower].head_local, B[lower].tail_local
            foot = a + (b - a) * ((m - a).dot(b - a) / (b - a).length_squared)
            pole = m + (m - foot).normalized() * .55
            t, q = empty(target, "SPHERE", .07, b, rig), empty(target.replace("ik_", "pole_"), "CUBE", .03, pole, rig)
            c = P_[lower].constraints.new("IK")
            c.target, c.pole_target, c.chain_count, c.pole_angle = t, q, 2, pole_angle(B[upper], B[lower], pole)
        for twist, end, share_ in ((f"forearm_twist_{s}", f"hand_{s}", .5), (f"shin_twist_{s}", f"foot_{s}", .35)):  # skin follows the turning hand halfway
            c = P_[twist].constraints.new("COPY_ROTATION")
            c.target, c.subtarget, c.influence = rig, end, share_
            c.use_x = c.use_z = False
            c.target_space = c.owner_space = "LOCAL"
        for twist, end in ((f"upper_arm_twist_{s}", f"upper_arm_{s}"), (f"thigh_twist_{s}", f"thigh_{s}")):
            c = P_[twist].constraints.new("TRANSFORM")  # takes half of the turn of its own limb back
            c.target, c.subtarget = rig, end
            c.map_from = c.map_to = "ROTATION"
            c.from_min_y_rot, c.from_max_y_rot, c.to_min_y_rot, c.to_max_y_rot = -pi, pi, pi / 2, -pi / 2
            c.map_to_x_from, c.map_to_y_from, c.map_to_z_from = "X", "Y", "Z"
            c.target_space = c.owner_space = "LOCAL"
    look, hips = empty("ik_look", "CIRCLE", .07, V((0, -1.0, 1.50)), rig), empty("ik_body", "CUBE", .10, V(BONES["pelvis"][1]), rig)
    c = P_["head"].constraints.new("DAMPED_TRACK")
    level = empty("look_level", "PLAIN_AXES", .02, V((0, -1.0, BONES["head"][1][2])), rig)  # level with the head bone, so that nothing tips at rest
    level.parent = look
    level.location = V((0, 0, BONES["head"][1][2] - 1.50))
    c.target, c.track_axis, c.influence = level, "TRACK_NEGATIVE_Z" if B["head"].matrix_local.to_3x3().col[2].y > 0 else "TRACK_Z", .6
    for s in "rl":
        e = P_[f"eye_{s}"].constraints.new("DAMPED_TRACK")
        e.target, e.track_axis = look, "TRACK_Y"
        e.influence = .8
    c = P_["pelvis"].constraints.new("COPY_LOCATION")
    c.target = hips
    data.display_type, rig.show_in_front = "OCTAHEDRAL", True
    return rig


def picture(rig, path):
    """Sticks for the bones by group, green balls for the sockets, blue rings for what one pulls."""
    d = Doll.__new__(Doll)
    d.r, d.parts, d.hide = {"paint": "skeleton"}, [], 0
    mats = {g: material(f"bone {g}", colour=c) for g, c in GROUPS.items()}
    green, blue = material("socket", colour=(.20, .80, .40)), material("target", colour=(.25, .45, .95))
    look = bpy.context.scene

    def add(shape, mat, line=.004):
        o = Doll.add(d, "piece", shape, mat, line=line) if False else None
        me = bpy.data.meshes.new("piece")
        me.from_pydata([tuple(v) for v in shape.v], [], [tuple(f) for f in shape.f])
        me.materials.append(mat)
        o = bpy.data.objects.new("piece", me)
        look.collection.objects.link(o)
        for q in me.polygons:
            q.use_smooth = True
    for n, (_, a, b, g) in bones().items():
        w = .016 if g == "body" else .010 if g in ("twist", "cloth") else .006
        shift = V((0, -.035, 0)) if g == "twist" else V((0, 0, 0))
        add(Shape().tube([a + shift, a.lerp(b, .25) + shift, b + shift], [w * .55, w, w * .35], 10), mats[g])
        add(Shape().ball(a + shift, w * 1.05, 10), mats[g])
    for bone, at, _ in sockets().values():
        add(Shape().ball(at, .022, 12), green)
    for o in [o for o in bpy.data.objects if o.name.startswith("ik_")]:
        c, r = o.matrix_world.translation, .055
        if o.name == "ik_look":
            c = V((0, -.45, 1.50))
        add(Shape().tube([c + V((r * cos(k * pi / 12), 0, r * sin(k * pi / 12))) for k in range(25)], [.007] * 25, 8), blue)
    look.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
RISE = 6
scene()
bpy.context.scene.name = "Master skeleton"
rig = build()
now = lambda: rig.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones
bpy.context.view_layer.update()
drift = max((b.head - rig.data.bones[b.name].head_local).length for b in now())
if ARGS[0] == "--self-test":
    n, s = len(rig.data.bones), len(sockets())
    assert 50 <= n <= 65, f"{n} bones"
    assert s == 16 and drift < .012, f"{s} sockets; at rest a bone moves {drift:.3f}"
    for name, (_, a, _) in BONES.items():
        assert (rig.data.bones[name].head_local - V(a)).length < 1e-5, f"{name} left its locked place"
    hand, sock = bpy.data.objects["ik_hand_r"], bpy.data.objects["socket_hand_r"]
    before = sock.matrix_world.translation.copy()
    hand.location += V((.10, -.22, .22))
    bpy.context.view_layer.update()
    assert (sock.matrix_world.translation - before).length > .15, "the hand's socket does not follow"
    bpy.data.objects["ik_foot_l"].location += V((0, -.10, .22))
    bpy.context.view_layer.update()
    assert now()["shin_l"].head.y < rig.data.bones["shin_l"].head_local.y - .05, "the knee does not bend forward"
    p = rig.pose.bones["hand_l"]
    p.rotation_mode = "XYZ"
    p.rotation_euler.y = math.radians(80)
    bpy.context.view_layer.update()
    turned = now()["forearm_twist_l"].matrix.to_3x3().col[0].angle((now()["forearm_l"].matrix @ rig.data.bones["forearm_l"].matrix_local.inverted() @ rig.data.bones["forearm_twist_l"].matrix_local).to_3x3().col[0])
    assert 30 < math.degrees(turned) < 50, f"the forearm twists {math.degrees(turned):.0f} of 80 degrees"
    print(f"self-test OK: {n} bones, {s} sockets, 6 targets, rest drift {drift:.4f}")
else:
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(ARGS[0]).resolve()), compress=True)
    if len(ARGS) > 1:
        s = bpy.context.scene
        s.render.resolution_x, s.render.resolution_y, s.camera.data.ortho_scale = 1000, 1300, 2.25
        rig.hide_render = True
        picture(rig, Path(ARGS[1]).resolve())
    print("saved", ARGS[0], len(rig.data.bones), "bones")
