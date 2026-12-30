import { S, load, show, chalk, cross, tick, arrow, KIND, C, bg, go, ease, lerp, clamp, box, place, editor } from './_shared.js';
import { slot } from '/engine/code.js';
export const preload = () => load('loop-var');
const COLS = ['var', 'let', 'const'];
/** A question with the box it asks about, and the answer. */
function quiz(c, t, at, { name, value, word, when, line }) { const a = go(t, at(when), 0.4, (p) => p); slot(c, name, value, 560, 400, { w: 460, h: 350, color: a > 0 ? KIND[word]() : C.paper, show: go(t, 0.1, 0.4, (p) => p) }); chalk(c, a > 0 ? word : '?', 1330, 360, 220, a > 0 ? go(t, at(when), 0.3) : 1, { color: a > 0 ? KIND[word]() : C.paper }); chalk(c, line, 1330, 580, 58, go(t, at(when) + 0.3, 0.4)); }
export const scenes = {
  table(c, { t, at }) {
    bg(c); COLS.forEach((k, i) => chalk(c, k, 1000 + i * 300, 170, 84, go(t, 0.1 + i * 0.15, 0.3), { color: KIND[k]() }));
    [['Leaves its room', at('leave'), [1, 0, 0], [at('var'), at('var') + 0.3, at('var') + 0.5]], ['Same name twice', at('twice'), [1, 0, 0], [at('var', 1), at('var', 1) + 0.3, at('var', 1) + 0.5]], ['Gets a new value', at('new'), [1, 1, 0], [at('var', 2), at('let'), at('const')]]].forEach(([q, w, yes, when], r) => {
      const y = 340 + r * 190; chalk(c, q, 160, y, 62, go(t, w - 0.3, 0.4), { align: 'left' }); c.save(); c.globalAlpha = 0.3 * go(t, w - 0.3, 0.4); box(c, 960, y + 95, 1640, 5, 2, C.paper); c.restore();
      yes.forEach((v, i) => (v ? tick(c, 1000 + i * 300, y, 42, go(t, when[i], 0.4), C.sun) : cross(c, 1000 + i * 300, y, 32, go(t, when[i], 0.35, (p) => p), C.paper))); });
  },
  score(c, { t, at }) { bg(c); quiz(c, t, at, { name: 'score', value: String(Math.floor(clamp(t - at('score'), 0, 99) * 3) * 10), word: 'let', when: 'let', line: 'it changes' }); },
  week(c, { t, at }) { bg(c); quiz(c, t, at, { name: 'days', value: '7', word: 'const', when: 'const', line: 'always 7' }); for (let i = 0; i < 7; i++) box(c, 390 + i * 57, 700, 44, 44 * go(t, 0.3 + i * 0.12, 0.3), 8, i < clamp((t - 0.6) / 0.25, 0, 7) ? C.sky : C.paper); },
  list(c, { t, at }) { bg(c); const names = ['Asha', 'Ravi', 'Meera', 'John', 'Zoya'], n = Math.min(5, 1 + Math.floor(t / 1.1)); quiz(c, t, at, { name: 'friends', value: '', word: 'const', when: 'const', line: 'same list, more names' }); names.slice(0, n).forEach((x, i) => chalk(c, x, 560, 356 + i * 46, 40, go(t, i * 1.1, 0.3), { color: C.ink })); },
  rule(c, { t, at }) {
    bg(c); [['const', 'start here', 'const', 330], ['let', 'if it must change', 'let', 960], ['var', 'old code only', 'var', 1590]].forEach(([k, line, w, x], i) => { const s = go(t, at(w), 0.45, (p) => p); slot(c, k, '', x, 400 + i * 40, { w: 420, h: 320 - i * 40, color: KIND[k](), show: s, gone: i === 2 ? 0.45 : 0 }); chalk(c, line, x, 700, 50, go(t, at(w) + 0.25, 0.4)); if (i) arrow(c, x - 390, 420, x - 240, 420 + i * 10, go(t, at(w) - 0.3, 0.4)); });
  },
  why(c, { t, at }) {
    bg(c); slot(c, 'const', 'price', 600, 420, { w: 480, h: 360, color: C.sky, locked: true, show: go(t, 0.1, 0.4, (p) => p) }); arrow(c, 1150, 420, 900, 420, go(t, at('tells'), 0.6)); chalk(c, 'next reader', 1450, 420, 72, go(t, at('reader'), 0.4)); chalk(c, 'This name will not move', 960, 760, 76, go(t, at('this'), 0.5), { color: C.sky });
  },
  task(c, { t, at }) {
    bg(c); const now = t > at('const'), word = now ? 'const' : 'var', w = editor(c, S['loop-var'].code.replace('var', word), { x: 960, w: 1360, y: 330, size: 54, title: 'your turn' }), v = w(1, word), p = now ? go(t, at('const'), 0.5, ease.back) : 1; c.save(); c.strokeStyle = KIND[word](); c.lineWidth = 8; c.strokeRect(v.x - (v.w / 2 + 12) * p, v.y - 40, (v.w + 24) * p, 80); c.restore();
    chalk(c, 'Guess first. Then run it.', 960, 640, 76, go(t, at('guess'), 0.4)); chalk(c, 'What did you see?', 960, 770, 76, go(t, at('tell'), 0.4), { color: C.sun });
  },
};
