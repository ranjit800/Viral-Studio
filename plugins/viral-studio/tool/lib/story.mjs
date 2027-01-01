// The natural storytellers: Chatterbox by Resemble AI (MIT), run on this computer with onnxruntime.
// English has its own model. Hindi uses the many-language one.
// Each file in lib/storytellers/ holds what the model needs to know about one speaker, worked out once from a
// recording that may be used for this (see README.md). So the part of the model that listens to recordings is not downloaded.
import fs from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline as pipe } from 'node:stream/promises';

// The part that turns the model's sound codes into a voice comes from Chatterbox Turbo: it takes the same codes, is half the size and five times as fast.
const TURBO = 'ResembleAI/chatterbox-turbo-ONNX', CORES = { en: ['onnx-community/chatterbox-ONNX', 61640704], hi: ['onnx-community/chatterbox-multilingual-ONNX', 68390912] };
const filesOf = ([core, words]) => [
  [core, 'tokenizer.json'], [core, 'tokenizer_config.json'], [core, 'onnx/embed_tokens.onnx'], [core, 'onnx/embed_tokens.onnx_data', words],
  [core, 'onnx/language_model_q4.onnx'], [core, 'onnx/language_model_q4.onnx_data', 353621248],
  [TURBO, 'onnx/conditional_decoder_q4.onnx'], [TURBO, 'onnx/conditional_decoder_q4.onnx_data', 246397384],
];
const START = 6561, STOP = 6562, SILENCE = 4299, LAYERS = 30, HEADS = 16, DIM = 64;
const size = (f) => fs.stat(f).then((s) => s.size, () => -1);

/** Downloads a file in pieces, and goes on where it stopped when the connection drops. */
async function get(url, file, bytes) {
  const have = await size(file);
  if (have > 0 && (!bytes || have === bytes)) return;
  await fs.mkdir(path.dirname(file), { recursive: true });
  const part = `${file}.part`; let error;
  for (let tries = 0; tries < 8; tries++) {
    try {
      let at = Math.max(0, await size(part)); if (bytes && at > bytes) { await fs.rm(part); at = 0; }
      if (!bytes || at < bytes) {
        const r = await fetch(url, { headers: at ? { range: `bytes=${at}-` } : {} });
        if (!r.ok) throw new Error(`the server answered ${r.status}`);
        await pipe(Readable.fromWeb(r.body), createWriteStream(part, { flags: at && r.status === 206 ? 'a' : 'w' }));
      }
      if (bytes && (await size(part)) !== bytes) throw new Error('the file is not complete');
      await fs.rename(part, file); return;
    } catch (e) { error = e; await new Promise((ok) => setTimeout(ok, 1500)); }
  }
  throw new Error(`Could not download the storyteller voice (${error.message}). Check the internet connection and run the same command again. It goes on where it stopped.`);
}

const ready = {};
async function load(models, language) {
  if (ready[language]) return ready[language];
  const CORE = CORES[language][0], FILES = filesOf(CORES[language]);
  const at = (repo, f) => path.join(models ?? 'models', repo, f), ort = (await import('onnxruntime-node')).default;
  let missing = 0; for (const [repo, f, bytes = 0] of FILES) if (bytes && (await size(at(repo, f))) !== bytes) missing += bytes;
  if (missing) console.log(`  downloading the storyteller voice, ${Math.round(missing / 1e6)} MB, the first time only`);
  for (const [repo, f, bytes] of FILES) await get(`https://huggingface.co/${repo}/resolve/main/${f}`, at(repo, f), bytes);
  console.log('  loading the storyteller voice');
  const lib = await import('@huggingface/transformers'), Tok = lib.PreTrainedTokenizer ?? lib.default.PreTrainedTokenizer, json = async (f) => JSON.parse(await fs.readFile(at(CORE, f), 'utf8'));
  const tokens = new Tok(await json('tokenizer.json'), await json('tokenizer_config.json'));
  const open = (repo, f) => ort.InferenceSession.create(at(repo, `onnx/${f}.onnx`), { logSeverityLevel: 3 });
  const embed = await open(CORE, 'embed_tokens'), talk = await open(CORE, 'language_model_q4'), decode = await open(TURBO, 'conditional_decoder_q4');
  return (ready[language] = { ort, tokens, embed, talk, decode });
}

