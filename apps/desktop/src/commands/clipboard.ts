import type { Editor } from '@tiptap/react';
import { DOMSerializer } from '@tiptap/pm/model';

export type PastePolicy = 'keep-source' | 'merge-formatting' | 'text-only';
export interface ClipboardEntry { id: number; text: string; html: string | null; copiedAt: number; }

let entries: ClipboardEntry[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
export const clipboardHistory = {
  subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  getSnapshot() { return entries; },
  add(text: string, html: string | null) {
    entries = [{ id: nextId++, text, html, copiedAt: Date.now() }, ...entries].slice(0, 24);
    emit();
  },
  clear() { entries = []; emit(); },
};

const fallbackWriteText = (text: string): boolean => {
  const input = document.createElement('textarea');
  input.value = text;
  input.style.position = 'fixed';
  input.style.left = '-10000px';
  document.body.appendChild(input);
  input.select();
  const copied = document.execCommand('copy');
  input.remove();
  return copied;
};

export const writeClipboard = async (text: string, html: string | null): Promise<void> => {
  try {
    if (html && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
      return;
    }
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; }
  } catch { /* Use the document copy fallback below. */ }
  if (!fallbackWriteText(text)) throw new Error('Clipboard write was denied by the system.');
};

export const copyEditorSelection = async (editor: Editor, cut = false): Promise<void> => {
  const { from, to, empty } = editor.state.selection;
  if (empty) throw new Error('Select text or an object first.');
  const text = editor.state.doc.textBetween(from, to, '\n');
  const fragment = editor.state.selection.content().content;
  const container = document.createElement('div');
  container.appendChild(DOMSerializer.fromSchema(editor.schema).serializeFragment(fragment));
  const html = container.innerHTML || null;
  await writeClipboard(text, html);
  clipboardHistory.add(text, html);
  if (cut) editor.chain().focus().deleteRange({ from, to }).run();
};

const readClipboard = async (): Promise<{ text: string; html: string | null }> => {
  try {
    if (navigator.clipboard?.read) {
      const items = await navigator.clipboard.read();
      const item = items[0];
      if (item) {
        const html = item.types.includes('text/html') ? await (await item.getType('text/html')).text() : null;
        const text = item.types.includes('text/plain') ? await (await item.getType('text/plain')).text() : '';
        return { text, html };
      }
    }
    if (navigator.clipboard?.readText) return { text: await navigator.clipboard.readText(), html: null };
  } catch { /* Use the most recent in-app entry when system read is unavailable. */ }
  const recent = clipboardHistory.getSnapshot()[0];
  if (recent) return recent;
  throw new Error('Clipboard content is unavailable. Copy something first or allow clipboard access.');
};

export const mergeFormattingHtml = (html: string): string => {
  const source = new DOMParser().parseFromString(html, 'text/html');
  const allowed = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI']);
  const clean = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent || '');
    if (!(node instanceof Element)) return null;
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(node.tagName)) return null;
    const children = Array.from(node.childNodes).map(clean).filter((child): child is Node => child !== null);
    const element = document.createElement(allowed.has(node.tagName) ? node.tagName.toLowerCase() : 'span');
    children.forEach((child) => element.appendChild(child));
    return element;
  };
  const output = document.createElement('div');
  Array.from(source.body.childNodes).map(clean).forEach((node) => { if (node) output.appendChild(node); });
  return output.innerHTML;
};

export const pasteEditor = async (editor: Editor, policy: PastePolicy = 'keep-source', entry?: ClipboardEntry): Promise<void> => {
  const payload = entry || await readClipboard();
  if (!payload.text && !payload.html) throw new Error('The clipboard is empty.');
  if (policy === 'text-only' || !payload.html) {
    const lines = payload.text.replace(/\r\n?/g, '\n').split('\n');
    const content = lines.length === 1 ? { type: 'text', text: lines[0] } : lines.map((line) => ({ type: 'paragraph', content: line ? [{ type: 'text', text: line }] : [] }));
    editor.chain().focus().insertContent(content).run();
    return;
  }
  editor.chain().focus().insertContent(policy === 'merge-formatting' ? mergeFormattingHtml(payload.html) : payload.html).run();
};
