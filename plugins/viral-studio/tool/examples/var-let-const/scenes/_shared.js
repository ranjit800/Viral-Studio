// Shared by all chapters: the code, the board, and a few shapes that come back with the same meaning every time.
// Yellow is var, green is let, blue is const. Red is an error.
import { P, C, bg, box, clamp, lerp, ease, go, font, at as place, disc, curve } from '/engine/kit.js';
import { editor, terminal, snippet } from '/engine/code.js';
export const KIND = { var: () => C.sun, let: () => C.mint, const: () => C.sky };
export const S = {};
export async function load(...names) { for (const n of names) S[n] = await snippet(`${n}.js`); }

/** Code on the left, with its output below. */
export function show(c, name, { typed = 1, out = 0, x = 610, y, w = 1080, title = name + '.js', ...o } = {}) {
  const s = S[name], high = s.code.split('\n').length, top = y ?? (high > 3 ? 330 : 310);
  const where = editor(c, s.code, { x, y: top, w, size: 44, typed, title: title.replace(/-(var|let|new|cart|freeze)/, ''), ...o });
  if (out > 0) terminal(c, s.rows, { x, y: 720, w, size: 40, show: out });
  return where;
}
/** A word on the board. */
export function chalk(c, text, x, y, size, show = 1, { color = C.paper, align = 'center' } = {}) { if (show <= 0) return; c.save(); c.globalAlpha *= clamp(show); c.font = font(size); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(text, x, y + (1 - clamp(show)) * 24); c.restore(); }
/** A room, made of curly braces. show draws the walls. */
export function room(c, x, y, w, h, show, { color = C.paper, label } = {}) {
  if (show <= 0) return; c.save(); c.strokeStyle = color; c.lineWidth = 8; c.lineCap = 'round'; c.setLineDash([2 * (w + h) * clamp(show), 9999]); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 26); c.stroke(); c.restore();
  chalk(c, '{', x - w / 2, y, 150, show * 2 - 1, { color }); chalk(c, '}', x + w / 2, y, 150, show * 2 - 1, { color }); if (label) chalk(c, label, x, y - h / 2 - 40, 40, show * 2 - 1, { color });
}
export function arrow(c, x0, y0, x1, y1, show, color = C.paper, bend = 0) {
  if (show <= 0) return; const p = clamp(show), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bend, q = (a, b, d, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * d;
  c.save(); c.strokeStyle = c.fillStyle = color; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(q(x0, mx, x1, (i / 30) * p), q(y0, my, y1, (i / 30) * p)); c.stroke();
  const x = q(x0, mx, x1, p), y = q(y0, my, y1, p), a = Math.atan2(y - q(y0, my, y1, p - 0.06), x - q(x0, mx, x1, p - 0.06)); place(c, x, y, 1, a, () => { c.beginPath(); c.moveTo(20, 0); c.lineTo(-16, -20); c.lineTo(-16, 20); c.fill(); }); c.restore();
}
export function cross(c, x, y, r, show, color = C.tomato) { if (show <= 0) return; c.save(); c.strokeStyle = color; c.lineWidth = r * 0.28; c.lineCap = 'round'; const p = clamp(show * 2), q = clamp(show * 2 - 1); c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x - r + 2 * r * p, y - r + 2 * r * p); if (q) { c.moveTo(x + r, y - r); c.lineTo(x + r - 2 * r * q, y - r + 2 * r * q); } c.stroke(); c.restore(); }
export function tick(c, x, y, r, show, color = C.mint) { if (show <= 0) return; c.save(); c.strokeStyle = color; c.lineWidth = r * 0.3; c.lineCap = c.lineJoin = 'round'; c.setLineDash([r * 3.6 * clamp(show), 999]); c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.3, y + r * 0.7); c.lineTo(x + r, y - r * 0.7); c.stroke(); c.restore(); }
/** A clock hand while the viewer thinks. p: 0 to 1. */
export function think(c, x, y, r, p) { if (p <= 0 || p >= 1) return; c.save(); c.strokeStyle = C.paper; c.lineWidth = 12; c.globalAlpha *= 0.25; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.globalAlpha *= 4; c.strokeStyle = C.sun; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 6.283 * p); c.stroke(); c.restore(); chalk(c, '?', x, y + 4, r * 1.2, 1); }
export { P, C, bg, box, clamp, lerp, ease, go, font, place, disc, curve, editor, terminal };
