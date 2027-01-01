// node ask.mjs                 one video
// node ask.mjs bulk [folder]   many products, one ad for each. Photos already in the folder are on the screen from the start.
// Opens the question screen in the browser, waits for the answers, saves them in videos/ and prints them.
import http from 'node:http';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { openInBrowser } from './lib/open.mjs';
import { youtube, about } from './lib/reference.mjs';

const root = path.dirname(fileURLToPath(import.meta.url)), videos = path.resolve('videos');
const key = crypto.randomBytes(16).toString('hex'), WAIT = 30 * 60000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const SONG = /\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i, MEDIA = /\.(png|jpe?g|webp|gif|mp4|mov|m4v|webm)$/i, MAX = 300e6;
const uploads = `uploads/${new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}`; let uploaded = 0;
const settings = path.join(videos, 'settings.json');
const json = (f) => fs.readFile(f, 'utf8').then(JSON.parse).catch(() => null);

const many = process.argv[2] === 'bulk', SHOT = /\.(png|jpe?g|webp)$/i, found = [];
/** Product photos that are already there. A folder inside photos/ is one product, and so are soap-1.jpg and soap-back.jpg. */
async function look(folder) {
  const root = path.resolve(folder), cwd = process.cwd(), groups = new Map(), BASE = /^(photos?|products?|images?|pictures?|pics)$/i;
  const list = async (d) => (await fs.readdir(d, { withFileTypes: true }).catch(() => [])).filter((f) => !f.name.startsWith('.')).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  const put = (id, name, file) => {
    if (!groups.has(id)) groups.set(id, { name, photos: [] }); const g = groups.get(id); if (g.photos.length >= 6 || groups.size > 30) return;
    const near = path.relative(cwd, file); found.push(file); g.photos.push({ name: path.basename(file), file: (near.startsWith('..') || path.isAbsolute(near) ? file : near).split(path.sep).join('/'), url: `/api/found/${found.length - 1}?k=${key}` });
  };
  const files = async (d) => { for (const f of await list(d)) if (f.isFile() && SHOT.test(f.name)) { const stem = f.name.replace(/\.[^.]+$/, '').replace(/[-_ ]+(\d{1,2}|front|back|side|label)$/i, ''); put(path.join(d, stem.toLowerCase()), f.name, path.join(d, f.name)); } };
  const shelf = async (d) => { await files(d); for (const f of await list(d)) if (f.isDirectory()) for (const x of await list(path.join(d, f.name))) if (x.isFile() && SHOT.test(x.name)) put(path.join(d, f.name), f.name, path.join(d, f.name, x.name)); };
  if (root !== cwd) await shelf(root); else { await files(root); for (const f of await list(root)) if (f.isDirectory() && BASE.test(f.name)) await shelf(path.join(root, f.name)); }
  const back = (x) => /back|side|label/i.test(x.name) ? 1 : 0; for (const g of groups.values()) g.photos.sort((x, y) => back(x) - back(y)); // the front comes first
  return [...groups.values()].slice(0, 30);
}
const ready = many ? await look(process.argv[3] ?? '.') : [];

/** Last time's choices, in the form the page uses. */
async function last() {
  const s = await json(settings); if (!s) return {};
  // Settings from before the natural voices came: show the natural one first, once.
  const o = { language: s.language ?? 'en', ...(s.voice && (s.natural ? s.natural === 2 || !/^h[fm]_/.test(s.voice) : !/^[abh][fm]_/.test(s.voice)) && { voice: s.voice }), music: s.music === false ? 'off' : typeof s.music === 'string' ? s.music : 'on' }, w = s.watermark;
  if (s.colors) Object.assign(o, { palette: 'brand' }, s.colors);
  if (w?.text) Object.assign(o, { mark: 'text', text: w.text, corner: w.corner });
  if (w?.image) {
    const b = await fs.readFile(path.join(videos, w.image)).catch(() => null), ext = path.extname(w.image).slice(1);
    if (b) Object.assign(o, { mark: 'logo', corner: w.corner, logoName: path.basename(w.image), logo: `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${b.toString('base64')}` });
  }
  return o;
}

/** Saves one picture or clip the person added, and returns its path inside videos/. */
async function keep(req, name) {
  if (!MEDIA.test(name) && !SONG.test(name)) throw new Error('Use a JPG, PNG, WebP or GIF picture, or an MP4, MOV or WebM clip.');
  const ext = path.extname(name).toLowerCase(), stem = path.basename(name, path.extname(name)).replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file';
  const file = `${uploads}/${++uploaded}-${stem}${ext}`, to = path.join(videos, file); let n = 0;
  await fs.mkdir(path.dirname(to), { recursive: true });
  const limit = new Transform({ transform(b, _, ok) { (n += b.length) > MAX ? ok(new Error('That file is over 300 MB.')) : ok(null, b); } });
  try { await pipeline(req, limit, createWriteStream(to)); } catch (e) { await fs.rm(to, { force: true }); throw e; }
  return file;
}

