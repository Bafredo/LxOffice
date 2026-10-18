import type { Editor } from '@tiptap/react';
import type { Mark } from '@tiptap/pm/model';

const paintedMarkNames = ['bold', 'italic', 'underline', 'strike', 'subscript', 'superscript', 'textStyle', 'highlight'];

interface PainterSnapshot {
  marks: readonly Mark[];
  paragraphAlign: string | null;
  sourceFrom: number;
  sourceTo: number;
}

export const captureFormat = (editor: Editor): PainterSnapshot => {
  const selection = editor.state.selection;
  if (selection.empty) throw new Error('Select formatted text first.');
  const $from = editor.state.doc.resolve(selection.from);
  const textNode = editor.state.doc.nodeAt(selection.from);
  const marks = (textNode?.marks || $from.marks()).filter((mark) => paintedMarkNames.includes(mark.type.name));
  const includesParagraphMark = selection.to > $from.end();
  const paragraphAlign = includesParagraphMark && typeof $from.parent.attrs.textAlign === 'string' ? $from.parent.attrs.textAlign : null;
  return { marks, paragraphAlign, sourceFrom: selection.from, sourceTo: selection.to };
};

export const paintSelection = (editor: Editor, source: PainterSnapshot): boolean => {
  const { from, to, empty } = editor.state.selection;
  if (empty || (from === source.sourceFrom && to === source.sourceTo)) return false;
  const tr = editor.state.tr;
  for (const name of paintedMarkNames) {
    const type = editor.schema.marks[name];
    if (type) tr.removeMark(from, to, type);
  }
  for (const mark of source.marks) tr.addMark(from, to, mark);
  if (source.paragraphAlign) {
    editor.state.doc.nodesBetween(from, to, (node, pos) => {
      if (node.type.name === 'paragraph' || node.type.name === 'heading') tr.setNodeMarkup(pos, undefined, { ...node.attrs, textAlign: source.paragraphAlign });
    });
  }
  if (!tr.docChanged) return true;
  editor.view.dispatch(tr);
  return true;
};

export const startFormatPainter = (editor: Editor, onStop: () => void, repeat = false): (() => void) => {
  const source = captureFormat(editor);
  let active = true;
  let applying = false;
  const stop = () => {
    if (!active) return;
    active = false;
    editor.off('selectionUpdate', onSelectionUpdate);
    document.removeEventListener('keydown', onKeyDown, true);
    document.documentElement.removeAttribute('data-format-painter');
    onStop();
  };
  const onSelectionUpdate = () => {
    if (!active || applying) return;
    applying = true;
    const painted = paintSelection(editor, source);
    applying = false;
    if (painted && !repeat) stop();
  };
  const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') stop(); };
  editor.on('selectionUpdate', onSelectionUpdate);
  document.addEventListener('keydown', onKeyDown, true);
  document.documentElement.setAttribute('data-format-painter', 'active');
  return stop;
};
