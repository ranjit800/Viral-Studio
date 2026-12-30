// Optional YouTube upload, using the person's own Google Cloud project. Needs no packages.
// node youtube.mjs connect <client_secret.json>
// node youtube.mjs upload <video> [--privacy private|unlisted|public]   (default private)
// node youtube.mjs disconnect
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { checkPost, youtubeDescription } from './lib/post.mjs';
import { voiceOf } from './lib/voices.mjs';
import { openInBrowser } from './lib/open.mjs';

const STORE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'youtube.json');
const TOKEN = 'https://oauth2.googleapis.com/token', SCOPE = 'https://www.googleapis.com/auth/youtube.upload';
const [cmd, arg, ...rest] = process.argv.slice(2);
const stop = (m) => { console.error(m); process.exit(1); };

async function token(form) {
  const r = await fetch(TOKEN, { method: 'POST', body: new URLSearchParams(form) }), j = await r.json();
  if (!r.ok) throw Object.assign(new Error(j.error_description ?? j.error), { code: j.error });
  return j;
}

async function connect(file) {
  const c = JSON.parse(await fs.readFile(file, 'utf8')).installed;
  if (!c) stop('That file is not for a "Desktop app" client. Create one of that type and download it again.');
  const state = crypto.randomBytes(16).toString('hex'), verifier = crypto.randomBytes(48).toString('base64url');
  const server = http.createServer(); await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const redirect_uri = `http://127.0.0.1:${server.address().port}`;
  const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: c.client_id, redirect_uri, response_type: 'code', scope: SCOPE, state, access_type: 'offline', prompt: 'consent',
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' });
  const code = new Promise((ok, no) => {
    setTimeout(() => no(new Error('No answer after 5 minutes. Run connect again.')), 300000).unref();
    server.on('request', (req, res) => {
      const q = new URL(req.url, redirect_uri).searchParams;
      if (q.get('state') !== state) return res.writeHead(404).end();
      res.end(q.get('code') ? 'YouTube is connected. You can close this tab.' : 'YouTube was not connected.');
      q.get('code') ? ok(q.get('code')) : no(new Error(`Google said: ${q.get('error')}`));
    });
  });
  console.log(`Sign in on the page that opens. If none opens, use this link:\n${url}`);
  openInBrowser(url);
  const t = await token({ code: await code, client_id: c.client_id, client_secret: c.client_secret, redirect_uri, grant_type: 'authorization_code', code_verifier: verifier });
  server.close(); server.closeAllConnections();
  await fs.writeFile(STORE, JSON.stringify({ client_id: c.client_id, client_secret: c.client_secret, refresh_token: t.refresh_token }), { mode: 0o600 });
  console.log('Connected. The sign-in is saved only on this computer.');
}

async function upload(name) {
  if (!/^[\w-]+$/.test(name ?? '')) stop('Usage: node youtube.mjs upload <video> [--privacy private|unlisted|public]');
  const i = rest.indexOf('--privacy'), privacyStatus = i < 0 ? 'private' : rest[i + 1];
  if (!['private', 'unlisted', 'public'].includes(privacyStatus)) stop('Privacy must be private, unlisted or public.');
  const saved = JSON.parse(await fs.readFile(STORE, 'utf8').catch(() => stop('YouTube is not connected yet. Run connect first.')));
  const dir = path.resolve('videos', name), p = checkPost({ ...JSON.parse(await fs.readFile(path.join(dir, 'out', 'extra.json'), 'utf8').catch(() => stop('Run make with --post first.'))), ...JSON.parse(await fs.readFile(path.join(dir, 'post.json'), 'utf8')), credits: JSON.parse(await fs.readFile(path.join(dir, 'credits.json'), 'utf8').catch(() => '[]')), voiceCredit: voiceOf(JSON.parse(await fs.readFile(path.join(dir, 'video.json'), 'utf8'))).model?.credit });
  const file = await fs.readFile(path.join(dir, 'out', `${name}.mp4`));
  const t = await token({ ...saved, grant_type: 'refresh_token' }).catch((e) => stop(e.code === 'invalid_grant' ? 'The YouTube sign-in has expired. Run connect again.' : `Google said: ${e.message}`));
  const begin = (paid, privacy) => fetch(`https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status${paid ? ',paidProductPlacementDetails' : ''}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${t.access_token}`, 'content-type': 'application/json', 'x-upload-content-type': 'video/mp4', 'x-upload-content-length': String(file.length) },
    body: JSON.stringify({
      snippet: { title: p.youtube.titles[0], description: youtubeDescription(p), tags: p.youtube.tags ?? [], categoryId: p.youtube.categoryId ?? '27' },
      status: { privacyStatus: privacy, selfDeclaredMadeForKids: (p.youtube.madeForKids ?? p.madeForKids) === true, containsSyntheticMedia: (p.youtube.realisticSyntheticMedia ?? p.realisticSyntheticMedia) === true },
      ...(paid && { paidProductPlacementDetails: { hasPaidProductPlacement: true } }) }) });
  let start = await begin(p.paid, privacyStatus);
  if (p.paid && start.status === 400) { // nothing was uploaded yet. Without the mark, it may only go up as private.
    start = await begin(false, 'private');
    if (start.ok) console.log('YouTube did not take the paid promotion mark, so this goes up as private. Before you make it public, tick "My video contains paid promotion" in YouTube Studio.');
  }
  if (!start.ok) stop(`YouTube refused the upload: ${(await start.json().catch(() => ({}))).error?.message ?? start.status}`);
  const r = await fetch(start.headers.get('location'), { method: 'PUT', headers: { 'content-type': 'video/mp4' }, body: file }), v = await r.json().catch(() => ({}));
  if (!r.ok) stop(`The upload failed: ${v.error?.message ?? r.status}. Check YouTube Studio before trying again, so it isn't posted twice.`);
  console.log(`Uploaded as ${v.status?.privacyStatus}: https://youtu.be/${v.id}`);
}

if (cmd === 'connect' && arg) await connect(arg).catch((e) => stop(e.message));
else if (cmd === 'upload') await upload(arg);
else if (cmd === 'disconnect') { await fs.rm(STORE, { force: true }); console.log('Removed the saved sign-in. To revoke it too: https://myaccount.google.com/permissions'); }
else stop('Usage: node youtube.mjs connect <client_secret.json> | upload <video> [--privacy ...] | disconnect');
