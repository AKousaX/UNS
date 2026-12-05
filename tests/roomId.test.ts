import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRoomId} from '../src/roomId.ts';
import {validRoomId} from '../src/roomSession.ts';
test('room UUID works without randomUUID on local HTTP',()=>{
 const source={getRandomValues:globalThis.crypto.getRandomValues.bind(globalThis.crypto)};
 const ids=Array.from({length:1000},()=>createRoomId(source));
 assert.equal(new Set(ids).size,1000);
 for(const id of ids){assert.match(id,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);assert.ok(validRoomId(id));}
});
test('room UUID uses native method when available',()=>{
 const id='00000000-0000-4000-8000-000000000000';
 assert.equal(createRoomId({randomUUID:()=>id,getRandomValues:()=>{throw Error('unexpected fallback');}}),id);
});
test('room UUID fails safely without secure randomness',()=>{
 assert.throws(()=>createRoomId({} as Crypto),/HTTPS/);
});
