export const providers = {
  nitw: {
    name: 'NIT Warangal',
    requirements: 'https://beta.nitw.ac.in/admissions/mba/',
    verification: 'https://admissions.nitw.ac.in/postcontent/81ea1d9c405c40d7903a67c29c89f467',
    exams: ['CAT', 'MAT', 'GMAT'],
    standard: 60,
    reduced: 55,
  },
  ou: {
    name: 'Osmania University · Day MBA',
    requirements: 'https://tgicet.nic.in/default.aspx',
    verification: 'https://admissions.osmania.ac.in/Home.aspx',
    exams: ['TG ICET'],
    standard: 50,
    reduced: 45,
  },
};

export const cycle = 2026;
export const empty = () => ({
  program: null, year: cycle, degree: null, marks: null,
  category: null, exam: null, certificate: null, confirmed: false, intent: null,
});

const digits = ['౦౧౨౩౪౫౬౭౮౯', '०१२३४५६७८९'];
const wordMarks = new Map(Object.entries({
  'fifty nine': 59, 'sixty nine': 69, 'forty nine': 49, 'sixty five': 65,
  'fifty': 50, 'fifty five': 55, 'sixty': 60, 'seventy': 70, 'sixty eight': 68,
  'fifty eight': 58, 'fifty six': 56, 'sixty six': 66, 'sixty seven': 67,
  'sixty two': 62, 'sixty three': 63, 'sixty four': 64, 'seventy two': 72,
  'యాభై తొమ్మిది': 59, 'అరవై తొమ్మిది': 69, 'నలభై తొమ్మిది': 49,
  'అరవై ఐదు': 65, 'అరవై ఎనిమిది': 68, 'అరవై ఏడు': 67, 'అరవై ఆరు': 66,
  'అరవై నాలుగు': 64, 'అరవై మూడు': 63, 'అరవై రెండు': 62, 'అరవై': 60,
  'యాభై ఐదు': 55, 'యాభై ఎనిమిది': 58, 'యాభై': 50, 'డెబ్బై రెండు': 72,
  'డెబ్బై': 70, 'తొంభై': 90, 'उनसठ': 59, 'उनहत्तर': 69, 'उनचास': 49,
  'पैंसठ': 65, 'अड़सठ': 68, 'अट्ठावन': 58, 'साठ': 60, 'पचपन': 55,
  'पचास': 50, 'सत्तर': 70, 'बहत्तर': 72,
}));

