// Run from the folder that holds videos/. <video> is the name of a folder inside it.
// node make.mjs <video>            full video with voice
// node make.mjs <video> --draft    no voice, estimated timing (quick look)
// node make.mjs <video> --stills   one contact sheet of stills instead of a video
// node make.mjs <video> --post     cover image, subtitles and post text, from post.json
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { buildTimeline, mix, wav, modelsIn, when } from './lib/audio.mjs';
import { openPages, render, master, shot, cover, ffmpegPath, clipFrames } from './lib/render.mjs';
import { checkPost, postText, subtitles } from './lib/post.mjs';
import { voiceOf } from './lib/voices.mjs';

// Show a short message instead of a wall of library code.
for (const e of ['uncaughtException', 'unhandledRejection']) process.prependListener(e, (x) => { console.error('Failed:', String(x?.message ?? x).slice(0, 600), x?.cause?.message ?? ''); process.exit(1); });

const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), name = args.find((a) => !a.startsWith('--'));
const draft = args.includes('--draft'), stills = args.includes('--stills'), post = args.includes('--post');
if (!name || !/^[\w-]+$/.test(name)) { console.error('Usage: node make.mjs <video> [--draft | --stills | --post]'); process.exit(1); }

const dir = path.resolve('videos', name), out = path.join(dir, 'out');
const video = JSON.parse(await fs.readFile(path.join(dir, 'video.json'), 'utf8'));
await fs.mkdir(out, { recursive: true });
const mark = video.watermark;
if (mark && !mark.text === !mark.image) throw new Error('watermark needs either "text" or "image"');
if (mark?.image) await fs.access(path.join(dir, mark.image)).catch(() => { throw new Error(`The logo is missing: ${path.join(dir, mark.image)}`); });
const credits = JSON.parse(await fs.readFile(path.join(dir, 'credits.json'), 'utf8').catch(() => '[]'));
const details = post && checkPost({ ...JSON.parse(await fs.readFile(path.join(dir, 'post.json'), 'utf8')), credits, voiceCredit: voiceOf(video).model?.credit });
await modelsIn(path.join(root, '..', 'models'));
const bin = await ffmpegPath();

console.log('1/3 voice');
const { timeline, track } = await buildTimeline(video, { cacheDir: path.join(dir, '.cache'), draft });
console.log(`  ${timeline.duration.toFixed(1)} seconds`);
const off = video.length ? timeline.duration - video.length : 0;
if (Math.abs(off) > video.length * 0.1) console.log(`  NOTE: ${Math.abs(off).toFixed(0)} seconds ${off > 0 ? 'over' : 'under'} the ${video.length} asked for. ${off > 0 ? 'Cut' : 'Add'} about ${Math.round(Math.abs(off) * 2.8)} words.`);
timeline.style = video.style; timeline.borders = video.borders; timeline.colors = video.colors; timeline.watermark = video.watermark;

// Pictures and clips the person gave must show up in the video.
const files = await fs.readdir(path.join(dir, 'assets')).catch(() => []), drawn = await fs.readFile(path.join(dir, 'scenes.js'), 'utf8');
for (const m of video.media ?? []) {
  if (!files.includes(path.basename(m))) throw new Error(`The file is missing: ${path.join(dir, m)}`);
  if (!drawn.includes(path.basename(m))) console.log(`  NOTE: ${m} is not used in scenes.js yet.`);
}
for (const f of files) if (/\.(mp4|mov|webm|m4v)$/i.test(f)) await clipFrames(bin, path.join(dir, 'assets', f), path.join(dir, '.cache', 'clips', 'assets', f));

const { pages, close } = await openPages(path.join(root, 'engine'), dir, timeline, stills || post ? 1 : 4);
try {
  if (post) {
    await fs.writeFile(path.join(out, 'cover.jpg'), await cover(pages[0], when(timeline, details.cover.at), details.cover.lines));
    await fs.writeFile(path.join(out, 'subtitles.srt'), subtitles(timeline));
    await fs.writeFile(path.join(out, 'post.txt'), postText(details));
    console.log(`Done: cover.jpg, subtitles.srt and post.txt in ${out}`);
  } else if (stills) {
    // Three moments from every beat, side by side.
    const tmp = await fs.mkdtemp(path.join(out, 'stills-')); let n = 0;
    for (const b of timeline.beats) for (const p of [0.2, 0.55, 0.92])
      await fs.writeFile(path.join(tmp, `${String(n++).padStart(3, '0')}.jpg`), await shot(pages[0], b.start + (b.end - b.start) * p));
    const sheet = path.join(out, 'stills.jpg');
    const r = spawnSync(bin, ['-y', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=360:-1,tile=6x${Math.ceil(n / 6)}`, '-frames:v', '1', sheet]);
    await fs.rm(tmp, { recursive: true });
    if (r.status) throw new Error(String(r.stderr).slice(-800));
    console.log(`Done: ${sheet}`);
  } else {
    console.log('2/3 sound');
    const raw = path.join(out, 'mix.wav'), audio = path.join(out, 'audio.wav');
    await fs.writeFile(raw, wav(mix(track, video, timeline)));
    await master(bin, raw, audio); await fs.rm(raw);
    console.log('3/3 picture');
    const file = path.join(out, `${name}${draft ? '-draft' : ''}.mp4`);
    await render(bin, pages, timeline, video.fps ?? 30, audio, file);
    console.log(`Done: ${file}`);
  }
} finally { await close(); }
