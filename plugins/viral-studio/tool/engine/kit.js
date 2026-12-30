// Helpers that every scene can use. The colours and lettering come from the video's style (styles.js).
// Colour carries meaning, so keep a colour for one idea through a whole video.
import { STYLES } from './styles.js';
/** Size of the picture. 1080 x 1920 for Shorts, 1920 x 1080 for long videos. Never write these numbers into a scene. */
export let W = 1080, H = 1920;
/** The part a drawing should fill: its middle (x, y), its size (w, h), and the height of the captions. */
export const P = { wide: false, x: 540, y: 760, w: 940, h: 1070, captions: 1420 };
export function setFormat(format) {
  if (format !== 'long') return;
  W = 1920; H = 1080; Object.assign(P, { wide: true, x: 960, y: 480, w: 1720, h: 800, captions: 972 });
}
/** Colours of the current style: ink (dark), paper (light), tomato, sky, sun, mint, plum, skin, hair. */
export const C = { ...STYLES.cut.colors };
/** The current style: font, map colours and so on. */
export const T = { name: 'cut', ...STYLES.cut };
export function setStyle(name = 'cut', colors, tone) {
  if (!STYLES[name]) throw new Error(`There is no style "${name}". Use ${Object.keys(STYLES).join(', ')}.`);
  const s = STYLES[name], k = tone ? s.tones?.[tone] : {}; if (!k) throw new Error(`"${name}" has no tone "${tone}". Use ${Object.keys(s.tones).join(', ')}.`);
  // comic and retro are printed on one of the person's own colours, if they gave any
  Object.assign(T, { name }, s, { map: { ...s.map, ...k.map }, surface: (name === 'comic' ? colors?.sun : name === 'retro' ? colors?.paper : null) ?? k.surface ?? s.surface }); Object.assign(C, s.colors, k.colors, colors);
}
export const font = (size, face = T.font) => `800 ${size}px ${face}, Hindi, Bengali, sans-serif`; // Hindi and Bengali letters come from their own fonts
const letters = new Intl.Segmenter('hi', { granularity: 'grapheme' });
/** The first part of a text, never cutting a Hindi or Bengali letter in half. q: 0 to 1. */
export const part = (text, q) => { const a = [...letters.segment(text)]; return a.slice(0, Math.round(a.length * q)).map((x) => x.segment).join(''); };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const ease = {
  out: (p) => 1 - (1 - p) ** 3,
  in: (p) => p ** 3,
  inOut: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  back: (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
};
/** 0 to 1, starting at time a and taking d seconds. */
export const go = (t, a, d = 0.5, e = ease.out) => e(clamp((t - a) / d));

/** Background of the scene. In cut, give a colour. The other styles have a surface of their own, tinted by the colour if you give one. */
export function bg(c, color) {
  if (T.name === 'cut' && !color) color = C.sky;
  if (T.name === 'atlas') {
    const g = c.createRadialGradient(P.x, P.y, 100, P.x, P.y, 1300); g.addColorStop(0, color ?? T.surface); g.addColorStop(1, T.map.space);
    c.fillStyle = g;
  } else if (T.name === 'dossier') c.fillStyle = color ?? T.surface;
  else c.fillStyle = color ?? T.surface;
  if (T.name === 'cut') c.fillStyle = color;
  c.fillRect(0, 0, W, H);
  if (T.name === 'dossier') { // a cork board, darker at the edges
    c.save(); c.globalAlpha = 0.5; c.fillStyle = c.createPattern(cork(), 'repeat'); c.fillRect(0, 0, W, H); c.restore();
    vignette(c, 'rgb(50 25 5 / .5)');
  }
  if (T.name === 'chalk') { // wiped chalk
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#fff'; const r = rng(23);
    for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, l = 200 + r() * 400; c.globalAlpha = 0.012 + r() * 0.02; c.lineWidth = 60 + r() * 120; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 90 + r() * 60, x + l, y + r() * 80); c.stroke(); }
    c.restore(); vignette(c, 'rgb(4 14 9 / .6)');
  }
  if (T.name === 'neon') { // coloured light from two sides, and a faint grid
    for (const [x, y, k] of [[W * 0.06, H * 0.22, C.plum], [W * 0.96, H * 0.55, C.sky]]) { const g = c.createRadialGradient(x, y, 0, x, y, 900); g.addColorStop(0, k); g.addColorStop(1, 'transparent'); c.save(); c.globalAlpha = 0.2; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
    c.save(); c.globalAlpha = 0.1; c.fillStyle = C.sky; for (let y = 30; y < H; y += 60) for (let x = 30; x < W; x += 60) c.fillRect(x - 2, y - 2, 4, 4); c.restore();
  }
  if (T.name === 'comic') { // printed dots, larger towards the bottom
    c.save(); c.globalAlpha = 0.13; c.fillStyle = C.ink; c.beginPath(); for (let j = 0, y = 0; y < H + 40; y += 32, j++) for (let x = (j % 2) * 18; x < W + 20; x += 36) { const q = 2 + (y / H) * 13; c.moveTo(x + q, y); c.arc(x, y, q, 0, 7); } c.fill(); c.restore();
  }
  if (T.name === 'retro') { c.save(); c.globalAlpha = 0.13; rays(c, P.x, P.y, 14, C.sun); c.restore(); vignette(c, 'rgb(90 40 10 / .28)'); }
  if (T.name === 'blueprint') {
    c.save(); c.strokeStyle = C.paper;
    for (const [step, a, w] of [[45, 0.07, 2], [225, 0.16, 3]]) { c.globalAlpha = a; c.lineWidth = w; c.beginPath(); for (let x = 0; x <= W; x += step) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += step) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); }
    c.restore(); if (bright(T.surface) < 0.5) vignette(c, 'rgb(3 10 30 / .55)');
  }
}
/** Sun rays from one point, turning with `turn`. */
export function rays(c, x, y, n = 14, color = C.sun, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = color; c.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 2200, Math.sin(a) * 2200); c.lineTo(Math.cos(b) * 2200, Math.sin(b) * 2200); } c.fill(); c.restore(); }
/** Draws fn with a glow around it. Made for neon. */
export function glow(c, color, fn, blur = 34) { c.save(); c.shadowColor = color; c.shadowBlur = blur; c.strokeStyle = c.fillStyle = color; fn(); c.shadowBlur = blur / 3; fn(); c.restore(); }
/** Spiky comic burst with a word in it. show: 0 to 1. */
export function burst(c, text, x, y, r, show = 1, { color = C.tomato, on = C.paper, rot = -0.1 } = {}) {
  if (show <= 0) return;
  at(c, x, y, show, rot, () => { const star = (k) => { c.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, q = r * k * (i % 2 ? 0.74 : 1 + 0.12 * Math.sin(i * 2.3)); c.lineTo(Math.cos(a) * q * 1.25, Math.sin(a) * q); } c.closePath(); }; c.lineJoin = 'round'; star(1); c.fillStyle = color; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 14; c.stroke(); let s = r * 0.8; do c.font = font((s -= 3)); while (c.measureText(text).width > r * 1.6 && s > 20); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = s * 0.2; c.strokeText(text, 0, s * 0.05); c.fillStyle = on; c.fillText(text, 0, s * 0.05); });
}
export function vignette(c, color = 'rgb(0 0 0 / .45)') {
  const g = c.createRadialGradient(W / 2, P.y + 40, 500, W / 2, P.y + (P.wide ? 40 : 100), 1250); g.addColorStop(0, 'rgb(0 0 0 / 0)'); g.addColorStop(1, color);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
/** 0 for black to 1 for white. */
export const bright = (h) => [1, 3, 5].reduce((s, i, n) => s + (parseInt(h.slice(i, i + 2), 16) / 255) * [0.3, 0.59, 0.11][n], 0);
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
let corkTile;
function cork() {
  if (corkTile) return corkTile;
  const r = rng(7), k = new OffscreenCanvas(420, 420), x = k.getContext('2d');
  for (let i = 0; i < 2600; i++) { x.fillStyle = ['#7d5730', '#d9b482', '#96693b', '#e6c697'][Math.floor(r() * 4)]; x.globalAlpha = 0.25 + r() * 0.5; x.beginPath(); x.ellipse(r() * 420, r() * 420, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); x.fill(); }
  return (corkTile = k);
}

export function at(c, x, y, s, rot, fn) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(); c.restore(); }

