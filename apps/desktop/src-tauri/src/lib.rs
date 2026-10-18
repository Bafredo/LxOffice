pub mod engine;

use engine::layout::paginator::{LayoutConfig, PaginationResult};
use engine::proofing::spellcheck::SpellcheckIssue;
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
fn export_docx(
    content: String,
    title: String,
    paper_size: Option<String>,
    orientation: Option<String>,
    margin_top_pt: Option<f32>,
    margin_bottom_pt: Option<f32>,
    margin_left_pt: Option<f32>,
    margin_right_pt: Option<f32>,
) -> Result<Vec<u8>, String> {
    engine::io::docx::html_to_docx_with_setup(
        &content,
        &title,
        paper_size.as_deref(),
        orientation.as_deref(),
        margin_top_pt,
        margin_bottom_pt,
        margin_left_pt,
        margin_right_pt,
    )
}

#[tauri::command]
fn import_docx(bytes: Vec<u8>) -> Result<String, String> {
    engine::io::docx::docx_to_html(&bytes)
}

#[tauri::command]
fn paginate_document(
    content: String,
    paper_size: Option<String>,
    orientation: Option<String>,
    margin_top_pt: Option<f32>,
    margin_bottom_pt: Option<f32>,
    margin_left_pt: Option<f32>,
    margin_right_pt: Option<f32>,
) -> PaginationResult {
    let mut config = LayoutConfig::default();
    if let Some(ps) = paper_size {
        config.paper_size = ps;
    }
    if let Some(ori) = orientation {
        config.orientation = ori;
    }
    if let Some(mt) = margin_top_pt {
        config.margin_top_pt = mt;
    }
    if let Some(mb) = margin_bottom_pt {
        config.margin_bottom_pt = mb;
    }
    if let Some(ml) = margin_left_pt {
        config.margin_left_pt = ml;
    }
    if let Some(mr) = margin_right_pt {
        config.margin_right_pt = mr;
    }
    engine::layout::paginator::paginate(&content, &config)
}

#[tauri::command]
fn check_document_spelling(text: String) -> Vec<SpellcheckIssue> {
    engine::proofing::spellcheck::check_spelling(&text)
}

#[tauri::command]
fn compute_shape_graphics(
    input: engine::graphics::ShapeGraphicsInput,
) -> engine::graphics::ShapeGraphicsResult {
    engine::graphics::generate_shape_graphics(&input)
}

#[tauri::command]
fn compute_image_filters(config: engine::graphics::ImageFilterConfig) -> String {
    engine::graphics::compute_image_filter_css(&config)
}

#[tauri::command]
fn get_system_locations() -> engine::fs::SystemLocations {
    engine::fs::get_system_locations()
}

#[tauri::command]
fn list_directory(path: String) -> Result<engine::fs::DirectoryListing, String> {
    engine::fs::list_directory(&path)
}

#[tauri::command]
fn read_document_file_native(path: String) -> Result<engine::fs::ReadDocumentResult, String> {
    engine::fs::read_document_file_native(&path)
}

#[tauri::command]
fn save_document_file_native(
    path: String,
    content: String,
    title: String,
    paper_size: Option<String>,
    orientation: Option<String>,
    margin_top_pt: Option<f32>,
    margin_bottom_pt: Option<f32>,
    margin_left_pt: Option<f32>,
    margin_right_pt: Option<f32>,
) -> Result<String, String> {
    engine::fs::save_document_file_native(
        &path,
        &content,
        &title,
        paper_size.as_deref(),
        orientation.as_deref(),
        margin_top_pt,
        margin_bottom_pt,
        margin_left_pt,
        margin_right_pt,
    )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "linux")]
    {
        if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() {
            std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
        }
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            calculate_document_stats,
            search_document,
            replace_document_text,
            export_docx,
            import_docx,
            paginate_document,
            check_document_spelling,
            compute_shape_graphics,
            compute_image_filters,
            get_system_locations,
            list_directory,
            read_document_file_native,
            save_document_file_native,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
