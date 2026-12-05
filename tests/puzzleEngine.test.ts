import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEscape,puzzle} from '../src/escape.ts';
test('legacy saved games keep five puzzle kinds',()=>{for(let seed=0;seed<100;seed++){const s=newEscape('hard',seed);delete s.puzzleVersion;delete s.adventureVersion;assert.equal(puzzle(s).kind,seed%5);}});
test('visual puzzle answers match their displayed choices',()=>{for(let seed=0;seed<500;seed++){const p=puzzle(newEscape('hard',seed));if(p.kind===5){const shapes=['◆','●','▲','■'];assert.equal(p.clues[0].split(': ')[1],p.answer.split('').map(n=>shapes[Number(n)-1]).join(' '));}if(p.kind===6){const start=Number(p.clues[0].match(/\d/)![0]);const steps=p.clues[1].split(' ثم ');const expected=(start-1+steps.reduce((sum,v)=>sum+(v.includes('للأمام')?1:3),0))%4+1;assert.equal(p.answer,String(expected));}if(p.kind===7)assert.equal(p.clues[0].split(': ')[1],['◆','●','▲','■'][Number(p.answer)-1]);}});
