// Silero's recurrent state is local to a single microphone session.
// Audio never leaves the browser; this worker sends back only probabilities.
import { InferenceSession, Tensor, env } from './recognition/ort.bundle.min.mjs';

const root = new URL('./recognition/', import.meta.url);
env.wasm.wasmPaths = root.href;
env.wasm.numThreads = 1;
env.wasm.proxy = false;
let model;
let history;
let windowStart;
let run = Promise.resolve();
const rate = new Tensor('int64', BigInt64Array.of(16000n), []);

function reset() {
  history = new Tensor('float32', new Float32Array(256), [2, 1, 128]);
  windowStart = new Float32Array(64);
}

self.onmessage = ({data}) => {
  run = run.then(async () => {
    if (data.op === 'load') {
      model = await InferenceSession.create(new URL('silero-vad-v6.2.1.onnx', root).href,
        { executionProviders: ['wasm'] });
      reset();
      self.postMessage({op:'ready'});
    } else if (data.op === 'reset') {
      reset();
    } else if (model && data.audio.length === 512) {
      const input = new Float32Array(576);
      input.set(windowStart);
      input.set(data.audio, 64);
      const result = await model.run({input: new Tensor('float32', input, [1,576]), state: history, sr: rate});
      history = result.stateN;
      windowStart = input.slice(-64);
      self.postMessage({op:'frame', id: data.id, probability: result.output.data[0]});
    }
  }).catch(() => self.postMessage({op:'error'}));
};
