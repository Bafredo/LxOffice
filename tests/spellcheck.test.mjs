import test from 'node:test';
import assert from 'node:assert/strict';
import { invokeCheckSpelling } from '../apps/desktop/src/commands/engineBridge.ts';

test('engineBridge spellcheck flags common misspelled words', async () => {
  const text = 'Hello wrld, this is teh test document.';
  const issues = await invokeCheckSpelling(text);
  assert.ok(issues.length >= 2);
  assert.ok(issues.some((i) => i.word.toLowerCase() === 'teh'));
  assert.ok(issues.some((i) => i.word.toLowerCase() === 'wrld'));
});
