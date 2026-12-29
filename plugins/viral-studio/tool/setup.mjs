// node setup.mjs <data folder>
// Copies the tool out of the plugin (that folder is replaced on every update) and installs what it needs.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const from = path.dirname(fileURLToPath(import.meta.url)), data = process.argv[2];
if (!data) { console.error('Usage: node setup.mjs <data folder>'); process.exit(1); }
if (Number(process.versions.node.split('.')[0]) < 20) { console.error('Node.js 20 or newer is needed: https://nodejs.org'); process.exit(1); }
const to = path.join(path.resolve(data), 'tool');
const read = (f) => fs.readFile(f, 'utf8').catch(() => '');
const lock = await read(path.join(from, 'package-lock.json')), stamp = path.join(to, '.installed');

await fs.mkdir(to, { recursive: true });
for (const f of await fs.readdir(from)) if (f !== 'node_modules') await fs.cp(path.join(from, f), path.join(to, f), { recursive: true, force: true });
if ((await read(stamp)) !== lock) {
  console.log('Installing (first time only, a minute or two)');
  const r = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: to, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status) { console.error('npm could not install the packages.'); process.exit(1); }
  await fs.writeFile(stamp, lock);
}
console.log(`Ready: ${to}`);
