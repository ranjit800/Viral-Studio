// The house style: flat cut-paper shapes, one solid colour per scene, thick ink-free forms.
// Colour carries meaning, so keep a colour for one idea through a whole video.
export const W = 1080, H = 1920;
export const C = { ink: '#1b1a2e', paper: '#f7efe0', tomato: '#ef4b35', sky: '#3f7cf4', sun: '#ffbd2e', mint: '#a9dcc3', plum: '#5b3a8c', skin: '#c98158', hair: '#2b1d2a' };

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

export function bg(c, color) { c.fillStyle = color; c.fillRect(0, 0, W, H); }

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

/** Text on a tilted paper tag. show: 0 to 1. */
export function tag(c, text, x, y, { size = 76, color = C.ink, on = C.paper, rot = -0.03, show = 1 } = {}) {
  if (show <= 0) return;
  at(c, x, y, show, rot, () => {
    c.font = `800 ${size}px Display`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(text).width + size * 0.8;
    box(c, 0, 0, w, size * 1.45, size * 0.3, on); c.fillStyle = color; c.fillText(text, 0, size * 0.05);
  });
}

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
  c.save(); c.scale(2, 2); c.fillStyle = c.createPattern(tiles[n % 4], 'repeat'); c.fillRect(0, 0, W, H); c.restore();
}

/** Loads a picture from the video's assets folder. Use inside preload(). */
export async function image(url) { const i = new Image(); i.src = url; await i.decode(); return i; }
/** Picture cropped to fill a rounded frame. */
export function photo(c, img, x, y, w, h, r = 40, rot = 0) {
  at(c, x, y, 1, rot, () => { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.clip(); const k = Math.max(w / img.width, h / img.height); c.drawImage(img, -img.width * k / 2, -img.height * k / 2, img.width * k, img.height * k); });
}
