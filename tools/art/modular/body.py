"""The modular character on the locked skeleton: limbs cut at the joints, face sockets, item sockets and slots.
Loaded after pilot/doll_shapes.py. PAINT is the folder paint.py wrote. A painting guide in Blender, not a game model."""
import json

SHAPES = json.loads((PAINT / "shapes.json").read_text())
JOINT = {"neck": V((0, 0, 1.17)), "chin": V((0, 0, 1.28)), "crown": V((0, 0, 1.90)), "waist": V((0, 0, .745)), "crotch": V((0, 0, .555))}
for _s, _x in (("r", -1), ("l", 1)):
    JOINT |= {f"shoulder_{_s}": V((.175 * _x, 0, 1.125)), f"elbow_{_s}": V((.31 * _x, .014, .945)), f"wrist_{_s}": V((.435 * _x, 0, .765)),
              f"hip_{_s}": V((.098 * _x, 0, .615)), f"knee_{_s}": V((.10 * _x, -.014, .41)), f"ankle_{_s}": V((.105 * _x, 0, .095))}
# limb: from joint, to joint, its bone, the bone before it, the bone after it
LIMBS = {f"{n}_{s}": tuple(f"{j}_{s}" for j in js) for s in "rl" for n, js in {
    "upper_arm": ("shoulder", "elbow", "upper_arm", "upper_arm", "forearm"), "forearm": ("elbow", "wrist", "forearm", "upper_arm", "hand"),
    "thigh": ("hip", "knee", "thigh", "thigh", "shin"), "shin": ("knee", "ankle", "shin", "thigh", "foot")}.items()}
FACE_AT = {"eye": (31, 1.497, .178), "brow": (31, 1.612, .150), "mouth": (0, 1.352, .105), "sigil": (0, 1.725, .150)}  # degrees, height, width


def painted_mat(name, file):
    return material(name, str(PAINT / f"{file}.png"), painted=True)


