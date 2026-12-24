// WI-20261223-01 design mockup: the screen décor drawn in code (inline SVG, no image file), injected into the live
// setup, podium and results screens by shoot.mjs. Stage px (1280 x 720); a 4 px pixel grid like the sprites.
// Directions: A Đêm làng (chosen), B Hang đá phố, C Thẻ quà. This is a mockup, not application code.
(() => {
  const T = {
    plate: '#241B5E', night: '#140E38', snow: '#F4F8FF', moon: '#F4EFD8', moonShade: '#D9D2B4', star: '#FFF6D6',
    window: '#F2A54A', tree: '#1E5A36', trunk: '#4A3222', red: '#C42B2B', blue: '#6FC0FF', brass: '#C9A24A', chip: '#8E3B2E',
  };
  const U = 4;
  const r = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;

  // a house: wall, stepped roof with a snow cap, lit windows (FR-192's colour, never #FFD23F)
  function house(x, base, w, h, lit = [0, 1]) {
    let s = r(x, base - h, w, h, T.night);
    const steps = Math.ceil(w / (2 * U));
    for (let i = 0; i < steps; i++) s += r(x - U + i * U, base - h - (i + 1) * U, w + 2 * U - 2 * i * U, U, T.night);
    for (let i = 0; i < steps; i++) s += r(x - U + i * U, base - h - (i + 1) * U - U / 2, U * 1.5, U / 2, T.snow) + r(x + w + U - (i + 1.5) * U, base - h - (i + 1) * U - U / 2, U * 1.5, U / 2, T.snow);
    lit.forEach((k, i) => (s += r(x + U + i * (w - 3 * U), base - h + U * 2, U * 2, U * 2, k ? T.window : '#2E2660')));
    s += r(x + w / 2 - U, base - U * 3, U * 2, U * 3, '#2E2660');
    return s;
  }
  // the communal house (đình): a long low roof with upturned eaves, snow along it, three lit openings
  function dinh(x, base, w) {
    let s = r(x, base - 5 * U, w, 5 * U, T.night) + r(x - 2 * U, base - 8 * U, w + 4 * U, 3 * U, T.night) + r(x - 3 * U, base - 10 * U, U, 2 * U, T.night) + r(x + w + 2 * U, base - 10 * U, U, 2 * U, T.night);
    s += r(x - 2 * U, base - 8.5 * U, w + 4 * U, U / 2, T.snow) + r(x + 2 * U, base - 11 * U, w - 4 * U, 3 * U, T.night) + r(x + 2 * U, base - 11.5 * U, w - 4 * U, U / 2, T.snow);
    for (let i = 0; i < 3; i++) s += r(x + U * 2 + i * ((w - 6 * U) / 2), base - 4 * U, U * 2, U * 2, T.window);
    return s;
  }
  function tree(x, base, tiers = 5) {
    let s = r(x - U, base - 2 * U, 2 * U, 2 * U, T.trunk);
    for (let i = 0; i < tiers; i++) s += r(x - U * (tiers + 1 - i), base - U * (2 + (i + 1) * 3), U * 2 * (tiers + 1 - i), U * 3, T.tree);
    const orn = [T.red, T.snow, T.blue];
    for (let i = 0; i < tiers; i++) s += r(x - U * (tiers - i) + ((i * 5) % 3) * U, base - U * (3 + i * 3), U, U, orn[i % 3]) + r(x + U * (tiers - 1 - i), base - U * (4 + i * 3), U, U, orn[(i + 1) % 3]);
    const ty = base - U * (2 + tiers * 3) - U * 2;
    s += r(x - U / 2, ty - U, U, U * 3, T.star) + r(x - U * 1.5, ty, U * 3, U, T.star);
    return s;
  }
  const moon = (cx, cy, rad) => `<circle cx="${cx}" cy="${cy}" r="${rad * 1.6}" fill="${T.moon}" opacity="0.08"/><circle cx="${cx}" cy="${cy}" r="${rad * 1.25}" fill="${T.moon}" opacity="0.1"/><circle cx="${cx}" cy="${cy}" r="${rad}" fill="${T.moon}"/>` + r(cx - rad * 0.45, cy - rad * 0.3, U * 2, U * 2, T.moonShade) + r(cx + rad * 0.2, cy + rad * 0.25, U * 3, U * 2, T.moonShade) + r(cx - rad * 0.1, cy + rad * 0.5, U, U, T.moonShade);
  const bright = (x, y) => r(x - U / 2, y - U * 3, U, U * 7, T.star) + r(x - U * 3, y, U * 7, U, T.star) + r(x - U * 1.5, y - U * 1.5 + U / 2, U * 3, U * 2, T.star, 'opacity="0.5"');
  const flakes = (x0, y0, w, h, n, seed) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = Math.imul(i + seed, 2654435761) >>> 0;
      s += r(x0 + (a % w), y0 + ((a >>> 11) % h), (a & 7) === 0 ? U : U / 2, (a & 7) === 0 ? U : U / 2, T.snow, 'opacity="0.85"');
    }
    return s;
  };
  // one low village band: the skyline the arena's Christmas Eve sky ends on (moon, bright star, roofs, windows, a tree)
  function village(x0, base, opts = {}) {
    let s = '';
    if (opts.ground !== false) s += r(x0 - 20, base, 1300 - x0, 720 - base, T.night) + r(x0 - 20, base, 1300 - x0, U / 2, T.snow);
    s += house(x0 + 8, base, 36, opts.low ? 16 : 22) + dinh(x0 + 70, base, opts.low ? 72 : 96);
    const t = x0 + (opts.low ? 188 : 212);
    s += tree(t, base, opts.tiers ?? 5);
    s += house(t + 38, base, 40, opts.low ? 18 : 26) + house(t + 106, base, 32, opts.low ? 14 : 20, [1, 1]) + (opts.low ? '' : house(t + 168, base, 36, 24, [0, 1]));
    return s;
  }

  const DIRS = {
    // A Đêm làng: the race's village under the moon, low along the bottom right (podium, results) or inside the setup header
    A: {
      podium: () => moon(1200, 590, 26) + bright(1092, 566) + village(836, 704) + flakes(816, 540, 464, 160, 18, 3),
      results: () => moon(1206, 648, 18) + bright(1120, 640) + village(836, 712, { tiers: 4, low: true }) + flakes(816, 628, 464, 84, 14, 5),
      setup: () => moon(1234, 30, 16) + bright(1180, 16) + village(904, 64, { ground: false, tiers: 3, low: true }) + flakes(880, 4, 400, 56, 12, 9),
    },
    // B Hang đá phố: a big red star lantern on a cord at the top right, a string of small stars, its glow on the greeting
    B: {
      podium: () => lanterns(700, 1268, 0) + bigStar(1196, 118, 44),
      results: () => lanterns(520, 1268, 0) + bigStar(1210, 64, 28),
      setup: () => lanterns(860, 1268, 0, true) + bigStar(1236, 34, 20),
    },
    // C Thẻ quà: the screen wrapped like a present: a ribbon down the right edge, a bow at the top right
    C: {
      podium: () => ribbon(),
      results: () => ribbon(),
      setup: () => ribbon(64),
    },
  };
  function starPath(cx, cy, R, k = 0.45) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? R * k : R;
      d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
    }
    return d + 'Z';
  }
  function bigStar(cx, cy, R) {
    return `<line x1="${cx}" y1="0" x2="${cx}" y2="${cy - R}" stroke="${T.moonShade}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${R * 1.9}" fill="${T.star}" opacity="0.08"/><circle cx="${cx}" cy="${cy}" r="${R * 1.35}" fill="${T.star}" opacity="0.1"/><path d="${starPath(cx, cy, R)}" fill="${T.red}" stroke="${T.star}" stroke-width="3"/><path d="${starPath(cx, cy, R * 0.45)}" fill="${T.star}" opacity="0.9"/>` + r(cx - 2, cy + R * 0.5, 4, R * 0.9, T.brass) + r(cx - 5, cy + R * 1.35, 10, 8, T.red);
  }
  function lanterns(x0, x1, y0, small) {
    let s = `<path d="M${x0} ${y0} Q ${(x0 + x1) / 2} ${y0 + (small ? 40 : 70)} ${x1} ${y0}" fill="none" stroke="${T.moonShade}" stroke-width="2"/>`;
    const n = Math.round((x1 - x0) / 70);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = x0 + t * (x1 - x0);
      const y = y0 + 2 * t * (1 - t) * (small ? 40 : 70) * 2 * 0.5 * 2 * 0.5 + 10;
      s += `<path d="${starPath(x, y, small ? 7 : 10)}" fill="${[T.red, T.window, T.snow][i % 3]}"/>`;
    }
    return s;
  }
  function ribbon(top = 0) {
    return r(1250, top, 18, 720 - top, T.red) + r(1250, top, 3, 720 - top, '#E05A50') + `<path d="M1259 ${top + 40} l-56 -26 l0 52 z M1259 ${top + 40} l-40 44 l22 6 z" fill="${T.red}" stroke="${T.night}" stroke-width="2"/><circle cx="1259" cy="${top + 40}" r="9" fill="#E05A50" stroke="${T.night}" stroke-width="2"/>` + `<line x1="1236" y1="${top + 74}" x2="1176" y2="${top + 100}" stroke="${T.moonShade}" stroke-width="2"/>`;
  }

  // Q-132 wording (design polish of the accepted table) and Q-133 greeting, interface language only
  const WORDS = {
    vi: { setup_title: ['Thiết lập cuộc đua', 'Thiết lập cuộc đua Giáng Sinh'], deal: ['Chia vai', 'Chia vai Giáng Sinh'], podium: ['Bục trao giải', 'Bục trao giải Giáng Sinh'], race_again: ['Đua lại', 'Đua lại mừng Giáng Sinh'], new_race: ['Cuộc đua mới', 'Cuộc đua Giáng Sinh mới'], greeting: 'Giáng Sinh an lành' },
    en: { setup_title: ['Race setup', 'Christmas race setup'], deal: ['Deal the roles', 'Deal the Christmas roles'], podium: ['Podium', 'Christmas podium'], race_again: ['Race again', 'Race again for Christmas'], new_race: ['New race', 'New Christmas race'], greeting: 'Merry Christmas' },
  };

  window.__dress = (screen, dir, lang, words = true) => {
    const root = document.querySelector(`[data-screen=${screen}] .app-stage`);
    root.querySelectorAll('.xm-decor, .xm-greeting').forEach((e) => e.remove());
    const W = WORDS[lang];
    if (words) {
      for (const k of ['setup_title', 'deal', 'podium', 'race_again', 'new_race']) {
        root.querySelectorAll('h1, button').forEach((e) => {
          if (e.textContent.trim() === W[k][0]) e.textContent = W[k][1];
        });
      }
    }
    if (!dir) return;
    const svg = document.createElement('div');
    svg.className = 'xm-decor';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
    svg.innerHTML = `<svg width="1280" height="720" viewBox="0 0 1280 720" shape-rendering="crispEdges" style="display:block">${DIRS[dir][screen]()}</svg>`;
    root.prepend(svg);
    for (const c of root.children) if (c !== svg && getComputedStyle(c).position === 'static') c.style.position = 'relative';
    const g = document.createElement('p');
    g.className = 'xm-greeting';
    g.textContent = W.greeting;
    g.lang = lang;
    const pos = {
      A: { setup: 'top:16px;right:404px', podium: 'top:22px;right:32px', results: 'top:22px;right:32px' },
      B: { setup: 'top:12px;right:72px', podium: 'top:22px;right:112px', results: 'top:22px;right:72px' },
      C: { setup: 'top:76px;right:40px', podium: 'top:96px;right:40px', results: 'top:96px;right:40px' },
    }[dir][screen];
    const look = dir === 'C'
      ? 'background:#FFF6D6;color:#8E3B2E;padding:4px 14px 4px 22px;border-radius:4px 14px 14px 4px;border:2px solid #140E38;transform:rotate(-6deg)'
      : `color:${screen === 'setup' || true ? '#F4EFD8' : '#241B5E'}`;
    g.style.cssText = `position:absolute;${pos};margin:0;z-index:2;font:700 24px/1.15 var(--font-display);letter-spacing:0.01em;white-space:nowrap;${look}`;
    root.append(g);
  };
})();
