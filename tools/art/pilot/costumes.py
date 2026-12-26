"""Simple clothes for the guide body, so that the painting tool sees the role's own outline and not a bald head.
Flat colours only: the painted detail comes from the design picture. A role is a recipe in roles.json.
Loaded after doll_shapes.py."""
import json


def cloth_name(name, rgb):
    return material(name, colour=rgb)


def hang(v, side_split=.12):
    """A robe: the seat on top, further down it goes with the legs."""
    t = 1 - share(v.z, .56, .22)
    right = min(max(.5 - v.x / (2 * side_split), 0), 1)
    return {"pelvis": 1 - .7 * t, "thigh_r": .7 * t * right, "thigh_l": .7 * t * (1 - right)}


def upper(v):
    chest = share(v.z, .99, .08)
    return {"spine_02": chest, "spine_01": 1 - chest} if v.z > .84 else hang(v)


def hood(d, mat, inside, tip=1.0):
    c, r, point = FACE + V((0, .035, .025)), V((.352, .345, .362)), V((0, .86, .30)).normalized()

    def at(u, v, k=1.0):
        a = 2 * pi * u
        first = math.radians(64 + 6 * max(-sin(a), 0) - 14 * max(sin(a), 0))
        phi = first + (pi - first) * v
        n = V((sin(phi) * cos(a), -cos(phi), sin(phi) * sin(a)))
        near = math.exp(-(n.angle(point) / .34) ** 2) * tip
        p = V((n.x * r.x, n.y * r.y, n.z * r.z)) * (1 + .035 * (1 - v) ** 5)
        p += V((0, .13, -.02)) * near + V((0, .07, -.10)) * near ** 4
        if p.z < -.20:
            s = min((-.20 - p.z) / .14, 1)
            p.x, p.y = p.x * (1 - .34 * s), p.y * (1 - .30 * s)
        return c + p * k
    d.add("Hood", outward(Shape().grid(28, 56, at), c), mat, "head")
    d.add("Hood_Inside", outward(Shape().grid(10, 40, lambda u, v: at(u, v * .8, .965)), c), inside, "head", line=0)


def hair(d, mat, braids=True, top=1.86):
    r = SKULL * 1.045
    s = Shape()
    for x0, x1, low in ((-.02, -.21, 1.60), (-.03, -.27, 1.45), (.02, .21, 1.60), (.03, .27, 1.45)):  # parted in the middle, falling to both sides
        z = lambda x, h: V((x, -r.y * math.sqrt(max(1 - (x / r.x) ** 2 - ((h - FACE.z) / r.z) ** 2, 0)) - .012, h))
        s.tube([z(x0, top), z((x0 + x1) * .5, top - .08), z(x1 * .92, (top - .08 + low) / 2), z(x1, low)], [.03, .062, .055, .012], 10, .45, steps=5)
    d.add("Hair", outward(s, FACE), mat, "head", line=.007)
    if braids:
        for x in (-1, 1):
            s = Shape()
            for i in range(5):
                s.ball((.190 * x + .006 * (-1) ** i, -.150 - .012 * i, 1.36 - .052 * i), (.040 - .002 * i, .036, .036), 12)
            s.tube([(.190 * x, -.212, 1.115), (.192 * x, -.216, 1.08), (.190 * x, -.216, 1.03)], [.016, .030, .006], 10)
            d.add(f"Braid_{x}", outward(s, lambda q, x=x: V((.190 * x, -.18, q.z))), mat, "head", line=.007)


