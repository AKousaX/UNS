import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missingProductionVariables, required } from '../scripts/check-production-env.mjs';
test('production configuration rejects absent and blank variables', () => {
  assert.deepEqual(missingProductionVariables({}), required);
  for (const key of required) {
    const env = Object.fromEntries(required.map(name => [name, 'test-value']));
    env[key] = '  ';
    assert.deepEqual(missingProductionVariables(env), [key]);
  }
});
test('production configuration accepts all four populated variables', () => {
  assert.deepEqual(missingProductionVariables(Object.fromEntries(required.map(key => [key, 'test-value']))), []);
});
