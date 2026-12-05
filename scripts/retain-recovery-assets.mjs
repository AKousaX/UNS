import {readFile, writeFile, lstat} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {createHash} from 'node:crypto';

// Run only after the modern PWA worker has been generated. Input must be
// the fresh output of verify-recovery.py, not an arbitrary archive.
const [source, destination] = process.argv.slice(2);
if (!source || !destination) throw Error('Usage: node scripts/retain-recovery-assets.mjs <verified-recovery> <modern-dist>');
const src = resolve(source), dst = resolve(destination);
const names = ['index-B6ooK8-E.js', 'online-DfFWEGqV.js', 'index-fD8TMPpY.css'];
async function regular(path) {
  if (!(await lstat(path)).isFile()) throw Error('Expected regular file: ' + path);
  return readFile(path);
}
for (const root of [src, dst]) {
  for (const dir of [root, join(root, 'assets')]) {
    if (!(await lstat(dir)).isDirectory()) throw Error('Expected directory: ' + dir);
  }
}
await regular(join(src, 'index.html'));
await regular(join(dst, 'index.html'));
await regular(join(dst, 'sw.js'));
// The audited recovery build uses the same runtime dependencies and notices.
// Fail closed if a future modern build changes its notice inventory.
for (const name of ['THIRD-PARTY-NOTICES.md', 'licenses/INDEX.txt']) {
  if (!(await regular(join(src, name))).equals(await regular(join(dst, name)))) throw Error('Recovery notice inventory changed: ' + name);
}
const pending = [];
for (const name of names) {
  const data = await regular(join(src, 'assets', name));
  const target = join(dst, 'assets', name);
  let existing;
  try { existing = await regular(target); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (existing && !existing.equals(data)) throw Error('Asset collision: ' + name);
  if (!existing) pending.push({target, data});
  console.log(name, createHash('sha256').update(data).digest('hex'));
}
for (const {target, data} of pending) await writeFile(target, data, {flag: 'wx'});
console.log(`Recovery assets retained: ${names.length} (${pending.length} added)`);
