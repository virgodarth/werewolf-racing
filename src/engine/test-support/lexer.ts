// A one-pass lexer for the boundary test (AC-FE-12 b). Not the TypeScript API, not regex stripping.
// States: code, `//` comment, `/* */` comment, quoted string, template literal (with a `${` stack).

export interface ScanResult {
  identifiers: string[];
  /** Strings after `from` or a bare `import`, and the string argument of `import(…)` / `require(…)`. */
  importSources: string[];
  /** Backslashes in code state: identifier escapes such as `Date`, which this lexer does not decode (RV-03). */
  codeEscapes: number;
}

const REGEX_AFTER_KEYWORDS = new Set([
  'return', 'typeof', 'instanceof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await',
]);
const REGEX_AFTER_PUNCT = new Set(['(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';']);

export const BANNED_IDENTIFIERS = new Set([
  'Date', 'Temporal', 'performance', 'setTimeout', 'setInterval', 'setImmediate', 'requestAnimationFrame',
  'requestIdleCallback', 'process', 'hrtime', 'crypto', 'getRandomValues', 'randomUUID', 'randomBytes', 'randomInt',
  'randomFillSync', 'Intl', 'random',
]);

type Tok =
  | { kind: 'start' }
  | { kind: 'ident'; value: string }
  | { kind: 'punct'; value: string }
  | { kind: 'other' }; // number, string, template, regex, ++, --

const isIdStart = (c: string) => /[\p{ID_Start}$_]/u.test(c);
const isIdPart = (c: string) => /[\p{ID_Continue}$‌‍]/u.test(c);
const isDigit = (c: string) => c >= '0' && c <= '9';

export function scan(src: string): ScanResult {
  const identifiers: string[] = [];
  const importSources: string[] = [];
  // Each frame is the brace depth of a `${…}` expression; code inside it returns to template text at depth 0.
  const templateStack: number[] = [];
  let codeEscapes = 0;
  let prev = { kind: 'start' } as Tok;
  let prev2 = { kind: 'start' } as Tok;
  let i = 0;
  const n = src.length;

  const push = (t: Tok) => {
    prev2 = prev;
    prev = t;
  };
  const regexAllowed = (): boolean =>
    prev.kind === 'start' ||
    (prev.kind === 'ident' && REGEX_AFTER_KEYWORDS.has(prev.value)) ||
    (prev.kind === 'punct' && REGEX_AFTER_PUNCT.has(prev.value));

  /** Template text from i (just after ` or }) to the closing ` or a `${`. */
  const templateText = (): void => {
    while (i < n) {
      const c = src[i] as string;
      if (c === '\\') {
        i += 2;
      } else if (c === '`') {
        i++;
        push({ kind: 'other' });
        return;
      } else if (c === '$' && src[i + 1] === '{') {
        i += 2;
        templateStack.push(0);
        push({ kind: 'punct', value: '{' });
        return;
      } else {
        i++;
      }
    }
  };

  while (i < n) {
    const c = src[i] as string;
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
      i++;
    } else if (c === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i++;
    } else if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
    } else if (c === '/') {
      if (regexAllowed()) {
        i++;
        let inClass = false;
        while (i < n) {
          const r = src[i] as string;
          if (r === '\\') i += 2;
          else if (r === '\n') break; // unterminated: stop at the line end
          else {
            i++;
            if (r === '[') inClass = true;
            else if (r === ']') inClass = false;
            else if (r === '/' && !inClass) break;
          }
        }
        while (i < n && isIdPart(src[i] as string)) i++; // flags
        push({ kind: 'other' });
      } else {
        i++;
        push({ kind: 'punct', value: '/' });
      }
    } else if (c === '"' || c === "'") {
      const start = ++i;
      while (i < n && src[i] !== c && src[i] !== '\n') i += src[i] === '\\' ? 2 : 1;
      const value = src.slice(start, i);
      i++;
      const isSource =
        (prev.kind === 'ident' && (prev.value === 'from' || prev.value === 'import')) ||
        (prev.kind === 'punct' && prev.value === '(' && prev2.kind === 'ident' && (prev2.value === 'import' || prev2.value === 'require'));
      if (isSource) importSources.push(value);
      push({ kind: 'other' });
    } else if (c === '`') {
      i++;
      templateText();
    } else if (isIdStart(c)) {
      const start = i;
      i++;
      while (i < n && isIdPart(src[i] as string)) i++;
      const value = src.slice(start, i);
      identifiers.push(value);
      push({ kind: 'ident', value });
    } else if (isDigit(c) || (c === '.' && isDigit(src[i + 1] ?? ''))) {
      i++;
      while (i < n && (isIdPart(src[i] as string) || src[i] === '.')) i++;
      push({ kind: 'other' });
    } else if ((c === '+' || c === '-') && src[i + 1] === c) {
      i += 2;
      push({ kind: 'other' });
    } else if (c === '{') {
      i++;
      if (templateStack.length > 0) templateStack[templateStack.length - 1]! += 1;
      push({ kind: 'punct', value: '{' });
    } else if (c === '}') {
      i++;
      const depth = templateStack.at(-1);
      if (depth === 0) {
        templateStack.pop();
        templateText();
      } else {
        if (depth !== undefined) templateStack[templateStack.length - 1] = depth - 1;
        push({ kind: 'punct', value: '}' });
      }
    } else if (c === '\\') {
      // An identifier escape (`Date`, `\u{72}andom`): not decoded, so the whole word counts as a hit.
      codeEscapes++;
      i++;
      if (src[i] === 'u' && src[i + 1] === '{') {
        const end = src.indexOf('}', i);
        i = end < 0 ? n : end + 1;
      }
      while (i < n && (isIdPart(src[i] as string) || src[i] === '\\')) i++;
      push({ kind: 'ident', value: '\\' });
    } else {
      i++;
      push({ kind: 'punct', value: c });
    }
  }
  return { identifiers, importSources, codeEscapes };
}

/** Banned time or entropy identifiers, identifier escapes ('\\'), and import sources that are not relative paths. */
export function findHits(src: string): string[] {
  const { identifiers, importSources, codeEscapes } = scan(src);
  return [
    ...identifiers.filter((id) => BANNED_IDENTIFIERS.has(id)),
    ...Array.from({ length: codeEscapes }, () => '\\'),
    ...importSources.filter((s) => !s.startsWith('./') && !s.startsWith('../')),
  ];
}
