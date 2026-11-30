import { InferenceSession, Tensor, env } from './recognition/ort.bundle.min.mjs';
import { mel_filter_bank, spectrogram } from './recognition/transformers.min.js';

const root = new URL('./recognition/', import.meta.url);
env.wasm.wasmPaths = root.href;
env.wasm.numThreads = 1;
env.wasm.proxy = false;

const mel = mel_filter_bank(257, 80, 0, 8000, 16000, 'slaney', 'slaney');
const taper = new Float64Array(512);
for (let i = 0; i < 400; i++) taper[56 + i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / 399);

async function features(audio) {
  const emphasized = new Float32Array(audio.length);
  emphasized[0] = audio[0];
  for (let i = 1; i < audio.length; i++) emphasized[i] = audio[i] - 0.97 * audio[i - 1];
  const melEnergy = await spectrogram(emphasized, taper, 512, 160,
    {mel_filters: mel, pad_mode: 'constant', power: 2, mel_floor: 0});
  const frames = Math.floor(audio.length / 160);
  const stride = melEnergy.dims[1];
  for (let channel = 0; channel < 80; channel++) {
    const base = channel * stride;
    let sum = 0;
    for (let t = 0; t < frames; t++) sum += (melEnergy.data[base+t] = Math.log(melEnergy.data[base+t] + 2**-24));
    const mean = sum / frames;
    let ss = 0;
    for (let t = 0; t < frames; t++) ss += (melEnergy.data[base+t] - mean) ** 2;
    const scale = Math.sqrt(ss / Math.max(1, frames - 1)) + 1e-5;
    for (let t = 0; t < frames; t++) melEnergy.data[base+t] = (melEnergy.data[base+t] - mean) / scale;
    melEnergy.data.fill(0, base + frames, base + stride);
  }
  return {audio_signal: new Tensor('float32', melEnergy.data, [1, 80, stride]),
    length: new Tensor('int64', BigInt64Array.of(BigInt(frames)), [1])};
}

const packs = {
  te: {size:197595693, site:'indic-te/', cache:'aloka-telugu-asr-20261129'},
  hi: {size:197595593, site:'indic-hi/', cache:'aloka-hindi-asr-20261129'},
};

async function indicWeights(pack) {
  const bytes = new Uint8Array(pack.size);
  const cache = await globalThis.caches?.open(pack.cache).catch(() => null);
  const size = 64 * 1024 * 1024;
  // Three released parts cover the model. Bound network concurrency and
  // stream their bytes directly rather than allocating a second 64 MB copy.
  let next = 0;
  async function loadParts() {
    for (let i = next++; i * size < bytes.length; i = next++) {
      const offset = i * size;
      const url = new URL(pack.site + 'model.int8.onnx.' + i, root);
      const previous = await cache?.match(url);
      const response = previous || await fetch(url);
      if (!response.ok) throw new Error('Indic recognition weights unavailable.');
      // The Cache API consumes its side of the tee while our reader writes.
      if (!previous && cache) void cache.put(url, response.clone()).catch(() => {});
      const limit = Math.min(size, bytes.length - offset);
      const reader = response.body?.getReader();
      let written = 0;
      if (reader) {
        try {
          for (;;) {
            const {value, done} = await reader.read();
            if (done) break;
            if (written + value.length > limit) throw new Error('Invalid Indic speech model length.');
            bytes.set(value, offset + written);
            written += value.length;
          }
        } catch (error) {
          await reader.cancel().catch(() => {});
          throw error;
        }
      } else {
        const part = new Uint8Array(await response.arrayBuffer());
        written = part.length;
        if (written === limit) bytes.set(part, offset);
      }
      if (written !== limit) throw new Error('Incomplete Indic speech model.');
    }
  }
  await Promise.all([loadParts(), loadParts()]);
  return bytes;
}

export async function loadIndic(language) {
  const pack = packs[language];
  if (!pack) throw new Error('Unknown speech model.');
  const [session, dictionary] = await Promise.all([
    indicWeights(pack).then(weights => InferenceSession.create(weights, {executionProviders: ['wasm']})),
    fetch(new URL(pack.site + 'vocab.txt', root)).then(result => {
      if (!result.ok) throw new Error('Indic vocabulary unavailable.');
      return result.text();
    }),
  ]);
  const vocab = [];
  for (const line of dictionary.trim().split(/\r?\n/)) {
    const match = /^(.*?)\s+(\d+)$/.exec(line);
    if (match) vocab[Number(match[2])] = match[1];
  }
  return async audio => {
    const outputs = await session.run(await features(audio));
    const { dims, data } = outputs.logprobs;
    const [, frames, width] = dims;
    let last = -1;
    const pieces = [];
    for (let t = 0; t < Math.min(frames, Math.ceil(audio.length / 640)); t++) {
      let best = 0;
      for (let c = 1; c < width; c++) if (data[t * width + c] > data[t * width + best]) best = c;
      if (best !== last && vocab[best] && !/^<.*>$/.test(vocab[best])) pieces.push(vocab[best]);
      last = best;
    }
    return pieces.join('').replaceAll('▁', ' ').trim();
  };
}
