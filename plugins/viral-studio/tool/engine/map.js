// Real maps: a globe that flies between places, lights up countries and draws routes.
// Load it once in preload() with `await loadMap()`, then draw with `map(c, view)` in any scene.
import { geoOrthographic, geoPath, geoGraticule10, geoInterpolate, geoCentroid, geoDistance, geoArea, feature, mesh } from './vendor/geo.js';
import { W, H, C, T, clamp, lerp, ease, go, font, disc, box, badge, shadow, noShadow, at } from './kit.js';

const CX = W / 2, CY = 760, R = 500; // middle of the map, and its radius at zoom 1
let countries, near, far, lakes, cities, relief; // near has fine coastlines, far is lighter and used when much of the globe shows

/** borders: 'india' shows India's outline as the Government of India does. 'world' shows the lines of control on the ground. */
export async function loadMap({ borders: view = window.timeline?.borders ?? 'india' } = {}) {
  if (countries) return;
  const get = async (f) => (await fetch(new URL(`data/${f}.json`, import.meta.url))).json();
  if (!['india', 'world'].includes(view)) throw new Error('borders is "india" or "world"');
  const [w, f, l, k, img] = await Promise.all([get('world'), get('world-far'), get('lakes'), get('cities'), fetch(new URL('data/relief.jpg', import.meta.url)).then((r) => r.blob()).then(createImageBitmap)]);
  const unpack = (w) => {
    let shapes = w.objects.world.geometries;
    if (view === 'india') { const own = w.objects.india.geometries, gone = new Set([...own.map((g) => g.id), 'KAS']); shapes = [...shapes.filter((g) => !gone.has(g.id)), ...own]; }
    const all = { type: 'GeometryCollection', geometries: shapes }, land = feature(w, all);
    return { land, borders: mesh(w, all, (a, b) => a !== b), byId: new Map(land.features.map((x) => [x.id, x])) };
  };
  near = unpack(w); far = unpack(f); countries = near.byId;
  lakes = feature(l, Object.values(l.objects)[0]); cities = k;
  const o = new OffscreenCanvas(img.width, img.height), x = o.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, img.width, img.height).data; relief = { w: img.width, h: img.height, v: new Uint8Array(img.width * img.height) };
  for (let i = 0; i < relief.v.length; i++) relief.v[i] = d[i * 4];
}

const main = new Map();
/** Middle of a country's largest part. */
function middle(f) {
  if (!main.has(f.id)) {
    const parts = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    const big = parts.map((p) => ({ type: 'Polygon', coordinates: p })).sort((a, b) => geoArea(b) - geoArea(a))[0];
    main.set(f.id, geoCentroid(big));
  }
  return main.get(f.id);
}
/** [longitude, latitude] of a city ('Kampala' or 'Paris, FR'), a country code ('IN'), or a pair you already have. */
export function where(x) {
  if (Array.isArray(x)) return x;
  if (countries.has(x)) return middle(countries.get(x));
  const [name, code] = x.split(/,\s*/), c = cities.find((k) => k[0].toLowerCase() === name.toLowerCase() && (!code || k[1] === code));
  if (!c) throw new Error(`The map does not know "${x}". Use a country code, a larger city, or [longitude, latitude].`);
  return [c[2], c[3]];
}

const rad = Math.PI / 180;
/** Camera that moves between views. stops: [[second, { to, zoom }], ...], each the moment the camera arrives. `move` is the flight time. */
export function fly(t, stops, move = 1.3) {
  const v = stops.map(([s, k]) => ({ s, to: where(k.to), zoom: k.zoom ?? 1 }));
  let cam = v[0];
  for (let i = 1; i < v.length; i++) {
    const b = v[i], d = Math.min(move, b.s - v[i - 1].s), p = clamp((t - (b.s - d)) / d); if (p <= 0) break;
    const q = ease.inOut(p), far = geoDistance(v[i - 1].to, b.to), low = Math.min(v[i - 1].zoom, b.zoom);
    // On a long way it pulls back first, so the viewer keeps their bearings.
    const dip = Math.max(0, Math.log(low / clamp(1.1 / Math.max(far, 0.05), 0.9, low)));
    cam = { to: geoInterpolate(v[i - 1].to, b.to)(q), zoom: Math.exp(lerp(Math.log(v[i - 1].zoom), Math.log(b.zoom), q) - dip * Math.sin(Math.PI * q) ** 2) };
  }
  // A slow push in keeps a still map alive.
  return { ...cam, zoom: cam.zoom * (1 + 0.012 * t) };
}

