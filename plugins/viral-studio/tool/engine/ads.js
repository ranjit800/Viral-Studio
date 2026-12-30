// Product ads in eight motion styles. Each one has its own stage, camera, lettering and cuts, and takes its colours from the pack.
// export const { preload, scenes } = ad({ photo: 'front.jpg', bits: ['leaf'], lines: { hook: ['Oily skin?'], neem: ['Neem', 'extract inside'], end: ['Sample Face Wash', 'For oily skin'] } });
// The style is "motion" in video.json. The first beat is the opening, the last one the pack shot, and those between are the points.
import { W, H, clamp, lerp, ease, image, font, shadow, noShadow, box } from './kit.js';
import * as S from './studio3d.js';
import * as M from './motion.js';
import { cutout } from './product.js';
import { colours } from './colour.js';

const NATURAL = { bean: '#4a2816', crumb: '#d99a3d' };
const indic = (t) => /[\u0900-\u09ff]/.test(t); // Hindi and Bengali reach further above and below the line
const TAU = Math.PI * 2, io = ease.inOut, out = ease.out, soft = (p) => p * p * (3 - 2 * p), sin = Math.sin, cos = Math.cos;
const VIEW = { eye: [0, 5, 40], look: [0, 5, 0], fov: 28 };
let A, K, bits = [], O, N, mid = 5; // the set, the colours, the small things, the options, how many points, half the height of the pack

const measure = (c, t, size, face) => { c.font = font(size, face); return c.measureText(t).width; };
/** Breaks a line in two where that makes the letters larger. */
function split(text) { const w = text.split(' '); if (w.length < 2 || text.length < 9) return [text]; let best = [text], top = text.length; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < top) { top = m; best = [a, b]; } } return best; }
/** Huge letters in the free part at the top, one or two lines. */
function title(c, text, t, color, o = {}) { const l = split(text), two = l.length > 1, tall = indic(text), snug = tall && two && o.snug; l.forEach((x, i) => M.huge(c, x, snug ? 325 + i * 215 : two ? (tall ? 360 : 365) + i * (tall ? 245 : 255) : tall ? 450 : 480, t - i * 0.1, { w: 940, max: snug ? 180 : tall ? (two ? 205 : 300) : two ? 290 : 430, color: Array.isArray(color) ? color[i % color.length] : color, ...o })); }
function pill(c, text, y, t, on, ink, size = 58) { if (!text || t <= 0) return; const k = M.spring(t, { speed: 12 }); while (measure(c, text, size) > 860 && size > 30) size--; c.save(); c.translate(W / 2, y); c.scale(k, k); c.font = font(size); const w = c.measureText(text).width; shadow(c, 36, 14, 'rgb(0 0 0 / .28)'); box(c, 0, 0, w + size * 1.3, size * 1.75, size * 0.88, on); noShadow(c); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, size * 0.05); c.restore(); }
/** Quiet lettering: words fade in one after the other. align: -1 left, 0 middle. */
function calm(c, text, y, t, { size = 118, color, x = 90, align = -1, w = 900, gone = 0, face } = {}) {
  if (t <= 0) return; const words = text.split(' '); while (size > 40 && Math.max(...words.map((q) => measure(c, q, size, face))) > w) size--; const rows = [[]]; for (const q of words) { if (rows.at(-1).length && measure(c, [...rows.at(-1), q].join(' '), size, face) > w) rows.push([]); rows.at(-1).push(q); }
  c.save(); c.font = font(size, face); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = color; let n = 0; rows.forEach((r, j) => { let px = align < 0 ? x : W / 2 - c.measureText(r.join(' ')).width / 2; for (const q of r) { const k = soft(clamp((t - n * 0.12) / 0.5)); c.globalAlpha = k * (1 - gone); c.filter = k < 1 ? `blur(${(1 - k) * 14}px)` : 'none'; c.fillText(q, px, y + j * size * 1.12 + (1 - k) * 34); px += c.measureText(q + ' ').width; n++; } }); c.restore(); return rows.length * size * 1.12;
}
const cast = (c, a = 0.4, b = 80, y = 60) => shadow(c, b, y, `rgb(0 0 0 / ${a})`);
/** Leans to the other side every two beats, and swings past its mark. -1 to 1. */
const rock = (t, q, n = 2) => { const k = Math.floor(t / (q * n)), d = k % 2 ? -1 : 1; return k ? lerp(-d, d, M.spring(t - k * q * n, { speed: 11 })) : 1; };
/** One full turn in the middle of a scene. */
const twirl = (t, at) => (O.flat ? 0 : TAU * io(clamp((t - at) / 0.75)));
/** The pack. x, y: where its middle is, from the middle of the view. */
function hero(c, st, { x = 0, y = 0, z = 0, s = 1, turn = 0, tilt = 0, lean = 0, view = VIEW, spin = 0, drop = 0.4, blur = 0, bright = 1, copy = st.pack } = {}) {
  if (O.flat) turn = clamp(turn, -0.35, 0.35); copy.scale.setScalar(s); copy.rotation.set(lean, turn, tilt, 'ZXY'); copy.position.set(x + sin(tilt) * mid * s, 5 + y - cos(tilt) * mid * s, z); c.save(); if (drop) cast(c, drop); S.draw(c, st, { ...view, only: [copy], spin, blur, bright }); c.restore();
}
const full = (t, len) => (O.flat ? 0 : (1 - out(clamp(t / len))) * -TAU); // one quick turn while it arrives; a photo card doesn't turn
/** The small things, in three depths, with something drawn between them. */
function around(c, st, list, mid, view = VIEW, blurs = [7, 14]) {
  bits.forEach((b, i) => { const f = list[i]; b.visible = Boolean(f); if (f) { b.position.set(f.x, f.y, f.z); b.rotation.set(f.rx ?? 0, f.ry ?? 0, f.rz ?? 0); b.scale.setScalar(f.size ?? 1); } });
  const layer = (a, z, blur) => { const only = bits.filter((_, i) => list[i] && list[i].z >= a && list[i].z < z); if (!only.length) return; c.save(); if (!blur) cast(c, 0.26, 36, 30); S.draw(c, st, { ...view, only, blur }); c.restore(); }; layer(-99, -5, blurs[0]); layer(-5, 0, 0); mid?.(); layer(0, 8, 0); layer(8, 99, blurs[1]);
}
/** Swaps between two scenes: the old one is drawn at its last moment. */
const before = (id, scenes) => { const b = window.timeline.beats, i = b.findIndex((x) => x.id === id) - 1; if (i < 0) return () => {}; const p = b[i], d = p.end - p.start; return (c, more = 0) => scenes[p.id](c, { t: d + more, dur: d, p: 1, q: window.timeline.q, frozen: true }); };

