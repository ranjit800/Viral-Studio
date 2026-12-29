// One map runs through the whole video. Red = the country stepping in. Yellow = the place it wants.
import { W, C, clamp, lerp, ease, go, at, box, disc, tag, flag, art, badge, stick, shadow, noShadow, font } from '/engine/kit.js';
import { loadMap, map, fly, name, pin, route, trail } from '/engine/map.js';

const pic = {};
export async function preload() {
  await loadMap();
  for (const k of ['RU', 'IR', 'TR', 'US', 'SY', 'YE', 'LY', 'UA', 'LB']) pic[k] = await flag(k);
  for (const k of ['anchor', 'motorway', 'package', 'money-bag', 'delivery-truck']) pic[k] = await art(k);
}
const TARTUS = [35.87, 34.91], MED = [32.6, 33.5];
// Each scene starts where the one before it ended, so the camera never jumps.
const SYRIA = { to: [36, 34.6], zoom: 9 }, CORRIDOR = { to: [43.6, 33.2], zoom: 6.4 }, REGION = { to: [32, 28.5], zoom: 2.55 }, GLOBE = { to: [36, 28], zoom: 1.02 };

/** Fighter jet seen from above, nose to the right. */
function jet(c, x, y, s, rot) {
  at(c, x, y, s, rot, () => {
    shadow(c, 18, 34, 'rgb(0 0 0 / .5)'); c.fillStyle = C.ink; c.strokeStyle = C.paper; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath();
    for (const [a, b] of [[120, 0], [60, -13], [15, -17], [-50, -82], [-78, -82], [-52, -18], [-84, -16], [-112, -48], [-128, -48], [-112, 0], [-128, 48], [-112, 48], [-84, 16], [-52, 18], [-78, 82], [-50, 82], [15, 17], [60, 13]]) c.lineTo(a, b);
    c.closePath(); c.stroke(); noShadow(c); c.fill(); box(c, 48, 0, 44, 12, 6, C.sky);
  });
}
const along = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];

