import { voiceEndpoint } from './voice-endpoint.js?v=adaptive1';

export function compactVoice() {
  const override = new URLSearchParams(location.search).get('voice');
  if (override === 'compact') return true;
  if (override === 'standard') return false;
  return Boolean(navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
    (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4));
}

let worker, workerLanguage, workerCompact;
let recovering = false;
const warming = new Map();
let sequence = 0;
const waiting = new Map();

function failWorker(message) {
  worker?.terminate();
  worker = null;
  workerLanguage = null;
  for (const { reject, timer } of waiting.values()) {
    clearTimeout(timer);
    reject(new Error(message));
  }
  waiting.clear();
}

function request(op, data = {}, transfer = []) {
  const compact = compactVoice() || recovering;
  if (worker && (workerCompact !== compact || compact && workerLanguage !== data.language))
    failWorker('Changing on-device speech model.');
  if (!worker) {
    const instance = new Worker(new URL('./speech-worker.js?v=mobile1', import.meta.url), { type: 'module' });
    worker = instance;
    workerLanguage = data.language;
    workerCompact = compact;
    instance.onmessage = ({ data }) => {
      const item = waiting.get(data.id);
      if (!item) return;
      waiting.delete(data.id);
      clearTimeout(item.timer);
      if (data.op === 'error') item.reject(new Error(data.detail));
      else item.resolve(data.text || '');
    };
    instance.onerror = () => { if (worker === instance) failWorker('Could not start the on-device speech engine.'); };
  }
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => failWorker('On-device speech setup timed out.'), compact ? 240000 : 120000);
    waiting.set(id, { resolve, reject, timer });
    try { worker.postMessage({ op, id, compact, ...data }, transfer); }
    catch (error) { clearTimeout(timer); waiting.delete(id); reject(error); }
  });
}

let detector;
let detectorSequence = 0;
let detectorReady = false;
let detectorHandler = null;
function dropDetector() {
  detector?.terminate();
  detector = null;
  detectorReady = false;
  const notify = detectorHandler;
  detectorHandler = null;
  notify?.({op:'error'});
}
function startDetector() {
  if (detector || !window.Worker) return;
  try {
    const instance = new Worker(new URL('./vad-worker.js?v=adaptive1', import.meta.url), {type:'module'});
    detector = instance;
    instance.onmessage = ({data}) => {
      if (detector !== instance) return;
      if (data.op === 'ready') detectorReady = true;
      else if (data.op === 'error') dropDetector();
      else detectorHandler?.(data);
    };
    instance.onerror = () => { if (detector === instance) dropDetector(); };
    instance.postMessage({op:'load'});
    setTimeout(() => { if (detector === instance && !detectorReady) dropDetector(); }, 10000);
  } catch { dropDetector(); }
}

export function releaseCompactSpeech() {
  if (compactVoice() || recovering) {
    warming.clear();
    failWorker('Changing on-device speech language.');
  }
}

async function speechRequest(op, data) {
  // Keep the short recording available if the full decoder fails midway.
  const startedInCompact = compactVoice() || recovering;
  try { return await request(op, data); }
  catch (error) {
    if (error?.message === 'Changing on-device speech language.' ||
        error?.message === 'Changing on-device speech model.') throw error;
    if (!startedInCompact) {
      if (!recovering) {
        recovering = true;
        failWorker('Switching to the smaller on-device model.');
        dropDetector();
      }
      return request(op, data);
    }
    throw error;
  }
}

export async function warmSpeech(language) {
  if (!compactVoice() && !recovering) startDetector();
  if (!warming.has(language)) {
    const pending = speechRequest('warm', { language }).finally(() => {
      if (warming.get(language) === pending) warming.delete(language);
    });
    warming.set(language, pending);
  }
  return warming.get(language);
}

export function micAvailable() {
  return Boolean(navigator.mediaDevices?.getUserMedia && (window.AudioWorkletNode || window.MediaRecorder) &&
    (window.AudioContext || window.webkitAudioContext) && window.Worker);
}

const stopTracks = stream => stream?.getTracks().forEach(track => track.stop());

function openRecorder(onResult, onError) {
  let closed = false;
  let stream, recorder, audioContext, limit, silence;
  const chunks = [];
  async function start() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audioContext = compactVoice() ? new Audio() : new Audio({ sampleRate: 16000 });
      await audioContext.resume().catch(() => {});
      if (closed) return false;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (closed) { stopTracks(stream); return false; }
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = event => {
        stopTracks(stream);
        if (!closed) onError(event.error);
      };
      recorder.onstop = async () => {
        clearTimeout(limit);
        clearInterval(silence);
        stopTracks(stream);
        if (closed) return;
        try {
          const raw = await new Blob(chunks, { type: recorder.mimeType }).arrayBuffer();
          const decoded = await audioContext.decodeAudioData(raw);
          let audio = decoded.getChannelData(0);
          if (decoded.sampleRate !== 16000) {
            const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
            const offline = new Offline(1, Math.ceil(decoded.duration * 16000), 16000);
            const source = offline.createBufferSource();
            source.buffer = decoded;
            source.connect(offline.destination);
            source.start();
            audio = (await offline.startRendering()).getChannelData(0);
          }
          if (!closed) onResult(audio.slice());
        } catch (error) {
          if (!closed) onError(error);
        } finally {
          if (audioContext.state !== 'closed') void audioContext.close().catch(() => {});
        }
      };
      recorder.start();
      limit = setTimeout(stop, 18000);
      const analyser = audioContext.createAnalyser();
      audioContext.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      let heard = false;
      let lastSpeech = performance.now();
      silence = setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        const rms = Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);
        if (rms > 0.013) { heard = true; lastSpeech = performance.now(); }
        if (heard && performance.now() - lastSpeech > 2000) stop();
      }, 90);
      return true;
    } catch (error) {
      cancel();
      throw error;
    }
  }
  function stop() {
    if (recorder?.state === 'recording') recorder.stop();
  }
  function cancel() {
    closed = true;
    clearTimeout(limit);
    clearInterval(silence);
    stop();
    stopTracks(stream);
    if (audioContext && audioContext.state !== 'closed') void audioContext.close().catch(() => {});
  }
  return { start, stop, cancel };
}

