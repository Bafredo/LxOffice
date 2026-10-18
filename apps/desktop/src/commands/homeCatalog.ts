export type HomeCommandGroup = 'Clipboard' | 'Font' | 'Paragraph' | 'Styles' | 'Editing';
export type HomeRequirement = 'document' | 'editable' | 'selection' | 'selected-text' | 'list';

export interface HomeCommandDefinition {
  id: string;
  label: string;
  group: HomeCommandGroup;
  description: string;
  requirement: HomeRequirement;
}

const commands = [
  // 1. Clipboard
  ['paste', 'Paste', 'Clipboard', 'Insert clipboard content at the cursor.', 'editable'],
  ['cut', 'Cut', 'Clipboard', 'Copy the selection to the clipboard, then remove it.', 'selection'],
  ['copy', 'Copy', 'Clipboard', 'Copy the selection without changing the document.', 'selected-text'],
  ['format-painter', 'Format Painter', 'Clipboard', 'Copy formatting from one selection and apply it to another.', 'selection'],
  ['clipboard-pane', 'Clipboard', 'Clipboard', 'Show recently copied items in a clipboard pane.', 'document'],

  // 2. Font
  ['font-family', 'Font', 'Font', 'Change the typeface for selected text or future typing.', 'editable'],
  ['font-size', 'Font Size', 'Font', 'Set the point size of selected text or future typing.', 'editable'],
  ['grow-font', 'Grow Font', 'Font', 'Increase the font size to the next supported step.', 'editable'],
  ['shrink-font', 'Shrink Font', 'Font', 'Decrease the font size to the previous supported step.', 'editable'],
  ['change-case', 'Change Case', 'Font', 'Convert selected text to sentence, lower, upper, title, or toggled case.', 'selection'],
  ['clear-formatting', 'Clear All Formatting', 'Font', 'Remove direct formatting from the selection.', 'editable'],
  ['bold', 'Bold', 'Font', 'Make selected text bold or set bold for future typing.', 'editable'],
  ['italic', 'Italic', 'Font', 'Italicize selected text or future typing.', 'editable'],
  ['underline', 'Underline', 'Font', 'Underline selected text or future typing.', 'editable'],
  ['underline-style', 'Underline Style', 'Font', 'Apply a single, double, dotted, dashed, or wavy underline.', 'editable'],
  ['underline-color', 'Underline Color', 'Font', 'Choose the color of the underline.', 'editable'],
  ['strike', 'Strikethrough', 'Font', 'Draw a line through selected text.', 'editable'],
  ['subscript', 'Subscript', 'Font', 'Lower selected characters below the text baseline.', 'editable'],
  ['superscript', 'Superscript', 'Font', 'Raise selected characters above the text baseline.', 'editable'],
  ['text-effects', 'Text Effects and Typography', 'Font', 'Add visual flair such as shadow, glow, or reflection to selected text.', 'selection'],
  ['highlight', 'Text Highlight Color', 'Font', 'Apply the current highlight color.', 'editable'],
  ['highlight-color', 'Choose Highlight Color', 'Font', 'Choose the color used by the highlighter.', 'editable'],
  ['font-color', 'Font Color', 'Font', 'Apply the current text color.', 'editable'],
  ['choose-font-color', 'Choose Font Color', 'Font', 'Choose the color used for text.', 'editable'],
  ['font-dialog', 'Font Dialog', 'Font', 'Open detailed font and typography settings.', 'editable'],

  // 3. Paragraph
  ['bullets', 'Bullets', 'Paragraph', 'Start or stop a bulleted list.', 'editable'],
  ['bullet-style', 'Bullet Library', 'Paragraph', 'Choose a bullet symbol style such as circles, squares, or checkmarks.', 'editable'],
  ['numbering', 'Numbering', 'Paragraph', 'Start or stop a numbered list.', 'editable'],
  ['number-style', 'Numbering Library', 'Paragraph', 'Choose a numbering format such as roman numerals or letters.', 'editable'],
  ['multilevel-list', 'Multilevel List', 'Paragraph', 'Create a hierarchical list with outline levels.', 'editable'],
  ['decrease-indent', 'Decrease Indent', 'Paragraph', 'Promote the current list item or move a paragraph left.', 'list'],
  ['increase-indent', 'Increase Indent', 'Paragraph', 'Demote the current list item or move a paragraph right.', 'list'],
  ['sort', 'Sort', 'Paragraph', 'Alphabetize selected text or sort numerical data.', 'editable'],
  ['show-marks', 'Show/Hide Formatting Marks', 'Paragraph', 'Show spaces, tabs, and paragraph marks without printing them.', 'document'],
  ['align-left', 'Align Left', 'Paragraph', 'Align paragraphs to the left margin.', 'editable'],
  ['align-center', 'Center', 'Paragraph', 'Center paragraphs between the margins.', 'editable'],
  ['align-right', 'Align Right', 'Paragraph', 'Align paragraphs to the right margin.', 'editable'],
  ['justify', 'Justify', 'Paragraph', 'Align paragraph text to both margins.', 'editable'],
  ['line-spacing', 'Line and Paragraph Spacing', 'Paragraph', 'Choose spacing between lines or paragraphs.', 'editable'],
  ['shading', 'Shading', 'Paragraph', 'Change the background color behind selected text or paragraphs.', 'editable'],
  ['borders', 'Borders', 'Paragraph', 'Add or remove borders around selected text or paragraphs.', 'editable'],
  ['paragraph-dialog', 'Paragraph Dialog', 'Paragraph', 'Open indentation, spacing, and pagination settings.', 'editable'],

  // 4. Styles
  ['style-normal', 'Normal', 'Styles', 'Apply the Normal paragraph style.', 'editable'],
  ['style-no-spacing', 'No Spacing', 'Styles', 'Apply Normal style with compact line spacing.', 'editable'],
  ['style-heading-1', 'Heading 1', 'Styles', 'Apply a first-level heading style.', 'editable'],
  ['style-heading-2', 'Heading 2', 'Styles', 'Apply a second-level heading style.', 'editable'],
  ['style-heading-3', 'Heading 3', 'Styles', 'Apply a third-level heading style.', 'editable'],
  ['style-title', 'Title', 'Styles', 'Apply the document title style.', 'editable'],
  ['style-subtitle', 'Subtitle', 'Styles', 'Apply the document subtitle style.', 'editable'],
  ['style-quote', 'Quote', 'Styles', 'Apply an indented italicized quote style.', 'editable'],
  ['styles-gallery', 'More Styles', 'Styles', 'Browse all available styles.', 'document'],
  ['styles-pane', 'Styles Pane', 'Styles', 'Manage the document’s named styles.', 'document'],

  // 5. Editing
  ['find', 'Find', 'Editing', 'Search the document and navigate among matches.', 'document'],
  ['replace', 'Replace', 'Editing', 'Find text and replace one or all matches while preserving formatting.', 'editable'],
  ['select-menu', 'Select', 'Editing', 'Select text or objects in the document.', 'document'],
  ['select-all', 'Select All', 'Editing', 'Select all document content.', 'document'],
  ['select-objects', 'Select Objects', 'Editing', 'Switch cursor to select shapes and floating objects.', 'document'],
  ['selection-pane', 'Selection Pane', 'Editing', 'View and organize all objects in the document.', 'document'],
] as const satisfies readonly (readonly [string, string, HomeCommandGroup, string, HomeRequirement])[];

export type HomeCommandId = typeof commands[number][0];
export const homeCommands: HomeCommandDefinition[] = commands.map(([id, label, group, description, requirement]) => ({ id, label, group, description, requirement }));
export const homeCommandById = Object.fromEntries(homeCommands.map((command) => [command.id, command])) as Record<HomeCommandId, HomeCommandDefinition>;

export interface HomeAvailabilityContext {
  hasDocument: boolean;
  editable: boolean;
  hasSelection: boolean;
  inList: boolean;
}

export const homeUnavailableReason = (command: HomeCommandDefinition, context: HomeAvailabilityContext): string | null => {
  if (!context.hasDocument) return 'Open a document first.';
  if (command.requirement === 'document') return null;
  if (command.requirement === 'selected-text') return context.hasSelection ? null : 'Select text or an object first.';
  if (!context.editable) return 'This document is read-only.';
  if (command.requirement === 'selection' && !context.hasSelection) return 'Select text or an object first.';
  if (command.requirement === 'list' && !context.inList) return 'Place the cursor in a list item first.';
  return null;
};
