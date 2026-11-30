import { collegeSpokenName, unverifiedCollegeSpeech, verifiedMbaCard } from './college-spoken-names.js?v=voice3';
import { resolveCollegeVoice, collegeVoiceChoice, collegeClarification } from './college-voice.js?v=rulevoice1';
import { extractDocuments } from './exam-documents.js?v=flow1';
import { admissionsTurn, admissionsCard } from './admissions.js?v=adaptive1';
import { lookupEducation } from './catalog.js?v=answers1';
import { micAvailable, openMic, transcribeLocal, warmSpeech, compactVoice, releaseCompactSpeech } from './local-mic.js?v=mobile1';
import { cycle, decide, empty, next, providers, turn } from './guide.js';
import { confirmsStudyStage, freshQuestion, intakeReply, mbaMentioned, nearStudyStage, studentTurn } from './student-intake.js?v=adaptive4';
import { normalizeSpeechTerms, nearExamTranscript } from './speech-terms.js?v=mobile2';
import { eligibilityTurn, eligibilityCard, eligibilityConfirmSpeech, examConfirmSpeech, qualifyingIntent } from './eligibility.js?v=answers3';
import { collegeCutoffTurn, collegeCutoffCard } from './college-cutoffs.js?v=rules1';
import { examReadback } from './exam-readback.js?v=rules1';
import { words } from './words.js?v=mobile1';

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
let mobilePlayer;
// WebKit autoplay permission belongs to the element. Reuse a player unlocked
// inside the mic gesture instead of creating a fresh element after inference.
function primeMobileAudio() {
  if (!compactVoice() || mobilePlayer) return;
  const player = new Audio(new URL('./voice-start.wav', document.baseURI));
  player.preload = 'auto';
  mobilePlayer = player;
  void player.play().catch(() => { if (mobilePlayer === player) mobilePlayer = null; });
}
let slower = false;
let example = '';
let catalogCard = null;
let admissions = null;
let officialCheck = null;
let historicalLookup = null;
let pendingHistorical = null;
let pendingExam = null;
let activeCollege = null;
let pendingCollege = null;
let mbaFocus = false;
let profile = {};
let intakeKey = 'start';
let awaitingStudyStage = null;
let continuous = false;
let autoSession = false;
let followupTimer = null;
let voiceEndedAt = null;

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
  clearTimeout(followupTimer);
  speechGeneration += 1;
  window.speechSynthesis?.cancel();
  if (speaking) {
    speaking.audio.pause();
    if (speaking.url) URL.revokeObjectURL(speaking.url);
    speaking.resolve?.();
    speaking = null;
  }
}

function queueMic(generation) {
  if (!autoSession || generation !== speechGeneration || recording || $('#answer').value) return;
  followupTimer = setTimeout(() => {
    if (autoSession && generation === speechGeneration && !recording && !document.hidden) startMic(true);
  }, 220);
}

function speechAssets() {
  assetManifest ??= fetch('./speech/index.json?v=answers1').then(response => {
    if (!response.ok) throw new Error('Speech assets unavailable');
    return response.json();
  }).catch(() => ({}));
  return assetManifest;
}

