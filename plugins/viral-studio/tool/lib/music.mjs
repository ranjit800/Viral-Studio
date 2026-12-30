// Background music. Every track is composed and played by this file, so there is nothing to license and nothing to credit.
// Stereo, 48 kHz. A person's own file can be used instead: see own().
import { spawnSync } from 'node:child_process';

export const FS = 48000;
const TAU = Math.PI * 2, hz = (n) => 440 * 2 ** ((n - 69) / 12);
// bpm; chords as MIDI notes, one for each bar; bass notes; how the parts play in sixteenths of a bar.
export const TRACKS = {
  pop: { name: 'Sunny pop', bpm: 120, swing: 0, chords: [[60, 64, 67, 71], [55, 62, 67, 71], [57, 60, 64, 69], [53, 60, 65, 69]], bass: [36, 43, 45, 41], kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14], shaker: true, bassAt: [2, 3, 6, 7, 10, 11, 14], stab: [0, 3, 6, 10, 12], lead: [[0, 12], [3, 14], [6, 16], [8, 19], [11, 16], [14, 14]], voice: 'pluck' },
  house: { name: 'Summer house', bpm: 122, swing: 0.06, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 67]], bass: [33, 29, 36, 31], kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14], open: true, shaker: true, bassAt: [2, 5, 6, 10, 13, 14], stab: [2, 5, 8, 11, 14], lead: [[4, 12], [7, 15], [10, 12], [15, 10]], voice: 'piano' },
  tropical: { name: 'Beach marimba', bpm: 104, swing: 0, chords: [[62, 66, 69], [57, 64, 69], [59, 62, 66], [55, 62, 67]], bass: [38, 45, 47, 43], kick: [0, 6, 8, 14], clap: [4, 12], hat: [2, 6, 10, 14], shaker: true, bassAt: [0, 3, 6, 10, 14], stab: [0, 3, 6, 8, 11, 14], lead: [[0, 12], [3, 16], [6, 19], [8, 16], [10, 14], [13, 12]], voice: 'marimba' },
  hype: { name: 'Hard and loud', bpm: 140, half: true, swing: 0, chords: [[57, 60, 64], [57, 60, 65], [55, 59, 62], [52, 56, 59]], bass: [33, 29, 31, 28], kick: [0, 7, 10], clap: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14], rolls: true, long: true, bassAt: [0, 7, 10], stab: [0, 6], lead: [[0, 12], [3, 12], [6, 15], [8, 14], [12, 7]], voice: 'bell' },
  lofi: { name: 'Slow and warm', bpm: 84, swing: 0.16, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]], bass: [29, 28, 38, 31], kick: [0, 7, 10], clap: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], soft: true, bassAt: [0, 7, 10], stab: [0, 7], lead: [[3, 12], [6, 14], [11, 9]], voice: 'keys' },
  luxe: { name: 'Calm and rich', bpm: 92, swing: 0, chords: [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]], bass: [38, 34, 41, 36], kick: [0, 10], clap: [8], hat: [4, 12], soft: true, pad: true, long: true, bassAt: [0, 10], stab: [0], lead: [[0, 12], [4, 7], [8, 15], [12, 14]], voice: 'piano' },
};
/** Length of one beat in seconds. */
export const beatOf = (video) => 60 / (video.bpm ?? TRACKS[video.music]?.bpm ?? 120);
export const isTrack = (m) => typeof m === 'string' && Object.hasOwn(TRACKS, m);
export const isFile = (m) => typeof m === 'string' && /\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(m);

let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
const env = (t, a, d) => Math.min(1, t / a) * Math.exp(-t * d);
// Notes. f is the pitch, t the time since it began, v 0 to 1 how bright.
const VOICES = {
  pluck: (f) => (t) => env(t, 0.002, 5) * (0.6 * Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 9) + 0.25 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 15) + 0.14 * Math.sin(TAU * 5 * f * t) * Math.exp(-t * 24)),
  marimba: (f) => (t) => env(t, 0.001, 7) * (0.9 * Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 3.93 * f * t) * Math.exp(-t * 22) + 0.1 * Math.sin(TAU * 9.2 * f * t) * Math.exp(-t * 60)),
  piano: (f) => (t) => { let s = 0; for (let h = 1; h < 9; h++) s += (Math.sin(TAU * f * h * Math.sqrt(1 + 0.0004 * h * h) * t) / h ** 1.25) * Math.exp(-t * (1.1 + h * 1.15)); return 0.55 * Math.min(1, t / 0.002) * s; },
  keys: (f) => (t) => env(t, 0.004, 2.2) * (0.75 * Math.sin(TAU * f * t + 0.9 * Math.exp(-t * 5) * Math.sin(TAU * f * t)) + 0.12 * Math.sin(TAU * 7 * f * t) * Math.exp(-t * 28)) * (1 + 0.13 * Math.sin(TAU * 4.6 * t)),
  bell: (f) => (t) => env(t, 0.002, 4) * 0.6 * Math.sin(TAU * f * t + 1.8 * Math.exp(-t * 6) * Math.sin(TAU * 3.01 * f * t)),
  pad: (f, len) => (t) => { let s = 0; for (const d of [0.996, 1, 1.0045]) for (let h = 1; h < 6; h++) s += Math.sin(TAU * f * d * h * t + h * d * 40) / h ** 1.9; return 0.2 * s * Math.min(1, t / 0.35) * Math.min(1, Math.max(0, len - t) / 0.4); },
};

