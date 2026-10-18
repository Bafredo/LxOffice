import test from 'node:test';
import assert from 'node:assert/strict';
import { transformCaseSegment } from '../apps/desktop/src/commands/changeCase.ts';

test('case changes continue across formatting segments', () => {
  const state = { startOfSentence: true, startOfWord: true };
  assert.equal(transformCaseSegment('hELLO. ', 'sentence', state, 'en'), 'Hello. ');
  assert.equal(transformCaseSegment('wORLD', 'sentence', state, 'en'), 'World');
});

test('title and toggle case handle contractions and Unicode letters', () => {
  assert.equal(transformCaseSegment("it's a story", 'capitalize', { startOfSentence: true, startOfWord: true }, 'en'), "It's A Story");
  assert.equal(transformCaseSegment('istanbul', 'capitalize', { startOfSentence: true, startOfWord: true }, 'tr'), 'İstanbul');
  assert.equal(transformCaseSegment('AbC', 'toggle', { startOfSentence: true, startOfWord: true }, 'en'), 'aBc');
});
