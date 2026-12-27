import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStep } from './next.js';

test('an empty guide has no next step', () => {
  assert.equal(nextStep([]), null);
});
