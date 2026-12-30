// node bulk.mjs            reads videos/bulk.json, writes one video folder for each product, checks them and makes stills
// node bulk.mjs --render   then renders every one that isn't finished, one after another, with cover and post text
// node bulk.mjs --render --again   renders the finished ones too
// node bulk.mjs --motions  lists the motion styles, and which ones were used last
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { MOTIONS, APART, nextMotion, nextMusic } from './lib/motions.mjs';
import { beatOf } from './lib/music.mjs';
import { checkReference } from './lib/reference.mjs';
import { PRODUCT, history } from './lib/original.mjs';

const root = path.dirname(fileURLToPath(import.meta.url)), videos = path.resolve('videos'), read = (f) => fs.readFile(f, 'utf8').catch(() => null), MARK = '// Written by bulk. Delete this line to keep your own changes.';
const stop = (m) => { console.error(m); process.exit(1); }, past = (await history(videos)).filter((v) => v.motion);
if (process.argv.includes('--motions')) { for (const [m, x] of Object.entries(MOTIONS)) console.log(`${m.padEnd(10)} ${x.what}. Suits ${x.suits}. Music: ${x.music.join(' or ')}`); console.log(`Used last: ${past.slice(-APART).map((v) => v.motion).join(', ') || 'none yet'}`); process.exit(0); }

const file = path.join(videos, 'bulk.json'), text = await read(file); if (!text) stop(`There is no ${file}.`);
let list; try { list = JSON.parse(text); } catch (e) { stop(`bulk.json is not valid JSON: ${e.message}`); }
const all = list.products ?? [], bad = [], ids = new Set(); if (!all.length) stop('bulk.json needs "products": [...].');
for (const [i, p] of all.entries()) {
  const who = p.id || `product ${i + 1}`, need = (ok, m) => ok || bad.push(`${who}: ${m}`);
  need(/^[\w-]+$/.test(p.id ?? ''), 'needs an "id" of letters, digits and hyphens'); need(!ids.has(p.id), 'this id is used twice'); ids.add(p.id);
  need(p.name && p.brand, 'needs "name" and "brand"'); need(['own', 'paid', 'gifted', 'none'].includes(p.link), '"link" is own, paid, gifted or none. Ask the person');
  need(p.photo && (await fs.access(path.resolve(p.photo)).then(() => true, () => false)), `the photo is missing: ${p.photo ?? 'no "photo"'}`);
  need(p.facts?.length && p.facts.every((f) => f.text && f.from), 'needs "facts": [{ "text", "from" }]'); need(p.view, 'needs "view", what this ad wants to say');
  need(p.lines?.length >= 3 && p.lines.length <= 7 && p.lines.every((l) => l.show?.[0]), 'needs 3 to 7 "lines", each with "show": ["Large words", "smaller words"]');
  need(p.lines?.every((l) => (l.show?.[0] ?? '').length <= 22), 'keep the large words under 23 letters'); need(!p.voice || p.lines?.every((l) => l.say), 'has a voice, so every line needs "say"');
  need(!p.motion || MOTIONS[p.motion], `there is no motion "${p.motion}". Use ${Object.keys(MOTIONS).join(', ')}`); need(!p.structure || PRODUCT[p.structure], `there is no structure "${p.structure}"`);
}
bad.push(...checkReference(list.reference).bad);
if (bad.length) stop(`bulk.json needs fixing:\n- ${bad.join('\n- ')}`);

// Give every product its own motion and music. A choice made on an earlier run stays.
const before = past.filter((v) => !ids.has(v.name)), motions = before.map((v) => v.motion), tunes = before.map((v) => v.music), clash = [], plan = [];
for (const [i, p] of all.entries()) {
  const old = JSON.parse((await read(path.join(videos, p.id, 'video.json'))) ?? 'null'), ahead = all.slice(i + 1, i + APART).map((x) => x.motion).filter(Boolean);
  const motion = p.motion ?? old?.motion ?? nextMotion([...motions, ...ahead]), music = p.music ?? (p.motion && old?.motion !== motion ? null : old?.music) ?? nextMusic(motion, tunes);
  if (motions.slice(-(APART - 1)).includes(motion)) clash.push(`${p.id}: "${motion}" was used in one of the ${APART - 1} ads before it. ${p.motion ? 'Choose another, or leave "motion" out.' : 'Add "motion" to choose another.'}`);
  motions.push(motion); tunes.push(music); plan.push({ p, motion, music });
}
if (clash.length) stop(`These would look alike:\n- ${clash.join('\n- ')}`);

