// Post details: checks them against each app's limits and writes them out ready to paste.
import { clock } from './plan.mjs';
const LIMITS = { youtubeTitle: 100, youtubeDescription: 5000, youtubeTags: 500, caption: 2200, hashtags: 5 };
const tags = (list) => list.map((t) => `#${t.replace(/^#/, '')}`).join(' ');

const notice = (p) => (p.ad ? `${p.ad === 'Ad' && p.paid ? 'Ad, paid partnership' : p.ad}${p.brand ? `: ${p.brand}` : ''}` : ''); // first, so that no app cuts it off
const credits = (p) => (p.credits?.length ? `Photos (Wikimedia Commons):\n${p.credits.map((c) => `${c.title}, by ${c.by}, ${c.licence}: ${c.page}`.replace(/[<>]/g, '')).join('\n')}` : '');
export const youtubeDescription = (p) => [notice(p), p.youtube.description, p.chapters?.length ? `Chapters:\n${p.chapters.map((c) => `${clock(c.at)} ${c.title}`).join('\n')}` : '', p.sources?.length ? `Sources:\n${p.sources.join('\n')}` : '', credits(p), p.voiceCredit, tags(p.youtube.hashtags)].filter(Boolean).join('\n\n');
const caption = (x, p) => [p ? notice(p) : '', x.caption, p?.credits?.length ? `Photos: ${[...new Set(p.credits.map((c) => `${c.by} (${c.licence})`))].join(', ')}, Wikimedia Commons` : '', p?.voiceCredit, tags(x.hashtags)].filter(Boolean).join('\n\n');

export function checkPost(p) {
  const bad = [];
  const need = (ok, msg) => ok || bad.push(msg);
  need(p.cover?.at && p.cover?.lines?.length >= 1 && p.cover.lines.length <= 3, 'cover needs "at" and 1 to 3 "lines"');
  for (const k of p.long ? ['youtube'] : ['youtube', 'instagram', 'tiktok']) {
    if (!p[k]) { bad.push(`"${k}" is missing`); continue; }
    const h = p[k].hashtags ?? [];
    need(h.length >= 1 && h.length <= LIMITS.hashtags, `${k}: use 1 to ${LIMITS.hashtags} hashtags`);
    need(h.every((t) => /^#?[\p{L}\p{M}\p{N}_]+$/u.test(t)), `${k}: hashtags can't have spaces or symbols`);
  }
  if (!bad.length) {
    const y = p.youtube;
    need(y.titles?.length, 'youtube: at least one title');
    y.titles?.forEach((t) => need(t.length <= LIMITS.youtubeTitle && !/[<>]/.test(t), `youtube title is over ${LIMITS.youtubeTitle} characters or has < or >: ${t}`));
    need(Buffer.byteLength(youtubeDescription(p)) <= LIMITS.youtubeDescription && !/[<>]/.test(y.description), 'youtube: description is too long or has < or >');
    need((y.tags ?? []).reduce((n, t) => n + t.length + (/\s/.test(t) ? 3 : 1), 0) <= LIMITS.youtubeTags, 'youtube: tags are too long');
    for (const k of p.long ? [] : ['instagram', 'tiktok']) need(p[k].caption && caption(p[k], p).length <= LIMITS.caption, `${k}: caption is missing or over ${LIMITS.caption} characters`);
  }
  if (bad.length) throw new Error(`post.json needs fixing:\n- ${bad.join('\n- ')}`);
  return p;
}

export function postText(p) {
  const y = p.youtube, part = (t, body) => `===== ${t} =====\n\n${body}\n`;
  return [
    part(p.long ? 'YOUTUBE' : 'YOUTUBE SHORTS', `Title:\n${y.titles[0]}\n\nOther titles to try:\n${y.titles.slice(1).map((t) => `- ${t}`).join('\n') || '-'}\n\nDescription:\n${youtubeDescription(p)}\n\nTags:\n${(y.tags ?? []).join(', ')}`),
    ...(p.long ? [] : [part('INSTAGRAM REELS', caption(p.instagram, p)), part('TIKTOK', caption(p.tiktok, p))]),
    part('FIRST COMMENT', p.firstComment ?? '-'),
  ].join('\n');
}

const stamp = (t) => { const ms = Math.round(t * 1000), z = (n, w = 2) => String(n).padStart(w, '0'); return `${z(Math.floor(ms / 3600000))}:${z(Math.floor(ms / 60000) % 60)}:${z(Math.floor(ms / 1000) % 60)},${z(ms % 1000, 3)}`; };

export function subtitles(tl, long) {
  const lines = []; let cur = [];
  for (const w of tl.beats.flatMap((b) => b.words)) { cur.push(w); if (w.last || cur.length === (long ? 11 : 7)) { lines.push(cur); cur = []; } }
  return lines.map((l, i) => `${i + 1}\n${stamp(l[0].start)} --> ${stamp(l.at(-1).end)}\n${l.map((w) => w.w).join(' ')}\n`).join('\n');
}
