import test from 'node:test';
import assert from 'node:assert/strict';
import {
  invokeGetSystemLocations,
  invokeListDirectory,
  invokeReadDocumentFileNative,
} from '../apps/desktop/src/commands/engineBridge.ts';
import { parseDocument } from '../apps/desktop/src/documentFormat.ts';
import { initialSampleRecents } from '../apps/desktop/src/recentDocuments.ts';
import { createStandaloneHtml } from '../apps/desktop/src/formatConverters.ts';

test('engineBridge filesystem explorer provides system locations and directory listings', async () => {
  const locs = await invokeGetSystemLocations();
  assert.ok(locs.home);
  assert.ok(locs.documents);
  assert.ok(locs.desktop);
  assert.ok(locs.downloads);
  assert.ok(locs.current_dir);
  assert.ok(locs.root);

  const listing = await invokeListDirectory(locs.documents);
  assert.equal(listing.current_path, locs.documents);
  assert.ok(Array.isArray(listing.entries));
  assert.ok(listing.entries.length > 0);

  const docxEntry = listing.entries.find((e) => e.extension === 'docx');
  assert.ok(docxEntry);
  assert.equal(docxEntry.is_supported_document, true);
  assert.equal(docxEntry.is_dir, false);

  const folderEntry = listing.entries.find((e) => e.is_dir);
  assert.ok(folderEntry);
  assert.equal(folderEntry.is_dir, true);
});

test('native document reader reads files and assigns titles', async () => {
  const res = await invokeReadDocumentFileNative('/home/user/Documents/Annual Report 2026.docx');
  assert.equal(res.title, 'Annual Report 2026');
  assert.equal(res.is_docx, true);
  assert.ok(res.content.includes('Annual Report 2026'));
});

test('parseDocument supports Markdown .md files into structured HTML', () => {
  const md = '# Project Overview\n\n## Goals\n\n- Zero latency\n- 1:1 fidelity\n\nAll features active.';
  const doc = parseDocument(md, 'Architecture.md');
  assert.equal(doc.title, 'Architecture');
  assert.ok(doc.content.includes('<h1>Project Overview</h1>'));
  assert.ok(doc.content.includes('<h2>Goals</h2>'));
  assert.ok(doc.content.includes('<li>Zero latency</li>'));
  assert.ok(doc.content.includes('<p>All features active.</p>'));
});

test('initial sample recents have real content so clicking them immediately opens real documents', () => {
  assert.ok(initialSampleRecents.length >= 3);
  for (const item of initialSampleRecents) {
    assert.ok(item.title);
    assert.ok(item.content, `Sample recent ${item.title} must have real content`);
    assert.ok(item.content.length > 20);
  }
});

test('createStandaloneHtml strictly enforces paper size, orientation, and margins for 1:1 fidelity', () => {
  const pageSetup = {
    paperSize: 'letter',
    orientation: 'landscape',
    margins: { top: 72, bottom: 72, left: 72, right: 72 },
  };
  const html = createStandaloneHtml('Financial Report', '<p>Report Body</p>', pageSetup);
  // Letter in landscape is 1056px width by 816px height
  assert.ok(html.includes('width: 1056px;'));
  assert.ok(html.includes('min-height: 816px;'));
  assert.ok(html.includes('padding: 72px 72px 72px 72px;'));
  assert.ok(html.includes('size: letter landscape;'));
});
