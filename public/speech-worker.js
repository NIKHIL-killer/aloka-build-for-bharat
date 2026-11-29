import { env, pipeline } from './recognition/transformers.min.js';

const sameOrigin = name => new URL(name, import.meta.url).href;
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = sameOrigin('./recognition/models/');
env.useWebWorkerCache = true;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
env.backends.onnx.wasm.wasmPaths = sameOrigin('./recognition/');

let pending;
let telugu;
function teluguEngine() {
  return telugu ??= import('./telugu-asr.js?v=flow1').then(module => module.loadTelugu())
    .catch(error => { telugu = null; throw error; });
}
function engine() {
  if (!pending) pending = pipeline('automatic-speech-recognition', 'onnx-community/whisper-base', {
    device: 'wasm',
    dtype: 'q8',
  }).catch(error => { pending = null; throw error; });
  return pending;
}

const languages = { te: 'telugu', hi: 'hindi', en: 'english' };

let running = Promise.resolve();
self.onmessage = ({data}) => {
  if (data.op === 'warm') void handle(data);
  else running = running.then(() => handle(data));
};
async function handle(data) {
  try {
    if (data.language === 'te') {
      const localTelugu = await teluguEngine();
      if (data.op === 'warm') return self.postMessage({ op: 'ready', id: data.id });
      return self.postMessage({ op: 'text', id: data.id, text: await localTelugu(data.audio) });
    }
    const transcribe = await engine();
    if (data.op === 'warm') return self.postMessage({ op: 'ready', id: data.id });
    const result = await transcribe(data.audio, {
      task: 'transcribe', language: languages[data.language], return_timestamps: false,
      max_new_tokens: 100, repetition_penalty: 1.12,
    });
    self.postMessage({ op: 'text', id: data.id, text: result.text.trim() });
  } catch (error) {
    self.postMessage({ op: 'error', id: data.id, detail: String(error?.message || error) });
  }
}
