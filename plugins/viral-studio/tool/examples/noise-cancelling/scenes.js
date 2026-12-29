// Tomato = noise. Sky blue = the flipped copy. Yellow = the headphones.
import { W, C, clamp, lerp, ease, go, bg, at, disc, box, curve, tag, person, plane, earcup } from '/engine/kit.js';

const S = Math.sin, TAU = Math.PI * 2;
// The jet's noise: regular, with a little texture.
const hum = (x, t) => S(x / 52 - t * 9) * 0.8 + S(x / 26 - t * 18 + 1) * 0.2;
// A voice: bursts that never repeat.
const chatter = (x, t) => { const u = x - t * 420; return (S(u / 23) * 0.6 + S(u / 11.3 + 2) * 0.4) * (0.25 + 0.75 * Math.abs(S(u / 97) * S(u / 171 + 1))); };

export const scenes = {
  hook(c, { t, at: said }) {
    const on = go(t, said('playing') - 0.25, 0.4, ease.in), calm = t > said('playing') + 0.15;
    const quiet = go(t, said('playing') + 0.1, 0.7);
    bg(c, C.tomato);
    disc(c, W / 2, 980, quiet * 1300, C.mint); // calm spreads out from the headphones
    // Rings of noise leave the engine and hit the listener.
    const px = 330 + t * 95, py = 400 + S(t * 2) * 12;
    for (let i = 0; i < 9; i++) {
      const r = ((t * 620 + i * 170) % 1530) + 60;
      c.strokeStyle = C.ink; c.globalAlpha = 0.2 * (1 - r / 1600) * (1 - quiet); c.lineWidth = 44; c.beginPath(); c.arc(px, py + 60, r, 0, TAU); c.stroke();
    }
    c.globalAlpha = 1;
    const shake = (1 - quiet) * 7;
    plane(c, px + S(t * 71) * shake, py + S(t * 83) * shake, 0.92, -0.05);
    person(c, W / 2 + S(t * 77) * shake * 1.3, 960 - S(clamp((t - said('playing') - 0.12) / 0.3) * Math.PI) * -26, 1.08, { phones: on, mood: calm ? 1 : -1, tilt: calm ? S(t * 3.4) * 0.05 : 0, shirt: C.plum });
  },

  air(c, { t, at: said }) {
    bg(c, C.paper);
    // Air as dots. The same wave squeezes them together and pulls them apart.
    const amp = go(t, said('pushed') - 0.1, 0.5), k = TAU / 540, w = t * 5.2;
    for (let gy = 0; gy < 11; gy++) for (let gx = -2; gx < 29; gx++) {
      const x0 = gx * 40 + (gy % 2) * 20, y = 300 + gy * 44, squeeze = (1 + S(k * x0 - w + Math.PI / 2 * 3)) / 2;
      disc(c, x0 + S(k * x0 - w) * 50 * amp, y + S(gx * 9 + gy * 5) * 6, 12.5, squeeze > 0.62 && amp > 0.5 ? C.tomato : C.ink);
    }
    const f = (x) => 1020 - S(k * x - w - Math.PI / 2) * 125 * amp;
    curve(c, -20, lerp(-20, W + 20, go(t, 0.3, 1, ease.inOut)), f, { color: C.tomato, width: 30 });
    // Tags land on the words.
    for (let n = 0; n < 2; n++) {
      const a = said('push', n), b = said('pull', n);
      tag(c, 'PUSH', 300, 830, { on: C.tomato, color: C.paper, size: 96, show: go(t, a, 0.2, ease.back) * (1 - go(t, b, 0.12)) });
      tag(c, 'PULL', 780, 1235, { on: C.ink, color: C.paper, size: 96, rot: 0.03, show: go(t, b, 0.2, ease.back) * (n ? 1 : 1 - go(t, said('push', 1), 0.12)) });
    }
  },

  mic(c, { t, dur, at: said }) {
    bg(c, C.sky);
    const zoom = lerp(0.96, 1.06, t / dur);
    at(c, W / 2, 780, zoom, 0, () => {
      c.translate(-W / 2, -780);
      earcup(c, 760, 780, 1.12);
      const mx = 590, my = 640, hit = go(t, said('hear') - 0.1, 0.3);
      const x1 = lerp(-100, mx - 50, go(t, 0.1, said('hear'), ease.inOut));
      curve(c, -140, x1, (x) => my + hum(x, t) * 125 * clamp((mx - x) / 330, 0.12, 1), { color: C.tomato, width: 32 });
      for (let i = 0; i < 2; i++) { const p = (t * 1.5 + i / 2) % 1; c.strokeStyle = C.paper; c.globalAlpha = (1 - p) * hit; c.lineWidth = 12; c.beginPath(); c.arc(mx, my, 60 + p * 95, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
      const pop = go(t, said('microphones') - 0.05, 0.3, ease.back);
      disc(c, mx, my, 62 * pop, C.ink);
      for (let i = 0; i < 7; i++) { const a = (i * TAU) / 6; disc(c, mx + (i < 6 ? Math.cos(a) * 30 : 0), my + (i < 6 ? S(a) * 30 : 0), 9 * pop, C.paper); }
    });
    tag(c, 'microphone', 370, 390, { show: go(t, said('microphones'), 0.25, ease.back) });
  },

  flip(c, { t, at: said }) {
    bg(c, C.sun);
    const cy = 760, turn = go(t, said('flips'), 0.55, ease.inOut), f = lerp(1, -1, turn);
    const inn = go(t, 0.1, 0.6, ease.inOut), out = go(t, said('flips') - 0.2, 0.5, ease.inOut);
    const w = (x) => hum(x, t * 0.55) * 150;
    curve(c, -20, lerp(-20, 360, inn), (x) => cy + w(x), { color: C.tomato, width: 34 });
    // The ghost of the original stays, so the flip is easy to see.
    if (turn > 0.5) curve(c, 720, W + 20, (x) => cy + w(x), { color: C.tomato, width: 16, dash: [4, 34], alpha: 0.8 });
    curve(c, 720, lerp(720, W + 20, out), (x) => cy + w(x) * f, { color: turn > 0.5 ? C.sky : C.tomato, width: 34 });
    const j = 1 + 0.08 * S(go(t, said('flips'), 0.55, (p) => p) * Math.PI);
    at(c, W / 2, cy, j * go(t, 0.15, 0.35, ease.back), 0, () => {
      for (let i = -2; i <= 2; i++) { box(c, i * 72, 0, 26, 470, 10, C.paper); box(c, 0, i * 72, 470, 26, 10, C.paper); }
      box(c, 0, 0, 390, 390, 44, C.ink);
      c.rotate(turn * Math.PI);
      c.strokeStyle = C.paper; c.lineWidth = 26; c.lineCap = c.lineJoin = 'round';
      for (const k of [-1, 1]) { c.save(); c.scale(k, k); c.translate(58, 0); c.beginPath(); c.moveTo(0, 90); c.lineTo(0, -90); c.moveTo(-42, -46); c.lineTo(0, -90); c.lineTo(42, -46); c.stroke(); c.restore(); }
    });
    tag(c, 'PUSH', 200, 500, { on: C.tomato, color: C.paper, size: 88, show: go(t, said('push'), 0.2, ease.back) });
    tag(c, 'PULL', 880, 1040, { on: C.sky, color: C.paper, size: 88, rot: 0.03, show: go(t, said('pull'), 0.2, ease.back) });
  },

  cancel(c, { t, at: said }) {
    const hit = said('cancel'), meet = go(t, said('meets'), hit - said('meets') + 0.15, ease.inOut), flat = go(t, hit + 0.1, 0.35);
    bg(c, C.ink);
    const cy = 760, gap = lerp(270, 0, meet), a = 150 * (1 - flat * 0.94);
    const draw = go(t, said('flipped') - 0.5, 0.7, ease.inOut), w = (x) => hum(x, t * 0.6);
    c.globalAlpha = 1 - flat;
    curve(c, -20, W + 20, (x) => cy - gap + w(x) * a, { color: C.tomato, width: 34 });
    curve(c, -20, lerp(-20, W + 20, draw), (x) => cy + gap - w(x) * a, { color: C.sky, width: 34 });
    c.globalAlpha = 1;
    if (meet > 0.98) {
      curve(c, -20, W + 20, (x) => cy + w(x) * 150 * (1 - flat) * 0.4 + w(x) * 7, { color: C.paper, width: lerp(34, 20, flat), alpha: flat });
      const r = go(t, hit + 0.1, 0.9); c.strokeStyle = C.paper; c.globalAlpha = (1 - r) * 0.5; c.lineWidth = 30 * (1 - r); c.beginPath(); c.arc(W / 2, cy, 90 + r * 700, 0, TAU); c.stroke(); c.globalAlpha = 1;
    }
    const gone = 1 - go(t, said('meets') + 0.15, 0.25);
    tag(c, 'noise', 220, 300, { on: C.tomato, color: C.paper, show: go(t, 0.35, 0.25, ease.back) * gone });
    tag(c, 'flipped copy', 760, 1230, { on: C.sky, color: C.paper, rot: 0.03, show: go(t, said('flipped'), 0.25, ease.back) * gone });
  },

  engine(c, { t, at: said }) {
    bg(c, C.mint);
    plane(c, 540 + S(t * 1.3) * 26, 470 + S(t * 1.9) * 12, 1.05, -0.03);
    // The hum repeats, so the next part can be drawn before it arrives.
    const cy = 950, now = 560, w = (x) => cy + S(x / 58 - t * 3.4) * 125, guess = go(t, said('easy') - 0.15, 0.9, ease.inOut);
    curve(c, -20, now, w, { color: C.tomato, width: 34 });
    curve(c, now + 50, lerp(now + 50, W + 20, guess), w, { color: C.ink, width: 22, dash: [2, 40] });
    disc(c, now, w(now), 36, C.ink); disc(c, now, w(now), 15, C.paper);
    tag(c, 'what comes next', 740, 1180, { size: 66, show: go(t, said('predict'), 0.25, ease.back) });
  },

  voice(c, { t, at: said }) {
    bg(c, C.plum);
    const k = Math.abs(S(t * 13)) * Math.abs(S(t * 4.1 + 1)), clap = said('clap'), open = t < said('gets');
    person(c, 290, 560, 0.72, { phones: 0, mood: 1, talk: open ? 0.15 + k * 0.85 : 0, shirt: C.tomato });
    // Clapping hands: two mitts that meet on the word.
    const show = go(t, clap - 0.45, 0.25, ease.back), d = lerp(120, 34, go(t, clap - 0.12, 0.12, ease.in)) + go(t, clap + 0.12, 0.3) * 70;
    for (const s of [-1, 1]) at(c, 800 + s * d, 560, show, s * 0.16, () => { box(c, 0, 0, 92, 230, 46, C.skin); box(c, s * -30, 45, 60, 110, 30, '#b06c47'); });
    const b = go(t, clap, 0.4); if (b > 0 && b < 1) for (let i = 0; i < 9; i++) at(c, 800, 540, 1, (i / 9) * TAU, () => { c.globalAlpha = 1 - b; box(c, 0, -170 - b * 90, 18, 70, 9, C.sun); });
    c.globalAlpha = 1;
    // The copy runs late, so a remainder is left over.
    const cy = 1080, late = go(t, said('changes') - 0.1, 0.5), rest = go(t, said('some') - 0.1, 0.5, ease.inOut);
    const n = (x) => chatter(x, t), copy = (x) => -chatter(x - 9, t);
    c.fillStyle = C.plum; c.fillRect(0, 865, W, 1055);
    curve(c, -20, W + 20, (x) => cy + n(x) * 150, { color: C.tomato, width: 24, alpha: 1 - rest * 0.75 });
    curve(c, -20, lerp(-20, W + 20, late), (x) => cy + copy(x) * 150, { color: C.sky, width: 24, alpha: 1 - rest * 0.75 });
    if (rest > 0) curve(c, -20, W + 20, (x) => cy + (n(x) + copy(x)) * 110, { color: C.paper, width: 20, alpha: rest });
    tag(c, 'too fast', 800, 880, { on: C.sun, show: go(t, said('fast'), 0.25, ease.back) * (1 - go(t, said('some'), 0.2)) });
    tag(c, 'what you still hear', 540, 900, { size: 66, show: go(t, said('still'), 0.25, ease.back) });
  },

  end(c, { t, at: said }) {
    bg(c, C.mint);
    const two = go(t, said('two') - 0.2, 0.5, ease.inOut), flat = go(t, said('cancelling'), 0.9, ease.inOut);
    const cy = 795, a = 130 * (1 - flat), f = (x) => S(Math.abs(x - W / 2) / 40 + t * 8);
    for (const [x0, x1] of [[-20, 250], [830, W + 20]]) {
      c.globalAlpha = two;
      curve(c, x0, x1, (x) => cy + f(x) * a - 24 * flat, { color: C.tomato, width: 28 });
      curve(c, x0, x1, (x) => cy - f(x) * a + 24 * flat, { color: C.sky, width: 28 });
      c.globalAlpha = 1;
    }
    person(c, W / 2, 770, 1.08, { phones: 1, mood: 1, tilt: S(t * 2.6) * 0.06, shirt: C.plum });
  },
};