function shade(c, [lon0, lat0], r) {
  const s = 4, w = W / s, h = H / s, k = new OffscreenCanvas(w, h), x = k.getContext('2d'), out = x.createImageData(w, h), d = out.data;
  const sin0 = Math.sin(lat0 * rad), cos0 = Math.cos(lat0 * rad), { v, w: rw, h: rh } = relief;
  for (let j = 0, i = 0; j < h; j++) for (let n = 0; n < w; n++, i += 4) {
    const px = (n * s - CX) / r, py = -(j * s - CY) / r, q = px * px + py * py; if (q >= 1) continue;
    const z = Math.sqrt(1 - q), lat = Math.asin(py * cos0 + z * sin0), lon = lon0 * rad + Math.atan2(px, z * cos0 - py * sin0);
    const u = ((((lon / rad + 180) / 360) % 1) + 1) % 1 * rw - 0.5, y = clamp((90 - lat / rad) / 180) * rh - 0.5;
    const x0 = Math.floor(u), y0 = clamp(Math.floor(y), 0, rh - 2), fx = u - x0, fy = clamp(y - y0), a = (x0 + rw) % rw, b = (a + 1) % rw;
    const g = lerp(lerp(v[y0 * rw + a], v[y0 * rw + b], fx), lerp(v[(y0 + 1) * rw + a], v[(y0 + 1) * rw + b], fx), fy) - 150;
    d[i] = d[i + 1] = d[i + 2] = g > 0 ? 255 : 20; d[i + 3] = clamp((Math.abs(g) - 5) * 1.6, 0, 150);
  }
  x.putImageData(out, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(k, 0, 0, W, H);
}

let small;
/** Shallow water along the coasts, drawn small and enlarged so that it is soft and quick. */
function glow(c, proj) {
  small ??= new OffscreenCanvas(W / 6, H / 6); const k = small.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, W, H); k.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0);
  k.strokeStyle = '#7fc4d8'; k.lineJoin = 'round'; k.beginPath(); geoPath(proj, k)(far.land);
  for (const [w, a] of [[40, 0.1], [22, 0.12], [9, 0.2]]) { k.lineWidth = w; k.globalAlpha = a; k.stroke(); }
  k.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.drawImage(small, 0, 0, W, H);
}
let kept, keptKey;
/**
 * Draws the map and returns a function that gives the place of a point on screen: m('Paris') is [x, y, seen].
 * view: { to, zoom } or what fly() returns. zoom 1 shows the whole globe, 4 a continent, 12 a country, 40 a small area.
 * paint: { UG: C.tomato, TZ: [C.sky, 0.5] } lights up countries, with how far they are lit (0 to 1).
 */
