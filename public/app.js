import { cycle, decide, empty, next, providers, turn } from './guide.js';
import { words } from './words.js';

const $ = selector => document.querySelector(selector);
const element = (tag, content, className) => {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
};

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let language = 'te';
let state = empty();
let turns = [];
let recording = null;
let received = false;
let speaking = null;
let soundRequest = null;
let speechGeneration = 0;
let lastSpoken = '';
let clipboardCard = '';
let assetManifest;

const labels = () => words[language];

function message(role, content) {
  const row = element('p', '', 'bubble ' + role);
  row.append(element('span', role === 'user' ? labels().you : 'ALOKA', 'role'));
  row.append(document.createTextNode(content));
  const dialog = $('#dialog');
  dialog.append(row);
  dialog.scrollTop = dialog.scrollHeight;
  if (role !== 'user') lastSpoken = content;
}

function status(key) {
  $('#voice-status').textContent = labels()[key];
}

function stopOutput() {
  speechGeneration += 1;
  soundRequest?.abort();
  soundRequest = null;
  window.speechSynthesis?.cancel();
  if (speaking) {
    speaking.audio.pause();
    if (speaking.url) URL.revokeObjectURL(speaking.url);
    speaking.resolve?.();
    speaking = null;
  }
}

async function speak(text) {
  if (!text) return;
  stopOutput();
  const generation = speechGeneration;
  const lang = language;
  const dict = labels();
  const synthesis = window.speechSynthesis;
  const voice = synthesis?.getVoices().find(candidate => candidate.lang.toLowerCase().startsWith(lang));
  const tryFallback = async () => {
    if (generation !== speechGeneration) return;
    try {
      const request = new AbortController();
      soundRequest = request;
      if (document.documentElement.dataset.hosted === 'true') {
        assetManifest ??= fetch('./speech/index.json').then(response => {
          if (!response.ok) throw new Error('Speech assets unavailable');
          return response.json();
        }).catch(() => ({}));
        const files = (await assetManifest)[lang] || {};
        const fragments = files[text] ? [text] : text.split(/(?<=[.!?।])\s+/u).filter(part => files[part]);
        if (!fragments.length) throw new Error('No matching audio');
        for (const phrase of fragments) {
          if (generation !== speechGeneration) return;
          const audio = new Audio(new URL(files[phrase], document.baseURI));
          speaking = { audio, resolve: null };
          await new Promise((resolve, reject) => {
            speaking.resolve = resolve;
            audio.onended = resolve;
            audio.onerror = reject;
            audio.play().catch(reject);
          });
        }
        if (generation === speechGeneration) speaking = null;
        return;
      }
      const response = await fetch('/api/say', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({ language: lang, text: text.slice(0, 600) }),
        signal: request.signal,
      });
      if (!response.ok) throw new Error('No speech fallback');
      const blob = await response.blob();
      if (generation !== speechGeneration) return;
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      speaking = { audio, url };
      const clear = () => {
        URL.revokeObjectURL(url);
        if (speaking?.url === url) speaking = null;
      };
      audio.onended = clear;
      audio.onerror = clear;
      try { await audio.play(); } catch (error) { clear(); throw error; }
    } catch {
      if (generation === speechGeneration) status('noVoice');
    }
  };
  if (voice && window.SpeechSynthesisUtterance) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = dict.locale;
    utterance.rate = 0.92;
    utterance.onerror = tryFallback;
    synthesis.speak(utterance);
  } else {
    await tryFallback();
  }
}

function renderFacts() {
  const dict = labels();
  const values = [
    providers[state.program]?.name, state.year ? String(state.year) : '',
    dict.degreeLabels[state.degree], dict.categoryLabels[state.category],
    state.marks === null ? '' : state.marks + '%',
    state.exam === 'none' ? dict.noExam : state.exam, dict.certLabels[state.certificate],
  ];
  const target = $('#facts');
  target.replaceChildren();
  values.forEach((value, index) => {
    const box = element('div', '', 'fact');
    box.append(element('span', dict.facts[index]), element('strong', value || '…'));
    target.append(box);
  });
}

