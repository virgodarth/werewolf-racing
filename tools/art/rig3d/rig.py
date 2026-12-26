"""The 3D workshop's test (equipment-rig.md): one master skeleton, items in slots, recipes, pictures from the game's camera.

Usage: Blender -b --factory-startup -P rig.py -- TEXTURES OUT RECIPE[,RECIPE] [views|all]
Writes OUT/<recipe>/<view or run1..run8 or victory>.png, 1024 px, clear background, the ground 64 px above the lower edge.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector

TEX, OUT, WHO, WHAT = (sys.argv[sys.argv.index("--") + 1:] + ["all"])[:4]
V = Vector
cos, sin, pi = math.cos, math.sin, math.pi

# --- master skeleton: head and tail of each bone in the rest pose. Forward is -Y, her right hand is -X. -------------------
BONES = {"Root": (None, (0, 0, 0), (0, 0, .1)), "Pelvis": ("Root", (0, 0, .44), (0, 0, .58)), "Spine": ("Pelvis", (0, 0, .58), (0, 0, .74)),
         "Chest": ("Spine", (0, 0, .74), (0, 0, .93)), "Neck": ("Chest", (0, 0, .93), (0, 0, 1.0)), "Head": ("Neck", (0, 0, 1.0), (0, 0, 1.9)),
         "Cape_01": ("Chest", (0, .2, .85), (0, .28, .55)), "Cape_02": ("Cape_01", (0, .28, .55), (0, .34, .2))}
for s, x in (("R", -1), ("L", 1)):
    BONES |= {f"UpperArm_{s}": ("Chest", (.21 * x, 0, .87), (.33 * x, 0, .72)), f"Forearm_{s}": (f"UpperArm_{s}", (.33 * x, 0, .72), (.43 * x, 0, .59)),
              f"Hand_{s}": (f"Forearm_{s}", (.43 * x, 0, .59), (.48 * x, 0, .52)), f"Thigh_{s}": ("Pelvis", (.12 * x, 0, .44), (.12 * x, 0, .25)),
              f"Calf_{s}": (f"Thigh_{s}", (.12 * x, 0, .25), (.12 * x, 0, .08)), f"Foot_{s}": (f"Calf_{s}", (.12 * x, 0, .08), (.12 * x, -.12, .03))}
SOCKET = {"Head_Socket": "Head", "Back_Socket": "Chest", "Pelvis_Socket": "Pelvis", "Weapon_R_Socket": "Hand_R", "Weapon_L_Socket": "Hand_L"}
GRIP = {s: V((.47 * x, -.02, .53)) for s, x in (("R", -1), ("L", 1))}


# --- paint ------------------------------------------------------------------------------------------------------------
def material(name, image=None, colour=(1, 1, 1), glow=False, scale=1.0):
    """The picture's own colours in three soft steps of light: no shine, no smooth grey shading."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out, emit = n.new("ShaderNodeOutputMaterial"), n.new("ShaderNodeEmission")
    link.new(emit.outputs[0], out.inputs[0])
    if image:
        t = n.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(image, check_existing=True)
        t.extension = "MIRROR"
        uv, mp = n.new("ShaderNodeUVMap"), n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (scale, scale, 1)
        link.new(uv.outputs[0], mp.inputs[0])
        link.new(mp.outputs[0], t.inputs[0])
        base = t.outputs[0]
    else:
        c = n.new("ShaderNodeRGB")
        c.outputs[0].default_value = (*[v ** 2.2 for v in colour], 1)
        base = c.outputs[0]
    if glow:
        link.new(base, emit.inputs[0])
        return m
    d, s, r, mix = n.new("ShaderNodeBsdfDiffuse"), n.new("ShaderNodeShaderToRGB"), n.new("ShaderNodeValToRGB"), n.new("ShaderNodeMixRGB")
    link.new(d.outputs[0], s.inputs[0])
    link.new(s.outputs[0], r.inputs[0])
    e = r.color_ramp.elements
    e[0].position, e[0].color = .10, (.30, .28, .38, 1)
    e[1].position, e[1].color = .62, (1.08, 1.05, 1.0, 1)
    for pos, col in ((.22, (.34, .32, .42, 1)), (.30, (.72, .69, .74, 1)), (.52, (.80, .78, .80, 1))):
        x = e.new(pos)
        x.color = col
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 1
    link.new(base, mix.inputs[1])
    link.new(r.outputs[0], mix.inputs[2])
    link.new(mix.outputs[0], emit.inputs[0])
    return m


def ink():
    m = bpy.data.materials.get("ink")
    if not m:
        m = material("ink", colour=(.07, .055, .06), glow=True)
        m.use_backface_culling = True
    return m


