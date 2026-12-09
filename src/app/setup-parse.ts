// Setup's input rules (FR-01 to FR-07, Q-11): pure functions, no DOM.
export const MAX_NAMES = 200;
export const MAX_NAME = 40;
export const CLOCK_MIN = 22;
export const CLOCK_MAX = 900;
export const CLOCK_DEFAULT = 60;

export interface NameIssue {
  /** 1-based textarea lines, ascending. */
  lines: number[];
  kind: 'duplicate' | 'too_long';
  /** The name as typed on the first line, trimmed: the issue text shows it. */
  name: string;
}

export interface ParsedNames {
  names: string[];
  issues: NameIssue[];
  count: number;
}

const nfc = (s: string) => s.trim().normalize('NFC');

/** One name per non-blank line. Duplicates compare after trim, NFC and toLowerCase, so diacritics still differ. */
export function parseNames(text: string): ParsedNames {
  const names: string[] = [];
  const groups = new Map<string, { lines: number[]; name: string }>();
  const long: NameIssue[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const name = raw.trim();
    if (name === '') return;
    names.push(name);
    const line = i + 1;
    const key = nfc(name).toLowerCase();
    const g = groups.get(key);
    if (g) g.lines.push(line);
    else groups.set(key, { lines: [line], name });
    if ([...nfc(name)].length > MAX_NAME) long.push({ kind: 'too_long', lines: [line], name });
  });
  const dups: NameIssue[] = [...groups.values()].filter((g) => g.lines.length > 1).map((g) => ({ kind: 'duplicate', ...g }));
  const issues = [...dups, ...long].sort((a, b) => (a.lines[0] as number) - (b.lines[0] as number));
  return { names, issues, count: names.length };
}

/** The clock in whole seconds, or null when it is not ASCII digits or outside 22 to 900. */
export function checkClock(text: string): number | null {
  if (!/^[0-9]+$/.test(text)) return null;
  const n = Number(text);
  return n >= CLOCK_MIN && n <= CLOCK_MAX ? n : null;
}
