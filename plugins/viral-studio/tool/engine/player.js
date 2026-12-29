// Draws one moment of the video: scene, wipe, captions, paper grain.
import * as kit from './kit.js';
const { W, H, C, T, clamp, ease } = kit;
const canvas = document.getElementById('c'), main2d = canvas.getContext('2d');
let ctx = main2d, scenes, tl, chunks, logo;

const plain = (w) => w.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
const long = (s) => s.replace(/\p{M}/gu, '').length; // vowel signs and accents take no room of their own

window.load = async (timeline) => {
  tl = timeline;
  window.timeline = tl;
  kit.setStyle(tl.style, tl.colors); // colors: the person's own, if any
  await Promise.all(['Display', 'Map', 'Typed', 'Marker', 'Mono'].map((f) => document.fonts.load(`800 80px ${f}`)).concat(document.fonts.load('800 80px Hindi', 'अ'), document.fonts.load('800 80px Bengali', 'অ')));
  if (tl.watermark?.image) logo = await kit.image(`/video/${tl.watermark.image}`);
  const mod = await import('/video/scenes.js');
  scenes = mod.scenes;
  if (mod.preload) await mod.preload(kit);
  for (const b of tl.beats) if (!scenes[b.id]) throw new Error(`scenes.js has no scene "${b.id}"`);
  // Captions: up to 4 words or about 18 letters, never across a sentence.
  chunks = [];
  for (const b of tl.beats) {
    let cur = [];
    let first = true; // first caption of a phrase
    const flush = (ends) => {
      if (!cur.length) return;
      const prev = chunks.at(-1);
      // Don't leave one word alone at the end of a phrase.
      if (ends && !first && cur.length === 1 && prev.length > 2) cur.unshift(prev.pop());
      chunks.push(cur); cur = []; first = ends;
    };
    for (const w of b.words) {
      if (cur.length === 4 || (cur.length && long(cur.map((x) => x.w).join(' ')) + long(w.w) > 17)) flush(false);
      cur.push(w);
      if (w.last || /[,;:—]$/.test(w.w)) flush(true);
    }
    flush(true);
  }
};

function scene(b, time) {
  const t = time - b.start, dur = b.end - b.start;
  const at = (word, nth = 0) => {
    const w = b.words.filter((x) => plain(x.w) === plain(word))[nth];
    if (!w) throw new Error(`"${word}" is not said in "${b.id}"`);
    return w.start - b.start;
  };
  ctx.save(); scenes[b.id](ctx, { t, dur, p: clamp(t / dur), at, kit }); ctx.restore();
}

