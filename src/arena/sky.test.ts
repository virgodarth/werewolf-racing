// WI-20261224-01 AC-FE-03 (FR-310, FR-311, NFR-174, §4g): dusk and night by the camera's course position, at 0.10 a second.
import { describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Role } from '../engine';
import { normalTheme, themeById } from '../styles/themes';
import { hex } from '../styles/scene';
import { courseK } from './camera';
import { COLOR } from './scenery-draw';
import { FULL, mix, nightStart, nightTrack, SkyTint, tintTarget, wash } from './sky';

const NY = themeById('newyear')!;
const CLOCKS = [30, 60, 90, 120, 180, 300, 600];

describe('the tint target', () => {
  it('night starts at 28% on the 30 s clock and at 40% on every other clock, and is full at 60%', () => {
    expect(CLOCKS.map(nightStart)).toEqual([0.28, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4]);
    for (const c of CLOCKS) {
      expect(tintTarget(nightStart(c), c, true).night).toBe(0);
      expect(tintTarget((nightStart(c) + 0.6) / 2, c, true).night).toBeCloseTo(0.5, 9);
      for (const x of [0.6, 0.9, 1, 1.05]) expect(tintTarget(x, c, true).night).toBeCloseTo(1, 9);
      for (let x = -0.1; x < 1.1; x += 0.01) expect(tintTarget(x, c, false).night).toBe(0);
    }
  });

  it('dusk rises from 0 at the start line to 0.40 at 20% of the course and stays there', () => {
    expect([-0.02, 0, 0.05, 0.1, 0.2, 0.6, 1].map((x) => tintTarget(x, 60, false).dusk)).toEqual([0, 0, 0.1, 0.2, 0.4, 0.4, 0.4]);
  });
});

describe('the drawn tint', () => {
  /** Every drawn alpha: dusk and night on the far layer, both together, the scene and the track. */
  const alphas = (s: { dusk: number; night: number }) => {
    const d = s.dusk * (1 - s.night);
    const n = FULL.far * s.night;
    return [d, n, 1 - (1 - d) * (1 - n), FULL.scene * s.night, FULL.track * s.night];
  };
  it('NFR-174: no alpha moves faster than 0.10 a second, camera jumps included', () => {
    for (const hz of [30, 60, 120]) {
      const t = new SkyTint();
      t.step(1000 / hz, tintTarget(0, 60, true));
      let before = alphas(t);
      // the camera jumps every 2.3 s: runners far ahead and far behind, and back to the start line
      const jumps = [0.7, 0.05, 0.45, 0.02, 1, 0.3, 0, 0.55, 0.15, 0.9, 0];
      for (let f = 0; f < jumps.length * 2.3 * hz; f++) {
        t.step(1000 / hz, tintTarget(jumps[Math.floor(f / (2.3 * hz))]!, 60, true));
        const now = alphas(t);
        now.forEach((a, i) => expect(Math.abs(a - before[i]!) * hz, `alpha ${i}, frame ${f}`).toBeLessThanOrEqual(0.1 + 1e-9));
        before = now;
      }
    }
  });

  it('still scenery takes the target at once; so does the first step after a reset', () => {
    const t = new SkyTint();
    t.step(16, tintTarget(0, 60, true));
    expect({ ...t.step(Infinity, tintTarget(0.8, 60, true)) }).toMatchObject({ dusk: 0.4, night: 1 });
    t.reset();
    expect({ ...t.step(16, tintTarget(0, 60, true)) }).toMatchObject({ dusk: 0, night: 0 });
  });

  it('AC-FE-03: full night by 60.5% of the course on all seven clocks, with the game`s own pacing and the camera on the leader', () => {
    const DT = 1000 / 30;
    for (const clock of CLOCKS) {
      for (let seed = 1; seed <= (clock <= 60 ? 12 : 2); seed++) {
        const game = createGame(roster.roles as Role[]);
        game.confirmSetup({ names: Array.from({ length: seed % 2 ? 20 : 2 }, (_, i) => `n${i}`), clockSeconds: clock, seed });
        game.revealDone();
        game.startRace(0);
        const t = new SkyTint();
        let full = 2;
        for (let now = 0; full > 1; now += DT) {
          game.advance(now);
          const s = game.snapshot();
          const lead = Math.min(1, s.positions[s.top10[0]!]!);
          if (t.step(DT, tintTarget(lead, clock, true)).night === 1) full = lead;
          if (lead >= 1) break;
        }
        expect(full, `${clock} s, seed ${seed}`).toBeLessThanOrEqual(0.605);
      }
    }
    expect(courseK(180)).toBe(1);
  }, 60_000);
});

describe('the washes and the track', () => {
  const apply = (c: number, w: { mul: number; add: number }) => [16, 8, 0].map((sh) => (((c >> sh) & 255) * ((w.mul >> sh) & 255)) / 255 + ((w.add >> sh) & 255));
  it('texture × mul + add is dusk, then night, laid over the picture', () => {
    const [rose, navy] = [hex(NY.ornament!.dusk), hex(NY.suite!.night)];
    for (const c of [0, 0xffffff, 0xf2a54a, 0x336699])
      for (const [d, n] of [[0, 0], [0.4, 0], [0.2, 0.33], [0, 0.65]] as const) {
        const want = mix(mix(c, rose, d), navy, n);
        apply(c, wash({ mul: 0, add: 0 }, rose, d, navy, n)).forEach((v, i) => expect(Math.abs(v - ((want >> (16 - 8 * i)) & 255))).toBeLessThanOrEqual(2));
      }
    expect(wash({ mul: 1, add: 1 }, rose, 0, navy, 0)).toEqual({ mul: 0xffffff, add: 0 });
  });

  it('the track mixes to 0.40 with one weight; the rim is the night rim from the start line on; no suite, no ink', () => {
    const at0 = nightTrack(NY, 0)!;
    expect(at0).toMatchObject({ road: hex(NY.colors.road), laneLine: hex(NY.colors.laneLine), dash: COLOR.white, kerb: hex(NY.ornament!.outline), muted: hex(NY.suite!.nightRim) });
    const at1 = nightTrack(NY, 1)!;
    expect(at1.road).toBe(mix(hex(NY.colors.road), hex(NY.suite!.night), 0.4));
    expect(at1.dash).toBe(mix(0xffffff, hex(NY.suite!.night), 0.4));
    expect(nightTrack(normalTheme(), 1)).toBeNull();
  });
});
