// Run from the folder that holds videos/. <video> is the name of a folder inside it.
// node make.mjs <video>            full video with voice
// node make.mjs <video> --draft    no voice, estimated timing (quick look)
// node make.mjs <video> --stills   one contact sheet of stills instead of a video (--chapter=2 for one chapter of a long video)
// node make.mjs <video> --check    compares it with earlier videos and looks for scenes that stand still
// node make.mjs <video> --post     cover image, subtitles and post text, from post.json
// node make.mjs <video> --anyway   full video although the check found something. Only when the person says so.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { buildTimeline, sound, wav, modelsIn, when } from './lib/audio.mjs';
import { loadVideo, sceneCode, chapterTimes } from './lib/plan.mjs';
import { compare, remember, adLabel } from './lib/original.mjs';
import { openPages, renderParts, master, shot, cover, motion, ffmpegPath, clipFrames } from './lib/render.mjs';
import { checkPost, postText, subtitles } from './lib/post.mjs';
import { TRACKS, isTrack, isFile } from './lib/music.mjs';
import { voiceOf } from './lib/voices.mjs';
import { checkReference } from './lib/reference.mjs';

// Show a short message instead of a wall of library code.
for (const e of ['uncaughtException', 'unhandledRejection']) process.prependListener(e, (x) => { console.error('Failed:', String(x?.message ?? x).slice(0, 600), x?.cause?.message ?? ''); process.exit(1); });

const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), name = args.find((a) => !a.startsWith('--'));
const draft = args.includes('--draft'), stills = args.includes('--stills'), post = args.includes('--post'), check = args.includes('--check');
if (!name || !/^[\w-]+$/.test(name)) { console.error('Usage: node make.mjs <video> [--draft | --stills | --check | --post]'); process.exit(1); }

const dir = path.resolve('videos', name), out = path.join(dir, 'out');
const video = await loadVideo(dir), long = video.format === 'long', code = await sceneCode(dir);
const ref = checkReference(video.reference); if (ref.bad.length) throw new Error(`video.json needs fixing:\n- ${ref.bad.join('\n- ')}`); if (ref.note && !post) console.log(`  NOTE: ${ref.note}`);
await fs.mkdir(out, { recursive: true });
const mark = video.watermark;
if (mark && !mark.text === !mark.image) throw new Error('watermark needs either "text" or "image"');
if (mark?.image) await fs.access(path.join(dir, mark.image)).catch(() => { throw new Error(`The logo is missing: ${path.join(dir, mark.image)}`); });
const credits = JSON.parse(await fs.readFile(path.join(dir, 'credits.json'), 'utf8').catch(() => '[]'));
const details = post && checkPost({ long, ...JSON.parse(await fs.readFile(path.join(dir, 'post.json'), 'utf8')), credits, voiceCredit: voiceOf(video).model?.credit });
await modelsIn(path.join(root, '..', 'models'));
const bin = await ffmpegPath();

if (isFile(video.music)) await fs.access(path.join(dir, video.music)).catch(() => { throw new Error(`The music file is missing: ${path.join(dir, video.music)}`); });
else if (typeof video.music === 'string' && !isTrack(video.music)) throw new Error(`There is no music called "${video.music}". Use ${Object.keys(TRACKS).join(', ')}, or a file such as assets/song.mp3.`);
if (video.voice === 'none' && isFile(video.music) && !video.bpm) throw new Error('Set "bpm" for your own music, so that the pictures move with it. Find it with: find beat <file>');
console.log(video.voice === 'none' ? '1/3 timing (music only)' : '1/3 voice');
const { timeline, track } = await buildTimeline(video, { cacheDir: path.join(dir, '.cache'), draft });
console.log(`  ${timeline.duration.toFixed(1)} seconds`);
const off = video.length ? timeline.duration - video.length : 0;
if (Math.abs(off) > video.length * 0.1) console.log(`  NOTE: ${Math.abs(off).toFixed(0)} seconds ${off > 0 ? 'over' : 'under'} the ${video.length} asked for. ${off > 0 ? 'Cut' : 'Add'} about ${timeline.q ? `${Math.round(Math.abs(off) / timeline.q)} musical beats` : `${Math.round(Math.abs(off) * 2.8)} words`}.`);
Object.assign(timeline, { format: video.format, files: video.files, tone: video.tone, motion: video.motion, captions: video.captions, ad: adLabel(video) }); timeline.style = video.style; timeline.borders = video.borders; timeline.colors = video.colors; timeline.watermark = video.watermark;

