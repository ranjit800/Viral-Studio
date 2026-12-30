// Code on screen for lessons: an editor that types, lines that light up, and real output below.
import { P, C, clamp, ease, font, box, disc, shadow, noShadow, at, bright } from './kit.js';

const WORDS = {
  js: 'const let var function return if else for while do of in new class extends super this import export from default async await try catch finally throw switch case break continue typeof instanceof null undefined true false yield static get set delete void',
  python: 'def return if elif else for while in not and or is None True False class import from as try except finally raise with lambda pass break continue global nonlocal yield async await del assert match case print self',
  java: 'public private protected static final class interface extends implements void int long double float boolean char String new return if else for while do switch case break continue try catch finally throw throws import package this super null true false var record enum',
  c: 'int long double float char bool void return if else for while do switch case break continue struct class public private new delete const static include define using namespace std auto nullptr true false template typename sizeof typedef unsigned signed enum string',
  css: 'important auto none flex grid block inline absolute relative fixed sticky solid center inherit initial',
  sql: 'SELECT FROM WHERE JOIN LEFT RIGHT INNER OUTER ON GROUP BY ORDER HAVING LIMIT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY KEY FOREIGN AND OR NOT NULL AS DISTINCT COUNT SUM AVG MIN MAX select from where join on group by order limit',
  html: '',
};
WORDS.ts = `${WORDS.js} type interface string number boolean any unknown enum implements private public readonly as`; WORDS.cpp = WORDS.c;
const DARK = { back: '#141826', bar: '#1f2538', text: '#e8ecf6', dim: '#7e8aa8', key: '#ff8fa3', text2: '#a8e59b', num: '#ffc777', call: '#8ec7ff', hit: 'rgb(255 210 63 / .17)', edge: '#ffd23f' };

/** A snippet from the video's code folder with what it really printed: { code, rows }. Use inside preload(), after running "code". */
export async function snippet(file) {
  const url = `/video/code/${file}`, r = await fetch(url); if (!r.ok) throw new Error(`There is no code/${file}`);
  const code = (await r.text()).replace(/\r/g, ''), o = await fetch(`${url}.out.json`), out = o.ok ? await o.json() : null;
  if (out && out.of !== code) throw new Error(`code/${file} changed after it was run. Run "code" again.`);
  return { code: code.trimEnd(), get rows() { if (!out) throw new Error(`code/${file} has not been run. Run "code" first.`); return out.rows; } };
}