# --- shapes: every one is vertices, faces, uvs --------------------------------------------------------------------------
class Shape:
    def __init__(self):
        self.v, self.f, self.uv = [], [], []

    def grid(self, rows, cols, at, closed=True, ku=1.0, kv=1.0):
        """at(u, v) for u round (0..1) and v along (0..1)."""
        o, n = len(self.v), cols if closed else cols + 1
        for i in range(rows + 1):
            for j in range(n):
                self.v.append(V(at(j / cols, i / rows)))
        for i in range(rows):
            for j in range(cols):
                a, b = o + i * n + j, o + i * n + (j + 1) % n
                self.f.append((a, b, b + n, a + n))
                self.uv.append([(j / cols * ku, 1 - i / rows * kv), ((j + 1) / cols * ku, 1 - i / rows * kv), ((j + 1) / cols * ku, 1 - (i + 1) / rows * kv), (j / cols * ku, 1 - (i + 1) / rows * kv)])
        return self

    def ball(self, c, r, n=20, turn=None):
        r = V((r, r, r)) if isinstance(r, (int, float)) else V(r)
        q = turn or Matrix.Identity(3)
        return self.grid(n // 2, n, lambda u, v: V(c) + q @ V((r.x * sin(pi * v) * cos(2 * pi * u), r.y * sin(pi * v) * sin(2 * pi * u), r.z * cos(pi * v))))

    def tube(self, pts, radii, n=10, flat=1.0, caps=True, ku=1.0, steps=4):
        """A round or flat tube through the points, smoothed."""
        pts = [V(p) for p in pts]
        m = (len(pts) - 1) * steps

        def spline(t, a):
            x = min(t * (len(a) - 1), len(a) - 1 - 1e-6)
            i = int(x)
            x -= i
            p = [a[max(i - 1, 0)], a[i], a[i + 1], a[min(i + 2, len(a) - 1)]]
            return .5 * (2 * p[1] + (p[2] - p[0]) * x + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * x * x + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * x ** 3)

        def at(u, v):
            c = spline(v, pts)
            d = (spline(min(v + .02, 1), pts) - spline(max(v - .02, 0), pts)).normalized()
            side = d.cross(V((0, 1, 0)) if abs(d.y) < .9 else V((1, 0, 0))).normalized()
            up = side.cross(d)
            r = max(spline(v, radii), .001)
            if caps and v in (0, 1):
                r *= .3
            return c + side * r * cos(2 * pi * u) + up * r * flat * sin(2 * pi * u)
        return self.grid(m, n, at, ku=ku)


def rag(theta, seed, deep=1.0):
    """The torn hem: how far the cloth is missing at this angle."""
    rnd = random.Random(seed)
    k = [(rnd.choice((5, 7, 11, 17, 23)), rnd.random() * 6.28, rnd.random()) for _ in range(5)]
    return deep * sum(abs(sin(n * theta / 2 + p)) * a for n, p, a in k) / 3


# --- the workshop: one body, slots, recipes --------------------------------------------------------------------------
class Doll:
    def __init__(self, recipe):
        self.r, self.arm, self.parts = recipe, None, []
        self.skeleton()
        self.hide = 0
        for slot, item in recipe["slots"].items():  # Virgo's step 2 and 3: attach, then join the hide masks
            ITEMS[item](self, slot)
        BODY(self)

    def tex(self, name):
        return str(Path(TEX) / f"{self.r['paint']}-{name}.png")

    def mat(self, name, scale=1.0):
        return material(f"{self.r['paint']}-{name}-{scale}", self.tex(name), scale=scale)

    def skeleton(self):
        a = bpy.data.armatures.new("Master")
        self.arm = bpy.data.objects.new("Master", a)
        bpy.context.collection.objects.link(self.arm)
        bpy.context.view_layer.objects.active = self.arm
        bpy.ops.object.mode_set(mode="EDIT")
        for n, (p, h, t) in BONES.items():
            b = a.edit_bones.new(n)
            b.head, b.tail = h, t
            if p:
                b.parent = a.edit_bones[p]
        bpy.ops.object.mode_set(mode="OBJECT")
        for b in self.arm.pose.bones:
            b.rotation_mode = "QUATERNION"

    def add(self, name, shape, mat, bone=None, weigh=None, line=.012):
        """Rigid: one bone. Skinned: weigh(vertex) gives {bone: share}. `line` is the ink's width."""
        me = bpy.data.meshes.new(name)
        me.from_pydata(shape.v, [], shape.f)
        layer = me.uv_layers.new()
        i = 0
        for uv in shape.uv:
            for c in uv:
                layer.data[i].uv = c
                i += 1
        for p in me.polygons:
            p.use_smooth = True
        me.materials.append(mat)
        o = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(o)
        groups = {}
        for j, v in enumerate(shape.v):
            for b, w in ({SOCKET.get(bone, bone): 1} if bone else weigh(v)).items():
                g = groups.get(b) or groups.setdefault(b, o.vertex_groups.new(name=b))
                g.add([j], w, "REPLACE")
        o.parent = self.arm
        o.modifiers.new("rig", "ARMATURE").object = self.arm
        if line:
            me.materials.append(ink())
            s = o.modifiers.new("ink", "SOLIDIFY")
            s.thickness, s.offset, s.use_flip_normals, s.material_offset, s.use_rim = line, 1, True, 1, False
        self.parts.append(o)
        return o


def outward(shape, centre):
    """Faces turned so that they look away from the centre: the ink needs it."""
    for i, f in enumerate(shape.f):
        a, b, c = (shape.v[k] for k in f[:3])
        m = sum((shape.v[k] for k in f), V()) / len(f)
        n = (b - a).cross(c - a)
        if n.length < 1e-9:
            n = (c - a).cross(shape.v[f[3]] - a)
        ce = centre(m) if callable(centre) else V(centre)
        if n.dot(m - ce) < 0:
            shape.f[i] = f[::-1]
            shape.uv[i] = shape.uv[i][::-1]
    return shape


axis = lambda m: V((0, 0, m.z))
HEAD = V((0, 0, 1.40))
LEAN = {"torso": lambda v: {"Chest": min(max((v.z - .62) / .15, 0), 1), "Pelvis": 1 - min(max((v.z - .62) / .15, 0), 1)}}


def skirt_weights(v, top=.62, hem=.2, follow=.75):
    t = min(max((top - v.z) / (top - hem), 0), 1)
    right = min(max(.5 - v.x / .30, 0), 1)
    w = follow * t
    return {"Pelvis": 1 - w, "Thigh_R": w * right, "Thigh_L": w * (1 - right)}


def cape_weights(v):
    t = min(max((.86 - v.z) / .62, 0), 1)
    back = min(max((v.y + .02) / .2, 0), 1)
    a, b = min(t * 2, 1) * back, min(max(t * 2 - 1, 0), 1) * back
    return {"Chest": 1 - a, "Cape_01": a - b, "Cape_02": b}


def BODY(d):
    face = material(f"{d.r['paint']}-face", d.tex("face"))
    tone = d.r["skin"]
    skin = material(f"skin-{d.r['paint']}", colour=tone)
    r = V((.415, .39, .40))
    s = Shape().ball(HEAD, r, 48)
    for i, f in enumerate(s.f):  # the face is laid on from the front
        s.uv[i] = [((s.v[k].x - HEAD.x) / (2 * r.x) + .5, (s.v[k].z - HEAD.z) / (2 * r.z) + .5) for k in f]
    d.face = d.add("Base_Head", outward(s, HEAD), face, "Head")
    d.add("Base_Neck", outward(Shape().tube([(0, 0, .86), (0, 0, 1.06)], [.09, .09]), axis), skin, "Neck", line=0)
    for side, x in (("R", -1), ("L", 1)):
        g = GRIP[side]
        s = Shape().ball(g, (.068, .06, .066), 16)
        for k in range(3):
            s.ball(g + V((-.045 * x + .0 * k, -.045 + .012 * k, .03 - .032 * k)), (.03, .032, .019), 10)
        d.add(f"Base_Hand_{side}", outward(s, g), skin, f"Hand_{side}", line=.008)
        if not d.r.get("legs_hidden"):
            d.add(f"Base_Leg_{side}", outward(Shape().tube([(.12 * x, 0, .46), (.12 * x, 0, .25), (.12 * x, 0, .07)], [.075, .066, .055]), lambda m: V((.12 * x, 0, m.z))), skin,
                  weigh=lambda v, side=side: {f"Thigh_{side}": 1.0} if v.z > .28 else {f"Calf_{side}": 1.0} if v.z < .2 else {f"Thigh_{side}": .5, f"Calf_{side}": .5})


# --- items: each fills one slot ---------------------------------------------------------------------------------------
def hood(tip=1.0, patches=False):
    def make(d, slot):
        c, r = HEAD + V((0, .035, .035)), V((.505, .485, .50))
        point = V((0, .80, .42)).normalized()

        def at(u, v):
            a = 2 * pi * u
            low = max(-sin(a), 0)
            open_ = math.radians(66 + 4 * low - 14 * max(sin(a), 0))
            phi = open_ + (pi - open_) * v
            n = V((sin(phi) * cos(a), -cos(phi), sin(phi) * sin(a)))
            p = V((n.x * r.x, n.y * r.y, n.z * r.z))
            near = math.exp(-(max(n.angle(point), 0) / .36) ** 2)
            p += (V((0, .24, .02)) * near + V((0, .10, -.10)) * near ** 4) * tip
            p *= 1 + .012 * sin(7 * a + 5 * v) + (.035 * (1 - v) ** 6)
            if p.z < -.30:  # gathered at the neck
                k = min((-.30 - p.z) / .2, 1)
                p.x *= 1 - .38 * k
                p.y *= 1 - .38 * k
            return c + p
        d.add("Hood", outward(Shape().grid(30, 64, at, ku=1, kv=1), c), d.mat("hood"), "Head_Socket")
        # the dark inside, so no light falls behind the hair
        s = Shape().grid(12, 40, lambda u, v: c + (at(u, v * .75) - c) * .965)
        d.add("Hood_Inside", outward(s, c), material("inside", colour=(.17, .15, .19), glow=True), "Head_Socket", line=0)
    return make


def strand(s, pts, w, flat=.4):
    return s.tube(pts, w, 8, flat, steps=5)


def on_head(x, z, out=1.05):
    r = V((.415, .39, .40)) * out
    k = max(1 - (x / r.x) ** 2 - ((z - HEAD.z) / r.z) ** 2, 0)
    return V((x, -r.y * math.sqrt(k), z))


def hair_braids(d, slot):
    m, s = d.mat("hair", 1), Shape()
    for x0, x1, z1, w in ((-.33, -.375, 1.30, .05), (-.25, -.31, 1.33, .066), (-.15, -.20, 1.47, .068), (-.05, -.07, 1.42, .066), (.05, .05, 1.49, .064), (.15, .17, 1.42, .07), (.25, .30, 1.36, .066), (.33, .375, 1.30, .05)):
        p = [on_head(x0 * .5, 1.76), on_head(x0 * .85, 1.64, 1.08), on_head((x0 + x1) / 2, (1.64 + z1) / 2, 1.08), on_head(x1, z1, 1.05)]
        strand(s, p, [w * .9, w * 1.2, w, .008], .35)
    d.add("Fringe", outward(s, HEAD), m, "Head_Socket", line=.007)
    for x in (-1, 1):
        s = Shape()
        for i in range(5):
            s.ball((.285 * x + .010 * (-1) ** i, -.20 - .012 * i, 1.03 - .062 * i), (.052 - .004 * i, .046 - .003 * i, .045), 12)
        strand(s, [(.285 * x, -.25, .735), (.29 * x, -.262, .68), (.285 * x, -.268, .61)], [.02, .04, .006], .8)
        d.add(f"Braid_{x}", outward(s, lambda q, x=x: V((.285 * x, -.22, q.z))), m, "Head", line=.007)


def hair_long(d, slot):
    m, s = d.mat("hair", 1), Shape()
    for x in (-1, 1):
        for a, b, zend, w in ((.03, .36, 1.13, .09), (.02, .30, 1.30, .07)):
            p = [on_head(a * x, 1.77), on_head(.20 * x, 1.66, 1.08), on_head(b * x, 1.45, 1.08), on_head(.395 * x, zend, 1.04)]
            strand(s, p, [w * .6, w * 1.1, w, .02], .35)
    d.add("Fringe", outward(s, HEAD), m, "Head_Socket", line=.007)
    rnd = random.Random(4)
    for x in (-1, 1):
        s = Shape()
        for k in range(4):
            f, w = k / 3, .06 - .006 * k
            p = [(.33 * x, -.16 + .10 * f, 1.16), ((.39 + .03 * f) * x, -.17 + .13 * f, .98), ((.35 + .09 * f) * x, -.18 + .18 * f, .82), ((.39 + .12 * f) * x, -.17 + .22 * f, .66), ((.35 + .15 * f + .03 * rnd.random()) * x, -.17 + .26 * f, .50 + .05 * f)]
            strand(s, p, [w * .8, w, w * 1.05, w * .8, .006], .6)
        d.add(f"Lock_{x}", outward(s, lambda q, x=x: V((.36 * x, -.05, q.z))), m, weigh=lambda v: {"Head": min(max((v.z - .7) / .3, 0), 1), "Chest": 1 - min(max((v.z - .7) / .3, 0), 1)}, line=.007)
    s = Shape()
    for k in range(11):  # the hair on her back, over the cape
        a = pi * (k + .5) / 11
        c, b, e = cos(a), sin(a), .50 + .10 * rnd.random()
        strand(s, [(.27 * c, .10 + .20 * b, 1.10), (.31 * c, .13 + .26 * b, .92), (.33 * c, .14 + .32 * b, .74), (.36 * c, .15 + .34 * b, e)], [.055, .072, .066, .006], .45)
    d.add("Hair_Back", outward(s, lambda q: V((0, .05, q.z))), m, weigh=lambda v: {"Chest": 1 - min(max((.86 - v.z) / .4, 0), 1) * .6, "Cape_01": min(max((.86 - v.z) / .4, 0), 1) * .6}, line=.008)
    silver = material("silver", colour=(.78, .79, .86))
    s = Shape()
    for x in (-1, 1):
        s.tube([on_head(.05 * x, 1.60, 1.12), on_head(.2 * x, 1.625, 1.14), on_head(.34 * x, 1.61, 1.13)], [.011, .013, .011], 8)
    q = [V((.075 * sin(t), 0, -.075 * cos(t))) for t in (-2.3, -1.6, -.8, 0, .8, 1.6, 2.3)]
    c = on_head(0, 1.615, 1.16)
    s.tube([c + p for p in q], [.003, .016, .024, .028, .024, .016, .003], 8)
    d.add("Circlet", outward(s, HEAD), silver, "Head_Socket", line=.006)


def robe(hem=.21, wide=.33, under=.13, folds=11, seed=1):
    def make(d, slot):
        def at(u, v):
            a = 2 * pi * u
            z = .93 - (.93 - hem) * v
            r = .15 + .055 * min(v * 5, 1) if v < .2 else .205 - .03 * sin(pi * min((v - .2) / .36, 1)) if v < .45 else .19 + (wide - .19) * ((v - .45) / .55) ** .85
            r *= 1 + .05 * sin(folds * a + 1) * max(v - .45, 0) / .55
            if v > .97:
                z += .10 * rag(a, seed)
            return V((r * cos(a), r * .86 * sin(a), z))
        d.add("Chest_Torso", outward(Shape().grid(26, 72, at, ku=5, kv=1.4), axis), d.mat("dress"), weigh=lambda v: LEAN["torso"](v) if v.z > .62 else skirt_weights(v, hem=hem))

        def low(u, v):
            a = 2 * pi * u
            r = (wide - .03 + .03 * v) * (1 + .05 * sin(folds * a + 2))
            return V((r * cos(a), r * .86 * sin(a), hem + .1 - (.1 + under - .06 * rag(a, seed + 7)) * v))
        d.add("Under_Skirt", outward(Shape().grid(6, 72, low, ku=6, kv=1), axis), d.mat("under"), weigh=lambda v: skirt_weights(v, hem=hem))
        for side, x in (("R", -1), ("L", 1)):
            cuff = d.r.get("cuff", .085)
            s = Shape().tube([(.17 * x, 0, .88), (.25 * x, 0, .82), (.33 * x, 0, .72), (.40 * x, 0, .63), (.435 * x, 0, .585)], [.075, .088, .085, .085, cuff], 16, ku=2, caps=False)
            d.add(f"Sleeve_{side}", outward(s, lambda m, x=x: V((abs(.88 - m.z) * .9 * x + .17 * x, 0, m.z))), d.mat("sleeve"),
                  weigh=lambda v, side=side: {f"UpperArm_{side}": 1.0} if v.z > .77 else {f"Forearm_{side}": 1.0} if v.z < .68 else {f"UpperArm_{side}": .5, f"Forearm_{side}": .5})
    return make


def cape(length=.70, seed=5, mantle=True):
    def make(d, slot):
        def long(u, v):
            a = -.30 + (pi + .60) * u
            r = .21 + .19 * v ** .8
            r *= 1 + .06 * v * sin(9 * a)
            return V((r * 1.12 * cos(a), .02 + r * .92 * sin(a), .90 - (length - .16 * rag(a, seed)) * v))
        d.add("Cloak", outward(Shape().grid(22, 60, long, closed=False, ku=1, kv=1), lambda m: V((0, 0, m.z))), d.mat("cape"), weigh=cape_weights)
        inner = Shape().grid(22, 60, lambda u, v: long(u, v) * 1 - V((0, 0, 0)) + (V((0, 0, long(u, v).z)) - long(u, v)) * .03, closed=False)
        d.add("Cloak_Inside", outward(inner, lambda m: m * 2 - V((0, 0, m.z)) if False else V((m.x * 3, m.y * 3 + .01, m.z))), material(f"in-{d.r['paint']}", colour=d.r["lining"]), weigh=cape_weights, line=0)
        if mantle:
            def short(u, v):
                a = -pi / 2 + .30 + (2 * pi - .60) * u
                r = .145 + .165 * v
                return V((r * 1.18 * cos(a), r * .95 * sin(a), 1.0 - (.27 - .07 * rag(a, seed + 2)) * v ** 1.25))
            d.add("Mantle", outward(Shape().grid(12, 64, short, closed=False, ku=1, kv=.4), axis), d.mat("cape"), "Chest")
    return make


def shoes(colour, high=.0):
    def make(d, slot):
        m = material(f"shoe-{colour}", colour=colour)
        for side, x in (("R", -1), ("L", 1)):
            c = V((.12 * x, -.035, .052))
            s = Shape().ball(c, (.075, .125, .058), 20)
            d.add(f"Shoe_{side}", outward(s, c), m, f"Foot_{side}")
            if high:
                d.add(f"Shaft_{side}", outward(Shape().tube([(.12 * x, 0, .07), (.12 * x, 0, high)], [.068, .08], 14), lambda q, x=x: V((.12 * x, 0, q.z))), m, f"Calf_{side}")
    return make


def belt(pouches):
    def make(d, slot):
        m = material("leather", colour=(.36, .25, .18))
        s = Shape().grid(4, 40, lambda u, v: V(((.205 + .012 * sin(pi * v)) * cos(2 * pi * u), (.18 + .012 * sin(pi * v)) * sin(2 * pi * u), .66 - .055 * v)))
        d.add("Belt", outward(s, axis), m, "Pelvis_Socket", line=.007)
        for a in pouches:
            c = V((.23 * cos(a), .21 * sin(a), .575))
            d.add("Pouch", outward(Shape().ball(c, (.055, .05, .06), 14), c), m, "Pelvis_Socket", line=.007)
    return make


def bow(d, slot):
    m, s = material("ribbon", colour=(.62, .20, .22)), Shape()
    for x in (-1, 1):
        s.ball((.065 * x, -.235, .905), (.065, .025, .042), 12, Matrix.Rotation(-.35 * x, 3, "Y"))
        s.tube([(.015 * x, -.235, .89), (.04 * x, -.25, .82), (.05 * x, -.245, .74)], [.016, .024, .022], 8, .4)
    s.ball((0, -.25, .905), .028, 10)
    d.add("Bow", outward(s, (0, -.24, .86)), m, "Chest", line=.006)


def side_of(slot):
    return "R" if slot == "main_hand" else "L"


def lantern(d, slot):
    k = side_of(slot)
    g, b = GRIP[k] + V((0, -.01, -.02)), f"Weapon_{k}_Socket"
    brass, light = material("brass", colour=(.60, .44, .22)), material("flame", colour=(1, .86, .48), glow=True)
    c = g + V((0, 0, -.235))
    ring = lambda z, r: [V((c.x, c.y, c.z + z)), r]
    s = Shape()
    for prof in ([(-.125, .078), (-.10, .085), (-.075, .06)], [(.075, .05), (.10, .062), (.115, .04), (.14, .03)]):
        s.tube([ring(z, 0)[0] for z, _ in prof], [r for _, r in prof], 16, steps=3)
    for x in (-1, 1):
        s.tube([c + V((.06 * x, 0, -.10)), c + V((.095 * x, 0, -.02)), c + V((.08 * x, 0, .07)), c + V((.04 * x, 0, .11))], [.011] * 4, 8)
        s.tube([c + V((.085 * x, 0, .05)), c + V((.08 * x, 0, .15)), c + V((.02 * x, 0, .225))], [.006] * 3, 6)
    d.add("Lantern", outward(s, lambda m: V((m.x, c.y, m.z)) if abs(m.x - c.x) > .05 else V((c.x, c.y, m.z))), brass, b, line=.007)
    d.add("Lantern_Light", outward(Shape().ball(c + V((0, 0, 0)), (.062, .062, .082), 16), c), light, b, line=.006)


def staff(d, slot):
    k = side_of(slot)
    g, b = GRIP[k], f"Weapon_{k}_Socket"
    wood, silver = material("wood", colour=(.42, .35, .32)), material("silver", colour=(.70, .72, .80))
    s = Shape()
    s.tube([g + V((.0, 0, -.50)), g + V((.012, 0, -.25)), g, g + V((-.012, 0, .25)), g + V((.01, 0, .50)), g + V((0, 0, .66))], [.018, .022, .024, .025, .030, .034], 10)
    s.tube([g + V((.03, 0, .36)), g + V((-.035, .02, .46)), g + V((.035, -.02, .56)), g + V((-.03, 0, .68))], [.008, .013, .013, .008], 8)
    d.add("Staff", outward(s, lambda m: V((g.x, g.y, m.z))), wood, b, line=.008)
    c = g + V((0, 0, .83))
    s = Shape().tube([c + V((.155 * sin(t), 0, -.155 * cos(t))) for t in (-2.6, -2, -1.2, -.4, .4, 1.2, 2, 2.6)], [.004, .022, .04, .05, .05, .04, .022, .004], 10)
    d.add("Crescent", outward(s, lambda m: c + (m - c).normalized() * .155), silver, b, line=.008)
    d.add("Moon", outward(Shape().ball(c + V((0, 0, .01)), .075, 18), c), material("moonlight", colour=(.80, .92, 1), glow=True), b, line=.005)


def doll(d, slot):
    k = side_of(slot)
    x = -1 if k == "R" else 1
    g, m = GRIP[k] + V((-.10 * x, -.085, .0)), material("sack", colour=(.62, .46, .31))
    s = Shape().ball(g + V((0, 0, .10)), .085, 16).ball(g + V((0, 0, -.04)), (.06, .05, .09), 14)
    for q in (-1, 1):
        s.tube([g + V((.04 * q, 0, .0)), g + V((.12 * q, 0, -.03))], [.024, .028], 8)
        s.tube([g + V((.03 * q, 0, -.10)), g + V((.045 * q, 0, -.21))], [.026, .032], 8)
    d.add("Rag_Doll", outward(s, lambda v: g + V((0, 0, .1)) if v.z > g.z + .03 else V((g.x + (v.x - g.x) * .8, g.y, v.z))), m, f"Weapon_{k}_Socket", line=.007)
    e = Shape()
    for q in (-1, 1):
        e.ball(g + V((.032 * q, -.08, .115)), .015, 8)
    d.add("Buttons", outward(e, g), material("button", colour=(.12, .09, .08)), f"Weapon_{k}_Socket", line=0)


def pendant(d, slot):
    c, m = V((0, -.235, .80)), material("silver", colour=(.70, .72, .80))
    s = Shape().tube([c + V((.04 * sin(t), 0, -.04 * cos(t))) for t in (-2.3, -1.2, 0, 1.2, 2.3)], [.003, .012, .016, .012, .003], 8)
    d.add("Pendant", outward(s, c), m, "Chest", line=.005)


ITEMS = {"patched_hood": hood(), "dark_hood": hood(1.1), "braids": hair_braids, "silver_hair": hair_long,
         "worn_dress": robe(.33, .32, .07), "navy_robe": robe(.24, .33, .11, 13, 2), "ragged_cape": cape(.68), "navy_cape": cape(.74, 9),
         "cloth_belt": bow, "leather_belt": belt((-1.0, -2.3)), "brown_shoes": shoes((.36, .24, .17)), "boots": shoes((.27, .21, .18), .22),
         "lantern": lantern, "moon_staff": staff, "rag_doll": doll, "moon_pendant": pendant}

GIRL = {"paint": "V050", "skin": (.925, .81, .72), "lining": (.22, .24, .29), "size": .86,
        "slots": {"head": "patched_hood", "hair": "braids", "chest": "worn_dress", "back": "ragged_cape", "belt": "cloth_belt",
                  "feet": "brown_shoes", "main_hand": "lantern", "off_hand": "rag_doll"}}
ORACLE = {"paint": "N180", "skin": (.94, .87, .82), "lining": (.19, .18, .26), "size": 1.0,
          "slots": {"head": "dark_hood", "hair": "silver_hair", "chest": "navy_robe", "back": "navy_cape", "belt": "leather_belt",
                    "feet": "boots", "main_hand": "moon_staff", "trinket": "moon_pendant"}}
RECIPES = {"V050": GIRL, "N180": ORACLE,
           "V050-staff": GIRL | {"slots": GIRL["slots"] | {"main_hand": "moon_staff"}}}  # the proof: one line

# --- poses: degrees a limb swings forward (f), bends, and spreads out ----------------------------------------------------
STRIDE = ((40, 8), (26, 34), (4, 28), (-20, 14), (-38, 38), (-22, 92), (14, 100), (42, 62))
AIR = (.0, 0, 0, .055)


def pose(d, name, facing=0):
    arm = d.arm
    for b in arm.pose.bones:
        b.rotation_quaternion = (1, 0, 0, 0)
        b.location = (0, 0, 0)
    arm.pose.bones["Head"].scale = [d.r.get("head", .86)] * 3

    def turn(bone, **deg):
        q = Quaternion()
        for ax in ("x", "y", "z"):
            if ax in deg:
                q = Quaternion({"x": (1, 0, 0), "y": (0, 1, 0), "z": (0, 0, 1)}[ax], math.radians(deg[ax])) @ q
        r = arm.data.bones[bone].matrix_local.to_quaternion()
        arm.pose.bones[bone].rotation_quaternion = r.inverted() @ q @ r
    has_off = "off_hand" in d.r["slots"]
    keep = {}
    if name.startswith("run"):
        i = int(name[3:]) - 1
        for side, j in (("L", i), ("R", i + 4)):
            f, k = STRIDE[j % 8]
            turn(f"Thigh_{side}", x=-f)
            turn(f"Calf_{side}", x=k)
            turn(f"Foot_{side}", x=max(-20, min(35, (f - k) * -.25)))
        s = sin(2 * pi * i / 8)
        turn("Pelvis", x=9, z=5 * s)
        turn("Chest", x=7, z=-8 * s)
        turn("Head", x=-13, z=-14)
        turn("UpperArm_R", x=-66 + 5 * s, y=0)
        turn("Forearm_R", x=-34)
        keep["R"] = -10
        turn("UpperArm_L", x=(-30 if has_off else 26 * s), y=26)
        turn("Forearm_L", x=-75, z=(-50 if has_off else -10))
        c = cos(4 * pi * i / 8)
        turn("Cape_01", x=36 + 5 * c)
        turn("Cape_02", x=16 - 9 * c)
        lift = AIR[i % 4]
    else:
        up = name == "victory"
        x, y, bend = {"SE": (-4, 50, -30), "E": (-84, 0, -12), "victory": (0, 102, 0)}.get(name, (-30, 26, -48))
        turn("UpperArm_R", x=x, y=y)
        turn("Forearm_R", x=bend, y=(18 if up else 0))
        if name in ("E", "W"):
            turn("Head", z=-12 if name == "E" else 12)
        keep["R"] = 14 if up else 0
        turn("UpperArm_L", x=(-24 if has_off else -14), y=(20 if has_off else -30 if up else -4))
        turn("Forearm_L", x=-72 if has_off else -40, z=-55 if has_off else 0)
        if up:
            turn("Head", x=-8, y=6)
            turn("Thigh_R", y=-10)
            turn("Thigh_L", y=10)
        lift = 0
    if name == "E":
        keep["R"] = -16
    bpy.context.view_layer.update()
    spin = Quaternion((0, 0, 1), math.radians(-facing))  # as in his paintings, the item shows its broad side to the viewer
    for side, lean in keep.items():  # what hangs or stands in the hand stays upright
        b = arm.pose.bones[f"Hand_{side}"]
        r = arm.data.bones[b.name].matrix_local.to_quaternion()
        parent = b.parent.matrix.to_quaternion() @ arm.data.bones[b.parent.name].matrix_local.to_quaternion().inverted()
        ax = (0, 1, 0) if name == "victory" else (1, 0, 0)
        want = Quaternion(ax, math.radians(-lean if name != "victory" else -lean))
        if name.startswith("run") and "staff" in d.r["slots"].get("main_hand", ""):
            want = Quaternion((1, 0, 0), math.radians(50))
        b.rotation_quaternion = r.inverted() @ (parent.inverted() @ want @ spin) @ r
    bpy.context.view_layer.update()
    g = bpy.context.evaluated_depsgraph_get()
    low = min((o.evaluated_get(g).matrix_world @ v.co).z for o in d.parts if o.name.startswith("Shoe") for v in o.evaluated_get(g).data.vertices)
    arm.location.z += lift * arm.scale.z - low


# --- the game's camera ---------------------------------------------------------------------------------------------------
TURN = {"SE": 45, "SW": -45, "W": -90, "NW": -135, "NE": 135, "E": 80}  # she looks to -Y; turned to the viewer's right is positive
RISE = 17


def scene():
    s = bpy.context.scene
    engines = [e.identifier for e in type(s.render).bl_rna.properties["engine"].enum_items]
    s.render.engine = next((e for e in engines if "EEVEE" in e), engines[0])
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = 1024
    s.render.image_settings.file_format, s.render.image_settings.color_mode = "PNG", "RGBA"
    s.view_settings.view_transform = "Standard"
    s.eevee.taa_render_samples = 24
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type, cam.data.ortho_scale = "ORTHO", 2.4
    a = math.radians(RISE)
    aim = V((0, 0, .98))
    cam.location = aim + V((0, -cos(a), sin(a))) * 8
    cam.rotation_euler = (pi / 2 - a, 0, 0)
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 3.0
    sun.data.angle = .1
    sun.rotation_euler = (math.radians(42), 0, math.radians(18))
    for o in (cam, sun):
        s.collection.objects.link(o)
    s.camera = cam


def main():
    for who in WHO.split(","):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene()
        d = Doll(RECIPES[who])
        d.arm.scale = [d.r["size"]] * 3
        out = Path(OUT) / who
        out.mkdir(parents=True, exist_ok=True)
        shots = [(v, v, t) for v, t in TURN.items()]
        if WHAT == "all":
            shots += [("victory", "victory", 25)] + [(f"run{i}", f"run{i}", 78) for i in range(1, 9)]
        elif WHAT == "look":
            shots = [("SE", "SE", 45), ("SW", "SW", -45), ("E", "E", 80), ("NE", "NE", 135), ("run1", "run1", 78), ("run4", "run4", 78), ("victory", "victory", 25)]
        for name, p, t in shots:
            d.arm.location.z = 0
            mood = "glad" if name == "victory" else "face"
            d.face.data.materials[0] = material(f"{d.r['paint']}-{mood}", d.tex(mood))
            pose(d, p, t)
            d.arm.rotation_euler = (0, 0, math.radians(t))
            bpy.context.scene.render.filepath = str(out / f"{name}.png")
            bpy.ops.render.render(write_still=True)


main()
