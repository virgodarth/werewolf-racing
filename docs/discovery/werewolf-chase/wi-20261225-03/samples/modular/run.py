import sys, pathlib; from kit import *; from roles import ROLES; from PIL import ImageDraw
from concurrent.futures import ProcessPoolExecutor
N = 24
def one(a): render(ROLES[a[0]], a[1] / N, 384).save(f'{a[2]}/{a[0]}-{a[1]:02}.png')
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(10) as e: list(e.map(one, [(i, k, str(out)) for i in ROLES for k in range(N)]))
    b = Image.new('RGB', (8 * 235, 3 * 250), '#4d5468'); d = ImageDraw.Draw(b)
    for r, i in enumerate(('V018', 'V024', 'W078')):
        for k in range(8):
            im = Image.open(out / f'{i}-{k*3:02}.png').resize((250, 250), Image.LANCZOS); d.line((k * 235, r * 250 + 234, k * 235 + 235, r * 250 + 234), fill='#2b2f41', width=2); b.paste(im, (k * 235 - 8, r * 250), im)
    b.save(out / 'cycle.png')
