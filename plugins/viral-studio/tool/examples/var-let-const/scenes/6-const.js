import { S, load, show, chalk, room, think, arrow, cross, tick, C, bg, go, ease, lerp, clamp, place, box, disc } from './_shared.js';
import { slot } from '/engine/code.js';
export const preload = () => load('const-new', 'const-cart', 'const-freeze');
const X = 1530;
/** A bag with things in it, and a label on a string. */
function bag(c, x, y, s, n, { label = 'cart', color = C.sky, open = 0, shut = 0 } = {}) {
  place(c, x, y, s, 0, () => {
    c.strokeStyle = C.paper; c.lineWidth = 12; c.beginPath(); c.arc(0, -150, 90, Math.PI, 0); c.stroke(); c.fillStyle = color; c.beginPath(); c.moveTo(-180, -150); c.lineTo(180, -150); c.lineTo(215, 190); c.lineTo(-215, 190); c.fill();
    c.fillStyle = 'rgb(0 0 0 / .22)'; c.beginPath(); c.ellipse(0, -150, 180, 26 + open * 16, 0, 0, 7); c.fill();
    for (let i = 0; i < n; i++) box(c, (i - (n - 1) / 2) * 130, 50, 104, 104, 14, C.sun); if (shut > 0) { c.fillStyle = C.tomato; c.fillRect(-200, -176, 400 * clamp(shut), 44); }
    c.strokeStyle = C.paper; c.lineWidth = 6; c.beginPath(); c.moveTo(150, -150); c.quadraticCurveTo(250, -260, 330, -200); c.stroke(); place(c, 400, -190, 1, 0.08, () => { box(c, 0, 0, 190, 84, 12, C.paper); disc(c, -78, 0, 9, C.ink); chalk(c, label, 8, 2, 46, 1, { color: C.ink }); });
  });
}
export const scenes = {
  price(c, { t, at }) {
    bg(c); room(c, 620, 420, 760, 480, go(t, at('room'), 0.9, ease.inOut), { color: C.sky }); const f = go(t, at('filled'), 0.4, (p) => p);
    slot(c, 'price', f ? '50' : '', 620, 420, { w: 400, h: 310, color: C.sky, show: go(t, 0.2, 0.4, (p) => p), locked: t > at('cannot') }); const n = go(t, at('new'), 0.9, ease.inOut); slot(c, 'new', '60', lerp(1750, 1190, Math.sin(n * Math.PI * 0.8)), 420, { w: 250, h: 210, color: C.paper, show: go(t, at('put'), 0.4, (p) => p) }); chalk(c, 'const', 1480, 700, 110, go(t, 0.3, 0.4), { color: C.sky });
  },
  sixty(c, { t, at }) {
    bg(c); show(c, 'const-new', { focus: t < at('sixty') - 0.4 ? [1] : [2], wrong: t > at('error') ? [2] : [], out: go(t, at('assignment'), 0.4, (p) => p) });
    slot(c, 'price', '50', X, 330, { w: 380, h: 280, color: C.sky, locked: true, shake: clamp((t - at('sixty')) / 0.8) }); const k = clamp((t - at('sixty')) / 0.9); slot(c, 'new', '60', X, 730 - Math.sin(k * Math.PI) * 120, { w: 240, h: 200, color: C.paper, show: go(t, at('change'), 0.4, (p) => p) }); cross(c, X + 190, 640, 38, go(t, at('error'), 0.4, (p) => p));
  },
  cart(c, { t, dur, at }) {
    bg(c); show(c, 'const-cart', { focus: t < at('can') ? [1] : [2] }); bag(c, X - 90, 400, 0.8, 1, { open: Math.sin(t * 2) }); think(c, X - 90, 710, 90, (t - at('can')) / (dur - at('can')));
  },
  yes(c, { t, at }) {
    bg(c); const two = t > at('two'); show(c, 'const-cart', { focus: t > at('lock') ? [1] : [2, 3], out: go(t, at('two') - 0.1, 0.35, (p) => p) }); bag(c, X - 90, 400, 0.8, two ? 2 : 1, { open: Math.sin(t * 2) });
    chalk(c, 'the cart: open', X, 660, 54, go(t, at('did'), 0.4), { color: C.mint }); chalk(c, 'the name: locked', X, 750, 54, go(t, at('only'), 0.4), { color: C.tomato });
  },
  bag(c, { t, at }) {
    bg(c); const try1 = clamp((t - at('cannot')) / 1.4), away = Math.sin(try1 * Math.PI) * 40, extra = go(t, at('more'), 0.8, ease.inOut);
    bag(c, 560 + away, 470, 1.15, t > at('more') + 0.7 ? 2 : 1, { open: go(t, at('open'), 0.5) }); if (extra > 0 && extra < 1) box(c, 560, lerp(60, 470, extra), 110, 110, 14, C.sun);
    const o = go(t, at('another'), 0.5); c.save(); c.globalAlpha = o * (1 - 0.6 * go(t, at('but'), 0.4)); place(c, 1500, 490, 0.9, 0, () => { c.fillStyle = C.plum; c.beginPath(); c.moveTo(-180, -150); c.lineTo(180, -150); c.lineTo(215, 190); c.lineTo(-215, 190); c.fill(); c.strokeStyle = C.paper; c.lineWidth = 12; c.beginPath(); c.arc(0, -150, 90, Math.PI, 0); c.stroke(); }); c.restore();
    arrow(c, 1130, 250, 1330, 310, go(t, at('another'), 0.5) * (1 - go(t, at('but'), 0.3)), C.tomato); cross(c, 1230, 280, 44, go(t, at('bag', 1), 0.4, (p) => p)); tick(c, 560, 780, 50, go(t, at('things'), 0.4));
  },
  freeze(c, { t, at }) {
    bg(c); show(c, 'const-freeze', { size: 40, focus: t < at('now') ? [1] : t < at('prints') ? [2] : [3], out: go(t, at('one'), 0.4, (p) => p) }); bag(c, X - 90, 420, 0.8, 1, { shut: go(t, at('freeze'), 0.5) });
    const k = clamp((t - at('two')) / 1), y = lerp(40, 260, Math.sin(k * Math.PI)); if (k > 0 && k < 1) box(c, X - 90, y, 90, 90, 14, C.sun); chalk(c, 'closed', X - 90, 660, 60, go(t, at('closed'), 0.4), { color: C.tomato });
  },
};
