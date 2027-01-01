// Voice, word timing and sound effects. Everything is mono, 24 kHz, Float32.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { voiceOf } from './voices.mjs';
import { FS, play, own, beatOf, isTrack, isFile } from './music.mjs';
import { tell } from './story.mjs';
import { hindi, bengali, wordWeights, spread } from './indic.mjs';

export const RATE = 24000;
const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
let tts, models;

/** Keeps the downloaded voice outside node_modules, so a reinstall doesn't fetch it again. */
export async function modelsIn(dir) { models = dir; const lib = await import('@huggingface/transformers'); (lib.env ?? lib.default.env).cacheDir = dir; }

async function speak(text, { voice, speed, feeling, info }, cacheDir) {
  if (info.engine === 'story') return story(text, { voice, feeling, info }, cacheDir);
  const key = crypto.createHash('sha1').update(JSON.stringify([MODEL, text, voice, speed])).digest('hex').slice(0, 16);
  const file = path.join(cacheDir, `${key}.f32`);
  try {
    const b = await fs.readFile(file);
    return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  } catch {}
  if (info.engine === 'kokoro' && !tts) {
    console.log('  loading the voice (the first run downloads about 200 MB)');
    const { KokoroTTS } = await import('kokoro-js');
    tts = await KokoroTTS.from_pretrained(MODEL, { dtype: 'q8', device: 'cpu' });
  }
  const out = trim(info.language === 'bn' ? await bengali(text, { ...info, speed }, models, RATE) : info.language === 'hi' ? await hindi(tts, text, { voice, speed }) : (await tts.generate(text, { voice, speed })).audio);
  await fs.mkdir(cacheDir, { recursive: true });
  await fs.writeFile(file, Buffer.from(out.buffer, out.byteOffset, out.byteLength));
  return out;
}

/** A storyteller can swallow a word. So each line is listened to, and said again when words are missing. The best of four is kept. */
async function story(text, { voice, feeling, info }, cacheDir) {
  const key = crypto.createHash('sha1').update(JSON.stringify([info.language === 'en' ? 'story-1' : 'story-2', text, voice, feeling])).digest('hex').slice(0, 16), file = path.join(cacheDir, `${key}.f32`);
  try { const b = await fs.readFile(file); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); } catch {}
  const words = text.split(/\s+/), { language } = info, enough = language === 'en' ? 0.999 : 0.8; let best; // the Hindi listener makes small mistakes of its own
  for (let n = 0; n < 4 && !(best?.score >= enough); n++) {
    const clip = level(trim(await tell(text, { speaker: info.speaker, language, feeling, seed: parseInt(key.slice(0, 7), 16) + n }, models), 0.09));
    const heard = (await hear(clip, language)).map((h) => h[0]), pace = text.length / (clip.length / RATE); let k = 0, got = 0;
    if (language === 'en') { for (const w of words) { const j = heard.findIndex((h, i) => i >= k && i < k + 4 && alike(h, plain(w))); if (j >= 0) { k = j + 1; got++; } } got /= words.length; }
    else got = overlap(bones(words.filter((w) => /[\u0900-\u097f]/.test(w)).map(plain).join('')), bones(heard.join('')));
    const first = plain(words[0]), extra = language === 'en' ? heard.length > 1 && !alike(heard[0], first) && alike(heard[1], first) : !opens(words, heard); // a stray sound before the line, or a lost first word
    // Too fast means a part is missing. Too slow, or many more words than the text has, means it went on talking.
    const score = got - (pace > 24 || pace < 8 ? 0.5 : 0) - Math.max(0, heard.length - words.length - (language === 'en' ? 1 : 5)) * 0.05 - (extra ? (language === 'en' ? 0.15 : 0.3) : 0);
    if (!best || score > best.score) best = { score, clip };
  }
  if (best.score < (language === 'en' ? 0.8 : 0.7)) console.log(`  LISTEN to this line, it may be unclear: "${text}"`);
  await fs.mkdir(cacheDir, { recursive: true });
  await fs.writeFile(file, Buffer.from(best.clip.buffer, best.clip.byteOffset, best.clip.byteLength));
  return best.clip;
}

