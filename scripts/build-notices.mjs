import { readFile, readdir, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function buildNotices(root = '.') {
  const lock = JSON.parse(await readFile(join(root, 'package-lock.json'), 'utf8'));
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const output = join(root, 'dist', 'licenses');
  await mkdir(output, { recursive: true });
  const index = [];
  const firebase = lock.packages['node_modules/firebase'];
  const pinnedName = 'Firebase-UPSTREAM-LICENSE.txt';
  if (firebase) {
    if (firebase.version !== '13.4.0' || firebase.license !== 'Apache-2.0') throw new Error('Firebase release changed; review pinned upstream license');
    const bytes = await readFile(join(root, 'licenses', pinnedName));
    if (createHash('sha256').update(bytes).digest('hex') !== '065e45b5674f9bf76670496e5472611b3fbd87fbeaf99336725430a9909cb687') throw new Error('Firebase upstream license SHA-256 mismatch');
    await writeFile(join(output, pinnedName), bytes);
    index.push(`${pinnedName}: https://raw.githubusercontent.com/firebase/firebase-js-sdk/49ac60bb65041c719e99fe11f5c19377841b11ef/LICENSE`);
  }
  for (const [location, entry] of Object.entries(lock.packages)) {
    if (!location.startsWith('node_modules/') || entry.dev) continue;
    const directory = join(root, location);
    let files;
    try { files = await readdir(directory, { withFileTypes: true }); }
    catch (error) { if (entry.optional && error.code === 'ENOENT') continue; throw error; }
    const notices = files.filter(file => file.isFile() && /^(licen[cs]e|copying|notice|copyright(?:notice)?)([._-].*)?$/i.test(file.name));
    const name = location.replaceAll('/', '__');
    const firebaseFallback = !notices.length && location === 'node_modules/firebase' && Boolean(firebase);
    if (firebaseFallback) index.push(`${location}@${entry.version}: ${pinnedName} (pinned upstream release)`);
    if (!firebaseFallback && !notices.length && Object.hasOwn(manifest.dependencies, location.slice('node_modules/'.length))) {
      throw new Error(`Missing upstream license notice: ${location}`);
    }
    if (location === 'node_modules/tslib' && !notices.some(file => file.name === 'CopyrightNotice.txt')) throw new Error('Missing tslib CopyrightNotice.txt');
    for (const file of notices) {
      const target = `${name}__${file.name}`;
      await copyFile(join(directory, file.name), join(output, target));
      index.push(`${location}@${entry.version}: ${target}`);
    }
    if (!firebaseFallback && !notices.length) index.push(`${location}@${entry.version}: no standalone notice found; review upstream package`);
  }
  await copyFile(join(root, 'src/assets/fonts/LICENSE.txt'), join(output, 'Noto-LICENSE.txt'));
  await copyFile(join(root, 'THIRD-PARTY-NOTICES.md'), join(root, 'dist', 'THIRD-PARTY-NOTICES.md'));
  await writeFile(join(output, 'INDEX.txt'), index.join('\n') + '\n');
  console.log(`License inventory: ${index.length} entries`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await buildNotices();