/** Plays a track. drop: the second at which the drums come in, on a bar. calm: spans without drums. end: when the last chord rings. */
export function play(name, { duration, drop = 0, calm = [], end = duration - 1.4 }) {
  const T = TRACKS[name], q = 60 / T.bpm, six = q / 4, bar = q * 4, n = Math.ceil(duration * FS); seed = 11;
  const bus = () => [new Float32Array(n), new Float32Array(n)], music = bus(), drums = bus(), room = bus();
  const cache = new Map(), note = (key, len, make) => { if (!cache.has(key)) { const a = new Float32Array(Math.floor(len * FS)); const f = make(); for (let i = 0; i < a.length; i++) a[i] = f(i / FS) * Math.min(1, (a.length - i) / 480); cache.set(key, a); } return cache.get(key); };
  const put = (to, a, at, gain, pan = 0, send = 0) => { const o = Math.round(at * FS), l = gain * Math.cos((pan + 1) * Math.PI / 4) * 1.41, r = gain * Math.sin((pan + 1) * Math.PI / 4) * 1.41; for (let i = Math.max(0, -o); i < a.length && o + i < n; i++) { to[0][o + i] += a[i] * l; to[1][o + i] += a[i] * r; if (send) { room[0][o + i] += a[i] * l * send; room[1][o + i] += a[i] * r * send; } } };
  const kick = note('kick', 0.42, () => { let ph = 0; return (t) => { ph += (TAU * (47 + 150 * Math.exp(-t * 42) + 30 * Math.exp(-t * 9))) / FS; return Math.tanh(1.7 * Math.sin(ph) * Math.exp(-t * (T.soft ? 11 : 7))) + 0.25 * rnd() * Math.exp(-t * 320); }; });
  const clap = note('clap', 0.32, () => { let lp = 0, hp = 0; return (t) => { const x = rnd(); lp += 0.55 * (x - lp); hp += 0.12 * (lp - hp); const e = [0, 0.011, 0.023].reduce((s, d) => s + (t >= d ? Math.exp(-(t - d) * 230) : 0), 0) * 0.8 + (t > 0.023 ? Math.exp(-(t - 0.023) * 19) : 0); return (lp - hp) * e * 0.75 + (T.soft ? 0.3 * Math.sin(TAU * 185 * t) * Math.exp(-t * 26) : 0); }; });
  const hats = (d) => () => { let h1 = 0, h2 = 0; return (t) => { const x = rnd() * 0.7 + 0.3 * Math.sign(Math.sin(TAU * 5400 * t) + Math.sin(TAU * 7130 * t)); h1 += 0.62 * (x - h1); const y = x - h1; h2 += 0.62 * (y - h2); return 3 * (y - h2) * Math.exp(-t * d); }; };
  const hat = note('hat', 0.09, hats(T.soft ? 85 : 62)), open = note('open', 0.3, hats(13)), shake = note('shake', 0.1, () => { const f = hats(34)(); return (t) => f(t) * Math.min(1, t / 0.018); });
  const sub = (m, len) => note(`b${m}/${len.toFixed(3)}`, len, () => (t) => { const f = hz(m), g = T.long ? 1 + 0.6 * Math.exp(-t * 32) : 1; return Math.tanh(1.5 * (Math.sin(TAU * f * g * t) + 0.38 * Math.sin(TAU * 2 * f * t) + 0.16 * Math.sin(TAU * 3 * f * t))) * Math.min(1, t / 0.005) * Math.exp(-t * (T.long ? 1.9 : 3)) * 0.62; });
  const first = drop - Math.ceil(drop / bar - 1e-6) * bar, still = (t) => calm.some(([a, b]) => t >= a - 0.01 && t < b - 0.01);
  for (let k = 0; ; k++) {
    const st = k % 16, b = Math.floor(k / 16), at = first + k * six + (st % 2 ? T.swing * six : 0); if (first + k * six > end - 0.02) break;
    const c = T.chords[b % 4], full = at >= drop - 0.01 && !still(at), late = at >= drop + 4 * bar, gap = drop - at; // gap: the breath just before the drop
    if (T.pad && st === 0) c.forEach((m, j) => put(music, note(`p${m}`, bar + 0.4, () => VOICES.pad(hz(m), bar + 0.4)), at, 0.3, (j - 1.5) * 0.45, 0.5));
    if (T.stab.includes(st) && !(gap > 0.01 && gap < q * 0.9)) c.forEach((m, j) => put(music, note(`${T.voice}${m}`, 1.5, () => VOICES[T.voice](hz(m))), at + j * (T.soft ? 0.012 : 0.003), full ? 0.29 : 0.22, (j - 1.5) * 0.35, 0.3));
    for (const [s, up] of T.lead) if (s === st && (full ? b % 2 === 1 || late : at >= drop) ) { const root = c[0] + up, fit = c.map((x) => x + 12).concat(c.map((x) => x + 24)).reduce((p, x) => (Math.abs(x - root) < Math.abs(p - root) ? x : p)); put(music, note(`${T.voice}${fit}`, 1.5, () => VOICES[T.voice](hz(fit))), at, 0.28, s % 4 ? 0.3 : -0.3, 0.55); }
    if (!full) { if (st % 4 === 0 && at < drop) put(drums, hat, at, 0.16, 0.2); continue; }
    const fill = b % 4 === 3 && st >= 12;
    if (T.kick.includes(st)) put(drums, kick, at, T.soft ? 0.56 : 0.72);
    if (T.clap.includes(st)) put(drums, clap, at, T.soft ? 0.6 : 0.95, 0, 0.16);
    if (fill && st % 2) put(drums, clap, at, 0.22, 0.2, 0.1);
    if (T.hat.includes(st)) put(drums, T.open && st % 4 === 2 ? open : hat, at, T.open ? 0.3 : 0.34, 0.25);
    if (T.shaker) put(drums, shake, at, st % 4 === 2 ? 0.26 : 0.13, -0.35);
    if (T.rolls && (st === 11 || st === 15)) for (let r = 0; r < 3; r++) put(drums, hat, at + (r * six) / 3, 0.2 + r * 0.05, -0.2);
    if (T.bassAt.includes(st)) { const next = [...T.bassAt, 16].find((x) => x > st) - st, m = T.bass[b % 4]; put(music, sub(m < 33 && !T.long ? m + 12 : m, Math.min(next * six * (T.long ? 1 : 0.92), 1.4)), at, 0.46); }
  }
  // the last chord, and a low hit under it
  T.chords[0].concat(T.chords[0][0] + 12).forEach((m, j) => put(music, note(`${T.voice}${m}`, 1.5, () => VOICES[T.voice](hz(m))), end, 0.24, (j - 2) * 0.3, 0.8)); put(drums, kick, end, 0.8); put(music, sub(T.bass[0] < 33 ? T.bass[0] + 12 : T.bass[0], 1.2), end, 0.6);
  // The kick pushes everything else down for a moment, which makes it feel like a record.
  const on = new Float32Array(n).fill(1); if (!T.soft) for (let k = 0; drop + k * six < end; k++) { const st = k % 16, at = drop + k * six; if (!T.kick.includes(st) || still(at)) continue; const o = Math.round(at * FS), m = Math.floor(0.2 * FS); for (let i = 0; i < m && o + i < n; i++) on[o + i] = Math.min(on[o + i], 0.4 + 0.6 * (i / m)); }
  const wet = reverb(room), L = new Float32Array(n), R = new Float32Array(n), fade = Math.floor(0.25 * FS);
  for (const b of [music, room]) for (const x of b) { let lp = 0; for (let i = 0; i < n; i++) { lp += 0.22 * (x[i] - lp); x[i] += 0.9 * (x[i] - lp); } } // a little air on top
  for (let i = 0; i < n; i++) { const g = Math.min(1, (n - i) / fade); L[i] = Math.tanh((music[0][i] * on[i] + drums[0][i] + wet[0][i] * on[i]) * 0.95) * g; R[i] = Math.tanh((music[1][i] * on[i] + drums[1][i] + wet[1][i] * on[i]) * 0.95) * g; }
  return [L, R];
}
/** A small room: eight echoes that feed themselves, then two that smear them. */
function reverb([l, r]) {
  return [l, r].map((x, side) => {
    const n = x.length, out = new Float32Array(n);
    for (const d0 of [1687, 1601, 2053, 2251]) { const d = d0 + side * 37, b = new Float32Array(d); let lp = 0, p = 0; for (let i = 0; i < n; i++) { const y = b[p]; lp += 0.45 * (y - lp); b[p] = x[i] + lp * 0.8; out[i] += y * 0.16; if (++p === d) p = 0; } }
    for (const d0 of [556, 225]) { const d = d0 + side * 23, b = new Float32Array(d); let p = 0; for (let i = 0; i < n; i++) { const y = b[p], v = out[i] + y * 0.5; b[p] = v; out[i] = y - v * 0.5; if (++p === d) p = 0; } }
    return out;
  });
}

