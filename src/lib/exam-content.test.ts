import assert from 'node:assert/strict';
import test from 'node:test';
import { examQuestions } from './exam-content';

test('B2 Fabrika false-friend question keys the Turkish meaning, factory', () => {
  const question = examQuestions.find(({ id }) => id === 'b2-vocab-false-friend-fabrika');

  assert.ok(question);
  assert.equal(question.options[question.correctIndex], 'Fabrika');
  assert.match(question.explanation.en, /Fabrika means factory in Turkish/i);
  assert.match(question.explanation.en, /not the English word fabric/i);
  assert.match(question.explanation.prs, /Fabrika در ترکی به معنای کارخانه است/);
});