/** Brings every line to the same loudness, with soft ends. */
function level(a) {
  let sum = 0, n = 0; for (const x of a) if (Math.abs(x) > 0.01) { sum += x * x; n++; }
  const top = a.reduce((m, x) => Math.max(m, Math.abs(x)), 0.001), gain = Math.min(0.085 / Math.sqrt(sum / Math.max(1, n)), 0.9 / top), fade = RATE * 0.01;
  return a.map((x, i) => x * gain * Math.min(1, i / fade, (a.length - 1 - i) / fade));
}

const SMALL = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const digits = (w) => TENS[w] ? String(TENS[w]) : SMALL.includes(w) ? String(SMALL.indexOf(w)) : w;
// Hindi: only the consonants count, without breath or the exact place of the tongue, because the listener often spells those wrong.
const SAME = { ख: 'क', घ: 'ग', छ: 'च', झ: 'ज', ठ: 'त', ट: 'त', थ: 'त', ढ: 'द', ड: 'द', ध: 'द', फ: 'प', भ: 'ब', ण: 'न', ञ: 'न', ङ: 'न', श: 'स', ष: 'स' };
const bones = (w) => [...w.normalize('NFKD')].filter((c) => !/[\p{M}]/u.test(c)).map((c) => SAME[c] ?? (/[\u0904-\u0914]/.test(c) ? 'अ' : c)).join('');
const NUMBER = /^(शून्य|एक|दो|तीन|चार|पा[ँं]च|छह|छः|सात|आठ|नौ|दस|ग्यारह|बारह|.*(रह|ीस|तीस|लीस|चास|पन|साठ|सठ|त्तर|स्सी|ासी|ब्बे|नवे)|सौ|हज़ार|हजार|लाख|करोड़)$/;
/** How much of the first text is in the second, in the same order, from 0 to 1. Hindi words are often split or joined in another place, so this looks at letters. */
function overlap(a, b) {
  let row = new Array(b.length + 1).fill(0);
  for (const x of a) { const next = [0]; for (let j = 1; j <= b.length; j++) next[j] = x === b[j - 1] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1]); row = next; }
  return a.length ? row[b.length] / a.length : 1;
}
/** Hindi: whether the first word is there, right at the start. One consonant may be wrong in a longer word. */
function opens(words, heard) {
  if (/\d/.test(heard[0] ?? '') || !/[\u0900-\u097f]/.test(words[0])) return true;
  const a = bones(plain(words[0])), b = bones(heard.slice(0, 2).join('')).slice(0, a.length + 1);
  return overlap(a, b) >= (a.length > 2 ? 0.6 : 0.5) && (a[0] === b[0] || a[1] === b[0] || a[1] === b[1]);
}
/** The same word, or close enough: 40 for forty, meters for metres, and small slips in long or unusual words. */
function alike(a, b) {
  if (/[\u0900-\u097f]/.test(b)) { if (/^\d/.test(a)) return NUMBER.test(b); a = bones(a); b = bones(b); } else { a = digits(a); b = digits(b); }
  if (a === b) return true;
  const most = Math.floor(Math.min(a.length, b.length) / 3); if (!most || Math.abs(a.length - b.length) > most) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length] <= most;
}

const asr = {};
/** What a clip says: [word, second it starts]. */
async function hear(clip, language = 'en') {
  if (!asr[language]) {
    if (language !== 'en') console.log('  loading the listener that checks the Hindi words (the first time downloads about 250 MB)');
    const lib = await import('@huggingface/transformers');
    asr[language] = await (lib.pipeline ?? lib.default.pipeline)('automatic-speech-recognition', language === 'en' ? 'onnx-community/whisper-base.en_timestamped' : 'onnx-community/whisper-small_timestamped', { dtype: 'q8' });
  }
  const a = new Float32Array(Math.floor((clip.length * 2) / 3)); // 24 kHz to 16 kHz
  for (let i = 0; i < a.length; i++) { const x = i * 1.5, j = Math.floor(x); a[i] = clip[j] + (x - j) * ((clip[j + 1] ?? 0) - clip[j]); }
  return (await asr[language](a, { return_timestamps: 'word', ...(language !== 'en' && { language: 'hindi', task: 'transcribe', max_new_tokens: 200 }) })).chunks.map((c) => [plain(c.text), c.timestamp[0]]).filter((c) => c[0]);
}

