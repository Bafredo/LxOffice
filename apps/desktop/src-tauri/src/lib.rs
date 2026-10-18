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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            calculate_document_stats,
            search_document,
            replace_document_text,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
