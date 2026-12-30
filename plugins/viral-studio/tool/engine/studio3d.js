// A photo studio in 3D for product videos. The front of the pack is the real photo, wrapped on a solid shape,
// so it can turn, shine, throw a shadow and stand in water. The label is never drawn again.
// Units: the pack is 10 high and stands on y = 0. Everything is drawn from the time alone.
import * as X from './vendor/three.js';
import { W, H, clamp } from './kit.js';

let gl, target, pm; const envs = new Map();
function renderer() {
  if (gl) return gl;
  gl = new X.WebGLRenderer({ canvas: new OffscreenCanvas(W, H), antialias: true, alpha: true, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(W, H, false); gl.setClearColor(0, 0); gl.toneMapping = X.NeutralToneMapping; gl.localClippingEnabled = true; gl.shadowMap.enabled = true; gl.shadowMap.type = X.PCFShadowMap;
  return gl;
}
export const color = (c) => new X.Color(c);

/** Light that the shiny parts mirror: soft boxes in a room. boxes: [[x, y, z, width, height, strength, colour]] */
export function room(name, { wall = '#777', boxes }) {
  if (envs.has(name)) return envs.get(name);
  const s = new X.Scene(), m = new X.Mesh(new X.SphereGeometry(50, 24, 16), new X.MeshBasicMaterial({ color: wall, side: X.BackSide })); s.add(m);
  for (const [x, y, z, w, h, k, col = '#fff'] of boxes) { const b = new X.Mesh(new X.PlaneGeometry(w, h), new X.MeshBasicMaterial({ color: new X.Color(col).multiplyScalar(k), side: X.DoubleSide })); b.position.set(x, y, z); b.lookAt(0, 0, 0); s.add(b); }
  pm ??= new X.PMREMGenerator(renderer()); const t = pm.fromScene(s, 0.01).texture; envs.set(name, t); return t;
}
export const ROOM = { wall: '#4a443e', boxes: [[-17, 6, 7, 5, 28, 8], [18, 4, 3, 2.4, 28, 8], [0, 24, 2, 22, 8, 4]] };

/** Clearer edges on the label: more contrast between each letter and what is around it. It changes no shapes. */
function crispen(x, w, h, k) {
  const soft = new OffscreenCanvas(w, h), y = soft.getContext('2d', { willReadFrequently: true }); y.filter = `blur(${Math.max(1.2, h / 620)}px)`; y.drawImage(x.canvas, 0, 0); const a = x.getImageData(0, 0, w, h), b = y.getImageData(0, 0, w, h).data, d = a.data;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 250 || b[i + 3] < 250) continue; for (let c = 0; c < 3; c++) d[i + c] += clamp((d[i + c] - b[i + c]) * k, -46, 46); } x.putImageData(a, 0, 0);
}
/** Where the pack shines: at its sides, and only a little over the label, so that every word stays readable. */
function shineMap(over) { const k = new OffscreenCanvas(256, 4), x = k.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0), v = (n) => { const q = Math.round(n * 255); return `rgb(${q} ${q} ${q})`; }; for (const [at, n] of [[0, 1], [0.1, 1], [0.2, over], [0.8, over], [0.9, 1], [1, 1]]) g.addColorStop(at, v(n)); x.fillStyle = g; x.fillRect(0, 0, 256, 4); return new X.CanvasTexture(k); }