def robe(d, mat, under, sleeve, hem=.30):
    def at(u, v):
        a, z = 2 * pi * u, 1.17 - (1.17 - hem) * v
        w = [(1.17, .10), (1.12, .175), (1.02, .172), (.90, .152), (.78, .195), (.55, .245), (min(hem, .54), .30)]
        r = next(b1 + (b0 - b1) * (z - a1) / (a0 - a1) for (a0, b0), (a1, b1) in zip(w, w[1:]) if z >= a1 - 1e-6)
        r *= 1 + .045 * sin(11 * a) * share(-z, -.55, .25)
        return V((r * cos(a), r * .84 * sin(a), z + (.035 * abs(sin(3.5 * a)) if v > .97 else 0)))
    d.add("Robe", outward(Shape().grid(30, 66, at), axis), mat, weigh=upper)
    if under:
        d.add("Under_Robe", outward(Shape().grid(5, 66, lambda u, v: V(((.272 if hem < .5 else .225) * (1 + .05 * sin(9 * 2 * pi * u)) * cos(2 * pi * u), (.23 if hem < .5 else .19) * (1 + .05 * sin(9 * 2 * pi * u)) * sin(2 * pi * u), hem + .09 - .13 * v))), axis), under, weigh=hang)
    for side, x in (("r", -1), ("l", 1)):
        sh, el, wr = (V(p) for p in ((.175 * x, 0, 1.14), (.31 * x, .014, .945), (.435 * x, 0, .765)))
        s = Shape().tube([sh + V((-.03 * x, 0, .01)), sh.lerp(el, .3), sh.lerp(el, .8), el.lerp(wr, .3), el.lerp(wr, .82)], [.072, .080, .082, .090, .108], 20, caps=False, steps=5)
        d.add(f"Sleeve_{side}", outward(s, lambda q, a=sh, c=wr: a.lerp(c, min(max((a.z - q.z) / (a.z - c.z), 0), 1))), sleeve,
              weigh=lambda v, side=side: {f"upper_arm_{side}": share(v.z, .945), f"forearm_{side}": 1 - share(v.z, .945)})


def cape(d, mat, inside, mantle=True):
    def long(u, v, k=1.0):
        a = -.25 + (pi + .5) * u
        r = (.17 + .20 * v ** .9) * (1 + .05 * v * sin(9 * a)) * k
        return V((r * 1.12 * cos(a), .03 + r * sin(a), 1.13 - (.80 - .10 * abs(sin(4 * a + .6))) * v))
    lean = lambda v: {"spine_02": share(v.z, .85, .25), "pelvis": 1 - share(v.z, .85, .25)}
    d.add("Cape", outward(Shape().grid(20, 54, long, closed=False), axis), mat, weigh=lean)
    d.add("Cape_Inside", outward(Shape().grid(20, 54, lambda u, v: long(u, v, .965), closed=False), lambda q: V((q.x * 3, q.y * 3 + .01, q.z))), inside, weigh=lean, line=0)
    if mantle:
        def short(u, v):
            a = -pi / 2 + .22 + (2 * pi - .44) * u
            r = .105 + .165 * v ** .8
            return V((r * 1.16 * cos(a), r * .95 * sin(a), 1.235 - (.22 - .035 * abs(sin(5 * a))) * v ** 1.3))
        d.add("Mantle", outward(Shape().grid(12, 60, short, closed=False), axis), mat, "spine_02")


def boots(d, mat, cuffs):
    for side, x in (("r", -1), ("l", 1)):
        c = V((.108 * x, -.05, .055))
        s = Shape().ball(c, (.068, .128, .056), 20)
        for v in s.v:
            v.z = max(v.z, .002)
        d.add(f"Boot_{side}", outward(s, c), mat, f"foot_{side}")
        d.add(f"Shaft_{side}", outward(Shape().tube([(.105 * x, 0, .07), (.105 * x, 0, .20)], [.064, .070], 18), lambda q, x=x: V((.105 * x, 0, q.z))), mat, f"shin_{side}")
        d.add(f"Band_{side}", outward(Shape().tube([(.105 * x, 0, .135), (.105 * x, 0, .175)], [.080, .080], 18), lambda q, x=x: V((.105 * x, 0, q.z))), cuffs[side], f"shin_{side}")


