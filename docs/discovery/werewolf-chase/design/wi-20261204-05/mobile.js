// WI-20261204-05 mockups: direction B on phones and tablets. Sample data, not a build.
// URL: mobile.html?state=<racing|ready|countdown|finalstretch|finishing|stopdialog|rules|setup|results|toggles>&n=<19|200>&lang=en&follow=60
// Reads the real viewport; the class comes from A-239 (shorter side) through the same media queries as mobile.css.
// Positions are the built engine's (race-data.js, copied from wi-20261210-01). Draw and hide rules as spec v3, with this spec's caps.
(() => {
  const P = new URLSearchParams(location.search);
  const STATE = P.get('state') || 'racing';
  const N = +(P.get('n') || 200);
  const LANG = P.get('lang') === 'en' ? 'en' : 'vi';
  document.documentElement.lang = LANG;
  const mq = (q) => matchMedia(q).matches;
  const MODE = mq('(max-height: 599.98px) and (orientation: landscape)') ? 'pl'
    : mq('(max-width: 599.98px)') ? 'pp'
    : mq('(min-width: 600px) and (max-height: 1279.98px) and (orientation: portrait)') ? 'tp'
    : mq('(min-height: 600px) and (max-width: 1279.98px) and (orientation: landscape)') ? 'tl' : 'pp';
  document.documentElement.dataset.mode = MODE;
  if (P.get('safe')) { const v = P.get('safe') + 'px'; for (const k of MODE === 'pl' || MODE === 'tl' ? ['--safe-l', '--safe-r'] : ['--safe-t']) document.documentElement.style.setProperty(k, v); if (MODE === 'pl') document.documentElement.style.setProperty('--safe-b', '21px'); }

  const S = {
    vi: { time_left: 'Thời gian còn lại', st_ready: 'Sẵn sàng', st_count: 'Chuẩn bị', st_racing: 'Đang diễn ra', st_final: 'Nước rút', st_finishing: 'Đang về đích',
      stop: 'Dừng đua', restart: 'Đếm lại', top10: 'Top 10', on_line: 'Vạch xuất phát', participants: '{n} người tham gia', find: 'Tìm người chơi', follow: 'Theo dõi dẫn đầu', selected: 'Người chơi đã chọn', following: 'Đang theo dõi', find_panel: 'Tìm người chơi', find_hint: 'Chạm vào ô để mở bàn phím', kb: 'Bàn phím (mô phỏng)', close: 'Đóng', selected: 'Người chơi đã chọn',
      start_line: 'Xuất phát', finish_line: 'Đích', leader_pct: 'Dẫn đầu {p}%', start: 'Bắt đầu đua', new_race: 'Cuộc đua mới', lead_change: '{name} vươn lên dẫn đầu',
      finished: 'Đã về đích {n} / {N}', winner: 'Người thắng', crossed: 'Về đích sau {t} giây', skip: 'Xem kết quả', final_stretch: 'Nước rút',
      final: 'Kết quả chung cuộc', race_again: 'Đua lại', dnf: 'Chưa về đích', stop_title: 'Dừng đua?', ref: 'Trọng tài kiểm tra', ref_title: 'Xác nhận về đích', ref_note: 'Hình chụp từ vị trí đã ghi tại bước quyết định. Không quyết định lại.', cancelled: 'Đã dừng đua, không có người thắng', standings: 'Vị trí lúc dừng', podium: 'Bục trao giải', reveal: 'Vai đã chia', to_line: 'Ra vạch xuất phát', badge: 'Hình tạm', f_VILLAGE: 'Dân Làng', f_WEREWOLF: 'Ma Sói', f_INDEPENDENT: 'Độc Lập', f_SPECIAL: 'Đặc Biệt', people: '{n} người', stop_body: 'Sẽ không có người thắng. Cuộc đua vẫn chạy cho đến khi bạn xác nhận.', stop_cancel: 'Tiếp tục đua', stop_confirm: 'Dừng, không có người thắng',
      rules_title: 'Cách cuộc đua diễn ra', rule1: 'Vai chỉ đổi hình dáng nhân vật, không đổi tốc độ hay cơ hội thắng.', rule2: 'Người đầu tiên chạm vạch đích là người thắng. Hạng 2 và 3 là hai người về đích tiếp theo.', rule3: 'Nếu đồng hồ về 0 mà chưa đủ người về đích, mỗi hạng còn trống được chọn ngẫu nhiên, mọi người chưa có hạng có cơ hội như nhau.', cont: 'Tiếp tục',
      setup: 'Thiết lập cuộc đua', clock: 'Đồng hồ cuộc đua', window: 'Người về đích đầu tiên dự kiến sau {a} đến {b} giây', show_rules: 'Hiện thẻ luật chơi khi bắt đầu', names: 'Người tham gia, mỗi dòng một tên', deal: 'Chia vai', credit: 'Bộ vai: Ma Sói: The Grand Grimoire, bộ vai gốc không chính thức, lấy cảm hứng từ Ultimate Deluxe.', fixed: 'Ba giải: nhất, nhì, ba. Tốc độ được canh theo đồng hồ, như nhau cho mọi người.',
      sound: 'Âm thanh', fullscreen: 'Toàn màn hình', fs_off: 'Trình duyệt này không hỗ trợ toàn màn hình.', lang_group: 'Ngôn ngữ', sample: 'Dữ liệu mẫu' },
    en: { time_left: 'Time left', st_ready: 'Ready', st_count: 'Get ready', st_racing: 'In progress', st_final: 'Final stretch', st_finishing: 'Finishing',
      stop: 'Stop race', restart: 'Restart countdown', top10: 'Top 10', on_line: 'On the start line', participants: '{n} participants', find: 'Find a participant', follow: 'Follow the leader', selected: 'Selected participant', following: 'Following', find_panel: 'Find a player', find_hint: 'Tap the field to open the keyboard', kb: 'Keyboard (simulated)', close: 'Close',
      start_line: 'Start', finish_line: 'Finish', leader_pct: 'Leader {p}%', start: 'Start the race', new_race: 'New race', lead_change: '{name} takes the lead',
      finished: 'Finished {n} / {N}', winner: 'Winner', crossed: 'Crossed after {t} s', skip: 'Skip to results', final_stretch: 'Final stretch',
      final: 'Final results', race_again: 'Race again', dnf: 'DNF', stop_title: 'Stop the race?', ref: 'Referee check', ref_title: 'Finish confirmed', ref_note: 'Still from the positions recorded at the deciding step. Nothing is decided again.', cancelled: 'Race stopped, no winner', standings: 'Positions at stop', podium: 'Podium', reveal: 'The roles are dealt', to_line: 'To the start line', badge: 'Placeholder art', f_VILLAGE: 'Village', f_WEREWOLF: 'Werewolf', f_INDEPENDENT: 'Independent', f_SPECIAL: 'Special', people: '{n} runners', stop_body: 'No winner will be declared. The race keeps running until you confirm.', stop_cancel: 'Keep racing', stop_confirm: 'Stop, no winner',
      rules_title: 'How the race works', rule1: 'A role changes how a character looks, never its speed or its chance to win.', rule2: 'The first runner over the finish line wins. 2nd and 3rd are the next two over the line.', rule3: 'If the clock reaches zero first, each open place goes to a runner picked at random; every runner not yet placed has the same chance.', cont: 'Continue',
      setup: 'Race setup', clock: 'Race clock', window: 'First finish expected at {a} to {b} s', show_rules: 'Show the rules card at the start', names: 'Participants, one name per line', deal: 'Deal the roles', credit: 'Roles: Ma Sói: The Grand Grimoire, an original unofficial roster inspired by Ultimate Deluxe.', fixed: 'Three prizes: 1st, 2nd and 3rd. Pace is set by the clock, the same for everyone.',
      sound: 'Sound', fullscreen: 'Fullscreen', fs_off: 'Fullscreen is not available in this browser.', lang_group: 'Language', sample: 'Sample data' },
  }[LANG];
  const t = (k, v = {}) => S[k].replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const num = (x, d) => (LANG === 'vi' ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
  const cut18 = (s) => { const a = Array.from(s.normalize('NFC')); return a.length > 18 ? a.slice(0, 18).join('').trimEnd() + '…' : s; };
  const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; (parent || document.body).appendChild(e); return e; };
  const ICON = {
    stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>', sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
    muted: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l6 6M22 9l-6 6"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    find: '<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>', follow: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    again: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>', mark: '<path d="M12 3l9 16H3z"/>', chev: '<path d="M6 9l6 6 6-6"/>', check: '<path d="M5 12l5 5 9-10"/>',
    look: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
  };
  const icon = (k, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
  const btn = (parent, cls, label, ic, aria) => { const b = el('button', 'btn ' + (cls || ''), parent); b.innerHTML = (ic ? icon(ic) : '') + (label ? `<span>${label}</span>` : ''); if (aria) b.setAttribute('aria-label', aria); return b; };

  // ---------- data ----------
  const R = window.RACE[N], NAMES = window.SAMPLE_NAMES;
  let name = (lane) => NAMES[lane % NAMES.length];
  R.roles[3] = 'V060';
  const role = (lane) => window.ROLES[R.roles[lane]];
  const FRAME = { findpanel: 'lead0.5', ready: 'start', countdown: 'start', finalstretch: 'lead0.9', finishing: 'finish', verification: 'finish' }[STATE] || 'lead0.5';
  const frame = FRAME === 'start' ? { positions: R.frames['lead0.06'].positions.map(() => 0), top10: [...Array(Math.min(10, N)).keys()] } : R.frames[FRAME];
  const pos = frame.positions;
  const ranked = [...pos.keys()].sort((a, b) => pos[b] - pos[a] || a - b);
  const top10 = frame.top10, leader = top10[0];
  const FOLLOW = P.get('follow') ? ranked[+P.get('follow') - 1] : leader; // follow=k: the k-th ranked runner is followed (a find)
  const PRE = ['ready', 'countdown'].includes(STATE);
  const CLOCK = { ready: '1:00', countdown: '1:00', finalstretch: '0:09', finishing: '0:05' }[STATE] || '0:33';
  const podium = ranked.slice(0, 3), times = [54.21, 54.38, 54.52];
  { const w = podium[0], base = name; name = (lane) => base(lane === w ? 0 : lane === 0 ? w : lane); R.roles[w] = 'V060'; } // winner carries the 40-code-point name and V060

  // ---------- toggles (FR-28): VI|EN pair, sound, fullscreen; ?sound=off, ?fs=off for the other states ----------
  function toggles(parent) {
    const g = el('div', 'toggles', parent);
    const pair = el('div', 'toggles', g); pair.setAttribute('role', 'group'); pair.setAttribute('aria-label', t('lang_group'));
    for (const l of ['vi', 'en']) { const b = el('button', 'tog', pair, l.toUpperCase()); b.lang = l; b.setAttribute('aria-pressed', String(l === LANG)); }
    const muted = P.get('sound') === 'off';
    const s = el('button', 'tog', g); s.innerHTML = icon(muted ? 'muted' : 'sound'); s.setAttribute('aria-label', t('sound')); s.setAttribute('aria-pressed', String(!muted));
    const f = el('button', 'tog', g); f.innerHTML = icon('full'); f.setAttribute('aria-label', t('fullscreen')); f.setAttribute('aria-pressed', 'false');
    if (P.get('fs') === 'off') { f.setAttribute('aria-disabled', 'true'); f.title = t('fs_off'); }
    return g;
  }

  const FLOW = { rules, setup, results, toggles: toggleBoard, podium: podiumScreen, reveal };
  const BEAT = STATE === 'verification' || STATE === 'cancelled'; // still beats: no list, no band, no tags
  if (FLOW[STATE]) { FLOW[STATE](); return done(); }

  // ---------- race screen ----------
  const app = el('div', 'app race-screen');
  const top = el('header', 'top', app);
  if (MODE === 'tl') el('div', 'brand', top, 'MA SÓI RACE');
  const cb = el('div', 'clockbox', top);
  const st = { ready: 'st_ready', countdown: 'st_count', finalstretch: 'st_final', finishing: 'st_finishing' }[STATE] || 'st_racing';
  // Finishing on phones and tablet portrait: the status line carries the finished count (FR-65), so the winner block stays short
  const stEl = el('span', 'status num', cb, STATE === 'finishing' && MODE !== 'tl' ? t('finished', { n: 3, N }) : t(st)); if (STATE === 'finishing') stEl.setAttribute('aria-live', 'polite');
  const ck = el('span', 'clock', cb, CLOCK); ck.setAttribute('role', 'timer'); ck.setAttribute('aria-label', t('time_left'));
  if (STATE === 'finalstretch') ck.style.visibility = 'hidden';
  if (P.get('follow') && (MODE === 'tp' || MODE === 'tl')) { const c = el('span', 'chip findres', top); c.setAttribute('aria-live', 'polite'); c.lang = 'vi'; c.textContent = `${t('selected')}: ${name(FOLLOW)}`; }
  if (P.get('follow') && (MODE === 'pp' || MODE === 'pl')) { const c = el('span', 'srx', top); c.setAttribute('aria-live', 'polite'); c.textContent = `${t('selected')}: ${name(FOLLOW)}`; }
  if (STATE === 'finishing' && MODE === 'tl') { const c = el('span', 'chip num', top, t('finished', { n: 3, N })); c.setAttribute('aria-live', 'polite'); }
  const CAP = 10; // v2 (WI-20261210-01 row 34): the top 10 fit the camera span; every runner in the window is drawn
  const FOUND = P.get('follow') ? FOLLOW : null; // only a found runner is drawn at 1.0x (row 33)
  const KB = !!P.get('kb'); // simulated on-screen keyboard
  if (KB) { document.documentElement.style.setProperty('--kb', (/^\d+$/.test(P.get('kb')) && P.get('kb') !== '1' ? P.get('kb') : '300') + 'px'); document.documentElement.classList.add('kbon'); } // typical phone keyboard heights, portrait and landscape
  const PANEL = STATE === 'findpanel';
  const race = el('main', 'race', app);
  if (BEAT) { el('div', 'sp', top); toggles(top); requestAnimationFrame(() => { drawRace(); beat(); done(); }); return; }
  let progHost, band = null;
  if (MODE === 'pl') { progHost = el('div', 'prog', top); }
  else el('div', 'sp', top);
  if (MODE === 'pp' || MODE === 'tp') { progHost = el('div', 'prog', el('div', 'progstrip', app)); }
  const boardEl = el('section', 'board', MODE === 'pl' || MODE === 'tl' ? race : app);
  if (MODE === 'pp' || MODE === 'tp' || MODE === 'tl') band = el('footer', 'band', app);
  const actHost = MODE === 'pl' || MODE === 'tl' ? top : band;
  // find and follow: icons on phones, field and text on tablets
  if (!['countdown'].includes(STATE)) {
    const fhost = MODE === 'pl' ? top : band;
    if (MODE === 'pp' || MODE === 'pl') btn(fhost, 'icononly', '', 'find', t('find'));
    else { const f = el('label', 'find', fhost); f.innerHTML = icon('find') + (MODE === 'tl' ? `<span>${t('find')}</span>` : ''); const i = el('input', '', f); i.setAttribute('aria-label', t('find')); i.placeholder = t('find'); }
    if (!PRE) { const fb = btn(fhost, 'follow' + (MODE === 'pp' || MODE === 'pl' ? ' icononly' : ''), MODE === 'pp' || MODE === 'pl' ? '' : t('follow'), 'follow', t('follow')); fb.setAttribute('aria-pressed', String(FOLLOW === leader)); }
  }
  if (MODE === 'pp' || MODE === 'tp') el('div', 'grow', band);
  if (STATE === 'ready') { const b = btn(actHost, 'primary focus', t('start')); el('button', 'btn', actHost, t('new_race')); }
  if (STATE === 'countdown') { const short = (MODE === 'pp' || MODE === 'pl') && LANG === 'en'; btn(actHost, '', short ? 'Restart' : t('restart'), 'again', short ? t('restart') : null); btn(actHost, '', t('stop'), 'stop'); } // string delta: restart_short at phone width
  if (['racing', 'finalstretch', 'stopdialog', 'findpanel'].includes(STATE)) btn(actHost, '', t('stop'), 'stop');
  if (STATE === 'finishing') btn(actHost, 'primary focus', t('skip'));
  if (MODE === 'pl' || MODE === 'tl') toggles(top); else toggles(top);
  if (MODE === 'tl') progHost = el('div', 'prog', band);
  if (MODE === 'tl') { const sp = top.querySelector('.sp'); top.insertBefore(sp, top.querySelector('.btn') || top.querySelector('.toggles')); }

  // leaderboard
  if (STATE === 'finishing') { const w = el('div', 'wblock', boardEl); el('span', 'k', w, `${t('winner')} · ${t('crossed', { t: num(times[0], 2) })}`); const nm = el('span', 'nm', w, name(podium[0])); nm.lang = 'vi'; el('span', 'rl', w, role(podium[0])[LANG]); }
  if (MODE === 'tl') el('h2', '', boardEl, PRE ? t('on_line') : t('top10'));
  const ol = el('ol', '', boardEl); ol.id = 'board-list'; ol.setAttribute('aria-label', PRE ? t('on_line') : t('top10'));
  const compact = MODE === 'pp' || MODE === 'pl';
  const expanded = P.get('board') === 'open';
  const rowsShown = compact && !expanded ? top10.slice(0, 1) : top10; // v2: collapsed to the leader row (A-341)
  rowsShown.forEach((lane) => {
    const i = ranked.indexOf(lane);
    const li = el('li', (i === 0 && !PRE ? 'lead ' : '') + (lane === FOLLOW ? 'fol' : ''), ol);
    el('span', 'n num', li, PRE ? '' : String(i + 1));
    const s = el('span', '', li, compact && !expanded ? cut18(name(lane)) : name(lane)); s.lang = 'vi';
    if (compact && !expanded && !PRE) el('span', 'pctl num', li, `${Math.round(Math.min(1, pos[lane]) * 100)}%`);
  });
  if (compact) {
    // the collapsed list is one tappable leader row: the whole row is the disclosure button (44 px)
    boardEl.classList.add('lead1');
    const m = el('button', 'btn more', boardEl); m.setAttribute('aria-expanded', String(expanded)); m.setAttribute('aria-controls', 'board-list');
    m.setAttribute('aria-label', `${PRE ? t('on_line') : t('top10')}`);
    m.innerHTML = `<span class="lbl">${PRE ? t('on_line') : t('top10')}</span>` + icon('chev', 'icon chev');
  }
  // persistent followed-runner ID (A-342): phones in the standings block, tablets in the band
  const folHost = MODE === 'pp' ? top : MODE === 'pl' ? boardEl : null; // phones only (delta A-320, FR-84)
  if (folHost && !(PANEL && MODE === 'pl')) { const f = el('p', 'following', folHost); f.setAttribute('aria-live', 'polite'); f.append(t('following') + ' '); const b = el('b', '', f, cut18(name(FOLLOW))); b.lang = 'vi'; }
  if (PANEL) findPanel();

  requestAnimationFrame(() => { overlays(); drawRace(); progress(progHost); done(); });

  function drawRace() {
    const RW = race.clientWidth, RH = race.clientHeight;
    const px = MODE === 'pp' || MODE === 'pl' ? 2 : 3;
    const ROWS = 5; // row 34: lane mod 5 on every class
    const sky = MODE === 'tp' || MODE === 'tl' ? 64 : 44;
    const trackTop = sky, trackBot = RH - 4, pitch = (trackBot - trackTop) / ROWS;
    const base = (r) => trackTop + (r + 1) * pitch;
    const cellP = 64, cellF = 128; // 0.5x and 1.0x of the 128 px art cell, in CSS px
    const focusX = 0.4, minSpan = STATE === 'finalstretch' ? 0.05 * 0.7 : 0.05;
    const cands0 = top10.slice(0, CAP);
    const cands = cands0.includes(FOLLOW) ? cands0 : [...cands0.slice(0, CAP - 1), FOLLOW];
    const camPos = pos[FOLLOW];
    const behind = Math.max(0, ...cands.map((l) => camPos - pos[l])), ahead = Math.max(0, ...cands.map((l) => pos[l] - camPos));
    const span = Math.min(0.15, Math.max(minSpan, behind / (focusX - 0.03), ahead / (1 - focusX - 0.03)));
    const wx = (p) => focusX * RW + ((p - camPos) / span) * RW;
    window.__geo = { span, camPos, focusX, RW };
    // scenery (spec v3 scene tokens), one scenery pixel = px CSS px
    const cv = el('canvas', 'scene', race); cv.setAttribute('aria-hidden', 'true');
    const cw = Math.ceil(RW / px), ch = Math.ceil(RH / px); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d');
    const Y = (y) => Math.round(y / px), X = (x) => Math.round(x / px);
    const hash = (i) => { let h = (i * 2654435761) >>> 0; h ^= h >>> 13; return (h % 1000) / 1000; };
    const tTop = Y(trackTop), tBot = Y(trackBot);
    g.fillStyle = '#ffd9b0'; g.fillRect(0, 0, cw, tTop);
    const far = camPos / span * 0.15 * cw; g.fillStyle = '#e6b08f';
    for (let x = 0; x < cw; x++) { const k = (x + far) / 30; const hg = 6 + Math.round(5 * Math.sin(k) + 3 * Math.sin(k * 2.3 + 1)); g.fillRect(x, tTop - hg - 4, 1, hg + 4); }
    const near = camPos / span * 0.5 * cw;
    for (let i = -2; i < cw / 20 + 2; i++) { const wxp = Math.round(i * 20 - (near % 20)), seed = Math.floor(near / 20) + i; if (hash(seed) > 0.45) { const s = 3 + Math.round(hash(seed + 3) * 3), cx = wxp + s, cy = tTop - 4 - s; g.fillStyle = '#7a4d2f'; g.fillRect(cx - 1, cy, 2, s + 2); for (let yy = -s; yy <= s; yy++) for (let xx = -s; xx <= s; xx++) if (xx * xx + yy * yy <= s * s) { g.fillStyle = xx + yy > s * 0.4 ? '#3d7f57' : xx + yy < -s * 0.9 ? '#78bf8f' : '#4f9c6e'; g.fillRect(cx + xx, cy + yy, 1, 1); } } }
    g.fillStyle = '#8a5a3a'; for (let x = -(Math.round(near) % 8); x < cw; x += 8) g.fillRect(x, tTop - 4, 1, 4);
    g.fillStyle = '#6dbe8b'; g.fillRect(0, tTop - 1, cw, 2); g.fillRect(0, tBot, cw, ch - tBot);
    g.fillStyle = '#c98b5a'; g.fillRect(0, tTop + 1, cw, tBot - tTop - 1);
    const wOff = Math.round((camPos / span) * cw);
    for (let y = tTop + 1; y < tBot; y += 2) for (let x = 0; x < cw; x += 3) { const hh = hash((x + wOff) * 977 + y * 131); if (hh > 0.86) { g.fillStyle = hh > 0.95 ? '#b37548' : '#d69c6c'; g.fillRect(x, y, 1, 1); } }
    for (let r = 0; r < ROWS; r++) { if (r % 2) { g.fillStyle = 'rgba(160,96,60,0.25)'; g.fillRect(0, Y(base(r) - pitch) + 1, cw, Y(base(r)) - Y(base(r) - pitch)); } g.fillStyle = 'rgba(255,240,220,0.8)'; g.fillRect(0, Y(base(r)) + 1, cw, 1); }
    for (let k = 1; k <= 10; k++) {
      const x = X(wx(k / 10)); if (x < -20 || x > cw + 20) continue;
      if (k === 10) { for (let y = tTop + 1; y < tBot; y++) for (let i = 0; i < 2; i++) { g.fillStyle = (y + i) % 2 ? '#241b5e' : '#ffffff'; g.fillRect(x + i - 1, y, 1, 1); } }
      else { g.fillStyle = '#241b5e'; g.fillRect(x, tTop - 6, 1, 6); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x, tTop + 1, 1, tBot - tTop); }
      const lx = wx(k / 10) - 20; const rr0 = race.getBoundingClientRect(); const under = [...race.querySelectorAll('.announce, .fspanel, .board, .fpanel')].some((o) => { const q = o.getBoundingClientRect(); return lx + rr0.left < q.right + 3 && lx + 40 + rr0.left > q.left - 3 && trackTop - 22 + rr0.top < q.bottom + 3 && trackTop - 6 + rr0.top > q.top - 3; }); if (k < 10 && lx > 4 && lx + 40 < RW - 4 && !under) { /* a chip under a panel or banner is not drawn (A-278) */ const l = el('div', 'mlabel', race, `${k * 10}%`); l.style.left = lx + 'px'; l.style.top = (trackTop - 22) + 'px'; } // a chip that would cross the edge is not drawn (no clipped string)
    }
    const xs = X(wx(0)); if (xs > -10 && xs < cw + 10) { g.fillStyle = '#ffffff'; g.fillRect(xs - 1, tTop + 1, 2, tBot - tTop); }
    // figures and the draw rule (A-169)
    // row 35: a lane-derived depth inside the row, 8 depths, scaled from 11 px per step at a 125 px pitch
    const stagger = (lane) => (((Math.floor(lane / ROWS) * 3) % 8) - 3.5) * 11 * (pitch / 125);
    const boxes = pos.map((_, lane) => { const rank = ranked.indexOf(lane), row = lane % ROWS, isF = lane === FOUND, cell = isF ? cellF : cellP; const x = wx(pos[lane]), y = base(row) + stagger(lane); const fw = cell * 50 / 128, fh = cell * 104 / 128; return { lane, rank, row, cell, x, y, fig: { x0: x - fw / 2, x1: x + fw / 2, y0: y - fh, y1: y } }; });
    const inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    const area = (a) => (a.x1 - a.x0) * (a.y1 - a.y0);
    const order = [...boxes].sort((p, q) => (q.lane === FOLLOW) - (p.lane === FOLLOW) || (q.rank === 0) - (p.rank === 0) || p.rank - q.rank);
    // row 34: every runner whose figure meets the camera window is drawn; no hide rule. Paint by on-screen y (row 35)
    const drawn = order.filter((b) => b.fig.x1 > 0 && b.fig.x0 < RW);
    drawn.sort((p, q) => p.y - q.y);
    for (const b of drawn) {
      const f = el('div', 'fig', race); f.setAttribute('aria-hidden', 'true');
      const anim = PRE ? 'idle' : STATE === 'finishing' && b.lane === podium[0] ? 'victory' : 'run', fr = (b.lane * 3) % 8;
      f.style.cssText = `left:${b.x - b.cell / 2}px;top:${b.y - b.cell * 120 / 128}px;width:${b.cell}px;height:${b.cell}px;background-image:url(../../../../../public/art/sprites/${R.roles[b.lane]}/${anim}.png);background-size:800% 100%;background-position:${(fr / 7) * 100}% 0;z-index:${2 + Math.round(b.y / 4)}`;
    }
    // tags (FR-52): leader and followed first, then rank; a tag that overlaps a shown one hides; tags stay inside the race area and its safe area
    const shown = [];
    // A-278: the banner, FinalStretch panel and a list floating over the race are obstacles; the leader's and followed tags drop below them, others hide
    const rr = race.getBoundingClientRect();
    const obstacles = [...race.querySelectorAll('.announce, .fspanel, .board, .mlabel')].map((e) => { const q = e.getBoundingClientRect(); return { x0: q.left - rr.left - 3, x1: q.right - rr.left + 3, y0: q.top - rr.top - 3, y1: q.bottom - rr.top + 3 }; }); // 3 px clearance round chips and panels
    const tagOrder = [...drawn].sort((p, q) => ((q.lane === FOLLOW) + (q.rank === 0)) - ((p.lane === FOLLOW) + (p.rank === 0)) || p.rank - q.rank);
    for (const b of BEAT ? [] : tagOrder.slice(0, 50)) { // row 36: up to 50 tags
      const tg = el('div', 'tag' + (b.rank === 0 && !PRE ? ' leader' : '') + (b.lane === FOLLOW ? ' followed' : ''), race);
      tg.innerHTML = `${b.lane === FOLLOW ? icon('mark', 'mk') : ''}<span></span>`; tg.lastChild.textContent = cut18(name(b.lane)); tg.lang = 'vi';
      const tw = tg.offsetWidth, th = tg.offsetHeight;
      let r = { x0: b.fig.x0 - 4 - tw, y0: b.y - (b.fig.y1 - b.fig.y0) * 0.55 };
      if (r.x0 < 4) { r.x0 = Math.max(4, b.x - tw / 2); r.y0 = b.fig.y0 - 3 - th; }
      if (r.x0 + tw > RW - 4) r.x0 = RW - 4 - tw;
      r.y0 = Math.max(2, r.y0); r.x1 = r.x0 + tw; r.y1 = r.y0 + th;
      const must = b.lane === FOLLOW || b.rank === 0;
      const ob = obstacles.find((o) => inter(o, r) > 0);
      if (ob && !must) { tg.remove(); continue; }
      if (ob) { if (ob.x0 > 40 && ob.x0 - 4 - tw >= 4 && ob.y1 > r.y0) { r.x0 = ob.x0 - 4 - tw; } else { r.y0 = ob.y1 + 3; } r.x1 = r.x0 + tw; r.y1 = r.y0 + th; }
      const grow = (q) => ({ x0: q.x0 - 1, x1: q.x1 + 1, y0: q.y0 - 1, y1: q.y1 + 1 });
      const hit = shown.find((s) => inter(grow(s.r), r) > 0);
      if (hit && must && (hit.b.lane === FOLLOW || hit.b.rank === 0)) { r.y0 = hit.r.y0 - th - 3; r.y1 = r.y0 + th; }
      else if (hit && (MODE === 'tp' || MODE === 'tl') && !tg.classList.contains('small')) { // row 36: try the small size first (tablets; phones already use the 12 px floor)
        tg.classList.add('small'); const w2 = tg.offsetWidth, h2 = tg.offsetHeight; r = { x0: Math.max(4, b.fig.x0 - 4 - w2), y0: b.y - (b.fig.y1 - b.fig.y0) * 0.55, x1: 0, y1: 0 }; r.x1 = r.x0 + w2; r.y1 = r.y0 + h2;
        if (shown.some((q) => inter(q.r, r) > 0) || obstacles.some((o) => inter(o, r) > 0)) { tg.remove(); continue; } }
      else if (hit) { tg.remove(); continue; }
      tg.style.left = r.x0 + 'px'; tg.style.top = r.y0 + 'px';
      shown.push({ b, r });
    }
    const fb = drawn.find((b) => b.lane === FOLLOW);
    if (fb && !BEAT) { const rg = el('div', 'ring', race); const w = (fb.fig.x1 - fb.fig.x0) * 1.5; rg.style.cssText = `left:${fb.x - w / 2}px;top:${fb.y - w * 0.18}px;width:${w}px;height:${w * 0.36}px;z-index:${1 + Math.round(fb.y / 4)}`; }
    window.__mock = { mode: MODE, drawn: drawn.length, of: boxes.length, tags: shown.length, tagMin: Math.min(...[...race.querySelectorAll('.tag')].map((e) => parseFloat(getComputedStyle(e).fontSize))) };
  }

  function progress(pr) {
    pr.setAttribute('role', 'img');
    const lead = pos[leader], wpx = pr.clientWidth, Xp = (p) => p * wpx, { span, camPos, focusX } = window.__geo;
    pr.setAttribute('aria-label', PRE ? t('participants', { n: N }) : `${t('leader_pct', { p: Math.round(lead * 100) })}, ${t('participants', { n: N })}`);
    el('div', 'line', pr);
    const short = MODE === 'pl';
    if (!short) { el('span', 'lbl', pr, MODE === 'tp' || MODE === 'tl' ? `${t('start_line')} · ${t('participants', { n: N })}` : t('start_line')).style.left = '0'; el('span', 'lbl', pr, t('finish_line')).style.right = '0'; }
    const win = el('div', 'win', pr); const w0 = Math.max(0, camPos - focusX * span), w1 = Math.min(1, camPos + (1 - focusX) * span); win.style.left = Xp(w0) + 'px'; win.style.width = Math.max(6, Xp(w1 - w0)) + 'px';
    for (const p of pos) { const tk = el('div', 'tick', pr); tk.style.left = Xp(Math.min(1, p)) + 'px'; }
    if (!PRE) { const lm = el('div', 'leadmk', pr); lm.style.left = Math.min(wpx - 8, Xp(Math.min(1, lead))) + 'px'; }
    const fm = el('div', 'folmk', pr); fm.style.left = Math.min(wpx - 8, Xp(Math.min(1, pos[FOLLOW]))) + 'px';
    if (!PRE) { const pc = el('span', 'pct num', pr, t('leader_pct', { p: Math.round(Math.min(1, lead) * 100) })); const w = pc.offsetWidth; const lo = short ? 0 : pr.querySelector('.lbl').offsetWidth + 12; pc.style.left = Math.max(lo, Math.min(wpx - w - (short ? 0 : 50), Xp(lead) - w / 2)) + 'px'; }
  }

  // v2 (A-343): the Tìm người chơi panel replaces the standings block and the band while open; the field is not focused on open
  function findPanel() {
    if (band) band.style.display = 'none'; boardEl.style.display = 'none';
    const pn = el('section', 'fpanel', MODE === 'pl' ? race : app); pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-labelledby', 'fp-t');
    const hd = el('div', 'fphead', pn); const h = el('h2', '', hd, t('find_panel')); h.id = 'fp-t'; if (KB) h.classList.add('srx');
    const i = el('input', '', KB ? hd : pn); if (!KB) el('div', 'sp', hd); el('button', 'btn', hd, t('close'));
    if (MODE === 'pl') { const f = el('p', 'following', pn); f.append(t('following') + ' '); const b = el('b', '', f, cut18(name(FOLLOW))); b.lang = 'vi'; } i.setAttribute('aria-label', t('find_panel')); i.placeholder = t('find_panel'); i.lang = 'vi'; i.classList.add('kbfocus'); if (KB) i.value = 'Ngọc';
    if (!KB) el('p', 'hint', pn, t('find_hint'));
    else { const ul = el('ul', 'matches', pn); ranked.filter((l) => name(l).includes('Ngọc')).slice(0, 10).forEach((l) => { const li = el('li', '', ul); const bb = el('button', 'btn', li, name(l)); bb.lang = 'vi'; }); }
    if (KB) { const k = el('div', 'kbsim', document.body, t('kb')); k.setAttribute('aria-hidden', 'true'); }
  }

  function overlays() {
    if (STATE === 'countdown') el('div', 'count num', race, '2');
    if (STATE === 'racing') { const a = el('div', 'announce', race); a.setAttribute('role', 'status'); a.lang = 'vi'; a.textContent = t('lead_change', { name: name(leader) }); }
    if (STATE === 'finalstretch') { const b = el('div', 'fspanel', race); el('span', 'k', b, t('final_stretch')); const c = el('span', 'clock num', b, CLOCK); c.setAttribute('role', 'timer'); }
    if (STATE === 'stopdialog') {
      const sc = el('div', 'scrim'); sc.style.top = top.getBoundingClientRect().bottom + 'px';
      const d = el('div', 'dialog'); d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
      el('h2', '', d, t('stop_title')); el('p', '', d, t('stop_body'));
      el('button', 'btn light focus', d, t('stop_cancel')); el('button', 'btn danger', d, t('stop_confirm'));
    }
  }

  // Verification (FR-58) and Cancelled (FR-40): the still, dimmed, with a panel. Phone portrait: the referee panel takes the list and band region; landscape: the right 60%
  function beat() {
    const sc = el('div', 'stillscrim', race); sc.setAttribute('aria-hidden', 'true');
    if (STATE === 'cancelled') { const pn = el('div', 'bpanel cancel', race); pn.setAttribute('role', 'alert'); el('h2', '', pn, t('cancelled')); el('p', '', pn, t('standings') + '…'); return; }
    const pn = el('section', 'bpanel ref', MODE === 'pp' || MODE === 'tp' ? app : race); pn.setAttribute('role', 'status');
    el('p', 'k', pn, t('ref')); el('h2', '', pn, t('ref_title'));
    const ol = el('ol', 'rows', pn);
    podium.forEach((lane, i) => { const li = el('li', '', ol); el('span', 'n num', li, String(i + 1)); const nb = el('span', 'nm', li, name(lane)); nb.lang = 'vi'; el('span', 'tm', li, `${num(times[i], 2)} s`); });
    el('p', 'note', pn, t('ref_note')); el('div', 'fill', pn);
  }

  // ---------- flow screens: shell, scrolling main, sticky action bar ----------
  function shell(dark) {
    const s = el('div', 'flow' + (dark ? ' dark' : ''));
    const tb = el('header', 'top', s); el('div', 'brand', tb, 'MA SÓI RACE'); el('div', 'sp', tb); toggles(tb);
    return { s, main: el('main', '', s) };
  }
  function rules() {
    const { s, main } = shell(false);
    const c = el('div', 'card', main);
    el('h1', '', c, t('rules_title'));
    [['rule1', 'look'], ['rule2', 'check'], ['rule3', 'dice']].forEach(([k, ic]) => { const r = el('div', 'rule', c); r.innerHTML = icon(ic) + '<span></span>'; r.lastChild.textContent = t(k); });
    el('p', '', main, t('credit'));
    const a = el('div', 'actions', s); btn(a, 'primary focus', t('cont'));
  }
  function setup() {
    const { s, main } = shell(false);
    el('h1', '', main, t('setup'));
    const rg = el('div', '', main); rg.setAttribute('role', 'radiogroup'); rg.setAttribute('aria-labelledby', 'clk');
    const l = el('span', 'lbl', rg, t('clock')); l.id = 'clk';
    const pr = el('div', 'presets', rg);
    for (const v of [30, 45, 60, 90, 120, 300]) { const b = btn(pr, '', `${v} s`, v === 60 ? 'check' : null); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(v === 60)); }
    const w = el('p', '', main, t('window', { a: 51, b: 57 })); w.setAttribute('aria-live', 'polite');
    el('p', '', main, t('fixed'));
    const ck = el('label', 'chk', main); const cbx = el('input', '', ck); cbx.type = 'checkbox'; cbx.checked = true; el('span', '', ck, t('show_rules'));
    el('label', 'lbl', main, t('names')).htmlFor = 'names';
    const ta = el('textarea', '', main); ta.id = 'names'; ta.lang = 'vi'; ta.value = NAMES.slice(0, N).join('\n');
    el('p', 'num', main, `${Math.min(N, NAMES.length)} / 200`);
    el('p', '', main, t('credit'));
    const a = el('div', 'actions', s); btn(a, 'primary focus', t('deal'));
  }
  function podiumScreen() {
    const { s, main } = shell(true);
    const cf = el('div', 'confetti', main); cf.setAttribute('aria-hidden', 'true');
    el('h1', '', main, t('podium'));
    const order = MODE === 'pp' ? [0, 1, 2] : [1, 0, 2];
    const wrap = el('div', 'pod ' + (MODE === 'pp' ? 'stack' : 'cols'), main);
    order.forEach((i) => { const lane = podium[i]; const b = el('div', 'place' + (i === 0 ? ' first' : ''), wrap);
      const cell = MODE === 'pp' ? (i === 0 ? 128 : 64) : (MODE === 'pl' ? (i === 0 ? 96 : 64) : (i === 0 ? 192 : 96));
      const f = el('div', 'fig', b); f.setAttribute('aria-hidden', 'true'); f.style.cssText = `position:relative;width:${cell}px;height:${cell}px;background-image:url(../../../../../public/art/sprites/${R.roles[lane]}/${i === 0 ? 'victory' : 'idle'}.png);background-size:800% 100%;background-position:${i === 0 ? '42.8%' : '0%'} 0`;
      const tx = el('div', 'ptx', b); el('div', 'd num pn', tx, String(i + 1)); const nm = el('div', 'd pnm', tx, name(lane)); nm.lang = 'vi'; el('div', 'prl', tx, role(lane)[LANG]); el('div', 'num', tx, `${num(times[i], 2)} s`); });
    const a = el('div', 'actions', s); btn(a, 'primary focus', t('final')); el('button', 'btn', a, t('race_again')); el('button', 'btn', a, t('new_race'));
  }
  function reveal() {
    const { s, main } = shell(false);
    el('h1', '', main, t('reveal'));
    const lanes = [...Array(Math.min(N, NAMES.length)).keys()];
    for (const f of ['VILLAGE', 'WEREWOLF', 'INDEPENDENT', 'SPECIAL']) {
      const ls = lanes.filter((l) => role(l).f === f).sort((a, b) => name(a).localeCompare(name(b), 'vi')); if (!ls.length) continue;
      el('h2', 'fac', main, `${t('f_' + f)} · ${t('people', { n: ls.length })}`);
      const g = el('div', 'cards', main);
      for (const l of ls) { const c = el('div', 'rcard', g); const nm = el('span', 'nm', c, name(l)); nm.lang = 'vi'; el('span', 'rl', c, role(l)[LANG]); el('span', 'badge', c, t('badge')); }
    }
    const a = el('div', 'actions', s); btn(a, 'primary focus', t('to_line')); const r2 = el('div', 'row2', a); btn(r2, 'icononly', '', 'find', t('find')); el('button', 'btn', r2, t('new_race'));
  }
  function results() {
    const { s, main } = shell(true);
    el('h1', '', main, t('final'));
    const list = el('ol', 'rows', main); list.setAttribute('aria-label', t('final'));
    ranked.forEach((lane, i) => {
      const li = el('li', i < 3 ? 'top3' + (N > 19 ? ' pin' : '') : '', list);
      el('span', 'n num', li, String(i + 1));
      const nb = el('span', 'nm', li, name(lane)); nb.lang = 'vi'; el('span', 'rl', nb, role(lane)[LANG]);
      const dnf = i >= 12;
      el('span', 'tm' + (dnf ? ' dnf' : ''), li, dnf ? t('dnf') : i < 3 ? `${num(times[i], 2)} s` : `${num(54.6 + i * 0.37, 2)} s`);
    });
    const a = el('div', 'actions', s); btn(a, 'primary focus', t('race_again')); el('button', 'btn', a, t('new_race'));
  }
  // the top-bar toggles at 360: on, muted, fullscreen unavailable (iPhone) with its reason shown on tap
  function toggleBoard() {
    const { s, main } = shell(false);
    el('h1', '', main, LANG === 'vi' ? 'Nút bật tắt ở 360 px' : 'Top-bar toggles at 360 px');
    const tb = el('table', 'spec', main);
    const row = (label, q) => { const tr = el('tr', '', tb); const a = el('td', '', tr); a.style.background = 'var(--plate)'; a.style.borderRadius = '10px'; const save = location.search; const p0 = new URLSearchParams(q); for (const [k, v] of p0) P.set(k, v); toggles(a); for (const k of p0.keys()) P.delete(k); el('td', '', tr, label); };
    row(LANG === 'vi' ? 'Âm thanh bật (mặc định), aria-pressed="true"' : 'Sound on (default), aria-pressed="true"', '');
    row(LANG === 'vi' ? 'Tắt tiếng: biểu tượng loa gạch chéo, aria-pressed="false"' : 'Muted: speaker with a cross, aria-pressed="false"', 'sound=off');
    row(LANG === 'vi' ? 'iPhone: toàn màn hình aria-disabled, viền nét đứt' : 'iPhone: fullscreen aria-disabled, dashed edge', 'fs=off');
    const toast = el('div', 'toast', main, t('fs_off')); toast.setAttribute('role', 'status');
    el('p', '', main, LANG === 'vi' ? 'Chạm vào nút toàn màn hình bị vô hiệu hiện lý do này trong 3 giây (vùng thông báo lịch sự).' : 'Tapping the disabled fullscreen toggle shows this reason for 3 s (polite live region).');
  }

  function done() { document.fonts.ready.then(() => { document.body.dataset.ready = '1'; }); }
})();
