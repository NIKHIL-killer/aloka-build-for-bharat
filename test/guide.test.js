import test from 'node:test';
import assert from 'node:assert/strict';
import { empty, next, normalize, turn, decide } from '../public/guide.js';

const flow = (...inputs) => inputs.reduce(turn, empty());
const nit = 'I completed B.Tech. I want the NIT Warangal MBA in 2026.';
const ou = 'I studied B.Tech and want the Osmania Day MBA in 2026.';
const missing = 'My final degree certificate has not arrived.';
const caseAt = (marks, category = 'general') => flow(nit, category, marks, 'CAT', missing);

test('Telugu actual-script utterances are parsed and require confirmation', () => {
  let state = flow('నేను బీటెక్ పూర్తి చేశాను. వరంగల్ ఎన్‌ఐటీలో ఎంబీఏ చేయాలి.',
    'జనరల్', 'నాకు యాభై తొమ్మిది శాతం వచ్చింది.', 'క్యాట్ స్కోర్ ఉంది', 'నా డిగ్రీ సర్టిఫికెట్ ఇంకా రాలేదు.');
  assert.equal(next(state), 'confirm');
  assert.equal(state.certificate, 'missing');
  assert.equal(state.marks, 59);
  assert.equal(decide(state), null);
  state = turn(state, 'కాదు, అరవై తొమ్మిది శాతం.');
  assert.equal(state.marks, 69);
  assert.equal(next(state), 'confirm');
  state = turn(state, 'అవును');
  assert.equal(decide(state).kind, 'pass');
  assert.equal(decide(state).threshold, 60);
});

test('an initial 59% and corrected 69% give different threshold decisions', () => {
  const initial = turn(caseAt('59%'), 'correct');
  assert.equal(decide(initial).kind, 'below');
  const correction = turn(initial, 'Actually 69 percent');
  assert.equal(decide(correction), null);
  assert.equal(decide(turn(correction, 'yes')).kind, 'pass');
});

test('future cycle never inherits archived rules', () => {
  for (const sample of ['NIT Warangal MBA 2027', 'एनआईटी वारंगल २०२७', 'ఎన్ ఐ టీ వరంగల్ ౨౦౨౭']) {
    const state = flow(sample);
    assert.equal(next(state), 'coverage');
    assert.equal(decide(state).kind, 'unknown');
  }
});

test('Hindi, Telugu, and English digits normalize', () => {
  assert.equal(normalize('  ౬౯% ६०%  '), '69% 60%');
  assert.equal(decide(flow(nit, 'जनरल', 'उनहत्तर प्रतिशत', 'कैट स्कोर', 'डिग्री प्रमाणपत्र अभी नहीं', 'हाँ')).kind, 'pass');
});

test('the local BC reduction does not apply at NIT Warangal', () => {
  assert.equal(decide(turn(caseAt('59%', 'BC'), 'yes')).threshold, 60);
  assert.equal(decide(flow(ou, 'BC', '47%', 'TG ICET', missing, 'yes')).threshold, 45);
});

test('SC/ST threshold stays distinct and category can be withheld', () => {
  assert.equal(decide(turn(caseAt('55%', 'SC'), 'yes')).kind, 'pass');
  assert.equal(decide(turn(caseAt('69%', 'prefer not'), 'yes')).kind, 'unknown');
});

test('document claims are scoped to the programme', () => {
  assert.equal(decide(turn(caseAt('69%'), 'yes')).certificateVerified, true);
  assert.equal(decide(flow(ou, 'general', '65%', 'TG ICET', missing, 'yes')).certificateVerified, false);
  assert.equal(next(flow('Osmania evening MBA')), 'coverage');
});

test('marks alone do not report an accepted exam', () => {
  const state = flow(nit, 'general', '69%', 'not yet', missing, 'yes');
  assert.equal(decide(state).kind, 'exam');
  assert.equal(decide(flow(nit, 'general', '69%', 'TG ICET', missing, 'yes')).kind, 'exam');
});

test('degree negative and CGPA ambiguity do not become positive facts', () => {
  assert.equal(turn(empty(), 'No bachelor’s degree, only diploma').degree, 'other');
  assert.equal(flow(nit, 'general', '8.9 CGPA').marks, null);
  assert.equal(flow(nit, 'general', '102%').marks, null);
  assert.equal(flow(nit, 'general', '59.99%').marks, 59.99);
});

test('missing certificate in a separate clause does not erase the entrance score', () => {
  const state = flow(nit, 'general', '69%', 'I have my CAT score. My final degree certificate has not arrived.');
  assert.equal(state.exam, 'CAT');
  assert.equal(state.certificate, 'missing');
});

test('switching institution clears the entrance exam instead of reusing the prior route', () => {
  const state = turn(caseAt('69%'), 'Osmania day MBA');
  assert.equal(state.exam, null);
  assert.equal(state.program, 'ou');
});

test('65 not 60 retains only the asserted number in the correction', () => {
  let data = [ 'NIT Warangal MBA 2026', 'B.Tech', 'general', '60%', 'CAT', 'No certificate' ].reduce(turn, empty());
  assert.equal(turn(data, '65, not 60').marks, 65);
  assert.equal(turn(data, '65, 60 కాదు').marks, 65);
  assert.equal(turn(data, 'साठ नहीं, पैंसठ प्रतिशत').marks, 65);
});

test('Osmania missing-certificate question skips irrelevant marks and eligibility questions', () => {
  const data = ['I finished B.Tech and want an MBA', 'Osmania University 2026',
    'My degree certificate has not arrived. Can I apply?'].reduce(turn, empty());
  assert.equal(next(data), 'documents');
  assert.equal(data.year, 2026);
  assert.equal(data.marks, null);
});
