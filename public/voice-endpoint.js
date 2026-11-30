// Decisions use PCM sample durations, not main-thread polling or wall-clock jitter.
export const endpointDefaults = Object.freeze({ pause: 2000, prepare: 650, preroll: 360, max: 20000 });
export function voiceEndpoint(sampleRate, hooks, options = endpointDefaults) {
  const lookback = [];
  let buffered = 0, elapsed = 0, noise = 0.004, voiceRun = 0;
  let utterance = [], voicedEnd = 0, size = 0, version = 0, previewed = null;
  let closed = false;
  const milliseconds = n => n * 1000 / sampleRate;
  const samples = ms => Math.round(ms * sampleRate / 1000);
  function snapshot() {
    const length = Math.min(size, voicedEnd + samples(300));
    const joined = new Float32Array(length);
    for (let i = 0, offset = 0; i < utterance.length && offset < length; i++) {
      const part = utterance[i].subarray(0, length - offset);
      joined.set(part, offset);
      offset += part.length;
    }
    if (sampleRate === 16000) return joined;
    const result = new Float32Array(Math.floor(length * 16000 / sampleRate));
    for (let i = 0; i < result.length; i++) {
      const position = i * sampleRate / 16000;
      const left = Math.floor(position);
      const right = Math.min(left + 1, length - 1);
      result[i] = joined[left] + (joined[right] - joined[left]) * (position - left);
    }
    return result;
  }
  function feed(chunk, speechProbability = null) {
    if (closed || !chunk.length) return;
    elapsed += chunk.length;
    const rms = Math.sqrt(chunk.reduce((acc, value) => acc + value * value, 0) / chunk.length);
    const voiced = Number.isFinite(speechProbability)
      ? speechProbability >= ((!size && voiceRun) || (size && milliseconds(size - voicedEnd) < 180) ? 0.36 : 0.54)
      : rms > Math.max(0.007, Math.min(0.032, noise * 2.45));
    if (!size && !voiced) noise = Math.min(0.015, 0.95 * noise + 0.05 * rms);
    if (!size) {
      lookback.push(chunk);
      buffered += chunk.length;
      while (buffered - lookback[0].length >= samples(options.preroll)) buffered -= lookback.shift().length;
      voiceRun = voiced ? voiceRun + chunk.length : 0;
      if (milliseconds(voiceRun) < 110) {
        if (milliseconds(elapsed) >= options.max) end();
        return;
      }
      utterance = lookback.splice(0);
      size = buffered;
    } else {
      utterance.push(chunk);
      size += chunk.length;
    }
    if (voiced) {
      voicedEnd = size;
      version++;
    }
    const gap = milliseconds(size - voicedEnd);
    if (gap >= options.prepare && version !== previewed) {
      previewed = version;
      hooks.preview?.(snapshot(), version);
    }
    if (gap >= options.pause || milliseconds(elapsed) >= options.max) end();
  }
  function end() {
    if (closed) return;
    closed = true;
    const audio = size && voicedEnd ? snapshot() : new Float32Array();
    hooks.end(audio, version, voicedEnd ? milliseconds(size - voicedEnd) : null);
  }
  function cancel() { closed = true; }
  return { feed, end, cancel };
}
