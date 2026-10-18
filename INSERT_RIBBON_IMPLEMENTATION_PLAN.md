# Insert ribbon implementation plan

## Reference and scope

Target the **classic Insert ribbon in Microsoft Word for Microsoft 365 desktop on Windows**, with its eight core groups ordered left to right:
1. **Pages** (Cover Page, Blank Page, Page Break)
2. **Tables** (Interactive 10×8 Table Grid, Insert Table Dialog, Draw Table, Convert Text to Table, Quick Tables)
3. **Illustrations** (Pictures from Device, Shapes, Icons, 3D Models, SmartArt, Chart, Screenshot)
4. **Links** (Hyperlink, Bookmark, Cross-reference)
5. **Comments** (Insert Comment)
6. **Header & Footer** (Header, Footer, Page Number)
7. **Text** (Text Box, Quick Parts, WordArt, Drop Cap, Signature Line, Date & Time, Object)
8. **Symbols** (Equation, Symbol Library, Horizontal Divider)

Microsoft references: [Insert a table](https://support.microsoft.com/en-us/word/insert-a-table), [Insert pictures](https://support.microsoft.com/en-us/word/insert-pictures), [Add a shape](https://support.microsoft.com/en-us/word/add-shapes), [Insert headers and footers](https://support.microsoft.com/en-us/word/insert-headers-and-footers), [Insert page numbers](https://support.microsoft.com/en-us/word/insert-page-numbers), [Hyperlinks](https://support.microsoft.com/en-us/word/create-or-edit-a-hyperlink), [Insert symbols](https://support.microsoft.com/en-us/word/insert-a-symbol), [Insert date and time](https://support.microsoft.com/en-us/word/insert-today-s-date-in-a-word-document), [Insert text boxes](https://support.microsoft.com/en-us/word/add-copy-or-remove-a-text-box).

---

## Interaction contract & DRY architecture

Just as with the Home ribbon, **every Insert item invokes a real function that opens the reusable explanation modal (`CommandInfoDialog.tsx`)**:
- The modal reveals:
  - Command title and ribbon group
  - Purpose and description
  - Activation condition (why it is available or unavailable)
  - Concrete document action performed on **Apply**
- Inactive items remain inspectable with `aria-disabled` and display their exact requirement reason.
- For immediate insertion tools (e.g. Table grid, Pictures file dialog, Symbol palette, Date & Time), the primary button runs the handler, or the dropdown opens with choices that wire to the same explanation modal and action pipeline.

### Activation condition codes

| Code | Meaning |
| --- | --- |
| `D` | A document exists. |
| `E` | Document exists and is editable (caret positioned). |
| `S` | Non-empty selection in editable document. |
| `T` | Selection is within an existing table or converts selected text to a table. |

---

## 1. Pages Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `cover-page` | Cover Page | `E` | Inserts a styled cover page template (Title, Subtitle, Author, Date) at the very beginning of the document. |
| `blank-page` | Blank Page | `E` | Inserts a fresh blank page at the current cursor position. |
| `page-break` | Page Break | `E` | Inserts an explicit page break (`Ctrl+Enter`), forcing following content to the next page. |

---

## 2. Tables Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `table` | Table (Grid) | `E` | Interactive 10×8 grid picker to insert a table with specified rows and columns. |
| `insert-table` | Insert Table... | `E` | Opens dialog to specify exact row count, column count, and fixed column width behavior. |
| `draw-table` | Draw Table | `E` | Activates pencil cursor to draw custom table borders, rows, and columns. |
| `convert-text-to-table` | Convert Text to Table | `S` | Splits selected delimited text (paragraphs, commas, or tabs) into structured table cells. |
| `quick-tables` | Quick Tables | `E` | Inserts pre-formatted template tables (calendars, matrix checklists, double tables). |

---

## 3. Illustrations Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `picture` | Pictures | `E` | Opens system file picker to embed image files (PNG, JPEG, WebP, SVG, GIF) with base64/URL backing. |
| `shapes` | Shapes | `E` | Gallery of geometric shapes (rectangles, circles, arrows, callouts, stars) to insert into document canvas. |
| `icons` | Icons | `E` | Inserts vector icons and pictograms categorized by topic. |
| `3d-models` | 3D Models | `E` | Embeds interactive 3D objects with rotation controls. |
| `smartart` | SmartArt | `E` | Inserts visual information graphics (Process, Hierarchy, Cycle, Relationship, Matrix). |
| `chart` | Chart | `E` | Inserts graphical data charts (Column, Line, Pie, Bar) backed by structured data sheets. |
| `screenshot` | Screenshot | `E` | Takes a screen clipping or captures an open desktop window and embeds it. |

---

## 4. Links Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `link` | Link | `E` | Opens Hyperlink dialog (`Ctrl+K`) to set URL, display text, and target bookmark. |
| `bookmark` | Bookmark | `E` | Sets named bookmark anchor at selection for internal document navigation. |
| `cross-reference` | Cross-reference | `E` | Inserts dynamic reference to a numbered item, heading, bookmark, footnote, or equation. |

---

## 5. Comments Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `comment` | Comment | `E` | Adds an inline annotation and discussion thread tied to the selected text range. |

---

## 6. Header & Footer Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `header` | Header | `D` | Inserts and activates editable top-margin header zone across document pages. |
| `footer` | Footer | `D` | Inserts and activates editable bottom-margin footer zone across document pages. |
| `page-number` | Page Number | `D` | Inserts automatic dynamic page number counters at top, bottom, or margins. |

---

## 7. Text Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `text-box` | Text Box | `E` | Inserts a floating or inline bounded container for callout text or sidebar notes. |
| `quick-parts` | Quick Parts | `E` | Reusable content building blocks, document property fields, and auto-text. |
| `wordart` | WordArt | `E` | Inserts decorative styled typography with 3D bevel, shadow, and gradient effects. |
| `drop-cap` | Drop Cap | `E` | Formats the initial letter of a paragraph into a large dropped capital. |
| `signature-line` | Signature Line | `E` | Inserts an official digital/printed signature block with signer name and title. |
| `date-time` | Date & Time | `E` | Opens dialog to insert current timestamp in various formats with auto-update option. |
| `object` | Object | `E` | Embeds embedded OLE documents or imports raw text from external files. |

---

## 8. Symbols Group

| Command ID | Control Label | Condition | Purpose & Action |
| --- | --- | --- | --- |
| `equation` | Equation | `E` | Inserts math formulas with equation syntax, fractions, radicals, and integrals. |
| `symbol` | Symbol | `E` | Opens character palette for special glyphs (©, ®, ™, €, £, ¥, §, ¶, ±, ≠, ≤, ≥, ∞) and More Symbols dialog. |
| `horizontal-rule` | Horizontal Line | `E` | Inserts a full-width visual divider line separating content sections. |

---

## Phased Implementation Sequence

1. **Step 1: Catalog & Availability Foundation** (`insertCatalog.ts` + tests):
   - Define typed `InsertCommandGroup`, `InsertCommandId`, definitions array with requirements (`document`, `editable`, `selection`).
   - Add unit tests verifying unique command IDs, group categorization, and availability reasoning.
2. **Step 2: Dialogs & Modals**:
   - `InsertTableDialog.tsx`: Dialog for rows, columns, and header row toggle.
   - `DateTimeDialog.tsx`: Dialog with standard date/time formatting options and preview.
   - `LinkDialog.tsx`: Hyperlink dialog for text and URL.
   - `SymbolDialog.tsx`: Special characters and math symbols dialog.
3. **Step 3: Update `InsertTab.tsx`**:
   - Organize into all 8 groups with authentic Office ribbon layout and Lucide icons.
   - Wire every single control to `inspect(commandId, action, triggerElement)` opening `CommandInfoDialog`.
   - Connect actual document insertion actions on "Apply".
4. **Step 4: Verification & Test Execution**:
   - Run `pnpm test` and `pnpm build`.
   - Verify UI in running desktop app.
   - Commit and push to GitHub.
