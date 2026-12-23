import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const tasks = JSON.parse(readFileSync(new URL('../practice/tasks.json', import.meta.url), 'utf8'));

test('practice tasks have distinct credits, safe filenames and a check', () => {
  assert.equal(new Set(tasks.map((task) => task.slug)).size, tasks.length);
  assert.equal(new Set(tasks.map((task) => task.files[0])).size, tasks.length);
  const levels = ['Starter', 'Easy', 'Medium'];
  assert.deepEqual([...new Set(tasks.map((task) => task.level))], levels);
  for (const task of tasks) {
    assert.match(task.slug, /^[a-z][a-z0-9-]+$/);
    assert.doesNotMatch(task.slug, /^issue-/);
    assert.equal(task.files.length, 1);
    if (task.slug === 'hello-lab') assert.equal(task.files[0], 'README.md');
    else assert.match(task.files[0], /^practice\/<your-username>\/[a-z0-9-]+(?:\.test)?\.(md|css|html|js)$/);
    assert.ok(task.steps.length >= 2 && task.steps.every((step) => step.title && step.body));
    assert.ok(task.title && task.summary && task.doneWhen.length && task.skills.length);
    assert.ok(Number.isInteger(task.xp) && task.xp > 0 && task.xp <= 100);
    assert.ok(Number.isInteger(task.minutes) && task.minutes > 0 && task.minutes <= 60);
  }
});
