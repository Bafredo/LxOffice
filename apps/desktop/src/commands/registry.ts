import type { Editor } from '@tiptap/react';
import type { ViewMode } from '../types';
import type { SpecCommand } from '../specCatalog';

export interface CommandContext {
  editor: Editor | null;
  setViewMode: (mode: ViewMode) => void;
  save: () => void;
  print: () => void;
}

export type CommandId = 'bold' | 'italic' | 'underline' | 'strike' | 'subscript' | 'superscript' |
  'clear-formatting' | 'align-left' | 'align-center' | 'align-right' | 'justify' |
  'bullet-list' | 'numbered-list' | 'undo' | 'redo' | 'select-all' |
  'print-layout' | 'web-layout' | 'read-mode' | 'save' | 'print';

const normalized = (title: string) => title.replace(/\s*\([^)]*\)/g, '').replace(/[.:]$/, '').trim().toLowerCase();

const titleToId: Record<string, CommandId> = {
  bold: 'bold', italic: 'italic', underline: 'underline', strikethrough: 'strike',
  subscript: 'subscript', superscript: 'superscript',
  'clear all formatting': 'clear-formatting',
  'align left': 'align-left', 'align center': 'align-center', 'align right': 'align-right', justify: 'justify',
  'bulleted lists': 'bullet-list', 'numbered lists': 'numbered-list',
  'print layout': 'print-layout', 'web layout': 'web-layout', 'read mode / focus mode': 'read-mode',
  print: 'print', 'save & save as': 'save',
};

export const commandIdForSpec = (command: SpecCommand): CommandId | null => titleToId[normalized(command.title)] || null;

export const executeCommand = (id: CommandId, context: CommandContext): boolean => {
  const { editor } = context;
  if (id === 'save') { context.save(); return true; }
  if (id === 'print') { context.print(); return true; }
  if (id === 'print-layout') { context.setViewMode('print'); return true; }
  if (id === 'web-layout') { context.setViewMode('web'); return true; }
  if (id === 'read-mode') { context.setViewMode('read'); return true; }
  if (!editor) return false;

  switch (id) {
    case 'bold': return editor.chain().focus().toggleBold().run();
    case 'italic': return editor.chain().focus().toggleItalic().run();
    case 'underline': return editor.chain().focus().toggleUnderline().run();
    case 'strike': return editor.chain().focus().toggleStrike().run();
    case 'subscript': return editor.chain().focus().toggleSubscript().run();
    case 'superscript': return editor.chain().focus().toggleSuperscript().run();
    case 'clear-formatting': return editor.chain().focus().unsetAllMarks().clearNodes().run();
    case 'align-left': return editor.chain().focus().setTextAlign('left').run();
    case 'align-center': return editor.chain().focus().setTextAlign('center').run();
    case 'align-right': return editor.chain().focus().setTextAlign('right').run();
    case 'justify': return editor.chain().focus().setTextAlign('justify').run();
    case 'bullet-list': return editor.chain().focus().toggleBulletList().run();
    case 'numbered-list': return editor.chain().focus().toggleOrderedList().run();
    case 'undo': return editor.chain().focus().undo().run();
    case 'redo': return editor.chain().focus().redo().run();
    case 'select-all': return editor.chain().focus().selectAll().run();
  }
};
