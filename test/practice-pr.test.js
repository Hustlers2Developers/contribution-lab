import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verifyPractice, verifyPracticeText } from '../scripts/practice-pr.js';

const tasks = JSON.parse(readFileSync(new URL('../practice/tasks.json', import.meta.url), 'utf8'));
const file = 'practice/river-dev/resource.md';
const pr = {
  title: 'Link [task:share-link]',
  user: { login: 'river-dev' },
  base: { ref: 'main' },
  head: { ref: 'river-dev-share-link' },
};
const check = (fields = {}, opts = {}) =>
  verifyPractice({ tasks, pr: { ...pr, ...fields }, repository: 'org/lab', files: [file], added: [file], ...opts });

test('every practice task has an independent author branch, tag and file', () => {
  for (const { slug, files } of tasks) {
    const path = files[0].replace('<your-username>', pr.user.login);
    check({ title: `[task:${slug}]`, head: { ref: 'river-dev-' + slug } }, { files: [path], added: [path] });
  }
  check({ head: { ref: 'task/share-link' } }, { legacy: true });
  for (const ref of ['main', 'river-dev-hello-lab', 'other-share-link', 'task/share-link', 'river-dev-share-link-2'])
    assert.throws(() => check({ head: { ref } }), /river-dev-share-link/);
  assert.throws(() => check({ base: { ref: 'other' } }), /main/);
});

test('reject mixed tasks, repeated awards, and missing or incorrect tags', () => {
  assert.throws(() => check({ title: pr.title + ' [task:goal-list]' }), /one task/);
  assert.throws(() => check({ body: 'Fixes Org/Lab#19' }), /one task/);
  assert.throws(() => check({ title: 'Closes #2', body: 'Fixes #3' }), /one task/);
  assert.throws(() => check({ title: 'My first change' }), /title/);
  assert.throws(() => check({ title: '[task:unknown]' }), /Unknown/);
  assert.throws(() => check({}, { files: [file, 'README.md'] }), /Only change/);
  assert.throws(() => check({}, { files: ['practice/other/resource.md'] }), /Only change/);
  assert.throws(() => check({}, { added: [] }), /already/);
});

test('allow unrelated maintenance, issue fixes and other repository links', () => {
  check({ title: 'Update docs' }, { files: ['README.md', 'practice/tasks.json'] });
  check({ title: 'Fixes #9' }, { files: ['src/index.js'] });
  check({ body: 'Closes other/lab#2' });
});

test('every starter needs a real edit, even after the guide fills in the login', () => {
  for (const task of tasks) {
    const starter = task.steps.find((step) => step.code).code.replaceAll('<your-username>', pr.user.login);
    assert.throws(() => verifyPracticeText(task, pr.user.login, '  ' + starter + '\n'), /starter example/);
    assert.throws(() => verifyPracticeText(task, pr.user.login, '   '), /solution/);
  }
});

test('a personalized intro and a completed label are ready for human review', () => {
  const verify = (slug, content) =>
    verifyPracticeText(
      tasks.find((q) => q.slug === slug),
      pr.user.login,
      content,
    );
  verify('hello-lab', '- [River](https://github.com/river-dev) — Learning accessible HTML.');
  assert.throws(() => verify('label-input', '<label for="TODO">Search</label>'), /TODO/);
  assert.throws(() => verify('label-input', "<input type='search' id='TODO'>"), /TODO/);
  verify('label-input', '<label for="search">Search TODO items</label><input id="search" type="search">');
});