/** Listens to a spoken sentence and returns the second each word starts, so pictures land on the words. */
async function listen(clip, words, cacheDir, language = 'en', long = words.map(weight)) {
  const key = crypto.createHash('sha1').update(Buffer.from(clip.buffer, clip.byteOffset, clip.byteLength)).update(words.join(' ')).digest('hex').slice(0, 16);
  const file = path.join(cacheDir, `${key}.words.json`);
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch {}
  const heard = await hear(clip, language);
  // Match in order. Words it misheard are spaced by length between the ones it got.
  const known = [[0, 0.03]]; let k = 0;
  words.forEach((w, i) => {
    const j = heard.findIndex((h, n) => n >= k && n < k + 4 && alike(h[0], plain(w)));
    if (j < 0) return;
    k = j + 1;
    if (i && heard[j][1] > known.at(-1)[1] + 0.04) known.push([i, heard[j][1]]);
  });
  known.push([words.length, clip.length / RATE]);
  const starts = [];
  for (let n = 0; n < known.length - 1; n++) {
    const [i0, t0] = known[n], [i1, t1] = known[n + 1], span = long.slice(i0, i1), total = span.reduce((x, y) => x + y, 0);
    let t = t0; for (const w of span) { starts.push(t); t += ((t1 - t0) * w) / total; }
  }
  await fs.writeFile(file, JSON.stringify(starts));
  return starts;
}

const plain = (w) => w.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');

function trim(a, keep = 0.03) {
  const quiet = 0.008, pad = RATE * keep;
  let s = 0, e = a.length - 1;
  while (s < e && Math.abs(a[s]) < quiet) s++;
  while (e > s && Math.abs(a[e]) < quiet) e--;
  return Float32Array.from(a.subarray(Math.max(0, s - pad), Math.min(a.length, e + pad)));
}

