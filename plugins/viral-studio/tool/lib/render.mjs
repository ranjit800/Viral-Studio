// Opens the scenes in Chrome or Edge, draws every frame and pipes them to FFmpeg.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const TYPES = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

/** /engine/ comes from the tool, /video/ from the video's own folder. */
function serve(engine, dir) {
  const server = http.createServer(async (req, res) => {
    try {
      const [, top, ...rest] = decodeURIComponent(new URL(req.url, 'http://x').pathname).split('/');
      const root = { engine, video: dir }[top], file = path.join(root, ...rest);
      if (!file.startsWith(root + path.sep)) throw 0;
      const body = await fs.readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function browser() {
  const tries = process.env.CHROME_PATH ? [{ executablePath: process.env.CHROME_PATH }] : [{ channel: 'chrome' }, { channel: 'msedge' }];
  for (const t of tries) try { return await chromium.launch(t); } catch (e) { if (t === tries.at(-1)) throw new Error(`Could not open Chrome or Edge. Install one, or set CHROME_PATH.\n${e.message}`); }
}

export async function ffmpegPath() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  if (spawnSync('ffmpeg', ['-version']).status === 0) return 'ffmpeg';
  try { const p = (await import('ffmpeg-static')).default; if (p && spawnSync(p, ['-version']).status === 0) return p; } catch {}
  throw new Error('FFmpeg was not found. Install it, or set FFMPEG_PATH.');
}

/** Opens `count` pages with the video loaded. page.evaluate(() => window.frame(t)) returns a JPEG. */
export async function openPages(engine, dir, timeline, count) {
  const server = await serve(engine, dir), b = await browser();
  const pages = await Promise.all(Array.from({ length: count }, async () => {
    const p = await b.newPage();
    p.on('pageerror', (e) => console.error('scene error:', e.message));
    await p.goto(`http://127.0.0.1:${server.address().port}/engine/player.html`);
    await p.evaluate((t) => window.load(t), timeline);
    return p;
  }));
  return { pages, close: async () => { await b.close(); server.close(); } };
}

/** Cover picture: one moment without captions, with a headline. */
export const cover = async (page, t, lines) => Buffer.from(await page.evaluate(([x, l]) => window.cover(x, l), [t, lines]), 'base64');

export const shot = async (page, t) => Buffer.from(await page.evaluate((x) => window.frame(x), t), 'base64');

function run(bin, args) {
  return new Promise((ok, no) => {
    const p = spawn(bin, args); let err = '';
    p.stderr.on('data', (d) => (err += d)); p.on('error', no);
    p.on('close', (c) => (c ? no(new Error(err.slice(-1500))) : ok(err)));
  });
}

/** Two-pass loudness to -14 LUFS, the level the short-video apps play at. */
export async function master(bin, input, output) {
  const target = 'loudnorm=I=-14:TP=-1.5:LRA=11';
  const m = JSON.parse((await run(bin, ['-i', input, '-af', `${target}:print_format=json`, '-f', 'null', '-'])).match(/\{[^{}]*\}/g).at(-1));
  const measured = Number.isFinite(Number(m.input_i)) ? `:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}` : '';
  await run(bin, ['-y', '-i', input, '-af', target + measured, '-ar', '48000', output]);
}

export async function render(bin, pages, timeline, fps, audio, output) {
  const total = Math.round(timeline.duration * fps);
  const p = spawn(bin, ['-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-i', audio,
    '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', output]);
  let err = '', failed; p.stderr.on('data', (d) => (err += d)); p.stdin.on('error', () => {});
  const done = new Promise((ok, no) => { p.on('error', no); p.on('close', (c) => { failed = c; c ? no(new Error(err.slice(-1500))) : ok(); }); });
  done.catch(() => {});
  for (let f = 0; f < total && failed === undefined; f += pages.length) {
    const batch = await Promise.all(pages.map((pg, i) => (f + i < total ? shot(pg, (f + i) / fps) : null)));
    for (const b of batch) if (b && !p.stdin.write(b)) await Promise.race([new Promise((r) => p.stdin.once('drain', r)), done]);
    if (f % 120 < pages.length) process.stdout.write(`\r  frame ${f}/${total}`);
  }
  p.stdin.end(); await done; console.log(`\r  ${total} frames        `);
}
