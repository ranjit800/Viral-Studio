// Compares a new video with the ones made before it, and says what is too similar.
// It can't know what YouTube will decide. It catches the plain cases: the same story shape, wording, look or drawings again.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sceneCode } from './plan.mjs';
import { MOTIONS, APART } from './motions.mjs';

export const STRUCTURES = {
  mystery: 'Open on something that makes no sense, then uncover the answer step by step',
  myth: 'Say what most people believe, show where it breaks, replace it',
  journey: 'Follow one thing, person or coin through every place it goes',
  timeline: 'A chain of dates, each causing the next',
  versus: 'Two sides or choices, compared on the same points',
  case: 'One real event told closely, then what it shows about the rest',
  inside: 'Take one object apart, layer by layer',
  whatif: 'Change one thing about the world and follow what breaks',
  ladder: 'A small question whose answer raises a bigger one, up to the real point',
  verdict: 'Put a claim on trial: evidence for, evidence against, your judgement',
};

export const PRODUCT = {
  problem: 'A small daily annoyance, and how this product deals with it',
  ritual: 'One day or one routine, with the product in its place',
  inside: 'What is in it, part by part, and what each part is for',
  demo: 'Watch it do one thing, start to finish',
  choose: 'Who it suits and who should buy something else',
  maker: 'Why it exists and how it is made, from its makers',
  myth: 'A belief about this kind of product, and what the pack really says',
};
export const LESSON = {
  bughunt: 'Start from code or an answer that goes wrong, and find out why',
  build: 'Make one small thing, and meet each idea when it is needed',
  predict: 'Ask the viewer to guess, pause, then show what really happens',
  compare: 'Two or three things side by side, on the same small test',
  picture: 'One everyday comparison, carried through until the point where it stops being true',
  history: 'What people did before, what hurt, and what replaced it',
  mistakes: 'The mistakes beginners make, from common to sneaky',
};
const SHAPES = { explainer: STRUCTURES, product: PRODUCT, lesson: LESSON };