def shell(d, name, mat, first, grow_=1.05, low=-1.0, line=.008):
    """A cap over the skull, from the crown down to `first` degrees at the brow and further at the back."""
    r = SKULL * grow_
    def at(u, v):
        a = 2 * pi * u
        phi = math.radians(first + (118 - first) * (.5 + .5 * sin(a)) ** .7) * v
        return FACE + V((r.x * sin(phi) * cos(a), r.y * sin(phi) * sin(a) + .008, r.z * cos(phi)))
    d.add(name, outward(Shape().grid(16, 48, at), FACE), mat, "head", line=line)


def hat(d, kind, mat, dark):
    top = FACE + V((0, .02, .165))
    ring = lambda rad, z, back=0: lambda u: top + V((rad * cos(2 * pi * u), rad * sin(2 * pi * u) + back, z))
    def stack(name, rows, m, line=.010):
        s = Shape().grid(len(rows) - 1, 40, lambda u, v: ring(*rows[min(round(v * (len(rows) - 1)), len(rows) - 1)])(u))
        d.add(name, outward(s, lambda q: V((0, q.y * .2, q.z)) if name != "Brim" else V((0, 0, top.z - 3))), m, "head", line=line)
    if kind == "witch":
        stack("Cone", [(.285, 0), (.25, .10), (.19, .20, .01), (.12, .29, .04), (.07, .34, .10), (.03, .35, .17), (.002, .33, .22)], mat)
        stack("Brim", [(.27, .012), (.40, .0), (.50, -.035), (.50, -.055), (.40, -.025), (.27, -.02)], mat)
        stack("Band", [(.292, .02), (.276, .07)], dark)
    elif kind == "top":
        stack("Cone", [(.245, 0), (.235, .15), (.255, .30), (.24, .315), (.001, .315)], mat)
        stack("Brim", [(.24, .012), (.36, .0), (.43, -.02), (.43, -.035), (.36, -.018), (.24, -.015)], mat)
        stack("Band", [(.252, .02), (.248, .08)], dark)
    elif kind == "crown":
        s = Shape().grid(6, 64, lambda u, v: top + V(((.265 + .03 * v) * cos(2 * pi * u), (.265 + .03 * v) * sin(2 * pi * u), .01 + v * (.07 + .11 * abs(cos(5 * pi * u)) ** 3))))
        d.add("Crown", outward(s, lambda q: V((0, 0, q.z))), mat, "head", line=.008)
    elif kind == "horns":
        shell(d, "Helmet", mat, 66, 1.09)
        d.add("Nose_Guard", outward(Shape().tube([on_face(0, FACE.z + .12, 1.10), on_face(0, FACE.z - .01, 1.12), on_face(0, FACE.z - .11, 1.10)], [.03, .022, .012], 8), FACE), mat, "head", line=.006)
        horn = cloth_name("horn", (.74, .66, .50))
        for x in (-1, 1):
            c = FACE + V((.33 * x, .0, .02))
            pts = [c + V(((.0 + .03 * k / 9) * x, .115 * sin(k * .62 - .2), .115 * cos(k * .62 - .2))) for k in range(10)]
            d.add("Horn", outward(Shape().tube(pts, [.055 - .0048 * k for k in range(10)], 12, steps=3), lambda q, pts=pts: min(pts, key=lambda p: (p - q).length)), horn, "head", line=.007)
            ears(d, dark, x)


def ears(d, mat, x):
    a = FACE + V((.17 * x, .03, .25))
    d.add("Wolf_Ear", outward(Shape().tube([a, a + V((.03 * x, .01, .10)), a + V((.05 * x, .02, .19))], [.070, .050, .004], 12, .5), lambda q: V((a.x, a.y, q.z))), mat, "head", line=.007)