export function openMic(onResult, onError, onPreview) {
  let context, stream, capture, fallback, endpoint, source, vad;
  const pendingFrames = new Map();
  let frameWatch;
  let closed = false;
  function disableVad() {
    if (!vad) return;
    if (detectorHandler === onProbability) detectorHandler = null;
    vad = null;
    clearTimeout(frameWatch);
    const saved = [...pendingFrames.values()];
    pendingFrames.clear();
    for (const chunk of saved) endpoint?.feed(chunk);
  }
  function onProbability(data) {
    if (data.op === 'error') return disableVad();
    const chunk = pendingFrames.get(data.id);
    if (!chunk) return;
    pendingFrames.delete(data.id);
    if (!pendingFrames.size) clearTimeout(frameWatch);
    if (!performance.getEntriesByName('aloka-silero-frame').length) performance.mark('aloka-silero-frame');
    endpoint.feed(chunk, data.probability);
  }
  async function dispose() {
    if (detectorHandler === onProbability) detectorHandler = null;
    vad = null;
    clearTimeout(frameWatch);
    pendingFrames.clear();
    if (capture) { capture.port.onmessage = null; capture.disconnect(); }
    source?.disconnect();
    stopTracks(stream);
    if (context && context.state !== 'closed') await context.close().catch(() => {});
  }
  async function start() {
    if (!window.AudioWorkletNode) {
      fallback = openRecorder(onResult, onError);
      return fallback.start();
    }
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      context = compactVoice() ? new Context() : new Context({sampleRate: 16000});
      // Load capture before requesting mic permission, so failed worklet setup never opens the mic.
      try {
        await Promise.all([context.resume(), context.audioWorklet.addModule(
          new URL('./pcm-capture.js?v=adaptive1', import.meta.url))]);
      } catch (error) {
        await dispose();
        if (closed) return false;
        if (window.MediaRecorder) {
          fallback = openRecorder(onResult, onError);
          return fallback.start();
        }
        throw error;
      }
      if (closed) return false;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true},
      });
      if (closed) { stopTracks(stream); return false; }
      capture = new AudioWorkletNode(context, 'aloka-pcm', {numberOfInputs: 1, numberOfOutputs: 1});
      source = context.createMediaStreamSource(stream);
      endpoint = voiceEndpoint(context.sampleRate, {
        preview: onPreview,
        end(audio, version, gapMs) {
          if (closed) return;
          void dispose().catch(() => {});
          onResult(audio, version, gapMs);
        },
      });
      if (context.sampleRate === 16000 && detectorReady && detector && !detectorHandler) {
        vad = detector;
        detectorHandler = onProbability;
        vad.postMessage({op:'reset'});
        performance.mark('aloka-silero-active');
      }
      capture.port.onmessage = ({data}) => {
        if (!vad) return endpoint.feed(data);
        const id = ++detectorSequence;
        if (!pendingFrames.size) frameWatch = setTimeout(disableVad, 550);
        pendingFrames.set(id, data);
        try { vad.postMessage({op:'frame', id, audio:data}); }
        catch { disableVad(); }
        if (pendingFrames.size > 16) disableVad();
      };
      capture.onprocessorerror = event => { if (!closed) { cancel(); onError(event.error); } };
      source.connect(capture);
      // The worklet writes no output. Nothing from the microphone goes to the speakers.
      capture.connect(context.destination);
      return true;
    } catch (error) {
      cancel();
      throw error;
    }
  }
  function cancel() {
    if (closed) return;
    closed = true;
    endpoint?.cancel();
    fallback?.cancel();
    void dispose().catch(() => {});
  }
  function stop() {
    if (fallback) fallback.stop();
    else { disableVad(); endpoint?.end(); }
  }
  return {start, stop, cancel};
}

export async function transcribeLocal(audio, language, context = {}) {
  if (audio.length < 4500) return '';
  let peak = 0;
  for (const sample of audio) peak = Math.max(peak, Math.abs(sample));
  if (peak < 0.0015) return '';
  // Lift quiet, already detected speech modestly; never amplify by more than 4×.
  const gain = Math.min(4, 0.24 / peak);
  if (gain > 1) audio = audio.map(sample => sample * gain);
  return speechRequest('transcribe', { audio, language, context });
}
