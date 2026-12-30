// A product video. The product is always the real photo: cut out, lit and moved, never redrawn.
import { W, P, C, bg, clamp, lerp, ease, go, tag, image, picture, backdrop, ring, disc, at as place } from '/engine/kit.js';
import { cutout, studio, podium, product, lens, float, ask } from '/engine/product.js';

let front, back, backPhoto, foam;
export async function preload() { front = cutout(await image('/video/assets/front.jpg')); backPhoto = await image('/video/assets/back.jpg'); back = cutout(backPhoto); foam = await image('/video/assets/foam.jpg'); }

/** The tube turns like a card: front, then back. */
function turning(c, x, y, h, p, o = {}) { const k = Math.cos(p * Math.PI); c.save(); c.translate(x, 0); c.scale(Math.max(0.03, Math.abs(k)), 1); product(c, k > 0 ? front : back, 0, y, h, o); c.restore(); }

export const scenes = {
  smell(c, { t, at }) {
    const floor = studio(c, C.sky, { t }); float(c, t, { kind: 'bubble', n: 22 });
    podium(c, P.x, floor + 60, 300, C.paper);
    turning(c, P.x, floor + 60, 900, go(t, at('turn'), 0.9, ease.inOut), { show: go(t, 0, 0.45, (p) => p), shine: go(t, 0.5, 1.1, (p) => p) });
  },
  back(c, { t, at }) {
    studio(c, C.sky, { t }); const p = go(t, 0, 0.7, ease.inOut);
    product(c, back, lerp(P.x, P.x - 250, p), P.y + 480, lerp(900, 1000, p), { tilt: -0.03 * p });
    lens(c, backPhoto, P.x + 230, P.y - 60, 270, 0.5, lerp(0.4, 0.305, go(t, at('who'), 1.6, ease.inOut)), { zoom: 2.9, show: go(t, at('who'), 0.4, (q) => q) });
    ring(c, P.x + 230, P.y - 60, 200, 66, go(t, at('oily'), 0.5, (q) => q));
  },
  inside(c, { t, at }) {
    bg(c, C.mint); float(c, t, { kind: 'dot', n: 40, color: C.sky, spread: 620, rise: 90 });
    product(c, front, P.x - 150, P.y + 480, 980, { show: 1, tilt: Math.sin(t * 1.3) * 0.02, shine: go(t, 0.9, 1.2, (p) => p) });
    tag(c, 'Neem extract', P.x + 250, P.y - 100, { size: 66, show: go(t, at('neem'), 0.35, ease.back), on: C.sun });
    tag(c, '100 ml', P.x + 270, P.y + 90, { size: 92, show: go(t, at('hundred'), 0.35, ease.back) });
  },
  use(c, { t, p, at }) {
    backdrop(c, foam, p, { from: { zoom: 1.05, y: -0.3 }, to: { zoom: 1.5, y: 0.3 }, dark: 0.35 });
    [['1', 'Wet', 'wet'], ['2', 'Lather', 'lather'], ['3', 'Rinse', 'rinse']].forEach(([n, word, when], i) => tag(c, `${n}  ${word}`, P.x + [-170, 60, 200][i], P.y - 260 + i * 210, { size: 104, show: go(t, at(when), 0.35, ease.back), on: [C.paper, C.sun, C.paper][i] }));
    if (t < at('wet')) tag(c, '2 times a day', P.x, P.y, { size: 104, show: go(t, at('twice'), 0.3, ease.back) * (1 - go(t, at('wet') - 0.2, 0.2)) });
  },
  not(c, { t, at }) {
    bg(c, C.tomato); const s = go(t, at("isn't"), 0.6, ease.inOut);
    product(c, front, P.x + 240 + s * 30, P.y + 470, 780, { tilt: s * 0.14 });
    tag(c, 'Dry skin', P.x - 260, P.y - 330, { size: 96, show: go(t, at('dry'), 0.35, ease.back) });
    tag(c, 'Sensitive?', P.x - 230, P.y - 150, { size: 88, show: go(t, at('sensitive'), 0.35, ease.back) });
    tag(c, 'Not this one', P.x - 230, P.y + 60, { size: 72, show: go(t, at("isn't"), 0.35, ease.back), on: C.ink, color: C.sun });
  },
  end(c, { t, at }) {
    const floor = studio(c, C.sky, { t }) + 20; float(c, t, { kind: 'bubble', n: 20 }); podium(c, P.x, floor, 300, C.paper);
    product(c, front, P.x, floor, 700, { show: go(t, 0.1, 0.45, (p) => p), shine: go(t, 0.7, 1.2, (p) => p) });
    ask(c, 'Read the label first', P.y - 420, go(t, at('read'), 0.45, (p) => p));
  },
};
