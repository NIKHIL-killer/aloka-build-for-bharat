import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/guide.js', ['guide.js', 'text/javascript; charset=utf-8']],
  ['/words.js', ['words.js', 'text/javascript; charset=utf-8']],
  ['/mark.svg', ['mark.svg', 'image/svg+xml']],
]);

function say({ language, text }) {
  return new Promise((resolve, reject) => {
    const voice = { te: 'te', hi: 'hi', en: 'en-in' }[language];
    if (typeof voice !== 'string' || typeof text !== 'string' || !text.trim() || text.length > 600) {
      reject(Object.assign(new Error('Invalid speech request'), { status: 400 }));
      return;
    }
    const child = execFile('espeak-ng', ['-v', voice, '-s', '145', '--stdout', '--stdin'],
      { encoding: 'buffer', timeout: 4500, maxBuffer: 3_000_000 }, (error, output) => {
        if (error || !output?.length) reject(Object.assign(new Error('Local voice unavailable'), { status: 503 }));
        else {
          // The streamed WAV uses placeholder lengths; patch the finished buffer for strict players.
          if (output.length > 44 && output.subarray(36, 40).toString() === 'data') {
            output.writeUInt32LE(output.length - 8, 4);
            output.writeUInt32LE(output.length - 44, 40);
          }
          resolve(output);
        }
      });
    child.stdin.on('error', () => {});
    child.stdin.end(text);
  });
}

let activeVoices = 0;
async function apiSay(req, res) {
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host) {
    res.writeHead(403).end();
    return;
  }
  if (!req.headers['content-type']?.startsWith('application/json')) {
    res.writeHead(415).end();
    return;
  }
  if (activeVoices >= 3) {
    res.writeHead(429).end();
    return;
  }
  activeVoices++;
  try {
    let length = 0;
    const chunks = [];
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 4096) {
        res.writeHead(413).end();
        return;
      }
      chunks.push(chunk);
    }
    let data;
    try { data = JSON.parse(Buffer.concat(chunks)); } catch {
      res.writeHead(400).end();
      return;
    }
    if (!data || Array.isArray(data)) {
      res.writeHead(400).end();
      return;
    }
    const output = await say(data);
    res.writeHead(200, { 'content-type': 'audio/wav', 'content-length': output.length });
    res.end(output);
  } catch (error) {
    if (!res.headersSent) res.writeHead(error.status || 503);
    res.end();
  } finally {
    activeVoices--;
  }
}

const server = createServer(async (req, res) => {
  res.setHeader('content-security-policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; media-src 'self' blob:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('permissions-policy', 'microphone=(self), camera=(), geolocation=()');
  res.setHeader('cache-control', 'no-store');
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (path === '/api/say' && req.method === 'POST') return await apiSay(req, res);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { allow: 'GET, HEAD' }).end();
      return;
    }
    if (path === '/healthz') {
      res.writeHead(200, { 'content-type': 'text/plain' }).end(req.method === 'HEAD' ? undefined : 'ok\n');
      return;
    }
    const asset = assets.get(path);
    if (!asset) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
      return;
    }
    const content = await readFile(new URL('./public/' + asset[0], import.meta.url));
    res.writeHead(200, { 'content-type': asset[1], 'content-length': content.length });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

server.requestTimeout = 8000;
server.listen(Number(process.env.PORT || 8080), '0.0.0.0', () => {
  console.log('Aloka is listening on port ' + server.address().port);
});
