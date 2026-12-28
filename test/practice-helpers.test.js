import test from 'node:test';
import assert from 'node:assert/strict';
import { countDone } from '../practice/himshreyamondal-code/count.js';
import { cleanSkill } from '../practice/himshreyamondal-code/skill.js';

test('counts only completed boolean steps', () => {
  assert.equal(countDone([]), 0);
  assert.equal(countDone([true, 1, false, 'true', true]), 2);
});

test('trims surrounding spaces and preserves words inside a skill', () => {
  assert.equal(cleanSkill('  Web design  '), 'Web design');
  assert.equal(cleanSkill('   '), '');
});
