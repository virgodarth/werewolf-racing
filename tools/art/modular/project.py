"""The Blender project of the modular character: Virgo's painted parts as flat pieces on a skeleton.

Usage: Blender -b --factory-startup -P project.py -- LAYERS OUT.blend | LAYERS --self-test
LAYERS: the folder export.py wrote. Every slot, the hair and the eyes are switches: select a skeleton, then Object
Properties > Custom Properties. The timeline shows idle, walk, run and cast. One direction only: the one he painted.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector as V

LAYERS, OUT = sys.argv[sys.argv.index("--") + 1:][:2]
LAYERS = Path(LAYERS).resolve()
DATA = json.loads((LAYERS / "layers.json").read_text())
UNIT, GROUND, MIDDLE = 214.0, 462.0, 178.0  # px a unit; the canvas's ground line and middle
SLOTS = ["head", "shoulders", "chest", "arms", "waist", "legs", "feet", "back", "neck", "main_hand", "off_hand", "belt"]
SWITCHES = SLOTS + ["hair", "sigil"]
# piece: (order from back to front, bone, shown when). Names in the rules are the switches.
PIECES = {
    "back": (1, "cape", "back"), "hood_back": (2, "head", "head"),
    "foot_l": (4, "foot_l", "not feet"), "shin_l": (5, "shin_l", "not (feet and legs)"), "stocking_l": (5, "shin_l", "feet and legs"), "thigh_l": (6, "thigh_l", "not legs"),
    "foot_r": (7, "foot_r", "not feet"), "shin_r": (8, "shin_r", "not (feet and legs)"), "stocking_r": (8, "shin_r", "feet and legs"), "thigh_r": (9, "thigh_r", "not legs"),
    "hand_l": (10, "hand_l", "not arms and not off_hand"), "forearm_l": (11, "forearm_l", "not arms"), "upper_arm_l": (12, "upper_arm_l", "not (arms and (chest or shoulders))"), "upper_arm_r": (13, "upper_arm_r", "not (arms and (chest or shoulders))"),
    "neck": (14, "neck", ""), "seat": (15, "pelvis", "not legs"), "trunk": (16, "spine", "not chest"),
    "feet": (17, "feet", "feet"), "legs": (18, "skirt", "legs"), "chest": (19, "spine", "chest"), "sleeve_l": (20, "arm_l", "arms"), "sleeve_r": (21, "arm_r", "arms"),
    "waist": (22, "pelvis", "waist"), "lantern_large": (23, "lantern", "belt"), "shoulders": (24, "spine_02", "shoulders"), "pendant": (25, "spine_02", "neck"),
    "hair": (29, "hair", "hair and not head"), "head": (28, "head", "not hair"), "head_hooded": (30, "head", "hair and head"),
    "skin_neutral": (31, "head", "eyes == 1"), "skin_blink": (31, "head", "eyes == 2"), "skin_cast": (31, "head", "eyes == 3"), "sigil-violet_0": (32, "head", "sigil and not hair and eyes != 3"), "sigil-cast_0": (33, "head", "sigil and eyes == 3 and not hair"),
    "eye-neutral": (34, "head", "eyes == 1"), "eye-blink": (35, "head", "eyes == 2"), "eye-cast": (36, "head", "eyes == 3"),
    "brow-neutral": (37, "head", "eyes == 1"), "brow": (38, "head", "eyes == 3"), "mouth-smile_0": (39, "head", "eyes == 3"), "hood": (40, "head", "head"),
    "forearm_r": (41, "forearm_r", "not arms"), "hand_r": (42, "hand_r", "not arms and not main_hand"),
    "astrolabe_large": (43, "arm_l", "arms and off_hand"), "open_hand": (44, "arm_l", "arms"), "astrolabe_bare": (45, "hand_l", "not arms and off_hand"), "hand_bare": (46, "hand_l", "not arms and off_hand"),
    "aura_staff": (47, "arm_r", "arms and main_hand"), "fist_r": (48, "arm_r", "arms"), "staff_bare": (49, "hand_r", "not arms and main_hand"), "fist_bare": (50, "hand_r", "not arms and main_hand")}


def spot(p, y=0.0):
    return V(((p[0] - MIDDLE) / UNIT, y, (GROUND - p[1]) / UNIT))


def material(path):
    m = bpy.data.materials.new(path.stem)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links
    n.clear()
    t, e, c, mix, o = (n.new(f"ShaderNode{k}") for k in ("TexImage", "Emission", "BsdfTransparent", "MixShader", "OutputMaterial"))
    t.image = bpy.data.images.load(str(path), check_existing=True)
    t.extension = "CLIP"
    link.new(t.outputs["Color"], e.inputs["Color"])
    link.new(t.outputs["Alpha"], mix.inputs[0])
    link.new(c.outputs[0], mix.inputs[1])
    link.new(e.outputs[0], mix.inputs[2])
    link.new(mix.outputs[0], o.inputs[0])
    m.surface_render_method = "BLENDED"
    return m


def collection(name, scene):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


def card(name, path, box, where, order, grid=(1, 1)):
    x0, y0, x1, y1 = box
    a, b = spot((x0, y0)), spot((x1, y1))
    nx, nz = grid
    verts = [(a.x + (b.x - a.x) * i / nx, 0, a.z + (b.z - a.z) * k / nz) for k in range(nz + 1) for i in range(nx + 1)]
    faces = [(k * (nx + 1) + i, (k + 1) * (nx + 1) + i, (k + 1) * (nx + 1) + i + 1, k * (nx + 1) + i + 1) for k in range(nz) for i in range(nx)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new(name="UVMap")
    for loop in me.loops:
        i, k = loop.vertex_index % (nx + 1), loop.vertex_index // (nx + 1)
        uv.data[loop.index].uv = (i / nx, 1 - k / nz)
    me.materials.append(material(path))
    o = bpy.data.objects.new(name, me)
    o.location.y = -order * .004
    where.objects.link(o)
    return o


def skeleton(body, scene, where):
    j = {n: spot(p) for n, p in DATA[body]["joints"].items()}
    hip = (j["hip_r"] + j["hip_l"]) / 2
    waist, chest, top = hip.lerp(j["neck"], .30), hip.lerp(j["neck"], .62), j["neck"] + V((.02, 0, .62))
    bones = {"root": (None, V((0, 0, 0)), V((0, 0, .12))), "pelvis": ("root", hip, waist), "spine_01": ("pelvis", waist, chest), "spine_02": ("spine_01", chest, j["neck"]),
             "neck": ("spine_02", j["neck"], j["neck"] + V((.008, 0, .07))), "head": ("neck", j["neck"] + V((.008, 0, .07)), top)}
    for s in "rl":
        bones |= {f"clavicle_{s}": ("spine_02", j["neck"] - V((0, 0, .03)), j[f"shoulder_{s}"]), f"upper_arm_{s}": (f"clavicle_{s}", j[f"shoulder_{s}"], j[f"elbow_{s}"]), f"forearm_{s}": (f"upper_arm_{s}", j[f"elbow_{s}"], j[f"wrist_{s}"]),
                  f"hand_{s}": (f"forearm_{s}", j[f"wrist_{s}"], j[f"tip_{s}"]), f"thigh_{s}": ("pelvis", j[f"hip_{s}"], j[f"knee_{s}"]), f"shin_{s}": (f"thigh_{s}", j[f"knee_{s}"], j[f"ankle_{s}"]), f"foot_{s}": (f"shin_{s}", j[f"ankle_{s}"], j[f"toe_{s}"])}
    n = j["neck"]  # what swings, and the arms in their sleeves, painted raised
    bones |= {"cape_01": ("spine_02", n - V((0, 0, .1)), hip), "cape_02": ("cape_01", hip, hip - V((0, 0, .5))), "hair_01": ("head", n + V((-.12, 0, .18)), n + V((-.16, 0, -.12))), "hair_02": ("hair_01", n + V((-.16, 0, -.12)), n + V((-.18, 0, -.42))),
              "arm_r": ("spine_02", n + V((-.24, 0, -.12)), n + V((-.44, 0, -.38))), "arm_l": ("spine_02", n + V((.20, 0, -.10)), n + V((.46, 0, -.20))), "lantern": ("pelvis", n + V((.17, 0, -.36)), n + V((.25, 0, -.70)))}
    data = bpy.data.armatures.new(f"{body}_skeleton")
    rig = bpy.data.objects.new(f"{body}_rig", data)
    where.objects.link(rig)
    bpy.context.window.scene = scene
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for name, (parent, a, b) in bones.items():
        e = data.edit_bones.new(name)
        e.head, e.tail = a, b
        if parent:
            e.parent = data.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    data.display_type, rig.show_in_front = "STICK", True
    for k in SWITCHES:
        rig[k] = body == "female" or k not in ("head", "hair", "sigil")
        rig.id_properties_ui(k).update(description=f"show {k.replace('_', ' ')}")
    rig["eyes"] = 0
    rig.id_properties_ui("eyes").update(min=0, max=3, description="0 as painted, 1 neutral, 2 blink, 3 casting glow")
    for name, bone in (("socket_head", "head"), ("socket_back", "spine_02"), ("socket_hand_r", "hand_r"), ("socket_hand_l", "hand_l"), ("socket_belt_l", "lantern"), ("socket_face_eyes", "head")):
        s = bpy.data.objects.new(f"{body} {name}", None)
        s.empty_display_type, s.empty_display_size = "CIRCLE", .03
        where.objects.link(s)
        s.parent, s.parent_type, s.parent_bone = rig, "BONE", bone
    return rig


def shown(rig, o, rule):
    for path in ("hide_viewport", "hide_render"):
        d = o.driver_add(path).driver
        words = [w for w in SWITCHES + ["eyes"] if w in rule.replace("(", " ").replace(")", " ").split()]
        for w in words:
            v = d.variables.new()
            v.name = f"s_{w}"
            v.targets[0].id, v.targets[0].data_path = rig, f'["{w}"]'
        d.expression = "not (" + " ".join(f"s_{w}" if w in words else w for w in rule.replace("(", "( ").replace(")", " )").split()) + ")"


def weights(o, bone, at):
    """How a point goes with the bones: cloth and hair bend, the rest is stiff."""
    lo, hi = min(v.co.z for v in o.data.vertices), max(v.co.z for v in o.data.vertices)
    out = []
    for v in o.data.vertices:
        down = (hi - v.co.z) / max(hi - lo, 1e-6)
        soft = lambda a, b: min(max((down - a) / (b - a), 0), 1)
        if bone == "spine":
            out.append({"spine_02": 1 - soft(.35, .75), "spine_01": soft(.35, .75)})
        elif bone == "skirt":
            side = min(max((v.co.x - at.x) / .30 + .5, 0), 1)
            k = soft(.10, .95) * .55
            out.append({"pelvis": 1 - k, "thigh_l": k * side, "thigh_r": k * (1 - side)})
        elif bone == "cape":
            a, b = soft(.05, .5), soft(.45, 1)
            out.append({"spine_02": 1 - a, "cape_01": a * (1 - b), "cape_02": a * b})
        elif bone == "hair":
            outer = min(max((abs(v.co.x - at.x - .03) - .12) / .14, 0), 1) * soft(.45, .8)
            out.append({"head": 1 - outer, "hair_01": outer * (1 - soft(.7, 1)), "hair_02": outer * soft(.7, 1)})
        elif bone == "feet":
            out.append({"foot_l": 1.0} if v.co.x > at.x else {"foot_r": 1.0})
        else:
            out.append({bone: 1.0})
    return out


def character(body, x, scene):
    where = collection(f"Character {body}", scene)
    rig = skeleton(body, scene, where)
    at = (rig.data.bones["thigh_r"].head_local + rig.data.bones["thigh_l"].head_local) / 2
    layers = DATA[body]["layers"]
    parts = collection(f"{body} pieces", scene)
    for name, (order, bone, rule) in PIECES.items():
        files = {"pendant": ["neck_item"], "open_hand": ["hand_l_dressed"]}.get(name, [name] if name in layers else [f"{name}_0", f"{name}_1"])
        for f in files:
            if f not in layers:
                raise SystemExit(f"{body}: no picture for {f}")
            o = card(f"{body} {f}", LAYERS / body / f"{f}.png", layers[f], parts, order, {"skirt": (10, 12), "cape": (10, 12), "hair": (12, 12), "spine": (1, 8), "feet": (24, 1)}.get(bone, (1, 1)))
            for i, w in enumerate(weights(o, bone, at)):
                for b, share in w.items():
                    if share > 0:
                        (o.vertex_groups.get(b) or o.vertex_groups.new(name=b)).add([i], share, "ADD")
            mod = o.modifiers.new("skeleton", "ARMATURE")
            mod.object = rig
            o.parent = rig
            o.hide_select = True
            if rule:
                shown(rig, o, rule)
    rig.location.x = x
    return rig


# --- the movements ---------------------------------------------------------------------------------------------------------
def pose(rig, frame, turns, lift=0.0, **switch):
    """turns: bone -> degrees in the plane of the picture, clockwise as he sees it."""
    for b in rig.pose.bones:
        r = rig.data.bones[b.name].matrix_local.to_quaternion()
        b.rotation_mode = "QUATERNION"
        b.rotation_quaternion = r.inverted() @ Quaternion((0, 1, 0), math.radians(turns.get(b.name, 0))) @ r
        b.keyframe_insert("rotation_quaternion", frame=frame)
    root = rig.pose.bones["root"]
    root.location = (0, lift, 0)
    root.keyframe_insert("location", frame=frame)
    for k, v in switch.items():
        rig[k] = v
        rig.keyframe_insert(f'["{k}"]', frame=frame)


def idle(p):
    s, c = math.sin(p), math.cos(p)
    return {"spine_01": .8 * s, "spine_02": .8 * s, "head": -1.8 * s, "upper_arm_r": 2 * s, "upper_arm_l": -2 * s, "forearm_r": 2 * c, "forearm_l": -2 * c, "arm_r": 1.2 * s, "arm_l": -1.8 * s, "cape_01": 1.5 * c, "cape_02": 2.5 * s, "hair_01": 1.5 * c, "hair_02": 3 * s, "lantern": 3 * s}, .004 * s


def gait(p, big):
    s, c = math.sin(p), math.cos(p)
    knee = lambda q: max(math.sin(q + 1.9), 0)
    up = abs(math.cos(p)) * .022 * big
    t = {"thigh_r": -13 * big * s, "thigh_l": 13 * big * s, "shin_r": 17 * big * knee(p), "shin_l": 17 * big * knee(p + math.pi), "foot_r": -5 * big * knee(p), "foot_l": -5 * big * knee(p + math.pi),
         "upper_arm_r": 11 * big * s, "upper_arm_l": -11 * big * s, "forearm_r": -10 * big + 5 * big * s, "forearm_l": -10 * big - 5 * big * s, "arm_r": 3 * big * s, "arm_l": -3.5 * big * s,
         "spine_01": 1.6 * big, "spine_02": 1.4 * big + 1.2 * s, "head": -2 * big + 1.5 * c * .5, "cape_01": 3 * big + 2.5 * math.sin(2 * p - .8), "cape_02": 6 * big + 5 * math.sin(2 * p - 1.6),
         "hair_01": 3 * big + 2 * math.sin(2 * p - .8), "hair_02": 6 * big + 4 * math.sin(2 * p - 1.6), "lantern": 7 * big * math.sin(p - .7)}
    return t, up


CASTING = [(0, {}, 0), (8, {"spine_01": 2, "spine_02": 3, "head": 4, "arm_l": 8, "arm_r": 4, "upper_arm_l": 10, "forearm_l": -10, "upper_arm_r": 8}, 0),
           (15, {"spine_01": -3, "spine_02": -3, "head": -5, "arm_l": -20, "arm_r": -5, "upper_arm_l": -30, "forearm_l": -42, "upper_arm_r": 14, "forearm_r": 8, "cape_01": 8, "cape_02": 13, "hair_01": 7, "hair_02": 12, "lantern": -8}, 3),
           (34, {"spine_01": -2, "spine_02": -3, "head": -4, "arm_l": -17, "arm_r": -4, "upper_arm_l": -27, "forearm_l": -38, "upper_arm_r": 12, "forearm_r": 7, "cape_01": 4, "cape_02": 7, "hair_01": 4, "hair_02": 6, "lantern": 5}, 3), (47, {}, 0)]
MOVES = {"idle": 48, "walk": 32, "run": 20, "cast": 48}


def movements(rig, scene):
    start = 1
    rig.animation_data_create()
    for name, long in MOVES.items():
        a = bpy.data.actions.new(f"{rig.name.split('_')[0]} {name}")
        a.use_fake_user = True
        rig.animation_data.action = a
        if name == "cast":
            for f, t, eyes in CASTING:
                pose(rig, 1 + f, t, eyes=eyes)
        else:
            step = 6 if name == "idle" else 2
            for f in range(0, long + 1, step):
                p = 2 * math.pi * f / long
                t, up = idle(p) if name == "idle" else gait(p, 1.0 if name == "walk" else 1.7)
                pose(rig, 1 + f, t, up)
            for f, e in ((0, 0), (38, 2), (42, 0)) if name == "idle" else ((0, 0),):
                rig["eyes"] = e
                rig.keyframe_insert('["eyes"]', frame=1 + f)
        for layer in a.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for curve in bag.fcurves:
                        if curve.data_path == '["eyes"]':
                            for k in curve.keyframe_points:
                                k.interpolation = "CONSTANT"
        slot = rig.animation_data.action_slot
        rig.animation_data.action = None
        track = rig.animation_data.nla_tracks.new()
        track.name = name
        times = 1 if name in ("idle", "cast") else 2 if name == "walk" else 3
        strip = track.strips.new(name, start, a)
        strip.action_slot = slot
        strip.action_frame_start, strip.action_frame_end = 1, 1 + long
        strip.repeat = times
        strip.extrapolation = "NOTHING"
        if not scene.timeline_markers.get(name):
            scene.timeline_markers.new(name, frame=start)
        start += long * times
    scene.frame_end = start - 1


def studio(scene, wide, middle):
    scene.render.engine = next(e for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT") if e in {i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items} | {scene.render.engine})
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_x, scene.render.resolution_y, scene.render.fps = 1600, 1000, 24
    w = bpy.data.worlds.new(scene.name)
    w.use_nodes = True
    next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (.95, .91, .84, 1)
    scene.world = w
    cam = bpy.data.objects.new(f"{scene.name} camera", bpy.data.cameras.new(scene.name))
    cam.data.type, cam.data.ortho_scale = "ORTHO", wide
    cam.location, cam.rotation_euler = (middle[0], -10, middle[1]), (math.pi / 2, 0, 0)
    scene.collection.objects.link(cam)
    scene.camera = cam


def words(scene, text, x, z, size=.09):
    c = bpy.data.curves.new(text, "FONT")
    c.body, c.size, c.align_x = text, size, "CENTER"
    m = bpy.data.materials.get("words") or bpy.data.materials.new("words")
    if not m.use_nodes or not any(n.type == "EMISSION" for n in m.node_tree.nodes):
        m.use_nodes = True
        m.node_tree.nodes.clear()
        e, o = m.node_tree.nodes.new("ShaderNodeEmission"), m.node_tree.nodes.new("ShaderNodeOutputMaterial")
        e.inputs[0].default_value = (.05, .035, .04, 1)
        m.node_tree.links.new(e.outputs[0], o.inputs[0])
    c.materials.append(m)
    t = bpy.data.objects.new(text, c)
    t.location, t.rotation_euler = (x, 0, z), (math.pi / 2, 0, 0)
    scene.collection.objects.link(t)


def shelf(scene):
    """Every part on its own, by group, sharing its picture with the character."""
    groups = {"1 LIMBS, WOMAN": ("female", ["head", "neck", "trunk", "seat"] + [f"{n}_{s}" for n in ("upper_arm", "forearm", "hand", "thigh", "shin", "foot") for s in "rl"]),
              "2 LIMBS, MAN": ("male", ["head", "neck", "trunk", "seat"] + [f"{n}_{s}" for n in ("upper_arm", "forearm", "hand", "thigh", "shin", "foot") for s in "rl"]),
              "3 FACE AND HAIR": ("female", ["hair", "eye-neutral_0", "eye-blink_0", "eye-cast_0", "brow-neutral_0", "brow_0", "mouth-smile_0", "sigil-violet_0"]),
              "4 EQUIPMENT": ("female", ["hood", "shoulders", "chest", "sleeve_r", "sleeve_l", "waist", "legs", "feet", "back", "neck_item", "aura_staff", "astrolabe_large", "lantern_large"])}
    z, wide = 0, 0
    for title, (body, names) in groups.items():
        c = collection(title, scene)
        x, tall = 0, 0
        for n in names:
            src = bpy.data.objects[f"{body} {n}"]
            xs, zs = [v.co.x for v in src.data.vertices], [v.co.z for v in src.data.vertices]
            o = bpy.data.objects.new(f"part {body} {n}", src.data)
            o.location = (x - min(xs), 0, z - max(zs))
            c.objects.link(o)
            x += max(xs) - min(xs) + .10
            tall, wide = max(tall, max(zs) - min(zs)), max(wide, x)
        words(scene, title, .55, z + .08)
        z -= tall + .34
    return z, wide


bpy.ops.wm.read_factory_settings(use_empty=True)
stage = bpy.context.scene
stage.name = "Character"
rigs = [character("female", -.95, stage), character("male", .95, stage)]
for r in rigs:
    movements(r, stage)
studio(stage, 4.3, (0, 1.02))
words(stage, "WOMAN", -.95, -.22)
words(stage, "MAN", .95, -.22)
library = bpy.data.scenes.new("Parts library")
low = shelf(library)
studio(library, max(low[1], -low[0] * 1.6) + .7, (low[1] / 2, low[0] / 2 + .2))
bpy.context.window.scene = stage
stage.frame_set(1)
if OUT == "--self-test":
    look = lambda: {o.name.split(" ", 1)[1] for o in bpy.data.objects if o.name.startswith("female ") and o.type == "MESH" and not o.evaluated_get(bpy.context.evaluated_depsgraph_get()).hide_render}
    f = rigs[0]

    def switch(**k):
        for n, v in k.items():
            f[n] = v
        f.update_tag()
        bpy.context.view_layer.update()
        return look()
    full = switch()
    assert {"head_hooded", "neck_item", "hood", "chest", "aura_staff", "fist_r", "lantern_large"} <= full and not {"trunk", "hand_r", "staff_bare", "hair"} & full, full
    off = switch(**{s: False for s in SLOTS}, hair=False, sigil=False)
    assert off == {"head", "neck", "trunk", "seat"} | {f"{n}_{s}" for n in ("upper_arm", "forearm", "hand", "thigh", "shin", "foot") for s in "rl"}, off
    for s in SLOTS:
        assert switch(**{s: True}) != off, f"the switch {s} shows nothing"
        switch(**{s: False})
    held = switch(main_hand=True)
    assert "staff_bare" in held and "hand_r" not in held
    for name, m in ((m.name, m) for m in stage.timeline_markers):
        stage.frame_set(m.frame + 5)
        a = f.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones["thigh_r"].matrix.copy()
        stage.frame_set(m.frame + 11)
        b = f.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones["spine_02"].matrix
        assert (b.to_translation() - f.data.bones["spine_02"].head_local).length < .2, name
    print("self-test OK:", len(SLOTS), "slots switch,", len(MOVES), "movements")
else:
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(OUT).resolve()), compress=True)
    print("saved", OUT)
