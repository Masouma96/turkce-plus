import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateRequiredProgress } from './curriculum';

test('required progress excludes optional lessons from the denominator', () => {
  const result = calculateRequiredProgress([
    { lessonId: 'done', isRequired: true },
    { lessonId: 'next', isRequired: true },
    { lessonId: 'optional', isRequired: false },
  ], new Set(['done', 'optional']));

  assert.deepEqual(result, { completed: 1, total: 2, percent: 50 });
});

test('progress is unknown when there are no required lessons', () => {
  const result = calculateRequiredProgress(
    [{ lessonId: 'optional', isRequired: false }],
    new Set(['optional']),
  );

  assert.deepEqual(result, { completed: 0, total: 0, percent: null });
});

test('required progress is zero only when published required lessons exist and none are complete', () => {
  const result = calculateRequiredProgress(
    [{ lessonId: 'first', isRequired: true }],
    new Set(),
  );

  assert.deepEqual(result, { completed: 0, total: 1, percent: 0 });
});