// ---- Eight ways to move. Each one gets { open, point(i), close } and may build its own set. ----
const STYLES = {
  // Flat colour, giant letters, whip cuts.
  slam: {
    build() { A = S.set({ key: 2.9, fill: 0.5 }); A.sun.position.set(-10, 15, 18); },
    open(c, { t, dur, q, line }) {
      M.field(c, K.scenes[0].bg, { t, rings: 3, light: K.scenes[0].glow }); const words = line[0].split(' '), step = Math.max(q, (dur - q) / Math.max(1, Math.ceil(words.length / 2))); const list = []; for (let i = 0; i < words.length; i += 2) list.push([0.04 + (i / 2) * step, words.slice(i, i + 2).join(' ')]);
      around(c, A, M.flock(bits.length, t, { r: 6.8, speed: 5 + 9 * ease.in(clamp(t / dur)), deep: 30, from: -14, seed: 3 }), () => M.swap(c, list, 800, t, { size: 250, w: 940, color: K.scenes[0].ink })); M.smear(c, 0, 1100 * ease.in(clamp((t - dur + 0.16) / 0.16)));
    },
    point(c, { t, dur, q, line, i }) {
      const s = K.scenes[(i + 1) % 4], side = i % 2 ? -1 : 1, inn = 1 - out(clamp(t / 0.3)); M.field(c, s.bg, { t: t + 0.3, rings: 4, speed: 0.42, light: s.glow }); title(c, line[0], t - 0.03, [s.ink, s.pop]);
      const k = M.spring(t + 0.1); around(c, A, M.flock(8, t + 5 + i * 3, { r: 7.4, speed: 1.6, deep: 14, from: -7, seed: 8 + i }), () => hero(c, A, i ? { x: side * inn * 14, y: -2.75, s: 0.8 + 0.03 * M.pulse(t, q), turn: side * (0.5 - out(clamp(t / 1.2)) * 0.8) * rock(t, q), tilt: side * 0.14 * rock(t, q), spin: t * 0.8 } : { y: (1 - k) * -15 - 2.75, s: 0.8 + 0.03 * M.pulse(t, q), turn: full(t + 0.1, 0.35) + 0.25 * rock(t, q), tilt: 0.12 * k * rock(t, q), spin: t * 0.8 }));
      pill(c, line[1], 1512, t - q, s.chip, s.chipInk); M.smear(c, (i ? inn * 700 : 0) + 900 * ease.in(clamp((t - dur + 0.18) / 0.18)));
    },
    close(c, { t, line, q }) {
      const s = K.scenes[(N + 1) % 4]; M.field(c, s.bg, { t, rings: 3, speed: 0.25, light: s.glow }); const k = M.spring(t, { speed: 8 }); title(c, line[0], t - 0.05, [s.ink, s.pop]);
      const ring = bits.slice(0, 10).map((_, i) => { const a = (i / Math.min(10, bits.length)) * TAU + 0.3 + t * 0.22, u = M.spring(t - 0.05 - i * 0.03, { speed: 7 }), r = lerp(12, 5.3, u); return { x: cos(a) * r, y: 2.4 + sin(a) * r * 0.62, z: sin(a) * -4, rx: 0.3 * sin(i * 3) + (1 - u) * 3, ry: 0.5 * sin(i * 5), rz: i + t * 0.4, size: 0.78 + (i % 3) * 0.12 }; });
      around(c, A, ring, () => hero(c, A, { y: (1 - k) * 9 - 2.6, s: 0.84 + 0.025 * M.pulse(t, q), turn: full(t, 0.8) + twirl(t, q * 4) + 0.2 * rock(t, q), tilt: t > q * 2 ? 0.07 * rock(t, q) : 0, spin: t * 0.7 })); pill(c, line[1], 1500, t - q * 2, s.chip, s.chipInk); M.smear(c, 0, 700 * (1 - out(clamp(t / 0.28))));
    },
  },
  // It falls into water. The camera swims around it, and each point sends out a new ring.
  splash: {
    build() { const w = K.scenes[0]; A = S.set({ key: 2.6, fill: 0.5 }); A.sun.position.set(-9, 13, 14); A.sea = A.add(S.water({ deep: K.water, shine: K.shine, far: w.bg, haze: 13 })); A.spray = Array.from({ length: 70 }, (_, i) => ({ a: i * 2.399, out: 2 + (((i * 37) % 17) / 17) * 4.4, up: 6.5 + (((i * 53) % 23) / 23) * 9, s: 0.06 + (((i * 29) % 13) / 13) * 0.3 })); A.drops = A.add(S.drops(A.spray.map(() => [0, -9, 0, 0.1]), { tint: K.shine })); },
    air(c, t, s) { const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, K.scenes[1].bg); g.addColorStop(0.95, s.bg); c.fillStyle = g; c.fillRect(0, 0, W, H); const r = c.createRadialGradient(W / 2, 880, 30, W / 2, 880, 760); r.addColorStop(0, K.shine); r.addColorStop(1, K.clear(K.shine)); c.save(); c.globalAlpha = 0.8; c.fillStyle = r; c.fillRect(0, 0, W, H); c.restore(); },
    sea(c, T, hitAt, { text, small, ang, near = 43, y = -0.9, high = 0, turn = 0, wave = [] }) {
      const s = K.scenes[0], u = T - hitAt; this.air(c, T, s); A.sea.userData.move(T + 2, [{ t: u + 0.05, k: 1.4 }, { t: u - 0.16, k: 1 }, ...wave]);
      A.drops.userData.place(A.spray.map((d) => { const h = d.up * u * 1.2 - 13 * u * u; return u > 0 && h > -0.2 ? [cos(d.a) * (1.9 + d.out * u), h, sin(d.a) * (1.4 + d.out * u * 0.8), d.s] : [0, -9, 0, 0.001]; }));
      const k = u > -0.2 ? M.spring(u + 0.08, { speed: 9, wobble: 0.55 }) : 0; A.pack.visible = u > -0.2; A.pack.position.set(0, y * 0.8 + (1 - k) * 12, 0); A.pack.scale.setScalar(0.88); A.pack.rotation.set(0, (O.flat ? 0.3 : 1) * (ang * 0.8 + 0.3 * sin(T * 0.7)) + turn, 0.02 * sin(T * 2));
      bits.forEach((b, i) => { const n = Math.min(bits.length, 7), a = (i / n) * TAU + 0.6 + T * 0.05, r = 5 + (i % 3) * 1.1, z = sin(a) * r - 1.5; b.visible = i < n && u > 0.05 && z < 3; const w = M.spring(u - 0.15 - i * 0.05, { speed: 7 }); b.position.set(cos(a) * r, 0.12 - (1 - w) * 4 + 0.14 * sin(T * 2.1 + i * 2), z); b.rotation.set(0.5 + 0.2 * sin(T + i), i, 0.3 * sin(T * 1.3 + i)); b.scale.setScalar(0.72); });
      const v = { eye: [sin(ang) * near, 5.6 + high * 8, cos(ang) * near], look: [0, 6.2 - high * 0.2, 0], fov: 28, spin: ang + T * 0.3 }; S.draw(c, A, v); text?.(); S.draw(c, A, { ...v, only: [A.pack, A.drops], hide: [A.sea] }); small?.(); A.pack.visible = true;
    },
    open(c, { t, dur, line }) { const h = dur * 0.6; this.sea(c, t, h, { ang: -0.12, near: 44, text: () => M.huge(c, line[0].toUpperCase().length > 12 ? split(line[0])[0] : line[0], 420, t - 0.05, { w: 940, max: 300, color: K.scenes[1].ink, alpha: 1 }), small: () => { const b = split(line[0]); if (line[0].length > 12 && b[1]) M.huge(c, b[1], 640, t - 0.25, { w: 940, max: 260, color: K.scenes[1].ink, alpha: 1 - clamp((t - h + 0.1) / 0.15) }); } }); },
    point(c, { t, dur, line, i, T }) { const go = io(clamp(t / 0.7)), a = lerp(i ? (i % 2 ? 0.34 : -0.34) : -0.12, i % 2 ? -0.34 : 0.34, go) + 0.05 * sin(t); this.sea(c, T + 1.2, 0, { ang: a, near: lerp(44, 40, sin(go * Math.PI)), high: lerp(i % 2 ? 0 : i ? 1 : 0, i % 2 ? 1 : 0, go), turn: twirl(t, dur * 0.52), wave: [{ t: t - 0.1, k: 1.1 }, { t: t - dur * 0.52, k: 0.9 }], text: () => title(c, line[0], t - 0.12, K.scenes[1].ink), small: () => pill(c, line[1], 1500, t - 0.7, K.scenes[1].chip, K.scenes[1].chipInk) }); },
    close(c, { t, line, T }) { const g = io(clamp(t / 0.9)); this.sea(c, T + 1.2, 0, { ang: lerp(N % 2 ? 0.34 : -0.34, 0, g), near: lerp(44, 45, g), high: lerp(N % 2 ? 0 : 1, 0, g), turn: twirl(t, 0.5), wave: [{ t, k: 1.3 }, { t: t - 1.4, k: 0.8 }], text: () => title(c, line[0], t - 0.15, K.scenes[1].ink), small: () => pill(c, line[1], 1500, t - 0.9, K.scenes[1].chip, K.scenes[1].chipInk) }); },
  },
  // Weightless and slow. Soft light, small lettering, one long camera move without a cut.
  float: {
    build() { A = S.set({ key: 2.3, fill: 0.8 }); A.sun.position.set(-14, 12, 16); },
    haze(c, T) { const s = K.scenes[2]; c.fillStyle = s.bg; c.fillRect(0, 0, W, H); [[0.2, 0.25, 620, K.scenes[0].bg, 0.55], [0.85, 0.55, 700, K.scenes[3].bg, 0.42], [0.3, 0.92, 640, '#ffffff', 0.7]].forEach(([x, y, r, col, a], i) => { const px = W * x + sin(T * 0.4 + i * 2) * 130, py = H * y + cos(T * 0.33 + i) * 150, g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, K.clear(col)); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); },
    air(c, T, { x, y, s, turn, tilt }, mid) { this.haze(c, T); const list = bits.map((_, i) => { const a = i * 2.4, r = 5 + (i % 4) * 1.3, z = -9 + ((i * 7) % 11) * 2.1; return { x: cos(a + T * 0.09) * r, y: 5 + sin(a + T * 0.09) * r * 1.35 + 0.4 * sin(T * 0.8 + i), z, rx: T * 0.3 + i, ry: T * 0.22 + i * 2, rz: i, size: 0.9 }; }); mid?.(0); around(c, A, list, () => hero(c, A, { x: x * clamp((8.6 - O.wide * s) / 3), y: y + 0.25 * sin(T * 1.1), s, turn, tilt: tilt + 0.05 * sin(T * 0.8), lean: 0.06 * sin(T * 0.7), spin: T * 0.5, drop: 0.24 }), VIEW, [9, 18]); mid?.(1); },
    pose: (i) => [{ x: 1.9, y: -1.7, s: 0.92, turn: -0.4, tilt: -0.24 }, { x: -1.8, y: -2.1, s: 0.98, turn: 0.42, tilt: 0.2 }, { x: 1.6, y: -1.5, s: 1.04, turn: -0.2, tilt: 0.12 }][i % 3],
    between(i, t) { const a = i < 0 ? { x: 0, y: -14, s: 1.2, turn: O.flat ? 0 : -1.6, tilt: 0.7 } : this.pose(i), b = this.pose(i + 1), k = soft(clamp(t / 1.1)); return Object.fromEntries(Object.keys(a).map((n) => [n, lerp(a[n], b[n], k)])); },
    text(c, line, t, dur, y = 380) { const g = clamp((t - dur + 0.3) / 0.3), h = calm(c, line[0], y, t - 0.2, { size: 138, color: K.scenes[2].ink, gone: g }) ?? 0; if (line[1]) calm(c, line[1], y + h + 10, t - 0.65, { size: 54, color: K.scenes[2].ink, gone: g }); c.save(); c.globalAlpha = 1 - g; c.fillStyle = K.scenes[2].pop; c.fillRect(90, y - 118, 170 * soft(clamp((t - 0.1) / 0.6)), 8); c.restore(); },
    open(c, { t, dur, line, T }) { this.air(c, T, this.between(-1, t - dur * 0.35)); this.text(c, line, t, dur); },
    point(c, { t, dur, line, i, T }) { this.air(c, T, this.between(i, t)); this.text(c, line, t, dur); },
    close(c, { t, line, T }) { const a = this.pose(N), k = soft(clamp(t / 1.1)); this.air(c, T, { x: lerp(a.x, 0, k), y: lerp(a.y, -1.9, k), s: lerp(a.s, 0.92, k), turn: lerp(a.turn, 0.05, k), tilt: lerp(a.tilt, 0, k) }); calm(c, line[0], 370, t - 0.4, { size: 124, color: K.scenes[2].ink, align: 0, w: 920 }); pill(c, line[1], 1520, t - 1.1, K.scenes[2].chip, K.scenes[2].chipInk, 52); },
  },
  // A dark room and one beam of light. For things that should feel expensive.
  spotlight: {
    build() { A = S.set({ env: S.room('night', { wall: '#0c0b0d', boxes: [[-16, 8, 6, 1.6, 30, 11], [17, 5, -2, 1.2, 30, 14], [0, 22, -6, 18, 3, 4]] }), key: 1.7, fill: 0.12 }); A.sun.position.set(6, 22, 18); },
    dark(c, T, beam, on = 1) {
      const g = c.createRadialGradient(W / 2, 1100, 40, W / 2, 1000, 1350); g.addColorStop(0, K.dark[1]); g.addColorStop(1, K.dark[0]); c.fillStyle = g; c.fillRect(0, 0, W, H); if (on <= 0) return;
      c.save(); c.globalCompositeOperation = 'lighter'; for (const [dx, a, w] of [[0, 0.5, 1], [beam * 0.8 + 0.18, 0.2, 0.6]]) { c.save(); c.translate(W / 2 + beam * 520, -60); c.rotate(beam * 0.32 + dx * 0.4); const l = c.createLinearGradient(0, 0, 0, 1750); l.addColorStop(0, K.shine); l.addColorStop(1, K.clear(K.shine)); c.globalAlpha = a * on; c.filter = 'blur(26px)'; c.fillStyle = l; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(400 * w, 1800); c.lineTo(-400 * w, 1800); c.fill(); c.restore(); }
      for (let i = 0; i < 46; i++) { const x = ((i * 263) % W) + sin(T * 0.5 + i) * 40, y = ((i * 409 - T * 40 * (0.5 + (i % 5) / 5)) % H + H) % H; c.globalAlpha = 0.28 * on * (0.5 + 0.5 * sin(T * 1.7 + i)); c.fillStyle = K.shine; c.beginPath(); c.arc(x, y, 2 + (i % 3) * 1.6, 0, 7); c.fill(); } c.restore();
    },
    floor(c, on = 1) { c.save(); c.globalAlpha = 0.5 * on; c.filter = 'blur(20px)'; c.fillStyle = K.shine; c.globalCompositeOperation = 'lighter'; c.beginPath(); c.ellipse(W / 2, 1540, 420, 46, 0, 0, 7); c.globalAlpha = 0.26 * on; c.fill(); c.restore(); },
    say(c, line, t, dur, y = 340) { const g = clamp((t - dur + 0.2) / 0.2); calm(c, line[0], y, t - 0.1, { size: 132, color: '#fff', align: 0, w: 920, gone: g }); if (line[1]) { c.save(); c.globalAlpha = soft(clamp((t - 0.7) / 0.5)) * (1 - g); let z = 50; while (measure(c, line[1], z) > 860) z--; c.font = font(z); c.textAlign = 'center'; c.fillStyle = K.shine; c.fillText(line[1], W / 2, 1610); c.restore(); } },
    open(c, { t, dur, line, T }) { const on = soft(clamp((t - dur * 0.45) / 0.4)); this.dark(c, T, lerp(-0.7, 0, soft(clamp(t / dur))), on); this.floor(c, on); hero(c, A, { y: -1.8, s: 0.9, turn: O.flat ? 0.2 : lerp(1.5, 0.5, soft(clamp(t / dur))), spin: lerp(-1.4, 0.5, t / dur), drop: 0, bright: 0.1 + 0.95 * on }); this.say(c, line, t, dur); },
    point(c, { t, dur, line, i, T }) { const d = i % 2 ? -1 : 1, close = i % 3 === 1, p = t / dur, on = soft(clamp(t / 0.22)); this.dark(c, T, d * 0.45, on); if (!close) this.floor(c, on); const v = close ? { eye: [d * 3, 7, 26], look: [0, 6.3 - p * 0.5, 0], fov: 28 } : VIEW; hero(c, A, { x: 0, y: close ? 0 : -1.8, s: close ? 1 : 0.9, turn: d * lerp(-0.5, 0.25, soft(p)), spin: d * lerp(-1.2, 1.4, p), view: v, drop: 0, bright: 0.1 + on }); if (close) { const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, K.dark[0]); g.addColorStop(0.62, K.dark[0]); g.addColorStop(1, K.clear(K.dark[0])); c.fillStyle = g; c.fillRect(0, 0, W, 760); const b = c.createLinearGradient(0, 1440, 0, 1570); b.addColorStop(0, K.clear(K.dark[0])); b.addColorStop(1, K.dark[0]); c.fillStyle = b; c.fillRect(0, 1440, W, H); } this.say(c, line, t, dur); },
    close(c, { t, line, T }) { const on = soft(clamp(t / 0.3)); this.dark(c, T, 0.25 * sin(T * 0.6), on); this.floor(c, on); around(c, A, bits.slice(0, 7).map((_, i) => ({ x: (i % 2 ? 1 : -1) * (4.3 + (i % 3)), y: 0.4 + ((i * 5) % 7) * 0.9 + 0.2 * sin(T + i), z: -4 + (i % 4) * 1.5, rx: i + T * 0.2, ry: i * 2, rz: T * 0.1, size: 0.65 })), () => hero(c, A, { y: -1.7, s: 0.92, turn: 0.35 * sin(t * 0.6), spin: t * 0.9, drop: 0, bright: 0.1 + on }), VIEW, [5, 8]); this.say(c, line, t, 1e9); },
  },
  // A small stage of blocks in hard sun. The camera cranes from one place to the next.
  stage: {
    build() {
      A = S.set({ key: 3.6, fill: 0.55 }); A.sun.position.set(-13, 17, 13); const [a, b, d, e] = K.scenes; A.add(S.sweep(a.bg, { back: -9, r: 6 })); const put = (o, x, z, y = 0) => { o.position.set(x, y, z); return A.add(o); };
      A.spots = [[0, 0, 1.6], [-13, -1, 3.2], [13, -1.5, 0.9]]; put(S.block('disc', [3.6, 1.6], d.bg), 0, 0); put(S.block('arch', [8.6, 13, 1.4], b.bg), 0, -5); put(S.block('box', [6.4, 3.2, 6.4], b.bg), -13, -1); put(S.block('disc', [2.3, 6], e.bg), -17.6, -4.5); put(S.block('disc', [4.4, 0.9], e.bg), 13, -1.5); put(S.block('box', [3, 9, 2.6], d.bg), 17.4, -5); put(S.block('arch', [5, 7, 1.2], a.pop), 8.6, -5.4); A.shadeOf = A.add(S.shade('leaves'));
    },
    shot(c, T, a, b, k, up, turn, mid) { const p = io(clamp(k)), x = lerp(A.spots[a][0], A.spots[b][0], p), here = k < 0.5 ? a : b, [px, pz, py] = A.spots[here], lift = here === b && a !== b ? M.spring((k - 0.5) * 1.6, { speed: 7 }) : up; A.shadeOf.position.set(px - 11 + sin(T * 0.5) * 0.5, 15, 12); A.shadeOf.lookAt(px - 26, 34, 27);
      A.pack.scale.setScalar(0.92); A.pack.position.set(px, py + Math.abs(1 - lift) * 21, pz); A.pack.rotation.set(0, turn, 0); A.sun.position.set(px - 13, 17, 13); A.sun.target.position.set(px, 0, 0); A.sun.target.updateMatrixWorld?.();
      bits.forEach((q, i) => { const n = A.spots[i % 3], j = Math.floor(i / 3); q.visible = j < 3; q.position.set(n[0] + [-4.7, 4.9, 3.9][j], [0.9, 0.9, 0.9][j] + Math.abs(sin(T * 2.4 + i)) * 0.5, n[1] + [3, 2.2, 4.2][j]); q.rotation.set(0.4, i + T * 0.5, 0.2); q.scale.setScalar(0.85); });
      const arc = sin(p * Math.PI) * (a !== b), v = { eye: [x + 3.4 * sin(T * 0.35), 8.4 + arc * 5, 46 + arc * 12], look: [x, 7.3 + py * 0.6, 0], fov: 28, spin: T * 0.2 }; S.draw(c, A, v); const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, K.scenes[0].bg); g.addColorStop(1, K.clear(K.scenes[0].bg)); c.save(); c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(0, 0, W, 900); c.restore(); mid?.(v); if (here >= 0) S.draw(c, A, { ...v, only: [A.pack] }); },
    words(c, line, t, dur) { const g = ease.in(clamp((t - dur + 0.18) / 0.18)); c.save(); c.globalAlpha = 1 - g; title(c, line[0], t - 0.35, K.scenes[0].ink, { step: 0.02, snug: true }); c.restore(); },
    open(c, { t, dur, line, T }) { this.shot(c, T, 0, 0, 0, M.spring(t - dur * 0.5, { speed: 7 }), full(Math.max(0, t - dur * 0.5), 1) + 0.2, () => this.words(c, line, t + 0.3, dur)); },
    point(c, { t, dur, line, i, T }) { const a = [0, 1, 2][i % 3], b = [1, 2, 0][i % 3]; this.shot(c, T, a, b, t / 0.95, 1, 0.3 * sin(t * 0.9) - 0.1 + twirl(t, dur * 0.55), () => this.words(c, line, t - 0.25, dur)); pill(c, line[1], 1560, t - 1.1, K.scenes[0].chip, K.scenes[0].chipInk, 54); },
    close(c, { t, line, T }) { this.shot(c, T, N % 3, 0, N % 3 ? t / 0.9 : 1, 1, 0.22 * sin(t * 0.8) + twirl(t, 2.2), () => this.words(c, line, t - 0.2, 1e9)); pill(c, line[1], 1560, t - 1.2, K.scenes[0].chip, K.scenes[0].chipInk, 54); },
  },
  // Tiles that flip and grow. Many packs at once, like a wall of posters.
  tiles: {
    build() { A = S.set({ key: 2.7, fill: 0.6 }); A.sun.position.set(-8, 14, 20); },
    pic: null,
    wall(c, T, q, grow = 0, which = 4) {
      const cols = 2, rows = 3, w = W / cols, h = H / rows; this.pic ??= new OffscreenCanvas(W, H); const P = this.pic.getContext('2d');
      for (let i = 0; i < 6; i++) { const cx = (i % 2) * w, cy = Math.floor(i / 2) * h, n = Math.floor(T / q + i * 0.34), u = clamp(((T / q + i * 0.34) % 1) / 0.5), turnTo = (n + i) % 4, s = K.scenes[(turnTo + (i % 3)) % 4], old = K.scenes[(turnTo + 3 + (i % 3)) % 4], show = u < 0.5 ? old : s, sq = Math.max(0.02, Math.abs(cos(io(u) * Math.PI)));
        P.setTransform(1, 0, 0, 1, 0, 0); P.clearRect(0, 0, W, H); const ang = [0.1, -0.35, 0.3, -0.12][(n + i) % 4]; hero(P, A, { s: 1.08, y: 0, turn: ang * 2, tilt: ang, spin: T + i, drop: 0 });
        c.save(); c.beginPath(); c.rect(cx, cy, w, h); c.clip(); c.fillStyle = K.scenes[(i + 1) % 4].bg; c.fillRect(cx, cy, w, h); c.translate(cx + w / 2, cy + h / 2); if (i % 2) c.scale(1, sq); else c.scale(sq, 1); c.fillStyle = show.bg; c.fillRect(-w / 2, -h / 2, w, h); const g = c.createRadialGradient(0, 0, 10, 0, 0, w * 0.75); g.addColorStop(0, show.glow); g.addColorStop(1, 'rgb(255 255 255 / 0)'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); cast(c, 0.3, 30, 20); const k = h / 1000 * (1 + 0.04 * M.pulse(T, q)); c.drawImage(this.pic, (-W / 2) * k, -960 * k, W * k, H * k); c.restore(); }
    },
    rect: (i) => [[0, 0, W / 2, H / 3], [W / 2, H / 3, W / 2, H / 3], [0, (H / 3) * 2, W / 2, H / 3], [W / 2, 0, W / 2, H / 3]][i % 4],
    open(c, { t, line, q, T, dur }) { this.wall(c, T, q); const w = line[0].split(' '), n = Math.ceil(w.length / 2); for (let j = 0; j < n; j++) { const s = K.scenes[(j + 1) % 4], k = M.spring(t - 0.1 - j * q, { speed: 11 }), text = w.slice(j * 2, j * 2 + 2).join(' '); if (k <= 0) continue; let z = 190; while (measure(c, text, z) > 860) z--; c.save(); c.translate(W / 2 + (1 - k) * (j % 2 ? 1 : -1) * 1100, 760 + (j - (n - 1) / 2) * 280 + 80); c.rotate(j % 2 ? 0.035 : -0.035); cast(c, 0.35, 40, 20); box(c, 0, 0, measure(c, text, z) + 110, z * 1.35, 0, s.chip); noShadow(c); c.font = font(z); c.fillStyle = s.chipInk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, z * 0.05); c.restore(); } },
    one(c, t, i, line, q, last) { const s = K.scenes[i % 4]; M.field(c, s.bg, { t, light: s.glow, y: 1050 }); c.save(); c.globalAlpha = 0.16; c.fillStyle = s.ink; let z = 210; c.font = font(z); c.textBaseline = 'middle'; const word = split(line[0])[0]; for (let r = 0; r < 7; r++) { const m = c.measureText(word + '  ').width, x = -((t * 130 * (r % 2 ? 1 : -1)) % m) - m; for (let px = x; px < W + m; px += m) c.fillText(word, px, 640 + r * 230); } c.restore();
      const n = last ? 3 : 1, k = M.spring(t - 0.1, { speed: 9 }); for (const j of n === 3 ? [-1, 1, 0] : [0]) { const u = M.spring(t - 0.15 - Math.abs(j) * 0.2, { speed: 9 }); hero(c, A, { x: j * 3.6 * u, y: -2.6 - Math.abs(j) * 0.5, z: -Math.abs(j) * 3, s: (n === 3 ? 0.78 : 0.86) * lerp(0.6, 1, k), turn: (i % 2 ? 1 : -1) * 0.3 * rock(t, q) + j * 0.3, tilt: j * -0.16 * u + (n === 1 ? (i % 2 ? 0.1 : -0.1) : 0.05) * rock(t, q), spin: t }); }
      title(c, line[0], t - 0.18, [s.ink, s.pop], { from: 'pop' }); pill(c, line[1], 1530, t - q * 1.6, s.chip, s.chipInk); },
    point(c, { t, dur, line, i, q, T, last }) { const g = ease.inOut(clamp(t / 0.36)), back = last ? 0 : ease.inOut(clamp((t - dur + 0.24) / 0.24)), k = Math.min(g, 1 - back); if (k < 1) this.wall(c, T, q); const [x, y, w, h] = this.rect(back ? i + 1 : i); c.save(); c.beginPath(); c.rect(lerp(x, 0, k), lerp(y, 0, k), lerp(w, W, k), lerp(h, H, k)); c.clip(); if (k < 1) { const z = lerp(0.5, 1, k); c.translate(lerp(x + w / 2, W / 2, k), lerp(y + h / 2, H / 2, k)); c.scale(z, z); c.translate(-W / 2, -H / 2); } this.one(c, t, i, line, q, last); c.restore(); },
    close(c, o) { this.point(c, { ...o, i: N, last: true }); },
  },
  // Stop motion on paper: a cut-out sticker, slanted bands, running text. Moves in small steps, twelve a second.
  sticker: {
    build() { A = S.set({ key: 2.5, fill: 0.7 }); A.sun.position.set(-8, 14, 20); this.tmp = null; },
    cut(c, { x, y, h, rot, turn, s }) { this.tmp ??= new OffscreenCanvas(W, H); this.rim ??= new OffscreenCanvas(W, H); const P = this.tmp.getContext('2d'), R = this.rim.getContext('2d'); P.clearRect(0, 0, W, H); hero(P, A, { s: 1.2, turn, drop: 0 }); R.globalCompositeOperation = 'source-over'; R.clearRect(0, 0, W, H); for (let i = 0; i < 20; i++) R.drawImage(this.tmp, cos(i / 20 * TAU) * 24, sin(i / 20 * TAU) * 24); R.globalCompositeOperation = 'source-in'; R.fillStyle = '#fff'; R.fillRect(0, 0, W, H); const k = h / 1130; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k * s, k * s); cast(c, 0.42, 18, 20); c.drawImage(this.rim, -W / 2, -H / 2); noShadow(c); c.drawImage(this.tmp, -W / 2, -H / 2); c.restore(); },
    band(c, y, rot, h, color, ink, text, off) { c.save(); c.translate(W / 2, y); c.rotate(rot); cast(c, 0.22, 14, 8); c.fillStyle = color; c.fillRect(-900, -h / 2, 1800, h); noShadow(c); c.font = font(h * 0.62); c.fillStyle = ink; c.textBaseline = 'middle'; const m = c.measureText(text + '  ★  ').width; for (let x = -900 - ((off % m) + m) % m; x < 900; x += m) c.fillText(text + '  ★  ', x, h * 0.03); c.restore(); },
    dots(c, color, T) { c.save(); c.globalAlpha = 0.3; c.fillStyle = color; for (let r = 0; r < 28; r++) for (let q = 0; q < 16; q++) { const x = q * 74 + (r % 2) * 37, y = r * 72, d = Math.hypot(x - W / 2, y - 1000) / 1100, z = clamp(d) * 30; if (z > 2) { c.beginPath(); c.arc(x, y, z, 0, 7); c.fill(); } } c.restore(); },
    step: (t) => Math.floor(t * 12 + 1e-6) / 12,
    page(c, t0, T0, i, line, q, { big = false, dur = 1e9 } = {}) { const t = this.step(t0) + 0.04, T = this.step(T0), s = K.scenes[i % 4], n = K.scenes[(i + 1) % 4], d = i % 2 ? -1 : 1, w = (k) => ((Math.sin(Math.floor(T * 6) * 12.9 + k * 78) * 43758.5) % 1) * 0.02; c.fillStyle = s.bg; c.fillRect(0, 0, W, H); this.dots(c, n.bg, T);
      const inn = (a) => M.spring(t - a, { speed: 11 }); this.band(c, 1040 + (1 - inn(0.05)) * d * 1500, d * -0.16, 210, n.bg, n.ink, line[1] || line[0], T * 260 * d); if (big) this.band(c, 1330 - (1 - inn(0.12)) * d * 1500, d * 0.12, 150, K.scenes[(i + 2) % 4].bg, K.scenes[(i + 2) % 4].ink, line[0], -T * 220 * d);
      const list = bits.slice(0, 6).map((_, j) => { const u = inn(0.25 + j * 0.05); return { x: (j % 2 ? 1 : -1) * (4.1 + (j % 3) * 0.6), y: -1.6 + Math.floor(j / 2) * 4.4, z: -1, rx: 0.4 + w(j) * 9, ry: 0.6, rz: j + w(j) * 14, size: 0.95 * Math.max(0.01, u) }; }); around(c, A, list, null);
      const k = inn(0.1); this.cut(c, { x: W / 2 + (1 - k) * d * -900, y: 1165, h: 840, s: 1, rot: d * 0.1 * this.step(rock(t, q)) + w(3) * 2 + (1 - k) * d * 0.6, turn: O.flat ? 0 : d * 0.28 });
      split(line[0]).forEach((x, j, all) => { const u = inn(0.2 + j * q * 0.5); if (u <= 0) return; const high = indic(line[0]); let z = high ? 150 : 210; while (measure(c, x, z) > 850) z--; const a = K.scenes[(i + 2 + j) % 4], same = j && a.chip === K.scenes[(i + 1 + j) % 4].chip, o = same ? { chip: a.chipInk, chipInk: a.chip } : a; c.save(); c.translate(W / 2 + (j ? 24 : -24) * d, (all.length > 1 ? 345 : 430) + j * (indic(line[0]) ? 235 : 225)); c.rotate(d * (j ? 0.03 : -0.04) + w(9 + j)); c.scale(u, u); cast(c, 0.32, 16, 12); box(c, 0, 0, measure(c, x, z) + 90, z * (high ? 1.62 : 1.22), 0, o.chip); noShadow(c); c.font = font(z); c.fillStyle = o.chipInk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(x, 0, z * 0.05); c.restore(); }); },
    turn(c, t, i, next, prev) { const p = this.step(t) / 0.34; if (p >= 1) return next(); prev(c); c.save(); const x = W * 1.35 * (1 - io(clamp(p + 0.1))); c.beginPath(); c.moveTo(x, -10); for (let y = 0; y <= H; y += 48) c.lineTo(x + ((y / 48) % 2 ? 26 : -8) + sin(y * 0.02) * 20, y); c.lineTo(W * 3, H + 10); c.lineTo(W * 3, -10); c.closePath(); cast(c, 0.5, 40, 0); c.fillStyle = '#fff'; c.fill(); noShadow(c); c.clip(); c.translate(12, 0); next(); c.restore(); },
    open(c, { t, T, line, q }) { this.page(c, t, T, 0, line, q); },
    point(c, { t, T, line, i, q, prev, frozen }) { const next = () => this.page(c, t, T, i + 1, line, q); frozen ? next() : this.turn(c, t, i, next, prev); },
    close(c, { t, T, line, q, prev }) { this.turn(c, t, N, () => this.page(c, t, T, N + 1, line, q, { big: true }), prev); },
  },
  // A ring of packs that turns. The next one comes to the front for every point.
  carousel: {
    build() { A = S.set({ key: 2.4, fill: 0.55 }); A.sun.position.set(-9, 16, 20); },
    show(c, T, ang, { s, near = 1, words, front }) { const R = 8.2, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s.bg); g.addColorStop(0.72 - (5 - mid) * 0.026, s.bg); g.addColorStop(0.725 - (5 - mid) * 0.026, K.deepen(s.bg)); g.addColorStop(1, s.bg); c.fillStyle = g; c.fillRect(0, 0, W, H); const r = c.createRadialGradient(W / 2, 1000, 40, W / 2, 1000, 900); r.addColorStop(0, s.glow); r.addColorStop(1, 'rgb(255 255 255 / 0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
      c.save(); c.strokeStyle = s.pop; c.lineWidth = 7; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.65 - i * 0.18; c.beginPath(); c.ellipse(W / 2, 1385 - (5 - mid) * 50, 420 + i * 120, 74 + i * 24, 0, T * 0.9 + i, T * 0.9 + i + 4.6); c.stroke(); } c.restore();
      const v = { eye: [0, 7.6, 46], look: [0, 5.2, 0], fov: 28 }, list = A.ring.map((m, i) => { const a = ang + (i / 6) * TAU; m.position.set(sin(a) * R, -0.4 + (5 - mid) * 0.55 + 0.35 * M.pulse(T, window.timeline.q ?? 0.5) * clamp(cos(a) * 4 - 3) + (cos(a) > 0.9 ? (cos(a) - 0.9) * 4 * near : 0), cos(a) * R - R + 1); m.rotation.set(0, O.flat ? 0 : 0.7 * sin(a) + 0.16 * sin(T * 1.2), 0); m.scale.setScalar(0.62 + (O.flat ? 0.4 : 0.24) * clamp((cos(a) + 0.2) / 1.2)); return [m, m.position.z]; }).sort((a, b) => a[1] - b[1]);
      const far = list.filter(([, z]) => z < -10).map(([m]) => m), some = list.filter(([, z]) => z >= -10 && z < -2.4).map(([m]) => m), top = list.filter(([, z]) => z >= -2.4).map(([m]) => m); if (far.length) S.draw(c, A, { ...v, only: far, blur: 9, spin: T }); if (some.length) S.draw(c, A, { ...v, only: some, blur: 3, spin: T }); words?.(); c.save(); cast(c, 0.4, 60, 40); if (top.length) S.draw(c, A, { ...v, only: top, spin: T }); c.restore(); front?.(); A.pack.visible = false; },
    ang: (i) => -(i * TAU) / 6,
    open(c, { t, dur, line, T, q }) { const s = K.scenes[0]; this.show(c, T, this.ang(0) + (1 - out(clamp(t / dur))) * 7, { s, words: () => title(c, line[0], t - 0.1, [s.ink, s.pop], { from: 'above' }) }); M.smear(c, 500 * (1 - clamp(t / (dur * 0.55)))); },
    point(c, { t, dur, line, i, T, q }) { const u = M.spring(t, { speed: 6, wobble: 0.6 }), s = K.scenes[(i + 1) % 4], o = K.scenes[i % 4], mix = clamp(t / 0.3); if (mix < 1) { c.fillStyle = o.bg; c.fillRect(0, 0, W, H); } c.save(); c.beginPath(); c.rect(0, H * (1 - out(mix)), W, H); c.clip(); this.show(c, T, lerp(this.ang(i * 2), this.ang(i * 2 + 1), u) + this.ang(1) * M.spring(t - q * Math.max(3, Math.round(dur / q / 2) + 1), { speed: 6, wobble: 0.6 }), { s, words: () => title(c, line[0], t - 0.22, [s.ink, s.pop], { from: 'above' }), front: () => pill(c, line[1], 1540, t - q * 1.8, s.chip, s.chipInk) }); c.restore(); },
    close(c, { t, line, T, q }) { const s = K.scenes[(N + 1) % 4], u = out(clamp(t / 1)); this.show(c, T, lerp(this.ang(N * 2), this.ang(N * 2 + 6), u) + this.ang(1) * M.spring(t - q * 5, { speed: 6, wobble: 0.6 }), { s, words: () => title(c, line[0], t - 0.6, [s.ink, s.pop], { from: 'above' }), front: () => pill(c, line[1], 1540, t - 1.2, s.chip, s.chipInk) }); M.smear(c, 420 * sin(Math.PI * clamp(t / 0.6))); },
  },
};
export const MOTIONS = Object.keys(STYLES);