const put = async (f, s) => { if ((await read(f)) !== s) await fs.writeFile(f, s); }; // an unchanged file keeps its date, so a finished video isn't made again
for (const { p, motion, music } of plan) {
  const dir = path.join(videos, p.id), photo = `product${path.extname(p.photo).toLowerCase()}`, M = MOTIONS[motion], last = p.lines.length - 1, names = p.lines.map((_, i) => (i === 0 ? 'open' : i === last ? 'end' : `point${i}`));
  await fs.mkdir(path.join(dir, 'assets'), { recursive: true });
  const bytes = await fs.readFile(path.resolve(p.photo)), had = await fs.readFile(path.join(dir, 'assets', photo)).catch(() => null); if (!had?.equals(bytes)) await fs.writeFile(path.join(dir, 'assets', photo), bytes);
  const slow = beatOf({ music }) > 0.6, counts = (l, i) => l.count ?? (slow ? (i === 0 ? 4 : i === last ? 6 : 5) : i === 0 ? 5 : i === last ? 8 : 6);
  const video = {
    title: p.title ?? `${p.name} ad`, kind: 'product', style: 'studio', tone: 'fresh', motion, language: p.language ?? list.language ?? 'en', voice: p.voice ?? 'none', music, drop: names[1], captions: false, structure: p.structure ?? 'demo',
    angle: { text: p.view, from: p.viewFrom ?? 'claude' }, product: { name: p.name, brand: p.brand, link: p.link, facts: p.facts, ...(p.used && { used: p.used }) }, ...((p.watermark ?? list.watermark) && { watermark: p.watermark ?? list.watermark }), media: [`assets/${photo}`], ...(list.reference && { reference: list.reference }),
    beats: p.lines.map((l, i) => ({ id: names[i], ...(p.voice ? { say: l.say } : { count: counts(l, i) }), show: l.show, sfx: i === 0 ? (motion === 'splash' && !p.voice ? [{ at: `${names[0]}:${counts(l, i) * 0.6}`, type: 'splash', gain: 0.35 }] : []) : [...(i === 1 ? [{ at: names[1], type: 'boom', gain: 0.3 }] : []), ...(M.cut && !(motion === 'splash' && i > 1) ? [{ at: names[i], type: motion === 'splash' ? 'whoosh' : M.cut, gain: M.cut === 'tick' ? 0.3 : 0.16 }] : [])] })),
  };
  await put(path.join(dir, 'video.json'), JSON.stringify(video, null, 2));
  const set = { photo, ...(p.whole && { whole: true }), ...(p.flat && { flat: true }), ...(p.shape && { shape: p.shape }), ...(p.cut && { cut: p.cut }), ...(p.colors && { colors: p.colors }), ...(p.bits && { bits: p.bits }), ...(p.bitColors && { bitColors: p.bitColors }), lines: Object.fromEntries(p.lines.map((l, i) => [names[i], l.show])) };
  const own = await read(path.join(dir, 'scenes.js')); if (!own || own.startsWith(MARK)) await put(path.join(dir, 'scenes.js'), `${MARK}\nimport { ad } from '/engine/ads.js';\nexport const { preload, scenes } = ad(${JSON.stringify(set, null, 2)});\n`);
  if (p.post) await put(path.join(dir, 'post.json'), JSON.stringify({ cover: { at: 'end+1.5', lines: p.lines[0].show[0].length > 12 ? halves(p.lines[0].show[0]) : [p.lines[0].show[0]] }, ...p.post }, null, 2));
}
function halves(s) { const w = s.split(' '), n = Math.ceil(w.length / 2); return [w.slice(0, n).join(' '), w.slice(n).join(' ')].filter(Boolean); }
console.log(`${plan.length} ads:`); for (const { p, motion, music } of plan) console.log(`  ${p.id.padEnd(24)} ${motion.padEnd(10)} ${music}`);

const make = (id, ...more) => spawnSync(process.execPath, [path.join(root, 'make.mjs'), id, ...more], { stdio: 'inherit' }).status === 0, time = (f) => fs.stat(f).then((s) => s.mtimeMs, () => 0);
const render = process.argv.includes('--render'), good = [], failed = [];
for (const [i, { p }] of plan.entries()) {
  const others = i ? [`--with=${plan.slice(0, i).map((x) => x.p.id).join(',')}`] : [];
  console.log(`\n[${i + 1} of ${plan.length}] ${p.id}`); const dir = path.join(videos, p.id), done = path.join(dir, 'out', `${p.id}.mp4`);
  if (render) {
    const ready = await time(done), newest = Math.max(...(await Promise.all(['video.json', 'scenes.js', `assets/product${path.extname(p.photo).toLowerCase()}`].map((f) => time(path.join(dir, f))))));
    const ok = (ready > newest && !process.argv.includes('--again') ? (console.log('  already finished'), true) : make(p.id, ...others)) && (!p.post || make(p.id, '--post')); (ok ? good : failed).push(ok ? done : p.id);
  } else { const fine = make(p.id, '--check', '--strict', ...others), drawn = make(p.id, '--stills'); (fine && drawn ? good : failed).push(p.id); }
}
console.log(`\n${render ? 'Finished' : 'Ready to look at'}: ${good.length} of ${plan.length}`); for (const g of good) console.log(`  ${render ? g : path.join(videos, g, 'out', 'stills.jpg')}`);
if (failed.length) { console.log(render ? `Not finished: ${failed.join(', ')}. The reason is above. Fix it and run the same command again; the finished ones are skipped.` : `To fix before the render: ${failed.join(', ')}. See the CHANGE lines above.`); process.exitCode = 3; }
