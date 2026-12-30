// Product shots made from the person's real photos. Nothing here redraws or changes the product itself.
import { W, H, P, C, T, clamp, lerp, ease, at, shadow, noShadow, box, font, disc } from './kit.js';

/** Cuts a product out of a plain background (white, grey or one colour), and trims the empty edge. Use inside preload(). A picture that is transparent already is only trimmed. Look at the result. If a pale part went missing, name it in keep: [[x0, y0, x1, y1], ...], boxes from 0 to 1 across the photo. For a busy background, use picture() instead. */
export function cutout(img, { tolerance = 14, keep = [] } = {}) {
  const k = Math.min(1, 1600 / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k), o = new OffscreenCanvas(w, h), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h), d = im.data, clear = [0, w - 1, (h - 1) * w, h * w - 1].some((i) => d[i * 4 + 3] < 200);
  if (!clear) { // spread inwards from the edges of the photo, and stop at every outline, so that a white cap on a white wall stays
    const n = w * h, back = new Uint8Array(n), wall = new Uint8Array(n), todo = [], grey = new Float32Array(n);
    for (let i = 0; i < n; i++) grey[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    const R = 2; for (let j = R; j < h - R; j++) for (let i = R; i < w - R; i++) { const q = j * w + i; if (Math.abs(grey[q + R] - grey[q - R]) + Math.abs(grey[q + R * w] - grey[q - R * w]) > tolerance) wall[q] = 1; }
    // Where the product is as pale as the wall, the outline has gaps. Thicken it until they close, spread, then take the thickness off again.
    const thick = Math.round(Math.max(w, h) * 0.011), wide = (m, r) => { const o = new Uint8Array(n), row = new Uint8Array(n); for (let j = 0; j < h; j++) { let last = -1e9; for (let i = 0; i < w; i++) { if (m[j * w + i]) last = i; if (i - last <= r) row[j * w + i] = 1; } last = 1e9; for (let i = w - 1; i >= 0; i--) { if (m[j * w + i]) last = i; if (last - i <= r) row[j * w + i] = 1; } } for (let i = 0; i < w; i++) { let last = -1e9; for (let j = 0; j < h; j++) { if (row[j * w + i]) last = j; if (j - last <= r) o[j * w + i] = 1; } last = 1e9; for (let j = h - 1; j >= 0; j--) { if (row[j * w + i]) last = j; if (last - j <= r) o[j * w + i] = 1; } } return o; };
    const shut = wide(wall, thick);
    for (const [a, b, e, f] of keep) for (let j = Math.floor(b * h); j < f * h; j++) for (let i = Math.floor(a * w); i < e * w; i++) wall[j * w + i] = 1;
    for (let i = 0; i < w; i++) todo.push(i, (h - 1) * w + i); for (let j = 0; j < h; j++) todo.push(j * w, j * w + w - 1);
    const corner = [0, 1, 2].map((c) => [0, w - 1, (h - 1) * w, h * w - 1].map((i) => d[i * 4 + c]).sort((a, b) => a - b)[1]);
    while (todo.length) { const i = todo.pop(); if (back[i] || shut[i] || Math.abs(d[i * 4] - corner[0]) + Math.abs(d[i * 4 + 1] - corner[1]) + Math.abs(d[i * 4 + 2] - corner[2]) > 130) continue; back[i] = 1; const a = i % w; for (const m of [a ? i - 1 : -1, a < w - 1 ? i + 1 : -1, i - w, i + w]) if (m >= 0 && m < n) todo.push(m); }
    const reach = wide(back, thick); for (let i = 0; i < n; i++) if (reach[i] && !wall[i]) back[i] = 1;
    // The outline itself is about two pixels wide on the outside. Take that off, and soften the edge.
    const grow = (from) => { const to = from.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i; if (!from[q] && (from[q - 1] || from[q + 1] || from[q - w] || from[q + w])) to[q] = 1; } return to; };
    const cut = grow(grow(back)), kept = (i) => keep.some(([a, b, e, f]) => i % w >= a * w && i % w < e * w && i / w >= b * h && i / w < f * h);
    for (let i = 0; i < n; i++) if (cut[i] && !kept(i)) d[i * 4 + 3] = 0; else { const m = (cut[i - 1] ?? 0) + (cut[i + 1] ?? 0) + (cut[i - w] ?? 0) + (cut[i + w] ?? 0); if (m) d[i * 4 + 3] = 255 - m * 55; }
    // Only the largest piece is the product. Specks and the shadow's rim go.
    const seen = new Int32Array(n); let best = 0, most = 0, id = 0;
    for (let s = 0; s < n; s++) { if (seen[s] || !d[s * 4 + 3]) continue; id++; let size = 0; const q = [s]; seen[s] = id; while (q.length) { const i = q.pop(); size++; const a = i % w; for (const m of [a ? i - 1 : -1, a < w - 1 ? i + 1 : -1, i - w, i + w]) if (m >= 0 && m < n && !seen[m] && d[m * 4 + 3]) { seen[m] = id; q.push(m); } } if (size > most) { most = size; best = id; } }
    for (let i = 0; i < n; i++) if (seen[i] !== best) d[i * 4 + 3] = 0;
    x.putImageData(im, 0, 0);
  }
  let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 40) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  if (!clear && (x1 - x0) * (y1 - y0) < w * h * 0.05) throw new Error('The product could not be told apart from its background, because both have the same colour. Use picture() for this photo, name the product in keep, or ask for a photo on a darker background.');
  const r = new OffscreenCanvas(x1 - x0 + 1, y1 - y0 + 1); r.getContext('2d').drawImage(o, -x0, -y0); r.filled = ((x1 - x0) * (y1 - y0)) / (w * h); return r;
}

