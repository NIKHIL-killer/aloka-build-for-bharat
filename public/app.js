import { lookupEducation } from './catalog.js?v=offline1';
import { micAvailable, openMic, transcribeLocal, warmSpeech } from './local-mic.js?v=offline1';
import { cycle, decide, empty, next, providers, turn } from './guide.js';
import { words } from './words.js?v=offline1';

const $ = selector => document.querySelector(selector);
const element = (tag, content, className) => {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
};


let language = '';
let state = empty();
let turns = [];
let recording = null;
const loadedLanguages = new Set();
let speaking = null;
let speechGeneration = 0;
let lastSpoken = '';
let lastAudio = [];
let audioParts = [];
let clipboardCard = '';
let assetManifest;
let slower = false;
let example = '';
let catalogCard = null;

const labels = () => words[language || "en"];
const interfaceWords = words.en;
const readyStatus = () => micAvailable() ? loadedLanguages.has(language) ? 'ready' : 'readyInitial' : 'noMic';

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
  status('thinking');
  try {
    assetManifest ??= fetch('./speech/index.json?v=offline1').then(response => {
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
      const audio = new Audio(new URL(phrase + '?v=offline1', document.baseURI));
      audio.playbackRate = slower ? 0.83 : 1;
      audio.onplaying = () => { if (generation === speechGeneration) status('speaking'); };
      const player = { audio, resolve: null };
      speaking = player;
      await new Promise((resolve, reject) => {
        player.resolve = resolve;
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
      });
    }
    if (generation === speechGeneration) { speaking = null; status(readyStatus()); }
  } catch {
    if (generation !== speechGeneration) return;
    const synthesis = window.speechSynthesis;
    const voice = synthesis?.getVoices().find(candidate =>
      candidate.lang.toLowerCase().startsWith(lang));
    if (!voice || !window.SpeechSynthesisUtterance) return status('noVoice');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = words[lang].locale;
    utterance.rate = slower ? 0.82 : 0.96;
    utterance.onstart = () => status('speaking');
    utterance.onend = () => { if (generation === speechGeneration) status('ready'); };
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
  if (catalogCard) {
    target.dataset.state = 'catalog';
    target.append(element('h3', catalogCard.title), element('p', catalogCard.summary),
      element('p', dict.nextStep + ': ' + catalogCard.nextStep));
    const sources = element('div', '', 'sources');
    for (const item of catalogCard.links) sources.append(link(item.label, item.url));
    target.append(sources);
    clipboardCard = [catalogCard.title, catalogCard.summary, dict.nextStep + ': ' + catalogCard.nextStep,
      ...catalogCard.links.map(item => item.label + ': ' + item.url)].join('\n');
    button.hidden = false;
    return catalogCard.reply[language] || catalogCard.reply.en;
  }
  if (stage === 'documents') {
    const p = providers[state.program];
    const known = state.program === 'nitw';
    const action = known ? dict.getProv : dict.docUnconfirmed;
    target.append(element('h3', dict.documentTitle), element('p', action));
    const list = element('ul');
    const docs = known ? dict.docs : [dict.docs[0], dict.docs[1], dict.docUnconfirmed];
    for (const doc of docs) list.append(element('li', doc));
    target.append(list, link(dict.source, p.requirements), document.createTextNode(' · '),
      link(known ? dict.document : dict.admissionsContact, p.verification), element('p', dict.notSelection));
    clipboardCard = ['Aloka · ' + p.name + ' · ' + cycle, action, ...docs, p.requirements, p.verification].join('\n');
    button.hidden = false;
    const reply = known ? spoken.getProv : spoken.docUnconfirmed;
    audioParts = [[reply]];
    return reply;
  }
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
  if (catalogCard) return;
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
  const previousStage = next(state);
  const input = value.trim().slice(0, 280);
  const updated = turn(state, input);
  const progressingGuide = !catalogCard && (
    (previousStage === 'program' && state.degree && updated.program) ||
    (state.program && (updated.exam !== state.exam || updated.certificate !== state.certificate))
  );
  catalogCard = progressingGuide ? null : lookupEducation(input, catalogCard);
  if (!catalogCard) state = updated;
  document.body.classList.add('session-active');
  message('user', text);
  let reply = sync();
  if (!catalogCard && next(state) === 'marks' && previousStage === 'marks' && state.marks === null) {
    reply = labels().repeatMarks;
    audioParts = [];
  }
  message('aloka', reply);
  $('#answer').value = '';
  $('#type-mode').open = false;
  status(readyStatus());
  void speak(reply);
}

function activity(active) {
  $('#mic').setAttribute('aria-pressed', String(active));
  $('#mic-label').textContent = interfaceWords[active ? 'stop' : 'mic'];
}

function cancelRecording() {
  const session = recording;
  recording = null;
  session?.mic.cancel();
  activity(false);
}

function micFailure(error) {
  cancelRecording();
  $('#type-mode').open = true;
  status(error?.name === 'NotAllowedError' || error?.name === 'SecurityError'
    ? 'micDenied' : error?.name === 'NotFoundError' ? 'noInput' : 'micError');
}

function startMic() {
  if (!language) return status('chooseLanguage');
  if (!micAvailable()) {
    $('#type-mode').open = true;
    return status('noMic');
  }
  if (recording) {
    if (recording.started) recording.mic.stop();
    else { cancelRecording(); status('ready'); }
    return;
  }
  stopOutput();
  const lang = language;
  const session = { mic: null, started: false };
  session.mic = openMic(async audio => {
    if (recording !== session) return;
    activity(false);
    session.started = false;
    status(loadedLanguages.has(lang) ? 'transcribing' : 'speechSetup');
    try {
      const transcript = (await transcribeLocal(audio, lang)).replace(/\s+/g, ' ').trim().slice(0, 280);
      if (recording !== session) return;
      recording = null;
      if (!transcript || /^\s*[[(].*[)\]]\s*$/u.test(transcript)) {
        status('noSpeech');
        return;
      }
      // Review marks, scores and corrections rather than silently acting on a misheard number.
      if (['marks', 'exam', 'confirm'].includes(next(state)) || /[0-9%०-९౦-౯]/u.test(transcript)) {
        $('#type-mode').open = true;
        $('#answer').value = transcript;
        status('review');
        $('#answer').focus();
      } else {
        accept(transcript);
      }
    } catch {
      if (recording !== session) return;
      cancelRecording();
      $('#type-mode').open = true;
      status('speechUnavailable');
    }
  }, error => { if (recording === session) micFailure(error); });
  recording = session;
  activity(true);
  status('micStarting');
  void session.mic.start().then(started => {
    if (!started || recording !== session) return;
    session.started = true;
    status('listening');
    void warmSpeech(lang).then(() => { loadedLanguages.add(lang); }).catch(() => {});
  }).catch(error => { if (recording === session) micFailure(error); });
}

function reset() {
  cancelRecording();
  stopOutput();
  state = empty();
  turns = [];
  example = '';
  catalogCard = null;
  document.body.classList.remove('session-active');
  $('#answer').value = '';
  $('#dialog').replaceChildren();
  $('#type-mode').open = false;
  sync();
  audioParts = [];
  message('aloka', language ? labels().start : interfaceWords.chooseIntro);
  status(readyStatus());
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

for (const button of document.querySelectorAll('[data-lang]')) {
  button.addEventListener('click', () => {
    if (button.dataset.lang === language) return;
    cancelRecording();
    stopOutput();
    language = button.dataset.lang;
    for (const option of document.querySelectorAll('[data-lang]')) {
      option.setAttribute('aria-pressed', String(option.dataset.lang === language));
    }
    for (const control of ['#mic', '#listen', '#answer', '#composer button', '#slow', '#keyboard']) {
      $(control).disabled = false;
    }
    const reply = turns.length ? sync() : example ? labels()['example_' + example] : labels().start;
    if (!turns.length) audioParts = [];
    message('aloka', reply);
    void speak(reply);
  });
}
for (const button of document.querySelectorAll('[data-intent]')) {
  button.addEventListener('click', () => {
    example = button.dataset.intent;
    audioParts = [];
    if (!language) {
      message('aloka', labels()['example_' + example]);
      status('chooseLanguage');
    } else {
      const question = { study: 'Engineering colleges in India', exams: 'JEE Main entrance exam', apply: 'National Scholarship Portal' }[example];
      accept(question, button.textContent);
    }
  });
}
$('#slow').disabled = true;
$('#keyboard').disabled = true;
$('#slow').addEventListener('click', () => {
  slower = !slower;
  $('#slow').setAttribute('aria-pressed', String(slower));
  if (speaking) speaking.audio.playbackRate = slower ? 0.83 : 1;
});
$('#keyboard').addEventListener('click', () => {
  cancelRecording();
  $('#type-mode').open = true;
  $('#answer').focus();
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
