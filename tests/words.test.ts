import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alphabet,words,newWord} from '../src/words.ts';
test('unique playable words and hints',()=>{assert.equal(new Set(words.map(w=>w[0])).size,words.length);for(const [w,h] of words){assert.ok(h.trim());assert.ok([...w].every(l=>alphabet.includes(l)));}});
test('all rounds cycle without repeats',()=>{assert.equal(new Set(words.map((_,i)=>newWord(i+1).word)).size,words.length);assert.equal(newWord(words.length+1).word,newWord(1).word);});
