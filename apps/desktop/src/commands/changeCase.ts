import type { Editor } from '@tiptap/react';
import type { Mark } from '@tiptap/pm/model';

export type CaseMode = 'sentence' | 'lower' | 'upper' | 'capitalize' | 'toggle';

interface CaseState { startOfSentence: boolean; startOfWord: boolean; }
const isLetter = (character: string) => /\p{L}/u.test(character);
const isWordCharacter = (character: string) => /[\p{L}\p{N}']/u.test(character);

export const transformCaseSegment = (text: string, mode: CaseMode, state: CaseState, locale?: string): string => {
  if (mode === 'lower') return text.toLocaleLowerCase(locale);
  if (mode === 'upper') return text.toLocaleUpperCase(locale);
  let result = '';
  for (const character of text) {
    if (mode === 'toggle') { result += character === character.toLocaleUpperCase(locale) ? character.toLocaleLowerCase(locale) : character.toLocaleUpperCase(locale); continue; }
    if (mode === 'capitalize') {
      result += isLetter(character) && state.startOfWord ? character.toLocaleUpperCase(locale) : character.toLocaleLowerCase(locale);
      state.startOfWord = !isWordCharacter(character);
      continue;
    }
    if (isLetter(character)) {
      result += state.startOfSentence ? character.toLocaleUpperCase(locale) : character.toLocaleLowerCase(locale);
      state.startOfSentence = false;
    } else {
      result += character;
      if (/[.!?]/u.test(character)) state.startOfSentence = true;
    }
  }
  return result;
};

export const changeSelectedCase = (editor: Editor, mode: CaseMode, locale?: string): boolean => {
  const { from, to, empty } = editor.state.selection;
  if (empty) return false;
  const state: CaseState = { startOfSentence: true, startOfWord: true };
  const replacements: { from: number; to: number; text: string; marks: readonly Mark[] }[] = [];
  editor.state.doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name === 'paragraph' || node.type.name === 'heading') { state.startOfSentence = true; state.startOfWord = true; }
    if (!node.isText || !node.text) return;
    const start = Math.max(from, pos);
    const end = Math.min(to, pos + node.nodeSize);
    const original = node.text.slice(start - pos, end - pos);
    replacements.push({ from: start, to: end, text: transformCaseSegment(original, mode, state, locale), marks: node.marks });
  });
  if (!replacements.length) return false;
  const tr = editor.state.tr;
  for (const replacement of replacements.reverse()) {
    tr.replaceWith(replacement.from, replacement.to, editor.schema.text(replacement.text, replacement.marks));
  }
  editor.view.dispatch(tr);
  return true;
};
