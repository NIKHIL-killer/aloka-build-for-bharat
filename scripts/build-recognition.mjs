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
const indicModel = 'parismitaglobalsolutions/indicconformer-sherpa-onnx';
const indicRevision = '9721eb71eea141fae0982cfcdb9dd2e3d4953c4a';
const revision = '27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c';

async function download(url, path) {
  await exec('curl', ['--fail', '--silent', '--show-error', '--location', '--retry', '3',
    '--connect-timeout', '15', '--max-time', '210', url, '-o', path]);
}

export async function buildRecognition(publicDir) {
  const dir = join(publicDir, 'recognition');
  const modelDir = join(dir, 'models', model);
  const temporary = mkdtempSync(join(tmpdir(), 'aloka-asr-'));

  const indicPacks = {
    te:'710f176e33080f1be84b4f38bb5f33be3f522dcf4f191bf4d5cc89f7a85924f3',
    hi:'915c71e04dd7e5378a4057fdebb252b3a587188e4e99db6d7ce0909ad5ad05fa',
  };
  for (const lang of Object.keys(indicPacks)) mkdirSync(join(dir, 'indic-' + lang), { recursive: true });
  mkdirSync(join(modelDir, 'onnx'), { recursive: true });
  try {
    const tarball = join(temporary, 'runtime.tgz');
    const pkg = 'https://registry.npmjs.org/@huggingface';
    const sileroSource = 'https://raw.githubusercontent.com/snakers4/silero-vad/7e30209a3e901f9842f81b225f3e93d8199902b1/';
    await Promise.all([
      ...[
        ['src/silero_vad/data/silero_vad.onnx', 'silero-vad-v6.2.1.onnx', '1a153a22f4509e292a94e67d6f9b85e8deb25b4988682b7e174c65279d8788e3'],
        ['LICENSE', 'silero-license.txt', '2e63e9a38b6e8fc0c7bc37ce174caca1862870856c6daf5697cfb785e925520b'],
      ].map(async ([source,file,checksum]) => {
        const destination = join(dir,file);
        await download(sileroSource + source,destination);
        if (createHash('sha256').update(readFileSync(destination)).digest('hex') !== checksum)
          throw new Error('Silero dependency checksum mismatch: ' + file);
      }),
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
      ...Object.entries(indicPacks).flatMap(([lang,hash]) =>
        Object.entries({'model.int8.onnx':hash,
          'vocab.txt':'ee60967630213f31951817ac8b402b92ec18cce80718a24a49b388e56672dfb2'}).map(async ([file, checksum]) => {
            const destination = join(dir, 'indic-' + lang, file);
            await download('https://huggingface.co/' + indicModel + '/resolve/' + indicRevision + '/' +
              (file === 'vocab.txt' ? 'tokens.txt' : lang + '/' + file), destination);
            const bytes = readFileSync(destination);
            if (createHash('sha256').update(bytes).digest('hex') !== checksum) throw new Error('Indic ASR checksum mismatch: ' + lang);
            if (file.endsWith('.onnx')) {
              const size = 64 * 1024 * 1024;
              for (let offset = 0, i = 0; offset < bytes.length; offset += size, i++)
                writeFileSync(destination + '.' + i, bytes.subarray(offset, offset + size));
              rmSync(destination);
            }
          })),
      ...['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer_config.json',
        'tokenizer.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx']
        .map(file => download('https://huggingface.co/' + model + '/resolve/' + revision + '/' + file, join(modelDir, file))),
    ]);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
