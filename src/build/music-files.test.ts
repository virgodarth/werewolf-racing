// WI-20261220-01 T-FE-01: the folder rules of listMusic (FR-135 to FR-142, A-490 to A-493) over fixture entries,
// and the module text the plugin emits (CH-05). Exact lists are pinned only here, over fixtures (A-482).
import MUSIC from 'virtual:music-files';
import { describe, expect, it, vi } from 'vitest';
import { listMusic, moduleText, musicFiles, musicLine, RESERVED } from './music-files';

const f = (name: string, bytes = 1000, isFile = true) => ({ name, bytes, isFile });
const list = (...names: string[]) => listMusic(names.map((n) => f(n)), RESERVED);
const ids = (...names: string[]) => list(...names).tracks.map((t) => t.id);
const nfd = (s: string) => s.normalize('NFD');

describe('listMusic', () => {
  it('AC-FE-01: lists names ending .mp3 in any case; ignores other files, subfolders and dot names', () => {
    const r = listMusic([f('wolf-run.mp3'), f('LOUD.MP3'), f('notes.txt'), f('.DS_Store'), f('.hidden.mp3'), f('old.mp3', 0, false), f('x.mp3.bak')], RESERVED);
    expect(r.errors).toEqual([]);
    expect(r.tracks.map((t) => t.source)).toEqual(['LOUD.MP3', 'wolf-run.mp3']);
    expect(r.tracks[0]).toEqual({ id: 'LOUD', label: 'LOUD', file: 'music/LOUD.MP3', source: 'LOUD.MP3', bytes: 1000 });
  });

  it('AC-FE-10: the worked labels and IDs of the delta', () => {
    const r = list('wolf-run.mp3', 'werewolf_howl.MP3', 'DJ-mix-2.mp3', 'đêm trăng--máu.mp3');
    expect(r.errors).toEqual([]);
    const by = Object.fromEntries(r.tracks.map((t) => [t.source, [t.label, t.id]]));
    expect(by).toEqual({
      'wolf-run.mp3': ['Wolf Run', 'wolf-run'],
      'werewolf_howl.MP3': ['Werewolf Howl', 'werewolf_howl'],
      'DJ-mix-2.mp3': ['DJ Mix 2', 'DJ-mix-2'],
      'đêm trăng--máu.mp3': ['Đêm Trăng Máu', 'đêm trăng--máu'],
    });
  });

  it('AC-FE-10: spaces collapse and trim; a label over 40 code points is 39 plus "…"; the ID is the NFC name', () => {
    expect(list(' a__b  c .mp3').tracks[0]!.label).toBe('A B C');
    const long = 'ừ'.repeat(10) + '-' + 'b'.repeat(40) + '.mp3';
    const label = list(nfd(long)).tracks[0]!.label;
    expect([...label]).toHaveLength(40);
    expect(label).toBe('Ừ' + 'ừ'.repeat(9) + ' ' + 'B' + 'b'.repeat(27) + '…');
    expect(list(nfd('Sói Chạy Đêm.mp3')).tracks[0]!.id).toBe('Sói Chạy Đêm');
  });

  it('AC-FE-10: an all-ASCII name ships unchanged; any other name, NFC or NFD, ships as its fold; the label keeps the accents', () => {
    const cases: [string, string][] = [
      ['Sói Chạy Đêm.mp3', 'soi-chay-dem.mp3'],
      ['đêm trăng--máu.mp3', 'dem-trang-mau.mp3'],
      ['ĐÊM_Mưa.MP3', 'dem-mua.mp3'],
      ['My Song #1 (50%)?.MP3', 'My Song #1 (50%)?.MP3'],
    ];
    for (const [name, ship] of cases) {
      for (const spelt of [name, nfd(name)]) {
        const [t] = list(spelt).tracks;
        expect(t!.file, spelt).toBe(`music/${encodeURIComponent(ship)}`);
        expect(t!.source).toBe(spelt);
      }
    }
    expect(list('Sói Chạy Đêm.mp3').tracks[0]!.label).toBe('Sói Chạy Đêm');
  });

  it('AC-FE-11: North Pole GP first with its reserved ID and label; absent, not listed; alone, the one file', () => {
    expect(list('north-pole-gp.mp3').tracks).toEqual([{ id: 'north-pole-gp', label: 'North Pole GP', file: 'music/north-pole-gp.mp3', source: 'north-pole-gp.mp3', bytes: 1000 }]);
    expect(list('north-pole-gp.mp3').errors).toEqual([]);
    expect(ids('aardvark.mp3', 'north-pole-gp.mp3')).toEqual(['north-pole-gp', 'aardvark']);
    expect(ids('aardvark.mp3')).toEqual(['aardvark']);
  });

  it('AC-FE-11: other files by full label in vi collation, numbers by value; ties by file name in code-point order', () => {
    expect(ids('Track 10.mp3', 'zebra.mp3', 'track-2.mp3', 'Ăn.mp3', 'bò.mp3', 'north-pole-gp.mp3')).toEqual(['north-pole-gp', 'Ăn', 'bò', 'track-2', 'Track 10', 'zebra']);
    // "Đêm 1" and "Dem 1" are equal at base strength: the file name decides, 'D' (U+0044) before 'Đ' (U+0110)
    expect(ids('Đêm 1.mp3', 'Dem 1.mp3')).toEqual(['Dem 1', 'Đêm 1']);
    expect(ids('Dem 1.mp3', 'Đêm 1.mp3')).toEqual(['Dem 1', 'Đêm 1']);
  });
});

