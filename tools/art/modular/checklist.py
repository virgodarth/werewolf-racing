#!/usr/bin/env python3
"""The paint checklist for Virgo: every picture the modular character needs, with a design picture, a guide and a text to copy.
Usage: checklist.py SHEETS FACE GUIDES OUT     GUIDES: the folder guide35.py wrote"""
import base64
import html
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import slots as S
from slots import P

GUIDES, OUT = Path(sys.argv[3]), Path(sys.argv[4])
KEY = (255, 0, 255)
E = "V002-equipment.webp"
A = "V002-assembly.webp"
STYLE = "The same painter and style as picture 1: dark fantasy chibi, a clean dark ink outline all round, soft painted light and shade, light from the top left, sharp details."
CAMERA = "Seen from 35 degrees above and from the front right, exactly like picture 2: a little of every top side can be seen."
PLAIN = "Background: one flat pure magenta, #FF00FF. No shadow, no ground, no glow or smoke outside the object, no words, labels, arrows, frame or logo."
LARGE = "Largest picture size available. The object fills most of the picture, with an empty gap all round. Nothing is cut off."
WORN = "Nobody wears it and no body is in the picture, but it keeps the shape it has on the body of picture 2, as if on an invisible person. Paint also what a body would hide: the inside, the back edge, the far side."
B1, B2 = "guide-woman.png", "guide-man.png"
W, Q = "your finished picture 01", "your finished picture 02"
# number, file, title, step, why, crops for the design picture, picture 2, what to paint, looks for the final check
ITEMS = [
    (1, "body-woman", "Woman, bare body", 1, "Limbs, sharpness", ["woman"], B1, "ONE bald young woman in a plain olive tank top and shorts, barefoot, standing still. Slim waist, slightly rounder hips, soft sloping shoulders, thin neck, fine hands. Both arms straight and well away from the body, about 40 degrees, so that the armpits are open. Both hands open and relaxed, five fingers each. Legs a little apart, a clear gap between them. Calm face with large eyes. No dotted lines on the skin.", "Is there a gap between each arm and the body, and between the legs? Five fingers on each hand? Both feet complete?"),
    (2, "body-man", "Man, bare body", 1, "Fit on the man (2/5), sharpness", ["man"], B2, "ONE young man with a shaved head in a plain olive tank top and shorts, barefoot, standing still. Broad square shoulders, thick neck, strong arms, large hands, straight hips. As tall as the woman, with the same size of head. Both arms straight and well away from the body, about 40 degrees. Both hands open and relaxed. Legs a little apart. Calm face, thick low eyebrows.", "Broader shoulders than the woman? Same height and head size? Armpits open? Both hands and feet complete?"),
    (3, "hands-woman", "Woman, 5 hands", 2, "Natural hand", [(E, (118, 550, 200, 628)), (E, (620, 636, 706, 728)), (E, (500, 450, 612, 556))], W, "FIVE separate RIGHT hands of this woman in one row, each with a little of the wrist: 1. closed round an invisible upright stick, thumb over the fingers. 2. the same fist seen from the other side, back of the hand to the viewer. 3. open and relaxed. 4. palm up, as if something round lay on it. 5. pointing forward to cast a spell. Wide gaps between them.", "Exactly five hands? Five fingers on each? Is the stick NOT painted?"),
    (4, "hands-man", "Man, 5 hands", 2, "Natural hand", [(E, (118, 550, 200, 628)), "manhand"], Q, "FIVE separate RIGHT hands of this man in one row, large and strong, each with a little of the wrist: 1. closed round an invisible upright stick, thumb over the fingers. 2. the same fist seen from the other side, back of the hand to the viewer. 3. open and relaxed. 4. palm up, as if something round lay on it. 5. a tight empty fist. Wide gaps between them.", "Exactly five hands? Five fingers on each? Is the stick NOT painted?"),
    (5, "face-woman", "Woman, face parts", 2, "Face shapes", [(A, (730, 448, 985, 500)), (A, (866, 566, 976, 636))], W, "Only the parts of this woman's face, no head and no skin. Row 1, SIX pairs of eyes: open, half shut, shut, wide with surprise, laughing, glowing light blue. Row 2, FIVE pairs of eyebrows: calm, angry, raised, sad, one up and one down. Row 3, SIX mouths: calm, small smile, wide smile with teeth, open and shouting, sad, clenched teeth. Every pair as it sits in the face of picture 2: the far eye narrower.", "Six pairs of eyes, five of eyebrows, six mouths? No skin colour round them?"),
    (6, "face-man", "Man, face parts", 2, "Face shapes", ["manface"], Q, "Only the parts of this man's face, no head and no skin, grey eyes, thick eyebrows. Row 1, SIX pairs of eyes: open, half shut, shut, wide with surprise, laughing, glowing light blue. Row 2, FIVE pairs of eyebrows: calm, angry, raised, sad, one up and one down. Row 3, SIX mouths: calm, small smile, wide smile with teeth, open and shouting, sad, clenched teeth. Every pair as it sits in the face of picture 2: the far eye narrower.", "Six pairs of eyes, five of eyebrows, six mouths? No skin colour round them?"),
    (7, "seer-hair-back", "Seer, hair at the back", 2, "Hair", [(E, (596, 90, 1020, 640))], W, "ONLY the long silver-grey hair that hangs behind the head and down the back. No face, no fringe, no braids: those are another picture. The place where the head was is painted as dark inner hair.", "No face, no ear, no braids?"),
    (8, "seer-hair-front", "Seer, hair at the front", 2, "Hair", [(E, (596, 90, 1020, 640))], W, "ONLY the front hair, silver-grey: the top of the hair, parted in the middle, the strands at both cheeks, the small braid at the side and the two long braids with blue bands. The face is left open and shows the magenta background.", "Can you see magenta where the face would be? Both braids complete?"),
    (9, "seer-hood", "Seer's hood", 3, "Fit, sharpness", [(E, (150, 75, 520, 440)), (E, (1036, 170, 1173, 356))], W, "ONLY the dark blue hood with thin light-blue star lines, a torn front edge and its bent tip at the back. Without the shoulder cape. It stands open: the dark inside can be seen all round.", "No face and no hair in it? Is the whole inside painted?"),
    (10, "seer-mantle", "Star mantle", 3, "Fit on the man, smoky patches", [(E, (180, 418, 492, 546)), (E, (1274, 173, 1406, 260))], W, "ONLY the short dark blue shoulder cape with star lines, a torn hem and the brass clasp in front. No braids over it, no hood. The neck opening is a complete ring, front and back.", "No hair on it? Neck opening complete?"),
    (11, "seer-tunic", "Aura tunic, no sleeves", 3, "Fit, sharpness", [(E, (255, 420, 480, 650)), (E, (1274, 173, 1406, 356))], W, "ONLY the upper part of the robe: dark, with the violet-grey front and its two seams, from the collar down to the hips. WITHOUT sleeves: two complete dark arm openings. No cape, no belt, no amulet.", "No sleeves, no belt, no amulet? Arm openings complete?"),
    (12, "seer-sleeves", "Wide sleeves, a pair", 3, "Arms", [(E, (120, 470, 286, 722)), (E, (424, 466, 612, 656))], W, "TWO separate wide robe sleeves, right and left, dark blue with a grey hem and star lines, hanging straight down along the arms of picture 2. Each complete from the shoulder to the wide opening, with the dark inside. No hands.", "Two sleeves with a gap between them? No hands? Shoulder ends complete?"),
    (13, "seer-belt", "Runic belt", 3, "Sharpness", [(E, (215, 580, 450, 800)), (E, (1508, 219, 1626, 332))], W, "ONLY the belt: violet sash, brown belt with runes, the crossed straps, the pouch, the crystal on its chain, the rune stone and the bone. A complete ring, front and back.", "Ring closed at the back? Pouch, crystal, rune and bone all there?"),
    (14, "seer-skirt", "Robe skirt", 3, "Fit, smoky patches", [(E, (180, 620, 500, 930))], W, "ONLY the lower part of the robe: the dark open overskirt with its embroidered corners, the violet panel in front and the grey-violet pleated underskirt with its torn hem. No belt, no pouch, no lantern, no staff over it.", "Nothing lies over it? Waist ring complete?"),
    (15, "seer-boots", "Boots, a pair", 3, "Feet", [(E, (222, 890, 480, 1000))], W, "TWO separate dark leather boots, right and left, standing as the feet of picture 2, up to the middle of the calf, open at the top.", "Two boots with a gap? Openings at the top visible?"),
    (16, "seer-cape", "Starfall cape", 3, "Smoky middle", [(E, (55, 600, 560, 910)), (E, (1855, 193, 1966, 346))], W, "ONLY the long dark blue cape with stars and a torn hem, spread a little to both sides. Seen from the front: its INSIDE is what we see between the shoulders and the hem. Nobody stands before it.", "The whole middle painted? Nothing in front of it?"),
    (17, "seer-amulet", "Amulet", 3, "Sharpness", [(E, (335, 488, 416, 580))], W, "ONLY the amulet: the silver star-shaped pendant on its brown cord, the cord as a complete loop.", "Is the cord a whole loop?"),
    (18, "seer-staff", "Aura staff", 3, "Clean edges", [(E, (10, 195, 226, 995))], W, "ONLY the staff, upright: the carved crescent with the glowing blue orb, the twisted wood, the wrapped grip, the ribbons, beads, bones and tooth. No hand on it: the whole grip is painted.", "No fingers on the grip? Every ribbon and bead attached?"),
    (19, "seer-astrolabe", "Celestial astrolabe", 3, "Clean edges", [(E, (490, 322, 628, 522))], W, "ONLY the round golden astrolabe with its rings, the blue light in the middle and the ring at the top. No hand, no smoke round it.", "No fingers? Complete outer ring?"),
    (20, "seer-lantern", "Aura lantern", 3, "Sharpness", [(E, (420, 570, 520, 770)), (E, (1838, 876, 1904, 1024))], W, "ONLY the dark metal lantern with the light-blue flame, hanging straight down from its chain.", "Chain complete?"),
    (21, "man-pauldrons", "Bone pauldrons", 4, "Fit on the man, sharpness", [(E, (1172, 220, 1271, 296))], Q, "ONLY the shoulder armour: layered dark leather plates on both shoulders, the bone and the grey fur on the right one, the straps with the round buckle in front and the hanging strap.", "Both shoulders covered? Straps complete behind too?"),
    (22, "man-bracers", "Bracers, a pair", 4, "Fit on the man, sharpness", [(E, (1409, 216, 1502, 312))], Q, "TWO separate leather bracers with runes and crossed straps, right and left, lying along the forearms of picture 2, open at both ends.", "Two bracers with a gap? Both ends open?"),
    (23, "man-leggings", "Leggings with wrap", 4, "Fit on the man, sharpness", [(E, (1636, 183, 1728, 346))], Q, "ONLY the dark leggings with torn knees and the short torn wrap skirt over them, the legs apart as in picture 2, a clear gap between them.", "Gap between the legs? No feet?"),
    (24, "man-boots", "Heavy boots, a pair", 4, "Fit on the man", [(E, (1739, 226, 1852, 305))], Q, "TWO separate heavy brown leather boots with turned-down cuffs and laces, right and left, standing as the feet of picture 2, open at the top, large enough for this man.", "Two boots with a gap? Openings visible?"),
    (25, "man-war-axe", "War axe", 4, "Sharpness", ["axe"], Q, "ONLY the war axe, upright, the blade to the left: dark steel, wrapped wooden handle. No hand on it.", "No fingers? Whole handle painted?"),
    (26, "man-chest", "Leather chest armour (new, if you like)", 4, "More choice", [(E, (1172, 220, 1271, 296))], Q, "ONLY a sleeveless chest armour of dark leather plates in the style of the shoulder armour in picture 1, from the neck to the hips, with complete arm openings. No belt.", "No sleeves? Arm openings complete?"),
    (27, "man-hair", "Hair for the man (new, if you like)", 4, "More choice", ["man"], Q, "ONLY short, rough dark brown hair for this man, as it sits on his head. The face is left open and shows the magenta background. No ears.", "Can you see magenta where the face would be?"),
]
STEPS = {1: ("The two bodies", "Paint these two first and send them to me. Every other picture is painted on top of them."), 2: ("Hands, faces, hair", ""), 3: ("The Aura Seer's clothes and items", ""), 4: ("The man's armour and weapon", ""),
         5: ("The other four directions", "Not yet. After steps 1 to 4 have worked in one direction, each thing is painted once more in one picture with 4 views: front, side, back right, behind.")}