export function blob(c, color, fn) { c.fillStyle = color; c.beginPath(); fn(); c.fill(); }

export function disc(c, x, y, r, color) { blob(c, color, () => c.arc(x, y, Math.max(0, r), 0, 7)); }

export function box(c, x, y, w, h, r, color) { blob(c, color, () => c.roundRect(x - w / 2, y - h / 2, w, h, r)); }

/** A thick line through f(x) from x0 to x1. */
export function curve(c, x0, x1, f, { color, width = 26, dash = null, alpha = 1 }) {
  if (x1 <= x0) return;
  c.save(); c.globalAlpha *= alpha; c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
  c.beginPath(); for (let x = x0; x < x1; x += 5) c.lineTo(x, f(x)); c.lineTo(x1, f(x1)); c.stroke(); c.restore();
}

/** A short label, drawn the way the style does it. show: 0 to 1. */
export function tag(c, text, x, y, { size = 76, color, on, rot, show = 1 } = {}) {
  if (show <= 0) return;
  if (T.upper) text = text.toUpperCase();
  const flat = T.name === 'atlas' || T.name === 'blueprint' || T.name === 'chalk';
  at(c, x, y, flat ? 1 : show, rot ?? (flat ? 0 : -0.03), () => {
    c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = c.measureText(text).width, w = tw + size * 0.8, h = size * 1.45;
    if (T.name === 'cut') { box(c, 0, 0, w, h, size * 0.3, on ?? C.paper); c.fillStyle = color ?? C.ink; c.fillText(text, 0, size * 0.05); return; }
    if (T.name === 'studio') { if (on) box(c, 0, 0, w, h, h / 2, on); else shadow(c, 26, 4, 'rgb(60 20 0 / .45)'); c.fillStyle = color ?? (on ? C.ink : C.paper); c.fillText(text, 0, size * 0.05); noShadow(c); return; }
    if (T.name === 'dossier') { shadow(c, 14, 6); box(c, 0, 0, w, h, 3, on ?? C.paper); noShadow(c); c.fillStyle = color ?? C.ink; c.fillText(text, 0, size * 0.1); return; }
    if (T.name === 'neon') { const k = on ?? color ?? C.sky; box(c, 0, 0, w, h, h / 2, on ?? 'rgb(12 7 24 / .85)'); glow(c, k, () => { c.lineWidth = 6; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.stroke(); }); c.fillStyle = on ? color ?? C.ink : C.paper; c.fillText(text, 0, size * 0.04); return; }
    if (T.name === 'comic') { box(c, 12, 14, w, h, 10, C.ink); box(c, 0, 0, w, h, 10, on ?? C.paper); c.strokeStyle = C.ink; c.lineWidth = 9; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 10); c.stroke(); c.fillStyle = color ?? C.ink; c.fillText(text, 0, size * 0.05); return; }
    if (T.name === 'retro') { box(c, 0, 0, w, h, h / 2, on ?? C.ink); c.strokeStyle = color ?? C.paper; c.lineWidth = 4; c.beginPath(); c.roundRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, h / 2); c.stroke(); c.fillStyle = color ?? C.paper; c.fillText(text, 0, size * 0.05); return; }
    // atlas, blueprint and chalk: the label opens from its left edge
    c.beginPath(); c.rect(-w / 2 - 20, -h, (w + 40) * clamp(show), h * 2); c.clip();
    if (T.name === 'atlas') { box(c, 0, 0, w, h, 4, on ?? C.ink); box(c, -w / 2 + size * 0.07, 0, size * 0.14, h, 0, on ? C.ink : C.sun); c.fillStyle = color ?? C.paper; c.fillText(text, size * 0.07, size * 0.04); }
    else if (T.name === 'chalk') { if (on) box(c, 0, 0, w, h, 14, on); c.fillStyle = c.strokeStyle = color ?? C.paper; c.lineCap = 'round'; c.lineWidth = 6; if (!on) { c.beginPath(); c.moveTo(-w / 2 + 8, h * 0.42); c.quadraticCurveTo(0, h * 0.5, w / 2 - 8, h * 0.4); c.stroke(); } c.fillText(text, 0, 0); }
    else { box(c, 0, 0, w, h, 0, on ?? C.ink); c.strokeStyle = color ?? C.paper; c.lineWidth = 5; c.strokeRect(-w / 2, -h / 2, w, h); c.fillStyle = color ?? C.paper; c.fillText(text, 0, 0); }
  });
}
export function shadow(c, blur = 24, y = 10, color = 'rgb(0 0 0 / .45)') { c.shadowColor = color; c.shadowBlur = blur; c.shadowOffsetY = y; }
export function noShadow(c) { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; }