const LENGTH = { wave: 0.42, fade: 0.4, sheet: 0.5, scan: 0.5, erase: 0.5, glitch: 0.36, burst: 0.4, stripes: 0.5 };
function draw(time, words = true) {
  const i = Math.max(0, tl.beats.findLastIndex((b) => time >= b.start)), b = tl.beats[i];
  const p = i ? clamp((time - b.start + 0.0001) / LENGTH[T.change]) : 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (p < 1) { scene(tl.beats[i - 1], time); CHANGE[T.change](p, () => scene(b, time), time); } else scene(b, time);
  if (words) captions(time);
  if (tl.watermark) watermark(tl.watermark);
  kit.grain(ctx, 0);
}
let layer;
const onLayer = (next) => { // draw the new scene apart, then lay it over the old one
  layer ??= new OffscreenCanvas(W, H); const main = ctx, k = layer.getContext('2d'); ctx = k; k.setTransform(1, 0, 0, 1, 0, 0);
  try { next(); } finally { ctx = main; } return layer;
};
const CHANGE = {
  // The new scene rolls in from the right behind a wavy edge.
  wave(p, next, time) {
    const x = W + 90 - ease.inOut(p) * (W + 180);
    ctx.save(); ctx.beginPath(); ctx.moveTo(W + 5, 0);
    for (let y = 0; y <= H; y += 12) ctx.lineTo(x + Math.sin(y / 70 + time * 9) * 55, y);
    ctx.lineTo(W + 5, H); ctx.closePath(); ctx.clip(); next(); ctx.restore();
  },
  // A soft blend. Two map scenes that share a view join without a seam.
  fade(p, next) { const l = onLayer(next); ctx.save(); ctx.globalAlpha = ease.inOut(p); ctx.drawImage(l, 0, 0); ctx.restore(); },
  // The next page is dropped on the desk.
  sheet(p, next) { const l = onLayer(next), q = ease.out(p); ctx.save(); ctx.translate(W / 2, H / 2 + (1 - q) * H * 1.15); ctx.rotate((1 - q) * 0.14); kit.shadow(ctx, 60, -10); ctx.drawImage(l, -W / 2, -H / 2); ctx.restore(); },
  // The board is wiped in three strokes.
  erase(p, next) {
    ctx.save(); ctx.beginPath(); const q = p * 3, h = H / 3, tips = [];
    for (let i = 0; i < 3; i++) { const k = ease.inOut(clamp(q - i)), y = i * h; if (!k) continue; const x = k * (W + 240) - 120; if (i % 2) ctx.rect(W - x, y, W + 200, h + 1); else ctx.rect(-200, y, x + 200, h + 1); if (k < 1) tips.push([i % 2 ? W - x : x, y + h / 2]); }
    ctx.clip(); next(); ctx.restore();
    for (const [x, y] of tips) { ctx.save(); ctx.globalAlpha = 0.16; for (let k = 0; k < 4; k++) kit.box(ctx, x, y, 90 + k * 70, h, 60, '#fff'); ctx.restore(); kit.box(ctx, x, y, 96, 330, 18, '#6b4a2f'); kit.box(ctx, x + 30, y, 40, 330, 10, '#d8d2c0'); }
  },
  // Slices of the new scene snap into place.
  glitch(p, next) {
    const l = onLayer(next), step = Math.floor(p * 7), n = 16, h = H / n;
    for (let i = 0; i < n; i++) { const r = Math.abs(Math.sin((i + 1) * 91.7 + step * 37.3) * 4375.85) % 1; if (r > p * 1.5) continue; const dx = (1 - p) * (r - 0.4) * 420; ctx.drawImage(l, 0, i * h, W, h, dx, i * h, W, h); ctx.save(); ctx.globalAlpha = 0.5 * (1 - p); ctx.fillStyle = i % 2 ? C.tomato : C.sky; ctx.fillRect(0, i * h, W, 5); ctx.restore(); }
  },
  // A spiky star opens on the new scene.
  burst(p, next) {
    const star = (r) => { ctx.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, q = r * (i % 2 ? 0.72 : 1); ctx.lineTo(W / 2 + Math.cos(a) * q, 850 + Math.sin(a) * q); } ctx.closePath(); }, r = ease.in(p) * 2100 + 40;
    star(r + 90); ctx.fillStyle = C.ink; ctx.fill(); star(r + 60); ctx.fillStyle = C.paper; ctx.fill(); ctx.save(); star(r); ctx.clip(); next(); ctx.restore();
  },
  // Coloured stripes run up the poster, with the new scene behind them.
  stripes(p, next) {
    const y = H - ease.inOut(p) * (H + 420); ctx.save(); ctx.beginPath(); ctx.rect(0, y + 400, W, H * 2); ctx.clip(); next(); ctx.restore();
    [C.tomato, C.sun, C.mint, C.sky].forEach((k, i) => { ctx.fillStyle = k; ctx.fillRect(0, y + i * 100, W, 101); });
  },
  // A bright line passes over the plan.
  scan(p, next) {
    const y = ease.inOut(p) * H; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y); ctx.clip(); next(); ctx.restore();
    const g = ctx.createLinearGradient(0, y - 160, 0, y); g.addColorStop(0, 'rgb(124 196 255 / 0)'); g.addColorStop(1, 'rgb(124 196 255 / .55)'); ctx.fillStyle = g; ctx.fillRect(0, y - 160, W, 160); ctx.fillStyle = '#fff'; ctx.fillRect(0, y - 4, W, 8);
  },
};

/** Logo or handle in a top corner, below the apps' own buttons. */
function watermark({ image, text, corner = 'right', plate = false, size = 1 }) {
  const edge = 60, y = 190;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = kit.font(40 * size); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const k = image ? Math.min((230 * size) / logo.width, (110 * size) / logo.height) : 0;
  const w = image ? logo.width * k : ctx.measureText(text).width, h = image ? logo.height * k : 40 * size;
  const pad = image && !plate ? 0 : 22, x = corner === 'left' ? edge + pad + w / 2 : W - edge - pad - w / 2;
  if (pad) { ctx.globalAlpha = image ? 0.95 : 0.7; kit.box(ctx, x, y, w + pad * 2, h + pad * 1.4, 20, image ? '#ffffff' : C.ink); }
  ctx.globalAlpha = 0.95;
  if (image) ctx.drawImage(logo, x - w / 2, y - h / 2, w, h); else { ctx.fillStyle = C.paper; ctx.fillText(text, x, y + 2); }
  ctx.restore();
}

