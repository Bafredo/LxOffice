import test from 'node:test';
import assert from 'node:assert/strict';
import { clipboardHistory } from '../apps/desktop/src/commands/clipboard.ts';

test('clipboard history retains the newest 24 session items and can be cleared', () => {
  clipboardHistory.clear();
  for (let index = 0; index < 30; index += 1) clipboardHistory.add(`item ${index}`, null);
  const entries = clipboardHistory.getSnapshot();
  assert.equal(entries.length, 24);
  assert.equal(entries[0].text, 'item 29');
  assert.equal(entries.at(-1).text, 'item 6');
  clipboardHistory.clear();
  assert.equal(clipboardHistory.getSnapshot().length, 0);
});