// Pictures and clips the person gave must show up in the video.
const files = await fs.readdir(path.join(dir, 'assets')).catch(() => []);
for (const m of video.media ?? []) {
  if (!files.includes(path.basename(m))) throw new Error(`The file is missing: ${path.join(dir, m)}`);
  if (!code.includes(path.basename(m))) console.log(`  NOTE: ${m} is not used in the scenes yet.`);
}
for (const f of files) if (/\.(mp4|mov|webm|m4v)$/i.test(f)) await clipFrames(bin, path.join(dir, 'assets', f), path.join(dir, '.cache', 'clips', 'assets', f));

const { pages, close } = await openPages(path.join(root, 'engine'), dir, timeline, stills || post ? 1 : 4);
try {
  if (check || !(post || stills || draft)) {
    const still = [];
    for (const b of timeline.beats) if ((await motion(pages[0], b.id)) < 0.006) still.push(b.id);
    const { fix, think } = await compare(path.resolve('videos'), name, video, code, still, args.find((a) => a.startsWith('--with='))?.slice(7).split(',') ?? []);
    for (const x of fix) console.log(`  CHANGE: ${x}`); for (const x of think) console.log(`  THINK ABOUT: ${x}`);
    if (!fix.length) console.log('  Original enough next to your earlier videos.');
    if (fix.length && !args.includes('--anyway') && !check) { console.log('Stopped before the final render. Fix the CHANGE lines, then run it again.'); process.exitCode = 3; }
    if (fix.length && args.includes('--strict')) process.exitCode = 3; // bulk counts these
    if (check || process.exitCode) throw 0;
  }
  if (post) {
    await fs.writeFile(path.join(out, 'cover.jpg'), await cover(pages[0], when(timeline, details.cover.at), details.cover.lines));
    await fs.writeFile(path.join(out, 'subtitles.srt'), subtitles(timeline, long));
    const extra = { long, ad: adLabel(video), brand: video.product?.brand ?? video.product?.name ?? '', paid: ['paid', 'gifted'].includes(video.product?.link), sources: video.sources ?? [], chapters: chapterTimes(video, timeline) };
    checkPost({ ...details, ...extra });
    await fs.writeFile(path.join(out, 'extra.json'), JSON.stringify(extra)); // the upload adds these to the description
    await fs.writeFile(path.join(out, 'post.txt'), postText({ ...details, ...extra }));
    console.log(`Done: cover.jpg, subtitles.srt and post.txt in ${out}`);
  } else if (stills) {
    // Three moments from every beat, side by side. A long video gets one sheet for each chapter.
    const only = args.find((x) => x.startsWith('--chapter='))?.slice(10), parts = video.chapters ? video.chapters.map((c, i) => [`stills-${i + 1}.jpg`, video.beats.filter((x) => x.chapter === i).map((x) => x.id)]).filter((_, i) => !only || only === String(i + 1)) : [['stills.jpg', video.beats.map((x) => x.id)]];
    for (const [file, ids] of parts) {
      const tmp = await fs.mkdtemp(path.join(out, 'stills-')); let n = 0;
      for (const b of timeline.beats.filter((x) => ids.includes(x.id))) for (const p of [0.2, 0.55, 0.92])
        await fs.writeFile(path.join(tmp, `${String(n++).padStart(3, '0')}.jpg`), await shot(pages[0], b.start + (b.end - b.start) * p));
      const sheet = path.join(out, file);
      const r = spawnSync(bin, ['-y', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=${long ? 480 : 360}:-1,tile=6x${Math.ceil(n / 6)}`, '-frames:v', '1', sheet]);
      await fs.rm(tmp, { recursive: true });
      if (r.status) throw new Error(String(r.stderr).slice(-800));
      console.log(`Done: ${sheet}`);
    }
  } else {
    console.log('2/3 sound');
    const raw = path.join(out, 'mix.wav'), audio = path.join(out, 'audio.wav');
    const s = sound(track, video, timeline, { bin, dir }); await fs.writeFile(raw, wav(s.data, s.rate, s.channels));
    await master(bin, raw, audio); await fs.rm(raw);
    console.log('3/3 picture');
    const file = path.join(out, `${name}${draft ? '-draft' : ''}.mp4`);
    await renderParts(bin, pages, timeline, video, dir, path.join(root, 'engine'), audio, file);
    if (!draft) await remember(path.resolve('videos'), name, video);
    console.log(`Done: ${file}`);
  }
} catch (e) { if (e !== 0) throw e; } finally { await close(); }
