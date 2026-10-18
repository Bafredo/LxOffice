import type { Editor } from '@tiptap/react';
import type { Mark } from '@tiptap/pm/model';

const paintedMarkNames = [
  'bold',
  'italic',
  'underline',
  'strike',
  'subscript',
  'superscript',
  'textStyle',
  'highlight',
  'link',
];

export interface PainterSnapshot {
  marks: readonly Mark[];
  paragraphAlign: string | null;
  sourceFrom: number;
  sourceTo: number;
}

export const captureFormat = (editor: Editor): PainterSnapshot => {
  const selection = editor.state.selection;
  const $from = editor.state.doc.resolve(selection.from);

  let marks: Mark[] = [];

  if (editor.state.storedMarks && editor.state.storedMarks.length > 0) {
    marks = [...editor.state.storedMarks];
  } else if (!selection.empty) {
    const textNode = editor.state.doc.nodeAt(selection.from);
    marks = textNode?.marks ? [...textNode.marks] : [...$from.marks()];
  } else {
    // Caret is collapsed: check $from.marks() or nodeBefore marks
    if ($from.marks().length > 0) {
      marks = [...$from.marks()];
    } else if ($from.nodeBefore?.marks && $from.nodeBefore.marks.length > 0) {
      marks = [...$from.nodeBefore.marks];
    } else if ($from.nodeAfter?.marks && $from.nodeAfter.marks.length > 0) {
      marks = [...$from.nodeAfter.marks];
    }
  }

  const filteredMarks = marks.filter((mark) => paintedMarkNames.includes(mark.type.name));
  const paragraphAlign =
    typeof $from.parent.attrs.textAlign === 'string' ? $from.parent.attrs.textAlign : null;

  return {
    marks: filteredMarks,
    paragraphAlign,
    sourceFrom: selection.from,
    sourceTo: selection.to,
  };
};

export const applyFormattingToRange = (
  editor: Editor,
  source: PainterSnapshot,
  from: number,
  to: number
): boolean => {
  if (from >= to) return false;

  const tr = editor.state.tr;

  // 1. Remove existing style marks in target range
  for (const name of paintedMarkNames) {
    const type = editor.schema.marks[name];
    if (type) {
      tr.removeMark(from, to, type);
    }
  }

  // 2. Add source marks
  for (const mark of source.marks) {
    tr.addMark(from, to, mark);
  }

  // 3. Apply paragraph alignment if captured
  if (source.paragraphAlign) {
    editor.state.doc.nodesBetween(from, to, (node, pos) => {
      if (node.type.name === 'paragraph' || node.type.name === 'heading') {
        tr.setNodeMarkup(pos, undefined, {
          ...node.attrs,
          textAlign: source.paragraphAlign,
        });
      }
    });
  }

  if (tr.docChanged) {
    editor.view.dispatch(tr);
    return true;
  }

  return false;
};

export const startFormatPainter = (
  editor: Editor,
  onStop: () => void,
  repeat = false
): (() => void) => {
  const source = captureFormat(editor);
  let active = true;
  let applying = false;

  const stop = () => {
    if (!active) return;
    active = false;
    domElement.removeEventListener('mouseup', handleMouseUp, true);
    document.removeEventListener('keydown', handleKeyDown, true);
    document.documentElement.removeAttribute('data-format-painter');
    onStop();
  };

  const handleMouseUp = () => {
    if (!active || applying) return;

    // Brief timeout to let ProseMirror update selection on mouseup
    window.setTimeout(() => {
      if (!active) return;
      applying = true;

      const { from, to, empty } = editor.state.selection;
      let targetFrom = from;
      let targetTo = to;

      if (empty) {
        // Single click: expand to word boundaries
        const $pos = editor.state.doc.resolve(from);
        const text = $pos.parent.text || '';
        const offset = $pos.parentOffset;

        let startOffset = offset;
        while (startOffset > 0 && /\w/.test(text[startOffset - 1])) {
          startOffset--;
        }
        let endOffset = offset;
        while (endOffset < text.length && /\w/.test(text[endOffset])) {
          endOffset++;
        }

        if (startOffset < endOffset) {
          targetFrom = $pos.start() + startOffset;
          targetTo = $pos.start() + endOffset;
        } else {
          applying = false;
          return;
        }
      }

      // Avoid painting the exact source range if the user re-clicked it
      if (targetFrom === source.sourceFrom && targetTo === source.sourceTo) {
        applying = false;
        return;
      }

      const painted = applyFormattingToRange(editor, source, targetFrom, targetTo);
      applying = false;

      if (painted && !repeat) {
        stop();
      }
    }, 15);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      stop();
    }
  };

  const domElement = editor.view.dom;
  domElement.addEventListener('mouseup', handleMouseUp, true);
  document.addEventListener('keydown', handleKeyDown, true);
  document.documentElement.setAttribute('data-format-painter', 'active');

  return stop;
};
