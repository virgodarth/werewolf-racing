import sys; from kit import *; from roles import ROLES; from PIL import ImageDraw, ImageFont
from concurrent.futures import ProcessPoolExecutor
def one(a): return render(ROLES[a[0]], a[1], 512)
if __name__ == '__main__':
    out = sys.argv[1]; ids = list(ROLES); f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 24)
    with ProcessPoolExecutor(8) as e: ims = list(e.map(one, [(i, .2) for i in ids]))
    b = Image.new('RGB', (4 * 480, 2 * 520), '#262a3d'); d = ImageDraw.Draw(b, 'RGBA')
    for k, (i, im) in enumerate(zip(ids, ims)):
        x, y = k % 4 * 480, k // 4 * 520; cx, cy = x + 240, y + 462
        d.polygon([(cx - 190, cy), (cx, cy - 78), (cx + 190, cy), (cx, cy + 50)], fill='#555b6d'); d.ellipse((cx - 86, cy - 20, cx + 86, cy + 18), fill=(8, 8, 20, 130)); b.paste(im, (x - 16, y - 14), im); d.text((x + 14, y + 10), i, font=f, fill='#FFD23F')
    b.save(out)
