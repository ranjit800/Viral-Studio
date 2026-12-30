// Blueprint: white lines that draw themselves, notes with leader lines, numbers that count.
import { W, C, ease, go, lerp, clamp, bg, at, box, font, callout, count } from '/engine/kit.js';
export const scenes = {
  demo(c, { t }) {
    bg(c); const draw = go(t, 0, 1.1, ease.inOut), fall = go(t, 0.9, 1.9, ease.inOut), x = 420, y = lerp(560, 888, fall);
    c.lineJoin = c.lineCap = 'round'; c.strokeStyle = C.paper; const line = (pts, w = 8, p = draw) => { let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); c.setLineDash([n * p, n]); c.lineWidth = w; c.beginPath(); pts.forEach((q) => c.lineTo(...q)); c.stroke(); c.setLineDash([]); };
    line([[80, 1215], [1000, 1215]], 10); for (let i = 0; i < 12; i++) line([[110 + i * 78, 1215], [75 + i * 78, 1255]], 4);
    c.save(); c.globalAlpha = 0.6; c.setLineDash([16, 18]); c.lineWidth = 4; c.beginPath(); c.moveTo(x, 250); c.lineTo(x, 1215); c.stroke(); c.restore();
    at(c, x, y, 1, Math.sin(t * 3) * 0.05 * (1 - fall), () => {
      const legs = go(t, 1.6, 0.6, ease.back); c.strokeStyle = C.paper;
      if (fall > 0.05 && fall < 0.99) for (let i = 0; i < 5; i++) { const f = (t * 5 + i / 5) % 1; c.strokeStyle = C.sun; c.globalAlpha = (1 - f) * clamp(fall * 6); c.lineWidth = 9; c.beginPath(); c.ellipse(0, 285 + f * 130, 26 + f * 34, 14, 0, 0, Math.PI); c.stroke(); } c.globalAlpha = 1; c.strokeStyle = C.paper;
      c.fillStyle = '#0f3b8c'; c.beginPath(); c.roundRect(-62, -300, 124, 540, 10); c.fill();
      line([[-62, 240], [-62, -250], [-45, -300], [45, -300], [62, -250], [62, 240], [-62, 240]]); line([[-62, -180], [62, -180]], 5); line([[-62, 120], [62, 120]], 5); line([[-32, 240], [-44, 280], [44, 280], [32, 240]], 6);
      for (const k of [-1, 1]) { line([[k * 62, 205], [k * lerp(68, 170, legs), lerp(80, 325, legs)], [k * 62, 130]], 7); line([[k * 62, -262], [k * 118, -262], [k * 118, -232], [k * 62, -232]], 6); }
    });
    callout(c, x + 118, y - 247, 650, y - 330, 'grid fins', go(t, 0.8, 0.6), { size: 50 }); callout(c, x + 40, y + 262, 650, y + 30, 'engine', go(t, 1.2, 0.6), { size: 50, color: C.sun });
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = C.paper; c.font = font(44); if (t > 0.5) { c.fillText('HEIGHT', 650, 1010); c.font = font(92); c.fillText(`${count(2000 * (1 - fall), 1)} m`, 650, 1090); }
  },
};
