import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogCounts, catalogSpeech, lookupEducation } from '../public/catalog.js';
import { josaaInstitutes } from '../public/josaa-2026.js';

test('entire official 2026 JoSAA directory is individually searchable by institute code', () => {
  assert.equal(catalogCounts.institutes, 138);
  assert.equal(new Set(josaaInstitutes.map(([code]) => code)).size, 138);
  assert.ok(catalogCounts.curated >= 50);
  for (const [code, name] of josaaInstitutes) {
    const card = lookupEducation('institute code ' + code);
    assert.equal(card.title, name);
    assert.match(card.links[0].url, new RegExp('instcd=' + code + '$'));
    assert.match(card.summary, /2026–27/);
  }
});

test('supports English, Hindi and Telugu questions, distinguishing routes', () => {
  assert.equal(lookupEducation('What is JEE Advanced?').id, 'jee-advanced');
  assert.equal(lookupEducation('GE meme').id, 'jee-main');
  assert.equal(lookupEducation('J.E.K.Mankili apply कैसे करें?').id, 'jee-main');
  assert.equal(lookupEducation('जे ई ई मेन के लिए कैसे अप्लाई करूं?').id, 'jee-main');
  assert.equal(lookupEducation('The GE meme went viral'), null);
  assert.equal(lookupEducation('What is the AICTE Pragati Scholarship?').id, 'pragati');
  assert.equal(lookupEducation('जेईई मेन के लिए कब अप्लाई करूँ?').id, 'jee-main');
  assert.equal(lookupEducation('తెలంగాణ ఎంసెట్ ఎలా అప్లై చేయాలి?').id, 'tg-eapcet');
  assert.equal(lookupEducation('ఏపీ ఈఏపీసెట్ ఎలా అప్లై చేయాలి?').id, 'ap-eapcet');
  assert.equal(lookupEducation('What is EAMCET?').id, 'eapcet-clarify');
  assert.equal(lookupEducation('What exams exist for engineering?').id, 'exams-overview');
  assert.equal(lookupEducation('Where should I apply for engineering entrance?').id, 'exams-overview');
  assert.equal(lookupEducation('How do I apply for NIT Warangal BTech?').id, 'josaa-228');
  assert.equal(lookupEducation('IIT Bombay admission').id, 'josaa-102');
  assert.equal(lookupEducation('How do I join IIIT Hyderabad?').id, 'ugee');
  assert.equal(lookupEducation('मैं प्रगति छात्रवृत्ति के लिए आवेदन कैसे करूँ?').id, 'pragati');
  assert.equal(lookupEducation('ఈపాస్ ఫీజు ఎలా వస్తుంది?').id, 'epass');
  assert.equal(lookupEducation('engineering colleges in Telangana').id, 'region-telangana');
  assert.equal(lookupEducation('తెలంగాణలో ఇంజనీరింగ్ కాలేజీలు ఏవి').id, 'region-telangana');
  assert.equal(lookupEducation("What's Colourships Can I Apply for?").id, 'nsp');
  assert.equal(lookupEducation('Jee ki men kili, How to apply?').id, 'jee-main');
});

test('guided MBA is preserved, unsupported details are routed without guesses', () => {
  assert.equal(lookupEducation('I finished BTech and want an MBA'), null);
  assert.equal(lookupEducation('I want to study MBA at NIT Warangal'), null);
  assert.equal(lookupEducation('నాకు వరంగల్ ఎన్ ఐ టీ లో ఎంబీఏ చేయాలి'), null);
  assert.equal(lookupEducation('hello'), null);
  assert.match(lookupEducation('When is the last date for Pragati?').nextStep, /don’t have a verified date/);
  const college = lookupEducation('NIT Warangal');
  const rank = lookupEducation('What is the cutoff?', college);
  assert.equal(rank.id, college.id);
  assert.match(rank.nextStep, /does not predict/);
  assert.equal(rank.links.length, 3);
  assert.match(lookupEducation('Polaris University admission').summary, /couldn’t match the exam name/);
});

test('source links use HTTPS and all speech templates cover the three UI languages', () => {
  for (const line of ['JEE Main','Pragati','KCET', 'NIT Warangal','Engineering Colleges', 'How can I apply to this university?']) {
    const card = lookupEducation(line);
    assert.ok(card.summary && card.nextStep);
    if (card.id === 'education-fallback') assert.equal(card.links.length, 0);
    else assert.ok(card.links.length > 0);
    assert.ok(card.links.every(link => new URL(link.url).protocol === 'https:'));
    assert.deepEqual(Object.keys(card.reply), ['en','te','hi']);
  }
  assert.equal(catalogSpeech().length, 42);
  assert.match(lookupEducation('Pragati').reply.te, /ప్రగతి/);
  assert.match(lookupEducation('TG EAPCET').reply.en, /both are on your card/);
  assert.match(catalogSpeech().find(row => row.locale === 'te').text, /[\u0c00-\u0c7f]/);
});
