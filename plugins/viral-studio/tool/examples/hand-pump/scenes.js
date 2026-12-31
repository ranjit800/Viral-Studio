// One world for the whole story. The camera travels through it: 1 metre of the well is 0.1625 units, so the 40 m and 10 m marks are in the right place.
import * as D from '/engine/world3d.js';
import { C, clamp, lerp, ease, go } from '/engine/kit.js';
const { box, cylinder, ball, pipe, cutPipe, filling, mat, put, group, liquid, plate } = D, PI = Math.PI;
const Z = -0.36, TABLE = -6.5, FLOOR = -8.6, LOW = -8.35, STROKE = 0.72; let w, it;

export function preload() {
  w = D.world({ sky: 'day', wide: 6 }); const steel = mat('metal', '#b9c2cb'), blue = mat('plain', '#2374b8', { rough: 0.4, shine: 0.4 }), brass = mat('metal', '#d9a441'), rubber = mat('plain', '#2b2c33', { rough: 0.8 });
  w.add(D.hills({ far: 70, high: 11 }));
  w.add(D.earth({ w: 26, d: 40, gap: [0, 0.72], layers: [{ to: 0.55, kind: 'soil', color: '#5d3b22' }, { to: 3.1, kind: 'soil', color: '#a87442', stones: 150 }, { to: 5.9, kind: 'rock', color: '#a3917c', stones: 50 }, { to: 9.4, kind: 'sand', color: '#c9a468', second: '#8f6f3d', stones: 260 }, { to: 12, kind: 'rock', color: '#6f6a69' }] }));
  w.add(D.grass({ x: 0.5, z: -4.4, r: 5.4, count: 9000, keep: (x, z) => z < -0.08 && Math.hypot(x, z - Z) > 0.95 }));
  w.add(put(D.house({ wall: '#efd9ae', roof: '#b8562f' }), -3.6, 0, -8, 0, 0.35), put(D.tree({ h: 5.4, seed: 3 }), 3.6, 0, -6.5), put(D.tree({ h: 4.2, seed: 8 }), 6.6, 0, -9), put(D.tree({ kind: 'palm', h: 6.4, seed: 5 }), -6.8, 0, -7), put(D.bush({ seed: 6 }), -1.9, 0, -4.6), put(D.bush({ r: 0.4, seed: 9 }), 2.4, 0, -3.2), put(D.rock(0.26, '#9a958c', 3), -1.75, 0.06, -0.8));
  // the pump above the ground
  w.add(put(plate(Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * 2 * PI) * 0.95, Math.sin(i / 40 * 2 * PI) * 0.95].map((v, k) => k ? Math.min(v, 0.95) : v)).filter(([, y]) => y > -0.3), 0.14, mat('concrete', '#c3bcb0')), 0, 0.09, Z, -PI / 2));
  w.add(put(cylinder(0.105, 0.78, blue), 0, 0.12, Z), put(cylinder(0.17, 0.05, blue), 0, 0.14, Z), put(cylinder(0.17, 0.05, blue), 0, 0.86, Z), put(box(0.3, 0.42, 0.26, blue, 0.03), 0, 0.9, Z), put(box(0.36, 0.04, 0.32, blue), 0, 1.32, Z)); for (let i = 0; i < 6; i++) w.add(put(cylinder(0.017, 0.08, steel, { sides: 6 }), Math.cos(i * 1.047) * 0.14, 0.13, Z + Math.sin(i * 1.047) * 0.14));
  w.add(pipe([[0, 0.72, Z], [-0.26, 0.74, Z], [-0.44, 0.7, Z], [-0.48, 0.55, Z]], 0.05, blue)); const handle = group(pipe([[-0.1, 0, 0], [0.5, 0.02, 0], [1.02, -0.02, 0]], 0.024, steel), put(pipe([[0, 0, -0.13], [0, 0, 0.13]], 0.026, rubber), 1.02, -0.02, 0)); put(handle, 0.1, 1.14, Z); w.add(handle);
  const pail = D.turned([[0.13, 0], [0.135, 0.01], [0.155, 0.16], [0.18, 0.3], [0.19, 0.31]], steel); w.add(put(pail, -0.49, 0.16, Z), put(cylinder(0.13, 0.012, steel), -0.49, 0.16, Z)); const pool = put(cylinder(0.16, 0.012, liquid('#4fb2ea', 0.85)), -0.49, 0.3, Z); w.add(pool);
  // the well
  const dark = mat('soil', '#6b472c'); w.add(put(cutPipe(0.35, 0.04, -FLOOR, dark), 0, FLOOR, Z)); const well = put(filling(0.35, 1, liquid('#2f93d6', 0.42)), 0, FLOOR, Z - 0.13); well.scale.y = TABLE - FLOOR; w.add(well);
  const skin = put(filling(0.35, 0.015, liquid('#a9defa', 0.75)), 0, TABLE, Z - 0.11); w.add(skin);
  w.add(put(cutPipe(0.105, 0.022, -LOW - 1.15, steel), 0, LOW + 1.15, Z)); const column = put(filling(0.103, 1, liquid('#4db6f2', 0.8)), 0, LOW, Z); w.add(column);
  // the working end: a cylinder with a piston and two valves
  const low = group(put(cutPipe(0.2, 0.03, 1.15, brass), 0, 0, 0), put(cutPipe(0.103, 0.13, 0.05, brass), 0, 1.13, 0), put(cutPipe(0.07, 0.16, 0.05, brass), 0, -0.02, 0)); w.add(low);
  const piston = new D.THREE.Group(), ring = plate(Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * 2 * PI) * 0.185, Math.sin(i / 48 * 2 * PI) * 0.185]), 0.1, rubber, { round: 0.006, holes: [-1, 1].map((s) => Array.from({ length: 20 }, (_, i) => [s * 0.095 + Math.cos(-i / 20 * 2 * PI) * 0.05, Math.sin(-i / 20 * 2 * PI) * 0.05])) }); ring.rotation.x = -PI / 2; const cage = put(cylinder(0.186, 0.024, brass), 0, -0.085, 0); cage.visible = false;
  const flap = [-1, 1].map((s) => { const h = new D.THREE.Group(); h.add(put(box(0.125, 0.018, 0.16, mat('plain', '#ff5a3c', { rough: 0.45, glow: 0.12 })), s * 0.066, 0, 0)); put(h, s * 0.03, 0.062, 0); piston.add(h); return h; }); piston.add(ring, cage); w.add(piston);
  const rod = put(cylinder(0.017, 1, mat('metal', '#f0f3f6')), 0, 0, Z); w.add(rod); const foot = group(put(ball(0.066, mat('plain', '#ff5a3c', { rough: 0.35, shine: 0.6 })), 0, 0.075, 0)); w.add(foot);
  const below = put(filling(0.198, 1, liquid('#4db6f2', 0.8)), 0, 0, Z); w.add(below); const above = put(filling(0.198, 1, liquid('#4db6f2', 0.8)), 0, 0, Z); w.add(above);
  const bubbles = D.flow([[0, LOW + 0.1, Z + 0.03], [0, -4, Z + 0.03], [0, 0.6, Z + 0.03]], { count: 210, r: 0.014, spread: 0.06, speed: 1, color: '#e8f8ff', clear: 0.85 }); w.add(bubbles); const through = D.flow([[0, -0.2, 0.05], [0, 0.35, 0.05]], { count: 26, r: 0.017, spread: 0.13, speed: 1.5, color: '#eafaff', clear: 0.9 }); piston.add(through);
  const gush = D.stream([[-0.48, 0.55, Z], [-0.49, 0.45, Z], [-0.49, 0.31, Z]], 0.042); w.add(gush);
  const air = [-0.24, 0.24].map((x) => { const a = D.arrow([[x, 0.85, 0], [x, 0.18, 0]], { r: 0.032, color: '#ffd23f' }); w.add(a); return a; }), up = [-0.32, 0.32].map((x) => { const a = D.arrow([[x, 0, 0.12], [x, 0.5, 0.12]], { r: 0.03, color: '#ffd23f' }); w.add(a); return a; });
  const meera = D.person({ hair: 'bun', kurta: true, shirt: '#e2543b', trousers: '#f3e3c0', skin: '#a8683f' }); w.add(meera);
  it = { handle, well, skin, column, low, piston, flap, rod, foot, below, above, bubbles, through, gush, air, up, meera, pool, dark };
}

