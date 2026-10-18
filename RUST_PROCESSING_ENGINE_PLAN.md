# Rust Processing Engine Architecture & Migration Plan

## 1. Executive Summary & Core Principle

To achieve authentic **Microsoft Word-grade performance**—capable of handling 500+ page manuscripts with images, tables, footnotes, and complex formatting without UI lag—we strictly separate the application into two distinct layers:

1. **Fast & Snappy UI Layer (TypeScript / React 19 / Tiptap):**
   - Strictly responsible for **user interaction**, 120 FPS typing feedback, cursor movements, ribbon menus, dialogs, and viewport canvas rendering.
   - Only renders the **visible viewport** (virtualized pages), never mounting 500 pages of DOM nodes simultaneously.
2. **High-Performance Core Engine (Rust / Tauri 2 Background Workers):**
   - Strictly responsible for **heavy computational processing**: document tree AST, DOCX / ODT parsing and packaging, continuous pagination and layout computation, full-text search indexing, word statistics, spellchecking, and auto-save journal snapshots.
   - Runs off the main thread in native background tasks; never blocks the UI thread.

```mermaid
flowchart TD
    subgraph UI ["Snappy UI Layer (TypeScript / React 19)"]
        A["Ribbon Tabs & Dialogs"]
        B["Active Page Viewport (Virtualized DOM)"]
        C["Optimistic Local Typing (120 FPS, 0ms latency)"]
    end

    subgraph IPC ["High-Speed IPC Bridge (Tauri Commands & Events)"]
        D["tauri::invoke ('engine_command')"]
        E["Tauri Event Stream (page_layout_updated, stats_updated)"]
    end

    subgraph RustCore ["High-Performance Core Engine (Rust / Multi-threaded)"]
        F["Document AST & State Manager"]
        G["Native File Engine (DOCX, ODF, Native JSON)"]
        H["Pagination & Layout Calculator (Rayon Threadpool)"]
        I["Fast Search & Replace (SIMD / Regex)"]
        J["Proofing & Spellcheck (Hunspell Worker)"]
        K["WAL Auto-Save & Crash Recovery"]
    end

    C --> B
    B <--> D
    D --> F
    F --> G
    F --> H
    F --> I
    F --> J
    F --> K
    H --> E
    J --> E
    E --> B
```

---

## 2. Component Boundary: What Lives in Rust vs. TypeScript

| Responsibility | Language | Engine Component | Rationale |
| :--- | :--- | :--- | :--- |
| **Active Caret & Keystrokes** | **TypeScript** | ProseMirror State | Typing must be instantaneous (under 8ms). Local input events update the visible viewport immediately. |
| **Ribbon, Menus & Dialogs** | **TypeScript** | React 19 Components | Rich UI controls, animations, theme styling, and accessible keyboard shortcuts. |
| **Page Viewport Virtualization** | **TypeScript** | Virtualized Canvas | Only mounts pages currently in or adjacent to the scroll viewport, preventing DOM bloat. |
| **DOCX / ODF Import & Export** | **Rust** | `engine::io::docx` | Streaming zip extraction and high-speed XML parsing (`quick-xml`). 100x faster than browser JS. |
| **Document Layout & Pagination** | **Rust** | `engine::layout::pagination` | Computes line wraps, widow/orphan constraints, column geometry, and splits across pages in background threads. |
| **Global Search & Replace** | **Rust** | `engine::search` | Scans hundreds of thousands of words in microseconds using native multi-threaded regex. |
| **Document Statistics & Reading Math** | **Rust** | `engine::stats` | Computes word counts, character counts, syllable/readability scores asynchronously. |
| **Spellchecking & Dictionaries** | **Rust** | `engine::proofing` | Native dictionary lookup (Hunspell) in worker thread without webview overhead. |
| **Write-Ahead Auto-Save & Recovery** | **Rust** | `engine::storage` | High-frequency crash resilience written directly to disk without browser storage quota issues. |

---

## 3. Rust Engine Module Architecture (`apps/desktop/src-tauri/src/engine/`)

The Rust engine will be organized into clean, modular sub-crates/modules:

```
apps/desktop/src-tauri/src/
├── lib.rs                  # Tauri entrypoint & command dispatch table
├── main.rs                 # Binary runner
└── engine/                 # Core processing engine
    ├── mod.rs
    ├── model/              # Document Abstract Syntax Tree
    │   ├── mod.rs
    │   ├── document.rs     # Document root, metadata, sections
    │   ├── block.rs        # Paragraphs, tables, blockquotes, lists
    │   ├── inline.rs       # Text runs, marks, images, links, shapes
    │   └── styles.rs       # Named styles hierarchy (Normal, Heading 1-9)
    ├── io/                 # File import and export
    │   ├── mod.rs
    │   ├── native_json.rs  # Fast serde JSON serializer/deserializer
    │   ├── docx_reader.rs  # Unzips and parses Office Open XML (.docx)
    │   ├── docx_writer.rs  # Packages document into standard .docx
    │   └── plaintext.rs    # Rapid plain text / markdown conversion
    ├── layout/             # Layout & Pagination
    │   ├── mod.rs
    │   ├── page_setup.rs   # Paper sizes, orientation, margins
    │   ├── text_measure.rs # Font metrics and character width tables
    │   └── paginator.rs    # Multi-threaded page splitting and line distribution
    ├── search/             # High-speed search
    │   ├── mod.rs
    │   └── finder.rs       # Regex, match offsets, replace transactions
    ├── stats/              # Statistics computation
    │   ├── mod.rs
    │   └── counter.rs      # Words, characters, paragraphs, reading time
    └── proofing/           # Spellcheck & dictionary
        ├── mod.rs
        └── spellcheck.rs   # Background dictionary checking
```

---

## 4. Latency Budget & Asynchronous IPC Protocol

To ensure typing is never delayed by a heavy Rust calculation:

1. **Optimistic UI Updates:**
   - When a user types a letter or clicks Bold, TypeScript applies the change to the local editor state immediately.
   - The UI does **not** wait for an IPC round-trip to render the character.
2. **Debounced Sync via Compact Diffs:**
   - Document mutations are synced to Rust in the background (debounced by ~100–250ms during active continuous typing, or immediately on idle).
   - Only altered block ranges or serialized AST patches are passed to minimize IPC serialization overhead.
3. **Background Worker Events:**
   - Rust performs layout pagination and statistics computation on a `rayon` background threadpool.
   - When complete, Rust emits lightweight events to TypeScript:
     - `engine:stats_updated` -> Updates the status bar (words, chars).
     - `engine:pagination_updated` -> Updates the page break positions and total page count.
     - `engine:spellcheck_results` -> Underlines misspelled words on visible pages.

---

## 5. Phased Implementation Roadmap

### Phase 1: Rust Engine Foundation & Fast Stats/Search Bridge
- Set up `engine` modules in `src-tauri`.
- Implement `engine::stats`: Native word, character, and line count calculation via Tauri command `calculate_document_stats`.
- Implement `engine::search`: High-speed multi-match search and replace via Tauri command `search_document`.
- Connect TypeScript frontend to call Rust for stats and find/replace.

### Phase 2: Document Model AST & Native File Engine (DOCX)
- Define Rust `Document`, `Section`, `Paragraph`, `Table`, `Run` structs with `serde`.
- Implement streaming DOCX reader and writer using `quick-xml` and `zip`.
- Support opening and saving native `.docx` files directly in Rust with 100% fidelity.
- Wire Tauri commands: `open_document_file`, `save_document_file`.

### Phase 3: Rust Multi-Threaded Pagination Engine
- Implement font measurement cache and page boundary calculation in `engine::layout`.
- Compute exact page distribution for 100+ pages in under 50ms using `rayon`.
- Send calculated page boundaries to TypeScript, enabling instant jump-to-page and accurate page numbering.

### Phase 4: Virtualized Viewport Canvas
- Refactor `DocumentCanvas.tsx` to virtualize pages (only rendering DOM nodes for pages currently visible on screen).
- Guarantees 60–120 FPS scrolling even in a 1,000-page book.

### Phase 5: Native Spellcheck & Auto-Save Journal
- Embed lightweight dictionary / Hunspell in Rust background worker.
- Write-Ahead Logging (WAL) journal in Rust for crash-proof instant document recovery.

---

## 6. Success & Verification Criteria

1. **Typing Latency:** Under 8ms response time on keypress (zero frame drops).
2. **Document Load Time:** A 100-page document parses, paginates, and displays in under 200ms.
3. **Memory Footprint:** Resident memory under 150MB regardless of document page length.
4. **Test Suite:** Unit tests in Rust (`cargo test`) for file format parsing, search accuracy, and pagination math; unit tests in Node (`pnpm test`) for UI integration.