/** The pack as a solid. img: a cut-out photo from straight in front, with a clear background. depth: how thick it is, in parts of its width. square: a number, 2 is an oval from above, 5 nearly a box. glare: how much the lights may cover the label, 0 to 1. crisp: how much its edges are sharpened, 0 for a large, clear photo. */
export function pack(img, { depth = 0.42, square = 2.7, gloss = 0.9, glare = 0.12, crisp = 0.9, rows = 220, sides = 96 } = {}) {
  const w = img.width, h = img.height, k = new OffscreenCanvas(w, h), x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const a = x.getImageData(0, 0, w, h).data, L = [], R = [], s = 10 / h;
  for (let j = 0; j < h; j++) { let l = -1, r = -1; for (let i = 0; i < w; i++) if (a[(j * w + i) * 4 + 3] > 128) { if (l < 0) l = i; r = i; } L.push(l); R.push(r); }
  const first = L.findIndex((v) => v >= 0), last = L.findLastIndex((v) => v >= 0), at = (A, y) => { let n = 0, t = 0; for (let d = -5; d <= 5; d++) { const v = A[Math.round(clamp(y + d, first, last))]; n++; t += v; } return t / n; };
  // Under the clear edge the photo's own edge colour goes on, so no pale rim shows.
  const tex = new OffscreenCanvas(w, h), q = tex.getContext('2d'); for (const d of [24, 12, 6, 3]) for (let i = 0; i < 12; i++) q.drawImage(img, Math.cos(i * 0.5236) * d, Math.sin(i * 0.5236) * d); q.drawImage(img, 0, 0); if (crisp) crispen(q, w, h, crisp);
  const pos = [], uv = [], idx = [], wide = Math.max(...R.map((r, j) => r - L[j])), sup = (v) => Math.sign(v) * Math.abs(v) ** (2 / square);
  for (let j = 0; j <= rows; j++) {
    const v = (1 - Math.cos((j / rows) * Math.PI)) / 2, y = first + v * (last - first), end = j === 0 || j === rows, l = at(L, y), r = at(R, y), half = end ? 0.001 : ((r - l) / 2), mid = (l + r) / 2, body = half / (wide / 2), d = end ? 0.0001 : (wide / 2) * depth * Math.sqrt(Math.max(0, 1 - (1 - body) ** 2)) * Math.min(1, body * 1.02);
    for (let i = 0; i <= sides; i++) {
      const t = (i / sides) * Math.PI * 2, cx = sup(Math.cos(t)), cz = sup(Math.sin(t));
      pos.push((mid + cx * half - w / 2) * s, (last - y) * s, cz * d * s);
      const e = 0.965, u = cz >= 0 ? clamp(cx, -e, e) : Math.sign(cx || 1) * e; uv.push((mid + u * half) / w, 1 - clamp(y, first + 7, last - 7) / h);
    }
  }
  const n = sides + 1; for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const p = j * n + i; idx.push(p, p + 1, p + n, p + 1, p + n + 1, p + n); }
  const g = new X.BufferGeometry(); g.setAttribute('position', new X.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new X.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.computeVertexNormals();
  // one normal along the seam and at the ends
  const N = g.attributes.normal; for (let j = 0; j <= rows; j++) { const p = j * n, e = p + sides, v = new X.Vector3(N.getX(p) + N.getX(e), N.getY(p) + N.getY(e), N.getZ(p) + N.getZ(e)).normalize(); N.setXYZ(p, v.x, v.y, v.z); N.setXYZ(e, v.x, v.y, v.z); }
  for (let i = 0; i <= sides; i++) { N.setXYZ(i, 0, 1, 0); N.setXYZ(rows * n + i, 0, -1, 0); }
  const map = new X.CanvasTexture(tex); map.colorSpace = X.SRGBColorSpace; map.anisotropy = 8; map.generateMipmaps = true; map.minFilter = X.LinearMipmapLinearFilter;
  const m = new X.Mesh(g, new X.MeshPhysicalMaterial({ map, roughness: 0.75, specularIntensity: 0.35, clearcoat: gloss, clearcoatMap: shineMap(glare), clearcoatRoughness: 0.08, envMapIntensity: 0.62, emissive: '#fff', emissiveMap: map, emissiveIntensity: 0.2 })); m.castShadow = true; m.receiveShadow = false;
  const out = new X.Group(); out.add(m); out.userData.body = m; return out;
}

const fbm = (() => { const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }; return (x, y, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * n(x, y); x *= 2.03; y *= 2.03; a /= 2; } return s; }; })();
export { fbm as noise };