export function normalize(text) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/[౦-౯०-९]/gu, character => {
      for (const group of digits) {
        const index = group.indexOf(character);
        if (index >= 0) return String(index);
      }
      return character;
    })
    .replace(/[‐‑–—-]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function lastMarks(text, allowBare) {
  const sample = normalize(text).replace(/\b20\d{2}(?:\/\d{2,4})?\b/g, ' ');
  const cues = /%|percent|percentage|marks|శాతం|మార్కులు|प्रतिशत|फ़ीसदी|फीसदी|अंक/u;
  if (!allowBare && !cues.test(sample)) return null;
  if (/(?:cgpa|gpa|సీజీపీఏ|सीजीपीए)/u.test(sample) && !/%|percent|శాతం|प्रतिशत/u.test(sample)) return null;
  const choices = [];
  for (const match of sample.matchAll(/(?<![\d.])\d{1,3}(?:\.\d{1,2})?(?![\d.])/g)) {
    choices.push({ at: match.index, value: Number(match[0]) });
  }
  for (const [phrase, value] of wordMarks) {
    const at = sample.lastIndexOf(phrase);
    if (at < 0) continue;
    const before = sample[at - 1] || ' ';
    const after = sample[at + phrase.length] || ' ';
    if (/[\p{L}\p{M}]/u.test(before) || /[\p{L}\p{M}]/u.test(after)) continue;
    choices.push({ at, value, length: phrase.length });
  }
  const collapsed = choices.sort((a, b) => a.at - b.at || (b.length || 0) - (a.length || 0))
    .filter((choice, i, all) => i === 0 || choice.at !== all[i - 1].at);
  const negated = /(?:\bnot|\bनहीं|नहीं|కాదు)\s*$/u;
  if (new Set(collapsed.map(choice => choice.value)).size > 1 && !/\b(?:not|actually|sorry|correction|rather)\b|కాదు|కరెక్షన్|నిజానికి|नहीं|असल|सुधार/u.test(sample)) return null;
  const allowed = collapsed.filter((choice, i) => !negated.test(sample.slice(collapsed[i - 1]?.at ?? 0, choice.at)));
  let value = allowed.at(-1)?.value;
  if (allowed.length > 1 && /(?:కాదు|नहीं)[.!। ]*$/u.test(sample)) value = allowed.at(-2).value;
  return value >= 0 && value <= 100 ? value : null;
}

export function next(state) {
  if (!state.program) return 'program';
  if (state.year !== cycle || !providers[state.program]) return 'coverage';
  if (state.intent === 'documents' && state.certificate) return 'documents';
  for (const name of ['degree', 'category', 'marks', 'exam', 'certificate']) {
    if (state[name] === null) return name;
  }
  return state.confirmed ? 'done' : 'confirm';
}

function pickProgram(text) {
  if (/osmania|ousmania|ఉస్మానియా|ఓస్మానియా|उस्मानिया|ओस्मानिया/u.test(text)) {
    return /evening|part time|సాయంత్రం|इवनिंग/u.test(text) ? 'unsupported' : 'ou';
  }
  if (/warangal|వరంగల్|वारंगल|वरंगल|\bn\s*i\s*t\b|ఎన్\s*ఐ\s*టీ/u.test(text)) return 'nitw';
  if (/other college|another college|different college|ఇంకో కాలేజ్|दूसरा कॉलेज/u.test(text)) return 'unsupported';
  return null;
}

function isYes(text) {
  return /^(?:yes|correct|confirm|right|అవును|సరే|కరెక్ట్|हाँ|हां|सही|ठीक)(?:[.!。， ]|$)/u.test(text);
}

export function turn(state, raw) {
  const text = normalize(raw);
  const data = { ...state };
  const stage = next(state);
  const set = (key, value) => {
    if (value !== null && value !== data[key]) {
      data[key] = value;
      data.confirmed = false;
    }
  };
  const program = pickProgram(text);
  const years = [...text.matchAll(/(?<!\d)20\d\d(?!\d)/g)];
  if (years.length) set('year', Number(years.at(-1)[0]));
  if (program) {
    set('program', program);
    if (state.program && program !== state.program) data.exam = null;
  }
  if (/only diploma|no (?:bachelor(?:’s|'s)? )?degree|just diploma|డిప్లొమా మాత్రమే|केवल डिप्लोमा/u.test(text)) {
    set('degree', 'other');
  } else if (/b[. ]?\s*(?:tech|e\b)|bsc|bcom|bachelor|graduate|బీ\s*టెక్|గ్రాడ్యుయేట్|బ్యాచిలర్|बी\s*टेक|स्नातक/u.test(text)) {
    set('degree', 'bachelor');
  }
  if (/\b(?:general|unreserved|open|oc|ews|obc(?: ncl)?)\b|జనరల్|యు\s*ఆర్|जनरल|सामान्य/u.test(text)
      && !/\bobc\b/u.test(text)) set('category', 'general');
  if (/\b(?:obc|bc)\b|బీసీ|बीसी/u.test(text)) set('category', 'bc');
  if (/\b(?:sc|st)\b|ఎస్సీ|ఎస్టీ|एससी|एसटी/u.test(text)) set('category', 'scst');
  if (/\bpwd\b|పీడబ్ల్యూడీ|पीडब्ल्यूडी/u.test(text)) set('category', 'pwd');
  if (/prefer not|rather not|చెప్పను|नहीं बताना/u.test(text)) set('category', 'unknown');
  const marks = lastMarks(text, stage === 'marks' || stage === 'confirm' || stage === 'done');
  if (marks !== null) set('marks', marks);
  const negativePattern = /\b(?:no|not|without|don't|haven't|pending|none|missing|waiting|yet)\b|లేదు|రాలేదు|లేవు|नहीं|नही|अभी तक|लंबित/u;
  const negative = negativePattern.test(text);
  const examClause = text.split(/[.!?;,।]/u).find(part => /\b(?:cat|mat|gmat|icet)\b|క్యాట్|కాట్|కేట్|మ్యాట్|జీమ్యాట్|ఐసెట్|ఐ\s*సెట్|कैट|मैट|जीमैट|आईसेट/u.test(part)) || text;
  if (/\b(?:cat|mat|gmat|icet)\b|క్యాట్|కాట్|కేట్|మ్యాట్|జీమ్యాట్|ఐసెట్|ఐ\s*సెట్|कैट|मैट|जीमैट|आईसेट/u.test(text)) {
    let exam = 'CAT';
    if (/\bicet\b|ఐసెట్|ఐ\s*సెట్|आईसेट/u.test(text)) exam = 'TG ICET';
    else if (/\bgmat\b|జీమ్యాట్|जीमैट/u.test(text)) exam = 'GMAT';
    else if (/\bmat\b|మ్యాట్|मैट/u.test(text)) exam = 'MAT';
    if (stage === 'exam' || /(?:valid|score|passed|took|wrote|card|qualified)|స్కోరు|స్కోర్|రాశాను|स्कोर|दिया/u.test(text)) {
      set('exam', negativePattern.test(examClause) ? 'none' : exam);
    }
  } else if (stage === 'exam' && negative) set('exam', 'none');
  if (/certificate|provisional|సర్టిఫికెట్|సర్టిఫికేట్|ప్రొవిజనల్|प्रमाणपत्र|सर्टिफिकेट|प्रोविजनल/u.test(text) || /डिग्री (?:अभी )?नहीं आई/u.test(text)) {
    const provisional = /provisional|ప్రొవిజనల్|प्रोविजनल/u.test(text);
    const finalMissing = /(?:final|degree|ఫైనల్|డిగ్రీ|अंतिम|डिग्री)/u.test(text) && negative;
    const positiveProvisional = provisional && /(?:have|got|available|ఉంది|ఉన్నది|मिला|मेरे पास|है)/u.test(text);
    if (finalMissing) set('certificate', positiveProvisional ? 'provisional' : 'missing');
    else if (provisional && !negative) set('certificate', 'provisional');
    else if (negative) set('certificate', 'missing');
    else if (stage === 'certificate' || /(?:final|degree|ఫైనల్|డిగ్రీ|अंतिम|डिग्री)/u.test(text)) set('certificate', 'final');
  } else if (stage === 'certificate' && negative) set('certificate', 'missing');
  if (data.certificate && stage !== 'certificate'
    && /can i|can we|apply|what should|అప్లై|దరఖాస్తు|చేయొచ్చా|क्या|अप्लाई|आवेदन/u.test(text)
    && /certificate|సర్టిఫికెట్|సర్టిఫికేట్|प्रमाणपत्र|सर्टिफिकेट|डिग्री/u.test(text)) {
    data.intent = 'documents';
  } else if (stage === 'documents' && /marks|eligib|percent|శాతం|మార్కులు|प्रतिशत|पात्र/u.test(text)) {
    data.intent = null;
  }
  if (stage === 'confirm' && next(data) === 'confirm' && isYes(text)
      && Object.keys(data).every(key => key === 'confirmed' || data[key] === state[key])) {
    data.confirmed = true;
  }
  return data;
}

export function decide(state) {
  const provider = providers[state.program];
  if (!provider || state.year !== cycle) return { kind: 'unknown' };
  if (next(state) !== 'done') return null;
  if (state.degree !== 'bachelor' || state.category === 'unknown' ||
      (state.program === 'ou' && state.category === 'pwd')) {
    return { kind: 'unknown', provider };
  }
  const reduced = state.category === 'scst' ||
    (state.program === 'nitw' ? state.category === 'pwd' : state.category === 'bc');
  const threshold = reduced ? provider.reduced : provider.standard;
  const passed = state.marks >= threshold;
  const examMatches = provider.exams.includes(state.exam);
  return {
    kind: passed ? (examMatches ? 'pass' : 'exam') : 'below',
    threshold, passed, examMatches, provider,
    certificateVerified: state.program === 'nitw',
  };
}
