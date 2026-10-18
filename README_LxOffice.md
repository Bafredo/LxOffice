# LxOffice

**An open-source, offline-first office productivity suite for Linux, Windows, and macOS.**

> **Project status:** Planning and early development (v0.1.0).  
> **Working name:** LxOffice — subject to change.

## About the project

LxOffice is a community-driven project to build a free, modern alternative to traditional office software, including Microsoft Word, Excel, and PowerPoint. The goal is to make it easy for anyone to create, edit, and manage documents, spreadsheets, and presentations without relying on a subscription or a constant internet connection.

The project is **desktop-first**: it will prioritize a reliable native desktop experience on Linux, Windows, and macOS. An optional web edition and collaborative features may be considered later.

## Vision

Create an office suite that is:

- **Free and open-source:** source code is publicly available for people to inspect, improve, and contribute to.
- **Offline-first:** core editing and file management work without an internet connection.
- **Cross-platform:** one shared application architecture supports Linux, Windows, and macOS.
- **Easy to use:** a clean, familiar interface for everyday productivity.
- **Modular:** documents, spreadsheets, and presentations have distinct editing engines but share the same application shell and services.
- **Interoperable:** progressively support popular Microsoft Office formats alongside open and native formats.
- **Extensible:** make room for community-developed plugins and features in future versions.

## Planned applications

| Application | Purpose | Planned capabilities |
| --- | --- | --- |
| **Documents** | Word-processing editor | Rich text, headings, lists, tables, images, page layout, printing, and document export |
| **Spreadsheets** | Spreadsheet editor | Cells, formulas, worksheets, formatting, charts, sorting, and filtering |
| **Presentations** | Slide editor | Slides, text boxes, images, shapes, themes, and presentation mode |

These are **goals**, not claims about features already implemented.

## Technical direction

LxOffice is planned as a **Tauri 2 desktop application** with a **React and TypeScript frontend** and a **Rust native backend**.

| Area | Proposed technology |
| --- | --- |
| Desktop runtime | Tauri 2 |
| User interface | React, TypeScript, CSS |
| Native services | Rust |
| Document editor | ProseMirror |
| Spreadsheet editor | Univer open-source components, subject to licensing and feature evaluation |
| Presentation editor | Modular slide/canvas engine (to be selected or built) |
| Development tooling | Vite, pnpm workspace, Git |
| Testing | Vitest, desktop integration tests, Rust tests |

### Architecture

```text
Desktop application (Tauri)
│
├── Shared interface
│   ├── Menus, tabs, and toolbars
│   ├── File browser and dialogs
│   └── Settings and themes   
│
├── Editors
│   ├── Documents
│   ├── Spreadsheets
│   └── Presentations
│
├── Shared services
│   ├── Document state and history
│   ├── File serialization
│   ├── Import/export adapters
│   └── Preferences and autosave
│
└── Native layer (Rust / Tauri)
    ├── Filesystem operations
    ├── Native dialogs
    └── Operating-system integration
```

The editors will have independent internal data models. Importing and exporting formats such as `.docx`, `.xlsx`, and `.pptx` will be handled by dedicated adapters. **Perfect Microsoft Office compatibility is not promised**; it will be developed and tested incrementally.

## Proposed repository layout

```text
LxOffice/
├── apps/
│   └── desktop/            # Tauri + React desktop application
├── packages/
│   ├── core/               # Shared document and application logic
│   ├── editor-document/    # Word-processing editor
│   ├── editor-spreadsheet/ # Spreadsheet editor
│   ├── editor-presentation/# Presentation editor
│   ├── file-formats/       # Native formats and import/export
│   └── ui/                 # Shared UI components
├── tests/                  # Integration tests and format fixtures
├── docs/                   # Architecture and development guides
└── .github/                # CI and community workflows
```

This structure is a **proposal**; folders will be introduced as their implementations begin.

## First milestone: v0.1.0 — Documents MVP

The first goal is a working offline desktop document editor, not a complete Office suite.

**Planned features:**

- [ ] Launch the desktop app on Linux.
- [ ] Display a menu bar, toolbar, and document workspace.
- [ ] Create and edit a blank document.
- [ ] Apply basic formatting: bold, italic, underline, and headings.
- [ ] Undo and redo edits.
- [ ] Open, save, and save as using an initial native document format (`.osdoc`, provisional).
- [ ] Support essential keyboard shortcuts.
- [ ] Warn about unsaved changes.
- [ ] Test saving and reopening documents.
- [ ] Validate builds and basic behavior on Windows and macOS.

**Milestone success criterion:** someone can create a formatted document while offline, save it to disk, close the app, reopen the file, and continue editing without losing content or formatting.

## Future roadmap

1. **Foundation:** desktop shell, application settings, shared services, and testing.
2. **Documents:** richer document editing, improved layout, PDF export, and Word compatibility.
3. **Spreadsheets:** formulas, charts, multiple worksheets, and Excel compatibility.
4. **Presentations:** slide design, editing, presenting, and PowerPoint compatibility.
5. **Polish and ecosystem:** accessibility, performance, localization, plugins, and optional sync/collaboration.

## Principles and scope

LxOffice will aim to provide powerful **core functionality without cloud dependencies or paid services**. The project will prioritize stability, data portability, sensible resource use, and secure local file handling.

Advanced features such as real-time collaboration, AI assistance, macros, and fully faithful conversion of complex Microsoft Office files are **out of scope for v0.1.0**.

## Contributing

The project is intended to welcome contributors working on code, design, documentation, testing, accessibility, and translations. Contribution instructions and a code of conduct will be added as the repository takes shape.

## License

**Proposed:** Apache License 2.0. The final licensing decision will be confirmed after reviewing dependencies, embedded components, and required notices. Until a license file is added, do not assume that the repository has been formally licensed.

---

**LxOffice — productive tools, open to everyone.**
