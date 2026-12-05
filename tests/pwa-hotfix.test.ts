import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../scripts/build-pwa.mjs',import.meta.url),'utf8');
test('PWA retains old caches and bypasses HTTP cache during install',()=>{
 assert.ok(source.includes('includeUncontrolled:true'));
 assert.ok(source.includes('key!==CACHE&&key.startsWith(PREFIX)'));
 assert.ok(source.includes("cache:'reload'"));
 assert.ok(source.includes('await (await caches.open(key)).match(request)'));
});
