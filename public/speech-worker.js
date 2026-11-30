import { env, pipeline, LogitsProcessorList } from './recognition/transformers.min.js';

import { prefixNudge, contextualTerms } from './speech-context.js?v=voice3';

const sameOrigin = name => new URL(name, import.meta.url).href;
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = sameOrigin('./recognition/models/');
env.useWebWorkerCache = true;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
env.backends.onnx.wasm.wasmPaths = sameOrigin('./recognition/');

let pending;
let fastEnglish;
function moonshine() {
  if (!fastEnglish) fastEnglish = pipeline('automatic-speech-recognition',
    'onnx-community/moonshine-base-ONNX', {device:'wasm', dtype:'q8'})
    .catch(error => { fastEnglish = null; throw error; });
  return fastEnglish;
}

const indic = new Map();
function indicEngine(language) {
  if (!indic.has(language)) indic.set(language, import('./telugu-asr.js?v=rulevoice1')
    .then(module => module.loadIndic(language)).catch(error => { indic.delete(language); throw error; }));
  return indic.get(language);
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
    if (!data.compact && (data.language === 'te' || data.language === 'hi')) {
      const local = await indicEngine(data.language);
      if (data.op === 'warm') return self.postMessage({ op: 'ready', id: data.id });
      return self.postMessage({ op: 'text', id: data.id, text: await local(data.audio) });
    }
    // Moonshine reads the actual turn length, unlike Whisper's fixed encoder
    // window. Keep Whisper as an on-device fallback if the fast model failed
    // to load or produced no usable words. Neither decoder may pick a college.
    let fast;
    try { if (data.language === 'en') fast = await moonshine(); } catch { /* Older browser or incomplete model cache */ }
    if (data.op === 'warm') {
      if (!fast) await engine();
      return self.postMessage({op:'ready', id:data.id});
    }
    if (fast) {
      try {
        const local = await fast(data.audio, {max_new_tokens: Math.min(112, Math.max(12, Math.ceil(data.audio.length / 16000 * 14)))});
        const text = local.text.trim();
        if (/\p{L}/u.test(text) && !/^\s*[[(].*[)\]]\s*$/u.test(text))
          return self.postMessage({op:'text', id:data.id, text});
      } catch { /* Try the independent local decoder */ }
    }
    const transcribe = await engine();
    const terms = data.compact ? [] : contextualTerms(data.context || {}, data.language);
    const options = {};
    if (terms.length) {
      const sequences = terms.flatMap(value => [value, ' ' + value].map(term => {
        return transcribe.tokenizer(term, {add_special_tokens: false, return_tensor: false}).input_ids;
      }));
      if (sequences.some(ids => Array.isArray(ids) && ids.length > 1)) {
        const processors = new LogitsProcessorList();
        processors.push(prefixNudge(sequences.filter(Array.isArray)));
        options.logits_processor = processors;
      }
    }
    const result = await transcribe(data.audio, {
      task: 'transcribe', language: languages[data.language], return_timestamps: false,
      max_new_tokens: 80, repetition_penalty: 1.12, ...options,
    });
    self.postMessage({ op: 'text', id: data.id, text: result.text.trim() });
  } catch (error) {
    self.postMessage({ op: 'error', id: data.id, detail: String(error?.message || error) });
  }
}
