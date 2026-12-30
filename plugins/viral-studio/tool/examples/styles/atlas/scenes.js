// Atlas: a real map, a camera that flies, countries that light up, routes that grow.
import { W, C, ease, go, tag, flag, art, stick } from '/engine/kit.js';
import { loadMap, map, fly, pin, trail } from '/engine/map.js';
let IN, IT, ship;
export async function preload() { await loadMap(); [IN, IT, ship] = await Promise.all([flag('IN'), flag('IT'), art('ship')]); }
export const scenes = {
  demo(c, { t }) {
    const m = map(c, fly(t, [[0, { to: 'IN', zoom: 4.4 }], [1.5, { to: [46, 25], zoom: 1.75 }]], 1.3), { paint: { IN: [C.sun, go(t, 0.1, 0.5)], IT: [C.tomato, go(t, 2.3, 0.5)] } });
    const p = go(t, 0.9, 1.7, ease.inOut), along = trail(c, m, [[74.8, 12.9], [52, 13.5], [42.6, 14.2], [34, 27.5], [31.2, 31.3], [20, 36], 'Venice'], p, { width: 18 });
    if (p > 0 && p < 1) { const [x, y] = along(p); stick(c, ship, x, y - 46, 130); }
    pin(c, m, [76, 11], go(t, 0.35, 0.4, (x) => x), { image: IN, label: 'India', size: 1.15 }); pin(c, m, 'Venice', go(t, 2.4, 0.4, (x) => x), { image: IT, label: 'Venice', size: 1.15 });
  },
};
