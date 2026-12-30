import { W, H, P, C, go, ease, lerp, clamp, tag, disc, art, stick, count, at, font, curve } from '/engine/kit.js';
import { loadMap, map, fly } from '/engine/map.js';
import { cables, spark, sea, floor, floorAt } from '/video/scenes/_shared.js';
let ship, anchor; export async function preload() { await loadMap(); [ship, anchor] = await Promise.all([art('ship'), art('anchor')]); }
const SPOTS = [[-30, 45.2], [-45, 35], [46, 12.9], [36, 24.3], [18, 35.6], [-19, 20], [2, -10], [87, 5.5], [66, 16.2], [-12, 42]];
const END = { to: [20, 22], zoom: 1.1 };
export const scenes = {
  breaks(c, { t, dur, at: said }) {
    const m = map(c, fly(t, [[0, { to: [10, 25], zoom: 1.9 }], [dur, { to: [22, 23], zoom: 1.5 }]], dur), { dim: 0.15 }); cables(c, m, 1, { width: 8 });
    SPOTS.forEach((s, i) => { const a = said('break') - 0.1 + i * 0.28, p = go(t, a, 0.3, ease.back); if (!p) return; const [x, y, on] = m(s); if (!on) return; const w = Math.max(0, (t - a) * 0.8) % 1; c.save(); c.globalAlpha = 1 - w; c.strokeStyle = C.tomato; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 20 + w * 70, 0, 7); c.stroke(); c.restore(); at(c, x, y, p, Math.PI / 4, () => { c.fillStyle = C.tomato; c.fillRect(-32, -8, 64, 16); c.fillRect(-8, -32, 16, 64); }); });
    const n = go(t, said('hundred') - 0.4, 1.6); tag(c, n < 1 ? count(200, n) : '150 to 200 a year', 470, 190, { size: 86, on: C.tomato, color: C.paper, show: go(t, said('hundred') - 0.4, 0.3) });
  },
  anchor(c, { t, at: said }) {
    sea(c, W, H, t, 0); c.fillStyle = '#4a6a9c'; c.fillRect(0, 0, W, 170); for (let x = 0; x < W + 60; x += 60) { c.fillStyle = 'rgb(255 255 255 / .55)'; c.beginPath(); c.ellipse(x + Math.sin(t * 2 + x) * 9, 172, 34, 5, 0, 0, 7); c.fill(); }
    floor(c, W, H, 800); const a = said('anchor'), move = go(t, a - 1.6, 3.4, ease.inOut), sx = lerp(420, 1350, move), drop = go(t, said('people') - 0.6, 1, ease.in), ax = sx - 330 * move, ay = lerp(230, floorAt(ax, 760), drop);
    const hit = clamp((ax - 830) / 120), snap = go(t, a + 0.75, 0.25);
    c.strokeStyle = '#7f9bd0'; c.lineWidth = 20; c.lineCap = 'round'; const cx = 960 + 60 * hit * (1 - snap);
    for (const k of [-1, 1]) { c.beginPath(); for (let x = k < 0 ? -20 : W + 20; k < 0 ? x < cx - 30 - snap * 90 : x > cx + 30 + snap * 60; x += k < 0 ? 20 : -20) c.lineTo(x, floorAt(x, 782) - (k < 0 ? 1 : 1) * hit * (1 - snap) * 46 * Math.exp(-(((x - cx) / 170) ** 2))); if (!snap) c.lineTo(cx, floorAt(cx, 782) - 46 * hit); c.stroke(); }
    if (!snap) for (let i = 0; i < 5; i++) { const x = (t * 400 + i * 400) % W; spark(c, x, floorAt(x, 782), 10); } else for (let i = 0; i < 7; i++) { const p = clamp((t - a - 0.75) / 0.7); disc(c, cx - 60 + Math.cos(i * 0.9) * 150 * p, floorAt(cx, 770) - Math.abs(Math.sin(i * 0.9)) * 150 * p, 9 * (1 - p), C.sun); }
    if (drop) { c.strokeStyle = '#cdd8ec'; c.lineWidth = 9; c.setLineDash([16, 9]); c.beginPath(); c.moveTo(sx, 170); c.quadraticCurveTo(sx - 60 * move, (ay + 170) / 2, ax, ay - 70); c.stroke(); c.setLineDash([]); stick(c, anchor, ax, ay, 170, { lift: 0 }); }
    stick(c, ship, sx, 110 + Math.sin(t * 1.6) * 6, 330, { lift: 0 });
    const no = go(t, said('sharks') - 0.2, 0.3) * (1 - go(t, said('about') - 0.1, 0.2)); tag(c, 'not sharks or spies', P.x, 420, { size: 70, show: no });
    tag(c, '80% are people', 420, 330, { size: 78, on: C.sun, color: C.ink, show: go(t, said('eighty') - 0.1, 0.35) });
  },
  end(c, { t, at: said }) {
    const m = map(c, fly(t, [[0, { ...END, zoom: 1.5 }], [2.6, END]], 2.6), { dim: 0.1 }), lines = cables(c, m, 1, { width: 8, color: C.sun });
    lines.forEach((q, n) => { for (let i = 0; i < 2; i++) { const [x, y] = q((t * 0.3 + i / 2 + n * 0.17) % 1); if (Math.hypot(x - P.x, y - P.y) < 430) spark(c, x, y, 8); } });
    tag(c, 'who looks after them?', 430, 250, { size: 74, on: C.sun, color: C.ink, show: go(t, said('looking') - 0.3, 0.5) });
  },
};