def crop(name, box):
    a = P.big(Image.open(S.SHEETS / name).convert("RGBA").crop(box), max(1.0, min(4.0, 700 / (box[3] - box[1]))), passes=2)
    return a


def design(parts):
    ims = []
    for q in parts:
        if isinstance(q, tuple):
            ims.append(crop(*q))
        elif q == "axe":
            ims.append(S.axe()[0])
        else:
            f = S.figure("man" and ("female" if q == "woman" else "male"), **(dict(eyes="neutral", brows="brow-neutral") if q == "woman" else {}))
            f = f.crop(f.getchannel("A").getbbox())
            if q == "manface":
                f = f.crop((0, 0, f.width, round(f.height * .34)))
            if q == "manhand":
                f = f.crop((0, round(f.height * .52), round(f.width * .30), round(f.height * .74)))
            ims.append(P.big(f, 2, passes=2) if max(f.size) < 500 else f)
    tall = 900
    ims = [i.convert("RGBA").resize((max(1, round(i.width * tall / i.height)), tall), Image.Resampling.LANCZOS) for i in ims]
    out = Image.new("RGBA", (sum(i.width for i in ims) + 40 * (len(ims) + 1), tall + 80), (*KEY, 255))
    x = 40
    for i in ims:
        out.alpha_composite(i, (x, 40))
        x += i.width + 40
    return out.convert("RGB")