/** A slice of citrus fruit. flesh: [middle, edge] colours. Decoration only: never a stand-in for the product. */
export function slice({ r = 2.4, thick = 0.45, flesh = ['#ff7a35', '#c81f1f'], rind = '#f08a1c', pith = '#ffe9cf', parts = 10 } = {}) {
  const z = 768, k = new OffscreenCanvas(z, z), x = k.getContext('2d'), b = new OffscreenCanvas(z, z), y = b.getContext('2d'), im = x.createImageData(z, z), bm = y.createImageData(z, z), A = new X.Color(flesh[0]).getRGB({}, X.SRGBColorSpace), B = new X.Color(flesh[1]).getRGB({}, X.SRGBColorSpace), Pi = new X.Color(pith).getRGB({}, X.SRGBColorSpace), Ri = new X.Color(rind).getRGB({}, X.SRGBColorSpace);
  for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) {
    const u = (i / z) * 2 - 1, v = (j / z) * 2 - 1, d = Math.hypot(u, v), a = Math.atan2(v, u) + fbm(u * 2 + 5, v * 2 + 5, 2) * 0.12, seg = ((a / (Math.PI * 2)) * parts + parts) % 1, wall = Math.min(seg, 1 - seg) * d * (Math.PI * 2 / parts), o = (j * z + i) * 4;
    const cell = fbm(a * 26, d * 5 + Math.floor((a / (Math.PI * 2)) * parts + parts) * 7, 3), fine = fbm(a * 60, d * 9, 2), edge = 0.86 + fbm(a * 3, 3, 2) * 0.02;
    const inside = clamp((wall - 0.012) / 0.022) * clamp((edge - d) / 0.03) * clamp((d - 0.075) / 0.04), mix = clamp(d * 0.75 + (cell - 0.5) * 1.15 + 0.12), lit = 0.8 + fine * 0.55;
    const c = [0, 1, 2].map((q) => { const f = ([A.r, A.g, A.b][q] * (1 - mix) + [B.r, B.g, B.b][q] * mix) * lit, p = [Pi.r, Pi.g, Pi.b][q], ri = [Ri.r, Ri.g, Ri.b][q], out = p + (ri - p) * clamp((d - 0.945) / 0.025); return (out + (f - out) * inside) * 255; });
    im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; const hgt = (inside * (0.45 + cell * 0.55) + (1 - inside) * 0.75) * 255; bm.data[o] = bm.data[o + 1] = bm.data[o + 2] = hgt; bm.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); y.putImageData(bm, 0, 0); const map = new X.CanvasTexture(k), bump = new X.CanvasTexture(b); map.colorSpace = X.SRGBColorSpace; map.anisotropy = 4;
  const face = new X.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 5, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, emissive: '#fff', emissiveMap: map, emissiveIntensity: 0.12, envMapIntensity: 0.55 }), side = new X.MeshPhysicalMaterial({ color: rind, roughness: 0.45, clearcoat: 0.4 });
  const m = new X.Mesh(new X.CylinderGeometry(r, r, thick, 80), [side, face, face]); m.castShadow = true; const g = new X.Group(); m.rotation.x = Math.PI / 2; g.add(m); return g;
}
/** A whole citrus fruit, with pores in its skin. Decoration only. */
export function citrus({ r = 1.8, skin = '#f27a12' } = {}) {
  const z = 512, k = new OffscreenCanvas(z, z / 2), x = k.getContext('2d'); x.fillStyle = '#999'; x.fillRect(0, 0, z, z / 2); for (let i = 0; i < 5200; i++) { const a = (i * 0.61803) % 1, b = (i + 0.5) / 5200, q = 1.1 + ((i * 37) % 11) / 9; x.fillStyle = `rgb(0 0 0 / ${0.25 + ((i * 13) % 7) / 22})`; x.beginPath(); x.ellipse(a * z, (Math.acos(1 - 2 * b) / Math.PI) * z / 2, q / Math.max(0.2, Math.sin(Math.acos(1 - 2 * b))), q, 0, 0, 7); x.fill(); }
  const bump = new X.CanvasTexture(k); bump.wrapS = X.RepeatWrapping; bump.anisotropy = 4; const m = new X.Mesh(new X.SphereGeometry(r, 64, 40), new X.MeshPhysicalMaterial({ color: skin, bumpMap: bump, bumpScale: 2.2, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 })); m.scale.y = 0.94; m.castShadow = true;
  const st = new X.Mesh(new X.CylinderGeometry(0.1 * r, 0.14 * r, 0.1 * r, 6), new X.MeshStandardMaterial({ color: '#6f8f2f', roughness: 0.8 })); st.position.y = 0.95 * r; const g = new X.Group(); g.add(m, st); return g;
}
/** One leaf, bent along its middle. */
export function leaf({ size = 2.4, tint = '#3f8f2c' } = {}) {
  const g = new X.PlaneGeometry(1, 1, 24, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, v = P.getY(i) * 2, w = 0.3 * Math.sin(Math.PI * Math.min(1, u) ** 0.8) * (1 - u * 0.25); P.setXYZ(i, (u - 0.5) * size, v * w * size, size * (0.16 * Math.abs(v) * w * 2 - 0.5 * (u - 0.5) ** 2 + 0.012 * Math.sin(u * 34 - Math.abs(v) * 5))); }
  g.computeVertexNormals(); const m = new X.Mesh(g, new X.MeshPhysicalMaterial({ color: tint, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4, side: X.DoubleSide })); m.castShadow = true; const o = new X.Group(); o.add(m); return o;
}

