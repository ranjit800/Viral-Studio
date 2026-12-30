import { S, load, show, chalk, think, arrow, KIND, C, bg, go, ease, lerp, place, editor, clamp } from './_shared.js';
import { slot } from '/engine/code.js';
export const preload = () => load('loop-var', 'loop-let');
const X = 1530;
export const scenes = {
  guess(c, { t, dur, at }) {
    bg(c); show(c, 'loop-var', { typed: go(t, 0.1, 2.2, (p) => p), focus: t > at('counts') && t < at('what') ? [t > at('prints') ? 2 : 1] : null });
    [0, 1, 2].forEach((n) => slot(c, 'i', String(n), X - 230 + n * 230, 320, { w: 200, h: 190, color: C.sun, show: go(t, at('zero') + n * 0.3, 0.4, (p) => p) }));
    think(c, X, 640, 110, (t - at('what')) / (dur - at('what')));
  },
  surprise(c, { t, at }) {
    bg(c); show(c, 'loop-var', { out: go(t, at('three'), 1.2, (p) => p) });
    [0, 1, 2].forEach((n) => { const at3 = at('three', n), hit = t > at3; slot(c, hit ? 'really' : 'you say', hit ? '3' : String(n), X - 230 + n * 230, 330, { w: 200, h: 230, color: hit ? C.tomato : C.paper, show: hit ? go(t, at3, 0.3, (p) => 0.6 + 0.4 * p) : go(t, at(['zero', 'one', 'two'][n]), 0.35, (p) => p) }); });
    chalk(c, 'Why three times 3?', X, 640, 58, go(t, at('three', 2) + 0.4, 0.5));
  },
  swap(c, { t, at }) {
    bg(c); const now = t > at('let'), w = show(c, now ? 'loop-let' : 'loop-var', { out: now ? go(t, at('zero'), 1.6, (p) => p) : 0, focus: [1], focusShow: go(t, 0.3, 0.4) - go(t, at('run'), 0.4) });
    const v = w(1, now ? 'let' : 'var'); c.save(); c.strokeStyle = now ? C.mint : C.sun; c.lineWidth = 7; c.strokeRect(v.x - v.w / 2 - 12, v.y - 34, v.w + 24, 68); c.restore();
    chalk(c, 'var', X - 170, 330, 120, go(t, 0.3, 0.4) * (1 - 0.6 * go(t, at('let'), 0.4)), { color: C.sun }); arrow(c, X - 40, 330, X + 40, 330, go(t, at('for'), 0.4)); chalk(c, 'let', X + 180, 330, 120, go(t, at('let'), 0.3), { color: C.mint });
    [0, 1, 2].forEach((n) => slot(c, 'i', String(n), X - 230 + n * 230, 640, { w: 200, h: 200, color: C.mint, show: go(t, at(['zero', 'one', 'two'][n]), 0.35, (p) => p) }));
  },
  promise(c, { t, at }) {
    bg(c); ['var', 'let', 'const'].forEach((k, i) => { const p = go(t, 0.2 + i * 0.35, 0.5, (q) => q); slot(c, k, '?', 460 + i * 500, 400 + Math.sin(t * 1.6 + i) * 14, { w: 380, h: 330, color: KIND[k](), show: p }); });
    chalk(c, 'Which one do you type?', 960, 740, 76, go(t, at('which'), 0.5));
  },
};
