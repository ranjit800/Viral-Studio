// The YouTube video a person likes. The tool never downloads it: Claude looks at it in a browser and writes down what it saw.

/** The plain address of one YouTube video, without tracking codes. Null for anything else, such as a channel or a playlist. The question screen has the same rule. */
export function youtube(text) {
  const s = String(text ?? '').trim(); let u; try { u = new URL(/^https?:/i.test(s) ? s : `https://${s}`); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www|m|music)\./, ''), part = u.pathname.split('/').filter(Boolean);
  const id = host === 'youtu.be' ? part[0] : /^youtube(-nocookie)?\.com$/.test(host) ? (['shorts', 'embed', 'live', 'v'].includes(part[0]) ? part[1] : part[0] === 'watch' ? u.searchParams.get('v') : null) : null;
  if (!/^[\w-]{11}$/.test(id ?? '')) return null;
  return { id, link: part[0] === 'shorts' ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}` };
}

/** Asks YouTube's public oEmbed service for the title and channel. state: ok, missing, closed (private or not shown elsewhere) or unknown (no answer). */
export async function about(text) {
  const v = youtube(text); if (!v) return { state: 'wrong' };
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v.id}`)}`, { signal: AbortSignal.timeout(8000) });
    if (r.ok) { const j = await r.json(); return { state: 'ok', ...v, title: String(j.title ?? ''), by: String(j.author_name ?? '') }; }
    return { state: r.status === 400 || r.status === 404 ? 'missing' : r.status === 401 || r.status === 403 ? 'closed' : 'unknown', ...v };
  } catch { return { state: 'unknown', ...v }; }
}

const GUIDES = ['look', 'pace', 'motion', 'story'];
/** Checks "reference" in video.json or bulk.json. It must say honestly whether Claude saw the video, and what this one does differently. */
export function checkReference(r) {
  if (!r) return { bad: [], note: '' }; const bad = [], said = (x) => typeof x === 'string' && x.trim().split(/\s+/).length >= 4;
  if (!youtube(r.link)) bad.push('reference.link must be the address of one YouTube video');
  if (!['browser', 'pictures', 'words', 'no'].includes(r.seen)) bad.push('reference.seen is "browser" (you watched it), "pictures" (screenshots or a recording from the person), "words" (they described it) or "no"');
  if (['browser', 'pictures'].includes(r.seen) && !(r.moments?.length >= 4 && r.moments.every((m) => said(m)))) bad.push('reference.moments needs what you saw at four moments or more, such as "0:03 the can drops in from the top, orange behind it"');
  if (r.seen && r.seen !== 'no') { if (!GUIDES.some((k) => said(r[k]))) bad.push(`reference needs what you take from it, in ${GUIDES.join(', ')}`); if (!(r.different?.length >= 2 && r.different.every(said))) bad.push('reference.different needs two things or more that this video does in its own way'); }
  if (r.seen === 'no' && GUIDES.some((k) => r[k])) bad.push('reference.seen is "no", so leave out look, pace, motion and story. Nothing about the video may be guessed');
  return { bad, note: r.seen === 'no' ? 'The reference video was not viewed. Tell the person plainly that this video does not follow it.' : r.seen === 'words' ? 'The reference video was not viewed, only described. Tell the person plainly.' : '' };
}
