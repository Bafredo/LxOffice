import test from 'node:test';
import assert from 'node:assert/strict';
import { invokeExportDocx, invokeImportDocx } from '../apps/desktop/src/commands/engineBridge.ts';

test('DOCX import and export roundtrip via engineBridge', async () => {
  const originalHtml = '<p>Testing <strong>native Word</strong> import and export.</p>';
  const docxBytes = await invokeExportDocx(originalHtml, 'Test Document');
  assert.ok(docxBytes.length > 0);

  // In test environment without Tauri runtime, fallback provides clean text roundtrip
  const importedHtml = await invokeImportDocx(docxBytes);
  assert.ok(importedHtml.includes('native Word'));
});
