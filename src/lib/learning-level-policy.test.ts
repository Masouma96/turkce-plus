import assert from 'node:assert/strict';
import test from 'node:test';
import {
  completedLevelsFromPlacement,
  needsLevelChangeConfirmation,
  newlyCreditedXp,
  parseLearningLevelQuery,
} from './learning-level-policy';
import { getGuestLearningLevel, saveGuestLearningLevel } from './guest-progress';

test('guest A1 and C1 selections survive strict URL parsing', () => {
  assert.deepEqual(parseLearningLevelQuery(['A1']), { valid: true, level: 'A1' });
  assert.deepEqual(parseLearningLevelQuery(['C1']), { valid: true, level: 'C1' });
});

test('guest level survives a page refresh in local storage', () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
    clear: () => values.clear(),
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() { return values.size; },
  } satisfies Storage;
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: storage } });

  try {
    saveGuestLearningLevel('B2');
    assert.equal(getGuestLearningLevel(), 'B2');
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
});

test('missing levels are allowed while invalid or repeated URL levels are rejected', () => {
  assert.deepEqual(parseLearningLevelQuery([]), { valid: true, level: null });
  assert.deepEqual(parseLearningLevelQuery(['A7']), { valid: false, level: null });
  assert.deepEqual(parseLearningLevelQuery(['B2', 'C1']), { valid: false, level: null });
});

test('a different guest level needs confirmation and a confirmed level does not', () => {
  assert.equal(needsLevelChangeConfirmation('A1', 'B2', false), true);
  assert.equal(needsLevelChangeConfirmation('A1', 'B2', true), false);
  assert.equal(needsLevelChangeConfirmation('B2', 'B2', false), false);
  assert.equal(needsLevelChangeConfirmation('B2', 'B2', true), false);
});

test('manual B2 selection alone does not imply lower level completion', () => {
  assert.deepEqual(completedLevelsFromPlacement(null), []);
  assert.deepEqual(completedLevelsFromPlacement('A1'), []);
});

test('placement completion is derived only from an explicit placement result', () => {
  assert.deepEqual(completedLevelsFromPlacement('C1'), ['A1', 'A2', 'B1', 'B2']);
});

test('replaying a guest sync credits XP only once', () => {
  const firstSyncDelta = newlyCreditedXp(0, 15);
  const scoreAfterFirstSync = 0 + firstSyncDelta;
  const secondSyncDelta = newlyCreditedXp(scoreAfterFirstSync, 15);

  assert.equal(firstSyncDelta, 15);
  assert.equal(secondSyncDelta, 0);
  assert.equal(newlyCreditedXp(20, 15), 0);
});
