// Finds things to draw with. Run from the folder that holds videos/.
// node find.mjs icon ship oil             colour pictograms, for art('...')
// node find.mjs line rocket               outline pictograms, for outline('...')
// node find.mjs flag india                flags, for flag('IN') and for the map
// node find.mjs look videos/uploads/x/1-shop.mp4            one sheet of frames from a clip, to look at
// node find.mjs sharpen videos/x/assets/pack.jpg           a larger, clearer copy of a small product photo
// node find.mjs beat videos/uploads/x/1-song.mp3            how fast a music file is, for a video without a voice
// node find.mjs photo "Suez Canal ship" <video>            free photos: lists them and makes one sheet to look at
// node find.mjs photo "Suez Canal ship" <video> --take 2 --as canal     saves number 2 as assets/canal.jpg, with its credit
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tempo } from './lib/music.mjs';
import { ffmpegPath } from './lib/render.mjs';

process.on('uncaughtException', (e) => { console.error('Failed:', e.message, e.cause?.message ?? ''); process.exit(1); });
const require = createRequire(import.meta.url), [kind, ...rest] = process.argv.slice(2);
const option = (n) => { const i = rest.indexOf(`--${n}`); return i < 0 ? null : rest.splice(i, 2)[1]; };
const take = option('take'), as = option('as');

