import test from 'node:test';
import assert from 'node:assert/strict';
import { Schema } from '../apps/desktop/node_modules/@tiptap/pm/model/dist/index.js';
import { schema as basicSchema } from '../apps/desktop/node_modules/@tiptap/pm/schema-basic/dist/index.js';
import { EditorState } from '../apps/desktop/node_modules/@tiptap/pm/state/dist/index.js';
import { captureFormat, applyFormattingToRange } from '../apps/desktop/src/commands/formatPainter.ts';

// Test mock schema with bold and italic marks
const schema = new Schema({
  nodes: basicSchema.spec.nodes,
  marks: {
    bold: {},
    italic: {},
  },
});

const createMockEditor = (docNode, from = 1, to = 1) => {
  const state = EditorState.create({
    doc: docNode,
    schema,
  });
  // Set selection
  const tr = state.tr;
  const $from = docNode.resolve(from);
  const $to = docNode.resolve(to);
  const sel = state.selection.constructor.between($from, $to);
  const resolvedState = state.apply(tr.setSelection(sel));

  let currentState = resolvedState;
  const dispatchedTransactions = [];

  const editor = {
    state: currentState,
    schema,
    view: {
      dispatch: (tr) => {
        dispatchedTransactions.push(tr);
        currentState = currentState.apply(tr);
        editor.state = currentState;
      },
      dom: {
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    },
    on: () => {},
    off: () => {},
  };

  return { editor, getDispatched: () => dispatchedTransactions };
};

test('captureFormat captures bold mark from selection without throwing', () => {
  const boldMark = schema.marks.bold.create();
  const textNodeWithBold = schema.text('Hello', [boldMark]);
  const p = schema.nodes.paragraph.create({}, [textNodeWithBold]);
  const doc = schema.nodes.doc.create({}, [p]);

  const { editor } = createMockEditor(doc, 1, 6);
  const snapshot = captureFormat(editor);
  assert.equal(snapshot.marks.length, 1);
  assert.equal(snapshot.marks[0].type.name, 'bold');
});

test('captureFormat handles collapsed cursor without throwing', () => {
  const boldMark = schema.marks.bold.create();
  const textNode = schema.text('World', [boldMark]);
  const p = schema.nodes.paragraph.create({}, [textNode]);
  const doc = schema.nodes.doc.create({}, [p]);

  const { editor } = createMockEditor(doc, 2, 2);
  const snapshot = captureFormat(editor);
  assert.ok(Array.isArray(snapshot.marks));
});

test('applyFormattingToRange applies captured marks to target range', () => {
  const boldMark = schema.marks.bold.create();
  const italicMark = schema.marks.italic.create();

  const textNode1 = schema.text('Source', [boldMark]);
  const textNode2 = schema.text('Target', [italicMark]);
  const p = schema.nodes.paragraph.create({}, [textNode1, textNode2]);
  const doc = schema.nodes.doc.create({}, [p]);

  const { editor } = createMockEditor(doc, 1, 7);
  const snapshot = captureFormat(editor);

  // Target text 'Target' is at positions 7 to 13
  const painted = applyFormattingToRange(editor, snapshot, 7, 13);
  assert.equal(painted, true);

  // Check that target text now has bold mark and italic was removed
  const targetNode = editor.state.doc.nodeAt(7);
  assert.ok(targetNode.marks.some((m) => m.type.name === 'bold'));
  assert.ok(!targetNode.marks.some((m) => m.type.name === 'italic'));
});
