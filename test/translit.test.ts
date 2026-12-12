import { describe, expect, it } from 'vitest';
import { detect, toArabic, toArabizi, wordToArabic, wordToArabizi } from '../src/index.js';

describe('toArabic', () => {
  it('converts a common sentence', () => {
    expect(toArabic('wach nta mzyan?')).toBe('واش نتا مزيان؟');
  });

  it('maps the number letters', () => {
    expect(wordToArabic('3lach')).toBe('علاش');
    expect(wordToArabic('ch7al')).toBe('شحال');
    expect(wordToArabic('9ahwa')).toBe('قهوة');
  });

  it('applies letter rules to words outside the dictionary', () => {
    expect(wordToArabic('kidayr')).toBe('كيداير');
    expect(wordToArabic('kantsenna')).toBe('كانتسنا');
    expect(wordToArabic('ouled')).toBe('ولد');
    expect(wordToArabic('b7al')).toBe('بحال');
  });

  it("handles 3' and 7' variants", () => {
    expect(wordToArabic("3'ali")).toBe('غالي');
    expect(wordToArabic("7'obz")).toBe('خبز');
  });

  it('handles a leading hamza', () => {
    expect(wordToArabic('2ana', { useDictionary: false })).toBe('أنا');
  });

  it('writes final a as ta marbuta on request', () => {
    expect(wordToArabic('5edma')).toBe('خدما');
    expect(wordToArabic('5edma', { finalA: 'ta-marbuta' })).toBe('خدمة');
  });

  it('reads emphatic capitals on request', () => {
    expect(wordToArabic('mriD', { emphaticCapitals: true })).toBe('مريض');
    expect(wordToArabic('MZYAN', { emphaticCapitals: true })).toBe('مزيان');
  });

  it('expands single words to set phrases', () => {
    expect(toArabic('inchallah')).toBe('إن شاء الله');
    expect(toArabic('hamdoulah')).toBe('الحمد لله');
  });

  it('leaves numbers, handles, hashtags and URLs alone', () => {
    expect(toArabic('daba 2026')).toBe('دابا 2026');
    expect(toArabic('salam @yassine #darija https://x.com/a')).toBe('سلام @yassine #darija https://x.com/a');
  });

  it('keeps listed words in Latin', () => {
    expect(toArabic("ana f l'office", { keep: ["l'office"] })).toBe("أنا ف l'office");
  });

  it('does not break numbers with commas', () => {
    expect(toArabic('wach, 1,000')).toBe('واش، 1,000');
  });

  it('leaves Arabic already in the text', () => {
    expect(toArabic('wach مزيان')).toBe('واش مزيان');
  });
});

describe('toArabizi', () => {
  it('converts a common sentence', () => {
    expect(toArabizi('واش نتا مزيان؟')).toBe('wach nta mzyan?');
  });

  it('applies letter rules to words outside the dictionary', () => {
    expect(wordToArabizi('كيداير')).toBe('kidayr');
    expect(wordToArabizi('بحال')).toBe('b7al');
    expect(wordToArabizi('مكتوب')).toBe('mktoub');
  });

  it('drops the a of the article', () => {
    expect(wordToArabizi('الدار')).toBe('ldar');
  });

  it('supports shin and qaf styles', () => {
    expect(wordToArabizi('عاقل')).toBe('3a9l');
    expect(wordToArabizi('عاقل', { qaf: 'q' })).toBe('3aql');
    expect(wordToArabizi('شي', { shin: 'x' })).toBe('xi');
    expect(wordToArabizi('شحال', { shin: 'sh' })).toBe('sh7al');
  });

  it('writes emphatics as capitals on request', () => {
    expect(wordToArabizi('ضريبة', { emphaticCapitals: true })).toBe('Driba');
  });

  it('handles phrases, diacritics and Arabic digits', () => {
    expect(toArabizi('إن شاء الله')).toBe('inchallah');
    expect(toArabizi('مَزْيَان')).toBe('mzyan');
    expect(toArabizi('٢٠٢٦')).toBe('2026');
  });

  it('round-trips dictionary words', () => {
    const s = 'wach nta mzyan? safi, bzaf dyal lflous';
    expect(toArabizi(toArabic(s))).toBe('wach nta mzyan? safi, bzaf dyal lflous');
  });
});

describe('detect', () => {
  it('tells scripts apart', () => {
    expect(detect('واش نتا مزيان')).toBe('arabic');
    expect(detect('wach nta mzyan')).toBe('arabizi');
    expect(detect('3lach')).toBe('arabizi');
    expect(detect('I had a dream')).toBe('latin');
    expect(detect('wach 9rit الدرس')).toBe('mixed');
    expect(detect('123')).toBe('unknown');
  });
});

describe('vowels', () => {
  it('writes ou as و but skips a short o mid-word', () => {
    expect(wordToArabic('7obz')).toBe('حبز');
    expect(wordToArabic('mektoub')).toBe('مكتوب');
    expect(wordToArabic('chno', { useDictionary: false })).toBe('شنو');
  });
});