const solid = (g, o) => { const m = new X.Mesh(g, new X.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3, ...o })); m.castShadow = true; const q = new X.Group(); q.add(m); return q; };
/** Puts something in a group of its own, so that both can be scaled. */
export const group = (...o) => { const g = new X.Group(); g.add(...o); return g; };
/** Small things to fly around a pack. Only use what the pack names, or plain shapes. kind: leaf, petal, slice, citrus, bean, berry, ice, pearl, ring, cube, crumb. */
export function bit(kind, { color: tint = '#ffffff', size = 1 } = {}) {
  const make = {
    leaf: () => leaf({ size: 2.6, tint: '#3f8f2c' }), slice: () => slice({ r: 1.4 }), citrus: () => citrus({ r: 1.2 }),
    petal: () => { const g = new X.PlaneGeometry(1, 1, 24, 16), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, v = P.getY(i) * 2, w = 0.62 * Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.94) ** 1.5) ** 0.6; P.setXYZ(i, (u - 0.5) * 2, v * w * 1.25, 0.55 * v * v * w + 0.7 * (u - 0.5) ** 2); } g.computeVertexNormals(); return solid(g, { color: tint, roughness: 0.6, clearcoat: 0.1, side: X.DoubleSide }); },
    bean: () => { const g = new X.SphereGeometry(0.8, 40, 28), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, x * 1.25, y * 0.8, z * (0.62 - (z > 0 ? 0.3 * Math.exp(-((y / 0.1) ** 2)) : 0))); } g.computeVertexNormals(); return solid(g, { color: tint, roughness: 0.45 }); },
    berry: () => solid(new X.SphereGeometry(0.85, 40, 28), { color: tint, roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.15 }),
    ice: () => { const g = new X.BoxGeometry(1.7, 1.7, 1.7, 10, 10, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = new X.Vector3(P.getX(i), P.getY(i), P.getZ(i)), n = v.clone().normalize().multiplyScalar(1.12); v.lerp(n, 0.32).multiplyScalar(0.96 + 0.08 * fbm(v.x * 1.4 + 3, v.y * 1.4 + v.z, 2)); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return solid(g, { color: '#eefaff', transparent: true, opacity: 0.5, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8 }); },
    pearl: () => solid(new X.SphereGeometry(0.75, 40, 28), { color: tint, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
    ring: () => solid(new X.TorusGeometry(0.85, 0.24, 24, 64), { color: tint, roughness: 0.2, clearcoat: 0.9 }),
    cube: () => solid(new X.BoxGeometry(1.25, 1.25, 1.25), { color: tint, roughness: 0.3 }),
    crumb: () => { const g = new X.IcosahedronGeometry(0.8, 3), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = new X.Vector3(P.getX(i), P.getY(i), P.getZ(i)); v.multiplyScalar(0.7 + 0.6 * fbm(v.x * 1.7 + 9, v.y * 1.7 + v.z * 1.3 + 4, 3)); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return solid(g, { color: tint, roughness: 0.85, clearcoat: 0 }); },
  }[kind]; if (!make) throw new Error(`There is no "${kind}". Use leaf, petal, slice, citrus, bean, berry, ice, pearl, ring, cube or crumb.`);
  const o = new X.Group(), m = make(); m.scale.multiplyScalar(size); o.add(m); return o;
}
/** A plain block for a stage: 'box' [w, h, d], 'disc' [r, h] or 'arch' [w, h, d]. It stands on y = 0. */
export function block(kind, size, tint) {
  let g; if (kind === 'disc') { g = new X.CylinderGeometry(size[0], size[0], size[1], 96); g.translate(0, size[1] / 2, 0); } else if (kind === 'arch') { const [w, h, d] = size, s = new X.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath(); g = new X.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 48 }); g.translate(0, 0, -d / 2); } else { g = new X.BoxGeometry(...size); g.translate(0, size[1] / 2, 0); }
  const m = new X.Mesh(g, new X.MeshStandardMaterial({ color: tint, roughness: 0.9, envMapIntensity: 0.5 })); m.castShadow = m.receiveShadow = true; const o = new X.Group(); o.add(m); return o;
}
/** For a product that is no pack, such as a shoe or a watch: the photo as a thin standing card, 10 high or 9 wide. Turn it only a little. */
export function card(img) {
  const k = new OffscreenCanvas(img.width, img.height); k.getContext('2d').drawImage(img, 0, 0); const map = new X.CanvasTexture(k); map.colorSpace = X.SRGBColorSpace; map.anisotropy = 8; const s = Math.min(10 / img.height, 8.4 / img.width), g = new X.PlaneGeometry(img.width * s, img.height * s); g.translate(0, (img.height * s) / 2, 0);
  const m = new X.Mesh(g, new X.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.35, side: X.DoubleSide, toneMapped: false })); m.castShadow = true; m.customDepthMaterial = new X.MeshDepthMaterial({ depthPacking: X.RGBADepthPacking, map, alphaTest: 0.35 }); const o = new X.Group(); o.add(m); o.userData.flat = true; return o;
}