function link(label, url) {
  const node = element('a', label);
  node.href = url;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  return node;
}

function renderResult() {
  const dict = labels();
  const target = $('#result');
  const button = $('#copy-card');
  const stage = next(state);
  target.replaceChildren();
  delete target.dataset.state;
  clipboardCard = '';
  button.hidden = true;
  if (stage !== 'done' && stage !== 'coverage') {
    target.append(element('p', dict.pending));
    if (stage === 'confirm') {
      return dict.readBack(state.marks, state.exam === 'none' ? dict.noExam : state.exam) + dict.confirm;
    }
    return dict[stage];
  }
  const decision = decide(state);
  const p = decision.provider || providers[state.program];
  target.dataset.state = decision.kind;
  if (decision.kind === 'unknown') {
    target.append(element('h3', dict.unknown), element('p', dict.coverage));
    if (p) target.append(link(dict.portal, p.requirements));
    return dict.coverage;
  }
  const title = decision.kind === 'pass' ? dict.pass : decision.kind === 'exam' ? dict.examNeeded : dict.below;
  const reason = dict.reason(state.marks, decision.threshold);
  let action = dict.checkNotice;
  if (!decision.passed) action = dict.reviewOptions;
  else if (!decision.examMatches) action = dict.getExam(p.exams);
  else if (decision.certificateVerified && state.certificate === 'missing') action = dict.getProv;
  else if (!decision.certificateVerified && state.certificate !== 'final') action = dict.unknownDoc;
  let docs = dict.docs;
  if (!decision.certificateVerified) {
    docs = [dict.docs[0], dict.docs[1], dict.unknownDoc, dict.docs[3]];
  }
  target.append(element('h3', title), element('p', reason), element('p', dict.nextStep + ': ' + action));
  const list = element('ul');
  for (const item of docs) list.append(element('li', item));
  target.append(list, element('p', dict.notSelection));
  const sources = element('div', '', 'sources');
  sources.append(link(dict.source, p.requirements), link(decision.certificateVerified ? dict.document : dict.portal, p.verification));
  target.append(sources);
  clipboardCard = ['Aloka · ' + p.name + ' · ' + cycle + ' (archive)', title, dict.nextStep + ': ' + action,
    ...docs.map(doc => '• ' + doc), dict.notSelection, p.requirements, p.verification].join('\n');
  button.hidden = false;
  const verdict = decision.passed ? dict.spokenPass(state.marks, decision.threshold) : dict.spokenBelow(state.marks, decision.threshold);
  return verdict + ' ' + action + ' ' + dict.notSelection;
}

const options = {
  program: [
    ['I finished B.Tech and want the 2026 NIT Warangal MBA.', 0],
    ['I finished B.Tech and want the 2026 Osmania Day MBA.', 1],
  ],
  degree: [['B.Tech', 'B.Tech']],
  category: [['general', 'General'], ['bc', 'BC'], ['sc', 'SC / ST'], ['prefer not', 'Prefer not to say']],
  marks: [['59%', '59%'], ['69%', '69%']],
  exam: [],
  certificate: [
    ['I have the final degree certificate', 'Final'],
    ['I have a provisional pass certificate', 'Provisional'],
    ['My degree certificate has not arrived', 'Not yet'],
  ],
  confirm: [['correct', 'Correct'], ['69 percent', '69%']],
  coverage: [['NIT Warangal 2026', 'NIT Warangal · 2026'], ['Osmania Day MBA 2026', 'Osmania · 2026']],
};

const localizedChoices = {
  te: { General:'జనరల్','Prefer not to say':'చెప్పను',Final:'ఫైనల్', Provisional:'ప్రొవిజనల్','Not yet':'ఇంకా లేదు',Correct:'అవును' },
  hi: { General:'जनरल','Prefer not to say':'नहीं बताना',Final:'अंतिम', Provisional:'प्रोविजनल','Not yet':'अभी नहीं',Correct:'हाँ' },
};

