# LxOffice Word UI and UX implementation plan

## Target and scope

Use the current Word for Microsoft 365 desktop light interface as the visual and interaction reference. Match its information architecture, command placement, ribbon behavior, document canvas, dialogs, keyboard navigation, and feedback states. Validate on Linux, Windows, and macOS at their normal display scaling. `wordprocessor.md` remains the feature inventory and acceptance checklist.

The current app has a working Tiptap editor and a Word-like shell, but many entries in the ribbon catalog are informational placeholders. A command counts as complete only when its control, interaction, document effect, serialization, undo behavior, and keyboard path work together.

## 1. Fix ribbon popups and overlay behavior first

### Current cause

- `InsertTab.tsx` places the table picker inside a ribbon row with `overflow-x-auto`. That scrolling container can clip a descendant popup; raising its `z-index` cannot escape the clipping boundary.
- `SpecCommands.tsx` and `Ribbon.tsx` also place menus under scrollable tab/group containers. Some use hard-coded viewport positions, which drift when the window changes size or the ribbon scrolls.
- `App.tsx` sets `overflow-hidden` on the shell. Overlay behavior should be independent of the shell's layout and stacking contexts.

### Implementation

1. Introduce a single `OverlayRoot` mounted at `document.body` and render all ribbon menus, galleries, selectors, tooltips, dialogs, and backstage surfaces through React portals.
2. Define one layering scale: document canvas < ribbon < popovers < task panes < dialogs < blocking alerts. Remove scattered `z-50`, `z-[60]`, and `z-[100]` values.
3. Add a shared anchored-popover primitive that measures its trigger with `getBoundingClientRect()`, flips above or left at viewport edges, shifts fully into view, and recomputes on resize, zoom, scrolling, and ribbon collapse.
4. Use the primitive for the Insert table grid, contextual menu, specification group menus, color pickers, font list, gallery selectors, and every future wizard. Keep long menus internally scrollable.
5. Add close-on-Escape/outside-click, return focus to the trigger, Arrow/Tab navigation, and a single-active-popup rule. Preserve the editor selection while interacting with ribbon controls.

**Exit gate:** Every top-bar popup is fully visible and usable at 800×600, 1280×850, and large window sizes, including near all four viewport edges and after ribbon horizontal scrolling. No popup is cut off by the ribbon or page canvas.

## 2. Establish a measurable Word-style visual system

1. Capture reference screenshots and interaction recordings of Word for Microsoft 365 desktop: title bar, each standard tab, contextual tabs, Backstage, status bar, dialogs, menus, and print/page views. Record window size, DPI, and theme for each comparison.
2. Create shared design tokens for type, colors, borders, shadows, spacing, icon sizes, ribbon heights, focus rings, and motion. Build reusable primitives for tabs, groups, split buttons, galleries, menu rows, dialog launchers, task panes, and tooltips.
3. Rebuild the title bar, Quick Access Toolbar, Search field, ribbon, canvas, and status bar with consistent measurements. Support classic ribbon, compact ribbon, collapsed ribbon, and small-window overflow.
4. Compare screenshots at the same dimensions after each component pass. Correct alignment, truncation, icon weight, hover/pressed/disabled states, and empty space before moving on.

**Exit gate:** The main window and primary tabs follow the approved reference layouts at normal and minimum window sizes. Visual review catches no clipped labels or overlapping controls.

## 3. Replace the generated feature catalog with a real command system

1. Keep `wordprocessor.md` as the master inventory, but replace runtime Markdown parsing in `specCatalog.ts` with a typed command registry. Each command needs an ID, tab/group, icon, label, shortcut, availability rule, handler, menu/dialog type, and implementation status.
2. Render Home, Insert, Draw, Design, Layout, References, Mailings, Review, View, Help, and optional Developer from a shared ribbon model. Contextual tabs appear only for the selected object and expose commands specific to that object.
3. Route ribbon clicks, keyboard shortcuts, the Search command palette, Quick Access Toolbar, and context menus through the same command handler. This prevents controls with different behavior for the same operation.
4. Replace generic letter icons and catalog-only clicks with actual buttons, split buttons, galleries, and dialogs. Until implemented, show a disabled state with a clear tooltip instead of a clickable command that cannot change the document.
5. Implement KeyTips, Alt+Q search, Tab/Arrow navigation, consistent focus handling, and ribbon customization only after the base command model is stable.

**Exit gate:** Every item in `wordprocessor.md` has a mapped home in the UI and an explicit state: working, disabled and planned, or intentionally unavailable on the platform. Search and ribbon paths resolve to the same command.

