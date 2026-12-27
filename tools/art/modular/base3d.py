"""The 3D base: one figure for all roles, and equipment with joint points on its handles that both hands really hold.
Usage: Blender -b --factory-startup -P base3d.py -- OUT.blend POINTS.json
Take a weapon by its control and both arms follow. Seen through the game's camera the figure tells, frame by frame, where every joint of
the painted figure is, how much a limb is shortened, and what lies in front. Units as in project.py: 1 = 1166 painted pixels."""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector as V

OUT, POINTS = sys.argv[sys.argv.index("--") + 1:][:2]
TURN = 40  # degrees the figure is turned from facing us to the right: from the painted width of shoulders and hips
# sizes measured on the painted bodies: x to the figure's left, -y forward, z up
HIP, SHOULDER, NECK, CROWN = V((.151, 0, .695)), V((.225, 0, 1.21)), V((0, 0, 1.286)), 1.97
LONG = {"upper_arm": .257, "forearm": .212, "hand": .115, "thigh": .272, "shin": .262, "foot": .13}
# joint points along every item, measured from the main grip in the direction of its head; the painted items have the same points
HANDLE = {"spear": {"butt": -.905, "shoe": -.80, "low": -.45, "grip": 0, "second": .26, "high": .42, "neck": .57, "tip": .99},
          "staff": {"butt": -1.00, "shoe": -.92, "low": -.45, "grip": 0, "second": .26, "high": .39, "neck": .52, "tip": .76},
          "sword": {"pommel": -.12, "handle": -.06, "grip": 0, "guard": .10, "middle": .45, "tip": .84}}
LOOK = {"ranger": ((.13, .20, .09), "spear"), "fighter": ((.20, .11, .06), "sword"), "seer": ((.07, .08, .20), "staff")}


