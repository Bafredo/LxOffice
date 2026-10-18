import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRecentDocuments,
  addRecentDocument,
  togglePinRecent,
  removeRecentDocument,
  clearRecentDocuments,
} from '../apps/desktop/src/recentDocuments.ts';
import {
  getAccountProfile,
  signInWithProvider,
  signOutAccount,
  sampleCloudDocuments,
} from '../apps/desktop/src/account.ts';
import {
  htmlToMarkdown,
  htmlToPlainText,
  createStandaloneHtml,
  exportFormatList,
} from '../apps/desktop/src/formatConverters.ts';
import { ShapeExtension } from '../apps/desktop/src/extensions/ShapeExtension.ts';

// In-memory localStorage mock for node test runner
if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) || null,
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

test('RecentDocuments adds, lists, pins, and removes items', () => {
  localStorage.clear();
  const initial = getRecentDocuments();
  assert.ok(initial.length > 0);

  // Add new recent
  const added = addRecentDocument({
    title: 'Financial Q4 Report.docx',
    filePath: '/home/documents/Financial Q4 Report.docx',
    previewSnippet: 'Executive revenue targets',
  });
  assert.equal(added[0].title, 'Financial Q4 Report.docx');
  assert.equal(added[0].isPinned, false);

  // Pin recent item
  const docId = added[0].id;
  const pinned = togglePinRecent(docId);
  assert.equal(pinned.find((d) => d.id === docId)?.isPinned, true);

  // Remove recent item
  const removed = removeRecentDocument(docId);
  assert.equal(removed.find((d) => d.id === docId), undefined);

  // Clear recents
  const cleared = clearRecentDocuments();
  assert.equal(cleared.length, 0);
});

test('Account module supports dummy Google and GitHub sign-in, sign-out, and cloud documents', () => {
  localStorage.clear();
  const initial = getAccountProfile();
  assert.equal(initial.signedIn, false);

  // Sign in with Google
  const googleProfile = signInWithProvider('google');
  assert.equal(googleProfile.signedIn, true);
  assert.equal(googleProfile.provider, 'google');
  assert.ok(googleProfile.email.includes('@'));

  // Sign in with GitHub
  const githubProfile = signInWithProvider('github');
  assert.equal(githubProfile.signedIn, true);
  assert.equal(githubProfile.provider, 'github');

  // Verify cloud documents availability
  assert.ok(sampleCloudDocuments.length >= 2);
  assert.ok(sampleCloudDocuments.some((d) => d.provider === 'google'));
  assert.ok(sampleCloudDocuments.some((d) => d.provider === 'github'));

  // Sign out
  const signedOut = signOutAccount();
  assert.equal(signedOut.signedIn, false);
});

test('exportFormats htmlToMarkdown converts headings, lists, bold, and links', () => {
  const html = `
    <h1>Document Title</h1>
    <p>This is <strong>bold</strong> and <em>italic</em> text with a <a href="https://example.com">link</a>.</p>
    <ul>
      <li>First bullet</li>
      <li>Second bullet</li>
    </ul>
    <blockquote>Important note</blockquote>
  `;

  const md = htmlToMarkdown(html);
  assert.ok(md.includes('# Document Title'));
  assert.ok(md.includes('**bold**'));
  assert.ok(md.includes('*italic*'));
  assert.ok(md.includes('[link](https://example.com)'));
  assert.ok(md.includes('- First bullet'));
  assert.ok(md.includes('> Important note'));
});

test('exportFormats htmlToPlainText strips tags and preserves spacing', () => {
  const html = `
    <h1>Executive Summary</h1>
    <p>Line 1 of content.</p>
    <p>Line 2 of content.</p>
  `;
  const text = htmlToPlainText(html);
  assert.ok(text.includes('Executive Summary'));
  assert.ok(text.includes('Line 1 of content.'));
  assert.ok(!text.includes('<h1>'));
  assert.ok(!text.includes('<p>'));
});

test('exportFormats creates standalone HTML with page setup styles', () => {
  const pageSetup = {
    paperSize: 'a4',
    orientation: 'portrait',
    margins: { top: 96, bottom: 96, left: 96, right: 96 },
  };
  const htmlDoc = createStandaloneHtml('My Export', '<p>Hello world</p>', pageSetup);
  assert.ok(htmlDoc.includes('<!DOCTYPE html>'));
  assert.ok(htmlDoc.includes('<title>My Export</title>'));
  assert.ok(htmlDoc.includes('Hello world'));
  assert.ok(htmlDoc.includes('padding: 96px 96px 96px 96px'));
});

test('exportFormatList includes PDF, DOCX, Markdown, JSON, Text, and HTML', () => {
  const ids = exportFormatList.map((f) => f.id);
  assert.ok(ids.includes('pdf'));
  assert.ok(ids.includes('docx'));
  assert.ok(ids.includes('markdown'));
  assert.ok(ids.includes('json'));
  assert.ok(ids.includes('txt'));
  assert.ok(ids.includes('html'));
});

test('ShapeExtension supports wrap attribute with square float wrapping by default', () => {
  const attrs = ShapeExtension.config.addAttributes();
  assert.ok(attrs.wrap);
  assert.equal(attrs.wrap.default, 'square');
});