if (kind === 'icon' || kind === 'line') {
  const names = Object.keys(require(`${kind === 'icon' ? '@iconify-json/fluent-emoji-flat' : '@iconify-json/tabler'}/icons.json`).icons).filter((n) => !/-(dark|light|medium|medium-dark|medium-light|filled)$/.test(n));
  for (const w of rest) console.log(`${w}: ${names.filter((n) => n.includes(w.toLowerCase())).slice(0, 40).join(', ') || 'nothing. Try a simpler or related word.'}`);
} else if (kind === 'flag') {
  const all = require('flag-icons/country.json');
  for (const w of rest) console.log(`${w}: ${all.filter((c) => c.name.toLowerCase().includes(w.toLowerCase())).map((c) => `${c.code.toUpperCase()} (${c.name})`).join(', ') || 'nothing'}`);
} else if (kind === 'photo' && rest.length === 2) {
  const [words, video] = rest; if (!/^[\w-]+$/.test(video)) throw new Error('Give the name of the video folder.');
  const dir = path.resolve('videos', video), tmp = path.join(dir, '.cache', 'photos'), list = path.join(tmp, 'list.json'); await fs.access(dir);
  const get = async (u, tries = 2) => {
    const r = await fetch(u, { headers: { 'user-agent': 'short-video-tool/1.0' } });
    if (r.status === 429 && tries) { await new Promise((ok) => setTimeout(ok, Math.min(30, Number(r.headers.get('retry-after')) || 5) * 1000)); return get(u, tries - 1); }
    if (r.status === 429) throw new Error('The photo library is busy. Try again in a few minutes.');
    if (!r.ok) throw new Error(`Wikimedia Commons answered ${r.status}`); return r;
  };
  const text = (h) => (h ?? '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const bin = await ffmpegPath(), ff = (...a) => { const r = spawnSync(bin, ['-v', 'error', '-y', ...a]); if (r.status) throw new Error(String(r.stderr).slice(-300)); };
  if (!take) {
    const q = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '40', gsrsearch: `${words} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata' });
    const answer = await (await get(`https://commons.wikimedia.org/w/api.php?${q}`)).json(); if (answer.error) throw new Error(`The photo library said: ${answer.error.info}`);
    const pages = Object.values(answer.query?.pages ?? {}).sort((a, b) => a.index - b.index);
    const found = pages.flatMap((p) => {
      const i = p.imageinfo?.[0], m = i?.extmetadata ?? {}, licence = text(m.LicenseShortName?.value);
      // Only pictures that anyone may use and change: public domain, CC0 and CC BY.
      if (!i || !/^(public domain|cc0|cc by \d)/i.test(licence) || !/jpeg|png|webp/.test(i.mime) || i.width < 900 || i.size > 25e6) return [];
      return [{ title: p.title.replace(/^File:|\.\w+$/g, ''), about: text(m.ImageDescription?.value).slice(0, 160), by: text(m.Artist?.value).slice(0, 80) || 'Unknown', licence, page: i.descriptionurl, url: i.url, size: `${i.width}x${i.height}` }];
    }).slice(0, 6);
    if (!found.length) { console.log('No free photo found. Try simpler words, or the name of a place, person or thing.'); process.exit(0); }
    await fs.rm(tmp, { recursive: true, force: true }); await fs.mkdir(tmp, { recursive: true });
    for (const [n, f] of found.entries()) { // one at a time, to go easy on a free service
      const raw = path.join(tmp, `raw${n}`); await fs.writeFile(raw, Buffer.from(await (await get(f.url)).arrayBuffer()));
      ff('-i', raw, '-vf', "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease", '-frames:v', '1', '-q:v', '2', path.join(tmp, `${n + 1}.jpg`)); await fs.rm(raw);
    }
    ff('-i', path.join(tmp, '%d.jpg'), '-vf', 'scale=480:360:force_original_aspect_ratio=decrease,pad=480:360:(ow-iw)/2:(oh-ih)/2,tile=3x2', '-frames:v', '1', path.join(tmp, 'sheet.jpg'));
    await fs.writeFile(list, JSON.stringify(found, null, 2));
    found.forEach((f, n) => console.log(`${n + 1}. ${f.title} (${f.size}, ${f.licence}, by ${f.by})\n   ${f.about}`));
    console.log(`Look at them, left to right, top to bottom: ${path.join(tmp, 'sheet.jpg')}`);
  } else {
    const f = JSON.parse(await fs.readFile(list, 'utf8').catch(() => '[]'))[take - 1]; if (!f || !/^[\w-]+$/.test(as ?? '')) throw new Error('Search first, then use --take with a number from the list and --as with a short name.');
    const credits = path.join(dir, 'credits.json'), old = JSON.parse(await fs.readFile(credits, 'utf8').catch(() => '[]'));
    await fs.mkdir(path.join(dir, 'assets'), { recursive: true }); await fs.copyFile(path.join(tmp, `${take}.jpg`), path.join(dir, 'assets', `${as}.jpg`));
    await fs.writeFile(credits, JSON.stringify([...old.filter((c) => c.file !== `assets/${as}.jpg`), { file: `assets/${as}.jpg`, title: f.title, by: f.by, licence: f.licence, page: f.page }], null, 2));
    console.log(`Saved assets/${as}.jpg. Its credit is in credits.json and goes into the post text.`);
  }
} else if (kind === 'sharpen' && rest.length) {
  // Four times as many pixels, for a small product photo. A small model guesses the fine detail, so the label must be checked.
  const file = path.resolve(rest[0]), to = file.replace(/\.\w+$/, '-sharp.png'), lib = await import('@huggingface/transformers'), T = lib.default?.env ? lib.default : lib; T.env.cacheDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'models');
  const im = await T.RawImage.read(file); if (Math.max(im.width, im.height) > 1000) { console.log('This photo is large enough already.'); process.exit(0); }
  console.log('Sharpening. The first time it downloads a small model, and it can take a few minutes.'); const out = await (await T.pipeline('image-to-image', 'Xenova/swin2SR-realworld-sr-x4-64-bsrgan-psnr', { dtype: 'fp32' }))(im); await out.save(to);
  console.log(`Saved ${to}, ${out.width}x${out.height}. Compare it with the first photo: every word on the label must be the same. If one changed, use the first photo.`); process.exit(0);
} else if (kind === 'beat' && rest.length) {
  const { bpm, first } = tempo(await ffmpegPath(), path.resolve(rest[0]));
  console.log(`About ${bpm} beats a minute, the first at ${first} s. Put "bpm": ${bpm} and "musicStart": ${first} in video.json. If the cuts feel off, half or double the number may be the right one: ${bpm / 2} or ${bpm * 2}.`);
} else if (kind === 'look' && rest.length) {
  const file = path.resolve(rest[0]), sheet = path.resolve('videos', '.look', `${path.basename(file)}.jpg`); await fs.mkdir(path.dirname(sheet), { recursive: true });
  const r = spawnSync(await ffmpegPath(), ['-v', 'error', '-y', '-t', '20', '-i', file, '-vf', 'fps=1,scale=360:-2,tile=5x4', '-frames:v', '1', sheet]); if (r.status) throw new Error(String(r.stderr).slice(-300));
  console.log(`One frame for each second, left to right: ${sheet}`);
} else { console.log('Usage: node find.mjs icon|line|flag <words>, node find.mjs look <clip>, node find.mjs beat <music>, node find.mjs sharpen <photo>, or node find.mjs photo "<words>" <video> [--take <number> --as <name>]'); process.exit(1); }
