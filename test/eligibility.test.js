import assert from 'node:assert/strict';
import test from 'node:test';
import {eligibilityTurn,eligibilityCard,eligibilitySpeech} from '../public/eligibility.js';
import {examRules} from '../public/official-exams.js';
const turn=(state,text,opts)=>eligibilityTurn(state,text,opts);
const sequence=(...texts)=>texts.reduce((state,t)=>turn(state,t),null);
const yesVoice={fromVoice:true};
const text=s=>eligibilityCard(s).summary;
test('JEE appearance is not a 75 percent requirement; no hardcoded board marks', () => {
  const s=sequence('Can I sit JEE Main 2027?');
  assert.equal(s.field,'pass');
  assert.equal(turn(s,'Passed 2026').mode,'yes');
  assert.equal(turn(s,'Passed 2024').mode,'no');
  assert.equal(turn(s,'Appearing 2026').mode,'no');
  assert.equal(turn(s,'Appearing 2027').mode,'yes');
  assert.equal(turn(s,'2026').field,'pass');
  assert.match(text(sequence('JEE Main admission rules')),/separate Class XII aggregate/);
});
test('unrecognized year does not borrow a neighbouring cycle', () => {
  assert.equal(sequence('Can I sit AP EAMCET 2027?').mode,'unavailable');
  assert.equal(sequence('What is TG EAMCET 2027 eligibility?').mode,'unavailable');
  assert.equal(sequence('JEE Main 2028 cutoff').mode,'unavailable');
  assert.equal(sequence('JEE Main 2026 cutoff').mode,'history');
  assert.equal(sequence('UPSC CSE 2025 cutoff SC').mode,'history');
  assert.match(eligibilityCard(sequence('UPSC CSE 2025 cutoff SC')).checklist[0],/84\.00/);
  assert.equal(sequence('Can I take CUET UG?').mode,'year');
});
test('state recognition is not the central OBC-NCL decision', () => {
  assert.equal(sequence('What is EAMCET eligibility?').mode,'chooseExam');
  assert.equal(sequence('What is EAMCET eligibility?','AP EAPCET').exam,'ap');
  assert.equal(sequence('Can I sit UPSC 2026?', 'yes', 'yes', 'BC-D').mode,'review');
  assert.match(text(sequence('Can I sit UPSC 2026?', 'yes','yes','BC-D')),/does not establish Central/);
  assert.equal(sequence('UPSC 2026 eligibility for me?').mode,'check');
  assert.equal(sequence('JEE Main BC-B cutoff').mode,'category');
  assert.ok(eligibilityCard(sequence('JEE Main BC-B cutoff')).links.some(l=>l.url.includes('ncbc.nic.in')));
  assert.match(text(sequence('What are caste categories?')),/not a caste/);
});
test('TG exam appearance and regular counselling are different checks', () => {
  assert.equal(sequence('Can I write TG EAPCET 2026?').field,'apStudy');
  assert.equal(sequence('Am I eligible for TG EAPCET 2026?').mode,'stage');
  assert.equal(sequence('Am I eligible for TG EAPCET 2026?', 'Counselling eligibility').field,'score');
  const base=sequence('Am I eligible for TG EAPCET 2026 counselling?', 'yes','yes','yes');
  assert.equal(base.field,'stateCat');
  const bc=turn(base,'BC-B');
  assert.equal(turn(bc,'42 percent').field,'age16');
  assert.equal(turn(bc,'overall 42 percent').field,'group');
  assert.equal(turn(turn(turn(bc,'42 percent'),'18'),'yes').mode,'yes');
  assert.equal(turn(turn(turn(turn(base,'OC'),'42 percent'),'18'),'yes').mode,'no');
  assert.match(text(sequence('TG EAPCET qualifying marks')),/40 of 160/);
  assert.match(text(sequence('AP EAPCET qualifying marks')),/75% normalized/);
  assert.match(text(sequence('AP EAPCET 2026 BC-D, do I qualify with 39 out of 160?')), /would not be met/);
  assert.match(text(sequence('AP EAPCET 2026 SC, do I qualify with 39 out of 160?')), /no minimum|does not set a minimum/);
  assert.match(text(sequence('I have a BC-D certificate. Can I use OBC-NCL in JEE Main?')), /Central List OBC-NCL/);
});
test('voice facts need readback before they change the check', () => {
  let s=sequence('क्या मैं जेईई मेन 2027 की परीक्षा दे सकता हूँ?');
  assert.equal(s.field,'pass');
  s=turn(s,'पास २०२६',yesVoice);
  assert.equal(s.pending.value.year,2026);
  assert.deepEqual(s.facts,{});
  s=turn(s,'नहीं',yesVoice);
  assert.equal(s.pending,null);
  s=turn(s,'పాస్ ౨౦౨౬',yesVoice);
  assert.equal(turn(s,'అవును',yesVoice).mode,'yes');
  assert.equal(turn(s,'Next student'),null);
});
test('AP, West Bengal, UPSC and CUET ask different questions', () => {
  const ap=sequence('Can I sit AP EAPCET 2026?', 'PCM','yes','yes','17','BC-D','42%');
  assert.equal(ap.mode,'yes');
  assert.equal(sequence('Can I sit AP EAPCET 2026?', 'no PCM').mode,'review');
  assert.equal(sequence('Can I sit WB JEE 2026?', 'yes','yes','16').mode,'no');
  assert.equal(sequence('Can I sit UPSC 2026?', 'yes','yes','ST','35','10','yes').mode,'yes');
  assert.equal(sequence('Can I sit UPSC 2026?', 'yes','yes','OBC-NCL','34','9','yes').mode,'no');
  assert.equal(sequence('Can I sit CUET UG 2026?','yes').mode,'yes');
  assert.match(text(sequence('CUET UG university admission')),/programme mapping/);
  assert.equal(sequence('AP ECET 2026 qualifying marks').exam,'apecet');
});
test('application, counselling, seats and unknown documents stay scoped', () => {
  const s=sequence('JEE Main documents');
  assert.equal(s.mode,'docs');
  assert.match(text(turn(s,'Exam day')),/exam/);
  assert.match(eligibilityCard(turn(s,'Exam day')).checklist.join(' '), /admit card/);
  assert.match(eligibilityCard(sequence('TG EAPCET counselling documents')).checklist[0], /rank card/);
  assert.match(eligibilityCard(sequence('How do I apply for JEE Main 2027?')).checklist[0], /Live photograph/);
  assert.equal(turn(sequence('Can I sit JEE Main 2027?'),'What scholarships can I apply for?'),null);
  for (const e of Object.values(examRules)) for (const l of e.sources) assert.match(l.url,/^https:\/\//);
  const speech=eligibilitySpeech();
  for (const language of ['en','te','hi']) assert.ok(speech.filter(s=>s.locale===language).length>=30);
});

test('actual Telugu screenshot transcript returns TG application documents and spoken particulars', () => {
  const shot='నేను తెలంగాణ ఎబ్సెట్ ఎగ్జామ్ పద్దం అనుకుంటున్నాను నాకు కావాల్సిన డాక్యుమెంట్స్ ఏంటో చెప్పవా';
  const s=turn(null,shot,{fromVoice:true});
  assert.equal(s.exam,'tg');
  assert.equal(s.docStage,'application');
  const card=eligibilityCard(s);
  assert.match(card.reply.te,/ఇంటర్ హాల్ టికెట్/);
  assert.match(card.summary,/Intermediate hall ticket/);
  assert.match(eligibilityCard(turn(s,'పరీక్ష రోజు ఏం తీసుకెళ్లాలి?')).reply.te,/బాల్‌పాయింట్/);
  assert.match(eligibilityCard(turn(s,'counselling')).reply.te,/ఆధార్/);
  assert.match(eligibilityCard(sequence('జేఈఈ మెయిన్ డాక్యుమెంట్స్ ఏవి?')).reply.te,/లైవ్ ఫోటో/);
  assert.match(eligibilityCard(sequence('జిఇ మెయిన్ అప్లికేషన్ కి ఏ పత్రాలు కావాలి')).reply.te,/లైవ్ ఫోటో/);
  assert.match(eligibilityCard(sequence('JEE Main documents')).summary,/Class 10 marksheet/);
  assert.match(eligibilityCard(sequence('TG EAPCET exam day documents')).checklist.join(' '),/left thumb impression/);
  assert.equal(turn(null,'తెలంగాణ పాలీసెట్ డాక్యుమెంట్స్ కావాలి'),null);
});

test('clarifying the exam preserves the requested document stage and year', () => {
  assert.equal(sequence('EAMCET counselling documents','Telangana').docStage,'counselling');
  assert.equal(sequence('ఎంసెట్ కౌన్సెలింగ్ కి ఏ సర్టిఫికెట్లు కావాలి','TG EAPCET').docStage,'counselling');
  assert.equal(sequence('EAMCET 2029 exam day documents','Telangana').mode,'unavailable');
});
