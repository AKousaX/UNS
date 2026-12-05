import {test} from 'node:test';
import assert from 'node:assert/strict';
import {connectionState,connectionError} from '../src/connection.ts';
test('offline overrides stale confirmation; reconnect requires server confirmation',()=>{assert.equal(connectionState(false,true),'offline');assert.equal(connectionState(true,false),'reconnecting');assert.equal(connectionState(true,true),'ready');});
test('network and permission errors are distinguished',()=>{assert.notEqual(connectionError({code:'unavailable'}),connectionError({code:'permission-denied'}));assert.equal(connectionError(new Error('test')),'test');});
