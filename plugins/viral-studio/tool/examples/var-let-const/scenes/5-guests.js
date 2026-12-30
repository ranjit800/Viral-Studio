import { S, load, show, chalk, room, tick, C, bg, go, ease, lerp, clamp, place, box, terminal } from './_shared.js';
import { slot, editor } from '/engine/code.js';
export const preload = () => load('guests-var', 'guests-let');
const X = 1530;
const rows = (name, n) => S[name].rows.slice(0, n);
export const scenes = {
  party(c, { t, at }) {
    bg(c); show(c, 'guests-var', { y: 320, size: 42, title: 'guests.js', focus: t < at('go') ? [1] : t < at('invite') ? [2] : [3] }); const n = t > at('meera') ? 2 : t > at('ravi') ? 1 : 0; if (n) terminal(c, rows('guests-var', n), { x: 610, y: 740, w: 1080, size: 40 });
    slot(c, 'logged in', '"Asha"', X, 280, { w: 380, h: 250, color: C.sun, show: go(t, at('asha'), 0.4, (p) => p) }); ['Ravi', 'Meera'].forEach((g, i) => { const s = go(t, at('list') + i * 0.35, 0.35, ease.back); if (s > 0) place(c, X - 130 + i * 260, 600, s, 0, () => { box(c, 0, 0, 220, 100, 14, C.paper); chalk(c, g, 0, 2, 46, 1, { color: C.ink }); }); const done = t > at(g); if (done) tick(c, X - 130 + i * 260, 710, 30, go(t, at(g), 0.35)); });
  },
  hello(c, { t, at }) {
    bg(c); show(c, 'guests-var', { y: 320, size: 42, title: 'guests.js', focus: [5] }); terminal(c, rows('guests-var', t > at('greet') ? 3 : 2), { x: 610, y: 740, w: 1080, size: 40 }); chalk(c, 'Hello Meera?', X, 300, 80, go(t, at('meera'), 0.4), { color: C.tomato }); chalk(c, 'Asha', X + Math.sin(t * 3) * 12, 560, 110, go(t, at('where'), 0.4) * (0.55 + 0.45 * Math.sin(t * 4)), { color: C.sun }); chalk(c, 'gone', X, 680, 54, go(t, at('go'), 0.4));
  },
  push(c, { t, at }) {
    bg(c); const a = go(t, at('every'), 0.9, ease.inOut), b = go(t, at('pushed'), 0.9, ease.inOut); slot(c, 'var name', '', 960, 380, { w: 620, h: 420, color: C.sun, show: go(t, 0.1, 0.4, (p) => p) });
    const word = (s, x, y) => { box(c, x, y, 330, 150, 18, s === 'Asha' ? C.mint : C.sky); chalk(c, s, x, y + 2, 78, 1, { color: C.ink }); }; word('Asha', lerp(960, 1640, a), lerp(436, 330, a)); if (a > 0) word('Ravi', lerp(lerp(150, 960, a), 1640, b), lerp(436, 540, b)); if (b > 0) word('Meera', lerp(150, 960, b), 436); chalk(c, 'pushed out', 1640, 690, 48, go(t, at('out'), 0.4), { color: C.tomato });
  },
  safe(c, { t, at }) {
    bg(c); show(c, 'guests-let', { y: 320, size: 42, title: 'guests.js', focus: t < at('loop') ? [1, 2] : t < at('asha') ? [2, 3, 4] : [5], out: 0 }); if (t > at('loop')) terminal(c, rows('guests-let', t > at('hello') ? 3 : 2), { x: 610, y: 740, w: 1080, size: 40 });
    slot(c, 'name', '"Asha"', X, 220, { w: 320, h: 210, color: C.mint, show: go(t, 0.2, 0.4, (p) => p) }); tick(c, X + 230, 220, 44, go(t, at('safe'), 0.4)); room(c, X, 640, 520, 330, go(t, at('room'), 0.7, ease.inOut), { label: 'the loop' }); slot(c, 'name', t > at('asha') ? '"Meera"' : '"Ravi"', X + Math.sin(t * 2) * 40, 640, { w: 280, h: 190, color: C.mint, show: go(t, at('box'), 0.4, (p) => p) });
  },
  evening(c, { t, at }) {
    bg(c); [['no error', 'error'], ['no warning', 'warning'], ['wrong name', 'wrong']].forEach(([x, w], i) => chalk(c, x, 480, 270 + i * 160, 80, go(t, at(w), 0.35), { color: i === 2 ? C.tomato : C.paper })); const p = go(t, at('that'), 4.5, (q) => q), s = go(t, at('that') - 0.2, 0.4);
    c.save(); c.globalAlpha = s; c.strokeStyle = C.paper; c.lineWidth = 12; c.beginPath(); c.arc(1380, 430, 260, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.beginPath(); c.moveTo(1380 + Math.cos(a) * 225, 430 + Math.sin(a) * 225); c.lineTo(1380 + Math.cos(a) * 245, 430 + Math.sin(a) * 245); c.stroke(); } c.lineCap = 'round'; for (const [r, k, w, col] of [[140, p * 0.35 + 0.5, 18, C.paper], [205, p * 4.2, 10, C.sun]]) { const a = k * 6.283 - 1.57; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(1380, 430); c.lineTo(1380 + Math.cos(a) * r, 430 + Math.sin(a) * r); c.stroke(); } c.restore();
  },
};