/** Studio: a soft light on one colour, with a floor. */
export function studio(c, color = T.name === 'neon' ? T.map.land : C.sky, { t = 0, floor = P.y + P.h * 0.36, light = '#ffffff' } = {}) {
  c.fillStyle = color; c.fillRect(0, 0, W, H); const x = P.x + Math.sin(t * 0.5) * 60, g = c.createRadialGradient(x, P.y - 60, 40, x, P.y - 60, Math.max(W, H) * 0.62);
  c.save(); g.addColorStop(0, light); g.addColorStop(1, 'rgb(255 255 255 / 0)'); c.globalAlpha = 0.5; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  const f = c.createLinearGradient(0, floor, 0, H); f.addColorStop(0, 'rgb(0 0 0 / .2)'); f.addColorStop(0.35, 'rgb(0 0 0 / .05)'); f.addColorStop(1, 'rgb(0 0 0 / .3)'); c.fillStyle = f; c.fillRect(0, floor, W, H - floor);
  return floor;
}
/** Round stand. y is where the product's foot goes. */
export function podium(c, x, y, r, color = C.paper) { for (const [k, d] of [[1.18, 74], [1, 0]]) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y + d, r * k, r * k * 0.2, 0, 0, 7); c.rect(x - r * k, y + d, r * k * 2, 74); c.fill(); const g = c.createLinearGradient(x - r * k, 0, x + r * k, 0); g.addColorStop(0, 'rgb(0 0 0 / .3)'); g.addColorStop(0.4, 'rgb(0 0 0 / .03)'); g.addColorStop(1, 'rgb(0 0 0 / .32)'); c.fillStyle = g; c.fillRect(x - r * k, y + d, r * k * 2, 74); c.fillStyle = color; c.beginPath(); c.ellipse(x, y + d, r * k, r * k * 0.2, 0, 0, 7); c.fill(); } }

