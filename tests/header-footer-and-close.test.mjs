import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultPageSetup, defaultHeaderFooter, parseDocument } from '../apps/desktop/src/documentFormat.ts';
import { createAutoPageBreakElement } from '../apps/desktop/src/extensions/AutoPageBreakPlugin.ts';

test('defaultHeaderFooter initializes page numbers and distance defaults', () => {
  const hf = defaultHeaderFooter();
  assert.equal(hf.showPageNumber, true);
  assert.equal(hf.pageNumberFormat, 'number');
  assert.equal(hf.pageNumberPosition, 'bottom-right');
  assert.equal(hf.headerDistance, 36);
  assert.equal(hf.footerDistance, 36);
});

test('defaultPageSetup includes headerFooter configuration', () => {
  const setup = defaultPageSetup();
  assert.ok(setup.headerFooter);
  assert.equal(setup.margins.top, 96);
  assert.equal(setup.margins.bottom, 96);
  assert.equal(setup.margins.left, 96);
  assert.equal(setup.margins.right, 96);
  assert.equal(setup.headerFooter.showPageNumber, true);
});

test('parseDocument preserves custom header and footer configuration', () => {
  const docJson = JSON.stringify({
    version: 1,
    title: 'Custom HF Document',
    content: '<p>Body content</p>',
    pageSetup: {
      paperSize: 'a4',
      orientation: 'portrait',
      margins: { top: 72, bottom: 72, left: 72, right: 72 },
      headerFooter: {
        headerLeft: 'Company Confidential',
        headerCenter: 'Quarterly Report',
        footerRight: 'Page {page}',
        showPageNumber: true,
        headerDistance: 40,
        footerDistance: 40,
      },
    },
  });

  const parsed = parseDocument(docJson, 'Report.osdoc');
  assert.equal(parsed.title, 'Custom HF Document');
  assert.equal(parsed.pageSetup.margins.top, 72);
  assert.equal(parsed.pageSetup.headerFooter?.headerLeft, 'Company Confidential');
  assert.equal(parsed.pageSetup.headerFooter?.headerCenter, 'Quarterly Report');
  assert.equal(parsed.pageSetup.headerFooter?.footerRight, 'Page {page}');
  assert.equal(parsed.pageSetup.headerFooter?.headerDistance, 40);
});

test('createAutoPageBreakElement constructs sheet bottom footer and top header with page numbers', () => {
  // Simulate DOM document in test environment if needed
  globalThis.document = globalThis.document || {
    createElement(tag) {
      return {
        className: '',
        attributes: {},
        innerHTML: '',
        children: [],
        style: {},
        setAttribute(k, v) { this.attributes[k] = v; },
        appendChild(child) { this.children.push(child); },
      };
    },
  };

  const elem = createAutoPageBreakElement(96, 96, 2, 5, 'My Header', 'My Footer', 'Page 2 of 5');
  assert.ok(elem);
  assert.equal(elem.attributes['data-type'], 'page-break');
  assert.equal(elem.children.length, 3);
  assert.ok(elem.children[0].innerHTML.includes('My Footer'));
  assert.ok(elem.children[0].innerHTML.includes('Page 2 of 5'));
  assert.ok(elem.children[2].innerHTML.includes('My Header'));
  assert.ok(elem.children[2].innerHTML.includes('Page 3'));
});
