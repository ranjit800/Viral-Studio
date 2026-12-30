// Used by every chapter. Yellow = the light that carries your message.
import { C, lerp, disc } from '/engine/kit.js';
import { trail } from '/engine/map.js';
// Simplified routes over open sea, to show the idea. They are not the exact paths of real cables.
export const CABLES = [
  [[-73.5, 40.3], [-60, 42], [-35, 47], [-12, 50], [-4.6, 50.8]],
  [[-80, 26.7], [-60, 32], [-30, 38], [-9.6, 38.5]],
  [[72.6, 18.9], [62, 15], [51, 12.8], [43.4, 12.4], [38, 21], [34, 27.5], [32.5, 29.8]],
  [[32.3, 31.4], [25, 34], [15, 36.2], [9, 38.5], [5.4, 43]],
  [[-38.4, -3.8], [-25, 5], [-18, 14.6]], [[-18, 14.6], [-20, 24], [-12, 35], [-9.6, 38.5]],
  [[18.2, -33.9], [5, -15], [-8, 3], [-18, 14.6]],
  [[72.6, 18.9], [74, 9], [80, 5], [94, 6], [100, 4], [103.7, 1.1]],
];
export function cables(c, m, show, { width = 7, color = C.sky } = {}) { return CABLES.map((k, i) => trail(c, m, k, show * 1.6 - i * 0.08, { width, color, head: false })); }
/** A glow that runs along a line. */
export function spark(c, x, y, r) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [k, a] of [[3.4, 0.12], [2, 0.25], [1, 0.9]]) { c.globalAlpha = a; disc(c, x, y, r * k, C.sun); } c.restore(); }
/** Deep water, with light from above and slow specks. */
export function sea(c, W, H, t, depth = 0) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, depth ? '#0d2b4a' : '#1f6a93'); g.addColorStop(1, '#040a18'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = 0.07 * (1 - depth); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const x = W * (0.1 + i * 0.17) + Math.sin(t * 0.5 + i) * 40; c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 90, -10); c.lineTo(x - 160, H * 0.8); c.lineTo(x - 380, H * 0.8); c.fill(); } c.restore();
  c.save(); for (let i = 0; i < 60; i++) { const x = (i * 137.5 + t * (6 + i % 5)) % W, y = (i * 91.7 + t * (8 + i % 7) * 2) % H; c.globalAlpha = 0.15 + (i % 4) * 0.07; disc(c, x, y, 1.5 + (i % 3), '#cfe6ff'); } c.restore();
}
/** Uneven sea floor along y. */
export function floor(c, W, H, y, shift = 0) { for (const [d, col] of [[-26, '#1c2b45'], [0, '#0f1a2e']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + d + Math.sin((x + shift) / 170) * 26 + Math.sin((x + shift) / 61) * 9); c.lineTo(W, H); c.fill(); } }
export const floorAt = (x, y, shift = 0) => y + Math.sin((x + shift) / 170) * 26 + Math.sin((x + shift) / 61) * 9;
