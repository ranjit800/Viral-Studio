// node run.mjs <data folder> <ask | make | bulk | find | code | youtube> [...]
// Always run this one, from the plugin's own folder. It brings the working copy in the data folder up to date first,
// so an update of the plugin can never leave an old question screen or renderer behind.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync, spawn } from 'node:child_process';

const from = path.dirname(fileURLToPath(import.meta.url)), [data, name, ...args] = process.argv.slice(2);
if (!data || !['ask', 'make', 'bulk', 'find', 'code', 'youtube', 'setup'].includes(name)) { console.error('Usage: node run.mjs <data folder> <ask | make | bulk | find | code | youtube | setup> [...]'); process.exit(1); }
const to = path.join(path.resolve(data), 'tool'), read = (f) => fs.readFile(f, 'utf8').catch(() => '');

/** Changes whenever any file of the plugin's tool changes, not only its version number. */
async function print() {
  const h = crypto.createHash('sha256'), all = (await fs.readdir(from, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => path.join(f.parentPath ?? f.path, f.name)).filter((f) => !path.relative(from, f).startsWith('node_modules')).sort();
  for (const f of all) h.update(path.relative(from, f)).update(await fs.readFile(f));
  return h.digest('hex');
}
const now = await print(), stamp = path.join(to, '.copy');
if ((await read(stamp)) !== now || (await read(path.join(to, '.installed'))) !== (await read(path.join(from, 'package-lock.json')))) {
  console.log('Bringing Viral Studio up to date');
  const r = spawnSync(process.execPath, [path.join(from, 'setup.mjs'), data], { stdio: 'inherit' });
  if (r.status) process.exit(r.status ?? 1);
  await fs.writeFile(stamp, now);
}
if (name !== 'setup') {
  const child = spawn(process.execPath, [path.join(to, `${name}.mjs`), ...args], { stdio: 'inherit' });
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => child.kill(s)); // stopping this one stops the question screen too
  child.on('close', (code) => process.exit(code ?? 1));
}
