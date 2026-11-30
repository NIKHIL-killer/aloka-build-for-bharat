import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { words } from '../public/words.js';
import { catalogSpeech } from '../public/catalog.js';
import { collegeNameSpeech, unverifiedCollegeSpeech, collegeProgramSpeech } from '../public/college-spoken-names.js';
import { collegeVoiceSpeech } from '../public/college-voice.js';
import { admissionsSpeech } from '../public/admissions.js';
import { examDocumentSpeech } from '../public/exam-documents.js';
import { examReadbackSpeech } from '../public/exam-readback.js';
import { eligibilitySpeech } from '../public/eligibility.js';
import { collegeCutoffSpeech } from '../public/college-cutoffs.js';
import { studentSpeech } from "../public/student-intake.js";
import { buildRecognition } from "./build-recognition.mjs";

const output = process.argv[2] || '.pages';
const mode = process.argv[3] || 'site';
if (mode === 'site') {
  cpSync('public', output, { recursive: true });
  const html = output + '/index.html';
  writeFileSync(html, readFileSync(html, 'utf8').replace('<html lang="en">', '<html lang="en" data-hosted="true">'));
  writeFileSync(output + '/.nojekyll', '');
}
mkdirSync(output + '/speech', { recursive: true });
const generated = {};
const groups = [];
function synthesize(lang, items) {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.env.VOICE_PYTHON || 'python3', ['scripts/synthesize.py', lang], {
      timeout: 20 * 60 * 1000, stdio: ['pipe', 'inherit', 'inherit'],
      env: { ...process.env, HF_HUB_DISABLE_XET: '1', HF_HUB_DISABLE_PROGRESS_BARS: '1', OMP_NUM_THREADS: '1', OPENBLAS_NUM_THREADS: '1' },
    });
    proc.stdin.on('error', reject);
    proc.on('error', reject);
    proc.on('exit', (code, signal) => code === 0 ? resolve() : reject(new Error('Speech build failed: ' + lang + ' (' + (signal || code) + ')')));
    proc.stdin.end(JSON.stringify(items));
  });
}
for (const [lang, w] of Object.entries(words)) {
  const sentences = new Set();
  const add = text => { if (text.trim()) sentences.add(text.trim()); };
  if (lang === "en") { add("Can I take J E E Main?"); add("What scholarships can I apply for?"); add("I am in Class twelve."); }
  if (lang === "te") add("టీజీ ఎంసెట్ క్వాలిఫైయింగ్ మార్కులు ఎంత?");
  if (lang === "te") add("తెలంగాణలో ఇంజనీరింగ్ కాలేజీలు ఏవి?");
  if (lang === "hi") add("क्या मैं यू पी एस सी परीक्षा दे सकता हूँ?");
  if (lang === "hi") add("क्या आपका मतलब एन आई टी वरंगल है? सही नाम बोल दीजिए।");
  for (const phrase of catalogSpeech()) if (phrase.locale === lang) add(phrase.text);
  for (const key of ['start','program','degree','category','marks','exam','certificate','confirm','coverage',
    'getProv','reviewOptions','checkNotice','unknownDoc','notSelection','spokenPassGeneric','spokenBelowGeneric',
    'docUnconfirmed','repeatMarks','example_study','example_exams','example_apply']) add(w[key]);
  add(w.getExam(['CAT','MAT','GMAT']));
  add(w.getExam(['TG ICET']));
  for (const marks of [49, 50, 55, 59, 60, 65, 69, 70, 72]) {
    for (const exam of ['CAT','TG ICET']) add(w.readBack(marks, exam));
    for (const threshold of [45, 50, 55, 60]) {
      add(marks >= threshold ? w.spokenPass(marks, threshold) : w.spokenBelow(marks, threshold));
    }
  }
  for (const phrase of [...studentSpeech(), ...eligibilitySpeech(), ...examReadbackSpeech(), ...collegeCutoffSpeech(), ...admissionsSpeech(), ...examDocumentSpeech(), ...collegeVoiceSpeech(), ...collegeNameSpeech(), ...collegeProgramSpeech()]) if (phrase.locale === lang) add(phrase.text);
  add(unverifiedCollegeSpeech[lang]);
  generated[lang] = {};
  const items = [...sentences].map((text, index) => {
    const name = lang + '-' + (index + 1) + '.wav';
    generated[lang][text] = './speech/' + name;
    return [text, output + '/speech/' + name];
  });
  if (lang === 'hi' && items.length > 160) {
    // Each worker loads the same pinned voice and writes to disjoint paths.
    // Balance by text length to avoid one long tail dominating CI.
    const partitions = [[], []];
    [...items].sort((a, b) => b[0].length - a[0].length).forEach((item, index) => partitions[index % 2].push(item));
    for (const partition of partitions) groups.push([lang, partition]);
  } else groups.push([lang, items]);
}
await Promise.all([buildRecognition(output), ...groups.map(([lang, items]) => synthesize(lang, items))]);
writeFileSync(output + '/speech/index.json', JSON.stringify(generated));
