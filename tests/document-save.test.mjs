import test from 'node:test';
import assert from 'node:assert/strict';
import { invokeSaveDocumentFileNative, invokeReadDocumentFileNative } from '../apps/desktop/src/commands/engineBridge.ts';
import { defaultPageSetup } from '../apps/desktop/src/documentFormat.ts';

test('invokeSaveDocumentFileNative saves and returns saved path', async () => {
  const testPath = '/tmp/lxoffice-test-native-save.docx';
  const content = '<p>Testing save document file <strong>native</strong> bridge.</p>';
  const title = 'Save Document Test';
  const pageSetup = defaultPageSetup();

  const savedPath = await invokeSaveDocumentFileNative(testPath, content, title, pageSetup);
  assert.equal(savedPath, testPath);
});

test('invokeSaveDocumentFileNative supports osdoc and json formats', async () => {
  const osdocPath = '/tmp/lxoffice-test-doc.osdoc';
  const jsonContent = JSON.stringify({ version: 1, title: 'Sample OSDOC', content: '<p>OSDOC body</p>' });
  const savedOsdoc = await invokeSaveDocumentFileNative(osdocPath, jsonContent);
  assert.equal(savedOsdoc, osdocPath);

  const jsonPath = '/tmp/lxoffice-test-doc.json';
  const savedJson = await invokeSaveDocumentFileNative(jsonPath, jsonContent);
  assert.equal(savedJson, jsonPath);
});

test('invokeReadDocumentFileNative reads back document data correctly', async () => {
  const readRes = await invokeReadDocumentFileNative('/tmp/sample-quarterly-report.docx');
  assert.ok(readRes.content);
  assert.equal(readRes.title, 'sample-quarterly-report');
  assert.equal(readRes.is_docx, true);
});
