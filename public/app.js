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
let language = '';
let state = empty();
let turns = [];
let recording = null;
let received = false;
let speaking = null;
let speechGeneration = 0;
let lastSpoken = '';
let lastAudio = [];
let audioParts = [];
let clipboardCard = '';
let assetManifest;

const labels = () => words[language || "en"];
const interfaceWords = words.en;

function message(role, content) {
  const row = element('p', '', 'bubble ' + role);
  row.lang = language || 'en';
  row.append(element('span', role === 'user' ? interfaceWords.you : 'ALOKA', 'role'));
  row.append(document.createTextNode(content));
  const dialog = $('#dialog');
  dialog.append(row);
  dialog.scrollTop = dialog.scrollHeight;
  if (role !== 'user') { lastSpoken = content; lastAudio = audioParts; }
}

function status(key) {
  $('#voice-status').textContent = interfaceWords[key];
}

function stopOutput() {
  speechGeneration += 1;
  window.speechSynthesis?.cancel();
  if (speaking) {
    speaking.audio.pause();
    if (speaking.url) URL.revokeObjectURL(speaking.url);
    speaking.resolve?.();
    speaking = null;
  }
}

async function speak(text) {
  if (!text || !language) return;
  stopOutput();
  const generation = speechGeneration;
  const lang = language;
  try {
    assetManifest ??= fetch('./speech/index.json?v=neural1').then(response => {
      if (!response.ok) throw new Error('Speech assets unavailable');
      return response.json();
    }).catch(() => ({}));
    const files = (await assetManifest)[lang] || {};
    const phrases = lastAudio.length
      ? lastAudio.map(([primary, alternative]) => files[primary] || files[alternative]).filter(Boolean)
      : [files[text]].filter(Boolean);
    if (!phrases.length) throw new Error('No matching audio');
    for (const phrase of phrases) {
      if (generation !== speechGeneration) return;
      const audio = new Audio(new URL(phrase + '?v=neural1', document.baseURI));
      const player = { audio, resolve: null };
      speaking = player;
      await new Promise((resolve, reject) => {
        player.resolve = resolve;
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
      });
    }
    if (generation === speechGeneration) speaking = null;
  } catch {
    if (generation !== speechGeneration) return;
    const synthesis = window.speechSynthesis;
    const voice = lang !== 'te' && synthesis?.getVoices().find(candidate =>
      candidate.lang.toLowerCase().startsWith(lang));
    if (!voice || !window.SpeechSynthesisUtterance) return status('noVoice');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = words[lang].locale;
    utterance.rate = 0.96;
    utterance.onerror = () => { if (generation === speechGeneration) status('noVoice'); };
    synthesis.speak(utterance);
  }
}

function renderFacts() {
  const dict = interfaceWords;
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
  const dict = interfaceWords;
  const spoken = labels();
  audioParts = [];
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
      const readBack = spoken.readBack(state.marks, state.exam === 'none' ? spoken.noExam : state.exam);
      audioParts = [[readBack.trim()], [spoken.confirm]];
      return readBack + spoken.confirm;
    }
    return spoken[stage];
  }
  const decision = decide(state);
  const p = decision.provider || providers[state.program];
  target.dataset.state = decision.kind;
  if (decision.kind === 'unknown') {
    target.append(element('h3', dict.unknown), element('p', dict.coverage));
    if (p) target.append(link(dict.portal, p.requirements));
    return spoken.coverage;
  }
  const title = decision.kind === 'pass' ? dict.pass : decision.kind === 'exam' ? dict.examNeeded : dict.below;
  const reason = dict.reason(state.marks, decision.threshold);
  let actionKey = 'checkNotice';
  if (!decision.passed) actionKey = 'reviewOptions';
  else if (!decision.examMatches) actionKey = 'getExam';
  else if (decision.certificateVerified && state.certificate === 'missing') actionKey = 'getProv';
  else if (!decision.certificateVerified && state.certificate !== 'final') actionKey = 'unknownDoc';
  const action = actionKey === 'getExam' ? dict.getExam(p.exams) : dict[actionKey];
  const spokenAction = actionKey === 'getExam' ? spoken.getExam(p.exams) : spoken[actionKey];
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
  const verdict = decision.passed ? spoken.spokenPass(state.marks, decision.threshold) : spoken.spokenBelow(state.marks, decision.threshold);
  audioParts = [[verdict, decision.passed ? spoken.spokenPassGeneric : spoken.spokenBelowGeneric], [spokenAction], [spoken.notSelection]];
  return verdict + ' ' + spokenAction + ' ' + spoken.notSelection;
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

function renderChoices() {
  const choices = $('#choices');
  choices.replaceChildren();
  if (!language) return;
  const stage = next(state);
  const items = stage === 'exam'
    ? [...(providers[state.program]?.exams || []).map(exam => [exam, exam]), ['not yet', 'Not yet']]
    : options[stage] || [];
  for (const [value, name] of items) {
    if (stage === 'confirm' && value !== 'correct' && state.marks === 69) continue;
    const label = typeof name === 'number' ? interfaceWords.examples[name] : name;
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
  if (!language || !value.trim()) return;
  cancelRecording();
  const text = shown.trim().slice(0, 280);
  turns.push(text);
  state = turn(state, value.trim().slice(0, 280));
  message('user', text);
  const reply = sync();
  message('aloka', reply);
  $('#answer').value = '';
  $('#type-mode').open = false;
  status(Recognition ? 'ready' : 'noMic');
  void speak(reply);
}

function activity(active) {
  $('#mic').setAttribute('aria-pressed', String(active));
  $('#mic-label').textContent = interfaceWords[active ? 'stop' : 'mic'];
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
  if (!language) return status('chooseLanguage');
  if (!Recognition) {
    $('#type-mode').open = true;
    return status('noMic');
  }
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
    $('#type-mode').open = true;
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
  $('#type-mode').open = false;
  sync();
  audioParts = [];
  message('aloka', language ? labels().start : interfaceWords.chooseIntro);
  status(Recognition ? 'ready' : 'noMic');
}

function localize() {
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = interfaceWords[node.dataset.copy];
  $('#answer').placeholder = interfaceWords.placeholder;
  $('#mic').disabled = !language;
  $('#listen').disabled = !language;
  $('#answer').disabled = !language;
  $('#composer button').disabled = !language;
  reset();
  if (!language) status('chooseLanguage');
}

$('#voice-language').addEventListener('change', event => {
  const nextLanguage = event.currentTarget.value;
  if (nextLanguage && !Object.hasOwn(words, nextLanguage)) return;
  language = nextLanguage;
  localize();
});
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
localize();