function captions(time) {
  const k = chunks.findLastIndex((c) => time >= c[0].start - 0.04);
  if (k < 0) return;
  const c = chunks[k], next = chunks[k + 1]?.[0].start ?? Infinity;
  if (time > Math.min(c.at(-1).end + 0.45, next)) return;
  ctx.save();
  const size = T.size, lh = size * 1.45, space = size * (T.name === 'blueprint' ? 0.5 : 0.27), say = (w) => (T.upper ? w.toUpperCase() : w);
  ctx.font = kit.font(size); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const lines = [[]]; let width = 0;
  for (const w of c) { const m = ctx.measureText(say(w.w)).width; if (width && width + space + m > 940) { lines.push([]); width = 0; } lines.at(-1).push({ ...w, m }); width += m + space; }
  const pop = ease.back(clamp((time - c[0].start + 0.04) / 0.16)), z = T.name === 'blueprint' ? 1 : 0.9 + 0.1 * pop;
  ctx.translate(W / 2, 1420); ctx.scale(z, z);
  const each = (fn) => lines.forEach((l, r) => { const lw = l.reduce((s, w) => s + w.m, 0) + space * (l.length - 1); fn(l, -lw / 2, (r - (lines.length - 1) / 2) * lh, lw, r); });
  const now = (w) => time >= w.start && time < w.end + 0.05;
  each((l, x, y, lw, r) => { // what the words stand on
    ctx.fillStyle = C.ink;
    if (T.name === 'cut') { ctx.beginPath(); ctx.roundRect(x - 34, y - 62, lw + 68, 124, 26); ctx.fill(); }
    if (T.name === 'neon') kit.box(ctx, 0, y, lw + 70, lh - 8, 26, 'rgb(12 7 24 / .78)');
    if (T.name === 'comic') { kit.box(ctx, 10, y + 12, lw + 70, lh - 4, 12, C.ink); kit.box(ctx, 0, y, lw + 70, lh - 4, 12, C.paper); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(x - 35, y - lh / 2 + 2, lw + 70, lh - 4, 12); ctx.stroke(); }
    if (T.name === 'retro') kit.box(ctx, 0, y, lw + 90, lh, lh / 2, C.ink);
    if (T.name === 'blueprint') { ctx.fillRect(x - 30, y - lh / 2, lw + 60, lh); ctx.strokeStyle = C.sky; ctx.lineWidth = 3; ctx.strokeRect(x - 30, y - lh / 2, lw + 60, lh); }
    if (T.name === 'dossier') { ctx.save(); ctx.translate(0, y); ctx.rotate(r % 2 ? 0.008 : -0.01); kit.shadow(ctx, 16, 7); ctx.fillStyle = C.paper; ctx.fillRect(x - 32, -lh / 2 + 3, lw + 64, lh - 6); ctx.restore(); }
  });
  each((l, x, y) => { for (const w of l) {
    const on = now(w);
    if (T.name === 'atlas') {
      if (on) kit.box(ctx, x + w.m / 2, y + 1, w.m + 34, size * 1.24, 12, C.tomato);
      else { ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgb(4 12 20 / .85)'; ctx.lineWidth = 18; kit.shadow(ctx, 22, 6, 'rgb(0 0 0 / .7)'); ctx.strokeText(say(w.w), x, y + 4); kit.noShadow(ctx); }
      ctx.fillStyle = '#fff';
    } else if (T.name === 'dossier') { if (on) { ctx.fillStyle = C.sun; ctx.fillRect(x - 10, y - size * 0.5, w.m + 20, size * 0.98); } ctx.fillStyle = C.ink; }
    else if (T.name === 'comic') ctx.fillStyle = on ? C.tomato : C.ink;
    else if (T.name === 'chalk') { ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.strokeText(say(w.w), x, y + 4); if (on) { ctx.strokeStyle = C.sun; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 4, y + size * 0.52); ctx.quadraticCurveTo(x + w.m / 2, y + size * 0.6, x + w.m - 4, y + size * 0.5); ctx.stroke(); } ctx.fillStyle = on ? C.sun : C.paper; }
    else if (T.name === 'neon') { ctx.shadowColor = on ? C.tomato : C.sky; ctx.shadowBlur = on ? 38 : 16; ctx.fillStyle = on ? C.sun : C.paper; }
    else ctx.fillStyle = on ? C.sun : C.paper;
    ctx.fillText(say(w.w), x, y + (T.name === 'dossier' ? 9 : 4)); kit.noShadow(ctx); x += w.m + space;
  } });
  ctx.restore();
}

window.frame = async (time) => { draw(time); if (await kit.settle()) draw(time); return canvas.toDataURL('image/jpeg', 0.93).split(',')[1]; };

window.cover = async (time, lines) => {
  draw(time, false); if (await kit.settle()) draw(time, false);
  // As large as fits, inside the part every app shows when it crops a cover.
  let size = 170; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const wide = () => { ctx.font = kit.font(size); return Math.max(...lines.map((l) => ctx.measureText(T.upper ? l.toUpperCase() : l).width)); };
  while (wide() > 880 && size > 60) size -= 4;
  const lh = size * 1.28, y0 = 1420 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => kit.tag(ctx, l, W / 2, y0 + i * lh, { size, on: i % 2 ? C.sun : C.ink, color: i % 2 ? C.ink : C.paper, rot: -0.02 }));
  return canvas.toDataURL('image/jpeg', 0.93).split(',')[1];
};