export const scenes = {
  hook(c, { t, at: said }) {
    const v = fly(t, [[0, { to: [-25, 18], zoom: 0.95 }], [1.5, { to: [30, 38], zoom: 1.85 }], [3.6, { to: [30, 38], zoom: 1.95 }]], 2.1);
    const m = map(c, v, { paint: { SY: [C.sun, go(t, said('join') - 0.1, 0.5)] } });
    // Four armies that did step into Syria.
    [['RU', 'Moscow', 0.2], ['TR', 'Ankara', -0.5], ['IR', 'Tehran', 0.35], ['US', [-13, 46], -0.18]].forEach(([k, from, bend], i) => {
      const s = said("else's") - 0.2 + i * 0.17; route(c, m, from, 'SY', go(t, s, 0.5, ease.inOut), { bend, stop: 0.86, width: 22 });
      const [x, y, on] = m(from); if (on) badge(c, pic[k], x, y, 50, go(t, s - 0.15, 0.25, ease.back));
    });
    tag(c, 'just to help?', W / 2, 1160, { size: 104, on: C.sun, color: C.ink, show: go(t, said('help') - 0.1, 0.3) });
  },
  russia(c, { t, at: said }) {
    const v = fly(t, [[0, { to: [30, 38], zoom: 2.04 }], [said('Syria') + 0.5, { to: [38.5, 37], zoom: 5 }], [said('naval') + 0.1, SYRIA]], 1.2);
    const m = map(c, v, { paint: { RU: [C.tomato, go(t, 0.35, 0.6)], SY: [C.sun, go(t, said('Syria') - 0.1, 0.5)] } });
    name(c, m, [47, 57], 'Russia', go(t, 0.5, 0.3) * (1 - go(t, said('jets') - 0.1, 0.25)), { size: 96, color: C.paper, halo: null });
    name(c, m, [38.9, 35.3], 'Syria', go(t, said('Syria'), 0.3), { size: 84, color: C.ink, halo: null });
    name(c, m, MED, 'Mediterranean', go(t, said('Mediterranean') - 0.2, 0.4), { size: 50, color: C.paper, halo: null, dy: 0 });
    const a = m('Moscow'), b = m([36.2, 35.4]), j0 = said('jets') - 0.15;
    for (let i = 0; i < 3; i++) { const p = go(t, j0 + i * 0.14, 1.5, ease.inOut); if (p <= 0 || p >= 1) continue; const [x, y] = along(a, b, p); jet(c, x + (i - 1) * 120, y - Math.abs(i - 1) * 90, 0.86, Math.atan2(b[1] - a[1], b[0] - a[0])); }
    pin(c, m, TARTUS, go(t, said('base') - 0.15, 0.4, (p) => p), { label: 'Tartus', image: pic.anchor, size: 1.35, dx: -165, dy: 10 });
    tag(c, '2015', W / 2, 1190, { size: 120, show: go(t, said('2015'), 0.3) * (1 - go(t, said('jets') - 0.1, 0.2)) });
    tag(c, 'its only naval base here', W / 2, 1180, { size: 72, on: C.tomato, color: C.paper, show: go(t, said('naval'), 0.35) });
  },
  iran(c, { t, at: said }) {
    const v = fly(t, [[0, { to: [36, 34.6], zoom: 9.4 }], [1, { ...CORRIDOR, to: [45.5, 33.4], zoom: 5.9 }], [said('way'), CORRIDOR]], 1.4);
    const m = map(c, v, { paint: { IR: [C.tomato, go(t, 0.15, 0.6)], SY: [C.sun, 1], IQ: [C.paper, 0.6 * go(t, said('route'), 0.6)] } });
    name(c, m, [53.5, 32.5], 'Iran', go(t, 0.3, 0.3), { size: 96, color: C.paper, halo: null, dx: -110 });
    name(c, m, [38.9, 35.6], 'Syria', 1 - go(t, said('route'), 0.4), { size: 66, color: C.ink, halo: null });
    const stops = ['Tehran', 'Baghdad', 'Damascus', 'Beirut'], s = said('Tehran') - 0.1, e = said('Beirut') + 0.1;
    const road = go(t, said('supply') - 0.1, e - said('supply'), ease.inOut), along = trail(c, m, stops, road);
    stops.forEach((k, i) => { const p = go(t, i === 3 ? e - 0.25 : i ? said('route') + i * 0.45 : said('supply') - 0.2, 0.3), [x, y] = m(k); if (p) { disc(c, x, y, 25 * p, C.paper); disc(c, x, y, 15 * p, C.ink); name(c, m, k, k, p, { size: i % 3 ? 44 : 64, color: C.paper, halo: C.ink, dy: i === 3 ? -70 : 62, dx: i === 3 ? 10 : i === 2 ? 40 : 0 }); } });
    // Lorries drive the finished part of the road.
    for (const gap of [0.1, 0.36, 0.62]) { const u = road - gap; if (u > 0.02 && u < 0.93) { const [x, y] = along(u); stick(c, pic['delivery-truck'], x, y - 36, 96); } }
    const b = go(t, said('billions') - 0.1, 0.3, ease.back) * (1 - go(t, said('supply') - 0.35, 0.25));
    stick(c, pic['money-bag'], W / 2 - 230, 1130, 190, { show: b }); tag(c, 'billions', W / 2 + 90, 1140, { size: 116, on: C.sun, color: C.ink, show: b });
  },
  proxy(c, { t, at: said }) {
    const v = fly(t, [[0, { ...CORRIDOR, zoom: CORRIDOR.zoom * 1.08 }], [1, REGION], [5, { ...REGION, zoom: 2.7 }]], 1.1), paint = {}, spots = { Yemen: ['YE', [48, 15.8]], Libya: ['LY', [17.5, 27]], Ukraine: ['UA', [31.5, 49]] };
    for (const [w, [k]] of Object.entries(spots)) paint[k] = [C.sun, go(t, said(w) - 0.1, 0.5)];
    const m = map(c, v, { paint });
    Object.entries(spots).forEach(([w, [k, p]], i) => {
      name(c, m, p, w, go(t, said(w), 0.25), { size: 58, color: C.ink, halo: C.sun });
      const [x, y] = m(p); // crates arrive from two sides: each side has its own supplier
      for (const d of [-1, 1]) for (let n = 0; n < 2; n++) {
        const s = said(d < 0 ? 'picked' : 'side') - 0.2 + i * 0.12 + n * 0.55, q = go(t, s, 0.75, ease.inOut); if (q <= 0) continue;
        const fx = x + d * 620, tx = x + d * (185 + n * 10), ty = y + 6 - n * 74; stick(c, pic.package, lerp(fx, tx, q), lerp(y - 260, ty, q) - Math.sin(q * Math.PI) * 90, 84, { rot: (1 - q) * d * 0.6 });
      }
    });
    tag(c, 'weapons in', W / 2, 1235, { size: 96, on: C.tomato, color: C.paper, show: go(t, said('weapons') - 0.1, 0.3) });
  },
  thing(c, { t, at: said }) {
    map(c, { ...REGION, zoom: 2.7 + t * 0.03 }, { paint: { YE: C.sun, LY: C.sun, UA: C.sun }, dim: 0.72 * go(t, 0, 0.5) });
    const pipe = (x, y) => { at(c, x, y, 1, 0, () => { for (const [a, b, w] of [[0, 14, C.ink], [0, 0, '#9fb4c0']]) { box(c, a, b, 250, 58, 6, w); } box(c, 0, -14, 250, 12, 6, '#d5e2ea'); for (const k of [-1, 0, 1]) { box(c, k * 98, 0, 26, 84, 6, '#5d7482'); box(c, k * 98, 66, 14, 70, 3, '#5d7482'); } }); };
    [['base', 'A base', (y) => stick(c, pic.anchor, 270, y, 170, { lift: 0 })], ['pipeline', 'A pipeline', (y) => pipe(270, y - 12)], ['corridor', 'A corridor', (y) => stick(c, pic.motorway, 270, y, 180, { lift: 0 })]].forEach(([w, text, draw], i) => {
      const p = go(t, said(w) - 0.12, 0.35, ease.out); if (!p) return; const y = 440 + i * 310;
      c.save(); c.translate((1 - p) * -W, 0); shadow(c, 30, 14); box(c, W / 2, y, 920, 270, 10, C.paper); noShadow(c); box(c, 93, y, 26, 270, 0, C.tomato);
      draw(y); c.fillStyle = C.ink; c.font = font(100); c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(text.toUpperCase(), 430, y + 8); c.restore();
    });
  },
  end(c, { t, at: said }) {
    const v = fly(t, [[0, { ...REGION, zoom: 2.85 }], [said('look') + 0.5, GLOBE]], 1.6);
    const m = map(c, v, { paint: { SY: C.sun, YE: C.sun, LY: C.sun, UA: C.sun, RU: [C.tomato, go(t, 0.4, 0.8)], IR: [C.tomato, go(t, 0.7, 0.6)] } }), k = said('look');
    pin(c, m, TARTUS, go(t, k + 0.1, 0.4, (p) => p), { size: 1.1 });
    tag(c, 'look at the map', W / 2, 1190, { size: 112, on: C.sun, color: C.ink, show: go(t, k, 0.4) });
  },
};
