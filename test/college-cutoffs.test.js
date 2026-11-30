import test from 'node:test';
import assert from 'node:assert/strict';
import {collegeCutoffTurn as turn, collegeCutoffCard as card, collegeCutoffSpeech, cutoffCoverage} from '../public/college-cutoffs.js';

const lookup=(text)=>card(turn(text));
const turns=(...texts)=>texts.reduce((prior,text)=>turn(text,prior),null);
const result=(...texts)=>card(turns(...texts));

test('coverage is the official full TG phases and AP archive, not just sample colleges',()=>{
  assert.deepEqual(cutoffCoverage,{
    'tg-first':{year:2025,rows:931,institutes:156},
    'tg-second':{year:2025,rows:949,institutes:160},
    'tg-final':{year:2025,rows:940,institutes:160},
    'ap-archive':{year:2024,rows:1565,institutes:273},
  });
});

test('TG exact phase/category/column ranks match the official PDF cells independently checked',()=>{
  // Pages 6, 14 and 32 independently compared with the ruled official tables.
  const cbit=lookup('TG EAPCET 2025 CBIT CSE final phase BC-B girls cutoff');
  assert.equal(cbit.historicalRank,2495);
  assert.deepEqual(cbit.coordinates,{exam:'tg',year:2025,phase:'final',code:'CBIT',branch:'CSE',category:'BC-B',column:'girls',region:null,sourceLocation:'PDF page 6'});
  assert.match(cbit.links[0].url,/^https:\/\/tgeapcet\.nic\.in\/.*FINALPHASE_LASTRANKS\.pdf#page=6$/);
  assert.equal(lookup('TG EAMCET 2025 CBIT CSE first phase BC-B boys cutoff').historicalRank,1718);
  assert.deepEqual(lookup('TG EAPCET 2025 JNTUH CSE second phase OC both cutoff').historicalRank,{boys:746,girls:787});
  assert.equal(lookup('TG EAPCET 2025 VNR CSM final phase SC-II Girls cutoff').historicalRank,12057);
  assert.equal(lookup('TG EAPCET 2025 CBIT CSE final phase SC girls last rank').asks,'category');
  assert.equal(lookup('TG EAPCET 2025 CBIT CSE final phase sports quota girls last rank').status,'missing');
});

test('AP workbook resolves exact code and keeps allotment region separate from institute region',()=>{
  const andhra=lookup('AP EAPCET 2024 Andhra University CSE OC EWS both cutoff');
  assert.deepEqual(andhra.historicalRank,{boys:1682,girls:1920});
  assert.equal(andhra.coordinates.region,'AU');
  assert.match(andhra.coordinates.sourceLocation,/647/);
  assert.equal(lookup('AP EAPCET 2024 JNTUK CSE BC-B girls cutoff').historicalRank,2074);
  assert.equal(lookup('AP EAPCET 2024 CENUPU MMM OC both cutoff').asks,'region');
  const two=result('AP EAPCET 2024 CENUPU MMM OC both cutoff','Allotment region SVU');
  assert.deepEqual(two.historicalRank,{boys:160598,girls:160598});
  assert.match(two.summary,/Allotment region SVU; institute region SW/);
  const noEws=lookup('AP EAPCET 2024 CENUPU MII EWS both cutoff');
  assert.equal(noEws.status,'missing');
  assert.deepEqual(noEws.historicalRank,{boys:null,girls:null});
  assert.equal(lookup('AP EAPCET 2024 JNTUK CSE BC-B girls final-phase cutoff').status,'archive');
});

test('missing coordinates ask progressively, never substitute marks, year or college',()=>{
  assert.equal(lookup('What is my EAMCET cutoff?').asks,'exam');
  assert.equal(result('What is my EAMCET cutoff?','Telangana').asks,'year');
  assert.equal(result('What is my EAMCET cutoff?','Telangana','2025').asks,'phase');
  assert.equal(result('What is my EAMCET cutoff?','Telangana','2025','Final phase').asks,'college');
  assert.equal(result('What is my EAMCET cutoff?','Telangana','2025','Final phase','CBIT').asks,'branch');
  assert.equal(result('What is my EAMCET cutoff?','Telangana','2025','Final phase','CBIT','CSE').asks,'category');
  assert.equal(result('What is my EAMCET cutoff?','Telangana','2025','Final phase','CBIT','CSE','BC-B').asks,'column');
  assert.equal(result('What is my EAMCET cutoff?','Telangana','2025','Final phase','CBIT','CSE','BC-B','Girls column').historicalRank,2495);
  assert.equal(lookup('TG EAPCET 2026 CBIT CSE final phase BC-B girls cutoff').status,'archive');
  assert.equal(lookup('TG EAPCET 2025 CBIT CSE final phase BC-B girls 100 marks cutoff').historicalRank,null);
  assert.match(lookup('TG EAPCET 2025 CBIT CSE final phase BC-B girls 100 marks cutoff').summary,/not interchangeable/);
  const state=turn('TG EAPCET 2025 CBIT CSE final phase BC-B girls cutoff');
  assert.equal(card(turn('How about Nimbus University cutoff?',state,{college:'cbit'})).asks,'college');
  assert.equal(card(turn('My rank is 2,051',state)).summary.includes('reported rank is 2,051'),true);
  assert.equal(lookup('Can I get JEE at NIT Warangal with 99 marks?'),null);
});

test('native digits and aliases work, with bundled replies and exact scope',()=>{
  const telugu=lookup('తెలంగాణ ఈఏపీసెట్ ౨౦౨౫ సీబీఐటీ సీఎస్ఈ ఫైనల్ బీసీ బీ అమ్మాయి కటాఫ్');
  assert.equal(telugu.historicalRank,2495);
  assert.match(telugu.reply.te,/ర్యాంక్/);
  const hindi=lookup('तेलंगाना ईएपीसीईटी २०२५ सीबीआईटी सीएसई फाइनल बीसी बी लड़की कटऑफ');
  assert.equal(hindi.historicalRank,2495);
  assert.match(hindi.reply.hi,/रैंक/);
  assert.equal(new Set(collegeCutoffSpeech().map(x=>x.locale)).size,3);
});

test('historical rank shortlist asks for branch/category/column without requiring campus',()=>{
  const terms=['My rank is 17000, what colleges','Telangana','2025','Final phase'];
  assert.equal(result(...terms).asks,'branch');
  assert.equal(result(...terms,'CSE').asks,'category');
  assert.equal(result(...terms,'CSE','BC-B').asks,'column');
  const outcome=result(...terms,'CSE','BC-B','Girls column');
  assert.equal(outcome.status,'shortlist');
  assert.equal(outcome.shortlist.length,6);
  assert.deepEqual(outcome.shortlist.map(r=>r.closest),[17098,17514,17773,17829,18603,20629]);
  assert.ok(outcome.shortlist.every(r=>r.branch==='CSE'&&r.category==='BC-B'&&r.column==='girls'&&r.ranks.girls>=17000));
  assert.match(outcome.summary,/not a ranking of colleges or a prediction/);
  assert.equal(outcome.historicalRank,null);
  const ap=['AP EAPCET 2024 my rank is 17k, what colleges','CSE','BC-B','Girls column'];
  assert.equal(result(...ap).asks,'region');
  assert.ok(result(...ap,'AU').shortlist.every(r=>r.region==='AU'));
  assert.equal(result('My rank is 2025, what colleges','TG EAPCET').asks,'year');
});

test('exam qualifying marks and unrelated turns do not reuse old cutoff context',()=>{
  const old=turn('TG EAPCET 2025 CBIT CSE final phase BC-B girls cutoff');
  assert.equal(turn('What is the weather tomorrow?',old),null);
  assert.equal(turn('What are the qualifying marks for AP EAPCET?',old),null);
  assert.equal(turn('What are the qualifying marks for AP EAPCET?'),null);
  assert.equal(turn('ఏపీ ఈఏపీసెట్ అర్హత మార్కులు ఎంత?'),null);
  assert.equal(turn('MCA application',old),null);
  assert.equal(turn('I just finished my final year',old),null);
});