def wolf(d, fur, dark):
    """Fur, muzzle, ears, mane and tail on the plain body."""
    for o in d.parts:
        if o.name.split("_")[0].split(".")[0] in ("Head", "Neck", "Arm", "Leg", "Trunk", "Top", "Fist", "Foot", "Shorts", "Short", "Ear"):
            o.data.materials[0] = fur
    m = on_face(0, FACE.z - .10, .85)
    d.add("Muzzle", outward(Shape().tube([m, m + V((0, -.13, -.015)), m + V((0, -.24, -.03))], [.125, .095, .055], 16, .8), lambda q: V((0, q.y, m.z - .02))), fur, "head", line=.009)
    d.add("Nose_Tip", outward(Shape().ball(m + V((0, -.255, .0)), (.034, .024, .026), 12), m), dark, "head", line=.005)
    s = Shape()
    for k in range(18):
        a = 2 * pi * k / 18
        c = V((.20 * cos(a), .02 + .20 * sin(a), 1.31))
        s.tube([c, c + V((.10 * cos(a), .10 * sin(a), -.06)), c + V((.13 * cos(a), .13 * sin(a), -.17))], [.07, .06, .006], 8, .5)
    d.add("Mane", outward(s, (0, 0, 1.22)), fur, "spine_02", line=.008)
    for x in (-1, 1):
        ears(d, fur, x)
    d.add("Tail", outward(Shape().tube([(0, .12, .74), (0, .30, .66), (0, .44, .72), (0, .50, .90)], [.045, .085, .095, .006], 14), lambda q: V((0, q.y, .74))), fur, "pelvis")


