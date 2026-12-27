import sys, pathlib; from kit import *; from PIL import ImageDraw, ImageFont
from concurrent.futures import ProcessPoolExecutor
src, out, M = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3]); N, FPS, SEC = 24, 30, 6
ORDER = ['V018', 'W078', 'I144', 'V024', 'I135', 'V001', 'W077', 'I138']; SZ = 250
def frame(t):
    bg = Image.open(M / 'docs/discovery/werewolf-chase/wi-20261225-03/reference/race-background.webp').convert('RGB').resize((1920, 1080), Image.LANCZOS); d = ImageDraw.Draw(bg, 'RGBA'); s = t / FPS
    for k, i in sorted(enumerate(ORDER), key=lambda q: q[0] % 4):
        row = k % 4; x = (k * 262 + (k // 4) * 120 + s * 2150 / SEC) % 2150 - 120; y = 330 + row * 158 + x * .098; f = int((s / .56 + k * .13) * N) % N
        im = Image.open(src / f'{i}-{f:02}.png').resize((SZ, SZ), Image.LANCZOS); d.ellipse((x - 48, y - 11, x + 48, y + 13), fill=(6, 8, 18, 140)); bg.paste(im, (int(x - SZ * .5), int(y - SZ * .938)), im)
    bg.save(out / f'{t:03}.jpg', quality=93)
if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(8) as e: list(e.map(frame, range(FPS * SEC)))
    ref = Image.open(M / 'docs/discovery/werewolf-chase/wi-20261225-03/reference/style-rotation.webp').convert('RGB'); f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 26)
    b = Image.new('RGB', (5 * 384, 960), '#262a3d'); d = ImageDraw.Draw(b, 'RGBA'); d.text((14, 8), 'Your sample', font=f, fill='#FFD23F'); d.text((14, 470), 'New, built from shared parts, ready to run', font=f, fill='#FFD23F')
    for k, (i, y) in enumerate(zip(('I144', 'W078', 'V018', 'I135', 'V024'), (98, 215, 330, 445, 558))):
        b.paste(ref.crop((988, y, 1086, y + 108)).resize((370, 408), Image.LANCZOS), (k * 384 + 7, 50)); cx = k * 384 + 192
        d.polygon([(cx - 165, 885), (cx, 822), (cx + 165, 885), (cx, 930)], fill='#5a6072'); d.ellipse((cx - 70, 872, cx + 70, 900), fill=(8, 8, 20, 130)); im = Image.open(src / f'{i}-05.png').resize((430, 430), Image.LANCZOS); b.paste(im, (cx - 212, 482), im)
    b.save(M / 'docs/delivery/WI-20261225-03/review/modular-compare.png')
