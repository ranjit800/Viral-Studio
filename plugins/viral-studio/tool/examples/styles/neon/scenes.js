// Blue = a possible path. Pink = the path that wins.
import { W, C, bg, go, lerp, clamp, glow, disc, tag } from '/engine/kit.js';
const layers = [3, 5, 5, 4], pos = (l, i) => [170 + l * 247, 800 + (i - (layers[l] - 1) / 2) * 190], WIN = [1, 3, 1, 2];
function net(c, t, lit, win) {
  c.lineWidth = 3; for (let l = 0; l < 3; l++) for (let i = 0; i < layers[l]; i++) for (let j = 0; j < layers[l + 1]; j++) {
    const [x, y] = pos(l, i), [u, v] = pos(l + 1, j), on = clamp(lit * 4 - l); c.strokeStyle = C.sky; c.globalAlpha = 0.1 + 0.3 * on; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
    if (on > 0) { const p = (t * 0.9 + ((i * 7 + j * 5 + l * 3) % 10) / 10) % 1; c.globalAlpha = on * Math.sin(p * Math.PI) * (1 - win * 0.6); disc(c, lerp(x, u, p), lerp(y, v, p), 7, C.sky); }
  }
  c.globalAlpha = 1;
  if (win > 0) glow(c, C.tomato, () => { c.lineWidth = 12; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pos(0, WIN[0])); for (let l = 1; l < 4; l++) { const q = clamp(win * 3 - l + 1); if (q <= 0) break; const [x, y] = pos(l - 1, WIN[l - 1]), [u, v] = pos(l, WIN[l]); c.lineTo(lerp(x, u, q), lerp(y, v, q)); } c.stroke(); });
  layers.forEach((n, l) => { for (let i = 0; i < n; i++) { const [x, y] = pos(l, i), on = clamp(lit * 4 - l + 0.3), w = i === WIN[l] && win * 3 >= l - 0.1, k = w ? C.tomato : C.sky; disc(c, x, y, 34, C.ink); c.save(); c.globalAlpha = 0.35 + 0.65 * on; glow(c, k, () => { c.lineWidth = w ? 11 : 6; c.beginPath(); c.arc(x, y, 34 + (w ? 5 * Math.sin(t * 8) : 0), 0, 7); c.stroke(); }, 14 + 26 * on); c.restore(); if (w) disc(c, x, y, 17, C.paper); } });
}
export const scenes = {
  one(c, { t, dur }) { bg(c); net(c, t, go(t, 0, dur * 0.9, (p) => p), 0); },
  two(c, { t }) { bg(c); net(c, t + 2, 1, go(t, 0.2, 0.9, (p) => p)); tag(c, 'next word', 700, 290, { size: 64, color: C.tomato, show: go(t, 0.95, 0.35) }); },
};
