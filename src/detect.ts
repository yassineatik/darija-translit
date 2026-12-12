import { FORWARD } from './dictionary.js';

export type Script = 'arabic' | 'arabizi' | 'latin' | 'mixed' | 'unknown';

/**
 * Guess what a piece of text is written in.
 * "arabizi" means Latin letters used for Darija (digits like 3, 7, 9 inside words, or common Darija words).
 */
export function detect(text: string): Script {
  const arabic = /[؀-ۿ]/.test(text);
  const words = (text.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter((w) => /[a-z]/.test(w));
  if (!arabic && words.length === 0) return 'unknown';
  if (arabic && words.length > 0) return 'mixed';
  if (arabic) return 'arabic';

  const digitWord = words.some((w) => /[a-z][235679]|[235679][a-z]/.test(w));
  const dictHits = words.filter((w) => FORWARD.has(w)).length;
  const isArabizi = digitWord || dictHits >= Math.max(1, Math.ceil(words.length * 0.3));
  return isArabizi ? 'arabizi' : 'latin';
}