const sentences = (t) => t.match(/[^.!?।॥]+[.!?।॥]+["']?|[^.!?।॥]+$/g).map((x) => x.trim()).filter(Boolean);
// Spoken length of a word is close to its letter count, plus a pause for punctuation.
/** A storyteller says the sentences of a beat in one breath, about 200 letters at most, because short lines on their own sound cut off. */
function breaths(t) {
  const out = [];
  for (const s of sentences(t)) if (out.length && out.at(-1).length + s.length < 200) out[out.length - 1] += ` ${s}`; else out.push(s);
  return out;
}
const weight = (w) => Math.max(2, w.replace(/[^\p{L}\p{M}\p{N}]/gu, '').length) + 1 + (/[,;:]$/.test(w) ? 3 : 0);

/** Speaks every beat and returns the timeline and the voice track. draft = estimated timing, no voice. */
export async function buildTimeline(video, { cacheDir, draft }) {
  if (video.voice === 'none') return silentTimeline(video);
  const info = voiceOf(video), voice = { voice: info.id, speed: video.speed ?? 1, feeling: video.feeling ?? 0.6, info };
  let t = 0.15;
  const beats = [], clips = [];
  for (const b of video.beats) {
    const beat = { id: b.id, start: beats.length ? t : 0, words: [] };
    for (const text of (info.engine === 'story' ? breaths : sentences)(b.say)) {
      const words = text.split(/\s+/);
      const clip = draft ? null : await speak(text, voice, cacheDir);
      const dur = draft ? words.reduce((s, w) => s + weight(w), 0) * 0.062 / voice.speed : clip.length / RATE;
      if (clip) clips.push({ at: t, clip });
      const total = words.reduce((s, w) => s + weight(w), 0);
      let c = 0;
      const starts = clip ? (info.language === 'en' ? await listen(clip, words, cacheDir) : info.engine === 'story' ? await listen(clip, words, cacheDir, info.language, await wordWeights(info.language, words)) : spread(clip, words, await wordWeights(info.language, words), RATE)) : words.map((w) => { const x = c; c += (dur * weight(w)) / total; return x; });
      words.forEach((w, i) => beat.words.push({ w, start: t + starts[i], end: t + (starts[i + 1] ?? dur), last: i === words.length - 1 || /[.!?।॥]["']?$/.test(w) }));
      t += dur + 0.16;
    }
    t += b.hold ?? 0.12;
    beat.end = t;
    beats.push(beat);
  }
  t += video.outro ?? 0.6;
  beats.at(-1).end = t;
  const track = new Float32Array(Math.ceil(t * RATE));
  for (const { at, clip } of clips) add(track, clip, at, 1);
  return { timeline: { duration: t, beats }, track };
}

/** Without a voice, the music sets the time. Every scene lasts a number of musical beats: "count". */
function silentTimeline(video) {
  const q = beatOf(video); let t = 0;
  const beats = video.beats.map((b) => { if (!(b.count > 0)) throw new Error(`"${b.id}" needs "count", the number of musical beats it lasts, because this video has no voice.`); const beat = { id: b.id, start: t, words: [], end: t + b.count * q }; t = beat.end; return beat; });
  t += video.outro ?? 1.2; beats.at(-1).end = t;
  return { timeline: { duration: t, beats, q }, track: new Float32Array(Math.ceil(t * RATE)) };
}

function add(track, clip, at, gain) {
  const o = Math.round(at * RATE);
  for (let i = 0; i < clip.length && o + i < track.length; i++) if (o + i >= 0) track[o + i] += clip[i] * gain;
}

/** "hook", "hook.end" or "hook:word" (the moment that word is said; without a voice "hook:3", three musical beats in), plus an optional offset like "+0.3". */
export function when(timeline, ref) {
  const m = /^([\w-]+)(?:(\.end)|:([^+]+?))?(?:([+-][\d.]+))?$/.exec(ref);
  const beat = m && timeline.beats.find((b) => b.id === m[1]);
  if (!beat) throw new Error(`Unknown time "${ref}"`);
  let t = m[2] ? beat.end : beat.start;
  if (m[3] && timeline.q) { if (!Number.isFinite(Number(m[3]))) throw new Error(`"${ref}": this video has no voice, so use a number of musical beats, such as "${m[1]}:2"`); t += Number(m[3]) * timeline.q; }
  else if (m[3]) {
    const w = beat.words.find((x) => plain(x.w) === plain(m[3]));
    if (!w) throw new Error(`"${m[3]}" is not said in "${m[1]}"`);
    t = w.start;
  }
  return t + Number(m[4] ?? 0);
}

// ---- Sound effects, made from scratch so there is nothing to license ----
const noise = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 1073741823.5) - 1; })();

const makers = {
  // Steady engine drone.
  hum(n) {
    const a = new Float32Array(n); let lp = 0, lp2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      lp += 0.05 * (noise() - lp); lp2 += 0.05 * (lp - lp2);
      a[i] = 0.35 * Math.sin(6.2832 * 110 * t) + 0.22 * Math.sin(6.2832 * 166 * t + 1) + 0.12 * Math.sin(6.2832 * 221 * t) + 3.2 * lp2;
      a[i] *= 0.9 + 0.1 * Math.sin(6.2832 * 1.7 * t);
    }
    return a;
  },
  whoosh(n) {
    const a = new Float32Array(n); let lp = 0;
    for (let i = 0; i < n; i++) { const p = i / n, e = Math.sin(Math.PI * p) ** 2; lp += (0.03 + 0.22 * e) * (noise() - lp); a[i] = lp * e; }
    return a;
  },
  pop(n) {
    const a = new Float32Array(n); let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE; ph += (6.2832 * (260 + 420 * Math.exp(-t * 45))) / RATE; a[i] = Math.sin(ph) * Math.exp(-t * 28); }
    return a;
  },
  clap(n) {
    const a = new Float32Array(n); let hp = 0;
    for (let i = 0; i < n; i++) { const t = i / RATE, x = noise(); hp += 0.25 * (x - hp); a[i] = (x - hp) * (Math.exp(-t * 55) + 0.5 * Math.exp(-Math.abs(t - 0.012) * 300)); }
    return a;
  },
};
// Bigger sounds, for product videos.
Object.assign(makers, {
  boom(n) { const a = new Float32Array(n); let ph = 0, lp = 0; for (let i = 0; i < n; i++) { const t = i / RATE; ph += (6.2832 * (38 + 90 * Math.exp(-t * 14))) / RATE; lp += 0.2 * (noise() - lp); a[i] = 1.5 * Math.sin(ph) * Math.exp(-t * 3.2) + 0.9 * lp * Math.exp(-t * 16); } return a; },
  riser(n) { const a = new Float32Array(n); let lp = 0, hp = 0, ph = 0; for (let i = 0; i < n; i++) { const p = i / n, x = noise(); lp += (0.02 + 0.5 * p * p) * (x - lp); hp += 0.02 * (lp - hp); ph += (6.2832 * (180 + 700 * p * p)) / RATE; a[i] = ((lp - hp) * 0.9 + 0.12 * Math.sin(ph)) * p ** 2.2 * Math.min(1, (1 - p) * 40); } return a; },
  splash(n) { const a = new Float32Array(n); let lp = 0, l2 = 0; const drops = Array.from({ length: 26 }, (_, i) => [0.05 + (((i * 137) % 97) / 97) * 0.8, 500 + ((i * 211) % 89) * 16]); for (let i = 0; i < n; i++) { const t = i / RATE; lp += 0.35 * (noise() - lp); l2 += 0.05 * (lp - l2); a[i] = (lp - l2) * (Math.exp(-t * 7) * Math.min(1, t * 90)) * 0.9 + 0.5 * Math.sin(6.2832 * (70 - 30 * t) * t) * Math.exp(-t * 9); for (const [at, f] of drops) { const u = t - at; if (u > 0 && u < 0.09) a[i] += 0.1 * Math.sin(6.2832 * (f + f * 5 * u) * u) * Math.exp(-u * 55); } } return a; },
  tick(n) { const a = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / RATE; a[i] = (Math.sin(6.2832 * 2100 * t) + 0.5 * Math.sin(6.2832 * 3400 * t)) * Math.exp(-t * 90) * 0.6; } return a; },
  shine(n) { const a = new Float32Array(n); [1318.5, 1760, 2217.5, 2637, 3520].forEach((f, k) => { const o = Math.floor(k * 0.055 * RATE); for (let i = o; i < n; i++) { const t = (i - o) / RATE; a[i] += 0.22 * Math.sin(6.2832 * f * t) * Math.exp(-t * 4.5) * Math.min(1, t * 300); } }); return a; },
});
const LENGTH = { whoosh: 0.45, pop: 0.18, clap: 0.2, boom: 1.4, riser: 1.6, splash: 1.1, tick: 0.08, shine: 1.2 };

