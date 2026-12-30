import assert from 'node:assert/strict';
import test from 'node:test';
import { alphabetLessonData, TURKISH_LETTERS } from './turkish-alphabet';

test('Turkish alphabet lesson contains all 29 letters in canonical order', () => {
  const canonicalOrder = [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];
  assert.deepEqual(TURKISH_LETTERS.map(({ upper }) => upper), canonicalOrder);
  assert.equal(new Set(TURKISH_LETTERS.map(({ upper }) => upper)).size, 29);
  assert.equal(alphabetLessonData.dialogues.length, 29);
});

test('alphabet lesson exercises each have one server-verifiable correct choice', () => {
  assert.equal(alphabetLessonData.exercises.length, 3);
  for (const exercise of alphabetLessonData.exercises) {
    assert.equal(exercise.type, 'multiple_choice');
    assert.equal(exercise.options.filter(({ isCorrect }) => isCorrect).length, 1);
  }
});
