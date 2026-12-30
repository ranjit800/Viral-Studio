import { W, H, P, C, go, ease, lerp, clamp, tag, disc, box, blob, font, at, callout, shadow, noShadow } from '/engine/kit.js';
import { spark, sea, floor, floorAt } from '/video/scenes/_shared.js';
const LAYERS = [[150, '#23262e', 'outer skin'], [122, '#8d97a8', 'steel wires'], [82, '#c98142', 'copper tube'], [52, '#e8eef7', 'glass fibres']];
export const scenes = {
  hose(c, { t, at: said }) {
    sea(c, W, H, t, 0.6); floor(c, W, H, 830, t * 30);
    // What you expect: a giant pipe. It shrinks to the real thing.
    const s = go(t, said('only') - 0.1, 0.7, ease.inOut), r = lerp(330, 46, s), y = lerp(520, 640, s);
    c.save(); shadow(c, 60, 30); const g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#46526b'); g.addColorStop(0.35, '#8494b3'); g.addColorStop(1, '#141a28'); c.fillStyle = g; c.fillRect(-20, y - r, W + 40, r * 2); noShadow(c);
    c.globalAlpha = 1 - s; c.fillStyle = '#2b3449'; for (let i = 0; i < 9; i++) c.fillRect(i * 260 - (t * 40) % 260, y - r, 26, r * 2); c.restore();
    const k = go(t, said('garden') - 0.15, 0.45, ease.out);
    if (k) at(c, lerp(-300, 640, k), y - 175, 1, 0, () => { shadow(c, 30, 14); c.strokeStyle = '#3f9e5d'; c.lineWidth = 80; c.lineCap = 'butt'; c.beginPath(); c.arc(0, -90, 140, 0.4, 6.2); c.stroke(); c.lineWidth = 80; c.beginPath(); c.moveTo(-140, 130); c.lineTo(470, 130); c.stroke(); noShadow(c); c.strokeStyle = '#7ed497'; c.lineWidth = 12; c.beginPath(); c.moveTo(-140, 108); c.lineTo(470, 108); c.stroke(); box(c, 520, 130, 110, 100, 12, '#e0b13c'); });
    tag(c, 'garden hose', 1390, 595, { size: 60, show: go(t, said('garden') + 0.1, 0.35) }); tag(c, 'the cable', 1390, 745, { size: 60, on: C.sun, color: C.ink, show: go(t, said('garden') + 0.35, 0.35) });
  },
  inside(c, { t, dur, at: said }) {
    sea(c, W, H, t, 1); const y = 470, z = 1 + 0.05 * (t / dur);
    at(c, P.x, y, z, 0, () => { c.translate(-P.x, -y);
      const open = go(t, 0.1, 1.5, ease.inOut);
      LAYERS.forEach(([r, col, name], i) => {
        const x1 = 760 + i * 230 * open, g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, col); g.addColorStop(0.3, '#ffffff'); g.addColorStop(0.42, col); g.addColorStop(1, '#0a0d14');
        c.fillStyle = col; c.fillRect(-40, y - r, x1 + 40, r * 2); c.save(); c.globalAlpha = 0.42; c.fillStyle = g; c.fillRect(-40, y - r, x1 + 40, r * 2); c.restore(); blob(c, i === 3 ? '#cfe0f5' : col, () => c.ellipse(x1, y, r * 0.3, r, 0, 0, 7)); c.strokeStyle = 'rgb(0 0 0 / .35)'; c.lineWidth = 4; c.stroke();
        if (i === 1) { c.save(); c.beginPath(); c.rect(760 - 40, y - r, x1 - 720, r * 2); c.clip(); c.strokeStyle = 'rgb(20 25 35 / .55)'; c.lineWidth = 5; for (let k = -6; k < 40; k++) { c.beginPath(); c.moveTo(k * 36, y + r); c.lineTo(k * 36 + 90, y - r); c.stroke(); } c.restore(); }
        const n = i === 3 ? go(t, said('glass') - 0.1, 0.8) : go(t, 0.7 + i * 0.3, 0.8);
        callout(c, x1 - 90, y - r + 6, x1 - 40, [250, 130, 250, 130][i], name, n, { size: 38, color: i === 3 ? C.sun : C.paper });
      });
      const f = go(t, said('hair') - 0.6, 0.8, ease.out); // the fibres come out, thin as hair
      for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 34; c.strokeStyle = '#dbe9ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(1455, y + a * 0.2); c.bezierCurveTo(1560, y + a * 0.3, 1600, y + a, 1455 + 520 * f, y + a * 1.35); if (f > 0) c.stroke();
        const lit = go(t, said('flicker') - 0.2, 0.3); if (lit && i % 2) { const p = (t * 1.2 + i * 0.21) % 1; spark(c, 1470 + p * 450, y + a * lerp(0.25, 1.33, ease.inOut(p)), 9 * lit); } }
    });
  },
  boost(c, { t, at: said }) {
    sea(c, W, H, t, 0.8); floor(c, W, H, 700, t * 60); const s = t * 60, up = said('boosters') - 0.1, on = go(t, up, 0.4, ease.back), Y = (x) => floorAt(x, 672, s);
    c.lineCap = 'round'; for (const [w, col] of [[40, '#0a0f1c'], [26, '#59709e']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, Y(x)); c.stroke(); }
    const bx = [660, 1320]; bx.forEach((x) => { if (on) at(c, x, Y(x), on, 0.05, () => { shadow(c, 30, 12); box(c, 0, 0, 250, 96, 48, '#c9d3e6'); noShadow(c); box(c, 0, 0, 120, 96, 0, '#8fa1c4'); disc(c, 0, 0, 20, C.sun); }); });
    for (let i = 0; i < 7; i++) { const x = ((t * 330 + i * 300) % (W + 200)) - 100, from = Math.max(-100, ...bx.filter((b) => b < x && on > 0.9)), power = clamp(1 - (x - from) / 760, 0.12, 1); spark(c, x, Y(x), 8 + 15 * power); }
    tag(c, 'fading', 480, 480, { size: 60, show: go(t, said('fades') - 0.1, 0.3) * (1 - go(t, up, 0.2)) }); tag(c, 'bright again', 1320, 480, { size: 66, on: C.sun, color: C.ink, show: go(t, said('bright') - 0.1, 0.35) });
  },
};