async function save({ logo, ...x }) {
  if (!['explainer', 'story', 'lesson', 'product', 'bulk'].includes(x.kind)) throw new Error('The kind of video is missing.');
  if (x.kind !== 'bulk' && (typeof x.topic !== 'string' || !x.topic)) throw new Error('The topic is missing.');
  await fs.mkdir(path.join(videos, 'assets'), { recursive: true });
  if (x.watermark?.image) {
    const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(logo ?? '');
    if (!m) throw new Error('The logo must be a PNG, JPG or WebP picture.');
    x.watermark.image = `assets/logo.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
    await fs.writeFile(path.join(videos, x.watermark.image), Buffer.from(m[2], 'base64'));
  }
  if (x.reference) { const v = youtube(x.reference.link); if (!v) throw new Error('The YouTube link of the reference video is not right.'); x.reference = { link: v.link, title: String(x.reference.title ?? '').slice(0, 200), like: (x.reference.like ?? []).filter((l) => ['look', 'pace', 'motion', 'story'].includes(l)), note: String(x.reference.note ?? '').slice(0, 500) }; } else x.reference = null;
  const own = await fs.readdir(path.join(videos, uploads)).catch(() => []);
  if (x.kind === 'bulk') { // paths from the person's folder, ready for bulk.json
    if (!x.products?.length) throw new Error('Add at least one product.'); const here = new Set(ready.flatMap((g) => g.photos.map((p) => p.file)));
    for (const p of x.products) p.photos = p.photos.map((f) => { if (here.has(f)) return f; if (!own.includes(path.basename(f))) throw new Error(`A photo of ${p.name} is missing. Add it again.`); return `videos/${uploads}/${path.basename(f)}`; });
  } else x.media = (x.media ?? []).map(({ file, note }) => { if (!own.includes(path.basename(file))) throw new Error('One of your files is missing. Add it again.'); return { file: `${uploads}/${path.basename(file)}`, note: String(note ?? '') }; });
  if (typeof x.music === 'string' && SONG.test(x.music)) { if (!own.includes(path.basename(x.music))) throw new Error('Your music file is missing. Add it again.'); x.music = `${uploads}/${path.basename(x.music)}`; }
  const before = await json(settings), silent = x.voice === 'none', file = typeof x.music === 'string' && SONG.test(x.music); // a file and a silent video are for this time only
  await fs.writeFile(settings, JSON.stringify({ natural: 2, language: x.language, voice: silent ? before?.voice : x.voice, watermark: x.watermark, colors: x.colors, music: file || x.kind === 'bulk' ? before?.music ?? true : x.music }, null, 2));
  await fs.writeFile(path.join(videos, 'answers.json'), JSON.stringify(x, null, 2));
  return x;
}

async function body(req) {
  const parts = []; let n = 0;
  for await (const p of req) { if ((n += p.length) > 9e6) throw new Error('The logo is too large.'); parts.push(p); }
  return JSON.parse(Buffer.concat(parts).toString());
}

const server = http.createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://x');
  try {
    if (pathname.startsWith('/api/')) {
      const photo = /^\/api\/found\/(\d+)$/.exec(pathname); // a picture tag can't send the header, so its key is in the address
      if (photo && searchParams.get('k') === key && found[photo[1]]) return res.writeHead(200, { 'content-type': { png: 'image/png', webp: 'image/webp' }[path.extname(found[photo[1]]).slice(1).toLowerCase()] ?? 'image/jpeg' }).end(await fs.readFile(found[photo[1]]));
      if (req.headers['x-key'] !== key) return res.writeHead(403).end();
      if (pathname === '/api/last') return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ ...(await last()), found: ready }));
      if (pathname === '/api/reference') return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(await about(searchParams.get('link') ?? '')));
      if (pathname === '/api/media' && req.method === 'PUT') { const f = await keep(req, searchParams.get('name') ?? ''); return res.end(f); }
      if (pathname !== '/api/answers' || req.method !== 'POST') return res.writeHead(404).end();
      const x = await save(await body(req));
      return res.end('ok', () => { console.log(`ANSWERS\n${JSON.stringify(x, null, 2)}`); server.close(); server.closeAllConnections(); process.exit(0); });
    }
    const [folder, ...rest] = pathname === '/' ? ['ui', 'ask.html'] : pathname.startsWith('/engine/fonts/') ? ['engine', ...pathname.split('/').slice(2)] : ['ui', ...pathname.split('/').slice(1)];
    const base = path.join(root, folder), file = path.join(base, ...rest);
    if (!file.startsWith(base + path.sep)) throw 0;
    const data = await fs.readFile(file);
    const type = { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' }, part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (!part) return res.writeHead(200, type).end(data);
    const a = Number(part[1]), b = Math.min(data.length - 1, part[2] ? Number(part[2]) : Infinity); // Safari asks for clips in parts
    res.writeHead(206, { ...type, 'content-range': `bytes ${a}-${b}/${data.length}` }).end(data.subarray(a, b + 1));
  } catch (e) { if (!res.headersSent) res.writeHead(pathname.startsWith('/api/') ? 400 : 404); res.end(e?.message ?? ''); }
});
server.listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}/?k=${key}${many ? '&for=bulk' : ''}`;
  console.log(`The question screen is open in the browser. If it isn't, open this link:\n${url}`);
  openInBrowser(url);
});
setTimeout(() => { console.log('NO ANSWER after 30 minutes. The question screen is closed.'); process.exit(2); }, WAIT);
