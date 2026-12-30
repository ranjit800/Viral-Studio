// Moves for product ads: things that slam, spring, whip and fly past the lens. All drawn from the time alone.
// k is how far a move has come. Most of them take a time in seconds, so that they can swing past the end and settle.
import { W, H, clamp, lerp, ease, font } from './kit.js';
const cut = new Intl.Segmenter('hi', { granularity: 'grapheme' }), letters = (t) => [...cut.segment(t)].map((x) => x.segment); // keeps Hindi and Bengali letters whole

/** 0 to 1 with a swing past the end. t: seconds since it began. */
export const spring = (t, { speed = 9, wobble = 0.42 } = {}) => (t <= 0 ? 0 : 1 - Math.exp(-t * speed * wobble) * (Math.cos(t * speed) + wobble * Math.sin(t * speed)));
/** 1 on the hit, then quickly 0. For a small kick on every beat of the music. */
export const hit = (t, len = 0.28) => (t < 0 ? 0 : Math.max(0, 1 - t / len) ** 2);
/** The same on every beat: pulse(t, q). */
export const pulse = (t, q, len = 0.28) => hit(((t % q) + q) % q, len);

/** One flat colour with a soft light and rings that grow from the middle. */
export function field(c, color, { t = 0, light = 'rgb(255 255 255 / .34)', dark = 'rgb(0 0 0 / .16)', x = W / 2, y = H * 0.42, rings = 0, speed = 0.35 } = {}) {
  c.save(); c.fillStyle = color; c.fillRect(0, 0, W, H); const R = Math.hypot(W, H) * 0.62, g = c.createRadialGradient(x, y, 20, x, y, R); g.addColorStop(0, light); g.addColorStop(0.55, 'rgb(255 255 255 / 0)'); g.addColorStop(1, dark); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < rings; i++) { const p = (i / rings + t * speed) % 1, r = p * R * 1.1, w = 40 + p * 150, q = c.createRadialGradient(x, y, Math.max(0, r - w), x, y, r + 2), a = 0.2 * Math.sin(Math.PI * Math.min(1, p * 1.15)); q.addColorStop(0, 'rgb(0 0 0 / 0)'); q.addColorStop(0.86, `rgb(0 0 0 / ${a * 0.5})`); q.addColorStop(0.985, `rgb(255 255 255 / ${a})`); q.addColorStop(1, 'rgb(255 255 255 / 0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.fill(); }
  c.restore();
}

/** Huge letters behind the product. They come up one by one. w: how wide the word may be, tall: stretch it upwards. */
export function huge(c, text, y, t, { w = 1000, max = 520, tall = 1, color = '#fff', x = W / 2, step = 0.035, from = 'below', line = 0, alpha = 1 } = {}) {
  if (t <= 0) return; c.save(); let size = max; do c.font = font(size--); while (c.measureText(text).width > w && size > 40); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const m = c.measureText(text), hgt = m.actualBoundingBoxAscent * tall; let px = x - m.width / 2; c.lineJoin = 'round'; c.globalAlpha *= alpha;
  letters(text).forEach((ch, i) => { const k = spring(t - i * step, { speed: 13, wobble: 0.5 }), cw = c.measureText(ch).width, off = from === 'below' ? (1 - k) * (hgt * 1.15 + m.actualBoundingBoxDescent * tall) : from === 'above' ? (k - 1) * hgt * 1.15 : 0; if (t > i * step) { c.save(); if (from !== 'pop') { c.beginPath(); c.rect(px - 30, y - hgt * 0.62, cw + 60, hgt * 1.12 + Math.max(hgt * 0.12, m.actualBoundingBoxDescent * tall + 6)); c.clip(); } c.translate(px + cw / 2, y + hgt / 2 + off); c.scale(from === 'pop' ? k : 1, tall * (from === 'pop' ? k : 1)); if (line) { c.strokeStyle = color; c.lineWidth = line; c.strokeText(ch, -cw / 2, 0); } else { c.fillStyle = color; c.fillText(ch, -cw / 2, 0); } c.restore(); } px += cw; });
  c.restore(); return { size, height: hgt };
}
/** Short words that change on the beat. list: [[second, 'WORD'], ...]. The old one is thrown up, the new one comes from below. */
export function swap(c, list, y, t, { size = 150, color = '#fff', x = W / 2, w = 980, chip = null, ink = color } = {}) {
  list.forEach(([at, text], i) => { const end = list[i + 1]?.[0] ?? 1e9, a = t - at; if (a < 0 || t > end + 0.14) return; const k = spring(a, { speed: 14, wobble: 0.55 }), o = clamp((t - end + 0.02) / 0.16); c.save(); let s = size; do c.font = font(s--); while (c.measureText(text).width > w && s > 30); const m = c.measureText(text).width; c.translate(x, y + (1 - k) * 170 - ease.in(o) * 190); c.scale(1, 1 + 0.35 * (1 - clamp(a / 0.16)) + 0.3 * o); c.globalAlpha *= clamp(a * 12) * (1 - o); c.textAlign = 'center'; c.textBaseline = 'middle'; if (chip) { c.fillStyle = chip; c.beginPath(); c.roundRect(-m / 2 - s * 0.45, -s * 0.72, m + s * 0.9, s * 1.44, s * 0.72); c.fill(); } c.fillStyle = ink; c.fillText(text, 0, s * 0.05); c.restore(); });
}
/** A circle that opens on the next picture, with two coloured edges running ahead of it. k: 0 to 1. */
export function iris(c, k, next, { x = W / 2, y = H * 0.42, edges = ['#fff'], gap = 0.07 } = {}) {
  if (k <= 0) return; const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 10; edges.forEach((col, i) => { const p = clamp(k * (1 + gap * edges.length) - gap * i); c.fillStyle = col; c.beginPath(); c.arc(x, y, ease.inOut(p) * R, 0, 7); c.fill(); }); const r = ease.inOut(clamp(k * (1 + gap * edges.length) - gap * edges.length)) * R; if (r <= 0) return; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); next(); c.restore();
}
let copy;
/** Smears everything drawn so far, like a fast camera. dx, dy: how far, in pixels. Call it last, for the few frames of a whip. */
export function smear(c, dx, dy = 0, n = 12) {
  if (Math.abs(dx) + Math.abs(dy) < 3) return; copy ??= new OffscreenCanvas(W, H); if (copy.width !== W || copy.height !== H) { copy.width = W; copy.height = H; } const k = copy.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(c.canvas, 0, 0);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, x = u * dx, y = u * dy; c.globalAlpha = 1 / (i + 1); c.drawImage(copy, x, y); if (x) c.drawImage(copy, x > 0 ? 0 : W - 1, 0, 1, H, x > 0 ? 0 : W + x, y, Math.abs(x) + 1, H); if (y) c.drawImage(copy, 0, y > 0 ? 0 : H - 1, W, 1, x, y > 0 ? 0 : H + y, W, Math.abs(y) + 1); } c.restore();
}
/** How strong a whip is at this moment: strongest at `at`, gone after `len`. Use the same one on both sides of a cut. */
export const whip = (t, at, len = 0.2) => Math.max(0, 1 - Math.abs(t - at) / len) ** 1.6;
/** Places for things that fly around the product and past the lens. Returns [{ x, y, z, rx, ry, rz, size, near }], z towards the camera. pull: 0 spread out, 1 gathered. */
export function flock(n, t, { r = 7, deep = 16, speed = 3, seed = 1, y = 5, from = -8 } = {}) {
  return Array.from({ length: n }, (_, i) => { const h = (k) => { const v = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453; return v - Math.floor(v); }, a = i * 2.39996 + seed, d = r * (0.62 + 0.55 * h(1)), z = from + ((h(2) * deep + t * speed * (0.7 + 0.6 * h(3))) % deep); return { x: Math.cos(a) * d, y: y + Math.sin(a) * d * 1.25 + Math.sin(t * 1.3 + i) * 0.2, z, rx: h(4) * 6 + t * (h(5) - 0.5) * 2.4, ry: h(6) * 6 + t * (h(7) - 0.5) * 2.4, rz: h(8) * 6 + t * 0.6, size: 0.75 + 0.5 * h(9), near: z / deep, i }; });
}
export { lerp, clamp, ease };