def material(name, colour, glow=0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    n = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    n.inputs["Base Color"].default_value = (*colour, 1)
    n.inputs["Roughness"].default_value = .75
    if glow:
        n.inputs["Emission Color"].default_value = (*colour, 1)
        n.inputs["Emission Strength"].default_value = glow
    return m


class Figure:
    def __init__(self, scene, who, x):
        self.scene, self.who = scene, who
        cloth, self.item = LOOK[who]
        self.cloth, self.skin = material(f"cloth {who}", cloth), material("skin", (.80, .50, .36))
        self.wood, self.steel, self.point = material("wood", (.22, .10, .04)), material("steel", (.55, .58, .62)), material("joint point", (1, .55, .02), 1.5)
        self.where = bpy.data.collections.new(f"3D {who}")
        scene.collection.children.link(self.where)
        self.rig = self.skeleton()
        self.rig.location.x, self.rig.rotation_euler.z = x, math.radians(TURN)
        self.body()

    def skeleton(self):
        bones = {"root": (None, V((0, 0, 0)), V((0, 0, .1))), "pelvis": ("root", V((0, 0, .70)), V((0, 0, .84))), "spine": ("pelvis", V((0, 0, .84)), V((0, 0, 1.02))), "chest": ("spine", V((0, 0, 1.02)), NECK), "neck": ("chest", NECK, NECK + V((0, 0, .07))), "head": ("neck", NECK + V((0, 0, .07)), V((0, 0, CROWN)))}
        for s, k in (("l", 1), ("r", -1)):
            sh, hp = V((SHOULDER.x * k, 0, SHOULDER.z)), V((HIP.x * k, 0, HIP.z))
            el = sh + V((.10 * k, .06, -1)).normalized() * LONG["upper_arm"]
            wr = el + V((.05 * k, -.16, -1)).normalized() * LONG["forearm"]
            kn, an = hp + V((.01 * k, -.05, -1)).normalized() * LONG["thigh"], None
            an = kn + V((.01 * k, .05, -1)).normalized() * LONG["shin"]
            ball = V((an.x, an.y - .10, .045))
            bones |= {f"clavicle_{s}": ("chest", NECK - V((0, 0, .04)), sh), f"upper_arm_{s}": (f"clavicle_{s}", sh, el), f"forearm_{s}": (f"upper_arm_{s}", el, wr), f"hand_{s}": (f"forearm_{s}", wr, wr + (wr - el).normalized() * LONG["hand"]),
                      f"thigh_{s}": ("pelvis", hp, kn), f"shin_{s}": (f"thigh_{s}", kn, an), f"foot_{s}": (f"shin_{s}", an, ball), f"toe_{s}": (f"foot_{s}", ball, ball + V((0, -.07, -.01))),
                      f"foot_ctrl_{s}": ("root", an, an + V((0, .12, 0))), f"knee_way_{s}": ("root", kn + V((0, -.6, 0)), kn + V((0, -.6, .08))), f"elbow_way_{s}": ("chest", el + V((.35 * k, .5, -.1)), el + V((.35 * k, .5, -.02)))}
        grip = V((-.30, -.20, .80))
        for name in (("item",) if self.item != "sword" else ("item", "shield")) + (("lamp",) if self.who == "seer" else ()):
            at = grip if name == "item" else V((.32, -.22, .80))
            bones[f"{name}_ctrl"] = ("root", at, at + V((0, 0, .2)))
        data = bpy.data.armatures.new(f"{self.who} 3D")
        rig = bpy.data.objects.new(f"{self.who} 3D rig", data)
        self.where.objects.link(rig)
        bpy.context.window.scene = self.scene
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode="EDIT")
        for name, (parent, a, b) in bones.items():
            e = data.edit_bones.new(name)
            e.head, e.tail = a, b
            e.align_roll(V((0, -1, 0)) if abs((b - a).normalized().y) < .9 else V((0, 0, 1)))
            if parent:
                e.parent = data.edit_bones[parent]
                e.use_connect = name.startswith(("forearm", "hand", "shin", "foot_r", "foot_l", "toe")) and (data.edit_bones[parent].tail - a).length < 1e-5
        # the points on the handle, and a bone at each grip that lies like the hand lying round it
        if self.item in HANDLE:
            c = data.edit_bones["item_ctrl"]
            for n, d in HANDLE[self.item].items():
                e = data.edit_bones.new(f"{self.item}_{n}")
                e.head, e.tail, e.parent = c.head + V((0, 0, d)), c.head + V((0, 0, d + .03)), c
        bpy.ops.object.mode_set(mode="OBJECT")
        data.display_type, rig.show_in_front = "STICK", True
        self.grips = {}
        P = rig.pose.bones
        for b in P:
            b.rotation_mode = "QUATERNION"
        for s in "lr":
            c = P[f"shin_{s}"].constraints.new("IK")
            c.target, c.subtarget, c.pole_target, c.pole_subtarget, c.chain_count = rig, f"foot_ctrl_{s}", rig, f"knee_way_{s}", 2
            c.pole_angle = self.pole(rig, f"thigh_{s}", f"shin_{s}", f"knee_way_{s}")
        return rig

    @staticmethod
    def pole(rig, upper, lower, way):
        """The angle Blender needs so that the joint points to its way-pointer in the rest."""
        b, l, p = rig.data.bones[upper], rig.data.bones[lower], rig.data.bones[way].head_local
        line = l.tail_local - b.head_local
        n = line.cross(p - b.head_local)
        flat = n.cross(b.tail_local - b.head_local)
        x = b.matrix_local.to_3x3().col[0]
        angle = x.angle(flat)
        return -angle if x.cross(flat).angle(b.tail_local - b.head_local) < 1 else angle

    # --- volumes, only to see it: the game shows the paintings
    def put(self, me, name, bone, mat, at):
        o = bpy.data.objects.new(f"{self.who} 3D {name}", me)
        me.materials.append(mat)
        for f in me.polygons:
            f.use_smooth = True
        self.where.objects.link(o)
        o.parent, o.parent_type, o.parent_bone = self.rig, "BONE", bone
        b = self.rig.data.bones[bone]
        o.matrix_parent_inverse = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted()
        o.matrix_basis = at
        return o

    def ball(self, name, bone, at, r, mat, flat=(1, 1, 1)):
        import bmesh
        me, bm = bpy.data.meshes.new(name), bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1)
        bm.to_mesh(me)
        return self.put(me, name, bone, mat, Matrix.Translation(at) @ Matrix.Diagonal((r * flat[0], r * flat[1], r * flat[2], 1)))

    def tube(self, name, bone, a, b, ra, rb, mat):
        import bmesh
        me, bm = bpy.data.meshes.new(name), bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=ra, radius2=rb, depth=(b - a).length)
        bm.to_mesh(me)
        return self.put(me, name, bone, mat, Matrix.Translation((a + b) / 2) @ (b - a).to_track_quat("Z", "Y").to_matrix().to_4x4())

    def limb(self, bone, ra, rb, mat):
        b = self.rig.data.bones[bone]
        self.tube(bone, bone, b.head_local, b.tail_local, ra, rb, mat)
        self.ball(f"{bone} joint", bone, b.head_local, ra * 1.02, mat)

    def body(self):
        dark = material("boots", (.07, .04, .025))
        self.ball("head", "head", V((0, -.01, 1.66)), .30, self.skin, (1, .98, 1.03))
        self.ball("hair", "head", V((0, .035, 1.71)), .325, material(f"hair {self.who}", (.10, .045, .02) if self.who != "seer" else (.6, .6, .62)), (1, .97, 1))
        for x in (-.11, .11):
            self.ball("eye", "head", V((x, -.285, 1.63)), .04, material("eye", (.03, .03, .05)), (1, .5, 1.4))
        self.tube("neck", "neck", V((0, 0, 1.24)), V((0, 0, 1.40)), .06, .055, self.skin)
        self.tube("chest", "chest", V((0, 0, 1.00)), V((0, 0, 1.24)), .165, .175, self.cloth)
        self.ball("chest top", "chest", V((0, 0, 1.2)), .185, self.cloth, (1.1, .8, .5))
        self.tube("belly", "spine", V((0, 0, .82)), V((0, 0, 1.03)), .175, .165, self.cloth)
        self.ball("hips", "pelvis", V((0, 0, .76)), .2, self.cloth, (1.08, .85, .75))
        for s in "lr":
            self.limb(f"upper_arm_{s}", .062, .052, self.cloth), self.limb(f"forearm_{s}", .052, .042, dark), self.limb(f"thigh_{s}", .095, .07, self.cloth), self.limb(f"shin_{s}", .068, .055, dark)
            b, h = self.rig.data.bones[f"foot_{s}"], self.rig.data.bones[f"hand_{s}"]
            self.ball(f"foot {s}", f"foot_{s}", b.head_local.lerp(b.tail_local, .75) - V((0, .0, .0)), .085, dark, (.75, 1.5, .62))
            self.ball(f"palm {s}", f"hand_{s}", h.head_local.lerp(h.tail_local, .55), .062, self.skin, (.72, 1, 1))
        B = self.rig.data.bones
        c = B["item_ctrl"].head_local
        at = lambda d: c + V((0, 0, d))
        h = HANDLE[self.item]
        if self.item == "sword":
            self.tube("handle", "item_ctrl", at(-.11), at(.08), .018, .018, self.wood), self.ball("pommel", "item_ctrl", at(-.125), .032, self.steel)
            self.tube("guard", "item_ctrl", at(.09) + V((0, .12, 0)), at(.09) + V((0, -.12, 0)), .018, .018, self.steel)
            o = self.tube("blade", "item_ctrl", at(.1), at(.76), .05, .045, self.steel)
            o.matrix_basis = o.matrix_basis @ Matrix.Diagonal((.22, 1, 1, 1))
            o = self.tube("blade point", "item_ctrl", at(.76), at(.86), .045, .002, self.steel)
            o.matrix_basis = o.matrix_basis @ Matrix.Diagonal((.22, 1, 1, 1))
            e = B["shield_ctrl"].head_local
            self.tube("shield", "shield_ctrl", e + V((.075, -.02, 0)), e + V((.115, -.02, 0)), .27, .27, self.wood), self.tube("shield rim", "shield_ctrl", e + V((.08, -.02, 0)), e + V((.105, -.02, 0)), .29, .29, self.steel)
            self.ball("boss", "shield_ctrl", e + V((.115, -.02, 0)), .075, self.steel, (.6, 1, 1)), self.tube("shield handle", "shield_ctrl", e + V((0, 0, -.09)), e + V((0, 0, .09)), .014, .014, dark)
        else:
            self.tube("shaft", "item_ctrl", at(h["butt"]), at(h["neck"]), .02, .02, self.wood)
            if self.item == "spear":
                o = self.tube("spear head", "item_ctrl", at(h["neck"] - .02), at(h["tip"]), .075, .002, self.steel)
                o.matrix_basis = o.matrix_basis @ Matrix.Diagonal((.3, 1, 1, 1))
            else:
                self.ball("orb", "item_ctrl", at(h["tip"]), .12, material("orb", (.25, .2, 1), 2.5))
                bpy.ops.mesh.primitive_torus_add(major_radius=.18, minor_radius=.025)
                o = bpy.context.object
                me = o.data
                bpy.data.objects.remove(o)
                self.put(me, "crook", "item_ctrl", self.wood, Matrix.Translation(at(h["tip"])) @ Matrix.Rotation(math.pi / 2, 4, "Y"))
                e = B["lamp_ctrl"].head_local
                self.ball("astrolabe", "lamp_ctrl", e + V((0, 0, -.2)), .11, material("gold", (.65, .38, .05)), (.35, 1, 1)), self.tube("ring", "lamp_ctrl", e + V((0, 0, -.1)), e, .012, .012, material("gold", (.65, .38, .05)))
        for n, d in h.items():
            self.ball(f"point {n}", "item_ctrl", at(d), .03 if n in ("grip", "second") else .022, self.point)

    # --- holding: the wrist goes to the handle, the hand closes round it
    def hold(self, s, ctrl, along=0.0, back=V((0, 1, 0))):
        """The hand s on the handle of ctrl, `along` it; `back` says where the wrist is, seen from the handle."""
        name = f"grip {ctrl} {s} {len(self.grips)}"
        rig, b = self.rig, self.rig.data.bones[ctrl]
        e = bpy.data.objects.new(f"{self.who} {name}", None)
        e.empty_display_size = .05
        self.where.objects.link(e)
        e.parent, e.parent_type, e.parent_bone = rig, "BONE", ctrl
        e.matrix_parent_inverse = (b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted()
        self.grips[name] = e
        for bone, kind in ((f"forearm_{s}", "IK"), (f"hand_{s}", "DAMPED_TRACK")):
            c = rig.pose.bones[bone].constraints.new(kind)
            c.name = name
        c = rig.pose.bones[f"forearm_{s}"].constraints[name]
        c.target, c.chain_count, c.pole_target, c.pole_subtarget = e, 2, rig, f"elbow_way_{s}"
        c.pole_angle = self.pole(rig, f"upper_arm_{s}", f"forearm_{s}", f"elbow_way_{s}")
        c = rig.pose.bones[f"hand_{s}"].constraints[name]
        heart = bpy.data.objects.new(f"{self.who} {name} heart", None)  # the middle of the fist, on the handle
        heart.empty_display_size = .02
        self.where.objects.link(heart)
        heart.parent, heart.parent_type, heart.parent_bone, heart.matrix_parent_inverse = rig, "BONE", ctrl, e.matrix_parent_inverse
        heart.location = b.head_local + V((0, 0, along))
        e.location = heart.location + back.normalized() * LONG["hand"] * .62
        c.target, c.track_axis = heart, "TRACK_Y"
        return name

    def key(self, frame, name, move=None, turn=None):
        """A control moved and turned in the figure's own space: x left, -y forward, z up."""
        b = self.rig.pose.bones[name]
        r = b.bone.matrix_local.to_3x3()
        b.location = r.inverted() @ V(move) if move else V((0, 0, 0))
        q = turn if turn else Matrix.Identity(3)
        b.rotation_quaternion = (r.inverted() @ q @ r).to_quaternion()
        b.keyframe_insert("location", frame=frame), b.keyframe_insert("rotation_quaternion", frame=frame)

    def grip_key(self, frame, names):
        """Which hands hold in this pose, and where the wrist lies."""
        for n, back in names.items():
            for bone in (f"forearm_{n.split()[2]}", f"hand_{n.split()[2]}"):
                c = self.rig.pose.bones[bone].constraints[n]
                c.influence = 0 if back is None else 1
                c.keyframe_insert("influence", frame=frame)
            if back is not None:
                e, heart = self.grips[n], bpy.data.objects[f"{self.grips[n].name} heart"]
                b = self.rig.data.bones[n.split()[1]]
                e.location = heart.location + V(back).normalized() * LONG["hand"] * .62
                e.keyframe_insert("location", frame=frame)


def rot(axis, degrees):
    return Matrix.Rotation(math.radians(degrees), 3, axis)


def aim(d, roll=0):
    """The turn that brings a standing shaft into direction d."""
    return V((0, 0, 1)).rotation_difference(V(d).normalized()).to_matrix() @ rot("Z", roll)


exec((Path(__file__).parent / "base3d_poses.py").read_text())
