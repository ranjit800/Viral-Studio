import { S, load, show, chalk, arrow, C, bg, go, ease, lerp, clamp, place, box } from './_shared.js';
import { slot } from '/engine/code.js';
export const preload = () => load('loop-var', 'loop-let');
/** A print that waits for its turn. */
function note(c, x, y, text, show, color = C.paper) { if (show <= 0) return; place(c, x, y, show, 0, () => { box(c, 0, 0, 300, 130, 14, color); chalk(c, text, 0, 2, 48, 1, { color: C.ink }); }); }
export const scenes = {
  one(c, { t, at }) {
    bg(c); const n = Math.min(3, Math.max(0, Math.floor((t - at('only')) / 0.55))); show(c, 'loop-var', { focus: [1] }); chalk(c, 'one box for all rounds', 1530, 640, 48, go(t, at('one'), 0.4));
    slot(c, 'i', String(n), 1530, 380, { w: 340, h: 290, color: C.sun, show: go(t, at('var'), 0.4, (p) => p) });
    [0, 1, 2].forEach((k) => note(c, 300 + k * 330, 720, `print i`, go(t, at('only') + k * 0.55, 0.35, ease.back)));
  },
  wait(c, { t, at }) {
    bg(c); const read = at('every'); slot(c, 'i', '3', 960, 260, { w: 400, h: 320, color: C.sun }); chalk(c, 'loop finished', 1480, 260, 60, go(t, at('finished'), 0.4), { color: C.tomato });
    [0, 1, 2].forEach((k) => { const x = 420 + k * 540, s = go(t, read + k * 0.3, 0.45, ease.inOut), wob = t < at('time') ? Math.sin(t * 5 + k) * 0.05 : 0; arrow(c, x, 620, 960 + (k - 1) * 90, 440, s, C.sun); place(c, x, 700, 1, wob, () => note(c, 0, 0, s === 1 ? 'prints 3' : 'waiting…', 1, s === 1 ? C.tomato : C.paper)); });
  },
  each(c, { t, at }) {
    bg(c); [['first', 'zero'], ['next', 'one'], ['last', 'two']].forEach(([w, v], k) => { const x = 420 + k * 540; slot(c, 'i', t > at(v) ? String(k) : '', x, 290, { w: 330, h: 290, color: C.mint, show: go(t, at('round') + k * 0.25, 0.4, (p) => p) }); const s = go(t, at('each') + k * 0.3, 0.45, ease.inOut); arrow(c, x, 620, x, 460, s, C.mint); note(c, x, 700, s === 1 ? `prints ${k}` : 'waiting…', go(t, at('round') + 0.2 + k * 0.25, 0.35, ease.back), s === 1 ? C.mint : C.paper); });
  },
};
