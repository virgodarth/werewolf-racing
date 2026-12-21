// WI-20261220-01 (ADR: OPT-2 of SB-WI-20261220-01): every .mp3 directly in public/music/ is a race-music track, listed
// when the app is built (FR-135 to FR-144, A-490 to A-493). listMusic holds every rule and is pure; the plugin below
// only reads the folder, prints the ship list and serves the result as `virtual:music-files`. Runs in Node, never shipped.
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import type { Plugin } from 'vite';
import { TRACK_NAMES } from '../app/audio/track-names.ts';

export interface MusicEntry {
  name: string;
  bytes: number;
  isFile: boolean;
}
export interface MusicFile {
  id: string;
  label: string;
  file: string;
}
export type ListedMusic = MusicFile & { source: string; bytes: number };

export const MAX_BYTES = 4 * 1024 * 1024; // FR-142: 4 MiB per file
const NORTH_POLE_GP = 'north-pole-gp';

/** The reserved track: North Pole GP, with both languages' names (A-480, A-515). */
export const RESERVED = {
  ids: Object.keys(TRACK_NAMES.en).map((k) => k.slice('track_'.length).replaceAll('_', '-')),
  labels: [...Object.values(TRACK_NAMES.vi), ...Object.values(TRACK_NAMES.en)] as string[],
};

const stem = (name: string) => name.normalize('NFC').replace(/\.mp3$/i, '');

/** FR-136: separators to spaces, collapsed and trimmed, each word's first letter capitalised, the rest as typed. */
const fullLabel = (id: string) =>
  id
    .replace(/[-_]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w.replace(/^./u, (c) => c.toUpperCase()))
    .join(' ');

const cut = (label: string) => ([...label].length > 40 ? [...label].slice(0, 39).join('') + '…' : label);

const isAscii = (s: string) => /^[\x00-\x7f]*$/.test(s);

/** A-490: an all-ASCII name ships unchanged; any other ships as its fold (AC-FE-10 steps 1 to 7); '' when nothing is left. */
export function shipName(name: string): string {
  if (isAscii(name)) return name;
  const fold = stem(name)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return fold && `${fold}.mp3`;
}

const byCodePoint = (a: string, b: string) => {
  const x = [...a];
  const y = [...b];
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const d = x[i]!.codePointAt(0)! - y[i]!.codePointAt(0)!;
    if (d) return d;
  }
  return x.length - y.length;
};

/** FR-135 to FR-142 over the folder's entries. Never throws: one error string per broken rule, naming the file. */
export function listMusic(entries: readonly MusicEntry[], reserved: { ids: readonly string[]; labels: readonly string[] }): { tracks: ListedMusic[]; errors: string[] } {
  const errors: string[] = [];
  const lower = (s: string) => s.toLowerCase();
  const reservedLabels = new Set(reserved.labels.map(lower));
  const files = entries
    .filter((e) => e.isFile && !e.name.startsWith('.') && /\.mp3$/i.test(e.name))
    .map((e) => {
      const id = stem(e.name);
      const npg = id === NORTH_POLE_GP;
      const full = npg ? TRACK_NAMES.en.track_north_pole_gp : fullLabel(id);
      return { e, id, npg, full, label: cut(full), ship: shipName(e.name) };
    });

  for (const x of files) {
    if (x.e.bytes > MAX_BYTES) errors.push(`music: ${x.e.name} is ${x.e.bytes} B, over the 4 MiB limit (${MAX_BYTES} B)`);
    if (!x.ship) errors.push(`music: ${x.e.name} has no Latin letter or digit to make an ASCII ship name from; rename it`);
    if (x.npg) continue; // north-pole-gp.mp3 takes its reserved entry (FR-138)
    if (reserved.ids.includes(x.id)) errors.push(`music: ${x.e.name} has the ID "${x.id}" of a reserved track`);
    else if (reservedLabels.has(lower(x.label))) errors.push(`music: ${x.e.name} has the label "${x.label}" of a reserved track`);
  }
  for (const [i, a] of files.entries()) {
    for (const b of files.slice(i + 1)) {
      const both = `${a.e.name} and ${b.e.name}`;
      if (a.id === b.id) errors.push(`music: ${both} have the same ID "${a.id}"`);
      // RV-fe-1-01: compared as shown, after the 40-character cut, so two names the dropdown cannot tell apart stop the build
      else if (lower(a.label) === lower(b.label)) errors.push(`music: ${both} have the same label "${a.label}", ignoring case`);
      else if (a.ship && lower(a.ship) === lower(b.ship)) errors.push(`music: ${both} have the same ship name "${a.ship}", ignoring case`);
    }
  }

  const collator = new Intl.Collator('vi', { sensitivity: 'base', numeric: true });
  files.sort((a, b) => Number(b.npg) - Number(a.npg) || collator.compare(a.full, b.full) || byCodePoint(a.e.name, b.e.name));
  // FR-152, Q-113: an empty folder stops the build
  if (!files.length) errors.push('music: public/music/ has no .mp3 file; the game needs at least one .mp3 in public/music/');
  const tracks = files.map((x) => ({ id: x.id, label: x.label, file: `music/${encodeURIComponent(x.ship)}`, source: x.e.name, bytes: x.e.bytes }));
  return { tracks, errors };
}

