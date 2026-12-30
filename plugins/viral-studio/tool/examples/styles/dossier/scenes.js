// Dossier: photos and notes on a board, typed words, red marker.
import { W, H, C, T, ease, go, bg, at, box, disc, blob, picture, sheet, typed, ring, stamp, string, tape } from '/engine/kit.js';
/** A made-up portrait, so the example needs no photo. Use real pictures with image() or clip(). */
function portrait() {
  const k = new OffscreenCanvas(520, 660), c = k.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 660); g.addColorStop(0, '#6d7a55'); g.addColorStop(1, '#3a4030'); c.fillStyle = g; c.fillRect(0, 0, 520, 660);
  blob(c, '#8a9a7a', () => c.ellipse(420, 420, 220, 90, -0.2, 0, 7)); blob(c, '#231a14', () => c.ellipse(260, 330, 150, 215, 0, 0, 7)); blob(c, '#3a2a1c', () => c.ellipse(260, 680, 250, 210, 0, 0, 7)); blob(c, '#dcb384', () => c.ellipse(260, 460, 52, 80, 0, 0, 7)); blob(c, '#e6c08e', () => c.ellipse(260, 300, 98, 132, 0, 0, 7));
  c.strokeStyle = '#6b452a'; c.lineWidth = 7; c.lineCap = 'round'; for (const x of [218, 302]) { c.beginPath(); c.ellipse(x, 285, 20, 9, 0, Math.PI, 0); c.stroke(); disc(c, x, 285, 7, '#3a2414'); } c.beginPath(); c.moveTo(262, 290); c.lineTo(254, 335); c.lineTo(268, 338); c.stroke(); c.beginPath(); c.arc(260, 345, 36, 0.5, Math.PI - 0.5); c.stroke(); return k;
}
let art;
export const preload = () => { art = portrait(); };
export const scenes = {
  demo(c, { t }) {
    bg(c); at(c, W / 2, 800, 1 + t * 0.018, 0, () => { c.translate(-W / 2, -800);
      picture(c, art, 350, 640, 470, 600, { rot: -0.06, show: go(t, 0, 0.35), label: 'Exhibit A' });
      sheet(c, 745, 1010, 560, 470, { rot: 0.05, show: go(t, 0.45, 0.4), lines: true }, () => { typed(c, 'MONDAY\nThe wall is\nempty. Nobody\nsays a word.', -235, -150, go(t, 0.9, 1.3, (x) => x), { size: 58, lead: 1.28 }); tape(c, 0, -235, 190, -0.04); });
      ring(c, 350, 560, 190, 215, go(t, 2, 0.5, ease.inOut)); string(c, [350, 330], [800, 480], go(t, 1.4, 0.4));
      if (go(t, 1.6, 0.2)) sheet(c, 820, 530, 300, 200, { rot: 0.08, show: go(t, 1.55, 0.3) , color: C.sun }, () => typed(c, 'WHO?', 0, 10, 1, { size: 100, align: 'center', face: 'Marker' }));
      stamp(c, 'MISSING', 350, 800, { size: 125, show: go(t, 2.6, 0.18, ease.in) }); });
  },
};
