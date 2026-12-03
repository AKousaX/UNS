import {test} from 'node:test';import assert from 'node:assert/strict';import {fresh,move,guess,top} from '../src/game.ts';
test('classic win',()=>{let g=fresh('classic');for(const i of [0,3,1,4,2])g=move(g,i)!;assert.equal(g.winner,0);assert.equal(g.scores[0],1);assert.equal(move(g,8),null)});
test('infinite removes oldest',()=>{let g=fresh('infinite');for(const i of [0,1,2,3,4,5,7])g=move(g,i)!;assert.equal(top(g,0),undefined);assert.equal(top(g,7)?.owner,0)});
test('gobble and uncover',()=>{let g=fresh('gobblet');g=move(g,0,1)!;g=move(g,0,2)!;g=move(g,1,1)!;g=move(g,2,2,0)!;assert.equal(top(g,0)?.owner,0);assert.equal(top(g,2)?.owner,1)});
test('connect4 horizontal',()=>{let g=fresh('connect4');for(const i of [0,0,1,1,2,2,3])g=move(g,i)!;assert.equal(g.winner,0);assert.equal(top(g,35)?.owner,0);assert.equal(g.scores[0],1)});
test('connect4 vertical',()=>{let g=fresh('connect4');for(const i of [0,1,0,1,0,1,0])g=move(g,i)!;assert.equal(g.winner,0)});
test('connect4 full column',()=>{let g=fresh('connect4');for(let i=0;i<6;i++)g=move(g,0)!;assert.equal(move(g,0),null);assert.equal(move(g,42),null)});
test('connect4 diagonal',()=>{let g=fresh('connect4');for(const i of [0,1,1,2,4,2,2,3,4,3,5,3,3])g=move(g,i)!;assert.equal(g.winner,0)});

test('Arabic words: solve, duplicate and alternating turns',()=>{
 let g=fresh('words');
 for(const l of new Set(g.word!.word))g=guess(g,l)!;
 assert.equal(g.winner,0);assert.equal(g.scores[0],1);
 assert.equal(guess(g,'ب'),null);assert.equal(fresh('words',g.scores,2).turn,1);
});
test('Arabic words: six wrong guesses',()=>{
 let g=fresh('words');g=guess(g,'ب')!;assert.equal(guess(g,'ب'),null);
 for(const l of 'تثجحخ')g=guess(g,l)!;
 assert.equal(g.winner,1);assert.equal(g.scores[1],1);
});