/** Shiny drops of water or cream. list: [[x, y, z, size]] */
export function drops(list, { tint = '#fff', glass = true } = {}) {
  const m = new X.InstancedMesh(new X.SphereGeometry(1, 32, 24), new X.MeshPhysicalMaterial(glass ? { color: tint, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.34, envMapIntensity: 3.2 } : { color: tint, roughness: 0.25, clearcoat: 0.8 }), list.length); m.userData.dry = true;
  m.castShadow = !glass; m.userData.place = (all) => { const M = new X.Matrix4(); all.forEach(([x, y, z, s, st = 1], i) => { M.makeScale(s, s * st, s); M.setPosition(x, y, z); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; }; m.userData.place(list); return m;
}

/** A smooth line through a few points. */
function curve(p, n = 14) { if (p.length < 3) return p; const o = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]]; for (let j = 0; j < n; j++) { const t = j / n; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } o.push(p.at(-1)); return o; }
/** Cream that is spread along lines. lines: [{ path: [[x, z], ...], width, q }], q from 0 to 1 is how far it has come. */
export function cream({ size = [12, 12], cells = 260, height = 0.55, tint = '#fffaf2' } = {}) {
  const g = new X.PlaneGeometry(...size, cells, cells); g.rotateX(-Math.PI / 2); const m = new X.Mesh(g, new X.MeshPhysicalMaterial({ color: tint, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.2, clippingPlanes: [new X.Plane(new X.Vector3(0, 1, 0), -0.03)], side: X.DoubleSide })); m.castShadow = true;
  const P0 = g.attributes.position;
  /** One broad stroke from left to right, for close-ups. mid(x) is its middle, q how far it has come. */
  const Z0 = Float32Array.from({ length: P0.count }, (_, i) => P0.getZ(i) / (size[1] / 2));
  m.userData.stroke = (mid, width, q = 1) => {
    const end = -size[0] / 2 - 1 + q * (size[0] + 3);
    for (let i = 0; i < P0.count; i++) {
      // The grid itself bends along the stroke, so its edges stay clean.
      const x = P0.getX(i), tip = clamp((end - x) / 1.8), w = width * (0.9 + 0.2 * fbm(x * 0.35 + 4, 1, 2)) * Math.sqrt(tip), u = Math.sin(Z0[i] * Math.PI / 2);
      const dome = Math.sqrt(Math.max(0, 1 - u * u)), wave = Math.sin(u * 8.5 + Math.sin(x * 0.55) * 1.1) * 0.13 + Math.sin(u * 17 + x * 0.5) * 0.03, curl = 0.42 * Math.exp(-(((u + 0.5 - 0.12 * Math.sin(x * 0.7)) / 0.24) ** 2)) * (0.75 + 0.35 * Math.sin(x * 0.9 + 1));
      P0.setZ(i, mid(x) + u * Math.max(w, 0.001)); P0.setY(i, tip > 0 ? height * (dome * 0.62 + (wave + curl) * dome) * (0.4 + 0.6 * tip) + 0.02 : -0.12);
    }
    P0.needsUpdate = true; g.computeVertexNormals();
  };
  m.userData.spread = (lines) => {
    const L = lines.map((l) => { const pts = curve(l.path), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { ...l, path: pts, cum, len: cum.at(-1) * clamp(l.q ?? 1) }; });
    for (let i = 0; i < P0.count; i++) {
      const x = P0.getX(i), z = P0.getZ(i); let best = 0;
      for (const l of L) {
        if (l.len <= 0.02) continue; let d2 = 1e9, along = 0, side = 0;
        for (let k = 1; k < l.path.length && l.cum[k - 1] < l.len; k++) { const [ax, az] = l.path[k - 1], [bx, bz] = l.path[k], full = l.cum[k] - l.cum[k - 1], cap = Math.min(1, (l.len - l.cum[k - 1]) / full), ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, cap), ex = x - ax - ux * t, ez = z - az - uz * t, e = ex * ex + ez * ez; if (e < d2) { d2 = e; along = l.cum[k - 1] + t * full; side = Math.sign(ux * ez - uz * ex); } }
        const w = l.width * (l.smooth ? 1 - 0.35 * Math.exp(-along * 2.2) : (0.88 + 0.24 * fbm(along * 0.7 + (l.seed ?? 0), 3, 2)) * Math.min(1, 0.55 + along * 0.6)), d = Math.sqrt(d2) / w; if (d >= 1) continue;
        const ridge = l.smooth ? 0 : 0.11 * Math.sin(d * side * 7 + fbm(along * 0.5, 2, 2) * 3) * (1 - d * d), lip = l.smooth ? 0 : 0.35 * Math.exp(-(((d - 0.74) / 0.16) ** 2));
        const hgt = height * (l.tall ?? 1) * (Math.sqrt(1 - d * d) * (l.smooth ? 1 : 0.62) + ridge + lip * (1 - d ** 6)); best = Math.max(best, hgt);
      }
      P0.setY(i, best > 0 ? best : -0.12);
    }
    P0.needsUpdate = true; g.computeVertexNormals();
  };
  return m;
}