/** Puts every moving part in its place. s: height of the piston, 0 to 1. The handle always does the opposite. */
function set(t, { s = 0, open = 0, lifted = 0, sucked = null, gone = 0, gush = 0, mood = 'calm', look, air = 0, up = 0, fill = 0.4, talk = 0 }) {
  const turn = lerp(0.42, -0.4, s), y = LOW + 0.16 + s * STROKE + gone, bottom = LOW + gone; it.handle.rotation.z = turn; const hx = 0.1 + Math.cos(turn) * 1.02, hy = 1.14 + Math.sin(turn) * 1.02;
  it.meera.userData.pose({ at: [1.72, 0.0, Z], face: -PI / 2, left: [hx + 0.02, hy + 0.02, Z + 0.075], right: [hx + 0.02, hy + 0.02, Z - 0.075], grip: 0.9, lean: 0.12 + s * 0.3, crouch: s * 0.18, look: look ?? [-0.4, 0.5, Z], mood, t, talk });
  it.low.position.set(0, bottom, Z); it.piston.position.set(0, y, Z); it.flap.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * open * 1.05)); it.rod.position.y = y + 0.05; it.rod.scale.y = Math.max(0.1, 1.2 - y); it.foot.position.set(0, bottom + 0.0 + (1 - open) * (s > 0.03 && s < 0.98 ? 0.05 : 0), Z);
  const wet = sucked === null; it.below.visible = it.above.visible = wet && gone < 0.5; it.below.position.y = bottom + 0.03; it.below.scale.y = Math.max(0.01, y - 0.06 - bottom - 0.03); it.above.position.y = y + 0.06; it.above.scale.y = Math.max(0.01, bottom + 1.13 - y - 0.06);
  it.column.position.y = wet ? LOW + 1.15 : LOW; it.column.scale.y = wet ? 0.7 - LOW - 1.15 : Math.max(0.01, sucked - LOW); it.low.visible = it.piston.visible = it.rod.visible = it.foot.visible = wet; it.bubbles.visible = wet && gone < 0.05; it.bubbles.userData.move(lifted * 0.1, 1); it.through.userData.move(t, open);
  it.gush.userData.move(t, gush); it.pool.position.y = 0.2 + fill * 0.22; const r = 0.14 + fill * 0.035; it.pool.scale.set(r / 0.16, 1, r / 0.16);
  it.air.forEach((a, i) => { a.visible = air > 0; a.position.set(0, TABLE + 0.1 + 0.12 * Math.sin(t * 5 + i), Z + 0.12); a.scale.setScalar(Math.max(0.01, ease.back(clamp(air)))); }); it.up.forEach((a) => { a.visible = up > 0; a.position.set(0, y - 0.05, Z); a.scale.setScalar(Math.max(0.01, ease.back(clamp(up)))); });
  it.well.position.x = 0; it.skin.position.y = TABLE + 0.008 * Math.sin(t * 3);
}
const beatOf = (t, speed = 1.25) => { const u = (t * speed) % 2, up = u < 1, k = ease.inOut(up ? u : 2 - u); return { s: k, open: up ? 0 : clamp(Math.min((u - 1) * 8, (2 - u) * 8)), lifted: (Math.floor(t * speed / 2) + (up ? k : 1)) * STROKE }; };
const film = (c, view) => { w.aim(view.look); D.draw(c, w, view); };