/** Splits a line into coloured pieces. */
export function paint(line, lang) {
  const key = new Set((WORDS[lang] ?? WORDS.js).split(' ')), hash = ['python', 'sh'].includes(lang), out = [];
  const re = lang === 'html' ? /(<!--.*?(?:-->|$))|("[^"]*"|'[^']*')|(<\/?[\w-]+|\/?>)|([\w-]+(?==))|([^<>"']+|.)/g
    : /(\/\/.*$|\/\*.*?(?:\*\/|$)|#.*$|--.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(\b\d[\w.]*\b)|([A-Za-z_$][\w$]*)|(\s+|.)/g;
  for (const m of line.matchAll(re)) {
    const [all, note, quote, a, b] = m;
    if (lang === 'html') out.push([all, note ? 'dim' : quote ? 'text2' : a ? 'key' : b ? 'num' : 'text']);
    else if (note && !((note[0] === '#' && !hash) || (note.startsWith('--') && lang !== 'sql') || (note[0] === '/' && (hash || lang === 'sql')))) out.push([all, 'dim']);
    else if (note) out.push(...(note.length > 1 ? [[note[0], 'text'], ...paint(note.slice(1), lang)] : [[note, 'text']]));
    else out.push([all, quote ? 'text2' : a ? 'num' : b ? (key.has(b) ? 'key' : line[m.index + all.length] === '(' ? 'call' : 'text') : 'text']);
  }
  return out;
}

/** Largest letter size at which the whole code fits. Keep it at 34 or more on a wide video and 38 or more on a tall one: show fewer lines instead. */
export function fit(c, code, w, h, most = 64) {
  const l = code.split('\n'); let s = most; c.font = font(100, 'Mono'); const wide = Math.max(...l.map((x) => c.measureText(x).width)) / 100;
  while (s > 20 && (wide * s + s * 3.4 > w || l.length * s * 1.55 + s * 2.6 > h)) s--; return s;
}

/**
 * An editor window. x and y are its middle. typed: 0 to 1, how much is written. focus: line numbers that light up while the rest dims.
 * wrong: line numbers with a red wavy line. Returns where(line, 'text'): the box { x, y, w, h } of that text, for arrows, rings and notes.
 */
export function editor(c, code, { x = P.x, y = P.y, w = P.w, h, size, lang = 'js', title = '', typed = 1, focus, focusShow = 1, wrong = [], show = 1 } = {}) {
  const lines = code.split('\n'), s = size ?? fit(c, code, w, h ?? P.h), lh = s * 1.55, bar = s * 1.5, high = h ?? lines.length * lh + bar + s * 1.1, K = DARK;
  c.font = font(s, 'Mono'); const cw = c.measureText('m').width, left = -w / 2 + s * 0.7 + cw * (String(lines.length).length + 1), top = -high / 2 + bar + s * 0.55, y0 = y + (1 - ease.out(clamp(show))) * 80;
  if (show > 0) {
    c.save(); c.globalAlpha *= clamp(show * 2); at(c, x, y0, 1, 0, () => {
      shadow(c, 60, 26, 'rgb(0 0 0 / .5)'); box(c, 0, 0, w, high, s * 0.5, K.back); noShadow(c); c.beginPath(); c.roundRect(-w / 2, -high / 2, w, high, s * 0.5); c.clip();
      c.fillStyle = K.bar; c.fillRect(-w / 2, -high / 2, w, bar); ['#ff6b5e', '#ffc145', '#58c96b'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(-w / 2 + s * (0.9 + i * 0.75), -high / 2 + bar / 2, s * 0.24, 0, 7); c.fill(); });
      c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = K.dim; c.font = font(s * 0.62, 'Mono'); c.fillText(title, 0, -high / 2 + bar / 2); c.textAlign = 'left'; c.font = font(s, 'Mono');
      let left0 = Math.round(code.length * clamp(typed));
      lines.forEach((line, i) => {
        const ly = top + (i + 0.5) * lh, on = !focus || focus.includes(i + 1), a = on ? 1 : 1 - 0.68 * clamp(focusShow); if (left0 < 0) return;
        if (focus && on) { c.globalAlpha = clamp(focusShow); c.fillStyle = K.hit; c.fillRect(-w / 2, ly - lh / 2, w, lh); c.fillStyle = K.edge; c.fillRect(-w / 2, ly - lh / 2, s * 0.16, lh); }
        c.globalAlpha = a * 0.7; c.fillStyle = K.dim; c.textAlign = 'right'; c.fillText(String(i + 1), left - cw, ly); c.textAlign = 'left'; c.globalAlpha = a;
        let px = left, n = left0; for (const [text, kind] of paint(line, lang)) { if (n <= 0) break; c.fillStyle = K[kind]; c.fillText(text.slice(0, n), px, ly); px += text.length * cw; n -= text.length; }
        if (typed < 1 && left0 <= line.length) { c.fillStyle = K.edge; c.fillRect(left + left0 * cw, ly - s * 0.55, cw * 0.18, s * 1.1); }
        if (wrong.includes(i + 1) && left0 >= line.length) { const from = left + (line.length - line.trimStart().length) * cw, to = left + line.length * cw; c.strokeStyle = '#ff5a4e'; c.lineWidth = s * 0.09; c.beginPath(); for (let v = from; v <= to; v += 4) c.lineTo(v, ly + s * 0.62 + Math.sin(v / (s * 0.13)) * s * 0.09); c.stroke(); }
        c.globalAlpha = 1; left0 -= line.length + 1;
      });
    }); c.restore();
  }
  return (line, text) => { const l = lines[line - 1]; if (l === undefined) throw new Error(`The code has no line ${line}`); const i = text ? l.indexOf(text) : 0; if (i < 0) throw new Error(`Line ${line} does not contain "${text}"`); const n = (text ?? l).length; return { x: x + left + (i + n / 2) * cw, y: y0 + top + (line - 0.5) * lh, w: n * cw, h: lh, left: x + left + i * cw, right: x + left + (i + n) * cw }; };
}

