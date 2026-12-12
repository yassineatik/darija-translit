#!/usr/bin/env node
import { createRequire } from 'node:module';
import { toArabic, toArabizi } from './index.js';

const HELP = `darija-translit: Moroccan Darija between Arabizi and Arabic script

Usage:
  darija-translit [options] [text...]
  echo "wach nta mzyan?" | darija-translit

Options:
  --to <arabic|arabizi>   Direction. Default: auto (Arabic input -> Arabizi, else -> Arabic)
  --ta-marbuta            Write a word-final "a" as ة (mzyana -> مزيانة)
  --emphatic              Capitals S D T Z <-> ص ض ط ظ
  --shin <ch|sh|x>        How to write ش in Arabizi (default ch)
  --qaf <9|q>             How to write ق in Arabizi (default 9)
  --keep <a,b,c>          Words to leave in Latin script
  -v, --version           Print version
  -h, --help              Print this help
`;

function fail(msg: string): never {
  process.stderr.write(`darija-translit: ${msg}\n`);
  process.exit(1);
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const words: string[] = [];
  let to: 'arabic' | 'arabizi' | 'auto' = 'auto';
  let finalA: 'alef' | 'ta-marbuta' = 'alef';
  let emphatic = false;
  let shin: 'ch' | 'sh' | 'x' = 'ch';
  let qaf: '9' | 'q' = '9';
  let keep: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const value = () => args[++i] ?? fail(`${a} needs a value`);
    if (a === '-h' || a === '--help') { process.stdout.write(HELP); return; }
    else if (a === '-v' || a === '--version') {
      const pkg = createRequire(import.meta.url)('../package.json') as { version: string };
      process.stdout.write(`${pkg.version}\n`);
      return;
    }
    else if (a === '--to') {
      const v = value();
      if (v !== 'arabic' && v !== 'arabizi') fail('--to must be arabic or arabizi');
      to = v;
    }
    else if (a === '--ta-marbuta') finalA = 'ta-marbuta';
    else if (a === '--emphatic') emphatic = true;
    else if (a === '--shin') {
      const v = value();
      if (v !== 'ch' && v !== 'sh' && v !== 'x') fail('--shin must be ch, sh or x');
      shin = v;
    }
    else if (a === '--qaf') {
      const v = value();
      if (v !== '9' && v !== 'q') fail('--qaf must be 9 or q');
      qaf = v;
    }
    else if (a === '--keep') keep = value().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--')) fail(`unknown option ${a}`);
    else words.push(a);
  }

  let text = words.join(' ');
  if (!text) {
    if (process.stdin.isTTY) { process.stdout.write(HELP); return; }
    text = await readStdin();
  }

  const direction = to === 'auto' ? (/[؀-ۿ]/.test(text) ? 'arabizi' : 'arabic') : to;
  const result = direction === 'arabic'
    ? toArabic(text, { finalA, emphaticCapitals: emphatic, keep })
    : toArabizi(text, { shin, qaf, emphaticCapitals: emphatic });
  process.stdout.write(result.endsWith('\n') ? result : `${result}\n`);
}

main();