export function map(c, view, { paint = {}, dim = 0 } = {}) {
  if (!countries) throw new Error('Call `await loadMap()` in preload() first.');
  const M = T.map, to = where(view.to), r = R * (view.zoom ?? 1);
  const proj = geoOrthographic().rotate([-to[0], -to[1]]).translate([CX, CY]).scale(r).clipAngle(90).clipExtent([[-60, -60], [W + 60, H + 60]]).precision(0.6);
  const { land, borders, byId } = r > 1700 ? near : far, key = JSON.stringify([T.name, to, r]);
  if (key !== keptKey) {
    kept ??= new OffscreenCanvas(W, H); keptKey = key;
    const k = kept.getContext('2d'), path = geoPath(proj, k), draw = (g) => { k.beginPath(); path(g); };
    k.fillStyle = M.space; k.fillRect(0, 0, W, H);
    if (r < 1150) { // the globe's edge is in the picture: give it air and depth
      const g = k.createRadialGradient(CX, CY, r * 0.97, CX, CY, r * 1.22); g.addColorStop(0, M.ocean); g.addColorStop(1, 'rgb(0 0 0 / 0)');
      k.globalAlpha = T.name === 'cut' ? 0 : 0.55; k.fillStyle = g; k.beginPath(); k.arc(CX, CY, r * 1.22, 0, 7); k.fill(); k.globalAlpha = 1;
    }
    const sea = k.createRadialGradient(CX - r * 0.3, CY - r * 0.35, 0, CX, CY, Math.min(r, 1500)); sea.addColorStop(0, M.ocean); sea.addColorStop(1, M.deep);
    k.fillStyle = sea; k.beginPath(); k.arc(CX, CY, r, 0, 7); k.fill();
    k.strokeStyle = M.line; k.globalAlpha = 0.18; k.lineWidth = 1.5; draw(geoGraticule10()); k.stroke(); k.globalAlpha = 1;
    k.save(); k.lineJoin = 'round';
    if (T.name === 'atlas') { glow(k, proj); }
    draw(land); k.fillStyle = M.land; k.fill();
    if (M.relief) { k.globalAlpha = M.relief * clamp(1.25 - r / 14000, 0.3, 1); shade(k, to, r); k.globalAlpha = 1; }
    k.restore();
    draw(lakes); k.fillStyle = M.deep; k.globalAlpha = 0.85; k.fill(); k.globalAlpha = 1;
    k.strokeStyle = M.line; k.lineJoin = 'round'; k.lineWidth = T.name === 'cut' ? 5 : 3; k.globalAlpha = T.name === 'cut' ? 0.9 : 0.75; draw(borders); k.stroke(); k.globalAlpha = 1;
    if (T.name === 'dossier' || T.name === 'blueprint') { k.lineWidth = 3; draw(land); k.stroke(); }
  }
  c.drawImage(kept, 0, 0);
  if (dim) { c.fillStyle = M.space; c.globalAlpha = dim; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  const path = geoPath(proj, c);
  for (const [id, v] of Object.entries(paint)) {
    const f = byId.get(id); if (!f) throw new Error(`The map has no country "${id}".`);
    const [color, p] = Array.isArray(v) ? v : [v, 1]; if (p <= 0) continue;
    const [[x0, y0], [x1, y1]] = path.bounds(f); if (!Number.isFinite(x0)) continue;
    const m = proj(middle(f)) ?? [(x0 + x1) / 2, (y0 + y1) / 2], reach = Math.hypot(Math.max(m[0] - x0, x1 - m[0]), Math.max(m[1] - y0, y1 - m[1])) + 40;
    c.save();
    // The colour spreads out from the middle of the country.
    if (p < 1) { c.beginPath(); c.arc(m[0], m[1], reach * ease.out(p), 0, 7); c.clip(); }
    c.beginPath(); path(f); c.lineJoin = 'round';
    if (T.name !== 'blueprint') shadow(c, 30, 12, 'rgb(0 0 0 / .5)');
    // Keep the mountains visible under the colour.
    c.fillStyle = color; c.globalAlpha = T.name === 'cut' ? 1 : 0.86; c.fill(); noShadow(c); c.globalAlpha = 1;
    c.lineWidth = T.name === 'atlas' ? 7 : 6; c.strokeStyle = T.name === 'dossier' ? C.ink : C.paper; c.stroke();
    c.restore();
  }
  if (T.name !== 'cut') { const g = c.createLinearGradient(0, 0, 0, H); for (const [s, a] of [[0, 0.45], [0.16, 0], [0.6, 0], [0.8, 0.5], [1, 0.75]]) g.addColorStop(s, `rgb(${T.name === 'dossier' ? '70 45 15' : '3 12 22'} / ${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  return (x) => { const p = where(x), s = proj(p) ?? [CX, CY]; return [s[0], s[1], geoDistance(p, to) < Math.PI / 2]; };
}

/** Name on the map, in the map's own lettering. dx and dy move it in pixels. */
export function name(c, m, x, text, show = 1, { size = 62, color = T.map.text, halo = T.map.halo, dx = 0, dy = 0 } = {}) {
  const [px, py, seen] = m(x); if (!seen || show <= 0) return;
  c.save(); c.globalAlpha = clamp(show); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = `${Math.round(size * (T.upper ? 0.1 : 0))}px`; c.lineJoin = 'round';
  if (T.upper) text = text.toUpperCase();
  if (halo) { c.strokeStyle = halo; c.lineWidth = size * 0.2; c.strokeText(text, px + dx, py + dy); }
  c.fillStyle = color; c.fillText(text, px + dx, py + dy); c.restore();
}
/** Pin with a label, dropped on a place. image: a flag or pictogram for its head. */
export function pin(c, m, x, show, { label, color = C.tomato, image, size = 1, dx = 0, dy = 48 } = {}) {
  const [px, py, seen] = m(x); if (!seen || show <= 0) return;
  const p = ease.back(clamp(show));
  if (show >= 1 || p > 0.8) { c.save(); c.strokeStyle = color; c.globalAlpha = 0.4; c.lineWidth = 6; c.beginPath(); c.ellipse(px, py, 34 * size, 15 * size, 0, 0, 7); c.stroke(); c.restore(); }
  at(c, px, py - (1 - p) * 220, size, 0, () => {
    c.globalAlpha = clamp(show * 3); shadow(c, 18, 10); c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-14, -44, -62, -66, -62, -118); c.arc(0, -118, 62, Math.PI, 0); c.bezierCurveTo(62, -66, 14, -44, 0, 0); c.fill(); noShadow(c);
    if (image) badge(c, image, 0, -118, 44); else disc(c, 0, -118, 25, C.paper);
  });
  if (label) name(c, m, x, label, clamp(show * 2 - 1), { size: 52 * size, dx, dy: dy * size, color: C.paper, halo: C.ink });
}
/** Thick arrow that grows from one place to another. bend: how much it curves, minus for the other side. */
export function route(c, m, from, to, show, { color = C.tomato, bend = 0.22, width = 26, head = true, dash = null, stop = 1 } = {}) {
  if (show <= 0) return; const a = m(from), b = m(to); if (!a[2] || !b[2]) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], q = [(a[0] + b[0]) / 2 + dy * bend, (a[1] + b[1]) / 2 - dx * bend], P = (u) => [0, 1].map((i) => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * q[i] + u * u * b[i]);
  line(c, P, Math.hypot(dx, dy) * 1.05, clamp(show) * stop, { color, width, head, dash });
}
/** The same line through several places, such as a trade route: trail(c, m, ['Tehran', 'Baghdad', 'Beirut'], show). Returns a function: where(0 to 1) is the [x, y] that far along, for a ship or lorry. */
export function trail(c, m, places, show, { color = C.tomato, width = 20, head = true, dash = null } = {}) {
  const pts = places.map((x) => m(x)), far = pts.map((q, i) => (i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0)), all = far.reduce((x, y) => x + y);
  const P = (u) => { let d = u * all, i = 1; while (i < pts.length - 1 && d > far[i]) d -= far[i++]; const p = d / (far[i] || 1); return [lerp(pts[i - 1][0], pts[i][0], p), lerp(pts[i - 1][1], pts[i][1], p)]; };
  if (show > 0 && pts.some((q) => q[2])) line(c, P, all, clamp(show), { color, width, head, dash });
  return P;
}
function line(c, P, len, e, { color, width, head, dash }) {
  if (e <= 0) return;
  const tip = P(e), back = P(Math.max(0, e - 0.02)), ang = Math.atan2(tip[1] - back[1], tip[0] - back[0]), z = width * 1.9, end = head ? Math.max(0, e - (z * 0.8) / len) : e;
  for (const [w, col] of [[width + 14, C.paper], [width, color]]) {
    c.save(); if (col === C.paper) shadow(c, 20, 12); c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath(); for (let i = 0; i <= 120; i++) c.lineTo(...P((i / 120) * end)); c.stroke(); c.setLineDash([]);
    if (head) { const g = (w - width) / 2; c.translate(...tip); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.lineTo(-z, -z * 0.72); c.lineTo(-z, z * 0.72); c.closePath(); c.fill(); if (g) { c.lineWidth = g * 2; c.stroke(); } }
    c.restore();
  }
}
