// WI-20261211-01 design board (a mock, not application code). Draws direction A "Đường làng" (and B, C for comparison)
// over seeded engine positions from WI-05's race-data.js (seed 20261210, 60 s clock). Frames 0.06, 0.5, 0.9 and the
// finish exist; scenes at 30%, 40%, 50% and 70% shift the 0.5 frame by a constant so the followed runner sits there.
(async () => {
  // measure tags with the real faces, not the fallback (widths differ)
  await Promise.all(['600 15px "Be Vietnam Pro"', '400 15px "Be Vietnam Pro"', '800 20px "Barlow Condensed"', '600 20px "Barlow Condensed"'].map((f) => document.fonts.load(f, 'Aaữ')));
  const P = new URLSearchParams(location.search);
  const VIEW = P.get('view') || 'race';
  const LANG = P.get('lang') === 'en' ? 'en' : 'vi';
  const DIR = P.get('dir') || 'A';
  const stage = document.getElementById('stage');
  document.documentElement.lang = LANG;
  const fit = () => { stage.style.transform = `scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`; };
  fit();

  const T = {
    vi: { time_left: 'Thời gian còn lại', st_ready: 'Sẵn sàng', st_racing: 'Đang diễn ra', st_finishing: 'Đang về đích', finished_n: 'Đã về đích {n} / {N}', top10: 'Top 10', start_title: 'Vạch xuất phát', participants: '{n} người tham gia', start_line: 'Xuất phát', finish_line: 'Đích', follow: 'Theo dõi dẫn đầu', find_label: 'Tìm người chơi', find_many: '{k} người khớp. Chọn một:', find_none: 'Không tìm thấy “{q}”', following: 'Đang theo dõi {n}', finished_as: 'Về đích thứ {k} · {t} giây', dnf: 'Chưa về đích', stop: 'Dừng đua', start: 'Bắt đầu đua', new_race: 'Cuộc đua mới', runner: 'Người chạy {n}', rank: 'Hạng {r}', location: 'Vị trí', halfway: 'Nửa đường', winner: 'Người thắng · Về đích sau {t} giây', leader_sr: 'Dẫn đầu: người chạy {n}, {p}%', arch_start: 'XUẤT PHÁT', arch_finish: 'ĐÍCH', reduced: 'Giảm chuyển động: bật' },
    en: { time_left: 'Time left', st_ready: 'Ready', st_racing: 'In progress', st_finishing: 'Finishing', finished_n: 'Finished {n} / {N}', top10: 'Top 10', start_title: 'On the start line', participants: '{n} participants', start_line: 'Start', finish_line: 'Finish', follow: 'Follow the leader', find_label: 'Find a participant', find_many: '{k} runners match. Pick one:', find_none: 'No runner named “{q}”', following: 'Following {n}', finished_as: 'Finished {k}{o} · {t} s', dnf: 'Did not finish', stop: 'Stop race', start: 'Start the race', new_race: 'New race', runner: 'Runner {n}', rank: 'Rank {r}', location: 'Location', halfway: 'Halfway', winner: 'Winner · Finished in {t} s', leader_sr: 'Leader: runner {n}, {p}%', arch_start: 'START', arch_finish: 'FINISH', reduced: 'Reduced motion: on' },
  };
  const ord = (k) => (k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th');
  const t = (k, v = {}, lang = LANG) => T[lang][k].replace(/\{(\w+)\}/g, (m, x) => (x in v ? v[x] : m));
  const PLACES = [
    { vi: 'Quảng trường làng', en: 'Village square' }, { vi: 'Cánh đồng lúa', en: 'Rice fields' }, { vi: 'Bờ sông', en: 'Riverside' },
    { vi: 'Rừng tre', en: 'Bamboo grove' }, { vi: 'Lễ hội đèn lồng', en: 'Lantern festival' },
  ];
  const ICON = {
    crown: '<svg viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M1 4l3 3 3-5 3 5 3-3-1 8H2z"/></svg>',
    tri: '<svg viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M7 1l6 12H1z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    follow: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
  };
  const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.append(e); return e; };
  const cut18 = (s) => { const a = Array.from(s); return a.length > 18 ? a.slice(0, 18).join('').trimEnd() + '…' : s; };
  const hash = (i) => { let h = Math.imul(i | 0, 2654435761) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1274126177) >>> 0; return (h % 1000) / 1000; };
  const lerp = (a, b, w) => { const p = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * w).toString(16).padStart(2, '0')).join(''); };

  // ---- setting by course position (FR-90, FR-91, FR-98) ------------------------------------------------------------
  const BLEND = 0.04;
  /** The two settings around position c and the weight of the second: a pure function of c. */
  function blendAt(c) {
    for (const b of [0.2, 0.4, 0.6, 0.8]) if (Math.abs(c - b) < BLEND / 2) { const w = (c - (b - BLEND / 2)) / BLEND; const s = w * w * (3 - 2 * w); return { a: Math.round(b / 0.2) - 1, b: Math.round(b / 0.2), w: s }; }
    const s = Math.max(0, Math.min(4, Math.floor(c / 0.2))); return { a: s, b: s, w: 0 };
  }
  /** Header label, forward travel: switches 0.5% past the boundary (FR-98). */
  const labelAt = (c) => Math.max(0, Math.min(4, Math.floor((c - 0.005) / 0.2)));

  if (VIEW === 'dirs') return dirsSheet();
  if (VIEW === 'bands') return bandsSheet();
  if (VIEW === 'parts') return partsSheet();

  // ---- scene --------------------------------------------------------------------------------------------------------
  const SCENES = {
    s1: { state: 'ready', frame: 'lead0.06', at: 0, follow: null, clock: '1:00' },
    s2: { state: 'racing', frame: 'lead0.5', at: 0.30, follow: 15, clock: '0:44' },
    s3: { state: 'racing', frame: 'lead0.5', at: 0.50, follow: 2, clock: '0:36' },
    s4: { state: 'racing', frame: 'lead0.5', at: 0.70, follow: 'leader', reduced: true, clock: '0:27' },
    s5: { state: 'finishing', frame: 'finish', follow: 'leader', clock: '0:38' },
    fs: { state: 'final', frame: 'lead0.9', follow: 'leader', clock: '0:09' },
    blend: { state: 'racing', frame: 'lead0.5', at: 0.40, follow: 'leader', find: 'Trần', clock: '0:40' },
  };
  const SC = SCENES[P.get('scene') || 's3'];
  // 2026-12-16 amendment: a role line under the name (roles=1); worst=1 deals the longest role names first, in tag order
  const ROLES = P.get('roles') === '1', WORST = P.get('worst') === '1', ROLECAP = +(P.get('rolecap') || 1e9); // rolecap=k: role line on key tags and ranks 1..k only (Q-64 fallback)
  const RN = window.ROLE_NAMES, LI = LANG === 'vi' ? 0 : 1;
  const longest = Object.values(RN).map((v) => v[LI]).sort((a, b) => Array.from(b).length - Array.from(a).length);
  const REDUCED = !!SC.reduced || P.get('reduced') === '1';
  const R = window.RACE['200'], NAMES = window.SAMPLE_NAMES, N = 200;
  const F0 = R.frames[SC.frame];
  const ranked = [...F0.positions.keys()].sort((a, b) => F0.positions[b] - F0.positions[a]);
  const PRE = SC.state === 'ready';
  const leader = PRE ? null : ranked[0];
  const FOL = SC.follow === null ? null : SC.follow === 'leader' ? leader : ranked[SC.follow - 1];
  const FOUND = typeof SC.follow === 'number' ? FOL : null; // a found runner is drawn at 1.0x (row 33)
  let pos = F0.positions.slice();
  if (PRE) pos = pos.map(() => 0);
  else if (SC.at !== undefined) { const d = SC.at - pos[FOL]; pos = pos.map((p) => p + d); }
  const num = (lane) => lane + 1; // FR-104: runner number = lane + 1
  const name = (lane) => NAMES[lane];
  const rankOf = (lane) => ranked.indexOf(lane) + 1;
  const winner = SC.state === 'finishing' ? F0.winner : null;

  // camera (built: focus 40%, span 5% to 15% fitted to the top 10 and the followed runner; follow to the line)
  const camLane = FOL ?? 0;
  const center = PRE ? 0 : Math.min(1, pos[camLane]);
  const cands = PRE ? [] : [...new Set([...ranked.slice(0, 10), camLane])];
  const behind = Math.max(0, ...cands.map((l) => center - Math.min(1, pos[l]))), ahead = Math.max(0, ...cands.map((l) => Math.min(1, pos[l]) - center));
  const span = Math.min(0.15, Math.max(0.05, behind / 0.37, ahead / 0.57));
  const W = 1920, RH = 912, PX = 4;
  const wx = (p) => 0.4 * W + ((p - center) / span) * W;

  // ---- top bar ------------------------------------------------------------------------------------------------------
  const top = el('header', 'top', stage);
  el('div', 'brand', top, 'MA SÓI RACE');
  el('div', 'tl', top, t('time_left'));
  const clk = el('div', 'clock', top, SC.clock); clk.setAttribute('role', 'timer'); if (SC.state === 'final') { clk.style.visibility = 'hidden'; top.querySelector('.tl').style.visibility = 'hidden'; } // built: the FinalStretch panel holds the clock
  el('div', 'chip', top, t(PRE ? 'st_ready' : SC.state === 'finishing' ? 'st_finishing' : 'st_racing'));
  if (winner) el('div', 'chip', top, t('finished_n', { n: 1, N }));
  const locIdx = labelAt(center);
  const loc = el('div', 'loc', top); loc.innerHTML = ICON.pin; el('span', 'srx', loc, t('location') + ': ');
  const ln = el('span', 'locname', loc, PLACES[locIdx][LANG]);
  if (DIR === 'C') loc.style.display = 'none';
  el('div', 'sp', top);
  if (DIR === 'C') { const f = el('button', 'btn icon', top); f.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/></svg>'; f.setAttribute('aria-label', t('find_label')); }
  if (PRE) { const s = el('button', 'btn', top, t('start')); s.setAttribute('aria-pressed', 'true'); el('button', 'btn', top, t('new_race')); }
  else if (!winner) { const s = el('button', 'btn', top); s.innerHTML = ICON.stop + `<span>${t('stop')}</span>`; }
  el('button', 'btn', top, LANG === 'vi' ? 'VI' : 'EN').setAttribute('aria-pressed', 'false');
  for (const k of ['sound', 'full']) { const b = el('button', 'btn icon', top); b.innerHTML = ICON[k]; b.setAttribute('aria-label', k); }

  // ---- race area ----------------------------------------------------------------------------------------------------
  const race = el('main', 'race', stage);
  const cv = el('canvas', '', race); cv.width = W / PX; cv.height = RH / PX; cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d');
  // Amendment 2 (2026-12-16): band=base|o1|o2|o3 sets the row pitches; the track bottom (y 928) and the foreground stay,
  // the band shrinks from the top, and the height it gives up goes one third to the sky, two thirds to the strip.
  const BAND = P.get('band') || 'base';
  const PIT = { base: [125, 125, 125, 125], o1: [101, 101, 101, 101], o2: [78, 78, 78, 78], o3: [80, 94, 108, 122] }[BAND];
  const BAND_H = 84 + PIT.reduce((a, b) => a + b, 0) + 48; // 84 px above row 0's baseline, 48 below row 4's (built margins)
  const GIVE = 632 - BAND_H;
  const CW = cv.width, SKY = Math.round((96 + GIVE / 3) / PX), TT = Math.round((856 - BAND_H) / PX), TE = 214, CH = cv.height;
  const R_ = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let scroll = (center / span) * W - 0.4 * W; // world x of the area's left edge, screen px
  if (REDUCED) scroll = Math.floor(scroll / 96) * 96; // built: stepped by 64 stage px
  const scrollSc = scroll / PX;
  const offOf = (k) => (REDUCED ? 0 : scrollSc * k); // layer offset; 0 under reduced motion (built)
  const worldAtCol = (x) => center + ((x * PX - 0.4 * W) / W) * span;
  const sceneryOf = (s) => (DIR === 'A' ? s : 'g');

  // Settings. far = parallax 0.15, strip = 0.3, near (tall props beyond the fence) = 0.5, fence/track/fore = 1.0.
  const ST = {
    g: { sky: ['#FFD9B0', '#FFD9B0', '#FFD9B0'], ground: '#6DBE8B', fence: '#8A5A3A',
      far(o) { for (let x = -60; x < CW + 60; x++) { const u = x + o; const h = 6 + Math.round(4 * Math.sin(u / 9) + 2 * Math.sin(u / 4.3)); R_('#D99A74', x, SKY - h - 3, 1, h + 3); R_('#E7A46B', x, SKY - h + 3, 1, h - 3 > 0 ? h - 3 : 0); } },
      strip(o) { R_(this.ground, 0, SKY, CW, TT - SKY); for (let x = 0; x < CW; x++) { const u = Math.floor(x + o); R_('#3F7F56', x, SKY, 1, 2 + (u % 3)); } for (let i = Math.floor(o / 80) - 1; i * 80 - o < CW; i++) { const x = i * 80 - o + 20; R_('#F3D9B8', x, SKY + 4, 6, 4); R_('#A8524A', x - 1, SKY + 2, 8, 2); } },
      near(o) { for (let i = Math.floor(o / 40) - 1; i * 40 - o < CW + 10; i++) { const x = i * 40 - o; circ(x, TT - 11, 5, '#4F9A68'); R_('#7A4D2F', x, TT - 7, 1, 4); } },
      fenceDraw: woodFence, fore: '#6DBE8B',
    },
    0: { sky: ['#FFC9A0', '#FFD3AA', '#FFDDB6'], ground: '#E2BE8C', fence: '#B5654F',
      far(o) { for (let x = -60; x < CW + 60; x++) { const u = x + o; const h = 5 + Math.round(3 * Math.sin(u / 11)); R_('#E6B08F', x, SKY - h, 1, h); } for (let i = Math.floor(o / 120) - 1; i * 120 - o < CW + 40; i++) { const x = i * 120 - o + 40; R_('#C98A70', x, SKY - 10, 22, 10); R_('#B0705E', x - 4, SKY - 12, 30, 2); R_('#B0705E', x - 6, SKY - 13, 3, 2); R_('#B0705E', x + 27, SKY - 13, 3, 2); } },
      strip(o) { R_(this.ground, 0, SKY, CW, TT - SKY); for (let i = Math.floor(o / 44) - 1; i * 44 - o < CW + 40; i++) { const x = i * 44 - o; const w = 28 + Math.round(hash(i) * 8); R_('#F3D9B8', x, SKY + 10, w, 14); R_('#A8524A', x - 3, SKY + 4, w + 6, 6); R_('#8E4540', x - 3, SKY + 4, w + 6, 1); R_('#7A4D2F', x + 4, SKY + 16, 4, 8); for (let k = 0; k < w; k += 2) R_(k % 4 ? '#FFF1E0' : '#C0503F', x + 10 + k * 0.5, SKY + 14, 1, 3); R_('#6E9FC0', x + w - 9, SKY + 13, 4, 3); } },
      near(o) { for (let i = Math.floor(o / 210) - 1; i * 210 - o < CW + 40; i++) { const x = i * 210 - o + 120; R_('#7A4D2F', x - 2, TT - 26, 4, 22); circ(x, TT - 32, 13, '#3F7F56'); circ(x - 6, TT - 35, 8, '#4F9C6E'); circ(x + 7, TT - 30, 7, '#4F9C6E'); } },
      detail(o) { for (let i = Math.floor(o / 300) - 1; i * 300 - o < CW + 20; i++) { const x = i * 300 - o + 70; [['#3A6EA5', 0], ['#C0503F', 5], ['#3F7F56', 10]].forEach(([c, dx], k) => { const bx = x + dx; R_('#2A2233', bx, TT - 13, 2, 1); R_('#E0A87A', bx, TT - 12, 2, 2); R_(c, bx - 1, TT - 10, 4, 4); if (k !== 1 && !REDUCED) R_('#E0A87A', bx + 3, TT - 13, 1, 3); else R_('#E0A87A', bx + 3, TT - 9, 1, 2); }); } },
      fenceDraw: brickWall, fore: '#7FC08F',
    },
    1: { sky: ['#B8DCE8', '#C6E3EC', '#D6ECEE'], ground: '#9CCB5B', fence: '#B08850',
      far(o) { for (let x = -60; x < CW + 60; x++) { const u = x + o; const h1 = 10 + Math.round(5 * Math.sin(u / 23) + 3 * Math.sin(u / 7)); R_('#A9C9B8', x, SKY - h1 + 2, 1, h1); const h2 = 6 + Math.round(3 * Math.sin(u / 13 + 2)); R_('#86AE9E', x, SKY - h2 + 2, 1, h2); } },
      strip(o) { R_(this.ground, 0, SKY, CW, TT - SKY); for (let y = SKY + 2; y < TT; y += 2) for (let x = (y / 2) % 2; x < CW; x += 3) if (hash(Math.floor(x + o) * 31 + y) > 0.55) R_('#86B84A', x, y, 1, 1); for (const y of [SKY + 7, SKY + 17, SKY + 27]) R_('#B8A26A', 0, y, CW, 1); R_('#6FA8C8', 0, SKY + 11, CW, 2); for (let x = 0; x < CW; x += 7) if (hash(Math.floor(x + o)) > 0.6) R_('#A8D0E0', x, SKY + 11, 2, 1); for (let i = Math.floor(o / 260) - 1; i * 260 - o < CW + 20; i++) { const x = i * 260 - o + 150; ring(x, SKY + 8, 6, '#7A4D2F'); R_('#7A4D2F', x - 6, SKY + 8, 13, 1); R_('#7A4D2F', x, SKY + 2, 1, 13); } },
      near(o) { for (let i = Math.floor(o / 180) - 1; i * 180 - o < CW + 20; i++) { const x = i * 180 - o + 60; R_('#8A6A48', x, TT - 34, 1, 32); for (const [dx, dy] of [[-4, 1], [-2, 0], [2, 0], [4, 1], [-5, 2], [5, 2]]) R_('#4F9C6E', x + dx, TT - 35 + dy, 2, 1); R_('#4F9C6E', x - 1, TT - 36, 3, 2); } },
      detail(o) { for (let i = Math.floor(o / 300) - 1; i * 300 - o < CW + 20; i++) { const x = i * 300 - o + 100; if (REDUCED) { R_('#FFFFFF', x, SKY + 18, 4, 3); R_('#FFFFFF', x + 3, SKY + 14, 1, 4); R_('#FFFFFF', x + 3, SKY + 14, 2, 1); R_('#E8A23A', x + 5, SKY + 14, 2, 1); R_('#2A2233', x + 1, SKY + 21, 1, 3); R_('#2A2233', x + 2, SKY + 21, 1, 3); } else { R_('#FFFFFF', x, SKY - 6, 6, 2); for (let k = 1; k <= 4; k++) { R_('#FFFFFF', x - k, SKY - 6 - k, 2, 1); R_('#FFFFFF', x + 5 + k, SKY - 6 - k, 2, 1); } R_('#FFFFFF', x + 6, SKY - 7, 2, 1); R_('#E8A23A', x + 8, SKY - 7, 3, 1); R_('#2A2233', x - 3, SKY - 5, 3, 1); } } },
      fenceDraw: bambooFence, fore: '#7DB548',
    },
    2: { sky: ['#A6D2EC', '#B5DAEF', '#C6E2F1'], ground: '#6DBE8B', fence: '#8A5A3A',
      far(o) { for (const [c, per, sh] of [['#B4C6D4', 23, 5], ['#8FA6BC', 31, 0]]) for (let x = -2; x < CW + 2; x++) { const u = x + o; const i = Math.floor(u / per), f = (u - i * per) / per - 0.5; const H = 10 + Math.round(hash(i * 3 + sh) * 12), q = Math.abs(f) / (0.28 + hash(i + 11) * 0.12); if (q < 1) { const h = Math.round(H * (1 - q ** 4)); R_(c, x, SKY + 4 - h - sh, 1, h + sh); } } },
      strip(o) { R_(this.ground, 0, SKY, CW, 10); for (let x = 0; x < CW; x += 6) if (hash(Math.floor(x + o)) > 0.5) circ(x, SKY + 6, 2, '#4F9C6E'); R_('#4F8FB8', 0, SKY + 10, CW, 15); for (let y = SKY + 12; y < SKY + 24; y += 3) for (let x = 0; x < CW; x += 5) if (hash(Math.floor(x + o) * 7 + y) > 0.7) R_('#8EC3DA', x, y, 3, 1); R_('#8FBF6A', 0, SKY + 25, CW, TT - SKY - 25); },
      near(o) { for (let i = Math.floor(o / 220) - 1; i * 220 - o < CW + 20; i++) { const x = i * 220 - o + 30; R_('#7A4D2F', x, TT - 22, 2, 20); circ(x + 1, TT - 26, 8, '#3F7F56'); } },
      detail(o) { for (let i = Math.floor(o / 300) - 1; i * 300 - o < CW + 20; i++) { const x = i * 300 - o + 190; R_('#7A4D2F', x, SKY + 17, 18, 3); R_('#7A4D2F', x + 2, SKY + 20, 14, 1); R_('#C9A26A', x + 5, SKY + 13, 8, 4); R_('#2A2233', x + 15, SKY + 12, 1, 5); R_('#3F7AA0', x + 1, SKY + 22, 16, 1); if (!REDUCED) R_('#3F7AA0', x + 4, SKY + 23, 10, 1); } },
      fenceDraw: woodFence, fore: '#6DBE8B',
    },
    3: { sky: ['#D6E5B5', '#DFEBC4', '#E8F0D2'], ground: '#4F7F45', fence: '#8AA04A',
      far(o) { for (let x = -60; x < CW + 60; x++) { const u = x + o; const h = 9 + Math.round(4 * Math.sin(u / 17) + 2 * Math.sin(u / 5)); R_('#8FA585', x, SKY - h - 2, 1, h + 2); R_('#6F8E6C', x, SKY - h + 4, 1, h - 4 > 0 ? h - 4 : 0); } for (let i = Math.floor(o / 300) - 1; i * 300 - o < CW + 20; i++) { const x = i * 300 - o + 210; const u = x + o; const ridge = SKY - (9 + Math.round(4 * Math.sin(u / 17) + 2 * Math.sin(u / 5))) - 2; R_('#2A2233', x, ridge - 3, 5, 3); R_('#2A2233', x + 4, ridge - 6, 2, 3); R_('#2A2233', x + 5, ridge - 7, 1, 1); R_('#2A2233', x - 1, ridge - 1, 1, 1); } },
      strip(o) { R_(this.ground, 0, SKY, CW, TT - SKY); for (let x = 0; x < CW; x++) { const u = Math.floor(x + o); if (u % 4 === 0) { R_(u % 8 ? '#5A9A42' : '#4E8A3A', x, SKY - 4, 2, TT - SKY + 2); for (let y = SKY; y < TT; y += 6) R_('#3E6E2E', x, y + (u % 3), 2, 1); } } },
      near(o) { for (let x = 0; x < CW; x++) { const u = Math.floor(x + o); if (u % 23 === 0 || u % 23 === 3) { R_('#6FAE4E', x, 0, 3, TT - 2); for (let y = 2; y < TT; y += 7) R_('#3E6E2E', x, y, 3, 1); R_('#A9D16A', x + 3, 4 + (u % 5), 3, 1); R_('#A9D16A', x - 3, 9 + (u % 4), 3, 1); } } },
      detail(o) { /* one leaf cluster per 300-px anchor; under reduced motion the same leaves are drawn still */ for (let j = Math.floor(o / 300) - 1; j * 300 - o < CW + 20; j++) for (let i = 0; i < 9; i++) { const x = j * 300 - o + 150 + Math.floor((hash(i + j * 17) - 0.5) * 50), y = 4 + Math.floor(hash(i * 3 + 1 + j) * 44); R_('#A9D16A', x, y, 2, 1); R_('#8CBF52', x + 1, y + 1, 1, 1); } },
      fenceDraw: bambooFence, fore: '#5C8F4A',
    },
    4: { sky: ['#F29E7A', '#F6B48A', '#FBCB9C'], ground: '#C9845A', fence: '#8A5A3A',
      far(o) { for (let i = Math.floor(o / 26) - 2; i * 26 - o < CW + 40; i++) { const x = i * 26 - o; const h = 7 + Math.round(hash(i) * 6); R_('#A65A55', x, SKY - h + 2, 22, h); R_('#8E4A50', x - 2, SKY - h + 1, 26, 2); R_('#8E4A50', x - 3, SKY - h, 2, 1); R_('#8E4A50', x + 23, SKY - h, 2, 1); } },
      strip(o) { R_(this.ground, 0, SKY, CW, TT - SKY); R_('#B5724E', 0, SKY, CW, 14); const cols = ['#5A6EA8', '#C0503F', '#E8B04A', '#3F7F56', '#8062A8', '#2F5F8A']; for (let x = 0; x < CW; x += 3) { const u = Math.floor((x + o) / 3); const c = cols[Math.floor(hash(u) * 6)]; const lift = Math.floor(hash(u + 5) * 3); R_('#2A2233', x, SKY + 14 - lift, 2, 2); R_('#E0A87A', x, SKY + 16 - lift, 2, 1); R_(c, x - 1 + (u % 2), SKY + 17 - lift, 3, 6 + lift); if (!REDUCED && u % 2 === 1 && (((x + o - 200) % 300) + 300) % 300 < 30) R_('#E0A87A', x + 2, SKY + 11 - lift, 1, 3); /* crowd: raised arms are the moving detail */ } },
      near(o) { for (let i = Math.floor(o / 90) - 1; i * 90 - o < CW + 20; i++) { const x = i * 90 - o; R_('#5A3A2A', x, 6, 2, TT - 6); for (let k = 0; k < 88; k += 1) { const y = 9 + Math.round(5 * Math.sin((k / 88) * Math.PI)); R_('#5A3A2A', x + 2 + k, y, 1, 1); if (k % 11 === 5) { const sw = 0; /* lanterns hang still; the crowd is S5's moving detail */ R_(k % 22 === 5 ? '#D94A3A' : '#F29A3A', x + 1 + k + sw, y + 1, 4, 5); R_('#E8B04A', x + 2 + k + sw, y + 1, 2, 1); R_('#E8B04A', x + 2 + k + sw, y + 6, 2, 1); } } } },
      fenceDraw: woodFence, fore: '#B5724E',
    },
  };
  function circ(cx, cy, r, c) { g.fillStyle = c; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function ring(cx, cy, r, c) { g.fillStyle = c; for (let a = 0; a < 64; a++) g.fillRect(Math.round(cx + r * Math.cos(a / 10.2)), Math.round(cy + r * Math.sin(a / 10.2)), 1, 1); }
  function woodFence(x0, x1, c) { R_(c, x0, TT - 4, x1 - x0, 1); for (let x = x0; x < x1; x++) if (Math.floor(x + scrollSc) % 10 === 0) R_(c, x, TT - 6, 1, 6); }
  function bambooFence(x0, x1, c) { R_(c, x0, TT - 5, x1 - x0, 1); R_(c, x0, TT - 3, x1 - x0, 1); for (let x = x0; x < x1; x++) if (Math.floor(x + scrollSc) % 12 === 0) R_('#8A6A3A', x, TT - 7, 1, 7); }
  function brickWall(x0, x1, c) { R_(c, x0, TT - 5, x1 - x0, 5); for (let x = x0; x < x1; x++) { const u = Math.floor(x + scrollSc); if (u % 6 === 0) R_('#8E4540', x, TT - 5, 1, 2); if (u % 6 === 3) R_('#8E4540', x, TT - 3, 1, 3); } R_('#8E4540', x0, TT - 3, x1 - x0, 1); }

  // the blend front: the next setting enters from the right (direction of travel) and sweeps left as w goes 0 -> 1
  const bl = blendAt(center);
  const front = Math.round((0.4 + (0.5 - bl.w) * 1.2) * CW); // at w = 0.5 the front is at the focus (40%), where the followed runner crosses the boundary
  // a 48-scenery-px dithered edge: inside it each 2-px column goes to the next setting with a probability that ramps across the edge
  const EDGE = 48;
  const toB = (x, y) => (x > front + EDGE / 2 ? true : x < front - EDGE / 2 ? false : hash(Math.floor((x + offOf(0.3)) / 2) * 131 + y) < (x - front + EDGE / 2) / EDGE);
  const clipSide = (side) => { g.save(); g.beginPath(); for (let x = 0; x < CW; x += 2) for (let y = 0; y < TT; y += 2) if (toB(x, y) === (side === 'b')) g.rect(x, y, 2, 2); g.clip(); };
  // sky: a colour lerp over the whole width (keyed to view.center)
  const sa = ST[sceneryOf(bl.a)], sb = ST[sceneryOf(bl.b)];
  for (let k = 0; k < 3; k++) R_(lerp(sa.sky[k], sb.sky[k], bl.w), 0, Math.round((k * SKY) / 3), CW, Math.ceil(SKY / 3) + 1);
  if (DIR !== 'A') for (const [cx, cy] of [[30, 5], [140, 7], [300, 4]]) { R_('#FFF1E0', cx, cy, 10, 2); R_('#FFF1E0', cx + 2, cy - 1, 6, 1); }
  for (const [side, s] of [['a', sa], ['b', sb]]) {
    if (side === 'b' && bl.w === 0) continue;
    if (bl.w > 0) clipSide(side);
    s.far(offOf(0.15)); s.strip(offOf(0.3)); s.near(offOf(0.5)); if (s.detail && DIR === 'A') s.detail(offOf(0.3));
    if (bl.w > 0) g.restore();
  }
  // fence, track and foreground: world-anchored (parallax 1.0); each 8-px run takes the setting of its own world position
  const colSetting = (x) => { const b = blendAt(worldAtCol(x)); return b.w > 0 && hash(Math.floor((x + scrollSc) / 8)) < b.w ? b.b : b.a; };
  for (let x = 0; x < CW; x += 8) { const s = ST[sceneryOf(colSetting(x))]; s.fenceDraw(x, x + 8, s.fence); R_('#6DBE8B', x, TE, 8, CH - TE); }
  R_('#8A5A3A', 0, TE + 1, CW, 1);
  for (let x = 0; x < CW; x++) if (Math.floor(x + scrollSc) % 50 === 0) { const s = colSetting(x); circ(x, CH - 2, 4, '#3F7F56'); if (DIR === 'A') R_(['#FFD9B0', '#F3E07A', '#8EC3DA', '#A9D16A', '#D94A3A'][s], x - 2, CH - 6, 1, 1); }
  // track (built, unchanged: the quiet running surface)
  R_('#C98B5A', 0, TT, CW, TE - TT);
  const BASES = [0, 1, 2, 3, 4].map((r) => 856 - 48 - PIT.slice(r).reduce((a, b) => a + b, 0)); // race-local; row 4 stays at 808 (880 at 1080p)
  const base = (r) => BASES[r];
  const pitchOf = (r) => PIT[Math.min(r, 3)];
  const mid = (r) => (r < 0 ? TT * PX : r > 3 ? TE * PX : (base(r) + base(r + 1)) / 2);
  for (let r = 0; r < 5; r++) { if (r % 2) R_('#B87C4D', 0, mid(r - 1) / PX, CW, (mid(r) - mid(r - 1)) / PX); if (r < 4) { g.fillStyle = '#E8C39A'; g.fillRect(0, mid(r) / PX, CW, 0.25); } }
  for (let c = Math.floor(scrollSc / 6); c * 6 - scrollSc < CW; c++) { const h = ((c * 2654435761) >>> 0) % 997; R_('#9C6A42', c * 6 - scrollSc + (h % 5), TT + ((TE - TT) * (h % 5)) / 5 + ((h >> 3) % 4) * 3, 1, 1); }

  // markers every 10% (built) and the landmarks (FR-94), world-anchored at track speed
  const chips = [];
  for (let k = 0; k <= 10; k++) {
    const x = wx(k / 10) / PX; if (x < -40 || x > CW + 40) continue;
    if (k > 0 && k < 10) { g.fillStyle = 'rgba(255,240,220,0.7)'; g.fillRect(x, TT, 0.5, TE - TT); R_('#241B5E', x - 1, TT - 6, 2, 6); }
    if (k === 0) { R_('#FFFFFF', x - 1, TT, 2, TE - TT); }
    if (k === 10) for (let y = TT, i = 0; y < TE; y++, i++) { R_(i % 2 ? '#FFFFFF' : '#241B5E', x - 1, y, 1, 1); R_(i % 2 ? '#241B5E' : '#FFFFFF', x, y, 1, 1); }
    if (k === 0 || k === 10) { // arch: far post beyond the fence, banner board, near post stub in the foreground
      R_('#7A3328', x - 1, 10, 2, TT - 10); R_('#C0503F', x - 15, 8, 30, 8); R_('#E8B04A', x - 15, 8, 30, 1); R_('#E8B04A', x - 15, 15, 30, 1); R_('#7A3328', x - 1, TE, 2, CH - TE);
      if (k === 10) for (const dx of [-13, -7, 7, 13]) { R_('#D94A3A', x + dx - 1, 17, 3, 4); R_('#E8B04A', x + dx - 1, 17, 3, 1); }
      chips.push({ cls: 'arch', text: t(k ? 'arch_finish' : 'arch_start'), x: x * PX, y: 34 });
    } else if (k === 5 && DIR !== 'C') { // the wooden bridge over the river beyond the fence, banner on two posts
      for (let dx = -26; dx <= 26; dx++) { const y = SKY + 20 - Math.round(6 * Math.cos((dx / 26) * Math.PI / 2)); R_('#9A6A40', x + dx, y, 1, 3); if (dx % 4 === 0) R_('#6E4A2C', x + dx, y - 4, 1, 4); R_('#6E4A2C', x + dx, y - 4, 1, 1); }
      for (const dx of [-26, 26]) R_('#6E4A2C', x + dx, SKY + 18, 2, TT - SKY - 18);
      R_('#6E4A2C', x - 12, 6, 2, SKY + 12); R_('#6E4A2C', x + 11, 6, 2, SKY + 12); R_('#6E4A2C', x - 12, 6, 25, 1);
      chips.push({ cls: 'bridge', text: '50%', x: x * PX, y: 34, aria: t('halfway') });
    } else if (k > 0 && k < 10) chips.push({ cls: '', text: `${k * 10}%`, x: x * PX, y: TT * PX - 30 });
  }
  // confetti only after a real crossing (FR-96); still pixels in this still board
  if (winner && winner.method === 'finish' && !REDUCED) { const fx = wx(1) / PX; const cs = ['#D94A3A', '#F29A3A', '#5AA0D0', '#FFFFFF', '#8062A8']; for (let i = 0; i < 70; i++) R_(cs[i % 5], fx - 60 + hash(i) * 120, 2 + hash(i + 99) * 50, 2, 1); }
  for (const c of chips) { const m = el('div', 'mlabel ' + c.cls, race, c.text); if (c.aria) m.setAttribute('aria-label', c.aria); const w = m.offsetWidth; const l = c.x - w / 2; if (l < 4 || l + w > W - 4) { m.remove(); continue; } m.style.left = l + 'px'; m.style.top = c.y + 'px'; }

  // ---- figures ------------------------------------------------------------------------------------------------------
  const stagger = (lane) => (((Math.floor(lane / 5) * 3) % 8) - 3.5) * 11 * (pitchOf(lane % 5) / 125); // row 35 stagger, scaled with the pitch
  const boxes = pos.map((p, lane) => { const cell = lane === FOUND ? 192 : 96; const x = wx(Math.min(p, winner ? 1.02 : 1.2)), y = base(lane % 5) + stagger(lane); const fw = cell * 37 / 96 * 0.5 * 2, fh = cell * 78 / 96; return { lane, rank: rankOf(lane), cell, x, y, fig: { x0: x - fw / 2, x1: x + fw / 2, y0: y - fh, y1: y } }; });
  const drawn = boxes.filter((b) => b.fig.x1 > 0 && b.fig.x0 < W).sort((p, q) => p.y - q.y);
  for (const b of drawn) {
    const f = el('div', 'fig', race); f.setAttribute('aria-hidden', 'true');
    const anim = PRE ? 'idle' : winner && b.lane === winner.lane ? 'victory' : 'run', fr = REDUCED ? 0 : (b.lane * 3) % 8;
    f.style.cssText = `left:${b.x - b.cell / 2}px;top:${b.y - b.cell * 120 / 128}px;width:${b.cell}px;height:${b.cell}px;background-image:url(../../../../../public/art/sprites/${R.roles[b.lane]}/${anim}.png);background-size:${b.cell * 8}px ${b.cell}px;background-position:${-fr * b.cell}px 0;z-index:${2 + Math.round(b.y / 4)}`;
  }
  const fb = drawn.find((b) => b.lane === FOL);
  if (fb && DIR !== 'X') { const rg = el('div', 'ring', race); const w = (fb.fig.x1 - fb.fig.x0) * 1.5; rg.style.cssText = `left:${fb.x - w / 2}px;top:${fb.y - w * 0.18}px;width:${w}px;height:${w * 0.36}px;z-index:${1 + Math.round(fb.y / 4)}`; rg.setAttribute('aria-hidden', 'true'); }
  if (DIR === 'B') for (const b2 of drawn.filter((b) => b.lane === leader || b.lane === FOL)) { const pn = el('div', 'pennant', race); pn.innerHTML = (b2.lane === leader ? ICON.crown : '') + (b2.lane === FOL ? ICON.tri : ''); pn.style.cssText = `left:${b2.x}px;top:${b2.fig.y0 - 64}px;z-index:600;${b2.lane === leader ? 'background:#FFD23F;color:#241B5E' : ''}`; }
  if (DIR === 'B') { const lb = drawn.find((b) => b.lane === leader); if (lb && lb !== fb) { const rg = el('div', 'ring', race); const w = (lb.fig.x1 - lb.fig.x0) * 1.5; rg.style.cssText = `left:${lb.x - w / 2}px;top:${lb.y - w * 0.18}px;width:${w}px;height:${w * 0.36}px;background:#FFD23F;z-index:${1 + Math.round(lb.y / 4)}`; } }

  // ---- leaderboard (built: fixed rows) --------------------------------------------------------------------------------
  const board = el('section', 'board', race);
  el('h2', '', board, PRE ? t('start_title') : t('top10'));
  const ol = el('ol', '', board); ol.setAttribute('aria-label', PRE ? t('start_title') : t('top10'));
  (PRE ? [...Array(10).keys()] : ranked.slice(0, 10)).forEach((lane, i) => { const li = el('li', (i === 0 && !PRE ? 'lead' : '') + (lane === FOL ? ' fol' : ''), ol); el('b', '', li, PRE ? '' : String(i + 1)); const sp = el('span', '', li, name(lane)); sp.lang = 'vi'; if (sp.scrollWidth > sp.clientWidth + 1) { sp.style.fontSize = '13px'; } if (sp.scrollWidth > sp.clientWidth + 1) { sp.style.whiteSpace = 'normal'; sp.style.lineHeight = '1.05'; } }); // built FR-47: shrink to 13 px, then wrap
  if (winner) { const c = el('section', 'wcard', race); el('small', '', c, t('winner', { t: fmt(winner.atMs / 1000) })); el('div', '', c, name(winner.lane)).lang = 'vi'; }
  if (REDUCED) el('div', 'reduced-note', race, t('reduced')).setAttribute('aria-hidden', 'true');
  if (SC.state === 'final') { const fp = el('section', 'fspanel', race); el('div', 'fst', fp, LANG === 'vi' ? 'Nước rút' : 'Final stretch'); const c = el('div', 'fsc', fp, SC.clock); c.setAttribute('role', 'timer'); }
  // HTML panels win over landmark chips: a chip under a panel is hidden (its drawing stays)
  for (const m of [...race.querySelectorAll('.mlabel')]) { const a = m.getBoundingClientRect(); if ([...race.querySelectorAll('.board, .fspanel, .wcard, .banner')].some((pn) => { const b = pn.getBoundingClientRect(); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; })) m.remove(); }

  // ---- bottom band (7ab0a87 layout) -----------------------------------------------------------------------------------
  el('footer', 'band', stage);
  const BX = 705, BW = 1155, BY = 42; // bar x, width, line y within the band (1080p)
  let findRight = 16;
  if (DIR !== 'C') {
    const fl = el('label', 'findl', stage); el('span', '', fl, t('find_label')); const inp = el('input', '', fl); inp.value = SC.find || ''; inp.setAttribute('aria-label', t('find_label'));
    findRight = fl.offsetLeft + fl.offsetWidth;
    if (!PRE) { const b = el('button', 'btn folbtn', stage); b.innerHTML = ICON.follow + `<span>${t('follow')}</span>`; b.style.left = findRight + 12 + 'px'; b.setAttribute('aria-pressed', String(FOL === leader)); }
    // follow status and the followed runner's finish (FR-108, FR-110)
    if (FOL !== null && !PRE) {
      const st = el('div', 'status', stage); st.style.left = fl.querySelector('input').offsetLeft + 16 + 'px'; st.setAttribute('aria-live', 'polite');
      const parts = [];
      if (FOUND !== null) parts.push(t('following', { n: num(FOL) }));
      if (winner && winner.lane === FOL) { if (!parts.length) st.innerHTML = ICON.tri; parts.push(fmtFinish(1, winner.atMs / 1000)); }
      if (parts.length) el('span', '', st, (parts.length === 1 && !(FOUND !== null) ? `${num(FOL)} · ` : '') + parts.join(' · ')); else st.remove();
    }
  }
  if (DIR === 'C') routeMap(); else bar();

  function fmt(s) { return LANG === 'vi' ? s.toFixed(2).replace('.', ',') : s.toFixed(2); }
  function fmtFinish(k, s) { return t('finished_as', { k, o: ord(k), t: fmt(s) }); }

  function bar() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'bar-svg'); svg.setAttribute('viewBox', '0 0 1920 96'); svg.setAttribute('role', 'img');
    stage.append(svg);
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); svg.append(e); return e; };
    const X = (p) => BX + Math.min(1, p) * BW;
    const lead = leader === null ? null : Math.min(1, pos[leader]);
    svg.setAttribute('aria-label', [lead !== null ? t('leader_sr', { n: num(leader), p: Math.floor(lead * 100) }) : '', t('participants', { n: N }), t('halfway') + ' 50%', t('finish_line') + ' 100%'].filter(Boolean).join(', '));
    add('rect', { x: BX, y: BY - 1.5, width: BW, height: 3, fill: '#8F86D6' });
    const w0 = Math.max(0, center - 0.4 * span), w1 = Math.min(1, center + 0.6 * span);
    add('rect', { x: X(w0), y: BY - 18, width: Math.max(3, X(w1) - X(w0)), height: 36, fill: 'rgba(255,255,255,0.18)', stroke: '#fff', 'stroke-width': 2 });
    for (const p of pos) add('rect', { x: X(p) - 1.5, y: BY - 8, width: 3, height: 16, fill: 'rgba(255,255,255,0.55)' });
    // halfway bridge (FR-103): a small arch on the line
    add('path', { d: `M${X(0.5) - 12} ${BY + 4} Q ${X(0.5)} ${BY - 12} ${X(0.5) + 12} ${BY + 4}`, fill: 'none', stroke: '#241B5E', 'stroke-width': 6 });
    add('path', { d: `M${X(0.5) - 12} ${BY + 4} Q ${X(0.5)} ${BY - 12} ${X(0.5) + 12} ${BY + 4}`, fill: 'none', stroke: '#C9C3EE', 'stroke-width': 3, class: 'm-bridge' });
    for (const dx of [-7, 0, 7]) add('rect', { x: X(0.5) + dx - 1, y: BY - 4 + Math.abs(dx) / 2, width: 2, height: 7 - Math.abs(dx) / 2, fill: '#C9C3EE' });
    // finish flag (FR-103): pole at 100%, checkered cloth pointing back along the bar
    add('rect', { x: X(1) - 1, y: BY - 18, width: 3, height: 26, fill: '#fff', stroke: '#241B5E', 'stroke-width': 1, class: 'm-flag' });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) add('rect', { x: X(1) - 16 + i * 5, y: BY - 18 + j * 5, width: 5, height: 5, fill: (i + j) % 2 ? '#241B5E' : '#fff', stroke: '#C9C3EE', 'stroke-width': 0.5, class: 'm-flag' });
    if (DIR === 'B') for (const k of [1, 2, 3, 4]) add('rect', { x: X(k / 5) - 1, y: BY - 10, width: 2, height: 20, fill: '#C9C3EE' });
    // followed triangle under the line (built), leader crown on the line (FR-102)
    const fo = FOL !== null && FOL !== leader ? Math.min(1, pos[FOL]) : null;
    if (FOL !== null && (FOL !== leader || PRE)) add('path', { d: `M${X(pos[FOL])} ${BY + 7} l-7 11 h14 z`, fill: '#fff', stroke: '#241B5E', 'stroke-width': 1.5, class: 'm-tri' });
    if (lead !== null) { const x = X(lead); add('path', { d: `M${x - 10} ${BY - 6} l5 5 5 -9 5 9 5 -5 -2 13 h-16 z`, fill: '#FFD23F', stroke: '#241B5E', 'stroke-width': 2, 'stroke-linejoin': 'round', class: 'm-crown' }); if (FOL === leader) add('path', { d: `M${x} ${BY + 9} l-6 10 h12 z`, fill: '#fff', stroke: '#241B5E', 'stroke-width': 1.5 }); }
    // texts: ends, count on the top row before the bar (7ab0a87), labels above (leader) and below (followed)
    const s1 = el('div', 'ends', stage, t('start_line')); s1.style.left = '618px';
    const s2 = el('div', 'ends', stage, t('finish_line')); s2.style.left = BX + BW + 13 + 'px'; // clear of a crown at 100% (10 px half-width) and the flag
    const ct = el('div', 'count', stage, t('participants', { n: N })); ct.style.right = 1920 - BX + 6 + 'px';
    let L = null, Fl = null;
    if (lead !== null) { L = el('div', 'blab lead', stage); L.innerHTML = ICON.crown + (FOL === leader ? ICON.tri : '') + `<span>${num(leader)} · ${Math.floor(lead * 100)}%</span>`; L.setAttribute('aria-hidden', 'true'); }
    if (fo !== null || (PRE && FOL !== null)) { Fl = el('div', 'blab fol', stage); Fl.innerHTML = ICON.tri + `<span>${num(FOL)}</span>`; Fl.setAttribute('aria-hidden', 'true'); }
    const lefts = barLabelLefts({ x0: BX, x1: BX + BW, leaderX: lead === null ? null : X(lead), leaderW: L ? L.offsetWidth : 0, pinX: Fl ? X(pos[FOL]) : null, pinW: Fl ? Fl.offsetWidth : 0 });
    if (L) L.style.left = lefts.leader + 'px';
    if (Fl) Fl.style.left = lefts.pin + 'px';
  }
  // built V-03 (2e2db74): opposite sides of their markers when the two would read as one
  function barLabelLefts(i) {
    const fitL = (left, w) => Math.min(i.x1 - w, Math.max(i.x0, left)); const nearEnd = (x) => x >= i.x0 + 0.85 * (i.x1 - i.x0); const G = 4;
    let leader = i.leaderX === null ? null : fitL(i.leaderX - i.leaderW / 2, i.leaderW);
    let pin = i.pinX === null ? null : fitL(nearEnd(i.pinX) ? i.pinX - i.pinW : i.pinX, i.pinW);
    if (leader !== null && pin !== null && leader < pin + i.pinW && pin < leader + i.leaderW) {
      const after = i.pinX > i.leaderX || (i.pinX === i.leaderX && i.pinX + G + i.pinW <= i.x1);
      if (after) { pin = i.pinX + G; leader = i.leaderX - G - i.leaderW; } else { pin = i.pinX - G - i.pinW; leader = i.leaderX + G; }
      if (leader < i.x0 || pin < i.x0 || leader + i.leaderW > i.x1 || pin + i.pinW > i.x1) { // at an end: both on the side with room
        if (i.leaderX + 2 * G + i.leaderW + i.pinW <= i.x1) { leader = Math.max(i.x0, i.leaderX + G); pin = leader + i.leaderW + G; } else { leader = Math.min(i.x1 - i.leaderW, i.leaderX - G - i.leaderW); pin = leader - G - i.pinW; }
      }
    }
    return { leader, pin };
  }
  // direction C only: the band becomes a route map of the five places (find and follow move to the top bar)
  function routeMap() {
    const host = el('div', 'abs', stage); host.style.cssText = 'left:16px;top:992px;width:1888px;height:80px';
    const cols = ['#E2BE8C', '#9CCB5B', '#4F8FB8', '#4F7F45', '#C9845A'];
    PLACES.forEach((p, i) => { const s = el('div', 'abs', host); s.style.cssText = `left:${i * 377.6}px;top:6px;width:375px;height:40px;background:${cols[i]};border-radius:6px`; const l = el('div', 'abs', host, p[LANG]); l.style.cssText = `left:${i * 377.6 + 8}px;top:52px;font:600 15px/1.2 var(--f-t);color:#C9C3EE`; });
    const X = (p) => Math.min(1, p) * 1888;
    for (const p of pos) { const tk = el('div', 'abs', host); tk.style.cssText = `left:${X(p) - 1}px;top:14px;width:3px;height:24px;background:rgba(255,255,255,.7)`; }
    if (leader !== null) { const c = el('div', 'abs', host); c.innerHTML = ICON.crown; c.style.cssText = `left:${X(pos[leader]) - 10}px;top:-8px;width:20px;height:20px;color:#FFD23F`; }
  }

  // ---- tags (FR-52, FR-99 to FR-101, FR-111): key tags first, then by rank; up to 50; 0 overlaps -----------------------
  const obstacles = [...race.querySelectorAll('.board, .mlabel, .wcard, .reduced-note')].map((e) => ({ x0: e.offsetLeft, y0: e.offsetTop, x1: e.offsetLeft + e.offsetWidth, y1: e.offsetTop + e.offsetHeight }));
  const inter = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const shown = [];
  const isKey = (l) => l === FOL || l === leader;
  const order = [...drawn].sort((p, q) => (isKey(q.lane) - isKey(p.lane)) || (q.lane === FOL) - (p.lane === FOL) || p.rank - q.rank);
  const PT = 8; // the pointer counts inside the tag's box (FR-111)
  for (const b of order) {
    if (shown.length >= 50 || DIR === 'X') break;
    const key = isKey(b.lane) && !PRE || b.lane === FOL;
    const tg = el('div', 'tag' + (key ? ' key' : '') + (b.lane === leader && !PRE ? ' leader' : '') + (b.lane === FOL ? ' followed' : ''), race);
    if (key) {
      let h = ''; if (b.lane === leader && !PRE) h += ICON.crown; if (b.lane === FOL) h += ICON.tri;
      tg.innerHTML = h + `<span class="num">${num(b.lane)}</span>`;
      if (DIR === 'B') tg.classList.add('pennant');
    }
    const nm = el('span', '', tg, cut18(name(b.lane))); nm.lang = 'vi';
    if (ROLES && (key || b.rank <= ROLECAP)) addRole(tg, WORST ? longest[shown.length % longest.length] : RN[R.roles[b.lane]][LI]);
    const sr = el('span', 'srx', tg, (b.lane === leader && !PRE ? t('leader_sr', { n: num(b.lane), p: Math.floor(Math.min(1, pos[b.lane]) * 100) }) + '. ' : '') + (b.lane === FOL && FOUND !== null ? t('following', { n: num(b.lane) }) : ''));
    if (!sr.textContent) sr.remove();
    const place = () => {
      const tw = tg.offsetWidth, th = tg.offsetHeight; let above = false;
      let x0 = b.fig.x0 - 4 - tw - (key ? PT : 0), y0 = b.y - (b.fig.y1 - b.fig.y0) * 0.55 - th / 2;
      if (x0 < 4) { above = true; x0 = Math.max(4, b.x - tw / 2); y0 = b.fig.y0 - 3 - th - (key ? PT : 0); }
      y0 = Math.max(2, y0);
      return { above, x0, y0, x1: x0 + tw + (key && !above ? PT : 0), y1: y0 + th + (key && above ? PT : 0) };
    };
    let r = place();
    const grow = (q) => ({ x0: q.x0 - 2, y0: q.y0 - 2, x1: q.x1 + 2, y1: q.y1 + 2 }); // 2 px clear, so rounding never touches
    const blocked = (q) => obstacles.some((o) => inter(o, grow(q))) || shown.some((s) => inter(s.r, grow(q))) || q.y1 > RH - 4 || q.x1 > W - 4;
    // A-414 ladder for plain tags: two lines -> name only (15 px) -> small (12 px) -> hidden; the role line gives first
    if (blocked(r) && !key && tg.classList.contains('two')) { dropRole(tg); r = place(); }
    if (blocked(r) && !key) { tg.classList.add('small'); dropRole(tg); r = place(); if (blocked(r)) { tg.remove(); continue; } }
    if (blocked(r) && key) { // key tags never hide: stack above the other key tag, or move below an obstacle
      const hit = shown.find((s) => inter(s.r, r)); const h = r.y1 - r.y0;
      if (hit) { r.y0 = hit.r.y0 - h - 3; r.y1 = r.y0 + h; }
      const ob = obstacles.find((o) => inter(o, r)); if (ob) { r.y0 = ob.y1 + 3; r.y1 = r.y0 + h; }
    }
    if (key) tg.classList.add(r.above ? 'above' : 'behind');
    tg.style.left = r.x0 + 'px'; tg.style.top = r.y0 + 'px'; tg.style.zIndex = 500;
    shown.push({ b, r, el: tg });
  }

  /** Two lines: the existing content becomes line 1; the role, cut at 18 code points, is line 2 (A-410 to A-413). */
  function addRole(tg, role) {
    const l1 = el('div', 'l1'); while (tg.firstChild) l1.append(tg.firstChild); tg.append(l1);
    const rl = el('div', 'role', tg, cut18(role)); rl.lang = LANG; tg.classList.add('two');
    const sr = l1.querySelector('.srx'); if (sr) tg.append(sr);
  }
  function dropRole(tg) { const rl = tg.querySelector('.role'); if (!rl) return; rl.remove(); const l1 = tg.querySelector('.l1'); while (l1.firstChild) tg.insertBefore(l1.firstChild, l1); l1.remove(); tg.classList.remove('two'); }

  // find list (FR-105, FR-106): number matches first, then names by rank, at most 10
  if (SC.find) findList(stage, SC.find, LANG);

  const figOv = (() => { let n = 0; const bx = drawn.map((b) => b.fig); for (let i = 0; i < bx.length; i++) for (let k = i + 1; k < bx.length; k++) { const a = bx[i], c = bx[k]; const ix = Math.max(0, Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0)) * Math.max(0, Math.min(a.y1, c.y1) - Math.max(a.y0, c.y0)); const sm = Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (c.x1 - c.x0) * (c.y1 - c.y0)); if (ix > 0.2 * sm) n++; } return n; })();
  window.__mock = { band: BAND, bandH: BAND_H, skyPx: SKY * PX, stripPx: (TT - SKY) * PX, figOver20: figOv, scene: P.get('scene'), dir: DIR, lang: LANG, center: +center.toFixed(4), span: +span.toFixed(4), setting: bl, label: PLACES[locIdx].vi, drawn: drawn.length, tags: shown.length, keyTags: shown.filter((s) => s.el.classList.contains('key')).length };
  document.fonts.ready.then(() => { document.body.dataset.ready = '1'; if (parent !== window) parent.postMessage('ready', '*'); });

  function findList(host, q, lang, rk = ranked, opts = {}) {
    const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
    const fq = fold(q); const m = fq.match(/^(?:nguoi chay |runner )?(\d+)$/);
    const out = [];
    if (m && +m[1] >= 1 && +m[1] <= N) out.push(+m[1] - 1);
    for (const l of rk) if (out.length < 10 && !out.includes(l) && fold(NAMES[l]).startsWith(fq)) out.push(l);
    const box = el('section', 'flist', host); box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', t('find_label', {}, lang));
    if (opts.left !== undefined) { box.style.left = opts.left + 'px'; box.style.top = opts.top + 'px'; box.style.bottom = 'auto'; }
    if (!out.length) { el('p', '', box, t('find_none', { q }, lang)).setAttribute('role', 'status'); return box; }
    if (out.length > 1) el('p', '', box, t('find_many', { k: out.length }, lang));
    const ul = el('ul', '', box);
    out.forEach((l, i) => {
      const li = el('li', i === 0 ? 'on' : '', ul); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(i === 0));
      const sp = el('div', 'sp48', li); sp.style.backgroundImage = `url(../../../../../public/art/sprites/${R.roles[l]}/idle.png)`; sp.style.backgroundSize = '384px 48px'; sp.setAttribute('aria-hidden', 'true');
      const tx = el('div', '', li); el('div', 'nm', tx, NAMES[l]).lang = 'vi';
      el('div', 'sub', tx, t('runner', { n: l + 1 }, lang) + (opts.pre ? '' : ' · ' + t('rank', { r: rk.indexOf(l) + 1 }, lang)));
    });
    return box;
  }

  // ---- sheets ---------------------------------------------------------------------------------------------------------
  function dirsSheet() {
    stage.innerHTML = '';
    const s = el('div', 'sheet', stage);
    el('h1', '', s, 'Three directions · same frame (riverside, 50%, a found runner followed) · 1280x720');
    el('p', '', s, 'Left: Đường làng (lead, chosen). Middle: Cờ hiệu (marker-led; swapped in for the dealt "Ngày sang đêm", which NG-29 rules out). Right: Bản đồ hành trình (wildcard route map).');
    const row = el('div', 'dirs', s);
    for (const [d, n, note] of [['A', 'A · Đường làng', 'Place lives in the sky and the strip above the fence; markers as FR-99 to FR-103 ask, no more.'], ['B', 'B · Cờ hiệu', 'Calm built landscape, landmarks only; leader gets a gold ring too, bar gets five place ticks. Scenery alone does not say where the race is.'], ['C', 'C · Bản đồ hành trình', 'Built landscape; the band is a route map of the five places. Find and follow move to the top bar; fails the "bar covered" viewer test by design.']]) {
      const f = el('figure', '', row); const fr = el('div', 'frame', f); const i = el('iframe', '', fr); i.src = `board.html?scene=s3&lang=vi&dir=${d}`; i.title = n;
      el('h3', '', f, n).style.marginTop = '10px'; el('p', '', f, note);
    }
    let n = 0; addEventListener('message', (e) => { if (e.data === 'ready' && ++n === 3) document.body.dataset.ready = '1'; });
  }

  function bandsSheet() { // amendment 2: the three band options on the dense frame, 1280x720 each
    stage.innerHTML = '';
    const s = el('div', 'sheet', stage);
    el('h1', '', s, 'Track band options · dense frame (S2 at 30%, 92 runners drawn) · 1280x720 · role line on key tags and top 10');
    el('p', '', s, 'Left: O1 modest cut, band 536 px (−15%), pitch 101 (recommended). Middle: O2 strong cut, band 444 px (−30%), pitch 78. Right: O3 tilted band, band 536 px, pitches 80 / 94 / 108 / 122 from the back row.');
    const row = el('div', 'dirs', s);
    for (const [b, n] of [['o1', 'O1 · modest −15%'], ['o2', 'O2 · strong −30%'], ['o3', 'O3 · tilted band']]) {
      const f = el('figure', '', row); const fr = el('div', 'frame', f); const i = el('iframe', '', fr); i.src = `board.html?scene=s2&lang=vi&roles=1&worst=1&rolecap=10&band=${b}`; i.title = n;
      el('h3', '', f, n).style.marginTop = '10px';
    }
    let n = 0; addEventListener('message', (e) => { if (e.data === 'ready' && ++n === 3) document.body.dataset.ready = '1'; });
  }

  function partsSheet() {
    stage.innerHTML = '';
    const R2 = window.RACE['200'], F = R2.frames['lead0.5'], rk = [...F.positions.keys()].sort((a, b) => F.positions[b] - F.positions[a]);
    const s = el('div', 'sheet', stage);
    el('h1', '', s, 'Parts · find list, markers, bar, location label, follow status (1920x1080, 1:1)');
    const cell = (x, y, w, h, title) => { const c = el('section', 'cell', s); c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; el('h3', '', c, title); return c; };
    // find list: none, one, many
    const c1 = cell(24, 80, 1010, 690, 'Find (FR-105, FR-106): no match · one match by number · "Người chạy 148" · many by name');
    const rkL = rk; window.RACE_RK = rkL;
    const mk = (q, lang, left, top, pre) => { const b = findListStatic(c1, q, lang, rkL, { left, top, pre }); return b; };
    mk('Zyx', 'vi', 14, 50); mk('148', 'en', 14, 150); mk('Người chạy 148', 'vi', 14, 290); mk('Trần', 'en', 500, 50);
    // tags
    const c2 = cell(1050, 80, 846, 330, 'Track tags (FR-99 to FR-101, FR-111): the pointer is inside the box');
    c2.style.background = '#C98B5A';
    const PROLE = P.get('roles') === '1';
    const two = (e, role) => { if (!PROLE) return; const l1 = el('div', 'l1'); while (e.firstChild) l1.append(e.firstChild); e.append(l1); el('div', 'role', e, role); e.classList.add('two'); };
    const tg = (cls, html, label, x, y, role) => { const e = el('div', 'tag key ' + cls, c2); e.innerHTML = html; el('span', '', e, label).lang = 'vi'; two(e, role || 'Người Tạo Bằng Chứn…'); e.style.left = x + 'px'; e.style.top = (PROLE ? 50 + (y - 60) * 1.25 : y) + 'px'; e.style.position = 'absolute'; return e; };
    tg('leader behind', ICON.crown + '<span class="num">169</span>', 'Huỳnh Ngọc Bảo Khuyên', 20, 60, 'Người Tạo Bằng Chứn…');
    tg('followed behind', ICON.tri + '<span class="num">148</span>', 'Trương Thị Mỹ Xuân…', 20, 120, 'Sói Alpha');
    tg('leader followed behind', ICON.crown + ICON.tri + '<span class="num">9</span>', 'Lan', 20, 180, 'Blacksmith Apprentice'.slice(0, 18) + '…');
    tg('followed above', ICON.tri + '<span class="num">148</span>', 'Trương Thị Mỹ Xuân…', 430, 60, 'Dân Làng');
    const pl = el('div', 'tag', c2); el('span', '', pl, 'Lê Văn Dũng'); two(pl, 'Thợ Săn'); pl.style.cssText = `left:430px;top:${PROLE ? 145 : 150}px`; const sm = el('div', 'tag small', c2); el('span', '', sm, 'Phạm Minh Vỹ'); sm.style.cssText = `left:430px;top:${PROLE ? 205 : 200}px`;
    el('p', '', c2, PROLE ? 'Two-line tags (2026-12-16): name 15 px on line 1, role 12 px on line 2 (muted on plate, plate on gold), each cut at 18 code points. The 12 px small tag (bottom right) drops the role line.' : 'Leader: plate glyphs on signal (10.44:1). Followed: white glyphs on plate, white outline. Combined: one tag, both glyphs. Plain tags: name only.').style.cssText = `position:absolute;left:14px;top:${PROLE ? 262 : 250}px;width:800px;color:#241B5E;font-weight:600`;
    // bar variants
    const c3 = cell(1050, 424, 846, 346, 'Progress bar (FR-102, FR-103): coinciding · apart · near the finish');
    const barv = (y, lp, fp, lead, fol) => {
      const NS = 'http://www.w3.org/2000/svg'; const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('width', 818); sv.setAttribute('height', 90); sv.style.cssText = `position:absolute;left:14px;top:${y}px`; c3.append(sv);
      const a = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); sv.append(e); };
      const X = (p) => 20 + p * 760; const BY2 = 45;
      a('rect', { x: 20, y: BY2 - 1.5, width: 760, height: 3, fill: '#8F86D6' });
      a('path', { d: `M${X(0.5) - 12} ${BY2 + 4} Q ${X(0.5)} ${BY2 - 12} ${X(0.5) + 12} ${BY2 + 4}`, fill: 'none', stroke: '#C9C3EE', 'stroke-width': 3 });
      a('rect', { x: X(1) - 1, y: BY2 - 22, width: 3, height: 30, fill: '#fff' }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) a('rect', { x: X(1) - 16 + i * 5, y: BY2 - 22 + j * 5, width: 5, height: 5, fill: (i + j) % 2 ? '#241B5E' : '#fff' });
      a('path', { d: `M${X(fp)} ${BY2 + 7} l-7 11 h14 z`, fill: '#fff', stroke: '#241B5E', 'stroke-width': 1.5 });
      const x = X(lp); a('path', { d: `M${x - 10} ${BY2 - 6} l5 5 5 -9 5 9 5 -5 -2 13 h-16 z`, fill: '#FFD23F', stroke: '#241B5E', 'stroke-width': 2 });
      const L = el('div', 'blab lead', c3); L.innerHTML = ICON.crown + `<span>${lead} · ${Math.floor(lp * 100)}%</span>`; const Fl = el('div', 'blab fol', c3); Fl.innerHTML = ICON.tri + `<span>${fol}</span>`;
      const lf = barLabelLefts({ x0: 34, x1: 794, leaderX: 14 + X(lp), leaderW: L.offsetWidth, pinX: 14 + X(fp), pinW: Fl.offsetWidth });
      L.style.left = lf.leader + 'px'; L.style.top = y + 2 + 'px'; Fl.style.left = lf.pin + 'px'; Fl.style.top = y + 64 + 'px';
    };
    barv(40, 0.473, 0.471, 169, 148); barv(140, 0.62, 0.41, 169, 148); barv(240, 0.97, 0.965, 169, 148);
    // header location label
    const c4 = cell(24, 784, 1010, 272, 'Header location label (FR-98), both languages; the screen-reader prefix is "Vị trí:" / "Location:"');
    PLACES.forEach((p, i) => { for (const [j, lang] of [[0, 'vi'], [1, 'en']]) { const l = el('div', 'loc', c4); l.innerHTML = ICON.pin; el('span', '', l, p[lang]); l.style.cssText = `position:absolute;left:${14 + j * 480}px;top:${50 + i * 42}px`; } });
    // follow status
    const c5 = cell(1050, 784, 846, 272, 'Follow status under the find field (FR-108, FR-110; A-360)');
    [['following', { n: 148 }, 'vi'], ['following', { n: 148 }, 'en'], [null, 'Đang theo dõi 148 · ' + t('finished_as', { k: 37, t: '52,40' }, 'vi'), 'vi'], [null, 'Following 148 · ' + t('finished_as', { k: 37, o: 'th', t: '52.40' }, 'en'), 'en'], [null, 'Đang theo dõi 148 · ' + t('dnf', {}, 'vi'), 'vi'], [null, 'Following 148 · ' + t('dnf', {}, 'en'), 'en'], [null, 'Đang theo dõi 148 · Hạng 2 · Chọn ngẫu nhiên', 'vi'], [null, 'Following 148 · Place 2 · Picked at random', 'en'], ['tri', '10 · ' + t('finished_as', { k: 1, t: '18,92' }, 'vi'), 'vi'], ['tri', '10 · ' + t('finished_as', { k: 1, o: 'st', t: '18.92' }, 'en'), 'en']]
      .forEach(([k, v, lang], i) => { const st = el('div', 'status', c5); st.style.cssText = `position:absolute;left:${14 + (i % 2) * 420}px;top:${46 + Math.floor(i / 2) * 42}px`; if (k === 'tri') st.innerHTML = ICON.tri; el('span', '', st, k && k !== 'tri' ? t(k, v, lang) : v); });
    document.fonts.ready.then(() => { document.body.dataset.ready = '1'; });
  }
  function findListStatic(host, q, lang, rk, opts) {
    const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
    const NAMES2 = window.SAMPLE_NAMES, R2 = window.RACE['200'];
    const fq = fold(q); const m = fq.match(/^(?:nguoi chay |runner )?(\d+)$/); const out = [];
    if (m && +m[1] >= 1 && +m[1] <= 200) out.push(+m[1] - 1);
    for (const l of rk) if (out.length < 10 && !out.includes(l) && fold(NAMES2[l]).startsWith(fq)) out.push(l);
    const box = el('section', 'flist', host); box.style.cssText = `left:${opts.left}px;top:${opts.top}px;bottom:auto`;
    const qq = el('p', '', box, `“${q}”`); qq.style.color = '#fff';
    if (!out.length) { el('p', '', box, t('find_none', { q }, lang)); return box; }
    if (out.length > 1) el('p', '', box, t('find_many', { k: out.length }, lang));
    const ul = el('ul', '', box);
    out.forEach((l, i) => { const li = el('li', i === 0 ? 'on' : '', ul); const sp = el('div', 'sp48', li); sp.style.backgroundImage = `url(../../../../../public/art/sprites/${R2.roles[l]}/idle.png)`; sp.style.backgroundSize = '384px 48px'; const tx = el('div', '', li); el('div', 'nm', tx, NAMES2[l]).lang = 'vi'; el('div', 'sub', tx, t('runner', { n: l + 1 }, lang) + ' · ' + t('rank', { r: rk.indexOf(l) + 1 }, lang)); });
    return box;
  }
})();