/** Water with rings. waves: [{ x, z, t, k }], t is the time since the ring began. */
const WATER = {
  vertexShader: 'varying vec3 P; varying vec4 S; void main(){ vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; S = projectionMatrix * viewMatrix * w; gl_Position = S; }',
  fragmentShader: `uniform sampler2D mirror; uniform vec3 deep, shine, sun; uniform vec4 rings[4]; uniform float time, haze; uniform vec3 far; varying vec3 P; varying vec4 S;
  float h(vec2 p){ float s = .012 * sin(p.x * 1.3 + time * 1.1) + .010 * sin(p.y * 1.7 - time * .9 + p.x * .6) + .006 * sin((p.x + p.y) * 3.1 + time * 1.7);
    for (int i = 0; i < 4; i++) { float t = rings[i].z, d = length(p - rings[i].xy); if (t > 0.) { float r = t * 5.5; s += rings[i].w * .16 * exp(-pow((d - r) / (.5 + t * .5), 2.)) * sin((d - r) * 6.5) * exp(-t * 1.1); } } return s; }
  void main(){ float e = .02; vec2 p = P.xz; vec3 n = normalize(vec3(h(p - vec2(e, 0.)) - h(p + vec2(e, 0.)), 2. * e, h(p - vec2(0., e)) - h(p + vec2(0., e))));
    vec3 v = normalize(cameraPosition - P); vec2 uv = S.xy / S.w * .5 + .5; vec4 m = texture2D(mirror, uv + n.xz * vec2(.16, .22)); m.rgb = pow(clamp(m.rgb, 0., 1.), vec3(.4545)); float f = .18 + .82 * pow(1. - max(dot(v, n), 0.), 3.);
    vec3 sky = mix(shine, vec3(1.), .25 + 1.6 * abs(n.x) + 1.2 * abs(n.z)); vec3 col = mix(deep, sky, clamp(f * .75, 0., 1.)); col = mix(col, m.rgb * vec3(.92, .8, .72), m.a * clamp(.42 + f * .5, 0., .92)); vec3 l = normalize(sun), r = reflect(-v, n); col += vec3(1., .97, .9) * pow(max(dot(r, l), 0.), 220.) * 1.6; col += .10 * vec3(1.) * smoothstep(.02, .16, n.x + n.z);
    float z = smoothstep(haze, haze * 3.2, length(P.xz)); gl_FragColor = vec4(mix(col, far, z), 1.); }`,
};
export function water({ deep = '#e8790c', shine = '#ffd9a0', far = '#ffc168', haze = 9 } = {}) {
  const raw = (c) => { const q = new X.Color(c).getRGB({}, X.SRGBColorSpace); return new X.Vector3(q.r, q.g, q.b); };
  const m = new X.Mesh(new X.PlaneGeometry(160, 160), new X.ShaderMaterial({ ...WATER, uniforms: { mirror: { value: null }, deep: { value: raw(deep) }, shine: { value: raw(shine) }, far: { value: raw(far) }, sun: { value: new X.Vector3(-0.4, 0.5, -0.7) }, haze: { value: haze }, time: { value: 0 }, rings: { value: Array.from({ length: 4 }, () => new X.Vector4) } } })); m.rotation.x = -Math.PI / 2; m.userData.water = true;
  m.userData.move = (t, waves = []) => { m.material.uniforms.time.value = t; m.material.uniforms.rings.value.forEach((r, i) => { const w = waves[i]; w ? r.set(w.x ?? 0, w.z ?? 0, w.t, w.k ?? 1) : r.set(0, 0, -1, 0); }); }; return m;
}

