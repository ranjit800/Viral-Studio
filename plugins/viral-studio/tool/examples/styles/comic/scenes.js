// Red = the strange part.
import { W, C, bg, go, lerp, clamp, at, disc, burst, rays, curve } from '/engine/kit.js';
const TAU = Math.PI * 2;
function ball(c, x, y, r, a) {
  at(c, x, y, r / 100, a, () => { disc(c, 0, 0, 100, C.ink); disc(c, 0, 0, 90, C.paper); c.save(); c.beginPath(); c.arc(0, 0, 90, 0, 7); c.clip(); c.fillStyle = c.strokeStyle = C.ink; c.lineWidth = 7;
    const five = (px, py, q, o) => { c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(px + Math.cos(o + (i / 5) * TAU) * q, py + Math.sin(o + (i / 5) * TAU) * q); c.fill(); };
    five(0, 0, 32, -1.57); for (let i = 0; i < 5; i++) { const o = -1.57 + (i / 5) * TAU; c.beginPath(); c.moveTo(Math.cos(o) * 32, Math.sin(o) * 32); c.lineTo(Math.cos(o) * 66, Math.sin(o) * 66); c.stroke(); five(Math.cos(o) * 88, Math.sin(o) * 88, 30, o + 3.14); } c.restore(); });
}
function boot(c, x, y, rot) {
  at(c, x, y, 1, rot, () => { c.lineJoin = 'round'; c.strokeStyle = C.ink; c.lineWidth = 14; const shape = (k, f) => { c.fillStyle = k; c.beginPath(); f(); c.closePath(); c.fill(); c.stroke(); };
    shape(C.skin, () => { c.moveTo(-150, -560); c.lineTo(30, -560); c.lineTo(10, -330); c.lineTo(-120, -330); }); shape(C.paper, () => { c.moveTo(-132, -400); c.lineTo(22, -400); c.lineTo(8, -120); c.lineTo(-118, -120); }); shape(C.tomato, () => { c.rect(-131, -372, 150, 44); });
    shape(C.sky, () => { c.moveTo(-130, -140); c.lineTo(14, -140); c.bezierCurveTo(60, -70, 210, -80, 230, 10); c.lineTo(-140, 10); }); for (let i = 0; i < 4; i++) { c.fillStyle = C.ink; c.fillRect(-120 + i * 95, 10, 36, 30); } c.lineWidth = 9; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(30 + i * 36, -98 + i * 12); c.lineTo(52 + i * 36, -58 + i * 10); c.stroke(); } });
}
export const scenes = {
  one(c, { t, dur }) { const k = dur * 0.45, hit = t >= k, u = t - k; bg(c, C.mint); c.save(); c.globalAlpha = 0.35; rays(c, 640, 960, 12, C.paper, t * 0.1); c.restore(); c.fillStyle = C.ink; c.fillRect(0, 1078, W, 14);
    boot(c, lerp(210, 440, go(t, k - 0.3, 0.3, (p) => p * p)), 1040, lerp(0.75, -0.12, go(t, k - 0.3, 0.36, (p) => p * p))); if (hit) burst(c, 'POW!', 690, 480, 210 + Math.sin(t * 20) * 5, go(u, 0, 0.18)); ball(c, hit ? 760 + u * 170 : 760, hit ? 975 - u * 160 : 975, 100, 0); },
  two(c, { t, dur }) { bg(c, C.sky); const p = t / dur, x = (q) => 140 + q * 780, y = (q) => 900 - q * 260 + Math.sin(q * 15) * 130 * clamp(q * 2.5); curve(c, x(0), x(p), (v) => y((v - 140) / 780), { color: C.ink, width: 26 }); curve(c, x(0), x(p), (v) => y((v - 140) / 780), { color: C.tomato, width: 13, dash: [2, 34] });
    ball(c, x(p), y(p), 130 + p * 40, 0); for (const k of [-1, 1]) { c.strokeStyle = C.ink; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(x(p), y(p), 200 + p * 40 + i * 38, k * 1.57 - 0.4, k * 1.57 + 0.4); c.stroke(); } } burst(c, 'NO SPIN!', 330, 420, 190, go(t, 0.35, 0.25), { color: C.sun }); },
};
