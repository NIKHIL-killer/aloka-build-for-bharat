import { createServer } from 'node:http';
import { stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

const assets = new Map([
  ['/exam-readback.js', ['exam-readback.js', 'text/javascript; charset=utf-8']],
  ['/exam-answers.js', ['exam-answers.js', 'text/javascript; charset=utf-8']],
  ['/eligibility.js', ['eligibility.js', 'text/javascript; charset=utf-8']],
  ['/official-exams.js', ['official-exams.js', 'text/javascript; charset=utf-8']],
  ['/college-cutoffs.js', ['college-cutoffs.js', 'text/javascript; charset=utf-8']],
  ['/cutoff-tg-first.js', ['cutoff-tg-first.js', 'text/javascript; charset=utf-8']],
  ['/cutoff-tg-second.js', ['cutoff-tg-second.js', 'text/javascript; charset=utf-8']],
  ['/cutoff-tg-final.js', ['cutoff-tg-final.js', 'text/javascript; charset=utf-8']],
  ['/cutoff-ap-archive.js', ['cutoff-ap-archive.js', 'text/javascript; charset=utf-8']],
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/guide.js', ['guide.js', 'text/javascript; charset=utf-8']],
  ['/student-intake.js', ['student-intake.js', 'text/javascript; charset=utf-8']],
  ['/vad-worker.js', ['vad-worker.js', 'text/javascript; charset=utf-8']],
  ['/local-mic.js', ['local-mic.js', 'text/javascript; charset=utf-8']],
  ['/voice-endpoint.js', ['voice-endpoint.js', 'text/javascript; charset=utf-8']],
  ['/pcm-capture.js', ['pcm-capture.js', 'text/javascript; charset=utf-8']],
  ['/admissions.js', ['admissions.js', 'text/javascript; charset=utf-8']],
  ['/exam-documents.js', ['exam-documents.js', 'text/javascript; charset=utf-8']],
  ['/speech-worker.js', ['speech-worker.js', 'text/javascript; charset=utf-8']],
  ['/speech-terms.js', ['speech-terms.js', 'text/javascript; charset=utf-8']],
  ['/speech-context.js', ['speech-context.js', 'text/javascript; charset=utf-8']],
  ['/college-voice.js', ['college-voice.js', 'text/javascript; charset=utf-8']],
  ['/college-spoken-names.js', ['college-spoken-names.js', 'text/javascript; charset=utf-8']],
  ['/telugu-asr.js', ['telugu-asr.js', 'text/javascript; charset=utf-8']],
  ['/catalog.js', ['catalog.js', 'text/javascript; charset=utf-8']],
  ['/josaa-2026.js', ['josaa-2026.js', 'text/javascript; charset=utf-8']],
  ['/words.js', ['words.js', 'text/javascript; charset=utf-8']],
  ['/voice-start.wav', ['voice-start.wav', 'audio/wav']],
  ['/mark.svg', ['mark.svg', 'image/svg+xml']],
  ['/speech/index.json', ['speech/index.json', 'application/json; charset=utf-8']],
]);

const server = createServer(async (req, res) => {
  res.setHeader('content-security-policy', "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; media-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('permissions-policy', 'microphone=(self), camera=(), geolocation=()');
  res.setHeader('cache-control', 'no-store');
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { allow: 'GET, HEAD' }).end();
      return;
    }
    if (path === '/healthz') {
      res.writeHead(200, { 'content-type': 'text/plain' }).end(req.method === 'HEAD' ? undefined : 'ok\n');
      return;
    }
    const sound = /^\/speech\/(?:en|te|hi)-\d{1,3}\.wav$/.test(path);
    const speechAsset = /^\/recognition\/(?:(?:transformers\.min\.js|ort-wasm-simd-threaded\.jsep\.(?:mjs|wasm))|models\/onnx-community\/(?:whisper-base|moonshine-base-ONNX)\/(?:[a-z_]+\.json|onnx\/(?:encoder_model|decoder_model_merged)_quantized\.onnx))$/.test(path);
    const indicAsset = /^\/recognition\/(?:ort\.bundle\.min\.mjs|silero-vad-v6\.2\.1\.onnx|(?:silero|moonshine)-license\.txt|indic-(?:te|hi)\/(?:model\.int8\.onnx\.[012]|vocab\.txt))$/.test(path);
    const types = { js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
      txt: 'text/plain; charset=utf-8', json: 'application/json', onnx: 'application/octet-stream', wasm: 'application/wasm' };
    const asset = assets.get(path) || (sound ? [path.slice(1), 'audio/wav']
      : (speechAsset || indicAsset) ? [path.slice(1), types[path.split('.').at(-1)] || 'application/octet-stream'] : null);
    if (!asset) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
      return;
    }
    const file = new URL('./public/' + asset[0], import.meta.url);
    const { size } = await stat(file);
    if (speechAsset || indicAsset) res.setHeader('cache-control', 'public, max-age=86400');
    res.writeHead(200, { 'content-type': asset[1], 'content-length': size });
    if (req.method === 'HEAD') res.end();
    else await pipeline(createReadStream(file), res);

  } catch (error) {
    if (!res.headersSent) res.writeHead(error.code === 'ENOENT' ? 404 : 500);
    res.end();
  }
});

server.requestTimeout = 8000;
server.listen(Number(process.env.PORT || 8080), '0.0.0.0', () => {
  console.log('Aloka is listening on port ' + server.address().port);
});