const MOODS = [
  { chords: [[220, 277.18, 329.63], [174.61, 220, 329.63], [196, 246.94, 293.66], [164.81, 246.94, 293.66]], order: [0, 2, 1, 2, 0, 1, 2, 1] },
  { chords: [[196, 233.08, 293.66], [174.61, 220, 261.63], [155.56, 196, 233.08], [174.61, 220, 293.66]], order: [0, 1, 2, 1, 2, 1, 0, 2] },
  { chords: [[146.83, 220, 293.66], [130.81, 196, 261.63], [174.61, 220, 261.63], [164.81, 220, 277.18]], order: [0, 0, 1, 2, 0, 2, 1, 2] },
  { chords: [[164.81, 246.94, 329.63], [220, 261.63, 329.63], [196, 246.94, 392], [146.83, 220, 293.66]], order: [2, 1, 0, 1, 2, 0, 1, 0] },
];
/** Soft plucked background notes, quiet enough to leave the voice on top. Each video gets its own key, speed and pattern, and each chapter its own part. */
function bed(track, gain, silences, seed, parts) {
  const step = 0.27 + (seed % 5) * 0.02, key = 2 ** (((seed >> 3) % 7 - 3) / 12), total = track.length / RATE;
  for (let k = 0; k * step < total; k++) {
    const at = k * step; if (silences.some(([a, b]) => at >= a && at < b)) continue;
    const part = Math.max(0, parts.findLastIndex((p) => at >= p)); if (part && at < parts[part] + 1.2) continue; // a breath before each chapter
    const m = MOODS[(seed + part) % MOODS.length], c = m.chords[Math.floor(k / 8) % 4], f = key * c[m.order[k % 8]] * (k % 8 === 4 ? 2 : 1);
    const n = Math.floor(RATE * 0.7), a = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / RATE; a[i] = (Math.sin(6.2832 * f * t) + 0.3 * Math.sin(12.566 * f * t)) * Math.exp(-t * 7) * Math.min(1, t * 200); }
    add(track, a, at, gain);
  }
}