## 4. Build document behavior in vertical slices

Implement each slice from UI through editor model, persistence, undo/redo, and tests. Prioritize common authoring tasks before specialist tools.

| Slice | Scope | Completion gate |
| --- | --- | --- |
| Documents foundation | New/open/save/save as, native file dialogs, `.osdoc` schema/versioning, recent files, dirty state, close warning, print/PDF | Close and reopen without loss of content or formatting |
| Core authoring | Font size/family, styles, paragraphs, lists, spacing, indents, find/replace, clipboard, keyboard shortcuts | Controls reflect the current selection and undo correctly |
| Page layout | True pagination, sections, page breaks, margins, paper sizes, columns, headers/footers, page numbering | Printed and on-screen page boundaries agree |
| Structured content | Tables, images, shapes, charts, equations, captions, hyperlinks | Objects edit predictably, serialize, and reopen intact |
| Long documents | TOC, footnotes/endnotes, citations, bibliography, cross-references, index | Fields update when structure or pagination changes |
| Review and accessibility | Proofing, comments, track changes, compare, language tools, accessibility checker, read aloud | Review data is preserved and can be accepted/rejected or resolved |
| Advanced workflows | Mail merge, form controls, fields, automation, protection, document inspector | Each workflow has a complete wizard and reproducible output |
| Interoperability | DOCX, ODT, RTF, HTML, TXT, PDF and later legacy formats | Fixture-based import/export checks preserve supported structures |

Do not advertise full Word compatibility until format round-trip tests and feature-specific acceptance checks pass. Keep existing working commands available while each slice replaces its placeholder controls.

## 5. Make interaction smooth and predictable

1. Centralize document and selection state so ribbon active states update as the caret moves without re-creating the editor.
2. Keep menus responsive under large documents: virtualize long galleries and search lists, debounce expensive document statistics, lazy-load specialist dialogs, and keep pagination work off the typing path.
3. Use consistent animation timing and avoid transitions that shift the canvas while typing. Maintain caret position and scroll position when changing ribbon tabs or opening panes.
4. Autosave only after the native document flow is reliable. Surface saving, saved, unsaved, and error states accurately.
5. Provide keyboard and screen-reader equivalents for every command and dialog; test visible focus, focus restoration, labels, and high-contrast themes.

**Performance targets:** Keystrokes remain visually immediate in representative long documents; common ribbon menus open without a perceptible pause; tab switching does not disturb selection or scroll position. Set numeric budgets after measuring a baseline on the supported platforms.

## 6. Verification and release gates

- Add automated interaction checks for overlay placement, keyboard dismissal, focus restoration, selection preservation, command dispatch, save/reopen, and undo/redo.
- Add screenshot comparisons for title bar, all ribbon tabs, popovers, dialogs, Backstage, and canvas at the agreed window sizes and display scaling.
- Maintain real document fixtures: short, long, tables, images, mixed styles, RTL text, sections, and imported formats.
- Run desktop smoke checks on Linux, Windows, and macOS before calling a milestone complete.
- Review every `wordprocessor.md` item against the command registry and mark it complete only after its behavior and persistence pass.

## Suggested delivery order

1. Popup/overlay fix and regression checks.
2. Visual system and main shell/ribbon rebuild.
3. Typed command registry and contextual ribbon behavior.
4. Documents foundation and core authoring.
5. Page layout and structured content.
6. References, review, accessibility, advanced workflows, and format interoperability.

The immediate popup work is the first implementation task because all later menus and wizards should use the same safe overlay primitive.

## Implementation status

The first foundation slice is implemented: portal-based overlays, viewport-aware placement, an 800×600 popup check, native Tauri open/save dialogs for `.osdoc`, versioned native document parsing, dirty-state guards, functional font sizing and image insertion, a shared handler for common formatting commands, basic templates, and print-only canvas styling. Overlay geometry and native document format have automated checks.

The remaining work is substantial: the full visual reference pass, true pagination and sections, rich headers/footers, most contextual tools, review and references engines, mail merge, advanced forms, and format interoperability have not been completed. Catalog entries for these capabilities remain marked as planned. Do not treat the ribbon catalog as feature parity.

## Reference behavior

- [Microsoft: Customize the ribbon in Word](https://support.microsoft.com/en-us/word/customize-the-ribbon-in-word)
- [Microsoft: Keyboard shortcuts in Word](https://support.microsoft.com/en-us/accessibility/word/keyboard-shortcuts-in-word)
