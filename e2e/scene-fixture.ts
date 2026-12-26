// WI-20261225-03 AC-FE-07: plain test pieces for the slanted road's scene, painted in the page and served in place of
// public/art/themes/normal/scene/*.webp, so the scene's checks need no artwork. Each repeats along the slope (road-scene.ts); the road and its
// fog are clear over the far kerb.
import type { Page } from '@playwright/test';

export const SCENE_FILE = /\/art\/themes\/normal\/scene\/([a-z0-9-]+)\.webp$/;
const PIECES = ['road', 'bridge', 'arch-start', 'arch-finish', 'fog-road', 'fog-near', ...[1, 2, 3, 4, 5].flatMap((n) => [`s${n}-far`, `s${n}-near`])];
let made: Record<string, Buffer> | null = null;

/** Serves the test pieces; `only` limits which of them exist. The near pieces are magenta right up to their top edge. */
export async function routeScene(page: Page, only: (piece: string) => boolean = () => true): Promise<void> {
  made ??= Object.fromEntries(
    Object.entries(
      await page.evaluate((pieces) => {
        const paint = (piece: string): string => {
          const lone = /bridge|arch/.test(piece);
          const [w, h] = lone ? [300, 210] : piece.endsWith('far') ? [450, 420] : piece.endsWith('near') ? [450, 330] : [450, 820];
          const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
          const g = c.getContext('2d')!;
          const d = g.createImageData(w, h);
          const hue = piece.startsWith('s') ? Number(piece[1]) : 0;
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              const q = y - 0.1 * x; // height down the slope
              const wave = [1, 2, 3, 5].reduce((a, f) => a + 7 * Math.sin((2 * Math.PI * f * x) / w + f * f), 0) + 12 * Math.sin(q / 14);
              const lamp = piece.endsWith('far') && Math.hypot((x % 150) - 75, q - h + 110) < 14;
              const rgb = piece.endsWith('near') ? [220, 0, 220] : lamp ? [250, 170, 70] : lone ? [120, 80, 40] : piece.startsWith('fog') ? [190, 200, 220] : [50 + wave, 55 + wave + 6 * hue, 75 + wave + (hue % 2) * 14];
              d.data.set([...rgb, (piece === 'road' || piece === 'fog-road') && q < h - 0.1 * w - 513 * 1.5 ? 0 : piece.startsWith('fog') ? (piece === 'fog-near' ? 20 : 120) : 255], (y * w + x) * 4);
            }
          g.putImageData(d, 0, 0);
          return c.toDataURL('image/png').split(',')[1]!;
        };
        return Object.fromEntries(pieces.map((p) => [p, paint(p)]));
      }, PIECES),
    ).map(([k, v]) => [k, Buffer.from(v, 'base64')]),
  );
  const files = made;
  await page.route(SCENE_FILE, (r) => {
    const piece = SCENE_FILE.exec(new URL(r.request().url()).pathname)![1]!;
    return only(piece) && files[piece] ? r.fulfill({ status: 200, contentType: 'image/png', body: files[piece] }) : r.fulfill({ status: 404, body: '' });
  });
}
