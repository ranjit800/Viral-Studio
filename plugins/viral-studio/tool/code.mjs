// node code.mjs <video>
// Runs every snippet in videos/<video>/code/ and saves what it prints next to it, so a lesson shows only real output.
// .js and .mjs run with Node, .py with Python. For another language, run it yourself and save what it prints as <file>.out.json: { "of": "<the exact code>", "rows": ["..."] }
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const name = process.argv[2]; if (!/^[\w-]+$/.test(name ?? '')) { console.error('Usage: node code.mjs <video>'); process.exit(1); }
const dir = path.resolve('videos', name, 'code'), files = (await fs.readdir(dir).catch(() => { console.error(`There is no folder ${dir}`); process.exit(1); })).filter((f) => !f.endsWith('.out.json')).sort();
const python = ['python3', 'python', 'py'].find((p) => spawnSync(p, ['--version']).status === 0);
for (const f of files) {
  const ext = path.extname(f), bin = { '.js': process.execPath, '.mjs': process.execPath, '.py': python }[ext], file = path.join(dir, f), of = (await fs.readFile(file, 'utf8')).replace(/\r/g, '');
  if (!bin) { console.log(`${f}: not run here. Run it yourself and save ${f}.out.json, or show it without output.`); continue; }
  const r = spawnSync(bin, [f], { cwd: dir, encoding: 'utf8', timeout: 10000, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', PYTHONIOENCODING: 'utf-8' } });
  if (r.error) { console.log(`${f}: stopped, ${r.error.code === 'ETIMEDOUT' ? 'it ran for over 10 seconds' : r.error.message}`); process.exitCode = 1; continue; }
  const rows = r.stdout.replace(/\r/g, '').split('\n').filter(Boolean), bad = r.stderr.split(/\r?\n/).filter((l) => /^(\w+\.)*\w*(Error|Exception|Interrupt)\b/.test(l)).slice(-1); // the line that names the error, not the whole trace
  if (r.status && !bad.length) bad.push(`Stopped with code ${r.status}`);
  const out = [...rows, ...bad.map((text) => ({ text, error: true }))];
  await fs.writeFile(`${file}.out.json`, JSON.stringify({ of, rows: out }, null, 1));
  console.log(`${f}:`); for (const l of out) console.log(`  ${l.text ?? l}`); if (!out.length) console.log('  (prints nothing)');
}
