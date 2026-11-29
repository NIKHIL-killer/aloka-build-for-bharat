import { mkdirSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const runtime = '3.8.1';
const model = 'onnx-community/whisper-base';
const ort = '1.22.0-dev.20250409-89f8206ba4';
const telugu = 'parismitaglobalsolutions/indicconformer-sherpa-onnx';
const teluguRevision = '9721eb71eea141fae0982cfcdb9dd2e3d4953c4a';
const revision = '27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c';

async function download(url, path) {
  await exec('curl', ['--fail', '--silent', '--show-error', '--location', '--retry', '3',
    '--connect-timeout', '15', '--max-time', '210', url, '-o', path]);
}

export async function buildRecognition(publicDir) {
  const dir = join(publicDir, 'recognition');
  const modelDir = join(dir, 'models', model);
  const temporary = mkdtempSync(join(tmpdir(), 'aloka-asr-'));
  mkdirSync(join(dir, 'indic-te'), { recursive: true });
  mkdirSync(join(modelDir, 'onnx'), { recursive: true });
  try {
    const tarball = join(temporary, 'runtime.tgz');
    const pkg = 'https://registry.npmjs.org/@huggingface';
    await Promise.all([
      (async () => {
        await download(pkg + '/transformers/-/transformers-' + runtime + '.tgz', tarball);
        const digest = createHash('sha512').update(readFileSync(tarball)).digest('base64');
        if (digest !== 'tsTk4zVjImqdqjS8/AOZg2yNLd1z9S5v+7oUPpXaasDRwEDhB+xnglK1k5cad26lL5/ZIaeREgWWy0bs9y9pPA==') throw new Error('Speech runtime checksum mismatch');
        await exec('tar', ['-xzf', tarball, '-C', dir, '--strip-components=2',
          'package/dist/transformers.min.js', 'package/dist/ort-wasm-simd-threaded.jsep.mjs',
          'package/dist/ort-wasm-simd-threaded.jsep.wasm']);
        await exec('tar', ['-xzf', tarball, '-C', dir, '--strip-components=1', 'package/LICENSE']);
      })(),
      (async () => {
        const ortball = join(temporary, 'ort.tgz');
        await download('https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-' + ort + '.tgz', ortball);
        const digest = createHash('sha512').update(readFileSync(ortball)).digest('base64');
        if (digest !== '0uS76OPgH0hWCPrFKlL8kYVV7ckM7t/36HfbgoFw6Nd0CZVVbQC4PkrR8mBX8LtNUFZO25IQBqV2Hx2ho3FlbQ==')
          throw new Error('ONNX Runtime checksum mismatch');
        await exec('tar', ['-xzf', ortball, '-C', dir, '--strip-components=2', 'package/dist/ort.bundle.min.mjs']);
      })(),
      ...Object.entries({'model.int8.onnx':'710f176e33080f1be84b4f38bb5f33be3f522dcf4f191bf4d5cc89f7a85924f3',
        'vocab.txt':'ee60967630213f31951817ac8b402b92ec18cce80718a24a49b388e56672dfb2'}).map(async ([file, hash]) => {
          const destination = join(dir, 'indic-te', file);
          await download('https://huggingface.co/' + telugu + '/resolve/' + teluguRevision + '/' + (file === 'vocab.txt' ? 'tokens.txt' : 'te/' + file), destination);
          const bytes = readFileSync(destination);
          if (createHash('sha256').update(bytes).digest('hex') !== hash) throw new Error('Telugu ASR checksum mismatch');
          if (file.endsWith('.onnx')) {
            const size = 64 * 1024 * 1024;
            for (let offset = 0, i = 0; offset < bytes.length; offset += size, i++)
              writeFileSync(destination + '.' + i, bytes.subarray(offset, offset + size));
            rmSync(destination);
          }
        }),
      ...['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer_config.json',
        'tokenizer.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx']
        .map(file => download('https://huggingface.co/' + model + '/resolve/' + revision + '/' + file, join(modelDir, file))),
    ]);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
