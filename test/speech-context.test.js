import test from 'node:test';
import assert from 'node:assert/strict';
import { prefixNudge, contextualTerms } from '../public/speech-context.js';

test('hotwords require audible prefix evidence and do not override unrelated speech', () => {
  const nudge = prefixNudge([[1, 2, 3]]);
  const scores = () => ({dims: [1, 5], data: [0, 0, 1.1, 0.1, 2]});
  assert.equal(nudge([[4n]],scores()).data[2], 1.1);
  assert.equal(nudge([[4n,1n]],scores()).data[2], 1.8);
  const unrelated = scores();
  unrelated.data[4] = 8;
  assert.equal(nudge([[4n,1n]],unrelated).data[2], 1.1);
});
test('only the confirmed college or active course creates hints', () => {
  assert.deepEqual(contextualTerms({},'en'),[]);
  assert.ok(contextualTerms({name:'NIT Warangal', domain:'mca'},'hi').includes('एन आई टी वरंगल'));
  assert.ok(contextualTerms({domain:'mca'},'en').includes('NIMCET'));
});