/** Person from the front. phones: 0 (off, above) to 1 (on). mood: -1 wincing, 1 calm. talk: 0 to 1 mouth opening. */
export function person(c, x, y, s, { phones = 1, mood = 1, talk = 0, shirt = C.sky, tilt = 0, cup = C.sun } = {}) {
  at(c, x, y, s, 0, () => {
    blob(c, shirt, () => { c.moveTo(-330, 1500); c.lineTo(-330, 620); c.bezierCurveTo(-330, 370, -190, 330, -80, 310); c.lineTo(80, 310); c.bezierCurveTo(190, 330, 330, 370, 330, 620); c.lineTo(330, 1500); });
    box(c, 0, 270, 130, 200, 50, '#b06c47');
    c.rotate(tilt);
    blob(c, C.hair, () => c.ellipse(0, -60, 232, 250, 0, 0, 7));
    disc(c, -196, 20, 44, C.skin); disc(c, 196, 20, 44, C.skin);
    blob(c, C.skin, () => c.roundRect(-190, -170, 380, 420, [150, 150, 180, 180]));
    blob(c, C.hair, () => { c.moveTo(-200, -60); c.bezierCurveTo(-205, -290, 205, -290, 200, -60); c.bezierCurveTo(150, -150, 40, -170, -40, -165); c.bezierCurveTo(-120, -160, -170, -130, -200, -60); });
    c.strokeStyle = C.ink; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 15;
    for (const k of [-1, 1]) {
      c.beginPath();
      if (mood < 0) { c.moveTo(k * 115, -5); c.lineTo(k * 62, 22); c.lineTo(k * 115, 49); }
      else { c.arc(k * 88, 10, 32, 0.25, Math.PI - 0.25); }
      c.stroke();
      c.beginPath(); c.moveTo(k * 125, -62 + (mood < 0 ? -10 : 0)); c.lineTo(k * 55, -62 + (mood < 0 ? 22 : -6)); c.stroke();
    }
    if (talk > 0.05) blob(c, C.ink, () => c.ellipse(0, 150, 52, 8 + 44 * talk, 0, 0, 7));
    else { c.beginPath(); if (mood < 0) { c.moveTo(-60, 155); c.lineTo(-30, 135); c.lineTo(0, 155); c.lineTo(30, 135); c.lineTo(60, 155); } else c.arc(0, 105, 62, 0.45, Math.PI - 0.45); c.stroke(); }
    if (phones > 0) {
      c.translate(0, -760 * (1 - phones));
      c.strokeStyle = cup; c.lineWidth = 46; c.beginPath(); c.arc(0, -40, 252, Math.PI + 0.05, -0.05); c.stroke();
      for (const k of [-1, 1]) { box(c, k * 222, 25, 78, 200, 38, C.ink); box(c, k * 262, 25, 74, 226, 36, cup); }
    }
  });
}

