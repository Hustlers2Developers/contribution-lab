import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { introductions, verifyIntro } from '../scripts/intro.js';

const line = (user) => `- [Asha](https://github.com/${user}) — I am learning CSS.`;
const section = (...rows) => ['Intro', '<!-- intros:start -->', ...rows, '<!-- intros:end -->'].join('\n');
const check = (head, title = '[task:hello-lab]') =>
  verifyIntro(section(line('one')), head, 'TWO', title, ['README.md']);

test('the README contains a single valid intro section', () => {
  introductions(readFileSync(new URL('../README.md', import.meta.url), 'utf8'));
});
test('a contributor can add their own public name and link', () => {
  check(section(line('one'), line('two')));
});
test('rejects duplicate, unrelated, misattributed and untagged edits', () => {
  const valid = section(line('one'), line('two'));
  assert.throws(() => check(section(line('one'), line('one'))));
  assert.throws(() => check(section(line('one'), line('other'))));
  assert.throws(() => check(section(line('two'))));
  assert.throws(() => check(valid, 'no tag'));
  assert.throws(() => check(valid + '\nextra'));
  assert.throws(() => check(valid.replace('learning CSS', 'hello@example.com')));
});