def cut_mat(name, file, glow=True):
    """A cut-out: its picture's own clear parts stay clear."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = material(name, str(PAINT / f"{file}.png"), glow=True)
    n, link = m.node_tree.nodes, m.node_tree.links
    t = next(q for q in n if q.type == "TEX_IMAGE")
    t.extension = "CLIP"
    clear, mix = n.new("ShaderNodeBsdfTransparent"), n.new("ShaderNodeMixShader")
    link.new(t.outputs[1], mix.inputs[0])
    link.new(clear.outputs[0], mix.inputs[1])
    link.new(next(q for q in n if q.type == "EMISSION").outputs[0], mix.inputs[2])
    link.new(mix.outputs[0], next(q for q in n if q.type == "OUTPUT_MATERIAL").inputs[0])
    return m


def reach(kind, limb, v):
    """Left and right reach of the painted outline at v (0 to 1 down the limb)."""
    rows = SHAPES[kind].get(limb) or SHAPES["male"][limb]
    x = min(max(v, 0), 1) * (len(rows) - 1)
    i = min(int(x), len(rows) - 2)
    return tuple(a + (b - a) * (x - i) for a, b in zip(rows[i], rows[i + 1]))


def smooth(rows, k):
    for _ in range(k):
        rows = [rows[0]] + [tuple((a + 2 * b + c) / 4 for a, b, c in zip(*q)) for q in zip(rows, rows[1:], rows[2:])] + [rows[-1]]
    return rows


for _k in SHAPES.values():
    for _n in _k:
        _k[_n] = smooth([tuple(q) for q in _k[_n]], 5 if _n == "head" else 3)


def half(kind, limb, v):
    """Half the width. The nearer (right) limb serves both sides: the far one is foreshortened in the picture."""
    a, b = reach(kind, limb.replace("_l", "_r") if limb.endswith("_l") else limb, v)
    return (b - a) / 2


def laid(shape, uvs):
    """Texture round the piece: uvs(vertex) gives turns round it and the way down it."""
    for i, f in enumerate(shape.f):
        got = [uvs(shape.v[k]) for k in f]
        mid = got[0][0]
        shape.uv[i] = [(u - round(u - mid), 1 - min(max(v, .004), .996)) for u, v in got]
    return shape


class Modular(Doll):
    def __init__(self, kind):
        no_ink_shadow()
        self.r, self.parts, self.hide, self.kind = {"paint": kind}, [], 0, kind
        self.when = {}  # object: (slot, the choices that show it)
        self.skeleton()
        self.skin = painted_mat("skin", "skin")
        self.head(), self.trunk(), self.limbs(), self.hands(), self.feet(), self.face()

    def part(self, name, shape, mat, bone=None, weigh=None, line=.0095, slot=None, on=()):
        o = self.add(name, shape, mat, bone, weigh, line)
        if slot:
            self.when[o] = (slot, on)
        return o

    # --- 2. limbs that can be swapped: each ends at a joint -----------------------------------------------------------
    def ahead(self, v):
        a, b = reach(self.kind, "head", min(max(v, .1), .93))
        return min(max((a + b) / 2 * 1.5, 0), .06)

    def skull(self, az, z, out=1.0):
        v = min(max((JOINT["crown"].z - z) / (JOINT["crown"].z - JOINT["chin"].z), 0), 1)
        a, b = reach(self.kind, "head", v)
        c, d = reach(self.kind, "head", .42)
        wide = (d - c) / 2
        r = wide * math.sqrt(max(1 - ((.42 - v) / .42) ** 2, 0)) if v < .42 else (b - a) / 2 * math.sqrt(max(1 - max((v - .90) / .10, 0) ** 2, 0))
        w = math.radians(az)
        nape = (v > .42) * math.sqrt(max(1 - max((v - .42) / .60, 0) ** 2, 0))  # the back of the head stays round
        r = (r + max(wide * nape - r, 0) * max(-cos(w), 0) ** .7) * out
        return V((r * sin(w), -r * cos(w) * .97 - self.ahead(v) + .02, z))

    def head(self):
        top, low = JOINT["crown"].z, JOINT["chin"].z
        s = Shape().grid(44, 64, lambda u, v: self.skull(u * 360, top - (top - low) * (.5 - .5 * cos(pi * v))))
        centre = V((0, -.02, 1.59))
        def uv(p):
            v = (top - p.z) / (top - low)
            return math.atan2(p.x, -(p.y + self.ahead(v) - .02)) / (2 * pi) + .5, v
        s = laid(outward(s, centre), uv)
        self.part("Head", s, painted_mat(f"{self.kind} head", f"{self.kind}-head-clean"), "head", slot="face", on=(1,))
        self.part("Head_As_Painted", s, painted_mat(f"{self.kind} head as painted", f"{self.kind}-head"), "head", slot="face", on=(0,))
        for x in (-1, 1):
            c = self.skull(84 * x, 1.475) + V((.008 * x, 0, 0))
            lean = Matrix.Rotation(.30 * x, 3, "Z") @ Matrix.Rotation(-.12, 3, "X")
            self.part("Ear", outward(Shape().ball(c, (.026, .046, .070), 18, lean), c), self.skin, "head", line=.008, slot="ears", on=(0,))
            i = c + V((.018 * x, -.008, .002))
            self.part("Ear_Shade", outward(Shape().ball(i, (.012, .026, .044), 14, lean), i), material("ear shade", colour=(.88, .64, .58)), "head", line=0, slot="ears", on=(0,))
        r0 = .058 if self.kind == "female" else .068
        neck = Shape().tube([(0, .01, 1.36), (0, .005, 1.25), (0, 0, 1.13)], [r0, r0, r0 * 1.7], 24, caps=False)
        self.part("Neck", laid(outward(neck, axis), lambda p: (math.atan2(p.x, -p.y) / (2 * pi) + .5, (1.34 - p.z) / .22)), self.skin, "neck", line=.006)

    def trunk(self):
        k = self.kind
        top, low, end = JOINT["neck"].z + .045, JOINT["waist"].z, .60

        def at(u, v):
            z, a = top - (top - low) * v, 2 * pi * u
            r = half(k, "trunk", max(v, .12)) * (.42 + .58 * math.sin(min(v / .16, 1) * pi / 2))
            return V((r * cos(a), r * (.70 + .06 * v) * sin(a), z))
        spine = lambda v: (lambda h, c: {"pelvis": 1 - h, "spine_01": max(h - c, 0), "spine_02": min(c, h)})(share(v.z, .80, .07), share(v.z, .98, .08))
        around = lambda hi, lo: lambda p: (math.atan2(p.x, -p.y / .74) / (2 * pi) + .5, (hi - p.z) / (hi - lo))
        self.part("Trunk", laid(outward(Shape().grid(30, 48, at), axis), around(top, low)), painted_mat(f"{k} trunk", f"{k}-trunk"), weigh=spine)

        def seat(u, v):
            z, a = low + .03 - (low + .03 - end) * v, 2 * pi * u
            r = half(k, "seat", v * .6) * (1 - .10 * max(v - .6, 0) / .4)
            return V((r * cos(a), r * .78 * sin(a), z))
        self.part("Seat", laid(outward(Shape().grid(12, 48, seat), axis), around(low + .03, end - .03)), painted_mat(f"{k} seat", f"{k}-seat"), "pelvis")
        for s, x in (("r", -1), ("l", 1)):  # the legs of the shorts go with the thighs
            r = half(k, f"thigh_{s}", .25) + .012
            leg = Shape().tube([(.098 * x, 0, .69), (.102 * x, 0, .62), (.106 * x, 0, .565)], [r * .96, r * 1.02, r * 1.06], 26, caps=False)
            self.part(f"Seat_Leg_{s}", outward(leg, lambda q, x=x: V((.098 * x, 0, q.z))), painted_mat("shorts cloth", "shorts"), weigh=lambda v, s=s: {f"thigh_{s}": 1 - share(v.z, .62, .04) * .6, "pelvis": share(v.z, .62, .04) * .6}, line=.008)

    def limbs(self):
        for limb, (a, b, bone, before, after) in LIMBS.items():
            A, B = JOINT[a].copy(), JOINT[b]
            if before == bone:  # starts inside the trunk, so that no gap opens
                A += V((-.022 if limb[-1] == "l" else .022, 0, .020)) if "arm" in limb else V((0, 0, .03))
            way = B - A
            near, far = LIMBS.get(limb.replace("forearm", "upper_arm").replace("shin", "thigh")), limb.replace("upper_arm", "forearm").replace("thigh", "shin")
            ends = [half(self.kind, limb, .2 if before == bone else .04), half(self.kind, limb, .96)]
            if before != bone:  # a shared ring at the joint: the next limb starts as wide as this one ends
                ends[0] = (ends[0] + half(self.kind, limb.replace("forearm", "upper_arm").replace("shin", "thigh"), .96)) / 2
            elif far != limb:
                ends[1] = (ends[1] + half(self.kind, far, .04)) / 2
            side = way.cross(V((0, 1, 0))).normalized()
            front = side.cross(way).normalized()

            def at(u, v, A=A, way=way, side=side, front=front, limb=limb, ends=ends, start=before == bone):
                r = half(self.kind, limb, min(max(v, .16 if start else .04), .96))
                r += (ends[0] - r) * max(1 - v / .18, 0) + (ends[1] - r) * max((v - .82) / .18, 0)
                if start and v < .16:  # rounded at the shoulder and the hip
                    r *= 1.08 * math.sqrt(max(1 - ((.16 - v) / .16) ** 2 * .97, 0))
                w = 2 * pi * u
                return A + way * v + side * r * cos(w) + front * r * sin(w)

            def goes(p, A=A, way=way, bone=bone, before=before, after=after):
                t = (p - A).dot(way) / way.length_squared
                if before != bone and t < .16:
                    return {bone: .5 + .5 * t / .16, before: .5 - .5 * t / .16}
                if after != before and t > .84 and not after.startswith(("hand", "foot")):
                    return {bone: .5 + .5 * (1 - t) / .16, after: .5 - .5 * (1 - t) / .16}
                return {bone: 1.0}
            uv = lambda p, A=A, way=way: ((lambda q: math.atan2(q.x, -q.y) / (2 * pi) + .5)(p - A - way * ((p - A).dot(way) / way.length_squared)), (p - A).dot(way) / way.length_squared)
            s = laid(outward(Shape().grid(18, 28, at), lambda q, A=A, way=way: A + way * ((q - A).dot(way) / way.length_squared)), uv)
            self.part(f"{limb}", s, painted_mat(f"skin {limb}", f"male-{limb[:-1]}r"), weigh=goes, line=.0085, slot="limbs", on=(0,))

    def hands(self):
        """Two hands for each side: open as painted, and the fist that holds an item."""
        for s, x in (("r", -1), ("l", 1)):
            w, end = JOINT[f"wrist_{s}"], V(BONES[f"hand_{s}"][2])
            down = (end - w).normalized()
            across, out = V((0, -1, 0)), down.cross(V((0, -1, 0))) * -x
            r = half(self.kind, f"forearm_{s}", .96)
            big = 1.14 if self.kind == "female" else 1.28
            palm = w + down * .052
            o = Shape().tube([w - down * .012, w + down * .03, w + down * .085], [r * .95, .040 * big, .036 * big], 14, .62, steps=4)
            for i, (at, long, lean) in enumerate(((-.030, .062, -.20), (-.010, .072, -.06), (.011, .068, .08), (.030, .054, .22))):
                b = w + down * .080 + across * -at * big
                tip = b + (down + across * -lean * .8 + out * -.10).normalized() * long * big
                o.tube([b - down * .015, b.lerp(tip, .5) + out * .006, tip], [.0155 * big, .0145 * big, .010 * big], 10)
            t = w + down * .035 + across * .030 * big
            o.tube([t - across * .012, t + (across * .75 + down * .55) * .030, t + (across * .72 + down * .95) * .056 * big], [.018 * big, .0165 * big, .011 * big], 10)
            self.part(f"Hand_Open_{s}", outward(o, lambda q, w=w, down=down: w + down * min(max((q - w).dot(down), .01), .15)), self.skin, f"hand_{s}", line=.0062, slot="hands", on=(0,))
            c = w.lerp(end, .62)
            fist = Shape().ball(c, (.056 * big, .054 * big, .056 * big), 18)
            for k in range(4):
                fist.ball(c + V((-.030 * x + .006 * k * x, -.044 + .003 * k, .034 - .023 * k)) * big, tuple(q * big for q in (.024, .020, .0145)), 10)
            fist.ball(c + V((-.012 * x, -.050, .040)) * big, tuple(q * big for q in (.018, .024, .018)), 10)
            fist.tube([w - down * .012, w + down * .03], [r * .95, .040 * big], 14, caps=False)
            self.part(f"Hand_Fist_{s}", outward(fist, c), self.skin, f"hand_{s}", line=.0075, slot="hands", on=(1,))

    def feet(self):
        for s, x in (("r", -1), ("l", 1)):
            r = half(self.kind, f"shin_{s}", .96)
            a = JOINT[f"ankle_{s}"]
            foot = Shape().tube([a + V((0, .006, .012)), a + V((0, -.012, -.030)), a + V((.002 * x, -.075, -.056)), a + V((.004 * x, -.125, -.064))], [r, r * 1.06, .050, .040], 18, .92, steps=5)
            foot.ball(a + V((0, .022, -.055)), (.042, .042, .038), 14)
            for i, (dx, dy, q) in enumerate(((-.030, -.140, .0215), (-.008, -.146, .0170), (.011, -.142, .0158), (.027, -.134, .0146), (.041, -.122, .0136))):
                foot.ball(a + V((dx * x, dy, -.070)), (q, q * 1.35, q * .95), 10)
            for v in foot.v:
                v.z = max(v.z, .004)
            self.part(f"Foot_{s}", outward(foot, lambda q, a=a: V((a.x, min(max(q.y, a.y - .12), a.y + .01), .04))), self.skin, f"foot_{s}", line=.0075, slot="feet", on=(0,))

    # --- 3. facial sockets --------------------------------------------------------------------------------------------
    def patch(self, name, file, az, z, wide, flip=False, out=1.018, slot=None, on=()):
        im = bpy.data.images.load(str(PAINT / f"{file}.png"), check_existing=True)
        tall = wide * im.size[1] / im.size[0]
        r = abs(self.skull(az, z).xy.length)
        s = Shape().grid(8, 12, lambda u, v: self.skull(az + math.degrees((u - .5) * wide / r), z + (.5 - v) * tall, out), closed=False)
        if flip:
            s.uv = [[(1 - a, b) for a, b in q] for q in s.uv]
        return self.part(name, s, cut_mat(file, file), "head", line=0, slot=slot, on=on)

    def face(self):
        az, z, w = FACE_AT["eye"]
        for x in (-1, 1):
            side = "r" if x < 0 else "l"
            for i, (kind, his) in enumerate((("neutral", -1), ("blink", -1), ("cast", 1), ("smile", -1), ("base", -1)), 1):  # his: the side he painted
                self.patch(f"Eye_{kind}_{side}", f"face-eye-{kind}", az * x, z - (.02 if kind in ("blink", "smile") else 0), w * (.92 if kind in ("blink", "smile") else 1), x != his, slot="eyes", on=(i,))
            a, h, b = FACE_AT["brow"]
            self.patch(f"Brow_{side}", "face-brow", a * x, h, b, x > 0, slot="brows", on=(2,))
            self.patch(f"Brow_neutral_{side}", "face-brow-neutral", a * x, h, b, x > 0, slot="brows", on=(1,))
        a, h, b = FACE_AT["mouth"]
        self.patch("Mouth_smile", "face-mouth-smile", a, h, b, slot="mouth", on=(2,))
        lip = [self.skull(q, h - .002 * abs(q) / 6, 1.012) for q in (-9, 0, 9)]
        self.part("Mouth_closed", Shape().tube(lip, [.003, .0055, .003], 8), material("lip", colour=(.45, .24, .22), glow=True), "head", line=0, slot="mouth", on=(1,))
        a, h, b = FACE_AT["sigil"]
        for i, n in enumerate(("violet", "cast"), 1):
            self.patch(f"Sigil_{n}", f"face-sigil-{n}", a, h, b, slot="sigil", on=(i,))