function renderChoices() {
  const choices = $('#choices');
  choices.replaceChildren();
  const stage = next(state);
  const items = stage === 'exam'
    ? [...(providers[state.program]?.exams || []).map(exam => [exam, exam]), ['not yet', 'Not yet']]
    : options[stage] || [];
  for (const [value, name] of items) {
    if (stage === 'confirm' && value !== 'correct' && state.marks === 69) continue;
    const label = typeof name === 'number' ? labels().examples[name] : (localizedChoices[language]?.[name] || name);
    const button = element('button', label, 'chip');
    button.type = 'button';
    button.addEventListener('click', () => accept(value, label));
    choices.append(button);
  }
}

function sync() {
  renderFacts();
  const reply = renderResult();
  renderChoices();
  return reply;
}

function accept(value, shown = value) {
  if (!value.trim()) return;
  cancelRecording();
  const text = shown.trim().slice(0, 280);
  turns.push(text);
  state = turn(state, value.trim().slice(0, 280));
  message('user', text);
  const reply = sync();
  message('aloka', reply);
  $('#answer').value = '';
  status(Recognition ? 'ready' : 'noMic');
  void speak(reply);
}

function activity(active) {
  $('#mic').setAttribute('aria-pressed', String(active));
  $('#mic-label').textContent = labels()[active ? 'stop' : 'mic'];
}

function cancelRecording() {
  const session = recording;
  recording = null;
  if (session) {
    try { session.abort(); } catch {}
  }
  activity(false);
}

function startMic() {
  if (!Recognition) return status('noMic');
  if (recording) {
    try { recording.stop(); } catch { cancelRecording(); }
    return;
  }
  stopOutput();
  received = false;
  const session = new Recognition();
  recording = session;
  session.lang = labels().locale;
  session.continuous = false;
  session.interimResults = true;
  session.onstart = () => {
    if (recording !== session) return;
    activity(true);
    status('listening');
  };
  session.onresult = event => {
    if (recording !== session) return;
    const transcript = Array.from(event.results).map(result => result[0]?.transcript || '').join(' ').trim();
    if (!transcript) return;
    received = true;
    $('#answer').value = transcript.slice(0, 280);
    if (event.results[event.results.length - 1]?.isFinal) status('review');
  };
  session.onerror = () => {
    if (recording !== session) return;
    recording = null;
    activity(false);
    status(received ? 'review' : 'micError');
  };
  session.onend = () => {
    if (recording !== session) return;
    recording = null;
    activity(false);
    status(received ? 'review' : 'micError');
    if (received) $('#answer').focus();
  };
  try { session.start(); } catch { cancelRecording(); status('micError'); }
}

function reset() {
  cancelRecording();
  stopOutput();
  state = empty();
  turns = [];
  $('#answer').value = '';
  $('#dialog').replaceChildren();
  message('aloka', labels().start);
  sync();
  status(Recognition ? 'ready' : 'noMic');
}

function localize(initial = false) {
  const dict = labels();
  $('.conversation').lang = language;
  $('.route').lang = language;
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = dict[node.dataset.copy];
  $('#answer').placeholder = dict.placeholder;
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  }
  activity(false);
  if (initial || !turns.length) reset();
  else {
    const reply = sync();
    message('aloka', reply);
    status(Recognition ? 'ready' : 'noMic');
  }
}

for (const button of document.querySelectorAll('[data-lang]')) {
  button.addEventListener('click', () => {
    if (language === button.dataset.lang) return;
    cancelRecording();
    stopOutput();
    language = button.dataset.lang;
    localize();
  });
}
$('#composer').addEventListener('submit', event => {
  event.preventDefault();
  accept($('#answer').value);
});
$('#mic').addEventListener('click', startMic);
$('#listen').addEventListener('click', () => {
  cancelRecording();
  void speak(lastSpoken);
});
$('#reset').addEventListener('click', reset);
$('#copy-card').addEventListener('click', async () => {
  const card = clipboardCard;
  if (!card) return;
  try { await navigator.clipboard.writeText(card); status('copied'); }
  catch { status('copyFail'); }
});
localize(true);