/** A wall that curves into the floor. */
export function sweep(tint = '#ffb24d', { back = -7, r = 5 } = {}) {
  const p = [], uv = [], id = [], prof = [[0, 40]]; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; prof.push([r - Math.cos(a) * r, r - Math.sin(a) * r]); } prof.push([60, 0]);
  prof.forEach(([z, y], i) => { for (const x of [-60, 60]) { p.push(x, y, z + back); uv.push(0, 0); } if (i) { const q = i * 2; id.push(q - 2, q, q - 1, q - 1, q, q + 1); } });
  const g = new X.BufferGeometry(); g.setAttribute('position', new X.BufferAttribute(new Float32Array(p), 3)); g.setIndex(id); g.computeVertexNormals();
  const m = new X.Mesh(g, new X.MeshStandardMaterial({ color: tint, roughness: 0.95, side: X.DoubleSide, envMapIntensity: 0.55 })); m.receiveShadow = true; return m;
}
/** Things that only throw a shadow: a window or leaves between the sun and the set. */
export function shade(kind = 'window') {
  const g = new X.Group(), mat = new X.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: X.DoubleSide }), bar = (x, y, w, h, rot = 0) => { const m = new X.Mesh(new X.BoxGeometry(w, h, 0.05), mat); m.position.set(x, y, 0); m.rotation.z = rot; m.castShadow = true; g.add(m); return m; };
  if (kind === 'window') { for (const x of [-7, -2.33, 2.33, 7]) bar(x, 0, 0.55, 20); for (const y of [-9.8, -3.3, 3.3, 9.8]) bar(0, y, 14, 0.55); bar(-22, 0, 30, 60); bar(22, 0, 30, 60); bar(0, 24.8, 60, 30); bar(0, -24.8, 60, 30); }
  else for (let b = 0; b < 3; b++) for (let i = 0; i < 17; i++) { const u = i / 16, a = -0.5 + b * 0.55 + u * 0.5, L = 9 * u, s = 3.6 * Math.sin((0.12 + u * 0.85) * Math.PI) + 0.7; for (const k of [-1, 1]) { const m = new X.Mesh(new X.CircleGeometry(1, 12), mat); m.scale.set(s, 0.24, 1); m.position.set(-9 + Math.cos(a) * L + Math.cos(a + k * 0.95) * s * 0.9, 6 - b * 5 + Math.sin(a) * L + Math.sin(a + k * 0.95) * s * 0.9, 0); m.rotation.z = a + k * 0.95; m.castShadow = true; g.add(m); } }
  return g;
}

