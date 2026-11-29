import test from 'node:test';
import assert from 'node:assert/strict';
import { voiceEndpoint } from '../public/voice-endpoint.js';

function setup(rate = 16000) {
  const events = [];
  const endpoint = voiceEndpoint(rate, {
    preview: (audio, revision) => events.push(['preview', audio, revision]),
    end: (audio, revision) => events.push(['end', audio, revision]),
  });
  const send = (ms, rms = 0) => {
    for (let i = 0; i < ms; i += 80) endpoint.feed(new Float32Array(rate * 0.08).fill(rms));
  };
  return {endpoint, events, send};
}

test('starts recognition during the pause, ends at about two seconds and omits the silent tail', () => {
  const {events, send} = setup();
  send(240); send(640, 0.08); send(640);
  assert.equal(events.length, 0);
  send(80);
  assert.equal(events[0][0], 'preview');
  send(1200);
  assert.equal(events.length, 1);
  send(80);
  assert.equal(events[1][0], 'end');
  assert.equal(events[0][2], events[1][2]);
  assert.equal(events[0][1].length, events[1][1].length);
  assert.ok(events[1][1].length < 1.3 * 16000);
});

test('a mid-sentence pause followed by speech invalidates the first preview', () => {
  const {events, send} = setup();
  send(320, 0.08); send(880); send(320, 0.07); send(2080);
  assert.deepEqual(events.map(event => event[0]), ['preview','preview','end']);
  assert.notEqual(events[0][2], events[1][2]);
  assert.equal(events[1][2], events[2][2]);
});

test('single noise transients and cancelled recordings do not become a question', () => {
  const {endpoint, events, send} = setup(48000);
  send(80, 0.12); send(2480, 0.003);
  assert.equal(events.length, 0);
  endpoint.cancel(); send(4800, 0.08); endpoint.end();
  assert.equal(events.length, 0);
});
