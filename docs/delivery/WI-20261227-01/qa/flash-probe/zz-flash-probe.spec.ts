// Scratch, never committed. SIDE=base|head OUT=<dir>. Same stepping as tet-flash.spec.ts scanRace.
import { test, type Page } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { SUITE_KEYS } from '../src/styles/themes';
import { flashScanner } from './zz-flash-scan';
import { FRAME, go, openRace } from './tet-helpers';

test.use({ viewport: { width: 1280, height: 720 }, actionTimeout: 20_000 });
const OUT = process.env.OUT!, SIDE = process.env.SIDE!;
const OFF = `&off=${SUITE_KEYS.join(',')}`;

/** The whole race, or up to frame `stop` (then also the picture, the mask of pixels over 3 flashes and what is drawn). */
const scan = (page: Page, stop: number | null, win: number, kind: string) =>
  page.evaluate(
    async ({ src, stop, win, kind, FRAME }) => {
      const T = window.__arenaTest!;
      const scanner = (0, eval)(`(${src})`)();
      const canvas = document.querySelector('#arena canvas') as HTMLCanvasElement;
      const g = new OffscreenCanvas(1280, 720).getContext('2d', { willReadFrequently: true })!;
      const track: unknown[] = [];
      let tr: any = null;
      for (let f = 0; f < 6_000 && T.race().state !== 'WINNER_CELEBRATION'; f++) {
        window.__steps.step(FRAME);
        g.drawImage(canvas, 0, 0, 1280, 720);
        scanner.push(g.getImageData(0, 0, 1280, 720).data);
        tr = T.trace();
        track.push([tr.leaderPos, tr.view.center, tr.view.span, tr.view.at ?? 0.4]);
        if (f === stop) break;
        if (f % 4 === 0) await window.__steps.turn();
      }
      const r = scanner.result();
      if (stop === null) return { r, track };
      const [x, y] = r.wins[win];
      const mask = scanner.mask(kind) as Uint8Array;
      const inWin = tr.shown.filter((s: any) => s.x > x - 15 && s.x < x + 341 + 15 && s.footY > y && s.footY - 60 < y + 256);
      // mask pixels under a runner's box now, and by band of the stage
      let total = 0, onRunner = 0;
      const rows: Record<string, number> = {};
      for (let py = y; py < y + 256; py++)
        for (let px = x; px < x + 341; px++)
          if (mask[py * 1280 + px]) {
            total++;
            if (inWin.some((s: any) => Math.abs(px - s.x) <= 15 && py <= s.footY && py >= s.footY - 60)) onRunner++;
            const b = `y${Math.floor(py / 32) * 32}`;
            rows[b] = (rows[b] ?? 0) + 1;
          }
      const pic = g.getImageData(0, 0, 1280, 720);
      const out = document.createElement('canvas');
      out.width = 1280; out.height = 1440;
      const o = out.getContext('2d')!;
      o.putImageData(pic, 0, 0);
      for (let i = 0; i < mask.length; i++) if (mask[i]) (pic.data[i * 4] = 255), (pic.data[i * 4 + 1] = 0), (pic.data[i * 4 + 2] = 255);
      o.putImageData(pic, 0, 720);
      o.strokeStyle = '#00ffff'; o.lineWidth = 3;
      o.strokeRect(x, y, 341, 256); o.strokeRect(x, y + 720, 341, 256);
      const { props, ...suite } = tr.suite;
      return { png: out.toDataURL('image/png').split(',')[1], share: total / (341 * 256), onRunner: onRunner / Math.max(1, total), rows, runners: inWin.length, leaderPos: tr.leaderPos, at: tr.view.at ?? 0.4, suite, props: props.map((p: any) => p.kind), track: track.slice(-60) };
    },
    { src: flashScanner.toString(), stop, win, kind, FRAME },
  ) as Promise<any>;

for (const [seed, night] of [[1, 0], [2, 1], [3, 1]] as const)
  test(`probe ${SIDE} seed ${seed}`, async ({ page }) => {
    test.setTimeout(1_200_000);
    const start = async (extra: string) => {
      await openRace(page, `&n=200&seed=${seed}&clock=30&night=${night}${extra}`);
      await go(page);
    };
    const run = async (extra: string) => { await start(extra); return scan(page, null, 0, ''); };
    const on = await run(''), off = await run(OFF);
    writeFileSync(`${OUT}/${SIDE}-${seed}.json`, JSON.stringify({ on: on.r, off: off.r, track: on.track }));
    const added = on.r.most.flatMap((m: number, w: number) => (m > 3 && off.r.most[w] <= 3 ? [w] : []));
    for (const w of added.slice(0, 3)) {
      const kind = on.r.peak.red[w] > on.r.peak.general[w] ? 'red' : 'general';
      for (const [name, extra, r] of [['on', '', on.r], ['off', OFF, off.r]] as const) {
        await start(extra);
        const { png, ...d } = await scan(page, r.peakAt[kind][w], w, kind);
        writeFileSync(`${OUT}/${SIDE}-${seed}-w${w}-${name}.png`, Buffer.from(png, 'base64'));
        writeFileSync(`${OUT}/${SIDE}-${seed}-w${w}-${name}.json`, JSON.stringify({ kind, frame: r.peakAt[kind][w], ...d }));
      }
    }
  });