async function speak(text, keepConversation = false) {
  if (!text || !language) return;
  stopOutput();
  const generation = speechGeneration;
  const lang = language;
  status('thinking');
  try {
    const files = (await speechAssets())[lang] || {};
    const phrases = lastAudio.length
      ? lastAudio.map(([primary, alternative]) => files[primary] || files[alternative])
      : [files[text]];
    if (phrases.some(phrase => !phrase)) throw new Error('No complete matching audio');
    for (const phrase of phrases) {
      if (generation !== speechGeneration) return;
      const url = new URL(phrase + '?v=rules1', document.baseURI);
      const audio = mobilePlayer || new Audio();
      audio.src = url;
      audio.playbackRate = slower ? 0.83 : 1;
      audio.onplaying = () => {
        if (generation !== speechGeneration) return;
        status('speaking');
        if (voiceEndedAt !== null) {
          performance.clearMeasures('aloka-voice-response');
          performance.measure('aloka-voice-response', {start: voiceEndedAt, end: performance.now()});
          voiceEndedAt = null;
        }
      };
      const player = { audio, resolve: null };
      speaking = player;
      await new Promise((resolve, reject) => {
        player.resolve = resolve;
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
      });
    }
    if (generation === speechGeneration) {
      speaking = null; status(readyStatus());
      if (keepConversation) queueMic(generation);
    }
  } catch {
    if (generation !== speechGeneration) return;
    const synthesis = window.speechSynthesis;
    const voices = (synthesis?.getVoices() || []).filter(candidate => candidate.localService);
    const region = words[lang].locale.toLowerCase();
    const voice = voices.find(candidate => candidate.lang.toLowerCase() === region) ||
      voices.find(candidate => candidate.lang.toLowerCase().split('-')[0] === lang);
    if (!voice || !window.SpeechSynthesisUtterance) {
      status('noVoice');
      if (keepConversation) queueMic(generation);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = words[lang].locale;
    utterance.rate = slower ? 0.82 : 0.96;
    utterance.onstart = () => { if (generation === speechGeneration) status('speaking'); };
    utterance.onend = () => {
      if (generation === speechGeneration) {
        status(readyStatus());
        if (keepConversation) queueMic(generation);
      }
    };
    utterance.onerror = () => {
      if (generation === speechGeneration) {
        status('noVoice');
        if (keepConversation) queueMic(generation);
      }
    };
    synthesis.speak(utterance);
  }
}

function renderFacts() {
  if (pendingCollege) {
    $('#facts').replaceChildren();
    return;
  }
  if (activeCollege && catalogCard?.type === 'college') {
    const box = element('div', '', 'fact');
    box.append(element('span', 'College or campus'), element('strong', activeCollege.title));
    $('#facts').replaceChildren(box);
    return;
  }
  if (admissions) {
    const facts = $('#facts');
    facts.replaceChildren();
    const summary = [
      ['Topic', admissions.domain === 'mca' ? 'MCA' : 'JEE'],
      ['Admission cycle', admissions.year],
      ['Target', admissions.target],
      ['Class 12', admissions.boardYear ? String(admissions.boardYear) + (admissions.boardStatus ? ' · ' + admissions.boardStatus : '') : ''],
      ['Aggregate', admissions.marks ? admissions.marks.value + (admissions.marks.scale === 'cgpa' ? '/10' : '%') : ''],
    ];
    for (const [label, value] of summary.filter(([, value]) => value)) {
      const box = element('div', '', 'fact');
      box.append(element('span', label), element('strong', String(value)));
      facts.append(box);
    }
    return;
  }
  if (!state.program) {
    const facts = $('#facts');
    facts.replaceChildren();
    const stage = {class12:'Class 12', degree:'Bachelor’s', diploma:'Diploma'}[profile.stage];
    if (stage) {
      const box = element('div', '', 'fact');
      box.append(element('span', 'Study stage'), element('strong', stage));
      facts.append(box);
    }
    return;
  }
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
  if (pendingCollege || admissions) {
    const card = pendingCollege ? collegeClarification(pendingCollege.result) : admissionsCard(admissions);
    target.dataset.state = pendingCollege ? 'clarification' : 'admissions';
    if (admissions && !pendingCollege) target.dataset.topic = admissions.domain;
    else delete target.dataset.topic;
    target.append(element('h3', card.title), element('p', card.summary),
      element('p', dict.nextStep + ': ' + card.nextStep));
    if (card.checklist?.length) {
      target.append(element('h4', 'Documents to check'));
      const list = element('ul');
      for (const doc of card.checklist) list.append(element('li', doc));
      target.append(list);
    }
    if (card.choices?.length) {
      const controls = element('div', '', 'choices');
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Quick answers');
      for (const option of card.choices) {
        const chip = element('button', option.label, 'chip');
        chip.type = 'button';
        chip.addEventListener('click', () => accept(option.input, option.label));
        controls.append(chip);
      }
      target.append(controls);
    }
    const sources = element('div', '', 'sources');
    for (const item of card.links) sources.append(link(item.label, item.url));
    target.append(sources);
    if (!pendingCollege) {
      clipboardCard = [card.title, card.summary, card.nextStep, ...card.checklist,
        ...card.links.map(item => item.label + ': ' + item.url)].join('\n');
      button.hidden = false;
    }
    return card.reply[language] || card.reply.en;
  }
  delete target.dataset.topic;
  if (catalogCard) {
    target.dataset.state = ['cutoff','official'].includes(catalogCard.type) ? catalogCard.type : 'catalog';
    if (catalogCard.type === 'official') target.dataset.topic = ['main','advanced'].includes(officialCheck?.exam) ? 'jee' : (officialCheck?.exam || '');
    target.append(element('h3', catalogCard.title), element('p', catalogCard.summary),
      element('p', dict.nextStep + ': ' + catalogCard.nextStep));
    if (catalogCard.checklist?.length) {
      target.append(element('h4', catalogCard.checklistTitle || 'Official reference'));
      const list = element('ul');
      for (const doc of catalogCard.checklist) list.append(element('li', doc));
      target.append(list);
    }
    if (catalogCard.choices?.length) {
      const controls = element('div', '', 'choices');
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Quick answers');
      for (const option of catalogCard.choices) {
        const chip = element('button', option.label, 'chip');
        chip.type = 'button';
        chip.addEventListener('click', () => accept(option.input, option.label));
        controls.append(chip);
      }
      target.append(controls);
    }
    if (catalogCard.links.length) {
      const details = element('details', '', 'source-details');
      details.append(element('summary', 'Sources (optional)'));
      const sources = element('div', '', 'sources');
      for (const item of catalogCard.links) sources.append(link(item.label, item.url));
      details.append(sources);
      target.append(details);
    }
    clipboardCard = [catalogCard.title, catalogCard.summary, dict.nextStep + ': ' + catalogCard.nextStep, ...(catalogCard.checklist || []),
      ...catalogCard.links.map(item => item.label + ': ' + item.url)].join('\n');
    button.hidden = false;
    const reply = catalogCard.reply[language] || catalogCard.reply.en;
    const readback = examReadback({lang:language,rank:catalogCard.historicalRank,pending:officialCheck?.pending});
    if (readback) {
      audioParts = [...(officialCheck?.pending ? [] : [[reply]]), ...readback.parts.map(part=>[part])];
      return (officialCheck?.pending ? '' : reply+' ') + readback.text;
    }
    const name = activeCollege && collegeSpokenName(activeCollege.id, language);
    if (!name || !['college','exam'].includes(catalogCard.type)) return reply;
    audioParts = [[name], [reply]];
    return name + ' ' + reply;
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
    return stage === 'program' ? intakeReply(intakeKey, language) : spoken[stage];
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
  program: [['I am in Class 12', 'Class 12'], ['I finished my diploma', 'Diploma'],
    ['I completed my bachelor’s degree', 'Bachelor’s degree']],
  degree: [['B.Tech', 'B.Tech']],
  category: [['general', 'General'], ['bc', 'BC'], ['sc', 'SC / ST'], ['prefer not', 'Prefer not to say']],
  marks: [],
  exam: [],
  certificate: [
    ['I have the final degree certificate', 'Final'],
    ['I have a provisional pass certificate', 'Provisional'],
    ['My degree certificate has not arrived', 'Not yet'],
  ],
  confirm: [['correct', 'Correct']],
  coverage: [],
};

function renderChoices() {
  const choices = $('#choices');
  choices.replaceChildren();
  if (!language) return;
  const stage = next(state);
  if (catalogCard || admissions || pendingCollege) return;
  const intakeOptions = {
    class12: [['PCM','PCM / MPC'], ['PCB','PCB / BiPC'], ['Commerce','Commerce'], ['Humanities','Humanities']],
    science: [['I want to study engineering','Engineering'], ['I want to study medicine','Health sciences']],
    degree: [['How do I apply for MBA?','MBA'], ['How do I apply for MCA?','MCA']],
  };
  const items = stage === 'program' ? (intakeOptions[intakeKey] || options.program) : stage === 'exam'
    ? [...(providers[state.program]?.exams || []).map(exam => [exam, exam]), ['not yet', 'Not yet']]
    : options[stage] || [];
  for (const [value, name] of items) {
    const label = name;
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

function accept(value, shown = value, fromMic = false) {
  if (!language || !value.trim()) return;
  cancelRecording();
  const text = shown.trim().slice(0, 280);
  turns.push(text);
  let input = value.trim().slice(0, 280);
  let collegeResolution;
  const examYes = pendingExam && /^(?:yes|confirm|correct|right|हाँ|हां|सही|అవును|సరే)[.! ]*$/iu.test(input);
  const examNo = pendingExam && /^(?:no|wrong|not correct|नहीं|गलत|కాదు|తప్పు)[.! ]*$/iu.test(input);
  if(examYes) input=pendingExam.corrected;
  else if(examNo) input='Could you help me choose the exam?';
  const proposedExam=fromMic&&!examYes&&!examNo?nearExamTranscript(input,language):null;
  pendingExam = proposedExam;
  if(proposedExam) {
    officialCheck = null; historicalLookup = null; pendingHistorical = null;
    admissions = null; activeCollege = null; pendingCollege = null; state = empty(); mbaFocus = false;
    catalogCard = {type:'official',title:'Confirm the exam',summary:'Did you mean '+proposedExam.name+'?',
      nextStep:'Confirm this exam or say its name again.',reply:examConfirmSpeech, links:[],
      choices:[{label:'Confirm '+proposedExam.name,input:'yes'},{label:'Different exam',input:'no'}]};
    document.body.classList.add('session-active');
    message('user', text);
    const reply=sync();
    message('aloka',reply);
    $('#answer').value = '';
    $('#type-mode').open = false;
    status(readyStatus());
    void speak(reply, fromMic || autoSession);
    return;
  }
  const verifiedStage = awaitingStudyStage && confirmsStudyStage(input);
  awaitingStudyStage = null;
  if (verifiedStage) input = 'I am in Class 12';
  const student = studentTurn(profile, input);
  if (student.changed) {
    // A second student must not see the previous student's marks or transcript.
    turns = [text];
    $('#dialog').replaceChildren();
  }
  if (student.routed) input = student.routed;
  if (student.changed) { officialCheck = null; historicalLookup = null; pendingHistorical = null; }
  if (!student.changed) {
    const onlyNamed = resolveCollegeVoice(input, {previous:null,fromVoice:fromMic});
    const legacy = lookupEducation(input);
    const explicitlyDifferent = /\b(?:jee|cuet|upsc|mht[ -]?cet|wbjee|gate|neet|mba|mca|nimcet|ecet|i\s*cet|scholarship)\b|జే\s*ఈ\s*ఈ|सी\s*यू\s*ई\s*टी|ए[मम]बीए/iu.test(input);
    const boardOrScore = qualifyingIntent.test(input) ||
      (/eligib|document|checklist|certificate|అర్హత|పత్ర|पात्रता|दस्तावेज/iu.test(input) && !/cut.?off|closing rank|last rank|కటాఫ్|कट.?ऑफ/iu.test(input));
    const acceptHistory = pendingHistorical && /^(?:yes|confirm|correct|right|हाँ|हां|सही|అవును|సరే|కరెక్ట్)[.! ]*$/iu.test(input);
    const rejectHistory = pendingHistorical && /^(?:no|wrong|not correct|नहीं|गलत|కాదు|తప్పు)[.! ]*$/iu.test(input);
    const historicCue = /rank|e[am]p?cet|cut.?off|marks|what colleges|qualif|seat|phase|round|ర్యాంక్|ర్యాంకు|మార్కు|రౌండ్|क्वालिफ़?ाइंग|कट.?ऑफ|रैंक|दौर|अंक/iu.test(input);
    const leaveHistory = historicalLookup && (freshQuestion(input) || student.relevant) && !historicCue;
    const question = acceptHistory ? pendingHistorical :
      rejectHistory ? historicalLookup :
      (!boardOrScore && !explicitlyDifferent && !leaveHistory ? collegeCutoffTurn(input, historicalLookup,
      {college:onlyNamed?.kind==='exact' ? onlyNamed.candidates[0] : null}) : null);
    pendingHistorical = null;
    const checked = question ? null : eligibilityTurn(officialCheck, input, {fromVoice:fromMic,
      college:Boolean(onlyNamed && !boardOrScore && !explicitlyDifferent) || Boolean(legacy?.type === 'scheme')});
    if (question || checked) {
      officialCheck = checked;
      catalogCard = question ? collegeCutoffCard(question) : eligibilityCard(checked);
      const requiresRankConfirmation = question && fromMic && !acceptHistory && !rejectHistory &&
        ['exam','year','phase','code','branch','category','column','region','userRank'].some(key =>
          question[key] != null && question[key] !== historicalLookup?.[key]);
      if (requiresRankConfirmation) {
        pendingHistorical = question;
        const tokens = [question.exam?.toUpperCase(),question.year,question.phase,question.code,
          question.branch,question.category,question.column && question.column+' column',
          question.region && 'allotment region '+question.region,question.userRank && 'your rank '+question.userRank].filter(Boolean);
        catalogCard = {type:'cutoff',title:'Confirm the rank lookup',summary:'I heard: '+tokens.join(' · '),
          nextStep:'Confirm or correct the details before Aloka looks up a published rank.',
          choices:[{label:'Confirm',input:'yes'},{label:'Correct it',input:'no'}],links:[],
          reply:eligibilityConfirmSpeech};
      } else historicalLookup = question;
      profile = student.profile;
      activeCollege = null; pendingCollege = null; admissions = null; state = empty(); mbaFocus = false;
      document.body.classList.add('session-active');
      message('user', text);
      const reply = sync();
      message('aloka', reply);
      const needsText = ['age16','age17','group','upAge','upAttempts','advYear','pass'].includes(officialCheck?.field) ||
        ['college','branch'].includes(catalogCard.asks);
      $('#answer').value = '';
      $('#type-mode').open = Boolean(needsText && !officialCheck?.pending && !pendingHistorical || rejectHistory);
      status(readyStatus());
      if (!fromMic) voiceEndedAt = null;
      void speak(reply, fromMic || autoSession);
      return;
    }
    if (officialCheck || historicalLookup) catalogCard = null;
    officialCheck = null; historicalLookup = null; pendingHistorical = null;
  }
  const independentCard = lookupEducation(input);
  const currentTarget = resolveCollegeVoice(input, {previous: activeCollege, fromVoice: fromMic});
  const explicitGuide = !currentTarget ? admissionsTurn(null, input) : null;
  const freshTrack = student.relevant && !currentTarget && [
    'class12','diploma','degree','commerce','humanities','science','engineering','medical','undergraduate',
  ].includes(student.key) && (!independentCard || (independentCard.type === 'directory' && !/^region-/.test(independentCard.id)));
  const answeringBoardYear = admissions?.domain === 'jee' && student.profile.stage === 'class12' &&
    /20[0-9०-९౦-౯]{2}/u.test(input);
  const answeringMbaDegree = Boolean(state.program) && student.key === 'degree';
  const exitsGuide = !currentTarget && (
    (independentCard && ['exam','scheme'].includes(independentCard.type) && independentCard.id !== catalogCard?.id) ||
    (explicitGuide && (pendingCollege || explicitGuide.domain !== admissions?.domain)) ||
    (freshQuestion(input) && !mbaMentioned(input) && !answeringBoardYear) ||
    (freshTrack && !answeringBoardYear && !answeringMbaDegree)
  );
  const sameGuide = (admissions?.domain === 'mca' && independentCard?.id === 'nimcet' ||
      admissions?.domain === 'jee' && /^jee-/.test(independentCard?.id || '')) && !pendingCollege;
  if (student.changed || exitsGuide && !sameGuide) {
    state = empty(); catalogCard = null; admissions = null;
    pendingCollege = null; activeCollege = null; mbaFocus = false;
    if (!mbaMentioned(input)) delete student.profile.mba;
  }
  profile = student.profile;
  intakeKey = student.key;
  const confirmation = pendingCollege && collegeVoiceChoice(input, pendingCollege.result);
  if (confirmation?.action === 'accept') {
    collegeResolution = {kind: 'exact', candidates: [confirmation.candidate]};
    input = pendingCollege.input + ' ' + (confirmation.candidate.guideMention || confirmation.candidate.mention);
    pendingCollege = null;
  } else if (confirmation?.action === 'reject') {
    pendingCollege.result = {kind: 'unsupported', candidates: [], reason: 'rejected'};
  } else {
    const namedCollege = currentTarget;
    const independent = pendingCollege && !namedCollege ? lookupEducation(input) : null;
    if (namedCollege && namedCollege.kind !== 'exact') {
      pendingCollege = {result: namedCollege, input};
    } else if (namedCollege?.kind === 'exact') {
      collegeResolution = namedCollege;
      if (pendingCollege && !mbaMentioned(input) && !admissionsTurn(null, input) &&
          input.split(/\s+/u).length <= 5) {
        input = pendingCollege.input + ' ' + (namedCollege.candidates[0].guideMention || namedCollege.candidates[0].mention);
      }
      pendingCollege = null;
    } else if (independent && ['exam','scheme'].includes(independent.type)) {
      pendingCollege = null;
      activeCollege = null;
      admissions = null;
      state = empty();
    }
  }

  let previousStage = next(state);
  if (!pendingCollege) {
    const candidate = collegeResolution?.candidates[0];
    if (candidate) {
      // The exact named institute, never an earlier result, is the target of
      // this turn. Do not transfer previously checked thresholds or marks.
      if (activeCollege && activeCollege.id !== candidate.id) {
        state = empty(); admissions = null; catalogCard = null;
        previousStage = next(state);
      }
      activeCollege = candidate;
      if (!input.toLowerCase().includes((candidate.guideMention || candidate.mention).toLowerCase())) {
        input += ' ' + (candidate.guideMention || candidate.mention);
      }
    }
    const mentionsMba = mbaMentioned(input);
    const legacyInstitute = !candidate || ['josaa-228','ou-engineering'].includes(candidate.id);
    const useLegacy = legacyInstitute && (mentionsMba || mbaFocus || Boolean(state.program));
    if (!candidate && mentionsMba && !mbaFocus && !state.program) {
      catalogCard = null; activeCollege = null; admissions = null;
    }
    if (mentionsMba) mbaFocus = true;
    if (!candidate && mentionsMba && !state.program) intakeKey = 'mba';
    const updated = useLegacy ? turn(state, input) : empty();
    // Keep the degree stated while selecting an MBA campus, without inferring a campus.
    if (useLegacy && !candidate && profile.stage === 'degree' && !updated.degree) updated.degree = 'bachelor';
    // The legacy MBA parser can see a city as a hint. A city cannot silently
    // select a university now that exact entity resolution owns that decision.
    if (!candidate && updated.program !== state.program) updated.program = state.program;
    const progressingGuide = useLegacy && !catalogCard && (
      (previousStage === 'program' && state.degree && updated.program) ||
      (state.program && (updated.exam !== state.exam || updated.certificate !== state.certificate))
    );
    admissions = admissionsTurn(admissions, input);
    if (admissions) mbaFocus = false;
    if (admissions && candidate) admissions.target = candidate.guideMention || candidate.title;
    const unsupportedCourse = candidate && (
      !legacyInstitute && (mentionsMba || mbaFocus) ? 'MBA' :
      admissions?.domain === 'mca' && !['nim','tg'].includes(admissions.route) ? 'MCA' : null
    );
    if ((admissions || progressingGuide) && !unsupportedCourse) catalogCard = null;
    else {
      let card = lookupEducation(input, student.relevant && !candidate ? null : (catalogCard?.documentBase || catalogCard));
      if (candidate && card?.id !== (candidate.catalogId || candidate.id) &&
          (!useLegacy || !mentionsMba && !mbaFocus || unsupportedCourse)) card = lookupEducation(candidate.mention);
      if (candidate?.scope && card) {
        const scope = candidate.scope;
        card = {...card, title:scope.title, summary:scope.summary, nextStep:scope.nextStep,
          links:[{label:scope.label,url:scope.url}, ...card.links.filter(item=>item.url !== scope.url)]};
      }
      const verifiedCourse = unsupportedCourse === 'MBA' && verifiedMbaCard(candidate.id);
      if (verifiedCourse) {
        admissions = null;
        card = verifiedCourse;
      } else if (unsupportedCourse) {
        admissions = null;
        const links = [{label:'Official institution directory',url:'https://dashboard.aishe.gov.in/'}];
        if (candidate.scope) links.unshift({label:candidate.scope.label,url:candidate.scope.url});
        else if (card?.type === 'college' && !candidate.id.startsWith('josaa-') && card.links[0]) {
          links.unshift(card.links[0]);
        }
        card = {id:candidate.id,type:'college',title:candidate.title + ' · ' + unsupportedCourse,
          summary:'I don’t have a verified ' + unsupportedCourse + ' admission rule for this campus and year. I won’t reuse another college’s checklist.',
          nextStep:'Ask this campus’s admissions office about the exact programme and intake.',
          links, reply:unverifiedCollegeSpeech};
      }
      if (freshTrack && card?.type === 'directory' && !/^region-/.test(card.id)) card = null;
      catalogCard = extractDocuments(card, input);
      if (!candidate && catalogCard && (catalogCard.type === 'exam' || catalogCard.type === 'scheme')) {
        activeCollege = null;
        mbaFocus = false;
      }
    }
    if (admissions) { state = empty(); mbaFocus = false; }
    else if (!catalogCard) state = updated;
  }
  document.body.classList.add('session-active');
  message('user', text);
  let reply = sync();
  if (!pendingCollege && !catalogCard && !admissions && next(state) === 'marks' && previousStage === 'marks' && state.marks === null) {
    reply = labels().repeatMarks;
    audioParts = [];
  }
  const unclassifiedVoice = fromMic && !pendingCollege && !catalogCard && !admissions &&
    !state.program && intakeKey === 'unsupported';
  if (unclassifiedVoice) {
    awaitingStudyStage = nearStudyStage(input, language);
    intakeKey = awaitingStudyStage ? 'checkClass12' : 'repeatSpeech';
    reply = intakeReply(intakeKey, language);
  }
  message('aloka', reply);
  $('#answer').value = unclassifiedVoice && !awaitingStudyStage ? text : '';
  $('#type-mode').open = unclassifiedVoice && !awaitingStudyStage;
  status(readyStatus());
  if (!fromMic) voiceEndedAt = null;
  void speak(reply, fromMic || autoSession);
}

function activity(active) {
  $('#mic').setAttribute('aria-pressed', String(active));
  $('#mic-label').textContent = interfaceWords[active ? (autoSession ? 'finishTurn' : 'stop') : 'mic'];
}

function cancelRecording() {
  const session = recording;
  recording = null;
  session?.mic.cancel();
  activity(false);
}

function micFailure(error) {
  autoSession = false;
  cancelRecording();
  $('#type-mode').open = true;
  status(error?.name === 'NotAllowedError' || error?.name === 'SecurityError'
    ? 'micDenied' : error?.name === 'NotFoundError' ? 'noInput' : 'micError');
}

function startMic(automatic = false) {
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
  voiceEndedAt = null;
  stopOutput();
  if (!automatic) { primeMobileAudio(); autoSession = continuous; }
  const lang = language;
  const session = { mic: null, started: false, preview: null, previewVersion: null, ended: false };
  // No previous college bias on a new utterance. Exact names are checked against the local registry after transcription.
  const context = {};
  const early = (audio, version) => {
    if (recording !== session || session.ended || !loadedLanguages.has(lang)) return;
    // Do not queue speculative work if a previous pause in this question already occupies the engine.
    if (session.preview) return;
    session.previewVersion = version;
    session.preview = transcribeLocal(audio, lang, context).catch(() => '');
  };
  session.mic = openMic(async (audio, version, gapMs) => {
    if (recording !== session) return;
    session.ended = true;
    const detectedEndAt = gapMs == null ? null : Math.max(0, performance.now() - gapMs);
    activity(false);
    session.started = false;
    status(loadedLanguages.has(lang) ? 'transcribing' : 'speechSetup');
    try {
      let raw = session.previewVersion === version ? await session.preview : '';
      if (recording !== session) return;
      if (!raw) raw = await transcribeLocal(audio, lang, context);
      const transcript = raw.replace(/\s+/g, ' ').trim().slice(0, 280);
      let corrected = normalizeSpeechTerms(transcript, lang);
      if (lang === 'te') {
        corrected = corrected.replace(/ఎం\s*బ[ిీ]\s*ఏ/gu, 'ఎంబీఏ')
          .replace(/ఎం\s*స[ిీ]\s*ఏ/gu, 'ఎంసీఏ');
        if (/ఎన్ఐటీ|వరంగల్|ఉస్మానియా/u.test(corrected)) {
          corrected = corrected.replace(/ఎంబ[ిీ](?=\s+(?:చేయాల|చదవాల|అడ్మిషన్))/gu, 'ఎంబీఏ');
        }
      }
      if (recording !== session) return;
      recording = null;
      if (!transcript || /^\s*[[(].*[)\]]\s*$/u.test(transcript)) {
        autoSession = false;
        status('noSpeech');
        return;
      }
      // Review marks, scores and corrections rather than silently acting on a misheard number.
      const collegeCorrection = resolveCollegeVoice(corrected, {previous: activeCollege, fromVoice: true});
      if (!pendingCollege && !collegeCorrection && !admissions && state.program &&
          !freshQuestion(corrected) && !studentTurn(profile, corrected).relevant && !lookupEducation(corrected) &&
          (['marks', 'exam', 'confirm'].includes(next(state)) || /[0-9%०-९౦-౯]/u.test(transcript))) {
        $('#type-mode').open = true;
        $('#answer').value = corrected;
        status('review');
        $('#answer').focus();
      } else {
        voiceEndedAt = detectedEndAt;
        accept(corrected, transcript, true);
      }
    } catch {
      if (recording !== session) return;
      cancelRecording();
      $('#type-mode').open = true;
      autoSession = false;
      loadedLanguages.delete(lang);
      status('speechUnavailable');
    }
  }, error => { if (recording === session) micFailure(error); }, early);
  recording = session;
  activity(true);
  status('micStarting');
  void session.mic.start().then(started => {
    if (!started || recording !== session) return;
    session.started = true;
    status('listening');
    if (!loadedLanguages.has(lang)) void warmSpeech(lang).then(() => {
      loadedLanguages.add(lang);
      performance.mark('aloka-model-ready-' + lang);
    }).catch(() => {});
  }).catch(error => { if (recording === session) micFailure(error); });
}

function reset() {
  autoSession = false;
  cancelRecording();
  stopOutput();
  state = empty();
  turns = [];
  example = '';
  catalogCard = null;
  admissions = null;
  activeCollege = null;
  pendingCollege = null;
  mbaFocus = false;
  profile = {}; intakeKey = 'start'; awaitingStudyStage = null;
  officialCheck = null; historicalLookup = null; pendingHistorical = null; pendingExam = null;
  document.body.classList.remove('session-active');
  $('#answer').value = '';
  $('#dialog').replaceChildren();
  $('#type-mode').open = false;
  sync();
  audioParts = [];
  message('aloka', language ? intakeReply('start', language) : interfaceWords.chooseIntro);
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
    autoSession = false;
    cancelRecording();
    stopOutput();
    if (language && compactVoice()) { releaseCompactSpeech(); loadedLanguages.clear(); }
    language = button.dataset.lang;
    const selected = language;
    void speechAssets();
    if (micAvailable() && !loadedLanguages.has(selected) && !navigator.connection?.saveData &&
        !['slow-2g','2g'].includes(navigator.connection?.effectiveType)) {
      void warmSpeech(selected).then(() => {
        loadedLanguages.add(selected);
        performance.mark('aloka-model-ready-' + selected);
        if (language === selected && !recording && !speaking && !$('#answer').value) status(readyStatus());
      }).catch(() => {});
    }
    for (const option of document.querySelectorAll('[data-lang]')) {
      option.setAttribute('aria-pressed', String(option.dataset.lang === language));
    }
    for (const control of ['#mic', '#listen', '#answer', '#composer button', '#slow', '#keyboard', '#continuous']) {
      $(control).disabled = false;
    }
    const reply = turns.length ? sync() : example ? labels()['example_' + example] : intakeReply('start', language);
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
      const question = { study: 'How do I apply for MCA?', exams: 'JEE Main entrance exam', apply: 'National Scholarship Portal' }[example];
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
  autoSession = false;
  cancelRecording();
  $('#type-mode').open = true;
  $('#answer').focus();
});
$('#composer').addEventListener('submit', event => {
  event.preventDefault();
  accept($('#answer').value);
});
$('#mic').addEventListener('click', () => startMic());
$('#continuous').disabled = true;
$('#continuous').addEventListener('click', () => {
  continuous = !continuous;
  $('#continuous').setAttribute('aria-pressed', String(continuous));
  if (!continuous) {
    if (autoSession) cancelRecording();
    autoSession = false;
    clearTimeout(followupTimer);
    if (!speaking) status(readyStatus());
  }
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  autoSession = false;
  cancelRecording();
});
$('#listen').addEventListener('click', () => {
  cancelRecording();
  primeMobileAudio();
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
