import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/game.ts';
import { localMove } from '../src/localMove.ts';
test('valid local move clears previous illegal move error', () => {
  const first = localMove(fresh('classic'), 0, 3, null);
  assert.ok(first.next);
  const invalid = localMove(first.next, 0, 3, null);
  assert.equal(invalid.next, null);
  assert.notEqual(invalid.error, '');
  const recovered = localMove(first.next, 3, 3, null);
  assert.ok(recovered.next);
  assert.equal(recovered.error, '');
  assert.equal(recovered.next.turn, 0);
});
