import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStep } from './next.js';

test('an empty guide has no next step', () => {
  assert.equal(nextStep([]), null);
});

test('a completed guide has no next step', () => {
  assert.equal(nextStep([{ title: 'Read', done: true }]), null);
});

test('returns the first unfinished title in guide order', () => {
  const guide = [
    { title: 'Read', done: true },
    { title: 'Edit', done: false },
    { title: 'Submit', done: false },
  ];
  assert.equal(nextStep(guide), 'Edit');
});
