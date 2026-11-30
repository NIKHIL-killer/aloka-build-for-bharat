import test from 'node:test';
import assert from 'node:assert/strict';
import {studentTurn, intakeReply, newStudent, freshQuestion, nearStudyStage, confirmsStudyStage} from '../public/student-intake.js';

test('new sessions contain no campus suggestion in all reply languages', () => {
  for (const lang of ['en','hi','te']) {
    for (const key of ['start','mba','class12','switchStudent']) {
      const line = intakeReply(key,lang);
      assert.doesNotMatch(line, /Warangal|Osmania|వరంగల్|ఉస్మానియా|वारंगल|उस्मानिया/iu);
    }
  }
});

test('Class 12 in English, Telugu and Hindi produces the school-stage question', () => {
  for (const raw of ['I am in Class 12','I am in class twelve','मैं १२वीं कक्षा में पढ़ता हूँ','నేను ఇంటర్ చదువుతున్నాను','मैं बारहवीं में पढ़ता हूँ']) {
    assert.equal(studentTurn({},raw).key,'class12');
  }
});

test('Class 12 intake adapts with the subject and forwards a state answer only for the indicated route', () => {
  const started = studentTurn({},'I am in Class 12');
  const science = studentTurn(started.profile,'PCM');
  assert.equal(science.key,'science');
  const engineering = studentTurn(science.profile,'I want to study engineering');
  assert.equal(engineering.key,'engineering');
  assert.equal(studentTurn(engineering.profile,'Telangana').routed,'tg EAPCET');
  const commerce = studentTurn(started.profile,'Commerce');
  assert.equal(commerce.key,'commerce');
  assert.equal(studentTurn(commerce.profile,'Telangana').routed,null);
});

test('a different student clears study facts and will not reuse an earlier campus route', () => {
  const old = {stage:'class12',subjects:'science',interest:'engineering',mba:true};
  const next = studentTurn(old,'Next student: I completed my diploma');
  assert.deepEqual(next.profile,{stage:'diploma'});
  assert.equal(next.key,'diploma');
  assert.equal(studentTurn(next.profile,'Andhra Pradesh').routed,'ap ECET');
  assert.equal(newStudent('I have 12 students'),false);
  assert.equal(studentTurn({},'I have 12 students').profile.stage,undefined);
});

test('a self-contained new question must not be confused with a contextual follow-up', () => {
  assert.ok(freshQuestion('Tell me about quantum gravity'));
  assert.ok(freshQuestion('New question about exam applications'));
  assert.equal(freshQuestion('Tell me about the fees'),false);
  assert.equal(freshQuestion('Documents?'),false);
});

test('ambiguous Telugu home or intermediate speech requires a confirmation', () => {
  const raw = 'న ఇంట చదువున్నాను';
  assert.equal(studentTurn({},raw).profile.stage,undefined);
  assert.equal(nearStudyStage(raw,'te'),'class12');
  assert.ok(confirmsStudyStage('అవునండి.'));
  assert.equal(confirmsStudyStage('కాదు'),false);
  assert.equal(confirmsStudyStage('Yes, but I am in college'),false);
});

test('natural Telugu and Hindi state answers and diploma introductions route correctly', () => {
  const class12 = {stage:'class12',interest:'engineering'};
  for (const raw of ['I am from Telangana','నేను తెలంగాణ నుంచి వచ్చాను','मैं तेलंगाना से हूँ']) {
    assert.equal(studentTurn(class12,raw).routed,'tg EAPCET');
  }
  for (const raw of ['मैं डिप्लोमा कर रहा हूँ','నేను డిప్లొమా పూర్తి చేశాను']) {
    const result = studentTurn({},raw);
    assert.equal(result.profile.stage,'diploma');
    assert.equal(result.key,'diploma');
  }
  assert.equal(studentTurn(class12,'What is the Telangana deadline?').routed,null);
});
