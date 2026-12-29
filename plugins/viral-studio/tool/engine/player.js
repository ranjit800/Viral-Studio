// Draws one moment of the video: scene, wipe, captions, paper grain.
import * as kit from './kit.js';
const { W, H, C, clamp, ease } = kit;
const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
let scenes, tl, chunks, logo;

const plain = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

window.load = async (timeline) => {
  tl = timeline;
  await document.fonts.load('800 80px Display');
  Object.assign(C, tl.colors); // the person's own colours, if any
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
      if (cur.length === 4 || (cur.length && cur.map((x) => x.w).join(' ').length + w.w.length > 17)) flush(false);
      cur.push(w);
      if (w.last || /[,;:]$/.test(w.w)) flush(true);
    }
    flush(true);
  }
};

function scene(b, time) {
  const t = time - b.start, dur = b.end - b.start;
  const at = (word, nth = 0) => {
    const w = b.words.filter((x) => plain(x.w) === word.toLowerCase())[nth];
    if (!w) throw new Error(`"${word}" is not said in "${b.id}"`);
    return w.start - b.start;
  };
  ctx.save(); scenes[b.id](ctx, { t, dur, p: clamp(t / dur), at, kit }); ctx.restore();
}

function draw(time, words = true) {
  const i = Math.max(0, tl.beats.findLastIndex((b) => time >= b.start)), b = tl.beats[i];
  const wipe = i ? clamp((time - b.start + 0.0001) / 0.42) : 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (wipe < 1) {
    // The new scene rolls in from the right behind a wavy edge.
    scene(tl.beats[i - 1], time);
    const x = W + 90 - ease.inOut(wipe) * (W + 180);
    ctx.save(); ctx.beginPath(); ctx.moveTo(W + 5, 0);
    for (let y = 0; y <= H; y += 12) ctx.lineTo(x + Math.sin(y / 70 + time * 9) * 55, y);
    ctx.lineTo(W + 5, H); ctx.closePath(); ctx.clip(); scene(b, time); ctx.restore();
  } else scene(b, time);
  if (words) captions(time);
  if (tl.watermark) watermark(tl.watermark);
  kit.grain(ctx, 0);
}

/** Logo or handle in a top corner, below the apps' own buttons. */
function watermark({ image, text, corner = 'right', plate = false, size = 1 }) {
  const edge = 60, y = 190;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `800 ${40 * size}px Display`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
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
  ctx.font = '800 84px Display'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const space = 22, lines = [[]]; let width = 0;
  for (const w of c) { const m = ctx.measureText(w.w).width; if (width && width + space + m > 940) { lines.push([]); width = 0; } lines.at(-1).push({ ...w, m }); width += m + space; }
  const pop = ease.back(clamp((time - c[0].start + 0.04) / 0.16)), lh = 122;
  ctx.translate(W / 2, 1420); ctx.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
  lines.forEach((l, r) => {
    const lw = l.reduce((s, w) => s + w.m, 0) + space * (l.length - 1), y = (r - (lines.length - 1) / 2) * lh;
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(-lw / 2 - 34, y - 62, lw + 68, 124, 26); ctx.fill();
  });
  lines.forEach((l, r) => {
    const lw = l.reduce((s, w) => s + w.m, 0) + space * (l.length - 1), y = (r - (lines.length - 1) / 2) * lh;
    let x = -lw / 2;
    for (const w of l) { ctx.fillStyle = time >= w.start && time < w.end + 0.05 ? C.sun : C.paper; ctx.fillText(w.w, x, y + 4); x += w.m + space; }
  });
  ctx.restore();
}

window.frame = (time) => { draw(time); return canvas.toDataURL('image/jpeg', 0.93).split(',')[1]; };

window.cover = (time, lines) => {
  draw(time, false);
  // As large as fits, inside the part every app shows when it crops a cover.
  let size = 170; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const wide = () => { ctx.font = `800 ${size}px Display`; return Math.max(...lines.map((l) => ctx.measureText(l).width)); };
  while (wide() > 880 && size > 60) size -= 4;
  const lh = size * 1.28, y0 = 1420 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => kit.tag(ctx, l, W / 2, y0 + i * lh, { size, on: i % 2 ? C.sun : C.ink, color: i % 2 ? C.ink : C.paper, rot: -0.02 }));
  return canvas.toDataURL('image/jpeg', 0.93).split(',')[1];
};
