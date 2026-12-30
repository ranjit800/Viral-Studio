import { S, load, show, chalk, room, arrow, cross, tick, KIND, C, bg, go, ease, lerp, clamp, place, disc } from './_shared.js';
import { slot } from '/engine/code.js';
export const preload = () => load('room-var', 'room-let');
const X = 1530;
export const scenes = {
  box(c, { t, at }) {
    bg(c); const spread = go(t, at('three'), 0.8, ease.inOut);
    ['var', 'let', 'const'].forEach((k, i) => slot(c, i === 1 || spread > 0.02 ? `${k} name` : '', 'value', 960 + (i - 1) * 540 * spread, 420, { w: 420, h: 340, color: KIND[k](), show: i === 1 ? go(t, 0.1, 0.45, (p) => p) : spread }));
    if (t > at('where')) { const a = go(t, at('where'), 0.6); chalk(c, 'Who can see it?', 960, 730, 80, a); place(c, 960 + Math.sin(t * 2) * 380, 190, a, 0, () => { c.fillStyle = C.paper; c.beginPath(); c.ellipse(0, 0, 80, 46, 0, 0, 7); c.fill(); disc(c, Math.cos(t * 2) * 26, 4, 24, C.ink); }); }
  },
  walls(c, { t, at }) {
    bg(c); room(c, 960, 430, 900, 520, go(t, at('pair'), 1, ease.inOut), { label: 'a room' });
    slot(c, 'inside', 'secret', 960, 430, { w: 360, h: 270, color: C.mint, show: go(t, at('room'), 0.4, (p) => p) });
    const o = go(t, at('outside'), 0.5); chalk(c, 'code', 210, 380, 60, o); chalk(c, 'outside', 210, 450, 60, o); arrow(c, 330, 420, 478, 420, go(t, at('not'), 0.5), C.tomato); cross(c, 420, 420, 34, go(t, at('see'), 0.4, (p) => p));
  },
  leak(c, { t, at }) {
    bg(c); show(c, 'room-var', { focus: t < at('make') ? [1, 3] : t < at('print') ? [2] : [4], out: go(t, at('works'), 0.4, (p) => p) });
    room(c, X, 330, 520, 360, 1); const p = go(t, at('print'), 0.9, ease.inOut);
    slot(c, 'city', '"Pune"', X, lerp(330, 690, p), { w: 300, h: 210, color: C.sun, show: go(t, at('city'), 0.4, (q) => q) }); tick(c, X + 240, 690, 40, go(t, at('works'), 0.4));
  },
  function(c, { t, at }) {
    bg(c); [['if', 330], ['for', 800], ['function', 1470]].forEach(([n, x], i) => { const strong = i === 2, s = go(t, strong ? at('one') : at('if') - 0.2 + i * 0.5, 0.7, ease.inOut), w = strong ? 640 : 380; room(c, x, 420, w, 380, s, { label: n, color: strong ? C.tomato : C.paper });
      const m = strong ? clamp(t - at('function')) * Math.abs(Math.sin(t * 2.2)) * 150 : go(t, at('cannot') + i * 0.35, 0.8, ease.inOut) * 330; slot(c, 'var', 'x', x + (strong ? m : 0), 420 + (strong ? 0 : m), { w: 190, h: 170, color: C.sun, show: go(t, 0.2 + i * 0.2, 0.4, (p) => p) }); });
  },
  stay(c, { t, at }) {
    bg(c); show(c, 'room-let', { focus: t < at('box') ? [2] : t < at('outside') ? [1, 2, 3] : [4], wrong: t > at('not') ? [4] : [], out: go(t, at('not'), 0.4, (p) => p) });
    room(c, X, 330, 520, 360, 1, { color: C.mint }); slot(c, 'city', '"Pune"', X + Math.sin(t * 2) * 60 * (t < at('outside') ? 1 : 0.3), 330, { w: 300, h: 210, color: C.mint });
    arrow(c, X, 800, X, 540, go(t, at('outside'), 0.6), C.tomato); cross(c, X, 610, 44, go(t, at('not'), 0.4, (p) => p));
  },
  favour(c, { t, at }) {
    bg(c); const go1 = go(t, at('before'), 2.6, (p) => p);
    chalk(c, 'without the error', 130, 190, 50, go(t, at('before') - 0.3, 0.4), { align: 'left' }); chalk(c, 'with the error', 130, 560, 50, go(t, 0.2, 0.4), { align: 'left' });
    for (let i = 0; i < 6; i++) for (const [r, y] of [[0, 330], [1, 700]]) { const x = 220 + i * 295, bad = r === 0 && go1 * 6 > i + 0.4, stop = r === 1 && i === 0; c.save(); c.globalAlpha = r === 0 ? go(t, at('before') - 0.3, 0.4) : go(t, 0.2, 0.4); c.strokeStyle = c.fillStyle = bad || (stop && t > at('error')) ? C.tomato : C.paper; c.lineWidth = 7; c.strokeRect(x - 100, y - 70, 200, 140); for (let k = 0; k < 3; k++) c.fillRect(x - 74, y - 38 + k * 32, [140, 96, 120][k], 10); if (i < 5) c.fillRect(x + 110, y - 4, 70, 8); c.restore(); }
    if (go1 > 0 && go1 < 1) disc(c, 220 + go1 * 5 * 295, 330, 26, C.tomato); cross(c, 220, 700, 54, go(t, at('error'), 0.4, (p) => p)); chalk(c, 'found here, at once', 400, 830, 50, go(t, at('favour'), 0.4), { color: C.mint });
  },
};
