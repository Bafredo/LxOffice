# Home ribbon implementation plan

## Reference and scope

Target the **classic Home ribbon in Word for Microsoft 365 desktop on Windows**, with the five stable groups ordered left to right: Clipboard, Font, Paragraph, Styles, Editing. Word rearranges controls as the window narrows; the exact gallery size and optional commands vary by build, account, and window width. Dictate and Editor are conditional additions. Copilot is entitlement and rollout dependent, and Microsoft's newer document-corner entry point is not a fixed Home group. Capture a dated reference screenshot before visual acceptance. The [master feature specification](wordprocessor.md) supplies additional capabilities but is not evidence that every item belongs on Home.

Microsoft references: [ribbon behavior](https://support.microsoft.com/en-us/word/word-for-new-users), [Font control inventory](https://support.microsoft.com/en-us/word/word-for-new-users), [Clipboard and Format Painter](https://support.microsoft.com/en-us/word/use-the-office-clipboard) / [Format Painter](https://support.microsoft.com/en-us/word/use-the-format-painter), [lists](https://support.microsoft.com/en-us/word/define-new-bullets-numbers-and-multilevel-lists), [Paragraph dialog](https://support.microsoft.com/en-us/word/adjust-indents-and-spacing), [Styles](https://support.microsoft.com/en-us/word/customize-or-create-new-styles), [Find and Replace](https://support.microsoft.com/en-us/word/training/find-and-replace-text-in-word), [Select menu](https://support.microsoft.com/en-us/word/select-a-shape-or-other-object-in-word), [Dictate](https://support.microsoft.com/en-us/word/dictate-your-documents-in-word), [Editor](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word), [Copilot availability](https://support.microsoft.com/en-us/office/foundations-experiences/copilot-dab/the-copilot-dynamic-action-button-in-word-excel-and-powerpoint).

## Interaction contract

The requested milestone is **every Home item invokes a real function that opens one reusable explanation modal**. The modal shows its purpose, when the control is available, its Word interaction, the document change it would make, and implementation status. For an implemented action, its primary button runs the same command handler used by shortcuts and Search. For an unimplemented action, the modal describes the planned behavior and has no pretend Apply button. Menus and split-button arrows still open their Word-style choices; choosing an item invokes the same modal contract. A launcher may open a settings dialog after the explanation step.

During this milestone, a control whose action is unavailable remains inspectable: it looks inactive, uses `aria-disabled`, and opens the explanation with the exact disabled reason; its Apply action is disabled. Do not use the native `disabled` attribute on that inspection trigger. Once direct Word behavior is enabled, the actual command control can use normal disabled behavior and expose its explanation through an adjacent help affordance.

This explanation step is an intentional addition to Word's normal flow. Once each feature is implemented, keep the explanation behind an Info affordance or first-use help setting and let the primary click behave directly like Word. Do not claim Word parity while every click still requires an extra modal.

Definitions for the availability column below:

| Code | Activation condition |
| --- | --- |
| `D` | A document/editor exists. Read-only access is sufficient. |
| `E` | Document exists and is editable; focus can be restored to a text position. An empty selection is valid for future typing attributes. |
| `S` | Editable document with a nonempty text or object selection. |
| `P` | Editable document with at least one applicable paragraph at the caret or in the selection. |
| `L` | Applicable caret/selection is in a list item; decrease also requires a level above zero. |
| `B` | Editable document plus an available clipboard payload/permission; permission failures are reported in the modal. |
| `T` | Editable document with at least two selected paragraphs or sortable table rows. |
| `O` | At least one selectable object of the required kind exists. |

Selection-sensitive commands must derive state from one editor snapshot. A toolbar click must preserve the selection before focus moves to the modal or popover. If a predicate changes while a modal is open, recheck it before Apply.

## 1. Clipboard

Word behavior is documented for [paste formatting](https://support.microsoft.com/en-us/word/control-the-formatting-when-you-paste-text), [Office Clipboard](https://support.microsoft.com/en-us/word/use-the-office-clipboard), and [Format Painter](https://support.microsoft.com/en-us/word/use-the-format-painter).

| Control and submenu | Availability | Explanation modal and eventual handler |
| --- | --- | --- |
| Paste main button | `B` | Insert clipboard content at the caret. Preserve rich text when supported, sanitize imports, and retain undo. |
| Paste arrow | `E` | Menu: Keep Source Formatting, Merge Formatting, Keep Text Only; show only choices valid for the payload. Each choice uses one paste pipeline with a different policy. |
| Cut | `S` | Copy selected content to the clipboard, then remove it in one undoable transaction. |
| Copy | Nonempty selection, including in a read-only document | Write selected text/rich fragment and supported objects without changing the document. |
| Format Painter | `S` | Capture source text/paragraph formatting; next selection applies it once, double activation applies repeatedly, Esc cancels. |
| Clipboard launcher | `D` | Open a clipboard history/task pane if supported; explain OS limitations and never promise Word's cross-Office 24-item clipboard without implementing it. |

**Current gap:** Cut/Copy/Paste are text-only helpers; Format Painter has no handler; the Clipboard launcher is decorative. Replace with a shared clipboard service and one paste transaction path.

## 2. Font

The [Microsoft Font inventory](https://support.microsoft.com/en-us/word/word-for-new-users), [Change Case](https://support.microsoft.com/en-us/Word/change-the-capitalization-or-case-of-text), [font color](https://support.microsoft.com/en-gb/word/change-the-font-color-in-a-word-document), and [Font dialog features](https://support.microsoft.com/en-us/word/define-new-bullets-numbers-and-multilevel-lists) inform these controls.

| Control and submenu | Availability | Explanation modal and eventual handler |
| --- | --- | --- |
| Font family and size | `E` | List installed fonts and valid point sizes; support typed size, mixed-selection state, caret stored marks, and selection formatting. |
| Grow/Shrink Font | `E` | Step through Word-like size increments; cap within supported values and update mixed selections consistently. |
| Change Case | `S` | Menu: Sentence case, lowercase, UPPERCASE, Capitalize Each Word, tOGGLE cASE; one locale-aware, undoable text transform. |
| Clear All Formatting | `E` | Remove direct character and paragraph formatting while preserving document structure and the applicable named style. |
| Bold, Italic, Underline, Strikethrough | `E` | Toggle selection or future typing mark; expose mixed/pressed state. Underline arrow opens style and color choices. |
| Subscript, Superscript | `E` | Mutually exclusive baseline shifts with correct active state and undo. |
| Text Effects and Typography | `S` | Gallery for outline, shadow, reflection, glow and supported typography; only offer effects the editor can render and serialize. |
| Text Highlight Color | `E` | Main click reapplies current highlight; arrow opens theme/standard/recent colors and No Color. |
| Font Color | `E` | Main click reapplies current color; arrow opens theme/standard/recent colors, Automatic, and More Colors. |
| Font dialog launcher | `E` | Tabs for Font and Advanced: font, style, size, underline, color, effects, character spacing, position, kerning, and supported OpenType choices. |

**Current gap:** Basic marks, font size/family, and colors exist. Change Case, underline choices, text effects, installed-font discovery, and the launcher are absent. The existing `clear-formatting` handler clears nodes, which can remove paragraph structure; correct its semantics before declaring parity.

## 3. Paragraph

Use Microsoft's [list customization](https://support.microsoft.com/en-us/word/define-new-bullets-numbers-and-multilevel-lists), [paragraph spacing/indents](https://support.microsoft.com/en-us/word/adjust-indents-and-spacing), [alignment](https://support.microsoft.com/en-us/word/align-text-left-or-right-center-text-or-justify-text-on-a-page), and [borders/shading](https://support.microsoft.com/en-au/word/add-a-border-to-some-text-in-word) as the interaction baseline.

| Control and submenu | Availability | Explanation modal and eventual handler |
| --- | --- | --- |
| Bullets, Numbering, Multilevel List | `P` | Main buttons toggle or apply last-used format. Arrows open list libraries, Change List Level, Define New Bullet/Number Format/Multilevel List/List Style. |
| Decrease/Increase Indent | `P`; list-level variant requires `L` | Move paragraph indent by a configured step, or promote/demote list level when in a list. Never call only `liftListItem`/`sinkListItem` for ordinary paragraphs. |
| Sort | `T` | Sort dialog: paragraphs or table rows; text/number/date key, ascending/descending, header option when applicable. |
| Show/Hide ¶ | `D` | Toggle nonprinting spaces, tabs, paragraph and break marks in the canvas without adding them to saved content. |
| Align Left, Center, Right, Justify | `P` | Apply alignment to all selected paragraphs and show active/mixed state. |
| Line and Paragraph Spacing | `P` | Presets 1, 1.15, 1.5, 2, 2.5, 3; Add/Remove Space Before/After; opens Paragraph dialog for exact values. |
| Shading | `P` | Main click reapplies current paragraph fill; arrow opens palette and More Colors. |
| Borders | `P` | Main click reapplies last border; arrow offers top/bottom/left/right/outside/all/no border and Borders and Shading dialog. |
| Paragraph dialog launcher | `P` | Indents and Spacing plus Line and Page Breaks: first/hanging/right indents, tabs, exact line spacing, widow/orphan, keep with next, keep lines together, page break before. |

**Current gap:** Only basic lists, alignment, and list-only indent actions exist. Show/Hide is decorative. Sort, multilevel lists, spacing, shading, borders, and the Paragraph dialog are absent. Paragraph attributes need an explicit document schema and serializer before UI activation.

## 4. Styles

Word's [Quick Styles gallery](https://support.microsoft.com/en-us/word/add-and-remove-styles-from-the-quick-styles-gallery) and [style creation/modification](https://support.microsoft.com/en-us/word/customize-or-create-new-styles) are the reference.

| Control and submenu | Availability | Explanation modal and eventual handler |
| --- | --- | --- |
| Quick Styles cards | `P` | Apply a named paragraph/character style. The gallery is data-driven: Normal, No Spacing, headings, Title, Subtitle, Quote, and any document styles actually defined. |
| Gallery More | `D` | Full gallery with preview, search, and Create a Style. Compact ribbon shows a subset without losing access to any defined style. |
| Style context menu | `P` | Update style to match selection, Modify, Select All Instances, Remove from Gallery; options depend on whether the style is built-in or custom. |
| Create/Modify Style dialogs | `S` to create from selection; `D` to modify existing | Name, based-on style, next-paragraph style, formatting, and scope; editing a style updates every instance. |
| Styles pane launcher | `D` | Open task pane listing all applicable styles, current style, inspector, and Manage Styles. |

**Current gap:** Cards call heading toggles. Title duplicates Heading 1 and Subtitle maps to Heading 3; these are not distinct Word styles. Replace ad hoc heading calls with a named style model, reusable gallery, and task pane.

## 5. Editing

Use Microsoft's [Find and Replace](https://support.microsoft.com/en-us/word/training/find-and-replace-text-in-word) and [Select menu](https://support.microsoft.com/en-us/word/select-a-shape-or-other-object-in-word) procedures.

| Control and submenu | Availability | Explanation modal and eventual handler |
| --- | --- | --- |
| Find | `D` | Open Navigation pane with live matches, result count, next/previous, current match, and selection-safe close. |
| Find arrow / Advanced Find / Go To | `D` | Advanced Find dialog supports match case, whole word, wildcards where implemented, formatting/special characters; Go To targets page, section, bookmark, etc. only when that model exists. |
| Replace | `E` | Find/Replace pane or dialog with Replace, Replace All, preview/count, case/whole-word options, and one undo group for Replace All. |
| Select menu | `D` | Select All (`D`), Select Objects (`O`), Select All Text with Similar Formatting (nonempty text selection), Selection Pane (`O`). Maintain Word's distinction between inline and floating objects. |

**Current gap:** Find and Replace use `prompt`; Replace All rewrites the full HTML string and can corrupt markup. Select is only Select All. Replace must operate on document positions and preserve formatting, selection, and undo.

## 6. Conditional Home commands

- **Dictate:** Show only when an actual speech engine and microphone access are configured; enable for `E` plus permission. The modal explains microphone use, language, listening state, punctuation, stop, and error states. Word documents [Home > Dictate](https://support.microsoft.com/en-us/word/dictate-your-documents-in-word).
- **Editor:** Show when a proofing provider is configured; enable for `D`, with suggestions depending on language/content. It opens a persistent pane with spelling, grammar, and refinement categories, not a fake one-shot dialog. Word documents [Home > Editor](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word).
- **Copilot:** Do not hard-code a Home command. Microsoft's [June 2026 entry point](https://support.microsoft.com/en-us/office/foundations-experiences/copilot-dab/the-copilot-dynamic-action-button-in-word-excel-and-powerpoint) is conditional on entitlement and can be anchored at the document corner. Add an LxOffice assistant only when there is a real backend, privacy model, and product decision.

## DRY implementation design

1. Replace the Home-specific giant JSX and catalog-title matching with a typed `HomeCommandDefinition[]`: stable ID, group/order, control type (`button`, `split`, `gallery`, `launcher`), label/icon, shortcut, description, `isVisible(context)`, `isEnabled(context)`, `isPressed(context)`, menu items, and `execute(context, args)`. Explanations are data on the command, not one modal component per button.
2. Add one `CommandDispatcher.invoke(id, args, source)` used by ribbon, keyboard, Search, context menu, and Quick Access Toolbar. It captures selection, evaluates availability, opens the shared explanation modal for this milestone, then calls the handler after Apply. It reports permission/error states through a common result type.
3. Build reusable `RibbonGroup`, `CommandButton`, `SplitButton`, `Gallery`, `DialogLauncher`, `CommandInfoDialog`, `TaskPane`, and anchored menu primitives. Group components receive command IDs; no UI component contains document mutation logic.
4. Keep document transforms in isolated services: `clipboard`, `font`, `paragraph`, `styles`, `findReplace`, `selection`, `proofing`. Use Tiptap commands/extensions for editor operations and pure functions for transformations/normalization. Share one color palette, unit parser, named-style registry, and selection snapshot utility.
5. Store persistent formatting in a versioned document schema and ensure `.osdoc` save/reopen, undo/redo, print, and future DOCX mapping preserve each new attribute. A UI control is not complete if the result disappears on reopen.
6. Use `OverlayPortal` for the explanation modal and settings dialogs; add dialog focus trap, `aria-modal`, Escape, return focus, and safe selection restoration. The existing `AnchoredPopover` handles menus, not blocking dialogs.
7. Derive all enabled/pressed/mixed states from a single memoized editor-state snapshot; recompute on selection/transaction and capability changes. Separate temporary capability failure (clipboard/microphone permission) from an unavailable command.

```ts
type HomeCommandDefinition = {
  id: HomeCommandId;
  group: 'clipboard' | 'font' | 'paragraph' | 'styles' | 'editing' | 'voice' | 'editor';
  control: 'button' | 'split' | 'gallery' | 'launcher';
  label: string;
  description: string;
  availability: (context: CommandContext) => Availability;
  execute: (context: CommandContext, args?: unknown) => Promise<CommandResult>;
};
```

## Delivery order and acceptance gates

1. **Foundation:** typed registry, state selectors, shared explanation modal, dispatch, focus/selection preservation, common menus, command audit. Gate: every visible Home control invokes a unique registered command and its modal; missing handlers are visibly marked as planned.
2. **Clipboard:** rich clipboard payload and paste policies, cut/copy/paste, Format Painter, launcher policy. Gate: formatting survives paste, undo, and save/reopen; permission failures are clear.
3. **Font:** complete controls and dialog, selection/mixed-state behavior, serialization. Gate: every setting applies to selection or future typing correctly and survives reopen.
4. **Paragraph:** schema, lists, indentation, spacing, marks, sort, borders/shading, dialog. Gate: multi-paragraph operations, undo, page flow, and reopen remain correct.
5. **Styles:** named style definitions, gallery, pane, create/modify/update. Gate: modifying a style updates all instances without replacing unrelated direct formatting.
6. **Editing:** Navigation, search and replace, advanced options, Select and Selection Pane. Gate: Replace All preserves markup and is undoable; navigation does not move the caret unexpectedly.
7. **Conditional commands and polish:** Dictate/Editor only with real providers; responsive ribbon, keyboard KeyTips, accessibility, screenshots against a dated Word reference.

For each control, verify: mouse and keyboard path, modal text, activation/disabled reason, active/mixed state, real document effect, one-step undo/redo, save/reopen, read-only behavior, and 800×600 popup placement. Then move to the next tab from left to right: Insert, Draw, Design, Layout, References, Mailings, Review, View, Help, Developer, and contextual tabs. Reuse the same registry, modal, and verification contract.
