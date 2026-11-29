let worker;
let sequence = 0;
const waiting = new Map();

function failWorker(message) {
  worker?.terminate();
  worker = null;
  for (const { reject, timer } of waiting.values()) {
    clearTimeout(timer);
    reject(new Error(message));
  }
  waiting.clear();
}

function request(op, data = {}, transfer = []) {
  if (!worker) {
    worker = new Worker(new URL('./speech-worker.js?v=offline1', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      const item = waiting.get(data.id);
      if (!item) return;
      waiting.delete(data.id);
      clearTimeout(item.timer);
      if (data.op === 'error') item.reject(new Error(data.detail));
      else item.resolve(data.text || '');
    };
    worker.onerror = () => failWorker('Could not start the on-device speech engine.');
  }
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => failWorker('On-device speech setup timed out.'), 120000);
    waiting.set(id, { resolve, reject, timer });
    worker.postMessage({ op, id, ...data }, transfer);
  });
}

export async function warmSpeech(language) {
  return request('warm', { language });
}

export function micAvailable() {
  return Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder &&
    (window.AudioContext || window.webkitAudioContext) && window.Worker);
}

const stopTracks = stream => stream?.getTracks().forEach(track => track.stop());

export function openMic(onResult, onError) {
  let closed = false;
  let stream, recorder, audioContext, limit, silence;
  const chunks = [];
  async function start() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audioContext = new Audio({ sampleRate: 16000 });
      await audioContext.resume().catch(() => {});
      if (closed) return false;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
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
            const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000);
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
        if (heard && performance.now() - lastSpeech > 1550) stop();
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

export async function transcribeLocal(audio, language) {
  if (audio.length < 5500 || !audio.some(sample => Math.abs(sample) > 0.006)) return '';
  return request('transcribe', { audio, language }, [audio.buffer]);
}