export const scenes = {
  open(c, { t, dur, at }) {
    const b = beatOf(t + 0.1, 1.5), dive = at('climbs'); set(t, { ...b, gush: 1, mood: t > at('nobody') ? 'think' : 'happy', fill: clamp(t / 5) });
    film(c, D.shot(t, [[0, [-1.3, 1.2, 4.6], [0.72, 0.62, Z], 46], [dive, [-0.5, 1.3, 4.7], [0.74, 0.55, Z], 46], [dive + 1.9, [1.1, -4.2, 10.6], [0, -5.5, Z], 46], [dur, [0.6, -4.4, 10.0], [0, -5.6, Z], 46]]));
    D.label(c, '40 metres', [0.14, TABLE, Z], [800, 900], go(t, at('metres'), 0.35), { on: C.sun, size: 58 });
  },
  limit(c, { t, dur, at }) {
    const q = ease.out(clamp((t - at('air')) / (at('gives') - at('air')))), stuck = t > at('gives'), top = lerp(TABLE + 0.05, TABLE + 1.625, q) + (stuck ? 0.03 * Math.sin((t - at('gives')) * 14) * Math.exp(-(t - at('gives')) * 1.6) : 0);
    set(t, { s: 0.2, sucked: top, air: go(t, at('air'), 0.4), mood: 'worried' }); film(c, D.shot(t, [[0, [1.5, -5.8, 3.3], [0, -6.35, Z], 44], [at('gives'), [-0.7, -5.3, 3.7], [0, -5.9, Z], 44], [dur, [-1.0, -4.8, 4.8], [0, -5.75, Z], 44]]));
    D.label(c, 'Air pushes', [-0.24, TABLE + 0.65, Z + 0.1], [215, 760], go(t, at('pushing'), 0.35)); D.label(c, '10 m. No higher', [0.1, TABLE + 1.625, Z], [760, 400], go(t, at('gives'), 0.3), { on: C.tomato, ink: '#fff', size: 56 });
  },
  trick(c, { t, dur, at }) {
    const d = clamp((t - at('real') + 0.1) / Math.max(0.6, at('hides') - at('real') + 0.35)); set(t, { s: 0.35, gone: (1 - ease.inOut(d)) * 5.6 });
    film(c, D.shot(t, [[0, [1.3, -4.4, 4.2], [0, -4.9, Z], 44], [at('bottom'), [0.9, -7.3, 3], [0, -7.75, Z], 44], [dur, [0.5, -7.6, 2.6], [0, -7.95, Z], 44]]));
    D.label(c, 'Piston', [0.1, LOW + 0.16 + 0.35 * STROKE, Z + 0.15], [840, 640], go(t, at('under'), 0.35), { on: C.sun, size: 58 });
  },
  lift(c, { t, dur, at }) {
    const a = at('piston'), k = ease.inOut(clamp((t - a) / (at('valve') - a + 0.2))), n = at('carries'), k2 = t > n - 0.45 ? ease.inOut(clamp((t - n + 0.45) / 0.45)) : 0, k3 = ease.inOut(clamp((t - n) / 1.3)); const s = t < n - 0.45 ? k : t < n ? 1 - k2 : k3;
    set(t, { s, open: t > n - 0.45 && t < n ? 1 : 0, lifted: t < n - 0.45 ? k * STROKE : STROKE * (1 + (t >= n ? k3 : 0)), up: go(t, a, 0.3) * (1 - go(t, at('valve'), 0.3)) + go(t, n, 0.3) });
    film(c, D.shot(t, [[0, [0.35, -7.4, 2.4], [0, -8.0, Z], 42], [at('valve'), [-0.4, -7.15, 2.1], [0, -7.85, Z], 42], [dur, [-0.75, -6.95, 2.15], [0, -7.78, Z], 42]]));
    D.label(c, 'Valve shut', [0.09, LOW + 0.16 + s * STROKE + 0.08, Z + 0.05], [845, 620], go(t, at('shut'), 0.3) * (1 - go(t, n - 0.5, 0.15)), { on: C.tomato, ink: '#fff' }); D.label(c, 'Water it carries', [-0.06, LOW + 0.16 + s * STROKE + 0.26, Z + 0.01], [270, 380], go(t, n, 0.3));
  },
  drop(c, { t, dur, at }) {
    const a = at('valve'), k = ease.inOut(clamp((t - a) / (dur - a - 0.15))); set(t, { s: 1 - k, open: clamp((t - at('opens') + 0.25) * 7), lifted: STROKE * 2 });
    film(c, D.shot(t, [[0, [0.75, -7.0, 1.85], [0, -7.72, Z], 40], [dur, [0.3, -7.55, 2.0], [0, -8.12, Z], 42]])); D.label(c, 'Valve open', [0.1, LOW + 0.16 + (1 - k) * STROKE + 0.1, Z + 0.05], [835, 560], go(t, at('opens'), 0.3), { on: C.mint });
  },
  end(c, { t, dur, at }) {
    const b = beatOf(t + 0.2, 1.7), up = at('spills'); set(t, { ...b, gush: clamp((t - up + 0.35) * 4), mood: 'happy', fill: clamp((t - up) / 3), look: t > at('never') ? [-1.6, 1.4, 5] : undefined, talk: 0 });
    film(c, D.shot(t, [[0, [0.5, -7.4, 2.4], [0, -7.3, Z], 44], [up - 0.1, [-0.9, 1.0, 2.7], [-0.15, 0.55, Z], 44], [up + 0.9, [-1.25, 0.95, 2.5], [-0.2, 0.52, Z], 42], [at('never') + 0.4, [-1.5, 1.4, 4.7], [0.74, 0.7, Z], 45], [dur, [-1.1, 1.5, 4.2], [0.8, 0.78, Z], 43]]));
  },
};