/** Makes the scenes of one ad. lines: { beatId: ['Large words', 'smaller words'] }. bits: kinds from studio3d bit(), only what the pack names, or plain shapes. */
export function ad(o) {
  const tl = window.timeline, ids = tl.beats.map((b) => b.id), G = STYLES[tl.motion]; if (!G) throw new Error(`Set "motion" in video.json: ${MOTIONS.join(', ')}.`); if (ids.length < 3) throw new Error('An ad needs an opening, at least one point and a pack shot: three beats or more.');
  for (const id of ids) if (!o.lines[id]?.[0]) throw new Error(`lines has no words for "${id}".`); O = o; N = ids.length - 2; const scenes = {};
  ids.forEach((id, n) => { scenes[id] = (c, x) => { const b = tl.beats[n], q = tl.q ?? 0.5, all = { ...x, q, line: o.lines[id], T: b.start + x.t, i: n - 1, prev: before(id, scenes) }; n === 0 ? G.open(c, all) : n === ids.length - 1 ? G.close(c, all) : G.point(c, all); }; });
  return { scenes, async preload() {
    const raw = await image(`/video/assets/${o.photo}`), img = o.whole ? raw : cutout(raw, o.cut); K = colours(img, o.colors); G.build.call(G); const pack = o.flat ? S.card(img) : S.pack(img, o.shape), fit = Math.min(1, 7.6 / ((img.width / img.height) * 10)); if (!o.flat) pack.scale.setScalar(fit); O.wide = o.flat ? 8.4 : Math.min(7.6, (img.width / img.height) * 10); mid = o.flat ? Math.min(5, (4.2 * img.height) / img.width) : 5 * fit; A.pack = A.add(S.group(pack)); if (tl.motion === 'carousel') A.ring = Array.from({ length: 6 }, () => A.add(A.pack.clone()));
    const kinds = o.bits?.length ? o.bits : ['pearl', 'ring'], proto = kinds.map((k, i) => S.bit(k, { color: o.bitColors?.[i] ?? NATURAL[k] ?? K.bits[i % K.bits.length] })); bits = Array.from({ length: 18 }, (_, i) => A.add(proto[i % proto.length].clone())); bits.forEach((b) => (b.visible = false));
  } };
}
