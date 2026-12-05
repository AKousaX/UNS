import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decodeInvitation} from '../src/invitationValidation.ts';
const valid={roomId:'12345678-1234-4234-8234-123456789abc',sender:'a',mode:'classic',status:'pending',created:{toMillis:()=>1000}};
test('valid invitation decodes server timestamp',()=>assert.equal(decodeInvitation(valid).created,1000));
test('invalid invitation fields are rejected',()=>{for(const patch of [{roomId:'bad'},{sender:''},{mode:'unknown'},{status:'unknown'},{created:null},{created:{toMillis:()=>NaN}}])assert.throws(()=>decodeInvitation({...valid,...patch}));});