describe('listMusic rule breaks', () => {
  const one = (r: { errors: string[] }, ...parts: (string | RegExp)[]) => {
    expect(r.errors).toHaveLength(1);
    for (const p of parts) expect(r.errors[0]).toMatch(p);
  };

  it('AC-FE-12: a file over 4 MiB; 4,194,304 B passes', () => {
    one(listMusic([f('long-mix.mp3', 4_194_305)], RESERVED), 'long-mix.mp3', '4194305 B', '4 MiB');
    expect(listMusic([f('long-mix.mp3', 4_194_304)], RESERVED).errors).toEqual([]);
  });

  it('AC-FE-12: two names with the same NFC ID', () => {
    one(list('Sói.mp3', nfd('Sói.mp3')), 'Sói.mp3', nfd('Sói.mp3'), /same ID/);
  });

  it('AC-FE-12: a label equal ignoring case to another file\'s or to a reserved name', () => {
    one(list('Wolf-Run.mp3', 'wolf_run.mp3'), 'Wolf-Run.mp3', 'wolf_run.mp3', /same label/);
    one(list('North Pole GP.mp3'), 'North Pole GP.mp3', /reserved/);
  });

  it('AC-FE-12 RV-fe-1-01: two labels that differ only after the 40-character cut clash as shown', () => {
    const a = 'Werewolf Night Chase Extended Remix Part 1.mp3';
    const b = 'Werewolf Night Chase Extended Remix Part 2.mp3';
    one(list(a, b), a, b, /same label/);
  });

  it('WI-20261221-01 AC-FE-02 (a): no .mp3 entry is one error naming public/music/ and asking for at least one .mp3 (FR-152)', () => {
    for (const r of [list(), listMusic([f('notes.txt'), f('.hidden.mp3'), f('old.mp3', 0, false)], RESERVED)]) {
      expect(r.tracks).toEqual([]);
      one(r, 'public/music/', /at least one \.mp3/);
    }
  });

  it('WI-20261221-01 AC-FE-02 (b): the six synthesised names are plain tracks now; North Pole GP stays reserved (A-515)', () => {
    expect(RESERVED).toEqual({ ids: ['north-pole-gp'], labels: ['North Pole GP', 'North Pole GP'] });
    for (const name of ['race-beat.mp3', 'jingle bells.mp3', 'nhịp đua.mp3', 'Mountain-King.mp3']) expect(list(name).errors, name).toEqual([]);
    expect(ids('race-beat.mp3', 'jingle bells.mp3')).toEqual(['jingle bells', 'race-beat']);
    expect(list('north-pole-gp.mp3', 'North Pole GP.mp3').errors.join('\n')).toMatch(/North Pole GP\.mp3 has the label "North Pole GP" of a reserved track/);
  });

  it('AC-FE-12 v2: two ship names equal ignoring case; an ASCII name is compared as it ships', () => {
    one(list('Sói.mp3', 'soi.mp3'), 'Sói.mp3', 'soi.mp3', /ship/);
    one(list('Sói.mp3', 'Sôi.mp3'), 'Sói.mp3', 'Sôi.mp3', /ship/);
    expect(list('soi chay dem.mp3', 'Sói Chạy Đêm.mp3').errors).toEqual([]);
  });

  it('AC-FE-12 v2: a non-ASCII name whose fold is empty (A-493); a name that is not NFC is not an error', () => {
    one(list('日本.mp3'), '日本.mp3', /ASCII/);
    expect(list(nfd('Sói Chạy Đêm.mp3')).errors).toEqual([]);
  });
});

describe('the emitted module and the print', () => {
  it('AC-FE-13: export default plus one JSON array that parses with the name as data', () => {
    const name = "a'};alert(1);//.mp3";
    const text = moduleText(list(name).tracks);
    expect(text.startsWith('export default ')).toBe(true);
    const data = JSON.parse(text.slice('export default '.length)) as unknown;
    expect(data).toEqual([{ id: "a'};alert(1);//", label: "A'};alert(1);//", file: `music/${encodeURIComponent(name)}` }]);
  });

  it('A-483: one line, music: <label> · <ship name> · <bytes> B', () => {
    const [t] = listMusic([f('Sói Chạy Đêm.mp3', 3_073_329)], RESERVED).tracks;
    expect(musicLine(t!)).toBe('music: Sói Chạy Đêm · soi-chay-dem.mp3 · 3073329 B');
  });
});

describe('the dev server', () => {
  it('RV-cr-1-02: serves every listed file at its encoded path from the source, not only renamed ones', () => {
    const p = musicFiles() as unknown as Record<string, (...a: unknown[]) => unknown>;
    p.configResolved!({ publicDir: 'public', root: '.', build: { outDir: 'dist' } });
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    p.buildStart!.call({ error: (m: string) => { throw new Error(m); } });
    log.mockRestore();
    let mw: (req: unknown, res: unknown, next: () => void) => void = () => {};
    p.configureServer!({ middlewares: { use: (f: typeof mw) => (mw = f) } });
    const t = (MUSIC as readonly { file: string }[])[0];
    if (!t) return; // an empty folder lists nothing to serve
    const sent: { type?: string; bytes?: number } = {};
    const next = vi.fn();
    mw({ url: `/${t.file}?v=1` }, { setHeader: (_: string, v: string) => (sent.type = v), end: (b: Uint8Array) => (sent.bytes = b.byteLength) }, next);
    expect(next).not.toHaveBeenCalled();
    expect(sent.type).toBe('audio/mpeg');
    expect(sent.bytes).toBeGreaterThan(0);
    mw({ url: '/music/not-listed.mp3' }, {}, next);
    expect(next).toHaveBeenCalledOnce();
  });
});
