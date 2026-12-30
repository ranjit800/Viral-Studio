import { W, H, P, C, T, go, ease, lerp, clamp, tag, art, stick, font, count, disc, at } from '/engine/kit.js';
import { loadMap, map, fly } from '/engine/map.js';
import { cables, spark, sea, floor, floorAt, CABLES } from '/video/scenes/_shared.js';
let phone, sat; export async function preload() { await loadMap(); [phone, sat] = await Promise.all([art('mobile-phone'), art('satellite')]); }
const ATL = { to: [-32, 33], zoom: 1.7 };
export const scenes = {
  down(c, { t, at: said }) {
    // The camera sinks from the beach to the sea floor.
    const d = go(t, said('down') - 0.5, 1.5, ease.inOut), y0 = -d * 1500;
    c.save(); c.translate(0, y0);
    const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#0b1330'); g.addColorStop(1, '#3c5688'); c.fillStyle = g; c.fillRect(0, 0, W, 660);
    for (let i = 0; i < 50; i++) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.3 + i)); disc(c, (i * 251.3) % W, (i * 83.1) % 460, 2, '#fff'); } c.globalAlpha = 1;
    stick(c, sat, 1430 + t * 14, 200, 190, { rot: 0.2, lift: 0 });
    c.fillStyle = '#d8c08c'; c.beginPath(); c.moveTo(0, 560); c.quadraticCurveTo(420, 560, 760, 680); c.lineTo(0, 720); c.fill();
    c.translate(0, 640); sea(c, W, 1960, t); c.fillStyle = 'rgb(255 255 255 / .5)'; for (let x = 0; x < W; x += 60) { c.beginPath(); c.ellipse(x + Math.sin(t * 2 + x) * 8, 0, 34, 5, 0, 0, 7); c.fill(); }
    floor(c, W, 1960, 1590, 0);
    c.strokeStyle = C.ink; c.lineWidth = 26; c.lineCap = 'round'; const line = () => { c.beginPath(); c.moveTo(330, -80); c.bezierCurveTo(420, 700, 420, 1300, 640, floorAt(640, 1575)); for (let x = 640; x <= W; x += 20) c.lineTo(x, floorAt(x, 1575)); c.stroke(); }; line(); c.strokeStyle = '#6f8fc4'; c.lineWidth = 14; line();
    c.restore();
    stick(c, phone, 330, 480 + y0, 170, { show: go(t, 0.1, 0.4, ease.back) });
    // It tries the satellite, and stops.
    const up = go(t, said('up') - 0.2, 0.9, ease.inOut); if (up && !d) { c.save(); c.setLineDash([22, 20]); c.lineWidth = 9; c.strokeStyle = C.paper; c.globalAlpha = 0.8 * (1 - go(t, said('goes') + 1.2, 0.3)); c.beginPath(); c.moveTo(400, 420); c.lineTo(lerp(400, 1340, up), lerp(420, 230, up)); c.stroke(); c.restore(); }
    if (d > 0) for (let i = 0; i < 4; i++) { const p = ((t - said('down')) * 0.7 + i / 4) % 1; if (p < 0) continue; const x = 640 + p * (W - 640); spark(c, x, 640 + y0 + floorAt(x, 1575), 13); }
  },
  share(c, { t, at: said }) {
    const v = fly(t, [[0, { ...ATL, zoom: 2.3 }], [2.6, ATL]], 2.6), m = map(c, v, { dim: 0.15 }), show = go(t, 0.2, 2.4, ease.inOut), lines = cables(c, m, show);
    if (show > 0.7) lines.slice(0, 2).forEach((q, n) => { for (let i = 0; i < 3; i++) { const [x, y] = q((t * 0.35 + i / 3 + n * 0.2) % 1); spark(c, x, y, 9); } });
    const p = go(t, said('percent') - 0.9, 0.9); if (p) { c.save(); c.globalAlpha = clamp(p * 3); c.fillStyle = C.sun; c.textAlign = 'right'; c.textBaseline = 'middle'; c.font = font(300); c.shadowColor = 'rgb(0 0 0 / .6)'; c.shadowBlur = 40; c.fillText(`${count(99, p)}%`, W - 110, 330); c.restore(); }
  },
  many(c, { t, at: said }) {
    const m = map(c, fly(t, [[0, ATL], [2.2, { to: [28, 18], zoom: 1.12 }]], 2.2), { dim: 0.15 }), lines = cables(c, m, 1, { width: 8 });
    lines.forEach((q, n) => { for (let i = 0; i < 2; i++) { const [x, y] = q((t * 0.4 + i / 2 + n * 0.13) % 1); if (Math.hypot(x - P.x, y - P.y) < 440) spark(c, x, y, 7); } });
    tag(c, `${count(500, go(t, said('five') - 0.2, 0.9))}+ cable systems`, 420, 250, { size: 74, show: go(t, said('five') - 0.2, 0.4) });
  },
};