def guide(kind, views):
    ims = []
    for v in views:
        a = Image.open(GUIDES / f"{kind}-{v}.png").convert("RGBA")
        ims.append(a.crop(a.getchannel("A").getbbox()))
    k = 1500 / max(i.height for i in ims) if len(ims) == 1 else 1000 / max(i.height for i in ims)
    ims = [i.resize((round(i.width * k), round(i.height * k)), Image.Resampling.LANCZOS) for i in ims]
    out = Image.new("RGBA", (sum(i.width for i in ims) + 160 * (len(ims) + 1), max(i.height for i in ims) + 200), (*KEY, 255))
    x = 160
    for i in ims:
        out.alpha_composite(i, (x, 100))
        x += i.width + 160
    return out.convert("RGB")


def text(item):
    n, file, title, step, why, parts, second, what, check = item
    body = n <= 2
    one = ("Picture 1 is WHO: the design. Picture 2 is HOW: only the camera, the pose and the proportions. It is a plain guide figure: its simple face, colours and the orange and blue bands must NOT appear (orange is the right side, blue the left)."
           if body else "Picture 1 is the design. Picture 2 is the finished body: it shows the camera, the direction and the size.")
    parts_ = [one, "", "Paint " + what, "", CAMERA.replace("exactly like picture 2", "exactly like picture 2"), STYLE]
    if step in (3, 4) and n not in (18, 19, 20, 25, 27, 17):
        parts_.append(WORN)
    parts_ += [LARGE, PLAIN, "", f"BEFORE YOU FINISH, check: {check} Is there no text anywhere? Paint again what is wrong."]
    return "\n".join(parts_)


