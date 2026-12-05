import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildNotices } from '../scripts/build-notices.mjs';

test('deployment copies upstream and font notices without altering them', async () => {
  const root = await mkdtemp(join(tmpdir(), 'uns-notices-'));
  try {
    for (const dir of ['node_modules/example', 'node_modules/tslib', 'src/assets/fonts']) await mkdir(join(root, dir), { recursive: true });
    await writeFile(join(root, 'package.json'), JSON.stringify({ dependencies: { example: '1' } }));
    await writeFile(join(root, 'package-lock.json'), JSON.stringify({ packages: { 'node_modules/example': { version: '1' }, 'node_modules/tslib': { version: '2.9.1' } } }));
    await writeFile(join(root, 'node_modules/example/LICENSE'), 'upstream notice');
    await writeFile(join(root, 'src/assets/fonts/LICENSE.txt'), 'font notice');
    await writeFile(join(root, 'THIRD-PARTY-NOTICES.md'), 'project notice');
    await writeFile(join(root, 'node_modules/tslib/CopyrightNotice.txt'), 'copyright fixture');
    await buildNotices(root);
    assert.equal(await readFile(join(root, 'dist/licenses/node_modules__tslib__CopyrightNotice.txt'), 'utf8'), 'copyright fixture');
    assert.equal(await readFile(join(root, 'dist/licenses/node_modules__example__LICENSE'), 'utf8'), 'upstream notice');
    assert.equal(await readFile(join(root, 'dist/licenses/Noto-LICENSE.txt'), 'utf8'), 'font notice');
    assert.equal(await readFile(join(root, 'dist/THIRD-PARTY-NOTICES.md'), 'utf8'), 'project notice');
    await rm(join(root, 'node_modules/example/LICENSE'));
    await assert.rejects(buildNotices(root), /Missing upstream license/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('Firebase pinned license rejects modified bytes and changed release', async () => {
  const root = await mkdtemp(join(tmpdir(), 'uns-firebase-notices-'));
  try {
    await mkdir(join(root, 'licenses'), { recursive: true });
    await writeFile(join(root, 'package.json'), JSON.stringify({ dependencies: { firebase: '13.4.0' } }));
    const lock = { packages: { 'node_modules/firebase': { version: '13.4.0', license: 'Apache-2.0' } } };
    await writeFile(join(root, 'package-lock.json'), JSON.stringify(lock));
    await writeFile(join(root, 'licenses/Firebase-UPSTREAM-LICENSE.txt'), 'modified fixture');
    await assert.rejects(buildNotices(root), /SHA-256 mismatch/);
    lock.packages['node_modules/firebase'].version = '13.5.0';
    await writeFile(join(root, 'package-lock.json'), JSON.stringify(lock));
    await assert.rejects(buildNotices(root), /release changed/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
