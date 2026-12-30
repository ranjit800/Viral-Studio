import { S, load, show, chalk, arrow, cross, C, bg, go, ease, lerp, clamp, box } from './_shared.js';
import { slot } from '/engine/code.js';
export const preload = () => load('twice-var', 'twice-let');
const X = 1530;
export const scenes = {
  twice(c, { t, at }) {
    bg(c); show(c, 'twice-var', { focus: t < at('asha') ? [1, 2] : t < at('ravi') ? [1] : [2], out: go(t, at('ravi') + 0.3, 0.4, (p) => p) }); const r = go(t, at('replaced'), 0.9, ease.inOut);
    slot(c, 'user', '"Asha"', X, 400 + r * 330, { w: 380, h: 270, color: C.sun, show: go(t, at('same'), 0.4, (p) => p), gone: r }); slot(c, 'user', '"Ravi"', X, lerp(-200, 400, r), { w: 380, h: 270, color: C.sun });
  },
  many(c, { t, at }) {
    bg(c); const p = go(t, at('thousand') - 0.4, 3.2, ease.inOut), H0 = 26; c.save(); c.beginPath(); c.rect(360, 60, 1200, 800); c.clip();
    for (let i = 0; i < 260; i++) { const y = 100 + i * 34 - p * 7400; if (y < 40 || y > 880) continue; const hit = i === 3 || i === 236; c.globalAlpha = hit ? 1 : 0.35; box(c, 480 + ((i * 97) % 380) / 2 + (hit ? 60 : 0), y, 180 + ((i * 97) % 380), 14, 7, hit ? C.sun : C.paper); if (hit) chalk(c, i === 3 ? 'var user = "Asha"' : 'var user = "Ravi"', 1000, y, 48, 1, { align: 'left', color: C.sun }); } c.restore();
    chalk(c, `line ${Math.round(3 + p * 997)}`, 220, 440, 54, 1); chalk(c, 'no warning', 1720, 440, 50, go(t, at('nobody'), 0.4), { color: C.tomato });
  },
  refuse(c, { t, at }) {
    bg(c); show(c, 'twice-let', { focus: [2], wrong: t > at('refuses') ? [2] : [], out: go(t, at('already'), 0.4, (p) => p) });
    slot(c, 'user', '"Asha"', X, 330, { w: 360, h: 260, color: C.mint }); const b = clamp((t - at('refuses')) / 0.9), k = Math.abs(Math.sin(b * Math.PI)) * 140; slot(c, 'user', '"Ravi"', X, 760 - k, { w: 300, h: 210, color: C.paper, show: go(t, 0.1, 0.3, (p) => p) }); cross(c, X, 560, 40, go(t, at('refuses') + 0.4, 0.4, (p) => p));
  },
};