let glass;
/** The product, standing on y. h is its height. shine: 0 to 1 moves a light across it. mirror: a faint reflection below. The label stays as it is in the photo. */
export function product(c, img, x, y, h, { show = 1, tilt = 0, shine = 0, mirror = 0, lift = 0 } = {}) {
  if (show <= 0) return; const w = (h * img.width) / img.height, p = ease.back(clamp(show));
  c.save(); c.globalAlpha *= clamp(show * 3); c.save(); c.filter = 'blur(18px)'; c.globalAlpha *= 0.42 * (1 - clamp(lift / 400)); c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y + 4, w * 0.5, w * 0.09, 0, 0, 7); c.fill(); c.restore();
  if (mirror) { c.save(); c.globalAlpha *= mirror; c.translate(x, y); c.scale(1, -1); c.drawImage(img, -w / 2, -h, w, h); c.restore(); }
  at(c, x, y - lift + (1 - p) * 120, 0.9 + 0.1 * p, tilt, () => {
    c.drawImage(img, -w / 2, -h, w, h);
    if (shine > 0 && shine < 1) { glass ??= new OffscreenCanvas(1, 1); glass.width = Math.ceil(w); glass.height = Math.ceil(h); const k = glass.getContext('2d'), s = lerp(-w * 0.6, w * 1.6, shine), g = k.createLinearGradient(s - w * 0.22, 0, s + w * 0.22, w * 0.18); g.addColorStop(0, 'rgb(255 255 255 / 0)'); g.addColorStop(0.5, 'rgb(255 255 255 / .5)'); g.addColorStop(1, 'rgb(255 255 255 / 0)'); k.drawImage(img, 0, 0, w, h); k.globalCompositeOperation = 'source-in'; k.fillStyle = g; k.fillRect(0, 0, w, h); c.drawImage(glass, -w / 2, -h, w, h); }
  }); c.restore();
}
/** Part of the product photo, enlarged in a round lens, for a label or a texture. cx and cy: the spot, 0 to 1 across the photo. */
export function lens(c, img, x, y, r, cx, cy, { zoom = 3, show = 1 } = {}) {
  if (show <= 0) return; at(c, x, y, ease.back(clamp(show)), 0, () => { shadow(c, 40, 18); disc(c, 0, 0, r + 12, C.paper); noShadow(c); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); c.fillStyle = '#fff'; c.fillRect(-r, -r, r * 2, r * 2); const k = (r * 2 * zoom) / Math.max(img.width, img.height); c.drawImage(img, -img.width * k * cx, -img.height * k * cy, img.width * k, img.height * k); });
}
/** Things that float around a product. kind: 'bubble', 'drop' or 'dot'. They stay behind it if you draw them first. */
export function float(c, t, { kind = 'bubble', n = 26, color = '#ffffff', x = P.x, y = P.y, spread = P.w * 0.55, rise = 60 } = {}) {
  c.save(); for (let i = 0; i < n; i++) { const a = i * 2.399, d = spread * Math.sqrt((i + 0.5) / n), tall = spread * 1.3, px = x + Math.cos(a) * d + Math.sin(t * 0.9 + i) * 16, py = y + ((((Math.sin(a) * d - t * rise * (0.6 + (i % 5) * 0.18)) % tall) + tall * 1.5) % tall) - tall / 2, r = 9 + ((i * 7) % 5) * 9;
    c.globalAlpha = 0.75; if (kind === 'dot') disc(c, px, py, r * 0.5, color);
    else if (kind === 'drop') { c.fillStyle = color; c.beginPath(); c.moveTo(px, py - r * 1.7); c.bezierCurveTo(px + r * 1.2, py - r * 0.2, px + r, py + r, px, py + r); c.bezierCurveTo(px - r, py + r, px - r * 1.2, py - r * 0.2, px, py - r * 1.7); c.fill(); }
    else { const g = c.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r); g.addColorStop(0, 'rgb(255 255 255 / .75)'); g.addColorStop(0.6, 'rgb(255 255 255 / .12)'); g.addColorStop(1, 'rgb(255 255 255 / .7)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); } }
  c.restore();
}
/** Last card: what to do next. sub: such as a price or a shop, only if the person gave it. */
export function ask(c, text, y, show, { sub = '', color = C.sun, ink = C.ink, x = P.x } = {}) {
  if (show <= 0) return; at(c, x, y, ease.back(clamp(show)), 0, () => { let z = 92; do c.font = font(z--); while (c.measureText(text).width > 760 && z > 40); const w = c.measureText(text).width + 130; shadow(c, 34, 16); box(c, 0, 0, w, 170, T.name === 'cut' ? 85 : 12, color); noShadow(c); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 6); if (sub) { c.font = font(50); shadow(c, 14, 4); c.fillStyle = '#fff'; c.fillText(sub, 0, 142); noShadow(c); } });
}
