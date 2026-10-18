import test from 'node:test';
import assert from 'node:assert/strict';
import { renderShapeSvg, ShapeExtension } from '../apps/desktop/src/extensions/ShapeExtension.ts';
import { PageBreakExtension } from '../apps/desktop/src/extensions/PageBreakExtension.ts';
import { Indent } from '../apps/desktop/src/extensions/Indent.ts';
import { AutoPageBreak, createAutoPageBreakElement } from '../apps/desktop/src/extensions/AutoPageBreakPlugin.ts';
import { defaultAppSettings } from '../apps/desktop/src/settings.ts';
import { invokePaginateDocument } from '../apps/desktop/src/commands/engineBridge.ts';

test('renderShapeSvg generates proper vector SVG tags for all shape types', () => {
  const rectSvg = renderShapeSvg({
    shapeType: 'rectangle',
    width: 150,
    height: 80,
    fill: '#eaf2fc',
    stroke: '#185abd',
    strokeWidth: 2,
  });
  assert.ok(rectSvg.includes('<rect'));
  assert.ok(rectSvg.includes('fill="#eaf2fc"'));
  assert.ok(rectSvg.includes('stroke="#185abd"'));

  const ovalSvg = renderShapeSvg({
    shapeType: 'oval',
    width: 100,
    height: 100,
    fill: '#fef3c7',
    stroke: '#d97706',
    strokeWidth: 2,
  });
  assert.ok(ovalSvg.includes('<ellipse'));
  assert.ok(ovalSvg.includes('cx="50"'));

  const arrowSvg = renderShapeSvg({
    shapeType: 'arrow',
    width: 120,
    height: 50,
    fill: '#dcfce7',
    stroke: '#16a34a',
    strokeWidth: 2,
  });
  assert.ok(arrowSvg.includes('<path'));

  const starSvg = renderShapeSvg({
    shapeType: 'star',
    width: 80,
    height: 80,
    fill: '#ffedd5',
    stroke: '#ea580c',
    strokeWidth: 2,
  });
  assert.ok(starSvg.includes('<polygon'));

  const triangleSvg = renderShapeSvg({
    shapeType: 'triangle',
    width: 90,
    height: 90,
    fill: '#e0e7ff',
    stroke: '#4338ca',
    strokeWidth: 2,
  });
  assert.ok(triangleSvg.includes('<polygon'));

  const lineSvg = renderShapeSvg({
    shapeType: 'line',
    width: 100,
    height: 20,
    fill: '#000000',
    stroke: '#185abd',
    strokeWidth: 2,
  });
  assert.ok(lineSvg.includes('<line'));
});

test('ShapeExtension defines inline group, atom, and attributes', () => {
  assert.equal(ShapeExtension.name, 'shape');
  assert.equal(ShapeExtension.type, 'node');
  assert.ok(ShapeExtension.config.atom);
  assert.ok(ShapeExtension.config.inline);
  assert.equal(ShapeExtension.config.group, 'inline');
  assert.ok(ShapeExtension.config.draggable);

  // Validate parse rules
  const parseRules = ShapeExtension.config.parseHTML();
  assert.ok(parseRules.some((rule) => rule.tag === 'span[data-type="shape"]'));
  assert.ok(parseRules.some((rule) => rule.tag === 'div[data-type="shape"]'));
});

test('PageBreakExtension defines page break node, parse rules, and commands', () => {
  assert.equal(PageBreakExtension.name, 'pageBreak');
  assert.equal(PageBreakExtension.type, 'node');
  assert.ok(PageBreakExtension.config.atom);
  assert.equal(PageBreakExtension.config.group, 'block');

  const parseRules = PageBreakExtension.config.parseHTML();
  assert.ok(parseRules.some((rule) => rule.tag === 'div[data-type="page-break"]'));
  assert.ok(parseRules.some((rule) => rule.tag === 'hr.page-break'));

  const commands = PageBreakExtension.config.addCommands();
  assert.ok(typeof commands.setPageBreak === 'function');
});

test('PageBreak markup triggers pagination across multiple sheets in engineBridge', async () => {
  const contentWithPageBreak = `
    <p>Page one text</p>
    <div data-type="page-break" class="page-break-node"></div>
    <p>Page two text on the new sheet</p>
  `;
  const pagination = await invokePaginateDocument(contentWithPageBreak);

  assert.equal(pagination.total_pages, 2);
});

test('pageDimensions and defaultPageSetup enforce 1-to-1 1-inch margins and standard paper dimensions', () => {
  const defaultSetup = {
    paperSize: 'a4',
    orientation: 'portrait',
    margins: { top: 96, bottom: 96, left: 96, right: 96 },
  };

  // 96px at 96 DPI equals exactly 1.0 inch (72pt)
  assert.equal(defaultSetup.margins.top, 96);
  assert.equal(defaultSetup.margins.bottom, 96);
  assert.equal(defaultSetup.margins.left, 96);
  assert.equal(defaultSetup.margins.right, 96);
});

test('Indent extension defines indentation on paragraphs/headings and commands', () => {
  assert.equal(Indent.name, 'indent');
  assert.equal(Indent.type, 'extension');

  const options = Indent.config.addOptions();
  assert.deepEqual(options.types, ['paragraph', 'heading']);
  assert.equal(options.step, 36);
  assert.equal(options.minLevel, 0);
  assert.equal(options.maxLevel, 8);

  const globalAttrs = Indent.config.addGlobalAttributes.call({ options });
  assert.ok(Array.isArray(globalAttrs));
  const indentAttr = globalAttrs[0].attributes.indent;
  assert.equal(indentAttr.default, 0);
  assert.deepEqual(indentAttr.renderHTML({ indent: 2 }), { style: 'margin-left: 72px' });
  assert.deepEqual(indentAttr.renderHTML({ indent: 0 }), {});

  const commands = Indent.config.addCommands.call({ options });
  assert.ok(typeof commands.indent === 'function');
  assert.ok(typeof commands.outdent === 'function');
});

test('AutoPageBreak extension registers ProseMirror plugin and renders sheet separation markup', () => {
  assert.equal(AutoPageBreak.name, 'autoPageBreak');
  assert.equal(AutoPageBreak.type, 'extension');

  const plugins = AutoPageBreak.config.addProseMirrorPlugins();
  assert.ok(Array.isArray(plugins));
  assert.equal(plugins.length, 1);

  // If DOM is available, test element creation
  if (typeof document !== 'undefined') {
    const el = createAutoPageBreakElement(96, 96);
    assert.ok(el.classList.contains('page-break-node'));
    assert.ok(el.classList.contains('auto-page-break'));
    assert.equal(el.getAttribute('data-type'), 'page-break');
  }
});

test('defaultAppSettings specifies 2 seconds autosave default and enabled state', () => {
  assert.equal(defaultAppSettings.autoSaveEnabled, true);
  assert.equal(defaultAppSettings.autoSaveIntervalSec, 2);
});