/** The person's own music file, cut to length, at an even level, with a soft end. Starts again if it is too short. */
export function own(bin, file, { duration, start = 0 }) {
  const r = spawnSync(bin, ['-v', 'error', '-ss', String(start), '-stream_loop', start ? '0' : '-1', '-i', file, '-t', String(duration), '-map', '0:a:0', '-ac', '2', '-ar', String(FS), '-f', 'f32le', '-'], { maxBuffer: 1e9 });
  if (r.status || !r.stdout?.length) throw new Error(`The music file could not be read: ${String(r.stderr).slice(-200)}`);
  const all = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + Math.floor(r.stdout.length / 8) * 8)), m = all.length / 2, n = Math.ceil(duration * FS), L = new Float32Array(n), R = new Float32Array(n);
  let e = 0; for (const v of all) e += v * v; const g = Math.min(6, 0.17 / Math.max(1e-4, Math.sqrt(e / all.length))), out = Math.floor(1.3 * FS);
  for (let i = 0; i < n; i++) { const k = i % m, f = g * Math.min(1, i / 480, (n - i) / out); L[i] = Math.tanh(all[k * 2] * f); R[i] = Math.tanh(all[k * 2 + 1] * f); }
  return [L, R];
}
/** Beats per minute of a music file and the second of its first beat, found by listening for hits. */
export function tempo(bin, file) {
  const r = spawnSync(bin, ['-v', 'error', '-i', file, '-t', '90', '-map', '0:a:0', '-ac', '1', '-ar', '11025', '-f', 'f32le', '-'], { maxBuffer: 1e9 }); if (r.status || !r.stdout?.length) throw new Error(`The music file could not be read: ${String(r.stderr).slice(-200)}`);
  const x = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + Math.floor(r.stdout.length / 4) * 4)), hop = 110, fr = 11025 / hop, n = Math.floor(x.length / hop), up = new Float32Array(n); let lp = 0, was = 0, wasLow = 0;
  for (let k = 0; k < n; k++) { let hi = 0, lo = 0; for (let i = 0; i < hop; i++) { const v = x[k * hop + i]; lp += 0.08 * (v - lp); lo += lp * lp; hi += (v - lp) ** 2; } hi = Math.log(1 + 400 * hi / hop); lo = Math.log(1 + 400 * lo / hop); up[k] = Math.max(0, hi - was) + 1.6 * Math.max(0, lo - wasLow); was = hi; wasLow = lo; }
  const mean = up.reduce((a, b) => a + b, 0) / n; for (let k = 0; k < n; k++) up[k] = Math.max(0, up[k] - mean);
  let best = [0, 120, 0]; for (let bpm = 70; bpm < 171; bpm += 0.25) { const p = (60 / bpm) * fr; let top = 0, off = 0, sum = 0; const bins = 24, h = new Float32Array(bins); for (let k = 0; k < n; k++) h[Math.floor(((k / p) % 1) * bins)] += up[k]; for (let b = 0; b < bins; b++) { const v = h[b] + 0.5 * (h[(b + 1) % bins] + h[(b + bins - 1) % bins]); sum += h[b]; if (v > top) { top = v; off = b; } } const s = (top / (sum || 1)) * (1 - 0.25 * Math.abs(Math.log2(bpm / 115))); if (s > best[0]) best = [s, bpm, ((off + 0.5) / bins) * (60 / bpm)]; }
  return { bpm: best[1], first: Math.round(best[2] * 1000) / 1000 };
}