def small(im, w=420):
    b = io.BytesIO()
    q = im.convert("RGB")
    q.thumbnail((w, w), Image.Resampling.LANCZOS)
    q.save(b, "JPEG", quality=84)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


if __name__ == "__main__":
    (OUT / "designs").mkdir(parents=True, exist_ok=True)
    (OUT / "texts").mkdir(exist_ok=True)
    for kind, name in (("female", "woman"), ("male", "man")):
        guide(kind, ["SE"]).save(OUT / f"guide-{name}.png")
        guide(kind, ["S", "E", "NE", "N"]).save(OUT / f"guide-{name}-other-directions.png")
    rows, md = [], ["# Paint checklist", "", "Paint 01 and 02 first and send them. Save every picture under its name, as PNG.", ""]
    now = 0
    for item in ITEMS:
        n, file, title, step, why, parts, second, what, check = item
        name = f"{n:02d}-{file}"
        pic = design(parts)
        pic.save(OUT / "designs" / f"{name}-design.png")
        t = text(item)
        (OUT / "texts" / f"{name}.txt").write_text(t)
        if step != now:
            now = step
            rows.append(f'<h2>Step {step}: {STEPS[step][0]}</h2>' + (f"<p>{STEPS[step][1]}</p>" if STEPS[step][1] else ""))
            md += ["", f"## Step {step}: {STEPS[step][0]}", ""] + ([STEPS[step][1], ""] if STEPS[step][1] else []) + ["| Done | Picture | Save as | Fixes |", "|---|---|---|---|"]
        md.append(f"| [ ] | {n:02d} {title} | `{name}.png` | {why} |")
        rows.append(f'''<article><label class="tick"><input type="checkbox" id="c{n}"><span>{n:02d}. {html.escape(title)}</span></label><div class="g"><img src="{small(pic)}" alt="Design of {html.escape(title)}"><div>
<p><b>Save as</b> <code>{name}.png</code><br><b>Fixes</b> {html.escape(why)}<br><b>Picture 1</b> <code>designs/{name}-design.png</code><br><b>Picture 2</b> {html.escape(second)}</p>
<button data-t="{n}">Copy the text</button><details><summary>Read the text</summary><pre id="t{n}">{html.escape(t)}</pre></details></div></div></article>''')
    rows.append(f"<h2>Step 5: {STEPS[5][0]}</h2><p>{STEPS[5][1]}</p>")
    md += ["", f"## Step 5: {STEPS[5][0]}", "", STEPS[5][1], ""]
    (OUT / "checklist.md").write_text("\n".join(md))
    (OUT / "checklist.html").write_text('''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Paint checklist</title><style>
body{font:16px/1.55 system-ui;background:#faf6ee;color:#342a30;max-width:980px;margin:0 auto;padding:24px 16px 80px}h1{margin:0}h2{margin:36px 0 4px}article{background:#fff;border:1px solid #e2d8c8;border-radius:12px;padding:14px 16px;margin:12px 0}article:has(.tick input:checked){opacity:.55}
.tick{display:flex;gap:12px;align-items:center;font-weight:700;font-size:18px;cursor:pointer;min-height:44px}.tick input{width:26px;height:26px;accent-color:#4b3f86}.g{display:grid;grid-template-columns:210px 1fr;gap:16px}.g img{width:100%;border-radius:8px}@media(max-width:560px){.g{grid-template-columns:1fr}}
p{margin:0 0 10px}code{background:#f1eadc;padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}button{font:inherit;font-weight:700;min-height:44px;padding:0 18px;border:0;border-radius:8px;background:#4b3f86;color:#fff;cursor:pointer}button:focus-visible{outline:3px solid #d98e1f}pre{white-space:pre-wrap;background:#f7f2e8;padding:12px;border-radius:8px;font-size:14px}summary{cursor:pointer;margin-top:10px;min-height:32px}
.top{position:sticky;top:0;background:#faf6ee;padding:10px 0;z-index:1}progress{width:100%;height:14px;accent-color:#4b3f86}.rules{background:#fff7dc;border:1px solid #ecd58a;border-radius:12px;padding:12px 16px}ul{margin:6px 0;padding-left:22px}</style>
<h1>Paint checklist</h1><p>25 pictures and 2 extra ones if you like. One direction only: front right, the camera at 35 degrees.</p><div class="top"><b id="n"></b><progress id="p" max="27"></progress></div>
<div class="rules"><b>For every picture</b><ul><li>One thing in one picture, as large as your tool can make it.</li><li>Flat magenta background, no words, no shadow.</li><li>Attach picture 1 and picture 2, then paste the text.</li><li>From picture 03 on, picture 2 is <b>your own finished body</b>. That is what makes everything fit.</li><li>If one comes out wrong, send it anyway: I improve the text.</li></ul></div>'''
        + "".join(rows) + '''<script>const b=[...document.querySelectorAll('.tick input')];function s(){const d=b.filter(x=>x.checked).length;n.textContent=d+' of '+b.length+' painted';p.value=d;try{localStorage.paint=JSON.stringify(b.map(x=>x.checked))}catch(e){}}
try{JSON.parse(localStorage.paint||'[]').forEach((v,i)=>b[i]&&(b[i].checked=v))}catch(e){}b.forEach(x=>x.onchange=s);s();
document.querySelectorAll('button[data-t]').forEach(q=>q.onclick=()=>{const t=document.getElementById('t'+q.dataset.t),d=t.closest('details'),was=d.open;d.open=true;const r=document.createRange();r.selectNodeContents(t);const g=getSelection();g.removeAllRanges();g.addRange(r);let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(!ok&&navigator.clipboard)navigator.clipboard.writeText(t.textContent).catch(()=>{});g.removeAllRanges();d.open=was;q.textContent='Copied';setTimeout(()=>q.textContent='Copy the text',1500)})</script></html>''')
    print("saved", len(ITEMS), "pictures to paint")