/** CH-05: the module is JSON.stringify output only, so a file name stays data. */
export const moduleText = (tracks: readonly MusicFile[]) => 'export default ' + JSON.stringify(tracks.map(({ id, label, file }) => ({ id, label, file })));

/** FR-144, A-483: the ship list line. */
export const musicLine = (t: ListedMusic) => `music: ${t.label} · ${decodeURIComponent(t.file.slice('music/'.length))} · ${t.bytes} B`;

const VIRTUAL = 'virtual:music-files';

/** FR-142 to FR-144, A-490 to A-492: lists `<publicDir>/music` at each build, dev start and test run. */
export function musicFiles(): Plugin {
  let dir = '';
  let outDir = '';
  let tracks: ListedMusic[] = [];
  /** The tracks shipped under a name other than their own: the non-ASCII ones (A-490). */
  const renamed = () => tracks.filter((t) => t.file !== `music/${encodeURIComponent(t.source)}`);
  return {
    name: 'music-files',
    configResolved(config) {
      dir = config.publicDir && `${config.publicDir}/music`; // Vite's resolved publicDir, never the process cwd
      outDir = config.build.outDir.startsWith('/') ? config.build.outDir : `${config.root}/${config.build.outDir}`;
    },
    buildStart() {
      const entries = dir && existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).map((d) => ({ name: d.name, isFile: d.isFile(), bytes: d.isFile() ? statSync(`${dir}/${d.name}`).size : 0 })) : [];
      const r = listMusic(entries, RESERVED);
      if (r.errors.length) this.error(r.errors.join('\n'));
      tracks = r.tracks;
      for (const t of tracks) console.log(musicLine(t)); // plain console.log, so a line starts with "music: " (Q-12)
    },
    resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : null),
    load: (id) => (id === `\0${VIRTUAL}` ? moduleText(tracks) : null),
    generateBundle() {
      for (const t of renamed()) this.emitFile({ type: 'asset', fileName: t.file, source: readFileSync(`${dir}/${t.source}`) });
    },
    writeBundle() {
      // Vite copied public/ at renderStart, before this hook: drop the copy under the non-ASCII name (A-491)
      for (const p of renamed().map((t) => `${outDir}/music/${t.source}`)) if (existsSync(p)) rmSync(p); // absent with copyPublicDir off
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // every listed file, by its encoded path: Vite's public handler misses a renamed file and a name with '#' (RV-cr-1-02)
        const t = tracks.find((x) => (req as { url?: string }).url?.split('?')[0] === `/${x.file}`);
        if (!t) return next();
        res.setHeader('Content-Type', 'audio/mpeg');
        res.end(readFileSync(`${dir}/${t.source}`));
      });
    },
  };
}