/** Output window. rows: ['1', { text: 'ReferenceError: ...', error: true }]. show: 0 to 1, the rows come one after another. Show only output you got by running the code. */
export function terminal(c, rows, { x = P.x, y = P.y + 300, w = P.w, size = 40, title = 'Output', show = 1 } = {}) {
  if (show <= 0) return; c.font = font(size, 'Mono'); const fits = Math.floor((w - size * 2.6) / c.measureText('m').width);
  // A long line goes on below, instead of getting too small to read.
  rows = rows.flatMap((r) => { const o = typeof r === 'string' ? { text: r } : r, out = []; let left = o.text; while (left.length > fits) { const cut = left.lastIndexOf(' ', fits), n = cut > 0 ? cut : fits; out.push({ ...o, text: left.slice(0, n), more: out.length > 0 }); left = left.slice(n).trimStart(); } return [...out, { ...o, text: left, more: out.length > 0 }]; });
  const lh = size * 1.5, h = rows.length * lh + size * 2.1;
  c.save(); c.globalAlpha *= clamp(show * 4); at(c, x, y, 1, 0, () => {
    shadow(c, 40, 18); box(c, 0, 0, w, h, size * 0.4, '#07090f'); noShadow(c); c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = DARK.dim; c.font = font(size * 0.62, 'Mono'); c.fillText(title, -w / 2 + size * 0.8, -h / 2 + size * 0.75);
    c.font = font(size, 'Mono'); rows.forEach((r, i) => { const o = r; if (show * rows.length < i + 0.4) return; c.fillStyle = o.error ? '#ff7b70' : '#9df0a5'; c.fillText(o.text, -w / 2 + size * 1.7, -h / 2 + size * 1.5 + (i + 0.5) * lh); if (o.more) return; c.fillStyle = DARK.dim; c.fillText('>', -w / 2 + size * 0.8, -h / 2 + size * 1.5 + (i + 0.5) * lh); });
  }); c.restore();
}

/** A named box that holds a value, for variables in memory. locked: a padlock. gone: 0 to 1, fades out when it goes out of scope. */
export function slot(c, label, value, x, y, { w = 300, h = 210, color = C.sun, locked = false, show = 1, gone = 0, shake = 0 } = {}) {
  if (show <= 0) return; c.save(); c.globalAlpha *= 1 - 0.82 * clamp(gone);
  at(c, x + Math.sin(shake * 40) * 14 * (shake > 0 && shake < 1 ? 1 : 0), y, ease.back(clamp(show)), 0, () => {
    const ink = bright(color) > 0.5 ? '#14182a' : '#ffffff'; shadow(c, 34, 16); box(c, 0, 0, w, h, 22, color); noShadow(c); box(c, 0, h * 0.13, w - 36, h * 0.6, 14, '#ffffff');
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink; c.font = font(h * 0.17, 'Mono'); c.fillText(label, 0, -h * 0.33); c.fillStyle = '#14182a'; let z = h * 0.34; do c.font = font(z--, 'Mono'); while (c.measureText(value).width > w - 70 && z > 16); c.fillText(value, 0, h * 0.14);
    if (locked) { const k = h * 0.2; at(c, w / 2 - 6, -h / 2 + 6, 1, 0, () => { disc(c, 0, k * 0.02, k * 1.05, '#14182a'); disc(c, 0, k * 0.02, k * 0.95, '#ffffff'); c.strokeStyle = '#14182a'; c.lineWidth = k * 0.2; c.beginPath(); c.arc(0, -k * 0.12, k * 0.32, Math.PI, 0); c.stroke(); box(c, 0, k * 0.26, k * 1.02, k * 0.74, k * 0.15, '#14182a'); }); }
  }); c.restore();
}