/** Passenger jet seen from the side, nose to the right. */
export function plane(c, x, y, s, rot = 0) {
  at(c, x, y, s, rot, () => {
    blob(c, C.sky, () => { c.moveTo(-370, -30); c.lineTo(-440, -190); c.lineTo(-350, -190); c.lineTo(-220, -40); });
    blob(c, C.paper, () => { c.moveTo(-420, -40); c.bezierCurveTo(-300, -85, 250, -85, 340, -60); c.bezierCurveTo(430, -35, 450, 10, 420, 30); c.bezierCurveTo(360, 70, -200, 80, -420, -40); });
    for (let i = 0; i < 9; i++) box(c, -230 + i * 58, -26, 28, 36, 13, C.ink);
    blob(c, C.ink, () => { c.moveTo(338, -44); c.lineTo(395, -20); c.lineTo(340, -14); });
    box(c, 10, 105, 170, 76, 34, C.ink); box(c, 78, 105, 34, 84, 16, C.sun);
    blob(c, C.sky, () => { c.moveTo(110, 20); c.lineTo(-20, 20); c.lineTo(-210, 165); c.lineTo(-130, 165); });
  });
}

/** One ear cup in close-up, cushion on the right. */
export function earcup(c, x, y, s) {
  at(c, x, y, s, 0, () => {
    c.strokeStyle = '#d9971a'; c.lineWidth = 80; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, -330); c.quadraticCurveTo(50, -560, 330, -700); c.stroke();
    box(c, 190, 0, 200, 660, 95, C.ink);
    blob(c, C.sun, () => c.roundRect(-190, -370, 330, 740, [165, 70, 70, 165]));
    blob(c, '#d9971a', () => c.roundRect(-110, -280, 170, 560, 85));
  });
}

