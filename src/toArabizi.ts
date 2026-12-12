import { REVERSE, REVERSE_PHRASES } from './dictionary.js';

export interface ToArabiziOptions {
  /** How to write ش. Default 'ch' (common in Morocco). */
  shin?: 'ch' | 'sh' | 'x';
  /** How to write ق. Default '9'. */
  qaf?: '9' | 'q';
  /** Write ص ض ط ظ as capital S D T Z. Default false (plain s d t z). */
  emphaticCapitals?: boolean;
  /** Convert ؟ ، ؛ to ? , ;. Default true. */
  latinPunctuation?: boolean;
  /** Use the built-in word list before the letter rules. Default true. */
  useDictionary?: boolean;
}

type Resolved = Required<ToArabiziOptions>;

const DIACRITICS = /[ً-ٰٟـ]/g;
const AR_WORD = /[ء-يٱپڤکڭگی]+/g;
const VOWEL_AFTER = new Set(['ا', 'ى', 'ة', 'أ', 'آ']);

function resolve(o: ToArabiziOptions): Resolved {
  return {
    shin: o.shin ?? 'ch',
    qaf: o.qaf ?? '9',
    emphaticCapitals: o.emphaticCapitals ?? false,
    latinPunctuation: o.latinPunctuation ?? true,
    useDictionary: o.useDictionary ?? true,
  };
}

function letters(o: Resolved): Record<string, string> {
  const E = o.emphaticCapitals;
  return {
    'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ٱ': 'a', 'ى': 'a', 'ة': 'a',
    'ء': '2', 'ئ': '2', 'ؤ': '2',
    'ب': 'b', 'ت': 't', 'ث': 't', 'ج': 'j', 'ح': '7', 'خ': 'kh', 'د': 'd', 'ذ': 'd',
    'ر': 'r', 'ز': 'z', 'س': 's', 'ش': o.shin,
    'ص': E ? 'S' : 's', 'ض': E ? 'D' : 'd', 'ط': E ? 'T' : 't', 'ظ': E ? 'Z' : 'z',
    'ع': '3', 'غ': 'gh', 'ف': 'f', 'ڤ': 'v', 'ق': o.qaf, 'ك': 'k', 'ک': 'k',
    'ڭ': 'g', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'پ': 'p', 'ی': 'i',
  };
}

function style(canonical: string, o: Resolved): string {
  return canonical.replace(/ch/g, o.shin).replace(/9/g, o.qaf);
}

/** Convert one Arabic-script word to Arabizi. */
export function wordToArabizi(word: string, options: ToArabiziOptions = {}): string {
  const o = resolve(options);
  const w = word.replace(DIACRITICS, '');
  if (o.useDictionary) {
    const hit = REVERSE.get(w);
    if (hit) return style(hit, o);
  }
  const map = letters(o);

  let out = '';
  let start = 0;
  // Darija drops the "a" of the article: الدار -> ldar
  if (w.startsWith('ال') && w.length > 3) {
    out = 'l';
    start = 2;
  }

  for (let i = start; i < w.length; i++) {
    const c = w[i];
    const next = w[i + 1];
    if (c === 'و' || c === 'ي') {
      const initial = i === 0;
      const final = i === w.length - 1;
      const prevVowel = /[aeiou]$/i.test(out);
      const glide =
        initial ||
        (next !== undefined && (VOWEL_AFTER.has(next) || next === 'و' || next === 'ي')) ||
        (prevVowel && !final);
      if (c === 'و') out += glide ? 'w' : 'ou';
      else out += glide ? 'y' : 'i';
      continue;
    }
    out += map[c] ?? c;
  }
  return out;
}

/** Convert Arabic-script Darija to Arabizi. Latin text already in the input is left as is. */
export function toArabizi(text: string, options: ToArabiziOptions = {}): string {
  const o = resolve(options);
  let res = text.replace(DIACRITICS, '');
  if (o.useDictionary) {
    for (const [ar, lat] of REVERSE_PHRASES) res = res.split(ar).join(style(lat, o));
  }
  res = res
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(AR_WORD, (w) => wordToArabizi(w, o));
  if (o.latinPunctuation) {
    res = res.replace(/؟/g, '?').replace(/،/g, ',').replace(/؛/g, ';');
  }
  return res;
}
