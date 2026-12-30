// Cut paper: big flat shapes, one colour behind, everything moves to the beat.
import { W, C, clamp, ease, go, bg, at, blob, disc, tag, person } from '/engine/kit.js';
const beat = (t) => { const p = (t * 1.9) % 1; return Math.exp(-((p - 0.12) ** 2) / 0.004) + 0.6 * Math.exp(-((p - 0.36) ** 2) / 0.005); };
export const scenes = {
  demo(c, { t }) {
    bg(c, C.tomato); const b = beat(t);
    for (let i = 0; i < 4; i++) { const p = (t * 0.95 + i / 4) % 1; c.globalAlpha = 0.28 * (1 - p); disc(c, W / 2, 900, 240 + p * 900, C.sun); } c.globalAlpha = 1;
    person(c, W / 2, 560 + Math.sin(t * 40) * 3, 1.05, { phones: 0, mood: -1, shirt: C.sky });
    at(c, W / 2, 1105, (0.92 + b * 0.2) * go(t, 0.1, 0.4, ease.back), 0, () => { blob(c, C.paper, heart(c, 1.18)); blob(c, C.tomato, heart(c, 1)); });
    tag(c, 'thump!', 830, 860, { size: 92, on: C.sun, rot: 0.1, show: clamp(b * 1.6) * go(t, 0.7, 0.1) });
  },
};
const heart = (c, k) => () => { c.moveTo(0, 130 * k); c.bezierCurveTo(-210 * k, -10 * k, -120 * k, -170 * k, 0, -70 * k); c.bezierCurveTo(120 * k, -170 * k, 210 * k, -10 * k, 0, 130 * k); };
