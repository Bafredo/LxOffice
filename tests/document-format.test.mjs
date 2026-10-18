import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultPageSetup, parseDocument, serializeDocument } from '../apps/desktop/src/documentFormat.ts';

test('round-trips native document content and page setup', () => {
  const original = { version: 1, title: 'Report', pageSetup: { ...defaultPageSetup(), paperSize: 'letter' }, content: '<h1>Report</h1><p><strong>Saved</strong></p>', savedAt: '2026-10-18T12:00:00.000Z' };
  assert.deepEqual(parseDocument(serializeDocument(original), 'Report.osdoc'), original);
});

test('rejects unknown versions and malformed page setup', () => {
  assert.throws(() => parseDocument('{"version":2,"content":"<p>x</p>"}', 'x.osdoc'), /unsupported format version/);
  assert.throws(() => parseDocument('{"content":"<p>x</p>","pageSetup":{"paperSize":"unknown"}}', 'x.osdoc'), /page setup is invalid/);
});

test('escapes plain text when importing a txt file', () => {
  const imported = parseDocument('a < b & c', 'notes.txt');
  assert.equal(imported.content, '<p>a &lt; b &amp; c</p>');
});