/** What the ad label says for the whole video, or null. */
export const adLabel = (v) => (v.kind === 'product' ? { own: 'Ad', paid: 'Ad', gifted: 'Free gift', none: null }[v.product?.link] ?? null : null);
// Words that need the pack or the brand behind them, and words that no product video may use.
const NEVER = /\b(guarantee[ds]?|cures?|cured|100 ?(%|percent) (safe|natural|effective)|no side effects|miracle|before and after|fairer|risk[- ]free)\b/i;
const PROOF = /\b(clinically|dermatologist|doctors? recommend\w*|proven|scientifically|tested|certified|organic|natural|vegan|cruelty[- ]free|best|number one|no\.? ?1|cheapest|kills?|removes?|prevents?|treats?|heals?|reduces?|percent|%)\b/gi;
const USED = /\b(i('ve| have)? (used|tried|been using|love|switched)|my (skin|hair|face|teeth|wife|husband|friends?)|changed my life)\b/i;

// The same in Hindi and Bengali. These lists are short, so a person still has to read the script against the facts.
const NEVER_IN = /गारंटी|गारन्टी|चमत्कार|जड़ से (खत्म|ख़त्म|मिटा)|साइड इफेक्ट नहीं|100 ?(%|प्रतिशत) (सुरक्षित|असरदार)|গ্যারান্টি|গ্যারেন্টি|অলৌকিক|পার্শ্বপ্রতিক্রিয়া নেই|100 ?% (নিরাপদ|কার্যকর)/u;
const PROOF_IN = /डॉक्टर|डर्मेटोलॉजिस्ट|प्रमाणित|साबित|नेचुरल|प्राकृतिक|ऑर्गेनिक|सबसे अच्छ[ाेी]|नंबर वन|सबसे सस्त[ाेी]|हटात[ाेी]|प्रतिशत|ডাক্তার|প্রমাণিত|প্রাকৃতিক|ন্যাচারাল|অর্গানিক|সবচেয়ে ভালো|সেরা|সবচেয়ে সস্তা|শতাংশ|দূর করে/gu;
const USED_IN = /मैंने (इसे |इसको |खुद )?(इस्तेमाल|यूज़|यूज)|मेरी (त्वचा|स्किन)|मेरे (बाल|चेहरे)|আমি (এটা |এটি |নিজে )?(ব্যবহার|ইউজ)|আমার (ত্বক|স্কিন|চুল|মুখ)/u;
const EXPERT_IN = /मैं (एक )?(डॉक्टर|वकील|वैज्ञानिक|इंजीनियर|पत्रकार|प्रोफेसर)|আমি (একজন )?(ডাক্তার|আইনজীবী|বিজ্ঞানী|ইঞ্জিনিয়ার|সাংবাদিক|অধ্যাপক)/u;

const words = (t) => t.toLowerCase().replace(/[’']/g, '').match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const spoken = (v) => (v.chapters ? v.chapters.flatMap((c) => c.beats) : v.beats).map((b) => b.say ?? [b.show ?? []].flat().join('. ')).join(' ');
const groups = (w, n) => new Set(w.slice(0, Math.max(0, w.length - n + 1)).map((_, i) => w.slice(i, i + n).join(' ')));
const shared = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return a.size ? n / a.size : 0; };
const lines = (code) => new Set(code.split('\n').map((l) => l.replace(/\/\/.*$/, '').replace(/\s+/g, '')).filter((l) => l.length > 30 && !/^(import|export|\}|\/?\*)/.test(l)));

/** Every finished video in videos/, oldest first. history.json also remembers deleted ones. */
async function past(videos) {
  const file = path.join(videos, 'history.json'), known = new Map(JSON.parse(await fs.readFile(file, 'utf8').catch(() => '[]')).map((v) => [v.name, v]));
  for (const name of await fs.readdir(videos).catch(() => [])) {
    const dir = path.join(videos, name), made = await fs.stat(path.join(dir, 'out', `${name}.mp4`)).catch(() => null); if (!made) continue;
    try { known.set(name, entry(name, JSON.parse(await fs.readFile(path.join(dir, 'video.json'), 'utf8')), known.get(name)?.made ?? made.mtime.toISOString())); } catch {}
  }
  return [...known.values()].sort((a, b) => a.made.localeCompare(b.made));
}
const entry = (name, v, made) => ({ name, made, kind: v.kind ?? 'explainer', title: v.title, format: v.format ?? 'short', style: v.style ?? 'cut', tone: v.tone ?? null, ...(v.motion && { motion: v.motion, music: v.music }), structure: v.structure ?? null, angle: v.angle ?? null, text: spoken(v) });

export async function remember(videos, name, video) {
  const all = await past(videos), old = all.find((v) => v.name === name), next = entry(name, video, old?.made ?? new Date().toISOString());
  await fs.writeFile(path.join(videos, 'history.json'), JSON.stringify([...all.filter((v) => v.name !== name), next].sort((a, b) => a.made.localeCompare(b.made)), null, 1));
}
export const history = past;

/** The ads before this one in the same run of bulk. They count, although they may not be rendered yet. */
const together = (videos, run, all) => Promise.all(run.map(async (n) => entry(n, JSON.parse(await fs.readFile(path.join(videos, n, 'video.json'), 'utf8')), all.find((v) => v.name === n)?.made ?? '')));
/** Returns { fix: [...], think: [...] }. fix stops the final render. run: names of the ads before it in the same run. */
export async function compare(videos, name, video, code, still = [], run = []) {
  const all = await past(videos), me = all.findIndex((v) => v.name === name), older = me < 0 ? all : all.slice(0, me), before = [...older.filter((v) => !run.includes(v.name)), ...(await together(videos, run, all))], last = before.at(-1), fix = [], think = [];
  const text = spoken(video), w = words(text), now = entry(name, video, '');
  // Its own story and view
  if (!video.angle?.text || words(video.angle.text).length < 6) fix.push('It has no point of view. Put the view this video argues for in "angle": { "text": "...", "from": "person" }. If the person gave none, research the topic and choose one, with "from": "claude".');
  else if (video.angle.from !== 'person') think.push('You chose the point of view yourself. Say it in one line when you show the video, so that the person can change it.');
  const kind = video.kind === 'story' ? 'explainer' : video.kind ?? 'explainer', shapes = SHAPES[kind]; if (!shapes) throw new Error(`kind is ${Object.keys(SHAPES).join(', ')}`);
  if (!shapes[video.structure]) fix.push(`Set "structure" to the shape of the story: ${Object.keys(shapes).join(', ')}.`);
  if (kind === 'explainer' && (video.sources?.length ?? 0) < 2) fix.push('List at least two web pages you checked in "sources".');
  if (kind === 'lesson') { if (!video.sources?.length) fix.push('List the official documentation you checked in "sources".'); if (/terminal\(/.test(code) && !/\.rows\b/.test(code)) fix.push('The output on screen is typed by hand. Put the code in code/, run "code", and show snippet(...).rows.'); }
  if (kind === 'product') {
    const p = video.product ?? {}, facts = p.facts ?? [], known = facts.map((f) => f.text ?? '').join(' ').toLowerCase();
    if (!p.name) fix.push('Set "product": { "name", "brand", "link", "facts" }.');
    if (!['own', 'paid', 'gifted', 'none'].includes(p.link)) fix.push('Set "product.link" to own, paid, gifted or none. Ask the person; an ad must say that it is one.');
    if (!(video.media ?? []).some((m) => /\.(png|jpe?g|webp|gif|mp4|mov|m4v|webm)$/i.test(m))) fix.push('There is no real photo of the product in "media". Ask for one. Never draw the product.');
    if (!facts.length || facts.some((f) => !f.text || !['pack', 'brand', 'person', 'web'].includes(f.from))) fix.push('List what is known in "product.facts": [{ "text", "from": "pack", "brand", "person" or "web" }].');
    const never = NEVER.exec(text) ?? NEVER_IN.exec(text); if (never) fix.push(`"${never[0]}" is a promise no product video should make. Take it out.`);
    const bare = [...new Set([...(text.match(PROOF) ?? []), ...(text.match(PROOF_IN) ?? [])].map((x) => x.toLowerCase()))].filter((x) => !known.includes(x)); if (bare.length) fix.push(`These claims are not in "product.facts": ${bare.join(', ')}. Take them out, or add the line from the pack or brand that says so.`);
    const used = USED.exec(text) ?? USED_IN.exec(text); if (used && !p.used) fix.push(`"${used[0]}" sounds like somebody's own experience. Only say it if the person really used it and said so. Then set "product.used" to what they told you.`);
    if (video.language && video.language !== 'en') think.push('The claim check knows only a few Hindi and Bengali words. Read every sentence against "product.facts" yourself.');
  }
  if (/\b(as an?|i am an?|im an?|speaking as an?) ((\w+ ){0,2})(doctor|lawyer|expert|economist|historian|scientist|professor|analyst|advisor|adviser|therapist|engineer|journalist|officer|soldier|diplomat)\b/i.test(text.replace(/[’']/g, '')) || EXPERT_IN.test(text)) fix.push('The voice claims to be a human expert. YouTube names this for health, law, money and politics. Quote a real, named source instead.');
  // Against earlier videos. Two ads that move in different ways don't look alike, although both are "studio".
  const ads = before.filter((v) => v.motion), moved = now.motion && last?.motion !== now.motion;
  if (video.motion && !MOTIONS[video.motion]) fix.push(`There is no motion "${video.motion}". Use ${Object.keys(MOTIONS).join(', ')}.`);
  if (now.motion && ads.slice(-(APART - 1)).some((v) => v.motion === now.motion)) fix.push(`The motion "${now.motion}" was used in one of the last ${APART - 1} ads. Choose one of: ${Object.keys(MOTIONS).filter((m) => !ads.slice(-(APART - 1)).some((v) => v.motion === m)).join(', ')}.`);
  if (now.motion && ads.at(-1)?.music === now.music) think.push(`The last ad had the same music (${now.music}).`);
  if (last && last.structure && last.structure === now.structure && last.style === now.style && !moved) fix.push(`Same story shape (${now.structure}) and same style (${now.style}) as the last video, "${last.title}". Change one of them.`);
  else if (last && last.structure && last.structure === now.structure && !now.motion) think.push(`Same story shape (${now.structure}) as the last video. Would another one suit the topic better?`);
  if (last && last.style === now.style && (last.tone ?? 'first') === (now.tone ?? 'first') && !moved) fix.push(`Same look (${now.style}, ${now.tone ?? 'first tone'}) as the last video. Set another "tone", or another style if the topic allows.`);
  if (before.slice(-5).filter((v) => v.style === now.style).length >= 4 && !now.motion) think.push(`${now.style} was used in most of the last five videos. Consider another style.`);
  const open = w.slice(0, 3).join(' '), mine = groups(w, 6), mineCode = lines(code);
  for (const v of before) {
    const o = words(v.text);
    if (o.slice(0, 3).join(' ') === open) fix.push(`It opens with the same words as "${v.title}": "${open}...". Write a new opening.`);
    const s = shared(mine, groups(o, 6)); if (s > 0.06) fix.push(`${Math.round(s * 100)}% of the wording also appears in "${v.title}". Rewrite the shared sentences.`);
    if (w.length > 40 && o.length > 40 && shared(new Set(w.slice(-8)), new Set(o.slice(-8))) > 0.7) think.push(`It ends almost like "${v.title}". A fixed sign-off is fine, but the last thought should be new.`);
    const c = await sceneCode(path.join(videos, v.name)).then(lines); const k = c.size ? shared(mineCode, c) : 0;
    if (mineCode.size > 8 && k > 0.25) fix.push(`${Math.round(k * 100)}% of the drawing code is the same as in "${v.title}". Draw new scenes for this topic.`);
  }
  // Nor may it be one of the plugin's own examples with new words
  const shown = new URL('../examples/', import.meta.url);
  const folders = async (sub = '') => (await fs.readdir(new URL(sub, shown), { withFileTypes: true }).catch(() => [])).filter((d) => d.isDirectory() && d.name !== 'styles').map((d) => ({ name: d.name, dir: path.join(fileURLToPath(shown), sub, d.name) }));
  for (const ex of [...await folders(), ...await folders('styles/')].filter((d) => d.name !== name)) {
    const c = lines(await sceneCode(ex.dir)), k = c.size && mineCode.size > 8 ? shared(mineCode, c) : 0;
    if (k > 0.25) fix.push(`${Math.round(k * 100)}% of the drawing code is copied from the example "${ex.name}". Draw new scenes for this topic.`);
  }
  // Not a slideshow
  if (still.length > video.beats.length * 0.25) fix.push(`Nothing much moves in ${still.length} of ${video.beats.length} scenes: ${still.join(', ')}. YouTube names image slideshows. Animate them.`);
  else if (still.length) think.push(`Nothing much moves in: ${still.join(', ')}.`);
  return { fix, think, before };
}
