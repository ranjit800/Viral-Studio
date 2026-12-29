// Yellow = the big square. Blue and pink = the two small ones.
import { W, C, T, bg, go, lerp, clamp, font, tag } from '/engine/kit.js';
const U = 84, X = 400, Y = 800; // right angle of a 3-4-5 triangle
function poly(c, pts, show, color, fill = 0) {
  if (show <= 0) return; c.save(); c.strokeStyle = c.fillStyle = color; c.lineWidth = 11; c.lineJoin = c.lineCap = 'round';
  c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.closePath(); if (fill > 0) { c.save(); c.clip(); c.globalAlpha = 0.5; c.lineWidth = 9; c.beginPath(); for (let i = -900; i < 900 * fill * 2 - 900; i += 26) { c.moveTo(X + i, Y - 700); c.lineTo(X + i - 500, Y + 700); } c.stroke(); c.restore(); }
  const L = pts.reduce((s, p, i) => s + Math.hypot(p[0] - pts[(i + 1) % pts.length][0], p[1] - pts[(i + 1) % pts.length][1]), 0); c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.closePath(); c.setLineDash([L * show, 9999]); c.stroke(); c.globalAlpha = 0.35; c.lineWidth = 17; c.stroke(); c.restore();
}
const A = [X, Y], B = [X + 4 * U, Y], D = [X, Y - 3 * U];
const say = (c, s, x, y, show, color) => { c.save(); c.globalAlpha = clamp(show); c.font = font(92); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); c.restore(); };
function all(c, a, b, h, tri) {
  poly(c, [A, B, D], tri, C.paper);
  poly(c, [A, D, [X - 3 * U, Y - 3 * U], [X - 3 * U, Y]], a, C.sky, a); poly(c, [A, B, [X + 4 * U, Y + 4 * U], [X, Y + 4 * U]], b, C.tomato, b);
  poly(c, [D, B, [X + 7 * U, Y - 4 * U], [X + 3 * U, Y - 7 * U]], h, C.sun, h);
}
export const scenes = {
  one(c, { t, dur }) { bg(c); all(c, go(t, dur * 0.3, 0.6), go(t, dur * 0.55, 0.6), 0, go(t, 0, 0.6)); say(c, '9', X - 1.5 * U, Y - 1.5 * U, go(t, dur * 0.45), C.paper); say(c, '16', X + 2 * U, Y + 2 * U, go(t, dur * 0.7), C.paper); },
  two(c, { t, dur }) { bg(c); all(c, 1, 1, go(t, 0.35, 0.8), 1); say(c, '9', X - 1.5 * U, Y - 1.5 * U, 1, C.paper); say(c, '16', X + 2 * U, Y + 2 * U, 1, C.paper); say(c, '25', X + 3.5 * U, Y - 3.5 * U, go(t, 0.8), C.paper); tag(c, '9 + 16 = 25', 330, 340, { size: 62, color: C.sun, show: go(t, 1, 0.4) }); },
};