def dress(d, r):
    """The recipe of a role on the body d."""
    col = lambda k, other=(120, 120, 120): cloth_name(f"{k} {r['name']}", [c / 255 for c in r.get(k, other)])
    dark = material("inner", colour=(.10, .11, .16), glow=True)
    paint = lambda name, rgb: next(q for q in bpy.data.materials[name].node_tree.nodes if q.type == "RGB").outputs[0].__setattr__("default_value", (*[(c / 255) ** 2.2 for c in rgb], 1))
    paint("iris", r["iris"])
    if "wolf" in r:
        wolf(d, col("wolf"), dark)
        return
    if r.get("pale"):
        for o in d.parts:
            if o.data.materials and o.data.materials[0].name.startswith("skin"):
                o.data.materials[0] = cloth_name("pale", (.93, .90, .92))
    gone = ("Top", "Shorts", "Short", "Sock", "Trunk") + (("Nose", "Mouth", "Brow", "Lash", "Eye", "Iris", "Pupil", "Ear") if "beak" in r else ()) + (("Ear",) if "hood" in r else ())
    for o in [o for o in d.parts if o.name.split(".")[0].split("_")[0] in gone]:
        d.parts.remove(o)
        bpy.data.objects.remove(o)
    for o in d.parts:  # nothing of the bare arm shows through a sleeve
        if o.name.startswith("Arm_"):
            o.data.materials[0] = col("robe")
    for o in d.parts:  # the bare feet stay, unseen: every body stands on them, whatever it wears
        if o.name.startswith("Foot_"):
            o.hide_render = True
    if "trousers" in r:
        for o in d.parts:
            if o.name.startswith("Leg_"):
                o.data.materials[0] = col("trousers")
    if "hair" in r:
        if "hood" in r or r.get("hat") == "witch":
            hair(d, col("hair"), r.get("braids", False), 1.72 if "hat" in r else 1.86)
        shell(d, "Hair_Cap", col("hair"), (44 if r.get("hat") == "witch" else 52) if r.get("fringe") or r.get("hat") else 34, 1.02 if r.get("hat") == "witch" else 1.035)
        if r.get("long_hair"):
            for x in (-1, 1):
                s = Shape()
                for k in range(3):
                    s.tube([(.20 * x, -.10 + .07 * k, 1.36), ((.25 + .02 * k) * x, -.13 + .08 * k, 1.18), ((.23 + .03 * k) * x, -.15 + .09 * k, 1.0), ((.27 + .03 * k) * x, -.13 + .09 * k, .84)], [.05, .055, .05, .006], 10, .6)
                d.add("Long_Hair", outward(s, lambda q, x=x: V((.24 * x, -.05, q.z))), col("hair"), weigh=lambda v: {"head": share(v.z, 1.2, .12), "spine_02": 1 - share(v.z, 1.2, .12)}, line=.007)
    if "beard" in r:
        c = on_face(0, FACE.z - .27, .9)
        d.add("Beard", outward(Shape().ball(c + V((0, .02, -.03)), (.135, .075, .10), 18), c), col("beard"), "head", line=.007)
    if "beak" in r:
        b = on_face(0, FACE.z - .06, .80)
        shell(d, "Mask", col("beak"), 118, 1.02)
        d.add("Beak", outward(Shape().tube([b, b + V((0, -.16, -.03)), b + V((0, -.29, -.12)), b + V((0, -.35, -.22))], [.115, .080, .045, .006], 14), lambda q: V((0, q.y, b.z - .06))), col("beak"), "head", line=.008)
        for x in (-1, 1):
            c = on_face(.125 * x, FACE.z + .01, 1.05)
            d.add("Glass", outward(Shape().ball(c, (.055, .03, .055), 16), FACE), material(f"glass {r['name']}", colour=[v / 255 for v in r["iris"]], glow=True), "head", line=.009)
    if "hood" in r:
        hood(d, col("hood"), dark)
    if "hat" in r:
        hat(d, r["hat"], col("hat_colour"), col("fur") if "fur" in r else col("belt"))
    if "mark" in r:
        m = on_face(0, FACE.z + .075, 1.06)
        d.add("Mark", outward(Shape().ball(m, (.032, .010, .022), 12), m), col("mark"), "head", line=0)
    short = r.get("short")
    robe(d, col("robe"), col("under") if "under" in r else None, col("robe"), .46 if short else .30)
    if "front" in r:
        d.add("Front", outward(Shape().tube([(0, -.150, .86), (0, -.185, .70), (0, -.222, .55), (0, -.245, .42)], [.050, .060, .060, .020], 14, .18), (0, 0, .6)), col("front"), weigh=hang, line=.006)
    d.add("Belt", outward(Shape().grid(4, 40, lambda u, v: V((.172 * cos(2 * pi * u), .148 * sin(2 * pi * u), .905 - .05 * v))), axis), col("belt"), "spine_01", line=.007)
    c = V((-.165, -.115, .80))
    d.add("Pouch", outward(Shape().ball(c, (.050, .042, .055), 14), c), col("belt"), "pelvis", line=.007)
    if "cape" in r:
        cape(d, col("cape"), col("cape_inside") if "cape_inside" in r else dark, "collar" not in r)
    if "fur" in r:
        s = Shape()
        for k in range(20):
            a = 2 * pi * k / 20
            q = V((.15 * cos(a), .02 + .13 * sin(a), 1.20))
            s.tube([q, q + V((.09 * cos(a), .08 * sin(a), -.04)), q + V((.13 * cos(a), .12 * sin(a), -.15))], [.06, .055, .006], 8, .5)
        d.add("Fur", outward(s, (0, 0, 1.12)), col("fur"), "spine_02", line=.008)
    if r.get("collar"):
        def up(u, v):
            a = -.55 + (pi + 1.1) * u
            rr = .13 + .13 * v
            return V((rr * 1.1 * cos(a), .01 + rr * sin(a), 1.17 + .20 * v))
        d.add("Collar", outward(Shape().grid(6, 36, up, closed=False), lambda q: V((0, 0, q.z))), col("cape"), "spine_02")
        d.add("Collar_Inside", outward(Shape().grid(6, 36, lambda u, v: up(u, v) * .97 + V((0, 0, .03)), closed=False), lambda q: V((q.x * 3, q.y * 3, q.z))), col("cape_inside"), "spine_02", line=0)
    boots(d, col("boots"), {"r": material("right", colour=RIGHT), "l": material("left", colour=LEFT)})


ROLES = json.loads((Path(__file__).parent / "roles.json").read_text())