/** The finished sound. With a track or the person's own music it is stereo, { rate: 48000, channels: 2 }. Otherwise one channel at 24 kHz. */
export function sound(voice, video, timeline, { bin, dir }) {
  if (!isTrack(video.music) && !isFile(video.music)) return { data: mix(voice, video, timeline), rate: RATE, channels: 1 };
  const flat = mix(voice, { ...video, music: false }, timeline), drop = when(timeline, video.drop ?? timeline.beats[Math.min(1, timeline.beats.length - 1)].id), n = Math.ceil(timeline.duration * FS), silent = video.voice === 'none';
  const calm = (video.calm ?? []).map(([a, b]) => [when(timeline, a), when(timeline, b)]), q = beatOf(video), last = timeline.beats.at(-1).start;
  // The last chord falls on the last bar line that leaves it room to ring.
  const end = silent ? timeline.duration - (video.outro ?? 1.2) : drop + Math.floor((timeline.duration - 1.1 - drop) / (q * 4)) * q * 4;
  const [L, R] = isTrack(video.music) ? play(video.music, { duration: timeline.duration, drop, calm, end: Math.max(end, last) }) : own(bin, path.join(dir, video.music), { duration: timeline.duration, start: video.musicStart ?? 0 });
  const gain = video.musicGain ?? (silent ? 0.8 : 0.3), data = new Float32Array(n * 2); let env = 0;
  for (let i = 0; i < n; i++) {
    const x = i / 2, j = Math.floor(x), s = (flat[j] ?? 0) + (x - j) * ((flat[j + 1] ?? 0) - (flat[j] ?? 0)), v = Math.abs(voice[j] ?? 0);
    env += (v > env ? 0.002 : 0.00004) * (v - env); const duck = gain / (1 + env * 8); data[i * 2] = s + (L[i] ?? 0) * duck; data[i * 2 + 1] = s + (R[i] ?? 0) * duck;
  }
  const top = data.reduce((m, x) => Math.max(m, Math.abs(x)), 0); if (top > 0.98) for (let i = 0; i < data.length; i++) data[i] *= 0.98 / top;
  return { data, rate: FS, channels: 2 };
}

export function mix(voice, video, timeline) {
  const out = Float32Array.from(voice);
  const opens = (video.chapters ?? []).map((c) => timeline.beats.find((b) => b.id === c.beats[0].id).start);
  const seed = crypto.createHash('sha1').update(video.title ?? '').digest().readUInt16BE();
  if (video.music !== false) bed(out, video.musicGain ?? 0.035, (video.quiet ?? []).map(([a, b]) => [when(timeline, a), when(timeline, b)]), seed, opens);
  // A whoosh between scenes suits a Short. In a long video it marks the chapters only.
  timeline.beats.slice(1).filter(() => video.style !== 'studio' && video.voice !== 'none').filter((b) => video.format !== 'long' || opens.includes(b.start)).forEach((b) => add(out, makers.whoosh(RATE * 0.45), b.start - 0.12, 0.3));
  for (const s of [...(video.sfx ?? []), ...video.beats.flatMap((b) => b.sfx ?? [])]) {
    const at = when(timeline, s.at), len = s.until ? when(timeline, s.until) - at : LENGTH[s.type];
    const a = makers[s.type](Math.floor(len * RATE));
    if (s.until) {
      const fi = RATE * (s.fadeIn ?? 0.2), fo = RATE * (s.fadeOut ?? 0.2);
      for (let i = 0; i < a.length; i++) a[i] *= Math.min(1, i / fi, (a.length - i) / fo);
    }
    add(out, a, at, s.gain ?? 0.2);
  }
  const top = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0); if (top > 0.98) for (let i = 0; i < out.length; i++) out[i] *= 0.98 / top;
  return out;
}

export function wav(a, rate = RATE, channels = 1) {
  const b = Buffer.alloc(44 + a.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + a.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(channels, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2 * channels, 28);
  b.writeUInt16LE(2 * channels, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(a.length * 2, 40);
  for (let i = 0; i < a.length; i++) b.writeInt16LE(Math.max(-1, Math.min(1, a[i])) * 32767, 44 + i * 2);
  return b;
}
