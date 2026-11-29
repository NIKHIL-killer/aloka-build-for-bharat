import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCollegeVoice as resolve, collegeClarification, collegeVoiceChoice, collegeVoiceHints, collegeVoiceSpeech} from '../public/college-voice.js';
import {josaaInstitutes} from '../public/josaa-2026.js';
import {lookupEducation} from '../public/catalog.js';

test('all official college codes resolve precisely to the existing catalog', () => {
  for (const [code] of josaaInstitutes) {
    const hit = resolve('institute code ' + code);
    assert.equal(hit.kind,'exact');
    assert.equal(hit.candidates[0].id,'josaa-'+code);
    assert.equal(lookupEducation(hit.candidates[0].mention)?.id,'josaa-'+code);
  }
  const variant = resolve('NIT Jaipur').candidates[0];
  assert.equal(variant.guideMention, 'MNIT Jaipur');
  assert.equal(lookupEducation(variant.mention).id,'josaa-202');
});

test('exact aliases in English, Hindi and Telugu preserve near-looking campuses', () => {
  const id = input => resolve(input)?.candidates[0]?.id;
  assert.equal(id('N.I.T. Warangal'), 'josaa-228');
  assert.equal(id('एन आई टी वारंगल के लिए एमसीए'), 'josaa-228');
  assert.equal(id('ఎన్ ఐ టీ వరంగల్‌లో ఎంసీఏ'), 'josaa-228');
  assert.equal(id('ఐఐటీ హైదరాబాద్‌లో బీటెక్'), 'josaa-107');
  assert.equal(id('ట్రిపుల్ ఐటీ హైదరాబాద్‌లో'), 'ugee');
  assert.equal(id('నాకు ఉస్మానియాలో చదవాలి'), 'ou-engineering');
  assert.equal(id('which documents for IIT Mumbai'), 'josaa-102');
  assert.equal(id('JNTU in Hyderabad'),'jntuh');
  assert.equal(id('VIT Amaravati'),'viteee-ap');
  const campus = resolve('VIT Amaravati').candidates[0];
  assert.equal(campus.catalogId,'viteee');
  assert.equal(campus.scope.title,'VIT-AP University');
  assert.equal(new URL(campus.scope.url).hostname,'www.vitap.ac.in');
  assert.match(campus.scope.summary,/This card is for VIT-AP University/);
  assert.equal(id('BITS Pilani Goa campus'),'bitsat-goa');
  assert.equal(new URL(resolve('BITS Pilani Goa campus').candidates[0].scope.url).pathname,'/goa/');
  assert.equal(id('IIIT Vadodara Diu'),'josaa-327');
  assert.equal(id('not NIT Warangal, NIT Trichy'),'josaa-226');
  assert.equal(resolve('not NIT Warangal',{strict:true}).kind, 'unsupported');
});

test('the actual ASR error needs active consent, while unrelated speech is ignored', () => {
  const pending = resolve('ID warrant',{fromVoice:true});
  assert.equal(pending.kind,'confirm');
  assert.equal(pending.candidates[0].id,'josaa-228');
  assert.match(collegeClarification(pending).reply.en,/Did you mean NIT Warangal/);
  assert.match(collegeClarification(pending).reply.te,/వరంగల్/);
  assert.equal(collegeVoiceChoice('అవును',pending).candidate.id,'josaa-228');
  assert.equal(collegeVoiceChoice('no',pending).action,'reject');
  assert.equal(collegeVoiceChoice('yes',null),null);
  assert.equal(resolve('IIT Warangal').kind,'confirm');
  assert.equal(resolve('NIT TRICHIE',{fromVoice:true}).kind,'confirm');
  assert.equal(resolve('I need my ID warrant for an arrest',{strict:false}),null);
  assert.equal(resolve('I need an arrest warrant and my ID',{fromVoice:true}),null);
  assert.equal(resolve('ID warrant for IIT Bombay',{fromVoice:true}).candidates[0].id,'josaa-102');
});

test('ambiguous or unrecognized replacements never reuse the old college', () => {
  const pending = resolve('IIT Delhi or NIT Delhi');
  assert.equal(pending.kind,'ambiguous');
  assert.deepEqual(new Set(pending.candidates.map(c=>c.id)),new Set(['josaa-104','josaa-207']));
  assert.equal(collegeVoiceChoice('yes',pending),null);
  assert.equal(collegeVoiceChoice('NIT Delhi',pending).candidate.id,'josaa-207');
  assert.equal(resolve('IIIT Vadodara').kind,'ambiguous');
  assert.equal(resolve('BITS Pilani BTech admission').candidates.length,3);
  assert.equal(resolve('VIT BTech admission').candidates.length,4);
  const missed = resolve('How do I apply at Nimbus University?', {previous:'josaa-228'});
  assert.equal(missed.kind,'unsupported');
  assert.equal(missed.candidates.length,0);
  assert.equal(resolve('Nimbus University admission 2027').kind,'unsupported');
  assert.equal(resolve('not that college',{previous:'josaa-228'}).kind,'unsupported');
  assert.equal(resolve('NIT Kolkata').kind,'unsupported');
  assert.equal(resolve('NIT admission'),null);
  assert.equal(resolve('What are the official cutoffs?'),null);
  assert.equal(resolve('show engineering colleges in Telangana'),null);
  assert.equal(resolve('VITEEE registration'),null);
  assert.ok(collegeClarification(missed).links.every(link=>new URL(link.url).protocol==='https:'));
  for (const language of ['en','te','hi']) {
    assert.ok(collegeVoiceHints()[language]);
    assert.equal(collegeVoiceSpeech().filter(p=>p.locale===language).length,4);
  }
});

test('CTC Hindi and Telugu partial acronym recognition asks instead of substituting', () => {
  assert.equal(resolve('क्या आपका मतलब नट वरंगल है',{fromVoice:true}).kind,'confirm');
  assert.equal(resolve('क्या आपका मतलब नित वरंगल है सही नाम बोल दीजिये',{fromVoice:true}).kind,'confirm');
  assert.equal(resolve('ఎన్టీ వరంగల్ గురించి అడుగుతున్నాను',{fromVoice:true}).candidates[0].id,'josaa-228');
  assert.equal(resolve('काकतीय विश्वविद्यालय वरंगल में एमबीए',{fromVoice:true}).candidates[0].id,'kakatiya');
});
