import { FORWARD } from './dictionary.js';

export interface ToArabicOptions {
  /** How a word-final "a" is written. Default 'alef' (mzyana -> مزيانا). 'ta-marbuta' gives مزيانة. */
  finalA?: 'alef' | 'ta-marbuta';
  /** Read capital S, D, T, Z inside a word as ص ض ط ظ (mriD -> مريض). Default false. */
  emphaticCapitals?: boolean;
  /** Convert ? , ; to ؟ ، ؛. Default true. */
  arabicPunctuation?: boolean;
  /** Use the built-in word list before the letter rules. Default true. */
  useDictionary?: boolean;
  /** Words to leave in Latin script, e.g. brand names or French words. */
  keep?: string[];
}

type Resolved = Required<ToArabicOptions>;

const DIGRAPHS: ReadonlyArray<readonly [string, string]> = [
  ["3'", 'غ'],
  ["7'", 'خ'],
  ["9'", 'ق'],
  ['ch', 'ش'],
  ['sh', 'ش'],
  ['kh', 'خ'],
  ['gh', 'غ'],
  ['dj', 'ج'],
];

const CONSONANTS: Record<string, string> = {
  b: 'ب', t: 'ت', j: 'ج', d: 'د', r: 'ر', z: 'ز', s: 'س', f: 'ف',
  k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي', g: 'ڭ',
  q: 'ق', x: 'ش', c: 'ك', v: 'ڤ', p: 'پ',
};

const DIGITS: Record<string, string> = {
  '2': 'ء', '3': 'ع', '5': 'خ', '6': 'ط', '7': 'ح', '9': 'ق',
};

const EMPHATIC: Record<string, string> = { S: 'ص', D: 'ض', T: 'ط', Z: 'ظ' };

type Vowel = { kind: 'a' | 'i' | 'u' | 'e'; len: number };

function readVowel(s: string, i: number): Vowel | null {
  const two = s.slice(i, i + 2);
  if (two === 'ou' || two === 'oo' || two === 'uu') return { kind: 'u', len: 2 };
  if (two === 'aa') return { kind: 'a', len: 2 };
  if (two === 'ii' || two === 'ee') return { kind: 'i', len: 2 };
  switch (s[i]) {
    case 'a': return { kind: 'a', len: 1 };
    case 'i': return { kind: 'i', len: 1 };
    case 'o':
    case 'u': return { kind: 'u', len: 1 };
    case 'e': return { kind: 'e', len: 1 };
    default: return null;
  }
}

function resolve(options: ToArabicOptions): Resolved {
  return {
    finalA: options.finalA ?? 'alef',
    emphaticCapitals: options.emphaticCapitals ?? false,
    arabicPunctuation: options.arabicPunctuation ?? true,
    useDictionary: options.useDictionary ?? true,
    keep: options.keep ?? [],
  };
}

/** Convert one Arabizi word to Arabic script. */
export function wordToArabic(word: string, options: ToArabicOptions = {}): string {
  const opts = resolve(options);
  const lower = word.toLowerCase();
  if (opts.useDictionary) {
    const hit = FORWARD.get(lower);
    if (hit) return hit;
  }

  const allCaps = word === word.toUpperCase();
  const out: string[] = [];
  // Doubled letters (bzzaf, mlli) are written once: Darija in Arabic script skips the shadda.
  const push = (ch: string) => {
    if (ch && out[out.length - 1] !== ch) out.push(ch);
  };
  const hasLettersAfter = (j: number) => /[a-z0-9]/.test(lower.slice(j));

  let i = 0;
  while (i < lower.length) {
    const c = lower[i];
    if (c === "'") { i++; continue; }

    if (opts.emphaticCapitals && !allCaps && i > 0 && EMPHATIC[word[i]]) {
      push(EMPHATIC[word[i]]);
      i++;
      continue;
    }

    const dg = DIGRAPHS.find(([lat]) => lower.startsWith(lat, i));
    if (dg) { push(dg[1]); i += dg[0].length; continue; }

    const v = readVowel(lower, i);
    if (v) {
      const initial = out.length === 0;
      const final = !hasLettersAfter(i + v.len);
      let ar = '';
      if (v.kind === 'a') ar = !initial && final && opts.finalA === 'ta-marbuta' ? 'ة' : 'ا';
      else if (v.kind === 'i') ar = initial ? 'إ' : 'ي';
      else if (v.kind === 'u') {
        // "ou" is a long vowel: always و. A lone "o" mid-word is usually short (khobz -> خبز).
        if (initial) ar = v.len === 1 ? 'ا' : 'و';
        else if (v.len === 1 && lower[i] === 'o' && !final) ar = '';
        else ar = 'و';
      }
      else ar = initial ? 'ا' : ''; // "e" is usually a short vowel: not written
      push(ar);
      i += v.len;
      continue;
    }

    if (c === '2' && out.length === 0) {
      const next = readVowel(lower, i + 1);
      if (next) {
        push(next.kind === 'i' ? 'إ' : 'أ');
        i += 1 + next.len;
        continue;
      }
    }

    if (DIGITS[c]) { push(DIGITS[c]); i++; continue; }
    if (CONSONANTS[c]) { push(CONSONANTS[c]); i++; continue; }

    out.push(word[i]);
    i++;
  }
  return out.join('');
}

// Handles, hashtags, URLs and emails stay untouched.
const PROTECTED = /^[@#]|:\/\/|^www\.|\S@\S+\./;

/** Convert Arabizi text to Arabic script. Arabic already in the text is left as is. */
export function toArabic(text: string, options: ToArabicOptions = {}): string {
  const opts = resolve(options);
  const keep = new Set(opts.keep.map((k) => k.toLowerCase()));

  return text
    .split(/(\s+)/)
    .map((chunk) => {
      if (!chunk || /^\s+$/.test(chunk) || PROTECTED.test(chunk)) return chunk;
      let res = chunk.replace(/[A-Za-z0-9']+/g, (w) => {
        if (/^[0-9]+$/.test(w) || keep.has(w.toLowerCase())) return w;
        return wordToArabic(w, opts);
      });
      if (opts.arabicPunctuation) {
        res = res.replace(/\?/g, '؟').replace(/,(?!\d)/g, '،').replace(/;/g, '؛');
      }
      return res;
    })
    .join('');
}
