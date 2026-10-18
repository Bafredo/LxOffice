import type { Editor } from '@tiptap/react';

export const documentStatistics = (editor: Editor) => {
  const text = editor.getText();
  let paragraphCount = 0;
  editor.state.doc.descendants((node) => {
    if (node.type.name === 'paragraph' || node.type.name === 'heading') paragraphCount += 1;
  });
  return {
    wordCount: text.trim() ? text.trim().split(/\s+/).length : 0,
    characterCount: text.length,
    characterCountNoSpaces: text.replace(/\s/g, '').length,
    paragraphCount,
  };
};
