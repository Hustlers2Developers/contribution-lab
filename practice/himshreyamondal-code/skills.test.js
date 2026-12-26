import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueSkills } from './skills.js';

test('removes duplicates', () => {
  assert.deepEqual(uniqueSkills(['Git', 'Git']), ['Git']);
});
