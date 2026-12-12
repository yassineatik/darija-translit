# darija-translit

Convert Moroccan Darija between **Arabizi** (`3lach`, `wach`, `ch7al`) and **Arabic script** (`علاش`, `واش`, `شحال`).

Zero dependencies. TypeScript. Works in Node, Deno, Bun and the browser.

```
wach nta mzyan? 3lach ma jitich lbare7?
→ واش نتا مزيان؟ علاش ما جيتيش البارح؟
```

## Why

Most Moroccans type Darija in Latin letters and numbers. Search, NLP models, TTS, and Arabic UIs expect Arabic script. Generic Arabic transliterators don't know Darija spellings (`bzzaf`, `wakha`, `x7al`) or Moroccan letters like `ڭ`. This library does.

## Install

```bash
npm install darija-translit
```

## Usage

```ts
import { toArabic, toArabizi, detect } from 'darija-translit';

toArabic('wach nta mzyan?');        // 'واش نتا مزيان؟'
toArabizi('كيداير خويا، كلشي مزيان؟'); // 'kidayr khoya, klchi mzyan?'
detect('3lach');                     // 'arabizi'
```

### CLI

```bash
npx darija-translit "wach nta mzyan?"
# واش نتا مزيان؟

echo "واش نتا مزيان؟" | npx darija-translit
# wach nta mzyan?
```

Direction is picked automatically. Force it with `--to arabic` or `--to arabizi`. Run `--help` for all options.

## The number letters

| Arabizi | Arabic | Example |
|---|---|---|
| `2` | ء / أ | `2ana` → أنا |
| `3` | ع | `3lach` → علاش |
| `3'` | غ | `3'ali` → غالي |
| `5` / `kh` / `7'` | خ | `5dma` → خدمة |
| `6` | ط | |
| `7` | ح | `b7al` → بحال |
| `9` | ق | `9ahwa` → قهوة |
| `ch` / `sh` / `x` | ش | `x7al` → شحال |
| `gh` | غ | `ghir` → غير |
| `g` | ڭ | Moroccan gaf |

## Options

### `toArabic(text, options)`

| Option | Default | What it does |
|---|---|---|
| `finalA` | `'alef'` | `'ta-marbuta'` writes a final "a" as ة (`5edma` → خدمة) |
| `emphaticCapitals` | `false` | Capital `S D T Z` inside a word become ص ض ط ظ (`mriD` → مريض) |
| `arabicPunctuation` | `true` | `? , ;` → `؟ ، ؛` (commas inside numbers are kept) |
| `useDictionary` | `true` | Check the built-in word list before the letter rules |
| `keep` | `[]` | Words to leave in Latin (brand names, French words) |

Handles (`@name`), hashtags, URLs, emails and plain numbers are never converted.

### `toArabizi(text, options)`

| Option | Default | What it does |
|---|---|---|
| `shin` | `'ch'` | How to write ش: `'ch'`, `'sh'` or `'x'` |
| `qaf` | `'9'` | How to write ق: `'9'` or `'q'` |
| `emphaticCapitals` | `false` | Write ص ض ط ظ as `S D T Z` |
| `latinPunctuation` | `true` | `؟ ، ؛` → `? , ;` |
| `useDictionary` | `true` | Check the built-in word list first |

Diacritics (tashkeel) are stripped. Arabic-Indic digits become `0-9`. The article `ال` becomes `l` (`الدار` → `ldar`), the way Darija is spoken.

### `detect(text)`

Returns `'arabic'`, `'arabizi'`, `'latin'`, `'mixed'` or `'unknown'`. Useful to route input before converting.

## How it works

1. **Dictionary first.** 64 common words and phrases with fixed spellings (`inchallah` → إن شاء الله, `mzyana` → مزيانة).
2. **Letter rules after.** Digraphs, number letters, then vowels:
   - `a` → ا, `i` → ي, `ou` → و
   - `e` and a lone mid-word `o` are short vowels, so they're not written (`ouled` → ولد, `7obz` → حبز)
   - Doubled letters are written once (`bzzaf` → بزاف)

## Limits

Arabizi drops information, so some guesses will be wrong:

- `s` could be س or ص, `t` could be ت or ط. Use `emphaticCapitals` or add the word to the dictionary.
- Short vowels are guessed from spelling habits, not grammar.
- French and English words mixed into Darija get converted too. Pass them in `keep`.

## Contributing

The fastest way to help: **add words** to [`src/dictionary.ts`](src/dictionary.ts) with a test in [`test/translit.test.ts`](test/translit.test.ts).

```bash
npm install
npm test
```

Spelling differs between cities. If your region writes a word differently, open an issue.

## License

MIT © Yassine Atik
