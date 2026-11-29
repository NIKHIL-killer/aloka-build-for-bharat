import test from 'node:test';
import assert from 'node:assert/strict';
import {admissionsTurn, admissionsCard, admissionsSpeech} from '../public/admissions.js';

const turns = (...lines) => lines.reduce(admissionsTurn,null);
const card = (...lines) => admissionsCard(turns(...lines));

test('MCA NIMCET asks relevant follow-ups in order and shows archived academic result', () => {
  assert.equal(card('I want MCA admissions').asks, 'route');
  assert.equal(card('I want MCA admissions','NIT Warangal').asks, 'year');
  assert.equal(card('I want MCA admissions','NIT Warangal','2026').asks, 'purpose');
  assert.equal(card('NIMCET 2026 eligibility').asks, 'mcaDegree');
  assert.equal(card('NIMCET 2026 eligibility','BCA').asks, 'mcaMath');
  assert.equal(card('NIMCET 2026 eligibility','BCA','Yes').asks, 'mcaMarks');
  assert.equal(card('NIMCET 2026 eligibility','BCA','Yes','56%').asks, 'mcaCategory');
  assert.match(card('NIMCET 2026 eligibility','BCA','Yes','56%','SC').summary,/meet the archived marks/);
  assert.match(card('NIMCET 2026 eligibility','BCA','Yes','56%','General').summary,/below the applicable/);
  assert.match(card('NIMCET 2026 eligibility','BCA','Yes','56%','Prefer not to say').summary,/reaches the reduced/);
  assert.match(card('NIMCET 2026 eligibility','B.Com','Maths only in Class 12').summary,/does not meet/);
  assert.match(card('NIMCET 2026 eligibility','B.Tech.','6.5 out of 10').summary,/meet the archived marks/);
  assert.equal(card('NIMCET 2026 eligibility','B.Tech.','CGPA 6.5').asks, 'mcaMarks');
});

test('separate MCA document, counselling, and unknown-cycle cards', () => {
  const final = card('NIMCET 2026 final year documents');
  assert.match(final.summary,/Head of Institution|head of their institution/);
  assert.match(final.summary,/deadline is historical/);
  assert.ok(final.checklist.some(item=>item.includes('Annexure V')));
  assert.match(card('NIMCET 2026','I have not received my degree certificate').summary,/not whether/);
  assert.match(card('NIMCET 2026 counselling').summary,/previous closing rank is not a guarantee/);
  assert.match(card('NIMCET 2027 eligibility').summary,/not a brochure for this year/);
  assert.doesNotMatch(card('NIMCET 2027 eligibility').summary,/60%/);
  assert.match(card('Osmania University MCA 2026 eligibility').summary,/not verified/);
  assert.match(card('NIMCET 2026 final year documents','Counselling').summary,/previous closing rank/);
});

test('JEE Main 2027 exam window is distinct from allotment and IIT criteria', () => {
  assert.equal(card('JEE').asks,'route');
  assert.equal(card('What is JEE?').asks,'route');
  assert.equal(card('Can I apply for JEE Main 2027?').asks,'jeeBoard');
  const stage = turns('Can I apply for JEE Main 2027?', 'Passed Class 12 in 2026');
  assert.equal(stage.year,2027);
  assert.equal(stage.boardYear,2026);
  assert.match(admissionsCard(stage).reply.en,/fits the JEE Main exam window/);
  assert.match(card('Can I apply for JEE Main 2027?','Passed Class 12 in 2024').reply.en,/does not fit/);
  assert.match(card('Can I apply for JEE Main 2027?','Appearing for Class 12 in 2027').reply.en,/fits the JEE Main exam window/);
  assert.match(card('JEE Main 2027 exam application').checklist.join(' '),/Class 10/);
  assert.match(card('JEE Main 2027 counselling').summary,/75%/);
  assert.match(card('JEE Advanced 2027 eligibility').summary,/shortlisting and checks age/);
  assert.match(card('JEE Advanced 2027 counselling').summary,/did not yet publish/);
  assert.doesNotMatch(card('JEE Advanced 2026 counselling').summary,/2027/);
  assert.match(card('JEE Main 2029 eligibility').summary,/don’t have a verified JEE bulletin/);
});

test('guided inputs support Hindi and Telugu, and defer MBA and other catalog topics', () => {
  const telugu = card('నాకు ఎంసీఏలో అడ్మిషన్ కావాలి','వరంగల్ ఎన్ ఐ టీ','౨౦౨౬','అర్హత','బీటెక్','౬౫ శాతం');
  assert.match(telugu.summary,/65%/);
  assert.match(telugu.reply.te,/సీటు ఖాయం కాదు/);
  const hindi = card('नीट नहीं। जेईई मेन २०२७ की पात्रता','बारहवीं २०२६ में पास हुआ');
  assert.equal(hindi.asks,null);
  assert.match(hindi.reply.hi,/सीट की पात्रता तय नहीं/);
  assert.equal(admissionsTurn(null,'NIT Warangal MBA admission'),null);
  assert.equal(admissionsTurn(null,'What is JEE Main?'),null);
  assert.equal(admissionsTurn(turns('NIMCET 2026 eligibility'),'Pragati scholarship'),null);
  assert.ok(admissionsSpeech().every(item=>['en','te','hi'].includes(item.locale)&&item.text));
});
