/**
 * Common Darija words whose spelling the letter rules can't guess
 * (silent letters, ta marbuta, emphatic letters, set phrases).
 *
 * Each entry is [Arabic script, Arabizi spellings]. The first Arabizi
 * spelling is the canonical one used when converting back to Arabizi.
 *
 * Want to add a word? Add a line here and a test. PRs welcome.
 */
export const DICTIONARY: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['واش', ['wach', 'ouach', 'wech', 'wax']],
  ['أنا', ['ana', '2ana']],
  ['نتا', ['nta', 'enta']],
  ['نتي', ['nti', 'enti']],
  ['هو', ['howa', 'houwa', 'huwa']],
  ['هي', ['hiya', 'hia']],
  ['حنا', ['7na', 'e7na']],
  ['هنا', ['hna', 'hena']],
  ['نتوما', ['ntouma', 'ntoma', 'ntuma']],
  ['بزاف', ['bzaf', 'bzzaf', 'bezzaf', 'bezaf']],
  ['مزيان', ['mzyan', 'mzyane', 'mezyan', 'mzian']],
  ['مزيانة', ['mzyana', 'mezyana', 'mziana']],
  ['زوين', ['zwin', 'zouin']],
  ['زوينة', ['zwina', 'zouina']],
  ['صافي', ['safi', 'safy']],
  ['لاباس', ['labas', 'labass']],
  ['شكرا', ['choukran', 'chokran', 'shukran', 'chukran', 'xokran']],
  ['إن شاء الله', ['inchallah', 'inshallah', 'nchallah', 'incha2allah']],
  ['الحمد لله', ['lhamdulillah', 'hamdoulah', 'hamdullah', 'hamdoullah', 'l7amdulillah', '7amdoulah', 'l7mdlh', '7mdlh']],
  ['تبارك الله', ['tbarkallah', 'tbarklah', 'tbarkalah']],
  ['الله', ['allah', 'llah']],
  ['سلام', ['salam']],
  ['دابا', ['daba']],
  ['ديما', ['dima']],
  ['دايما', ['dayman', 'dayma']],
  ['والو', ['walou', 'walo']],
  ['شي', ['chi', 'shi', 'xi']],
  ['شنو', ['chno', 'chnou', 'xno']],
  ['أشنو', ['achno', 'achnou', 'axno']],
  ['كيفاش', ['kifach', 'kifash', 'kifax']],
  ['علاش', ['3lach', '3lash', '3lax']],
  ['فين', ['fin', 'fein']],
  ['منين', ['mnin']],
  ['شحال', ['ch7al', 'sh7al', 'x7al', 'chhal']],
  ['غير', ['ghir', 'ghi']],
  ['بغيت', ['bghit', 'bghyt']],
  ['خويا', ['khoya', 'khouya', 'khuya']],
  ['ختي', ['khti']],
  ['بنادم', ['bnadem']],
  ['دراري', ['drari']],
  ['فلوس', ['flous', 'flouss', 'flus']],
  ['واخا', ['wakha', 'wakhkha', 'wa5a']],
  ['بسلامة', ['bslama', 'beslama']],
  ['مبروك', ['mabrouk', 'mabruk']],
  ['سمحلي', ['sme7li', 'sma7li', 'smahli']],
  ['اليوم', ['lyoum', 'lyum']],
  ['غدا', ['ghda', 'ghedda', 'ghadda']],
  ['البارح', ['lbare7', 'lbari7', 'lbareh']],
  ['ماشي', ['machi', 'mashi', 'maxi']],
  ['كاين', ['kayn', 'kayen', 'kain', 'kaine']],
  ['ماكاينش', ['makaynch', 'makaynsh', 'makaynx']],
  ['ديال', ['dyal', 'dial', 'diyal']],
  ['هادشي', ['hadchi', 'hadshi', 'hadxi']],
  ['هاد', ['had']],
  ['معا', ['m3a']],
  ['حتى', ['7ta', 'hetta']],
  ['يالاه', ['yallah', 'yalah', 'yala']],
  ['مرحبا', ['mar7ba', 'marhaba']],
  ['خدمة', ['khdma', 'khedma', '5dma']],
  ['قهوة', ['9ahwa', 'qahwa', 'kahwa']],
  ['المغرب', ['lmaghrib', 'lmaghreb']],
  ['مغربي', ['maghribi', 'meghribi']],
  ['الدارجة', ['ddarija', 'ddarja']],
  ['دارجة', ['darija', 'darja']],
];

/** Arabizi (lowercase) -> Arabic. */
export const FORWARD: ReadonlyMap<string, string> = (() => {
  const m = new Map<string, string>();
  for (const [ar, variants] of DICTIONARY) {
    for (const v of variants) if (!m.has(v)) m.set(v, ar);
  }
  return m;
})();

/** Arabic single word -> canonical Arabizi. */
export const REVERSE: ReadonlyMap<string, string> = (() => {
  const m = new Map<string, string>();
  for (const [ar, variants] of DICTIONARY) {
    if (!ar.includes(' ') && !m.has(ar)) m.set(ar, variants[0]);
  }
  return m;
})();

/** Arabic multi-word phrases -> canonical Arabizi, longest first. */
export const REVERSE_PHRASES: ReadonlyArray<readonly [string, string]> = DICTIONARY
  .filter(([ar]) => ar.includes(' '))
  .map(([ar, variants]) => [ar, variants[0]] as const)
  .sort((a, b) => b[0].length - a[0].length);
