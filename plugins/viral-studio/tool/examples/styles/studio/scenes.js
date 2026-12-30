// Green = the tube and its neem. White = water. The tube is the photo, wrapped on a solid shape.
import { W, clamp, lerp, ease, image, shadow } from '/engine/kit.js';
import { cutout } from '/engine/product.js';
import * as S from '/engine/studio3d.js';
import * as M from '/engine/motion.js';
let A, B; const spray = Array.from({ length: 60 }, (_, i) => ({ a: i * 2.399, out: 2 + (i % 9) * 0.45, up: 7 + (i % 11) * 0.8, s: 0.07 + (i % 6) * 0.05 }));
export async function preload() {
  const tube = cutout(await image('/video/assets/front.jpg'));
  A = S.set({ key: 2.8 }); A.sun.position.set(-10, 15, 18); A.tube = A.add(S.pack(tube, { square: 2.2 })); A.leaves = Array.from({ length: 9 }, () => A.add(S.leaf({ size: 2.8, tint: '#2f8f3a' })));
  B = S.set({ key: 2.6 }); B.sun.position.set(-9, 13, 14); B.tube = B.add(S.pack(tube, { square: 2.2 })); B.sea = B.add(S.water({ deep: '#0f8f78', shine: '#d9fff2', far: '#7fdcc0', haze: 13 })); B.drops = B.add(S.drops(spray.map(() => [0, -9, 0, 0.1]), { tint: '#e9fffa' }));
}
export const scenes = {
  land(c, { t, dur, q }) {
    M.field(c, '#c9ef6a', { t, rings: 4, dark: 'rgb(20 120 60 / .45)' }); M.huge(c, 'OILY', 430, t - 0.05, { max: 420, color: '#0d6b4a' }); M.huge(c, 'SKIN?', 760, t - 0.15, { max: 420, color: '#fff' });
    const k = M.spring(t + 0.1), view = { eye: [0, 5, 40], look: [0, 5, 0] }; M.flock(9, t, { r: 7, speed: 2, deep: 12, seed: 4 }).forEach((f, i) => { const l = A.leaves[i]; l.position.set(f.x, f.y, f.z); l.rotation.set(f.rx, f.ry, f.rz); });
    c.save(); shadow(c, 80, 60, 'rgb(0 60 30 / .4)'); S.draw(c, A, { ...view, only: A.leaves }); A.tube.scale.setScalar(0.86 + 0.03 * M.pulse(t, q)); A.tube.position.set(0, -2.4 - (1 - k) * 14, 0); A.tube.rotation.set(0, (1 - ease.out(clamp(t / 0.4))) * -5 + 0.3 * Math.sin(t * 1.7), 0.1); S.draw(c, A, { ...view, only: [A.tube], spin: t }); c.restore();
    M.smear(c, 0, -900 * ease.in(clamp((t - dur + 0.18) / 0.18)));
  },
  splash(c, { t, dur }) {
    const k = M.spring(t + 0.04, { speed: 10, wobble: 0.6 }); B.tube.position.y = -0.7 + (1 - k) * 9; B.tube.rotation.y = 0.5 - t * 0.4; B.sea.userData.move(t + 2, [{ t, k: 1.3 }, { t: t - 0.18, k: 1 }]);
    B.drops.userData.place(spray.map((d) => { const y = d.up * t * 1.2 - 13 * t * t; return [Math.cos(d.a) * (1.8 + d.out * t), y, Math.sin(d.a) * (1.3 + d.out * t), y > -0.2 ? d.s : 0.001]; }));
    const v = { eye: [lerp(2.4, -1.4, t / dur), 5.2, 42], look: [0, 4.6, 0], spin: t * 0.6 }; M.field(c, '#7fdcc0', { t, light: 'rgb(255 255 255 / .9)', y: 860 }); S.draw(c, B, v); M.huge(c, 'WASH', 420, t - 0.1, { max: 420, color: '#0d6b4a' }); S.draw(c, B, { ...v, only: [B.tube, B.drops], hide: [B.sea] });
  },
};
