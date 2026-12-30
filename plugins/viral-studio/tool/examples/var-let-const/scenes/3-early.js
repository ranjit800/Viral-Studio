import { S, load, show, chalk, think, arrow, cross, KIND, C, bg, go, ease, lerp, clamp, box } from './_shared.js';
import { slot } from '/engine/code.js';
export const preload = () => load('early-var', 'early-let');
const X = 1530;
export const scenes = {
  early(c, { t, dur, at }) {
    bg(c); const p = go(t, at('print') - 0.3, 1.6, (q) => q); show(c, 'early-var', { typed: 0.02 + p * 0.98, focus: t > at('guess') ? null : t > at('create') ? [2] : t > at('print') ? [1] : null });
    chalk(c, '1  print it', X, 290, 64, go(t, at('print'), 0.4)); chalk(c, '2  create it', X, 400, 64, go(t, at('create'), 0.4)); think(c, X, 660, 110, (t - at('guess')) / (dur - at('guess')));
  },
  undef(c, { t, at }) {
    bg(c); show(c, 'early-var', { focus: [1], out: go(t, at('undefined') - 0.1, 0.35, (p) => p) }); const y = 400 + Math.sin(t * 1.8) * 8;
    slot(c, 'score', t > at('yet') ? 'empty' : '', X - 130, y, { w: 330, h: 270, color: C.sun, show: go(t, at('knew'), 0.4, (p) => p) });
    slot(c, 'value', '10', X + 210, 700, { w: 200, h: 170, color: C.paper, show: go(t, at('ten'), 0.4, (p) => p) }); arrow(c, X + 210, 600, X + 60, 520, go(t, at('ten') + 0.3, 0.6) * 0.72, C.paper);
  },
  hoist(c, { t, at }) {
    bg(c); const up = go(t, at('carried'), 1.1, ease.inOut);
    ['line 1', 'line 2'].forEach((l, i) => { const y = 330 + i * 330; c.save(); c.strokeStyle = C.paper; c.globalAlpha = 0.5; c.lineWidth = 5; c.beginPath(); c.moveTo(330, y + 130); c.lineTo(1590, y + 130); c.stroke(); c.restore(); chalk(c, l, 210, y, 56, go(t, 0.1, 0.3)); });
    chalk(c, 'print score', 1330, 330, 64, go(t, 0.3, 0.4)); slot(c, 'score', '', 660, lerp(660, 330, up), { w: 290, h: 220, color: C.sun, show: go(t, 0.2, 0.4, (p) => p) });
    slot(c, 'value', '10', 1330, 660 - 0 * up, { w: 210, h: 180, color: C.paper, show: go(t, 0.4, 0.4, (p) => p), shake: clamp((t - at('stays')) / 0.7) }); if (up > 0 && up < 1) arrow(c, 860, 640, 860, 380, up, C.sun);
  },
  locked(c, { t, at }) {
    bg(c); show(c, 'early-let', { focus: t < at('box') ? [1] : [2], wrong: t > at('stops') ? [1] : [], out: go(t, at('cannot'), 0.4, (p) => p) });
    slot(c, 'score', '', X, 380, { w: 360, h: 290, color: C.mint, locked: true, show: go(t, at('stops'), 0.4, (p) => p), shake: clamp((t - at('locked')) / 0.8) }); chalk(c, 'locked until line 2', X, 640, 52, go(t, at('until'), 0.4), { color: C.mint });
  },
  zone(c, { t, at }) {
    bg(c); const y = 420, w = go(t, 0.2, 1.4, ease.inOut); c.save(); c.globalAlpha = 0.85; box(c, 200 + 460 * w, y, 920 * w, 130, 10, C.tomato); c.restore(); if (w === 1) box(c, 1430, y, 600 * go(t, at('create'), 0.6), 130, 10, C.mint);
    chalk(c, 'temporal dead zone', 660, y, 64, go(t, at('temporal'), 0.5), { color: C.ink }); chalk(c, 'free to use', 1430, y, 56, go(t, at('use'), 0.4), { color: C.ink }); chalk(c, 'let score = 10', 1130, 250, 56, go(t, at('create'), 0.4), { color: C.mint }); arrow(c, 1130, 290, 1130, 345, go(t, at('create'), 0.4), C.mint);
    chalk(c, '1  create     2  use', 960, 700, 96, go(t, at('first'), 0.4));
  },
};
