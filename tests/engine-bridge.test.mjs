import test from 'node:test';
import assert from 'node:assert/strict';
import { invokeDocumentStats, invokeSearchDocument, invokeReplaceDocument } from '../apps/desktop/src/commands/engineBridge.ts';

test('engineBridge stats counts words and characters accurately', async () => {
  const content = '<p>The quick brown fox jumps over the lazy dog.</p><p>Second paragraph.</p>';
  const stats = await invokeDocumentStats(content);
  assert.equal(stats.words, 11);
  assert.ok(stats.characters > 50);
  assert.ok(stats.characters_no_spaces > 40);
  assert.equal(stats.paragraphs, 2);
  assert.equal(stats.reading_time_minutes, 1);
});

test('engineBridge search finds matching occurrences and snippets', async () => {
  const content = 'Word processing with Microsoft Word compatibility and word counting.';
  const resInsensitive = await invokeSearchDocument(content, 'word', false, false, false);
  assert.equal(resInsensitive.total_matches, 3);
  assert.equal(resInsensitive.matches.length, 3);

  const resExact = await invokeSearchDocument(content, 'Word', true, true, false);
  assert.equal(resExact.total_matches, 2);
});

test('engineBridge replace performs single and global replacements', async () => {
  const content = 'apples and oranges and apples';
  const resSingle = await invokeReplaceDocument(content, 'apples', 'bananas', false, true, false, false);
  assert.equal(resSingle.replacements_count, 1);
  assert.equal(resSingle.new_content, 'bananas and oranges and apples');

  const resAll = await invokeReplaceDocument(content, 'apples', 'peaches', false, true, false, true);
  assert.equal(resAll.replacements_count, 2);
  assert.equal(resAll.new_content, 'peaches and oranges and peaches');
});
