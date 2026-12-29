// Hindi and Bengali speech. eSpeak NG turns the text into sounds, then Kokoro (Hindi) or Piper (Bengali) speaks them.
import fs from 'node:fs/promises';
import path from 'node:path';

/** Sounds for each line of text. A line must not hold sentence punctuation in its middle. */
async function sounds(language, text) {
  const { default: ESpeakNg } = await import('espeak-ng');
  const e = await ESpeakNg({ arguments: ['--phonout', 'out', '-q', '-b', '1', '--ipa', '-v', language, '-f', 'in.txt'], print() {}, printErr() {}, preRun: [(m) => m.FS.writeFile('in.txt', text)] });
  return e.FS.readFile('out', { encoding: 'utf8' }).replace(/\([a-z-]+\)/g, '').replace(/[\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
}

/** Sounds for a sentence, keeping the punctuation that shapes the melody. */
export async function phonemes(language, text) {
  let out = '';
  for (const part of text.match(/[^,;:.!?।॥—]+|[,;:.!?।॥—]+/g) ?? []) {
    if (/^[,;:.!?।॥—]/.test(part)) out += part[0].replace(/[।॥]/, '.').replace('—', ',');
    else if (/[\p{L}\p{N}]/u.test(part)) out += (out ? ' ' : '') + await sounds(language, part.replace(/["“”‘’()]/g, ' ').trim());
  }
  return out;
}

/** How long each word takes compared with the others: its number of sounds, plus a pause for punctuation. */
export async function wordWeights(language, words) {
  const out = [];
  for (const w of words) {
    const p = await sounds(language, w.replace(/[^\p{L}\p{M}\p{N}]/gu, ' '));
    out.push(Math.max(2, p.replace(/[ˈˌʰ\u0303 ]/g, '').length) + 0.6 + (/[,;:—]$/.test(w) ? 4 : 0));
  }
  return out;
}

export async function hindi(tts, text, { voice, speed }) {
  const { input_ids } = tts.tokenizer((await phonemes('hi', text)).normalize('NFD').replace(/g/g, 'ɡ'), { truncation: true });
  return (await tts.generate_from_ids(input_ids, { voice, speed })).audio;
}

let piper;
/** Downloads the model once, next to the other voices. */
async function load(model, modelsDir) {
  const dir = path.join(modelsDir, model.repo), onnx = path.join(dir, `${model.file}.onnx`);
  const size = (await fs.stat(onnx).catch(() => null))?.size;
  if (size !== model.bytes) {
    console.log(`  getting the Bengali voice (${Math.round(model.bytes / 1e6)} MB, first time only)`);
    await fs.mkdir(dir, { recursive: true });
    for (const f of [`${model.file}.onnx.json`, `${model.file}.onnx`]) {
      const r = await fetch(`https://huggingface.co/${model.repo}/resolve/main/${model.dir}/${f}`);
      if (!r.ok) throw new Error(`Could not download the Bengali voice (${r.status}). Check the internet connection and try again.`);
      await fs.writeFile(path.join(dir, f), Buffer.from(await r.arrayBuffer()));
    }
    if ((await fs.stat(onnx)).size !== model.bytes) { await fs.rm(onnx); throw new Error('The Bengali voice did not download completely. Try again.'); }
  }
  const { default: ort } = await import('onnxruntime-node');
  return { ort, config: JSON.parse(await fs.readFile(`${onnx}.json`, 'utf8')), session: await ort.InferenceSession.create(onnx) };
}

/** Bengali speech at 24 kHz. */
export async function bengali(text, { speaker, model, speed }, modelsDir, rate) {
  piper ??= await load(model, modelsDir);
  const { ort, config, session } = piper, map = config.phoneme_id_map, ids = [...map['^'], ...map._];
  for (const s of (await phonemes('bn', text)).normalize('NFD')) if (map[s]) ids.push(...map[s], ...map._);
  ids.push(...map.$);
  const { noise_scale, noise_w } = config.inference;
  const r = await session.run({
    input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
    scales: new ort.Tensor('float32', Float32Array.of(noise_scale, 1 / speed, noise_w), [3]),
    sid: new ort.Tensor('int64', BigInt64Array.of(BigInt(speaker)), [1]),
  });
  const a = r.output.data; let top = 0.01; for (const x of a) top = Math.max(top, Math.abs(x));
  const out = new Float32Array(Math.floor((a.length * rate) / model.rate)), gain = 0.7 / top;
  for (let i = 0; i < out.length; i++) { const x = (i * model.rate) / rate, j = Math.floor(x); out[i] = gain * (a[j] + (x - j) * ((a[j + 1] ?? 0) - a[j])); }
  return out;
}

/** Second each word starts: spread by weight, then pulled to the real pause after a comma. */
export function spread(clip, words, weights, rate) {
  const total = weights.reduce((x, y) => x + y, 0), len = clip.length / rate, step = Math.floor(rate / 100), loud = [];
  for (let i = 0; i + step <= clip.length; i += step) { let s = 0; for (let k = i; k < i + step; k++) s += clip[k] * clip[k]; loud.push(Math.sqrt(s / step)); }
  const floor = Math.max(...loud) * 0.05, gaps = [];
  for (let i = 0, from = -1; i <= loud.length; i++) { if (loud[i] < floor) { if (from < 0) from = i; } else { if (from > 0 && i - from >= 7) gaps.push([from / 100, i / 100]); from = -1; } }
  const known = [[0, 0.03]]; let sum = 0;
  words.forEach((w, i) => {
    sum += weights[i];
    if (i === words.length - 1 || !/[,;:—]$/.test(w)) return;
    const guess = (sum / total) * len, near = gaps.filter(([a, b]) => b > known.at(-1)[1] + 0.1 && Math.abs(b - guess) < Math.max(0.5, len * 0.18)).sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
    if (near) known.push([i + 1, near[1]]);
  });
  known.push([words.length, len]);
  const starts = [];
  for (let n = 0; n < known.length - 1; n++) {
    const [i0, t0] = known[n], [i1, t1] = known[n + 1], span = weights.slice(i0, i1), all = span.reduce((x, y) => x + y, 0);
    let t = t0; for (const w of span) { starts.push(t); t += ((t1 - t0) * w) / all; }
  }
  return starts;
}
