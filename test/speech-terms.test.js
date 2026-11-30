import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSpeechTerms } from '../public/speech-terms.js';
import { resolveCollegeVoice } from '../public/college-voice.js';

test('keeps clear, observed English, Hindi and Telugu exam spellings routable', () => {
  assert.equal(normalizeSpeechTerms('Can I write J. E. E. Men?', 'en'), 'Can I write JEE Main?');
  assert.equal(normalizeSpeechTerms('I want to take under Pradesh eamc et', 'en'),
    'I want to take under Pradesh EAPCET');
  assert.equal(normalizeSpeechTerms('क्या मैं यू पी एससी परीक्षा दे सकता हूँ', 'hi'),
    'क्या मैं UPSC परीक्षा दे सकता हूँ');
  assert.equal(normalizeSpeechTerms('मुझे आंध्र प्रदेश येपीसेट का फ़ॉर्म भरना है', 'hi'),
    'मुझे AP EAPCET का फ़ॉर्म भरना है');
  assert.equal(normalizeSpeechTerms('జీఇఈ మెయిన్ రాయచ్చా', 'te'), 'JEE Main రాయచ్చా');
  assert.equal(normalizeSpeechTerms('యపిఎస్సి పరీక్ష రాయవచ్చా', 'te'), 'UPSC పరీక్ష రాయవచ్చా');
  assert.equal(normalizeSpeechTerms('ఇంటర్ లో ఎంపిసి చదువుతున్నాను', 'te'),
    'ఇంటర్ లో MPC చదువుతున్నాను');
});

test('spells already present categories but does not invent missing letters, numbers or colleges', () => {
  assert.equal(normalizeSpeechTerms('बी सी डी का कटऑफ क्या है?', 'hi'), 'BC-D का कटऑफ क्या है?');
  assert.equal(normalizeSpeechTerms('బీసీ బీ కటాఫ్ ఎంత?', 'te'), 'BC-B కటాఫ్ ఎంత?');
  assert.equal(normalizeSpeechTerms('బి కట ఆఫ్ ఎంత', 'te'), 'బి కట ఆఫ్ ఎంత');
  assert.equal(normalizeSpeechTerms('Class twelve with Muds', 'en'), 'Class twelve with Muds');
  assert.equal(normalizeSpeechTerms('Nit Warrenville', 'en'), 'Nit Warrenville');
  assert.equal(normalizeSpeechTerms('Which documents do I need for neat?', 'en'),
    'Which documents do I need for neat?');
});

test('observed Warangal soundalike only offers confirmation in voice mode', () => {
  const match = resolveCollegeVoice('I want to study at Nit Warrenville.', {fromVoice:true});
  assert.equal(match.kind, 'confirm');
  assert.equal(match.candidates[0].title, 'NIT Warangal');
  assert.notEqual(resolveCollegeVoice('Nit Warrenville')?.kind, 'confirm');
  assert.notEqual(resolveCollegeVoice('Not Nit Warrenville', {fromVoice:true})?.kind, 'confirm');
  assert.equal(resolveCollegeVoice('Am I eligible for JEE Main?', {fromVoice:true}), null);
});

test('near English exam name asks for confirmation instead of replacing words', async () => {
  const {nearExamTranscript}=await import('../public/speech-terms.js');
  assert.deepEqual(nearExamTranscript('Can I take J. E. Ming?', 'en'),{name:'JEE Main',corrected:'Can I take JEE Main?'});
  assert.equal(nearExamTranscript('Have you talked to Ming?', 'en'),null);
  assert.equal(nearExamTranscript('Can I take JEE Main?', 'en'),null);
});

test('normalizes conservative Roman Telugu from the smaller mobile decoder',()=>{
  assert.equal(normalizeSpeechTerms('tgms qualify marklu','te'),'EAPCET qualifying marks');
  assert.equal(normalizeSpeechTerms('Telangana MZ Council in ki e-certificatlu kavali','te'),'Telangana EAPCET counselling ki documents kavali');
  assert.equal(normalizeSpeechTerms('tgms qualify margulu en da?','te'),'EAPCET qualifying marks en da?');
  assert.equal(normalizeSpeechTerms('TGM set Qualify Markle','te'),'EAPCET qualifying marks');
  assert.equal(normalizeSpeechTerms('Telengana MZ Counciling ki e-certificatlu kavali','te'),'Telangana EAPCET counselling ki documents kavali');
  assert.equal(normalizeSpeechTerms('can I talk to MZ','te'),'can I talk to MZ');
});
