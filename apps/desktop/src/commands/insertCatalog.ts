export type InsertCommandGroup =
  | 'Pages'
  | 'Tables'
  | 'Illustrations'
  | 'Links'
  | 'Comments'
  | 'Header & Footer'
  | 'Text'
  | 'Symbols';

export type InsertRequirement = 'document' | 'editable' | 'selection' | 'table';

export interface InsertCommandDefinition {
  id: string;
  label: string;
  group: InsertCommandGroup;
  description: string;
  requirement: InsertRequirement;
}

const commands = [
  // 1. Pages
  ['cover-page', 'Cover Page', 'Pages', 'Insert a pre-formatted cover page template at the beginning of the document.', 'editable'],
  ['blank-page', 'Blank Page', 'Pages', 'Insert a new blank page at the current cursor position.', 'editable'],
  ['page-break', 'Page Break', 'Pages', 'End the current page and move to the next page immediately.', 'editable'],

  // 2. Tables
  ['table', 'Table', 'Tables', 'Insert a table into the document using a grid or dialog.', 'editable'],
  ['insert-table-dialog', 'Insert Table Dialog', 'Tables', 'Specify exact rows, columns, and autofit behavior for a new table.', 'editable'],
  ['draw-table', 'Draw Table', 'Tables', 'Draw boundaries and cell divisions of a table directly on the page.', 'editable'],
  ['convert-text-to-table', 'Convert Text to Table', 'Tables', 'Convert delimited text into structured table cells.', 'selection'],
  ['quick-tables', 'Quick Tables', 'Tables', 'Insert preformatted table templates such as calendars and checklists.', 'editable'],

  // 3. Illustrations
  ['pictures', 'Pictures', 'Illustrations', 'Insert pictures from your computer or local storage.', 'editable'],
  ['shapes', 'Shapes', 'Illustrations', 'Insert ready-made shapes, such as rectangles, circles, arrows, and banners.', 'editable'],
  ['icons', 'Icons', 'Illustrations', 'Insert visual icons and symbols to communicate visually.', 'editable'],
  ['3d-models', '3D Models', 'Illustrations', 'Insert an interactive 3D model into the document.', 'editable'],
  ['smartart', 'SmartArt', 'Illustrations', 'Insert a SmartArt graphic to visually communicate information.', 'editable'],
  ['chart', 'Chart', 'Illustrations', 'Insert a data chart such as a bar, column, line, or pie chart.', 'editable'],
  ['screenshot', 'Screenshot', 'Illustrations', 'Quickly take a snapshot of any window open on your desktop.', 'editable'],

  // 4. Links
  ['link', 'Link', 'Links', 'Create a hyperlink to a webpage, file, or email address.', 'editable'],
  ['bookmark', 'Bookmark', 'Links', 'Assign a name to a specific point or selection in the document for navigation.', 'editable'],
  ['cross-reference', 'Cross-reference', 'Links', 'Refer to specific places in the document, like headings, figures, or tables.', 'editable'],

  // 5. Comments
  ['comment', 'New Comment', 'Comments', 'Add a note about this part of the document for collaboration or review.', 'editable'],

  // 6. Header & Footer
  ['header', 'Header', 'Header & Footer', 'Add content such as document title or author to the top margin of each page.', 'document'],
  ['footer', 'Footer', 'Header & Footer', 'Add content such as page numbers or dates to the bottom margin of each page.', 'document'],
  ['page-number', 'Page Number', 'Header & Footer', 'Number the pages in your document automatically.', 'document'],

  // 7. Text
  ['text-box', 'Text Box', 'Text', 'Draw or insert a preformatted text box anywhere in the document.', 'editable'],
  ['quick-parts', 'Quick Parts', 'Text', 'Insert reusable pieces of content, building blocks, or document properties.', 'editable'],
  ['wordart', 'WordArt', 'Text', 'Add artistic flair to your document using decorative text styles.', 'editable'],
  ['drop-cap', 'Drop Cap', 'Text', 'Create a large capital letter at the beginning of a paragraph.', 'editable'],
  ['signature-line', 'Signature Line', 'Text', 'Insert a line that specifies the individual who must sign the document.', 'editable'],
  ['date-time', 'Date & Time', 'Text', 'Quickly insert the current date or time into the active document.', 'editable'],
  ['object', 'Object', 'Text', 'Insert an embedded object or insert text from another file.', 'editable'],

  // 8. Symbols
  ['equation', 'Equation', 'Symbols', 'Insert common mathematical equations or build your own.', 'editable'],
  ['symbol', 'Symbol', 'Symbols', 'Insert symbols that are not on your keyboard, such as copyright, trademark, or currency.', 'editable'],
  ['horizontal-rule', 'Horizontal Line', 'Symbols', 'Insert a horizontal divider line across the page width.', 'editable'],
] as const satisfies readonly (readonly [string, string, InsertCommandGroup, string, InsertRequirement])[];

export type InsertCommandId = typeof commands[number][0];
export const insertCommands: InsertCommandDefinition[] = commands.map(([id, label, group, description, requirement]) => ({
  id,
  label,
  group,
  description,
  requirement,
}));

export const insertCommandById = Object.fromEntries(
  insertCommands.map((command) => [command.id, command])
) as Record<InsertCommandId, InsertCommandDefinition>;

export interface InsertAvailabilityContext {
  hasDocument: boolean;
  editable: boolean;
  hasSelection: boolean;
  inTable: boolean;
}

export const insertUnavailableReason = (
  command: InsertCommandDefinition,
  context: InsertAvailabilityContext
): string | null => {
  if (!context.hasDocument) return 'Open a document first.';
  if (command.requirement === 'document') return null;
  if (!context.editable) return 'This document is read-only.';
  if (command.requirement === 'selection' && !context.hasSelection) return 'Select text or an object first.';
  if (command.requirement === 'table' && !context.inTable) return 'Place the cursor inside a table first.';
  return null;
};
