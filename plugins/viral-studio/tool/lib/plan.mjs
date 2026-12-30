// Reads a video's folder. A long video keeps its beats in chapters, and may keep its scenes in one file for each chapter.
import fs from 'node:fs/promises';
import path from 'node:path';

export async function loadVideo(dir) {
  const video = JSON.parse(await fs.readFile(path.join(dir, 'video.json'), 'utf8'));
  if (video.format && !['short', 'long'].includes(video.format)) throw new Error('format is "short" or "long"');
  if (video.chapters) {
    if (video.beats) throw new Error('Use "beats" or "chapters", not both.');
    video.chapters.forEach((c) => { if (!c.title || !c.beats?.length) throw new Error('Every chapter needs a "title" and "beats".'); });
    video.beats = video.chapters.flatMap((c, chapter) => c.beats.map((b) => ({ ...b, chapter })));
  }
  const seen = new Set();
  for (const b of video.beats) { if (!/^[\w-]+$/.test(b.id ?? '') || seen.has(b.id)) throw new Error(`Every beat needs its own id. Check "${b.id}".`); seen.add(b.id); }
  video.files = await sceneFiles(dir);
  return video;
}

/** scenes.js, or every .js file in scenes/. Files that start with _ are shared helpers. */
export async function sceneFiles(dir) {
  const many = (await fs.readdir(path.join(dir, 'scenes')).catch(() => [])).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort().map((f) => `scenes/${f}`);
  if (many.length) return many;
  await fs.access(path.join(dir, 'scenes.js')).catch(() => { throw new Error(`There is no scenes.js in ${dir}`); });
  return ['scenes.js'];
}
/** The drawing code of a video as one text. */
export async function sceneCode(dir) {
  const many = (await fs.readdir(path.join(dir, 'scenes')).catch(() => [])).filter((f) => f.endsWith('.js')).map((f) => `scenes/${f}`);
  return (await Promise.all((many.length ? many : ['scenes.js']).map((f) => fs.readFile(path.join(dir, f), 'utf8').catch(() => '')))).join('\n');
}

/** Second each chapter starts, for the description. YouTube wants at least three, the first at 0:00, each 10 seconds or longer. */
export function chapterTimes(video, timeline) {
  if (!video.chapters) return [];
  const list = video.chapters.map((c, i) => ({ title: c.title, at: i ? timeline.beats.find((b) => b.id === c.beats[0].id).start : 0 }));
  const ok = list.length >= 3 && list.every((c, i) => (list[i + 1]?.at ?? timeline.duration) - c.at >= 10);
  return ok ? list : [];
}
export const clock = (s) => { const n = Math.floor(s), h = Math.floor(n / 3600), z = (x) => String(x).padStart(2, '0'); return `${h ? `${h}:${z(Math.floor(n / 60) % 60)}` : Math.floor(n / 60)}:${z(n % 60)}`; };
