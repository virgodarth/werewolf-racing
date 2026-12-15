// WI-20261210-01 mockups: one renderer, three race-screen directions. Sample data, not a build.
// URL: direction-<a|b|c>.html?state=<state>&n=<19|200>&phone=1&lang=en
// Positions are the built engine's (race-data.js). Draw rule and tag hide rule run live, as spec v3 states them.
(() => {
  const P = new URLSearchParams(location.search);
  const DIR = document.documentElement.dataset.dir;
  const STATE = P.get('state') || 'racing';
  const N = +(P.get('n') || 200);
  const PHONE = P.get('phone') === '1';
  const LANG = P.get('lang') === 'en' ? 'en' : 'vi';
  const W = PHONE ? 360 : 1920, H = PHONE ? 760 : 1080;
  document.documentElement.lang = LANG;

  // ---------- strings (spec v3 string table; the nine A-158 strings marked there) ----------
  const S = {
    vi: { time_left: 'Thời gian còn lại', st_ready: 'Sẵn sàng', st_count: 'Chuẩn bị', st_racing: 'Đang diễn ra', st_final: 'Nước rút', st_finishing: 'Đang về đích', st_done: 'Đã kết thúc',
      stop: 'Dừng đua', restart: 'Đếm lại', top10: 'Top 10', participants: '{n} người tham gia', find: 'Tìm người chơi', follow: 'Theo dõi dẫn đầu', selected: 'Người chơi đã chọn', view: 'Vùng quan sát',
      start_line: 'Xuất phát', finish_line: 'Đích', leader_pct: 'Dẫn đầu {p}%', start: 'Bắt đầu đua', new_race: 'Cuộc đua mới', lead_change: '{name} vươn lên dẫn đầu',
      finished: 'Đã về đích {n} / {N}', winner: 'Người thắng', crossed: 'Về đích sau {t} giây', skip: 'Xem kết quả', final_stretch: 'Nước rút',
      ref: 'Trọng tài kiểm tra', ref_title: 'Xác nhận về đích', ref_random: 'Chọn ngẫu nhiên, cơ hội như nhau trong {m} người chưa có hạng', ref_note: 'Hình chụp từ vị trí đã ghi tại bước quyết định. Không quyết định lại.',
      podium: 'Bục trao giải', final: 'Kết quả chung cuộc', race_again: 'Đua lại', dnf: 'Chưa về đích', random: 'Chọn ngẫu nhiên', place: 'Hạng {k}',
      cancelled: 'Đã dừng đua, không có người thắng', standings: 'Vị trí lúc dừng', not_result: 'Không phải kết quả', stop_title: 'Dừng đua?', stop_body: 'Sẽ không có người thắng. Cuộc đua vẫn chạy cho đến khi bạn xác nhận.', stop_cancel: 'Tiếp tục đua', stop_confirm: 'Dừng, không có người thắng',
      rules_title: 'Cách cuộc đua diễn ra', rule1: 'Vai chỉ đổi hình dáng nhân vật, không đổi tốc độ hay cơ hội thắng.', rule2: 'Người đầu tiên chạm vạch đích là người thắng. Hạng 2 và 3 là hai người về đích tiếp theo.', rule3: 'Nếu đồng hồ về 0 mà chưa đủ người về đích, mỗi hạng còn trống được chọn ngẫu nhiên, mọi người chưa có hạng có cơ hội như nhau.', cont: 'Tiếp tục',
      setup: 'Thiết lập cuộc đua', clock: 'Đồng hồ cuộc đua', window: 'Người về đích đầu tiên dự kiến sau {a} đến {b} giây', show_rules: 'Hiện thẻ luật chơi khi bắt đầu', names: 'Người tham gia, mỗi dòng một tên', deal: 'Chia vai', credit: 'Bộ vai: Ma Sói: The Grand Grimoire, bộ vai gốc không chính thức, lấy cảm hứng từ Ultimate Deluxe.', fixed: 'Ba giải: nhất, nhì, ba. Tốc độ được canh theo đồng hồ, như nhau cho mọi người.',
      reveal: 'Vai đã chia', on_line: 'Vạch xuất phát', to_line: 'Ra vạch xuất phát', badge: 'Hình tạm', f_VILLAGE: 'Dân Làng', f_WEREWOLF: 'Ma Sói', f_INDEPENDENT: 'Độc Lập', f_SPECIAL: 'Đặc Biệt', people: '{n} người', secs: '{t} giây', sample: 'Dữ liệu mẫu' },
    en: { time_left: 'Time left', st_ready: 'Ready', st_count: 'Get ready', st_racing: 'In progress', st_final: 'Final stretch', st_finishing: 'Finishing', st_done: 'Finished',
      stop: 'Stop race', restart: 'Restart countdown', top10: 'Top 10', participants: '{n} participants', find: 'Find a participant', follow: 'Follow the leader', selected: 'Selected participant', view: 'View area',
      start_line: 'Start', finish_line: 'Finish', leader_pct: 'Leader {p}%', start: 'Start the race', new_race: 'New race', lead_change: '{name} takes the lead',
      finished: 'Finished {n} / {N}', winner: 'Winner', crossed: 'Crossed after {t} s', skip: 'Skip to results', final_stretch: 'Final stretch',
      ref: 'Referee check', ref_title: 'Finish confirmed', ref_random: 'Random pick, equal chance among the {m} runners not yet placed', ref_note: 'Still from the positions recorded at the deciding step. Nothing is decided again.',
      podium: 'Podium', final: 'Final results', race_again: 'Race again', dnf: 'DNF', random: 'Random pick', place: 'Place {k}',
      cancelled: 'Race stopped, no winner', standings: 'Positions at stop', not_result: 'Not a result', stop_title: 'Stop the race?', stop_body: 'No winner will be declared. The race keeps running until you confirm.', stop_cancel: 'Keep racing', stop_confirm: 'Stop, no winner',
      rules_title: 'How the race works', rule1: 'A role changes how a character looks, never its speed or its chance to win.', rule2: 'The first runner over the finish line wins. 2nd and 3rd are the next two over the line.', rule3: 'If the clock reaches zero first, each open place goes to a runner picked at random; every runner not yet placed has the same chance.', cont: 'Continue',
      setup: 'Race setup', clock: 'Race clock', window: 'First finish expected at {a} to {b} s', show_rules: 'Show the rules card at the start', names: 'Participants, one name per line', deal: 'Deal the roles', credit: 'Roles: Ma Sói: The Grand Grimoire, an original unofficial roster inspired by Ultimate Deluxe.', fixed: 'Three prizes: 1st, 2nd and 3rd. Pace is set by the clock, the same for everyone.',
      reveal: 'The roles are dealt', on_line: 'On the start line', to_line: 'To the start line', badge: 'Placeholder art', f_VILLAGE: 'Village', f_WEREWOLF: 'Werewolf', f_INDEPENDENT: 'Independent', f_SPECIAL: 'Special', people: '{n} runners', secs: '{t} s', sample: 'Sample data' },
  }[LANG];
  const t = (k, v = {}) => S[k].replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const num = (x, d) => (LANG === 'vi' ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
  const cut18 = (s) => { const a = Array.from(s.normalize('NFC')); return a.length > 18 ? a.slice(0, 18).join('').trimEnd() + '…' : s; };

  // ---------- data ----------
  const R = window.RACE[N];
  const NAMES = window.SAMPLE_NAMES;
  let name = (lane) => NAMES[lane % NAMES.length];
  const role = (lane) => window.ROLES[R.roles[lane]];
  const roleId = (lane) => R.roles[lane];
  // V060 (longest role name) is dealt to lane 3 in the samples so it shows on the boards (FR-35).
  R.roles[3] = 'V060';
  const FRAME = { ready: 'start', countdown: 'start', stopdialog: 'lead0.5', racing: 'lead0.5', find: 'lead0.5', finalstretch: 'lead0.9', finishing: 'finish', skip: 'finish', verification: 'finish', 'verification-timeout': 'lead0.9', cancelled: 'lead0.5', standings: 'lead0.5' }[STATE] || 'finish';
  const frame = FRAME === 'start' ? { positions: R.frames['lead0.06'].positions.map(() => 0), top10: [...Array(Math.min(10, N)).keys()] } : R.frames[FRAME];
  const pos = frame.positions;
  const ranked = [...pos.keys()].sort((a, b) => pos[b] - pos[a] || a - b);
  const top10 = frame.top10;
  const leader = top10[0];
  const FIND = STATE === 'find'; // a found runner outside the top 10 is followed for 3 s (FR-26, A-186)
  const followed = FIND ? ranked[N === 200 ? 59 : 12] : leader;
  const PRE = ['ready', 'countdown'].includes(STATE); // Virgo row 24: names only before GO, no ranks and no leader; ranks appear at GO
  const CLOCK = { ready: '1:00', countdown: '1:00', racing: '0:33', find: '0:31', stopdialog: '0:33', finalstretch: '0:09', finishing: '0:06', skip: '0:05', cancelled: '0:33', verification: '0:04', 'verification-timeout': '0:00' }[STATE];
  // Places after the race: the first three crossings (sample times at the 60 s preset).
  const podium = ranked.slice(0, 3);
  const times = [54.21, 54.38, 54.52];
  // The winner carries the 40-code-point name and V060, so FR-47 and FR-35 show on the boards.
  { const w = podium[0], base = name; name = (lane) => base(lane === w ? 0 : lane === 0 ? w : lane); R.roles[w] = 'V060'; }

  // ---------- direction geometry (desktop px at 1920x1080; tools/geometry.mjs checks the same numbers) ----------
  const DIRS = {
    a: { rows: 5, span: 0.07, base: (r) => 600 + r * 84, scale: (r) => 0.6 + r * 0.05, tag: 'stem', track: [520, 968], board: { x: 1556, y: 88, w: 344, cols: 1 } },
    b: { rows: 10, span: 0.05, base: (r) => 150 + (r + 1) * 82, scale: () => 0.5, tag: 'inlane', track: [148, 980], board: { x: 1580, y: 84, w: 324, cols: 1 } },
    c: { rows: 6, span: 0.06, base: (r) => 330 + (r + 1) * 96, scale: () => 0.6, tag: 'head', track: [352, 972], board: { x: 1084, y: 84, w: 816, cols: 2 } },
  };
  const D = DIRS[DIR];
  const focusX = 0.4;
  const TOP = PHONE ? 52 : 72, BAND = PHONE ? 132 : 96;
  const RACE_TOP = TOP + (PHONE ? 88 : 0), RACE_BOT = H - BAND;
  // Phone: the desktop race band [72, 984] maps linearly onto the phone race band; x keeps the same span.
  const vy = PHONE ? (y) => RACE_TOP + ((y - 72) / 912) * (RACE_BOT - RACE_TOP) : (y) => y;
  const K = PHONE ? 1.5 * ((RACE_BOT - RACE_TOP) / 912) : 1.5;
  // Candidates: the top 10, the followed runner replacing the 10th when it is outside them (A-186).
  const cands = top10.includes(followed) ? top10 : [...top10.slice(0, 9), followed];
  // A-171: the span widens (to at most 15%) until every candidate fits, behind and ahead of the followed runner
  const behind = Math.max(0, ...cands.map((l) => pos[followed] - pos[l])), ahead = Math.max(0, ...cands.map((l) => pos[l] - pos[followed]));
  const span = Math.min(0.15, Math.max(STATE === 'finalstretch' ? D.span * 0.7 : D.span, behind / (focusX - 0.03), ahead / (1 - focusX - 0.03))); // FinalStretch tightens the camera (FR-57)
  const camPos = pos[followed];
  const wx = (p) => focusX * W + ((p - camPos) / span) * W;

  const stage = document.createElement('div');
  stage.className = 'stage';
  stage.style.cssText = `width:${W}px;height:${H}px`;
  document.body.appendChild(stage);
  const el = (tag, cls, parent = stage, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent.appendChild(e); return e; };
  const ICON = {
    stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>', sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', find: '<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>',
    follow: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', again: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>',
    mark: '<path d="M12 3l9 16H3z"/>', look: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', check: '<path d="M5 12l5 5 9-10"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
  };
  const icon = (k, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

  // ---------- flow screens shared by all directions ----------
  const FLOW = { rules, setup, reveal, podium: podiumScreen, results, standings };
  if (FLOW[STATE]) { FLOW[STATE](); return done(); }

  // ---------- race screen ----------
  topBar();
  const race = el('div', 'race');
  race.style.cssText = `top:${RACE_TOP}px;height:${RACE_BOT - RACE_TOP}px`;
  const cv = el('canvas', 'scene', race);
  drawScene(cv);
  const figs = drawFigures();
  leaderboard();
  bottomBand();
  overlays(figs);
  done();

  function topBar() {
    const top = el('div', 'top'); top.style.height = TOP + 'px';
    if (PHONE) top.style.gap = '10px', top.style.padding = '0 10px';
    if (!PHONE) el('div', 'brand', top, 'MA SÓI RACE');
    const cb = el('div', 'clockbox', top);
    if (!PHONE) el('span', 'clocklbl', cb, t('time_left'));
    const ck = el('span', 'clock', cb, CLOCK); ck.setAttribute('role', 'timer'); ck.setAttribute('aria-label', t('time_left'));
    if (PHONE) ck.style.fontSize = '40px';
    if (STATE === 'finalstretch') ck.style.visibility = 'hidden';
    const st = { ready: 'st_ready', countdown: 'st_count', racing: 'st_racing', find: 'st_racing', stopdialog: 'st_racing', finalstretch: 'st_final', finishing: 'st_finishing', skip: 'st_finishing', cancelled: 'st_racing' }[STATE] || 'st_done';
    el('span', 'status', top, t(st));
    if (FIND && !PHONE) { const c = el('span', 'chip', top); c.setAttribute('aria-live', 'polite'); c.lang = 'vi'; c.textContent = `${t('selected')}: ${name(followed)}`; }
    if (STATE === 'finishing' || STATE === 'skip') { const c = el('span', 'chip num', top, t('finished', { n: STATE === 'skip' ? 3 : 1, N })); c.setAttribute('aria-live', 'polite'); }
    if (DIR === 'c' && !PHONE && !['countdown', 'verification', 'verification-timeout', 'cancelled'].includes(STATE)) findControls(top);
    el('div', 'sp', top);
    if (['countdown', 'racing', 'find', 'finalstretch', 'stopdialog'].includes(STATE)) {
      if (STATE === 'countdown') el('button', 'btn', top).innerHTML = `${icon('again')}<span>${PHONE ? '' : t('restart')}</span>`;
      el('button', 'btn', top).innerHTML = `${icon('stop')}<span>${PHONE ? '' : t('stop')}</span>`;
    }
    if (STATE === 'skip') { const b = el('button', 'btn primary focus', top); b.textContent = t('skip'); if (PHONE) b.style.fontSize = '18px'; }
    if (!PHONE) {
      const g = el('div', '', top); g.style.cssText = 'display:flex;gap:6px';
      el('button', 'tog on', g, 'VI'); el('button', 'tog', g, 'EN');
      el('button', 'tog', top).innerHTML = icon('sound'); el('button', 'tog', top).innerHTML = icon('full');
    }
  }

  function findControls(parent) {
    const f = el('div', 'find', parent);
    const lb = el('label', '', f); lb.innerHTML = icon('find') + `<span>${t('find')}</span>`; lb.style.cssText = 'display:flex;gap:6px;align-items:center';
    const inp = el('input', '', f); inp.setAttribute('aria-label', t('find'));
    if (PHONE) inp.style.width = '120px';
    if (FIND) inp.value = name(followed);
    if (STATE === 'ready') return f; // Find works on the start line (FR-26); Follow the leader only while racing
    const b = el('button', 'btn', parent); b.innerHTML = `${icon('follow')}<span>${t('follow')}</span>`; b.setAttribute('aria-pressed', String(!FIND));
    if (!FIND) b.style.borderColor = 'var(--signal)';
    return f;
  }

  // ---------- code-drawn pixel scenery (FR-62): sky, two parallax layers, textured track, markers every 10%, finish line ----------
  function drawScene(c) {
    const px = PHONE ? 2 : 4; // one scenery pixel = 4 screen px on desktop
    const cw = Math.ceil(W / px), ch = Math.ceil((RACE_BOT - RACE_TOP) / px);
    c.width = cw; c.height = ch;
    const g = c.getContext('2d');
    const Y = (y) => Math.round((vy(y) - RACE_TOP) / px);
    const X = (x) => Math.round(x / px);
    const hash = (i) => { let h = (i * 2654435761) >>> 0; h ^= h >>> 13; return (h % 1000) / 1000; };
    const [tTop, tBot] = D.track.map(Y);
    // sky
    g.fillStyle = '#ffd9b0'; g.fillRect(0, 0, cw, tTop);
    g.fillStyle = '#ffe7cc'; for (let i = 0; i < 6; i++) { const x = Math.round(((hash(i) * 1.3 - camPos * 0.05 * 40) % 1.3 + 1.3) % 1.3 * cw) - 20, y = 4 + Math.round(hash(i + 9) * tTop * 0.3); g.fillRect(x, y, 22, 3); g.fillRect(x + 4, y - 2, 12, 2); }
    // far layer: hills, parallax 0.15
    const far = camPos / span * 0.15 * cw;
    g.fillStyle = '#e6b08f';
    for (let x = 0; x < cw; x++) { const k = (x + far) / 38; const hgt = 10 + Math.round(8 * Math.sin(k) + 5 * Math.sin(k * 2.3 + 1)); g.fillRect(x, tTop - hgt - 10, 1, hgt + 10); }
    // near layer: trees and a fence, parallax 0.5
    const near = camPos / span * 0.5 * cw;
    for (let i = -2; i < cw / 26 + 2; i++) {
      const wxp = Math.round(i * 26 - (near % 26)); const seed = Math.floor((near / 26)) + i;
      if (hash(seed) > 0.45) { const s = 5 + Math.round(hash(seed + 3) * 4), cx = wxp + s, cy = tTop - 6 - s; g.fillStyle = '#7a4d2f'; g.fillRect(cx - 1, cy, 2, s + 2); for (let yy = -s; yy <= s; yy++) for (let xx = -s; xx <= s; xx++) if (xx * xx + yy * yy <= s * s) { g.fillStyle = xx + yy > s * 0.4 ? '#3d7f57' : xx + yy < -s * 0.9 ? '#78bf8f' : '#4f9c6e'; g.fillRect(cx + xx, cy + yy, 1, 1); } }
    }
    g.fillStyle = '#8a5a3a'; for (let x = -(Math.round(near) % 8); x < cw; x += 8) g.fillRect(x, tTop - 6, 1, 6); g.fillRect(0, tTop - 5, cw, 1);
    // field band and track
    g.fillStyle = '#6dbe8b'; g.fillRect(0, tTop - 1, cw, 2); g.fillRect(0, tBot, cw, ch - tBot);
    g.fillStyle = '#c98b5a'; g.fillRect(0, tTop + 1, cw, tBot - tTop - 1);
    // track texture: fixed to the world, moves at 1.0
    const wOff = Math.round((camPos / span) * cw);
    for (let y = tTop + 1; y < tBot; y += 2) for (let x = 0; x < cw; x += 3) { const hh = hash((x + wOff) * 977 + y * 131); if (hh > 0.86) { g.fillStyle = hh > 0.95 ? '#b37548' : '#d69c6c'; g.fillRect(x, y, 1, 1); } }
    // row lines
    for (let r = 0; r < D.rows; r++) {
      const yb = Y(D.base(r)) + 1;
      g.fillStyle = DIR === 'b' && r % 2 ? 'rgba(160,96,60,0.25)' : 'rgba(0,0,0,0)';
      if (DIR === 'b') g.fillRect(0, Y(D.base(r) - 82) + 1, cw, Y(D.base(r)) - Y(D.base(r) - 82));
      g.fillStyle = 'rgba(255,240,220,0.8)';
      const dash = DIR === 'a' ? 1 : 0;
      for (let x = -(wOff % 8); x < cw; x += dash ? 8 : 1) g.fillRect(x, yb, dash ? 4 : 1, 1);
    }
    // board squares (C): one square per 1% of the track
    if (DIR === 'c') {
      for (let k = 0; k <= 100; k++) { const x = X(wx(k / 100)); if (x < -60 || x > cw + 60) continue; g.fillStyle = k % 10 ? 'rgba(255,240,220,0.55)' : '#241b5e'; g.fillRect(x, tTop + 1, k % 10 ? 1 : 2, tBot - tTop); }
    }
    // distance markers every 10% and the finish line
    for (let k = 1; k <= 10; k++) {
      const x = X(wx(k / 10)); if (x < -20 || x > cw + 20) continue;
      if (k === 10) { for (let y = tTop + 1; y < tBot; y += 2) for (let i = 0; i < 4; i++) { g.fillStyle = (y / 2 + i) % 2 ? '#241b5e' : '#ffffff'; g.fillRect(x + i * 2 - 4, y, 2, 2); } }
      else { g.fillStyle = '#241b5e'; g.fillRect(x, tTop - 10, 1, 10); if (DIR !== 'c') { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x, tTop + 1, 1, tBot - tTop); } }
    }
    // start line
    const xs = X(wx(0)); if (xs > -10 && xs < cw + 10) { g.fillStyle = '#ffffff'; g.fillRect(xs - 1, tTop + 1, 2, tBot - tTop); }
    // marker labels in HTML (R-010)
    for (let k = 1; k <= 9; k++) { const x = wx(k / 10); if (x < 0 || x > W) continue; const l = el('div', '', race, `${k * 10}%`); l.style.cssText = `position:absolute;left:${x - 26}px;width:52px;text-align:center;top:${vy(D.track[0]) - RACE_TOP - (PHONE ? 30 : 46)}px;font:600 ${PHONE ? 11 : 15}px var(--f-ui);color:#fff;background:var(--plate);border-radius:6px;padding:${PHONE ? 1 : 3}px 0`; }
    if (DIR === 'c') for (let k = 0; k <= 100; k++) { const x = wx((k + 0.5) / 100); if (x < 0 || x > W || k === 100) continue; const l = el('div', 'd', race, String(k + 1)); l.style.cssText = `position:absolute;left:${x - 40}px;width:80px;text-align:center;top:${vy(D.track[1]) - RACE_TOP - (PHONE ? 22 : 58)}px;font-size:${PHONE ? 18 : 52}px;color:rgba(255,240,220,0.75);line-height:1`; }
  }

  // ---------- figures, draw rule, tags ----------
  function drawFigures() {
    const cellUrl = (lane, anim) => `../../../../../public/art/sprites/${roleId(lane)}/${anim}.png`;
    const boxes = cands.map((lane) => { const rank = ranked.indexOf(lane);
      const row = lane % D.rows; const isF = lane === followed; const s = isF ? 1.0 : D.scale(row);
      const cell = 128 * s * K; const x = wx(pos[lane]); const y = vy(D.base(row));
      const fw = 50 * s * K, fh = 104 * s * K;
      return { lane, rank, row, s, cell, x, y, fig: { x0: x - fw / 2, x1: x + fw / 2, y0: y - fh, y1: y } };
    });
    const inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    const area = (a) => (a.x1 - a.x0) * (a.y1 - a.y0);
    const drawn = [];
    // Draw rule (A-169): the followed runner and the leader are never skipped; every other figure, in rank order, yields when it would cover a drawn one by more than 20%.
    const order = [...boxes].sort((p, q) => (q.lane === followed) - (p.lane === followed) || (q.rank === 0) - (p.rank === 0) || p.rank - q.rank);
    for (const b of order) if (b.x < -20 || b.x > W + 20) continue; else if (b.lane === followed || b.rank === 0 || !drawn.some((q) => inter(q.fig, b.fig) / Math.min(area(q.fig), area(b.fig)) > 0.2)) drawn.push(b);
    drawn.sort((p, q) => p.row - q.row || p.s - q.s); // back rows first
    for (const b of drawn) {
      const f = el('div', 'fig shadowed', stage);
      const winnerPose = (STATE === 'finishing' || STATE === 'skip' || STATE === 'verification') && b.lane === podium[0];
      const anim = ['ready', 'countdown'].includes(STATE) ? 'idle' : winnerPose ? 'victory' : 'run';
      const fr = STATE.startsWith('verification') ? 0 : (b.lane * 3) % 8;
      f.style.cssText = `left:${b.x - b.cell / 2}px;top:${b.y - b.cell * 120 / 128}px;width:${b.cell}px;height:${b.cell}px;background-image:url(${cellUrl(b.lane, anim)});background-size:800% 100%;background-position:${(fr / 7) * 100}% 0;z-index:${2 + b.row}`;
      f.setAttribute('aria-hidden', 'true');
    }
    // Tags (FR-52): HTML, 18 code points then "…"; walk in rank order, the leader and the followed runner first; a tag that would overlap a shown one hides.
    const tagOrder = [...drawn].sort((p, q) => ((q.lane === followed) + (q.rank === 0)) - ((p.lane === followed) + (p.rank === 0)) || p.rank - q.rank);
    const shown = [];
    if (!STATE.startsWith('verification') && STATE !== 'cancelled') for (const b of tagOrder) {
      const tg = el('div', 'tag' + (b.rank === 0 && !PRE ? ' leader' : '') + (b.lane === followed ? ' followed' : ''), stage);
      tg.innerHTML = `${b.lane === followed ? icon('mark', 'mk') : ''}<span class="nm"></span>`; // no rank number: the leaderboard is the one ranked list (FR-17, A-187)
      tg.querySelector('.nm').textContent = cut18(name(b.lane)); // textContent only (R-016)
      tg.lang = 'vi';
      if (PHONE) tg.style.fontSize = '11px', tg.style.padding = '2px 4px', tg.style.gap = '3px';
      const tw = tg.offsetWidth, th = tg.offsetHeight;
      let r;
      if (D.tag === 'inlane') r = { x0: b.fig.x0 - 6 - tw, y0: b.y - (b.fig.y1 - b.fig.y0) * 0.55 };
      else if (D.tag === 'head') r = { x0: b.x - tw / 2, y0: b.fig.y0 - 6 - th };
      else r = { x0: b.x - 10, y0: vy(150 + b.row * 40) + (PHONE ? 0 : 0) };
      if (r.x0 < 4) { if (D.tag === 'inlane') { r.x0 = Math.max(4, b.x - tw / 2); r.y0 = b.fig.y0 - 4 - th; } else r.x0 = 4; } // no room behind: the tag moves above the head, never ahead of the figure
      if (r.x0 + tw > W - 4) r.x0 = W - 4 - tw;
      r.x1 = r.x0 + tw; r.y1 = r.y0 + th;
      tg.style.left = r.x0 + 'px'; tg.style.top = r.y0 + 'px';
      const must = b.lane === followed || b.rank === 0;
      const hit = shown.find((s) => inter(s.r, r) > 0);
      if (hit && must && (hit.b.lane === followed || hit.b.rank === 0)) { r.y0 = hit.r.y0 - th - 4; r.y1 = r.y0 + th; tg.style.top = r.y0 + 'px'; } // leader and followed both stay: stack
      else if (hit) { tg.remove(); continue; }
      shown.push({ b, r, tg });
      if (D.tag === 'stem') { const s = el('div', 'stem', stage); s.style.cssText = `left:${b.x - 1}px;top:${r.y1}px;height:${Math.max(0, b.fig.y0 - r.y1 + 4)}px`; }
    }
    // followed marker on the figure: a ring under the feet (shape, not colour alone)
    const fb = drawn.find((b) => b.lane === followed);
    if (fb && !STATE.startsWith('verification')) { const rg = el('div', 'ring', stage); const w = (fb.fig.x1 - fb.fig.x0) * 1.5; rg.style.cssText = `left:${fb.x - w / 2}px;top:${fb.y - w * 0.18}px;width:${w}px;height:${w * 0.36}px`; }
    window.__mock = { drawn: drawn.length, tags: shown.length, of: boxes.length };
    return { drawn, shown, boxes };
  }

  // ---------- the one ranked list ----------
  function leaderboard() {
    if (STATE.startsWith('verification') || STATE === 'cancelled') return;
    const b = D.board;
    const bd = el('section', 'board', stage); bd.setAttribute('aria-label', t('top10'));
    if (PHONE) {
      bd.style.cssText = `left:0;right:0;top:${TOP}px;height:88px;padding:4px 10px;border-radius:0`;
      el('h2', '', bd, t('top10')).style.cssText = 'font-size:16px;margin:0 0 2px';
      const ol = el('ol', '', bd); ol.style.gridTemplateColumns = '1fr';
      top10.slice(0, 3).forEach((lane, i) => { const li = el('li', i === 0 ? (PRE ? 'fol' : 'lead fol') : '', ol); li.style.minHeight = '22px'; li.style.fontSize = '13px'; el('span', 'n num', li, PRE ? '' : String(i + 1)).style.fontSize = '15px'; const s = el('span', '', li, name(lane)); s.lang = 'vi'; });
      return;
    }
    bd.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px`;
    el('h2', '', bd, PRE ? t('on_line') : t('top10')); // before GO: the first 10 names in lane order, no ranks (Virgo row 24)
    const ol = el('ol', '', bd); ol.style.gridTemplateColumns = `repeat(${b.cols}, 1fr)`; if (b.cols === 2) ol.style.gridAutoFlow = 'column', ol.style.gridTemplateRows = 'repeat(5, auto)';
    top10.forEach((lane, i) => {
      const li = el('li', (i === 0 && !PRE ? 'lead ' : '') + (lane === followed ? 'fol ' : '') + '', ol);
      el('span', 'n num', li, PRE ? '' : String(i + 1));
      const s = el('span', '', li, name(lane)); s.lang = 'vi';
    });
    // FR-47: shrink 15 → 13 px, then wrap; never shorten
    for (const s of ol.querySelectorAll('li span:last-child')) { let f = 15; while (s.scrollWidth > s.clientWidth && f > 13) s.style.fontSize = --f + 'px'; }
  }

  function bottomBand() {
    const band = el('div', 'band'); band.style.height = BAND + 'px';
    if (PHONE) { band.style.flexWrap = 'wrap'; band.style.padding = '6px 10px'; band.style.gap = '6px'; band.style.alignContent = 'center'; }
    if (DIR === 'c' && !PHONE) return boardPath(band);
    if (!['countdown', 'verification', 'verification-timeout', 'cancelled'].includes(STATE)) {
      const f = findControls(band);
      if (PHONE) { band.querySelector('.btn span')?.replaceChildren(); f.querySelector('label span').remove(); }
    }
    if (STATE === 'ready') { const b = el('button', 'btn primary focus', band); b.textContent = t('start'); el('button', 'btn', band, t('new_race')); }
    if (DIR === 'c' && PHONE) return boardPath(band);
    progress(band);
  }

  function progress(band) {
    const pr = el('div', 'prog', band); pr.setAttribute('role', 'img');
    if (PHONE) pr.style.flex = '1 1 100%';
    const lead = pos[leader];
    pr.setAttribute('aria-label', `${t('leader_pct', { p: Math.round(lead * 100) })}`);
    const wpx = PHONE ? W - 20 : (band.clientWidth - [...band.children].slice(0, -1).reduce((a, c) => a + c.offsetWidth + 16, 0) - 48);
    el('div', 'line', pr);
    const X = (p) => p * wpx;
    el('span', 'lbl', pr, t('start_line')).style.left = '0px';
    const fl = el('span', 'lbl', pr, t('finish_line')); fl.style.right = '0px';
    const win = el('div', 'win', pr); const w0 = camPos - focusX * span; win.style.left = X(Math.max(0, w0)) + 'px'; win.style.width = Math.max(6, X(span)) + 'px'; win.title = t('view');
    for (const p of pos) { const tk = el('div', 'tick', pr); tk.style.left = X(Math.min(1, p)) + 'px'; }
    const lm = el('div', 'leadmk', pr); lm.style.left = Math.min(wpx - 10, X(Math.min(1, lead))) + 'px'; if (PRE) lm.remove();
    if (FIND) { const pin = el('span', 'pct', pr); pin.lang = 'vi'; pin.textContent = name(followed); pin.style.cssText += `;left:${Math.max(0, X(pos[followed]) - 60)}px;top:46px;color:#fff;font-size:13px`; }
    const fm = el('div', 'folmk', pr); fm.style.left = Math.min(wpx - 10, X(Math.min(1, pos[followed]))) + 'px';
    const pc = el('span', 'pct num', pr, t('leader_pct', { p: Math.round(Math.min(1, lead) * 100) })); pc.style.left = Math.min(wpx - 200, Math.max(70, X(lead) - 50)) + 'px'; if (PRE) pc.remove();
    if (FIND) pr.querySelector('.lbl:last-child')?.remove();
    el('span', 'lbl', pr, t('participants', { n: N })).style.cssText = `left:${PHONE ? 0 : 0}px;top:${PHONE ? 50 : 48}px`;
  }

  // C: the progress bar promoted to a board path, 100 squares, every runner a token stacked on its square
  function boardPath(band) {
    if (!PHONE && ['ready', 'countdown'].includes(STATE)) { if (STATE === 'ready') { const b = el('button', 'btn primary focus', band); b.textContent = t('start'); el('button', 'btn', band, t('new_race')); } }
    const pr = el('div', 'prog', band); pr.style.height = PHONE ? '60px' : '84px'; if (PHONE) pr.style.flex = '1 1 100%';
    const wpx = pr.clientWidth || (W - 48);
    const sq = wpx / 100, baseY = PHONE ? 50 : 62, tok = 2, cap = PHONE ? 14 : 18;
    const bins = Array.from({ length: 100 }, () => []);
    pos.forEach((p, lane) => bins[Math.min(99, Math.floor(p * 100))].push(lane));
    const cvs = el('canvas', '', pr); cvs.width = wpx; cvs.height = baseY + 4; cvs.style.cssText = 'position:absolute;left:0;top:0';
    const g = cvs.getContext('2d');
    for (let k = 0; k < 100; k++) {
      g.fillStyle = k % 10 === 9 ? '#8f86d6' : k % 2 ? '#3a2f7a' : '#463a8c'; g.fillRect(k * sq, baseY, sq - 1, 4);
      bins[k].sort((a, b) => pos[b] - pos[a]).slice(0, cap).forEach((lane, i) => { g.fillStyle = lane === leader ? '#ffd23f' : top10.includes(lane) ? '#ffffff' : '#c9c3ee'; g.fillRect(k * sq + 1, baseY - (i + 1) * (tok + 1), sq - 3, tok); });
      if (bins[k].length > cap) { g.fillStyle = '#ffffff'; g.fillRect(k * sq, baseY - cap * (tok + 1) - 3, sq - 1, 1); } // capped stack: a hairline on top means more
    }
    const win = el('div', 'win', pr); win.style.cssText = `left:${(camPos - focusX * span) * wpx}px;width:${Math.max(6, span * wpx)}px;top:0;height:${baseY + 6}px`;
    const pc = el('span', 'pct num', pr, t('leader_pct', { p: Math.round(Math.min(1, pos[leader]) * 100) })); pc.style.cssText += `;left:${Math.min(wpx - 110, pos[leader] * wpx + 12)}px;top:${PHONE ? 0 : 4}px`;
    el('span', 'lbl', pr, t('participants', { n: N })).style.cssText = `left:0;top:0;${PHONE ? 'display:none' : ''}`;
  }

  // ---------- state overlays ----------
  function overlays() {
    const mid = (RACE_TOP + RACE_BOT) / 2;
    if (STATE === 'countdown') { const c = el('div', 'count num', stage, '2'); if (PHONE) c.style.fontSize = '140px'; }
    if (STATE === 'racing' && !PHONE) { const a = el('div', 'announce', stage); a.style.top = (RACE_TOP + 16) + 'px'; a.style.left = DIR === 'c' ? '540px' : '50%'; a.setAttribute('role', 'status'); a.textContent = t('lead_change', { name: name(leader) }); }
    if (STATE === 'finalstretch') {
      const box = el('div', 'announce', stage); box.style.cssText += `;top:${RACE_TOP + (PHONE ? 60 : 12)}px;display:flex;align-items:baseline;gap:16px;padding:8px 24px${DIR === 'c' && !PHONE ? ';left:560px' : ''}`;
      el('span', '', box, t('final_stretch')).style.fontSize = PHONE ? '20px' : '34px';
      const ck = el('span', 'num', box, CLOCK); ck.style.cssText = `font-size:${PHONE ? 56 : 120}px;color:var(--signal);line-height:1`; ck.setAttribute('role', 'timer');
    }
    if (STATE === 'finishing' || STATE === 'skip') winnerCard();
    if (STATE === 'stopdialog') stopDialog();
    if (STATE === 'cancelled') { el('div', 'scrim', stage); const p = el('div', 'panel', stage); p.setAttribute('role', 'alert'); p.style.cssText += `;left:50%;top:${mid - 70}px;transform:translateX(-50%);text-align:center;min-width:${PHONE ? 300 : 640}px`; el('h1', '', p, t('cancelled')).style.fontSize = PHONE ? '26px' : '48px'; el('p', '', p, t('standings') + '…').style.margin = '0'; }
    if (STATE.startsWith('verification')) verification();
    const n = el('div', 'note', stage, `${t('sample')} · ${DIR.toUpperCase()} · ${STATE} · n=${N} · ${window.__mock.drawn}/${window.__mock.of} ${LANG === 'vi' ? 'nhân vật vẽ' : 'drawn'}, ${window.__mock.tags} tag`);
    n.style.zIndex = 40; n.style.bottom = '2px';
  }

  function winnerCard() {
    const w = podium[0]; const c = el('div', 'wcard', stage);
    const bdr = document.querySelector('.board').getBoundingClientRect();
    c.style.cssText += PHONE ? `;left:8px;right:8px;top:${RACE_TOP + 6}px;padding:8px 12px` : `;right:${W - bdr.right}px;top:${bdr.bottom + 12}px;width:${Math.max(bdr.width, 420)}px`;
    el('span', 'k', c, `${t('winner')} · ${t('crossed', { t: num(times[0], 2) })}`);
    const nm = el('span', 'nm', c, name(w)); nm.lang = 'vi'; if (PHONE) nm.style.fontSize = '22px';
    const rl = el('span', 'rl', c, role(w)[LANG]);
  }

  function stopDialog() {
    el('div', 'scrim', stage).style.top = TOP + 'px';
    const p = el('div', 'panel', stage); p.setAttribute('role', 'alertdialog'); p.setAttribute('aria-modal', 'true');
    p.style.cssText += `;left:50%;top:${PHONE ? 220 : 320}px;transform:translateX(-50%);width:${PHONE ? 330 : 620}px`;
    el('h2', '', p, t('stop_title')).style.fontSize = '40px';
    el('p', '', p, t('stop_body')).style.cssText = 'font-size:17px;line-height:1.4;margin:0 0 20px';
    const r = el('div', '', p); r.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap';
    const k = el('button', 'btn light focus', r, t('stop_cancel')); k.style.cssText = 'border-color:var(--plate);outline-color:#c8401c';
    const s = el('button', 'btn', r, t('stop_confirm')); s.style.cssText = 'background:var(--error);border-color:var(--error);color:#fff';
  }

  // Verification: the referee's 2.5 s beat. Still from the recorded deciding-step positions (FR-58, FR-69); nothing re-decided.
  function verification() {
    const timeout = STATE === 'verification-timeout';
    const s = el('div', 'scrim', stage); s.style.background = 'rgba(36,27,94,0.35)';
    if (!timeout) { const fx = wx(1); const ln = el('div', '', stage); ln.style.cssText = `position:absolute;left:${fx - 2}px;top:${RACE_TOP}px;width:4px;height:${RACE_BOT - RACE_TOP}px;background:var(--signal);z-index:12;box-shadow:0 0 0 2px var(--plate)`; }
    const p = el('div', 'panel', stage); p.setAttribute('role', 'status');
    p.style.cssText += PHONE ? `;left:8px;right:8px;top:${TOP + 8}px;padding:14px 16px` : `;right:32px;top:${RACE_TOP + 24}px;width:700px`;
    const k = el('div', '', p); k.innerHTML = `${icon(timeout ? 'dice' : 'check')}<span></span>`; k.style.cssText = 'display:flex;gap:8px;align-items:center;font-weight:600;color:var(--plate);font-size:16px'; k.querySelector('span').textContent = t('ref');
    el('h2', '', p, timeout ? t('random') : t('ref_title')).style.fontSize = PHONE ? '28px' : '44px';
    const ol = el('ol', '', p); ol.style.cssText = 'list-style:none;padding:0;margin:0 0 10px;display:grid;gap:6px';
    podium.forEach((lane, i) => {
      const li = el('li', '', ol); li.style.cssText = `display:grid;grid-template-columns:${PHONE ? '28px 1fr' : '36px 1fr auto'};gap:8px;align-items:baseline;font-size:${PHONE ? 15 : 18}px;font-weight:600`;
      el('span', 'd num', li, String(i + 1)).style.cssText = `font-size:${PHONE ? 22 : 28}px;color:var(--plate)`;
      const nm = el('span', '', li, name(lane)); nm.lang = 'vi';
      const v = el('span', 'num', li, timeout ? t('ref_random', { m: N - i }) : `${num(times[i], 2)} s`);
      v.style.cssText = timeout ? `grid-column:2 / -1;font-weight:400;font-size:${PHONE ? 13 : 15}px` : 'font-weight:600';
    });
    el('p', '', p, t('ref_note')).style.cssText = `margin:0;font-size:${PHONE ? 12 : 14}px;line-height:1.4`;
    const bar = el('div', '', p); bar.style.cssText = 'margin-top:12px;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--plate) 60%,#e6e3ef 60%)';
    bar.setAttribute('aria-hidden', 'true');
  }

  // ---------- flow screens ----------
  function shell(dark) { const s = el('div', 'screen' + (dark ? ' dark' : '')); const tb = el('div', 'top', s); tb.style.height = '72px'; tb.style.background = 'var(--plate)'; el('div', 'brand', tb, 'MA SÓI RACE'); el('div', 'sp', tb); const g = el('div', '', tb); g.style.cssText = 'display:flex;gap:6px'; el('button', 'tog on', g, 'VI'); el('button', 'tog', g, 'EN'); el('button', 'tog', tb).innerHTML = icon('sound'); el('button', 'tog', tb).innerHTML = icon('full'); if (PHONE) tb.style.cssText += ';height:52px;padding:0 10px'; return s; }
  function rules() {
    const s = shell(true);
    const c = el('div', 'card', s); c.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;top:80px;padding:22px' : 'position:absolute;left:50%;top:170px;transform:translateX(-50%);width:880px;padding:44px 52px';
    el('h1', 'd', c, t('rules_title')).style.cssText = `margin:0 0 20px;color:var(--plate);font-size:${PHONE ? 34 : 60}px;line-height:1.15`;
    [['rule1', 'look'], ['rule2', 'check'], ['rule3', 'dice']].forEach(([k, ic]) => { const r = el('div', '', c); r.style.cssText = `display:grid;grid-template-columns:${PHONE ? 32 : 48}px 1fr;gap:14px;align-items:start;margin:0 0 18px;font-size:${PHONE ? 17 : 22}px;line-height:1.4`; r.innerHTML = icon(ic) + '<span></span>'; r.querySelector('svg').style.cssText = `width:${PHONE ? 28 : 40}px;height:${PHONE ? 28 : 40}px;color:var(--plate)`; r.lastChild.textContent = t(k); });
    const b = el('button', 'btn primary focus', c, t('cont')); b.style.marginTop = '10px';
    el('p', '', c, t('credit')).style.cssText = 'font-size:14px;margin:22px 0 0;color:var(--ink)';
  }
  function setup() {
    const s = shell(false);
    const L = el('div', '', s); L.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;top:68px' : 'position:absolute;left:96px;top:110px;width:780px';
    el('h1', 'd', L, t('setup')).style.cssText = `font-size:${PHONE ? 34 : 56}px;margin:0 0 20px;color:var(--plate);line-height:1.15`;
    el('div', '', L, t('clock')).style.cssText = 'font-weight:600;font-size:17px;margin-bottom:8px';
    const seg = el('div', '', L); seg.setAttribute('role', 'radiogroup'); seg.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    [30, 60, 90, 120, 180, 300].forEach((v) => { const b = el('button', 'btn', seg, `${v} s`); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(v === 60)); b.style.cssText = v === 60 ? 'background:var(--plate);color:#fff;border-color:var(--plate);min-width:76px;justify-content:center' : 'color:var(--plate);border-color:var(--plate);min-width:76px;justify-content:center'; if (v === 60) b.innerHTML = icon('check') + '60 s'; });
    const w = el('p', 'num', L, t('window', { a: 51, b: 57 })); w.setAttribute('aria-live', 'polite'); w.style.cssText = 'font-size:17px;margin:12px 0 4px;font-weight:600';
    el('p', '', L, t('fixed')).style.cssText = 'font-size:15px;margin:0 0 18px';
    const cb = el('label', '', L); cb.style.cssText = 'display:flex;gap:10px;align-items:center;font-size:17px;min-height:44px'; cb.innerHTML = '<span style="width:24px;height:24px;border-radius:5px;background:var(--plate);display:inline-flex;align-items:center;justify-content:center;color:#fff">' + icon('check') + '</span><span></span>'; cb.lastChild.textContent = t('show_rules');
    el('div', '', L, t('names')).style.cssText = 'font-weight:600;font-size:17px;margin:18px 0 8px';
    const ta = el('div', 'card', L); ta.style.cssText = `height:${PHONE ? 170 : 300}px;padding:12px 14px;font-size:16px;line-height:1.5;overflow:hidden;border:2px solid var(--plate)`; ta.lang = 'vi'; ta.textContent = NAMES.slice(0, N).join('\n'); ta.style.whiteSpace = 'pre';
    const row = el('div', '', L); row.style.cssText = 'display:flex;gap:16px;align-items:center;margin-top:14px'; el('span', 'num', row, `${N} / 200`).style.fontWeight = '600'; const d = el('button', 'btn primary focus', row, t('deal'));
    el('p', '', s, t('credit')).style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;bottom:6px;font-size:13px' : 'position:absolute;left:96px;bottom:24px;font-size:15px';
  }
  function reveal() {
    const s = shell(false);
    const hd = el('div', '', s); hd.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;top:64px' : 'position:absolute;left:48px;right:48px;top:92px;display:flex;align-items:center;gap:18px';
    el('h1', 'd', hd, t('reveal')).style.cssText = `font-size:${PHONE ? 30 : 48}px;margin:0;color:var(--plate)`;
    el('span', 'num', hd, `${t('participants', { n: N })}`).style.fontWeight = '600';
    const bg = el('span', 'facchip', hd, t('badge')); bg.style.cssText += ';background:var(--plate);color:#fff';
    const groups = {}; for (let l = 0; l < N; l++) (groups[role(l).f] ||= []).push(l);
    const body = el('div', '', s); body.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;top:150px;bottom:110px;overflow:hidden' : 'position:absolute;left:48px;right:48px;top:170px;bottom:120px;overflow:hidden;columns:2;column-gap:28px';
    const FC = { VILLAGE: ['#d4ac67', '#1a1a1a'], WEREWOLF: ['#a94a48', '#fff'], INDEPENDENT: ['#8062a8', '#fff'], SPECIAL: ['#57969b', '#1a1a1a'] };
    for (const f of ['VILLAGE', 'WEREWOLF', 'INDEPENDENT', 'SPECIAL']) {
      if (!groups[f]) continue;
      const h = el('div', '', body); h.style.cssText = 'display:flex;gap:10px;align-items:center;margin:6px 0;break-inside:avoid';
      const ch = el('span', 'facchip', h, t('f_' + f)); ch.style.cssText += `;background:${FC[f][0]};color:${FC[f][1]}`;
      el('span', 'num', h, t('people', { n: groups[f].length })).style.fontWeight = '600';
      const grid = el('div', '', body); grid.style.cssText = `display:grid;grid-template-columns:repeat(${PHONE ? 2 : 3},1fr);gap:6px;margin-bottom:8px`;
      groups[f].sort((a, b) => name(a).localeCompare(name(b), 'vi')).forEach((l) => { const c = el('div', 'card', grid); c.style.cssText = 'padding:6px 8px;display:grid;grid-template-columns:36px 1fr;gap:8px;align-items:center;break-inside:avoid'; const pt = el('div', '', c); pt.style.cssText = `width:36px;height:36px;border-radius:6px;background:${FC[f][0]};box-shadow:inset 0 0 0 2px var(--plate)`; const tx = el('div', '', c); const nm = el('div', '', tx, name(l)); nm.lang = 'vi'; nm.style.cssText = 'font-weight:600;font-size:14px;line-height:1.2'; const rl = el('div', '', tx, role(l)[LANG]); rl.style.cssText = 'font-size:12.5px;line-height:1.2;color:#4a3f8f'; });
    }
    const ft = el('div', '', s); ft.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;bottom:12px;display:flex;flex-direction:column;gap:8px' : 'position:absolute;left:48px;right:48px;bottom:28px;display:flex;gap:16px;align-items:center';
    el('button', 'btn', ft, t('new_race')).style.cssText = 'color:var(--plate);border-color:var(--plate)';
    el('div', 'sp', ft);
    el('button', 'btn primary focus', ft, t('to_line')).style.cssText = 'background:var(--plate);color:#fff;border-color:var(--plate)';
  }
  function podiumScreen() {
    const s = shell(true);
    // confetti: decorative, aria-hidden, top band only
    const cf = el('div', '', s); cf.setAttribute('aria-hidden', 'true'); cf.style.cssText = `position:absolute;left:0;right:0;top:${PHONE ? 52 : 72}px;height:${PHONE ? 60 : 150}px;overflow:hidden`;
    const cols = ['#ffd23f', '#ffffff', '#d4ac67', '#57969b', '#a94a48', '#8062a8'];
    for (let i = 0; i < (PHONE ? 30 : 90); i++) { const d = el('i', '', cf); d.style.cssText = `position:absolute;left:${(i * 137) % 100}%;top:${(i * 53) % 90}%;width:${8 + (i % 3) * 2}px;height:${6 + (i % 2) * 4}px;background:${cols[i % 6]};transform:rotate(${i * 29}deg)`; }
    el('h1', 'd', s, t('podium')).style.cssText = `position:absolute;left:0;right:0;top:${PHONE ? 70 : 110}px;text-align:center;font-size:${PHONE ? 34 : 64}px;margin:0;color:#fff`;
    const order = PHONE ? [0, 1, 2] : [1, 0, 2];
    const wrap = el('div', '', s); wrap.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;top:130px;display:grid;gap:10px' : 'position:absolute;left:200px;right:200px;bottom:150px;display:grid;grid-template-columns:1fr 1.25fr 1fr;align-items:end;gap:24px';
    order.forEach((i) => {
      const lane = podium[i]; const col = el('div', '', wrap); col.style.cssText = 'display:grid;justify-items:center;gap:8px;text-align:center';
      const cell = PHONE ? (i === 0 ? 128 : 0) : (i === 0 ? 384 : 192);
      if (cell) { const f = el('div', 'fig', col); f.style.cssText = `position:relative;width:${cell}px;height:${cell}px;background-image:url(../../../../../public/art/sprites/${roleId(lane)}/${i === 0 ? 'victory' : 'idle'}.png);background-size:800% 100%;background-position:${i === 0 ? '42.8%' : '0%'} 0`; }
      const blk = el('div', '', col); blk.style.cssText = `width:100%;background:${i === 0 ? 'var(--signal)' : 'var(--plate-2)'};color:${i === 0 ? 'var(--plate)' : '#fff'};border-radius:14px 14px 0 0;padding:${PHONE ? '10px 12px' : '18px 18px ' + (i === 0 ? 70 : i === 1 ? 40 : 20) + 'px'}`;
      el('div', 'd num', blk, String(i + 1)).style.cssText = `font-size:${PHONE ? 30 : 56}px;line-height:1`;
      const nm = el('div', 'd', blk, name(lane)); nm.lang = 'vi'; nm.style.cssText = `font-size:${PHONE ? 22 : i === 0 ? 40 : 30}px;line-height:1.15`;
      el('div', '', blk, role(lane)[LANG]).style.cssText = 'font-size:16px;line-height:1.2;margin-top:4px';
      el('div', 'num', blk, P.get('timeout') && i > 0 ? t('random') : `${num(times[i], 2)} s`).style.cssText = 'font-weight:600;margin-top:6px;font-size:16px';
    });
    const ft = el('div', '', s); ft.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;bottom:14px;display:grid;gap:8px' : 'position:absolute;left:0;right:0;bottom:48px;display:flex;justify-content:center;gap:16px';
    el('button', 'btn primary focus', ft, t('final'));
    el('button', 'btn', ft, t('race_again')).innerHTML = icon('again') + `<span>${t('race_again')}</span>`;
    el('button', 'btn', ft, t('new_race'));
  }
  function list(s, title, mark, stopped) {
    const hd = el('div', '', s); hd.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;top:64px' : 'position:absolute;left:96px;right:96px;top:96px;display:flex;align-items:center;gap:20px';
    el('h1', 'd', hd, title).style.cssText = `font-size:${PHONE ? 34 : 56}px;margin:0;color:#fff`;
    if (mark) { const m = el('span', 'facchip', hd, mark); m.style.cssText += ';background:var(--surface);color:var(--error);font-size:16px;padding:6px 12px;border:2px solid var(--error)'; }
    const ol = el('ol', '', s); ol.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;top:150px;bottom:110px;list-style:none;margin:0;padding:0;overflow:hidden' : 'position:absolute;left:96px;right:96px;top:190px;bottom:130px;list-style:none;margin:0;padding:0;columns:2;column-gap:40px';
    const fin = stopped ? 0 : N - 4;
    const shownLanes = N <= 19 ? ranked : [...ranked.slice(0, 12), ...ranked.slice(N - 8)];
    shownLanes.forEach((lane) => {
      const i = ranked.indexOf(lane); const li = el('li', '', ol);
      li.style.cssText = `display:grid;grid-template-columns:44px 1fr ${PHONE ? '' : '1fr'} 110px;gap:10px;align-items:center;min-height:40px;padding:4px 10px;border-radius:8px;break-inside:avoid;margin-bottom:4px;background:${!stopped && i < 3 ? 'var(--plate-2)' : 'transparent'};font-size:16px`;
      el('span', 'd num', li, stopped ? '' : String(i + 1)).style.cssText = `font-size:22px;color:${!stopped && i === 0 ? 'var(--signal)' : 'var(--muted-on-plate)'};text-align:right`;
      const nm = el('span', '', li, name(lane)); nm.lang = 'vi'; nm.style.fontWeight = '600';
      if (!PHONE) el('span', '', li, role(lane)[LANG]).style.cssText = 'font-size:14px;color:var(--muted-on-plate)';
      const v = el('span', 'num', li, stopped ? `${Math.round(Math.min(1, pos[lane]) * 100)}%` : i < fin ? `${num(54.21 + i * 0.19, 2)} s` : t('dnf'));
      v.style.cssText = 'text-align:right;font-weight:600;white-space:nowrap' + (!stopped && i >= fin ? ';color:var(--muted-on-plate);font-weight:400' : '');
      if (N > 19 && i === 11) { const gap = el('li', '', ol, '⋮'); gap.style.cssText = 'text-align:center;color:var(--muted-on-plate);break-inside:avoid'; gap.setAttribute('aria-hidden', 'true'); }
    });
    const ft = el('div', '', s); ft.style.cssText = PHONE ? 'position:absolute;left:12px;right:12px;bottom:14px;display:grid;gap:8px' : 'position:absolute;left:96px;right:96px;bottom:40px;display:flex;gap:16px;justify-content:flex-end';
    if (!stopped) el('button', 'btn primary focus', ft).innerHTML = icon('again') + `<span>${t('race_again')}</span>`;
    el('button', 'btn' + (stopped ? ' primary focus' : ''), ft, t('new_race'));
  }
  function results() { list(shell(true), t('final'), null, false); }
  function standings() { list(shell(true), t('standings'), t('not_result'), true); }

  function done() { document.fonts.ready.then(() => { document.body.dataset.ready = '1'; }); }
})();
