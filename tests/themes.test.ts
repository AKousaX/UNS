import {test} from 'node:test';
import assert from 'node:assert/strict';
import {themes,parseTheme} from '../src/themes.ts';
test('all three themes round trip and invalid preferences fall back',()=>{
 assert.equal(themes.length,3);
 for(const t of themes) assert.equal(parseTheme(t.id),t.id);
 for(const v of [null,'','invalid','__proto__']) assert.equal(parseTheme(v),'rose');
});