let tiles;
export function grain(c, n) {
  if (!tiles) {
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    tiles = Array.from({ length: 4 }, () => {
      const k = new OffscreenCanvas(270, 270), x = k.getContext('2d'), d = x.createImageData(270, 270);
      for (let i = 0; i < d.data.length; i += 4) { const v = r() > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 16; }
      x.putImageData(d, 0, 0); return k;
    });
  }
  c.save(); c.globalAlpha = Math.min(1, T.grain); c.scale(2, 2); c.fillStyle = c.createPattern(tiles[n % 4], 'repeat'); c.fillRect(0, 0, W, H); c.restore();
}

/** Loads a picture from the video's assets folder. Use inside preload(). */
export async function image(url) { const i = new Image(); i.src = url; await i.decode().catch(() => { throw new Error(`Could not load the picture ${url}`); }); return i; }
const waiting = new Set(), frames = new Map();
/** Loads whatever clip frames the last drawing still needed. True means: draw again. */
export async function settle() {
  if (!waiting.size) return false;
  const need = [...waiting]; waiting.clear();
  await Promise.all(need.map(async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`Missing clip frame ${u}`); frames.set(u, await createImageBitmap(await r.blob())); }));
  for (const k of [...frames.keys()].slice(0, Math.max(0, frames.size - 12))) { frames.get(k).close(); frames.delete(k); }
  return true;
}
/** A video clip from the assets folder, without its sound. Use inside preload(). Draw it with picture(c, clip.at(t), ...): at() gives the frame for that second, and it loops. */
export async function clip(url) {
  const base = url.replace('/video/', '/video/.cache/clips/'), r = await fetch(`${base}/info.json`); if (!r.ok) throw new Error(`Could not load the clip ${url}`);
  const { count, width, height } = await r.json();
  return { width, height, duration: count / 30, at(t, from = 0) { const u = `${base}/${String((Math.max(0, Math.floor((t + from) * 30)) % count) + 1).padStart(5, '0')}.jpg`; if (frames.has(u)) return frames.get(u); waiting.add(u); return new OffscreenCanvas(width, height); } };
}
/** Picture that fills the whole screen and moves slowly, darker at the bottom for the captions. from and to: { zoom, x, y }, with x and y from -1 to 1. */
export function backdrop(c, img, p, { from = { zoom: 1.05 }, to = { zoom: 1.2 }, dark = 0.55 } = {}) {
  const z = lerp(from.zoom ?? 1.1, to.zoom ?? 1.1, p), k = Math.max(W / img.width, H / img.height) * z, w = img.width * k, h = img.height * k;
  const x = lerp(from.x ?? 0, to.x ?? 0, p), y = lerp(from.y ?? 0, to.y ?? 0, p);
  c.save(); if (T.name === 'dossier') c.filter = 'saturate(.7) contrast(1.05) sepia(.15)'; const tone = { blueprint: 'grayscale(1)', chalk: 'grayscale(1) contrast(1.1) brightness(.85)', neon: 'saturate(1.35) contrast(1.1) brightness(.8)', comic: 'saturate(1.5) contrast(1.25)', retro: 'sepia(.45) saturate(1.1)' }[T.name]; if (tone) c.filter = tone;
  c.drawImage(img, W / 2 - w / 2 - (x * (w - W)) / 2, H / 2 - h / 2 - (y * (h - H)) / 2, w, h); c.restore();
  if (T.name === 'blueprint') { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#4f86e8'; c.fillRect(0, 0, W, H); c.restore(); }
  const g = c.createLinearGradient(0, 0, 0, H); for (const [s, a] of [[0, 0.5], [0.2, 0.05], [0.5, 0.05], [0.78, 1], [1, 1.2]]) g.addColorStop(s, `rgb(5 10 18 / ${Math.min(1, a * dark)})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
/** Picture cropped to fill a rounded frame. */
export function photo(c, img, x, y, w, h, r = 40, rot = 0) {
  at(c, x, y, 1, rot, () => { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.clip(); const k = Math.max(w / img.width, h / img.height); c.drawImage(img, -img.width * k / 2, -img.height * k / 2, img.width * k, img.height * k); });
}

/** A picture shown the way the style does it: paper card, wide print, taped photo or blue print. show: 0 to 1. natural keeps its true colours, for a product or a logo. */
export function picture(c, img, x, y, w, h, { show = 1, rot, label, zoom = 1, natural = false } = {}) {
  if (show <= 0) return;
  const s = T.name, turn = rot ?? { cut: -0.02, atlas: 0, dossier: -0.035, blueprint: 0, chalk: -0.01, neon: 0, comic: -0.025, retro: 0, studio: 0 }[s], pad = { cut: 22, atlas: 10, dossier: 26, blueprint: 0, chalk: 12, neon: 0, comic: 10, retro: 24, studio: 0 }[s], foot = label ? 84 : pad;
  c.save(); c.globalAlpha *= s === 'dossier' || s === 'cut' ? clamp(show * 3) : clamp(show);
  const p = s === 'dossier' ? 1.25 - 0.25 * show : s === 'cut' ? show : 0.94 + 0.06 * show;
  at(c, x, y, p, turn * show, () => {
    if (s === 'comic') box(c, 16, 18 + (foot - pad) / 2, w + pad * 2 + 16, h + pad + foot + 16, 6, C.ink), box(c, 0, (foot - pad) / 2, w + pad * 2 + 16, h + pad + foot + 16, 6, C.ink);
    if (pad) { shadow(c, s === 'comic' ? 0 : 40, s === 'comic' ? 0 : 18); box(c, 0, (foot - pad) / 2, w + pad * 2, h + pad + foot, s === 'cut' ? 46 : 3, C.paper); noShadow(c); }
    c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, s === 'cut' ? 30 : 0); c.clip();
    const k = Math.max(w / img.width, h / img.height) * zoom;
    if (s === 'blueprint' && !natural) c.filter = 'grayscale(1) contrast(1.2)';
    if (s === 'dossier' && !natural) c.filter = 'saturate(.75) contrast(1.05)';
    if (!natural && { neon: 1, comic: 1, retro: 1 }[s]) c.filter = { neon: 'saturate(1.3) contrast(1.1)', comic: 'saturate(1.5) contrast(1.25)', retro: 'sepia(.4) saturate(1.1)' }[s];
    c.drawImage(img, -img.width * k / 2, -img.height * k / 2, img.width * k, img.height * k); c.filter = 'none';
    if (s === 'blueprint' && !natural) { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#6fa8ff'; c.fillRect(-w / 2, -h / 2, w, h); }
    c.restore();
    if (s === 'blueprint') { c.strokeStyle = C.paper; c.lineWidth = 6; c.strokeRect(-w / 2, -h / 2, w, h); }
    if (s === 'neon') glow(c, C.sky, () => { c.lineWidth = 7; c.strokeRect(-w / 2, -h / 2, w, h); });
    if (label) { let z = 48; do c.font = font(z--); while (c.measureText(label).width > w && z > 20); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = s === 'blueprint' || s === 'neon' ? C.paper : C.ink; c.fillText(label, 0, h / 2 + 46); }
    if (s === 'dossier') tape(c, 0, -h / 2 - pad, 210, 0.05);
  });
  c.restore();
}

/** Colour pictogram, such as await art('ship'). Find names with find.mjs. Use inside preload(). */
export const art = (name) => image(`/art/icon/${name}.svg`);
/** Flag by country code, such as await flag('IN'). Use inside preload(). */
export const flag = (code) => image(`/art/flag/${code.toLowerCase()}.svg`);
/** Draws a pictogram or flag. show: 0 to 1. */
export function stick(c, img, x, y, size, { rot = 0, show = 1, lift = 1 } = {}) {
  if (show <= 0) return;
  const h = (size * img.height) / img.width;
  at(c, x, y, show, rot, () => { if (lift) shadow(c, 26 * lift, 12 * lift, 'rgb(0 0 0 / .35)'); c.drawImage(img, -size / 2, -h / 2, size, h); });
}
/** Round flag with a pale rim, for maps and lists. */
export function badge(c, img, x, y, r, show = 1) {
  if (show <= 0) return;
  at(c, x, y, show, 0, () => { shadow(c); disc(c, 0, 0, r + r * 0.12, C.paper); noShadow(c); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); const k = (r * 2) / img.height; c.drawImage(img, -img.width * k / 2, -r, img.width * k, r * 2); });
}

// Desk pieces, made for dossier ------------------------------------------------------------
export function tape(c, x, y, w = 200, rot = 0) { at(c, x, y, 1, rot, () => { c.fillStyle = 'rgb(240 225 170 / .78)'; c.beginPath(); c.moveTo(-w / 2, -30); for (let i = 0; i <= 6; i++) c.lineTo(-w / 2 + (i % 2) * 9, -30 + i * 10); for (let i = 6; i >= 0; i--) c.lineTo(w / 2 - (i % 2) * 9, -30 + i * 10); c.fill(); }); }
/** Sheet of paper. fn draws on it, with 0,0 at its middle. */
export function sheet(c, x, y, w, h, { rot = 0, show = 1, color = C.paper, lines = false } = {}, fn = () => {}) {
  if (show <= 0) return;
  at(c, x, y + (1 - show) * 1500, 1, rot + (1 - show) * 0.25, () => {
    shadow(c, 46, 20); box(c, 0, 0, w, h, 4, color); noShadow(c);
    if (lines) { c.strokeStyle = 'rgb(60 90 140 / .22)'; c.lineWidth = 3; for (let v = -h / 2 + 130; v < h / 2 - 30; v += 74) { c.beginPath(); c.moveTo(-w / 2 + 30, v); c.lineTo(w / 2 - 30, v); c.stroke(); } }
    fn();
  });
}
/** Text that types itself. y is the first line. */
export function typed(c, text, x, y, show, { size = 58, color = C.ink, align = 'left', lead = 1.35, face } = {}) {
  c.font = font(size, face); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color;
  part(text, clamp(show)).split('\n').forEach((l, i) => c.fillText(l, x, y + i * size * lead));
}
/** Hand-drawn ring around something. */
export function ring(c, x, y, rx, ry, show, { color = C.tomato, width = 13 } = {}) {
  if (show <= 0) return;
  c.save(); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i <= 90 * clamp(show); i++) { const a = -2.3 + (i / 90) * 7.1, k = 1 + 0.05 * Math.sin(a * 1.7) + i / 1400; c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); }
  c.stroke(); c.restore();
}
/** Marker stroke under a word. */
export function underline(c, x, y, w, show, { color = C.tomato, width = 13 } = {}) { curve(c, x - w / 2, x - w / 2 + w * clamp(show), (v) => y + Math.sin((v - x) / 55) * 5 - (v - x) * 0.02, { color, width }); }
/** Rubber stamp. */
export function stamp(c, text, x, y, { size = 110, color = C.tomato, rot = -0.14, show = 1 } = {}) {
  if (show <= 0) return;
  c.save(); c.globalAlpha *= clamp(show * 2) * 0.88; if (T.name === 'dossier') c.globalCompositeOperation = 'multiply';
  at(c, x, y, 1.7 - 0.7 * show, rot, () => { c.font = font(size, 'Map'); c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width + size * 0.7; c.strokeStyle = c.fillStyle = color; c.lineWidth = size * 0.09; c.beginPath(); c.roundRect(-w / 2, -size * 0.78, w, size * 1.56, 14); c.stroke(); c.fillText(text, 0, size * 0.04); });
  c.restore();
}
/** Red string between two pins. */
export function string(c, [x0, y0], [x1, y1], show, color = C.tomato) {
  if (show <= 0) return; const p = clamp(show), x = lerp(x0, x1, p), y = lerp(y0, y1, p);
  c.save(); shadow(c, 8, 8); c.strokeStyle = color; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 + 34 * p, x, y); c.stroke();
  for (const [a, b] of p === 1 ? [[x0, y0], [x1, y1]] : [[x0, y0]]) disc(c, a, b, 17, color); c.restore();
}

// Lines that draw themselves, made for blueprint -------------------------------------------
/** Outline pictogram, such as await outline('rocket'). Find names with find.mjs. Use inside preload(). */
export async function outline(name) {
  const paths = [...(await (await fetch(`/art/line/${name}.svg`)).text()).matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
  if (!paths.length) throw new Error(`There is no outline "${name}". Search with find.mjs.`);
  return paths.map((d) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return { path: new Path2D(d), length: e.getTotalLength() }; });
}
/** Draws an outline, line after line. show: 0 to 1. */
export function sketch(c, lines, x, y, size, { show = 1, color = C.paper, width = 9, rot = 0 } = {}) {
  if (show <= 0) return;
  const k = size / 24, all = lines.reduce((s, l) => s + l.length, 0); let left = all * clamp(show);
  at(c, x, y, k, rot, () => { c.translate(-12, -12); c.strokeStyle = color; c.lineWidth = width / k; c.lineCap = c.lineJoin = 'round'; for (const l of lines) { if (left <= 0) break; c.setLineDash([Math.min(left, l.length + 1), 999]); c.stroke(l.path); left -= l.length; } c.setLineDash([]); });
}
/** Line from a point on a drawing to a short note. */
export function callout(c, x0, y0, x1, y1, text, show, { size = 50, color = C.paper } = {}) {
  if (show <= 0) return; const p = clamp(show * 1.6), q = clamp(show * 2.2 - 1), dir = Math.sign(x1 - x0) || 1;
  c.save(); c.strokeStyle = c.fillStyle = color; c.lineWidth = 5; disc(c, x0, y0, 12 * p, color); c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); if (p === 1) c.lineTo(x1 + dir * 50, y1); c.stroke();
  c.font = font(size); c.textBaseline = 'bottom'; c.textAlign = dir > 0 ? 'left' : 'right'; c.fillText(part(text, q), x1, y1 - 10); c.restore();
}
/** Counts up to a number while it appears. */
export const count = (to, show, digits = 0) => (to * clamp(show)).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