/** Soft dark patch where something touches the floor. */
export function touch(rx = 3, rz = 1.6, dark = 0.4) { const k = new OffscreenCanvas(128, 128), x = k.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, `rgb(60 20 0 / ${dark})`); g.addColorStop(0.45, `rgb(60 20 0 / ${dark * 0.55})`); g.addColorStop(1, 'rgb(60 20 0 / 0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const map = new X.CanvasTexture(k); map.colorSpace = X.SRGBColorSpace; const m = new X.Mesh(new X.PlaneGeometry(rx * 2, rz * 2), new X.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m; }

/** A set: things, light and a camera. */
export function set({ env = room('soft', ROOM), key = 3, fill = 0.45, shadow = 1024 } = {}) {
  const s = new X.Scene(); s.environment = env; const sun = new X.DirectionalLight('#fff4e2', key); sun.castShadow = true; sun.shadow.mapSize.set(shadow * 2, shadow * 2); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 20, bottom: -14, near: 1, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 5;
  s.add(sun, sun.target, new X.HemisphereLight('#fff', '#ffd2a0', fill)); return { scene: s, sun, add: (...x) => (s.add(...x), x[0]) };
}
const cam = new X.PerspectiveCamera(28, 1, 0.1, 300);
/** Draws things of a set. only: these alone, on a clear background, while the others still throw their shadows. blur: out of focus. Returns nothing; it draws on c. */
export function draw(c, st, { eye, look, fov = 28, roll = 0, only, hide = [], blur = 0, spin = 0, bright = 1, alpha = 1 }) {
  const r = renderer(), sc = st.scene, kids = sc.children.filter((k) => k.isMesh || k.isGroup), was = kids.map((k) => k.visible);
  cam.fov = fov; cam.aspect = W / H; cam.position.set(...eye); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(...look); cam.updateProjectionMatrix(); sc.environmentRotation.set(0, spin, 0); r.toneMappingExposure = bright;
  kids.forEach((k) => { if ((only && !only.includes(k)) || hide.includes(k)) k.visible = false; });
  const sea = kids.find((k) => k.userData.water && k.visible);
  if (sea) { // the picture in the water: everything upside down
    target ??= new X.WebGLRenderTarget(W / 2, H / 2, { samples: 2 }); sea.visible = false; const old = kids.map((k) => [k.position.y, k.scale.y]); const all = new X.Group(); for (const k of kids) all.add(k); all.scale.y = -1; sc.add(all);
    const vis = kids.map((k) => k.visible); kids.forEach((k, i) => { if (!k.userData.water && !hide.includes(k) && !k.userData.dry) k.visible = true; }); const tm = r.toneMapping; r.shadowMap.enabled = false; r.setRenderTarget(target); r.clear(); r.render(sc, cam); r.setRenderTarget(null); r.toneMapping = tm; r.shadowMap.enabled = true;
    for (const k of kids) sc.add(k); sc.remove(all); kids.forEach((k, i) => (k.visible = vis[i])); sea.visible = true; sea.material.uniforms.mirror.value = target.texture;
  }
  r.clear(); r.render(sc, cam); kids.forEach((k, i) => (k.visible = was[i]));
  c.save(); c.globalAlpha *= alpha; if (blur) c.filter = `blur(${blur}px)`; const b = blur && !only ? blur * 3 : 0, e = r.domElement; c.drawImage(e, -b, -b * e.height / e.width, e.width + 2 * b, e.height + 2 * b * e.height / e.width); c.restore(); // a little larger, so a blur leaves no dark rim
}
/** Where a point of the set is on the screen, for text and lines. Call it after draw(). */
export const spot = (x, y, z) => { const v = new X.Vector3(x, y, z).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
export { X as THREE };
