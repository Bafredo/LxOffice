import test from 'node:test';
import assert from 'node:assert/strict';
import { invokePaginateDocument } from '../apps/desktop/src/commands/engineBridge.ts';

test('engineBridge paginateDocument calculates page counts for documents', async () => {
  const shortContent = '<p>Single page text.</p>';
  const shortResult = await invokePaginateDocument(shortContent, 'a4', 'portrait');
  assert.equal(shortResult.total_pages, 1);
  assert.ok(shortResult.page_height_pt > 500);

  // 1500 words should be multiple pages
  const longText = Array.from({ length: 150 }).map(() => 'This is paragraph content simulating a long manuscript with multiple lines.').join('\n');
  const longResult = await invokePaginateDocument(longText, 'a4', 'portrait');
  assert.ok(longResult.total_pages >= 2);
});
