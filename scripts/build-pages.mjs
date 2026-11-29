import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { words } from '../public/words.js';

const output = process.argv[2] || '.pages';
cpSync('public', output, { recursive: true });
mkdirSync(output + '/speech', { recursive: true });
const html = output + '/index.html';
writeFileSync(html, readFileSync(html, 'utf8').replace('<html lang="en">', '<html lang="en" data-hosted="true">'));
writeFileSync(output + '/.nojekyll', '');

const voices = { en: 'en-in', hi: 'hi', te: 'te' };
const generated = {};
for (const [lang, w] of Object.entries(words)) {
  const sentences = new Set();
  const add = text => {
    sentences.add(text.trim());
    for (const fragment of text.split(/(?<=[.!?।])\s+/u)) if (fragment.trim()) sentences.add(fragment.trim());
  };
  for (const key of ['start','program','degree','category','marks','exam','certificate','confirm','coverage',
    'getProv','reviewOptions','checkNotice','unknownDoc','notSelection']) add(w[key]);
  add(w.getExam(['CAT','MAT','GMAT']));
  add(w.getExam(['TG ICET']));
  for (const marks of [49, 50, 55, 59, 60, 65, 69, 70]) {
    for (const exam of ['CAT','TG ICET']) add(w.readBack(marks, exam));
    for (const threshold of [45, 50, 55, 60]) {
      add(marks >= threshold ? w.spokenPass(marks, threshold) : w.spokenBelow(marks, threshold));
    }
  }
  generated[lang] = {};
  let index = 0;
  for (const text of sentences) {
    const name = lang + '-' + (++index) + '.wav';
    execFileSync('espeak-ng', ['-v', voices[lang], '-s', '145', '-w', output + '/speech/' + name, '--stdin'],
      {input: text, timeout: 6000});
    generated[lang][text] = './speech/' + name;
  }
}
writeFileSync(output + '/speech/index.json', JSON.stringify(generated));
