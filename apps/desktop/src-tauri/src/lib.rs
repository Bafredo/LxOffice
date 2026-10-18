pub mod engine;

use engine::search::{ReplaceResult, SearchResult};
use engine::stats::DocumentStats;

#[tauri::command]
fn calculate_document_stats(content: String) -> DocumentStats {
    engine::stats::calculate_stats(&content)
}

#[tauri::command]
fn search_document(
    content: String,
    query: String,
    match_case: bool,
    whole_word: bool,
    use_regex: bool,
) -> Result<SearchResult, String> {
    engine::search::search(&content, &query, match_case, whole_word, use_regex)
}

#[tauri::command]
fn replace_document_text(
    content: String,
    search: String,
    replace: String,
    match_case: bool,
    whole_word: bool,
    use_regex: bool,
    replace_all: bool,
) -> Result<ReplaceResult, String> {
    engine::search::replace(
        &content,
        &search,
        &replace,
        match_case,
        whole_word,
        use_regex,
        replace_all,
    )
}

#[tauri::command]
fn export_docx(content: String, title: String) -> Result<Vec<u8>, String> {
    engine::io::docx::html_to_docx(&content, &title)
}

#[tauri::command]
fn import_docx(bytes: Vec<u8>) -> Result<String, String> {
    engine::io::docx::docx_to_html(&bytes)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            calculate_document_stats,
            search_document,
            replace_document_text,
            export_docx,
            import_docx,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