const people = {};
/** A storyteller file: a line of JSON with the shapes, then the numbers. Large parts are stored as 16-bit whole numbers. */
async function person(name) {
  if (people[name]) return people[name];
  const b = await fs.readFile(new URL(`./storytellers/${name}.bin`, import.meta.url)), cut = b.indexOf(10), head = JSON.parse(b.subarray(0, cut)); let at = cut + 1; const out = {};
  for (const { key, dims, scale } of head) {
    const n = dims.reduce((x, y) => x * y), a = new Int16Array(b.buffer.slice(b.byteOffset + at, b.byteOffset + at + n * 2)); at += n * 2;
    out[key] = { dims, data: scale ? Float32Array.from(a, (x) => x * scale) : BigInt64Array.from(a, BigInt) };
  }
  return (people[name] = out);
}

/** Says one or two sentences. The same text, voice and try always give the same sound. */
export async function tell(text, { speaker, language = 'en', feeling = 0.6, seed = 1 }, models) {
  const { ort, tokens, embed, talk, decode } = await load(models, language), who = await person(speaker), T = ort.Tensor;
  // The Hindi word list does not name its own start and stop marks, so they are added here.
  const ids = language === 'en' ? Array.from(tokens(text).input_ids.data, Number) : [6563, 255, ...Array.from(tokens(`[${language}]${text.toLowerCase().normalize('NFKD').replace(/\s+/g, '[SPACE]')}`, { add_special_tokens: false }).input_ids.data, Number), 0, START, START], exaggeration = new T('float32', [feeling], [1]);
  const look = async (list, places) => (await embed.run({ input_ids: new T('int64', BigInt64Array.from(list, BigInt), [1, list.length]), position_ids: new T('int64', BigInt64Array.from(places, BigInt), [1, list.length]), exaggeration })).inputs_embeds;
  let s = seed >>> 0; const chance = () => { s = (s + 0x6d2b79f5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const first = await look(ids, ids.map((id, i) => (id >= START ? 0 : i - 1))), c = who.audio_features, width = c.dims[2];
  const joined = new Float32Array(c.data.length + first.data.length); joined.set(c.data); joined.set(first.data, c.data.length);
  let input = new T('float32', joined, [1, joined.length / width, width]), seen = joined.length / width, past = {};
  for (let i = 0; i < LAYERS; i++) for (const k of ['key', 'value']) past[`past_key_values.${i}.${k}`] = new T('float32', new Float32Array(0), [1, HEADS, 0, DIM]);
  const said = [], used = new Set([START]), most = Math.min(900, 60 + text.length * 4);
  for (let i = 0; i < most; i++) {
    const r = await talk.run({ inputs_embeds: input, attention_mask: new T('int64', new BigInt64Array(seen).fill(1n), [1, seen]), ...past });
    const all = r.logits.data, n = r.logits.dims[2], p = all.slice(all.length - n);
    for (const u of used) p[u] = p[u] < 0 ? p[u] * 1.2 : p[u] / 1.2;
    let top = -Infinity; for (const x of p) if (x > top) top = x;
    let sum = 0; for (let j = 0; j < n; j++) { const q = Math.exp((p[j] - top) / 0.8); p[j] = q < 0.05 ? 0 : q; sum += p[j]; }
    let dice = chance() * sum, id = 0; for (let j = 0; j < n; j++) { dice -= p[j]; if (p[j] && dice <= 0) { id = j; break; } if (p[j]) id = j; }
    if (id === STOP) break;
    said.push(id); used.add(id); seen++; input = await look([id], [i + 1]);
    for (const key of Object.keys(past)) past[key] = r[key.replace('past_key_values', 'present')];
  }
  const heard = [...who.audio_tokens.data, ...said.map(BigInt), ...Array(3).fill(BigInt(SILENCE))];
  const { waveform } = await decode.run({ speech_tokens: new T('int64', BigInt64Array.from(heard), [1, heard.length]), speaker_embeddings: new T('float32', who.speaker_embeddings.data, who.speaker_embeddings.dims), speaker_features: new T('float32', who.speaker_features.data, who.speaker_features.dims) });
  return Float32Array.from(waveform.data);
}
