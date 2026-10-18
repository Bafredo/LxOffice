use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SystemLocations {
    pub home: String,
    pub desktop: String,
    pub documents: String,
    pub downloads: String,
    pub current_dir: String,
    pub root: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct FsEntry {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
    pub modified_ms: u64,
    pub extension: String,
    pub is_supported_document: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DirectoryListing {
    pub current_path: String,
    pub parent_path: Option<String>,
    pub entries: Vec<FsEntry>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReadDocumentResult {
    pub content: String,
    pub title: String,
    pub path: String,
    pub is_docx: bool,
}

const SUPPORTED_EXTENSIONS: &[&str] = &["docx", "osdoc", "json", "txt", "md", "html", "htm"];

pub fn get_system_locations() -> SystemLocations {
    let home = std::env::var("HOME")
        .or_else(|_| std::env::var("USERPROFILE"))
        .unwrap_or_else(|_| "/home".to_string());

    let home_path = Path::new(&home);
    let desktop = home_path.join("Desktop").to_string_lossy().to_string();
    let documents = home_path.join("Documents").to_string_lossy().to_string();
    let downloads = home_path.join("Downloads").to_string_lossy().to_string();
    let current_dir = std::env::current_dir()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_else(|_| home.clone());

    let root = if cfg!(windows) {
        "C:\\".to_string()
    } else {
        "/".to_string()
    };

    SystemLocations {
        home,
        desktop,
        documents,
        downloads,
        current_dir,
        root,
    }
}

pub fn resolve_path_string(input_path: &str) -> PathBuf {
    let mut path_str = input_path.trim().to_string();
    if path_str.starts_with('~') {
        let home = std::env::var("HOME")
            .or_else(|_| std::env::var("USERPROFILE"))
            .unwrap_or_default();
        if !home.is_empty() {
            if path_str == "~" {
                path_str = home;
            } else if path_str.starts_with("~/") || path_str.starts_with("~\\") {
                path_str = format!("{}{}", home, &path_str[1..]);
            }
        }
    }
    PathBuf::from(path_str)
}

pub fn list_directory(dir_path: &str) -> Result<DirectoryListing, String> {
    let path = resolve_path_string(dir_path);
    let canonical = path
        .canonicalize()
        .unwrap_or_else(|_| path.clone());

    if !canonical.exists() {
        return Err(format!("Directory does not exist: {}", canonical.display()));
    }
    if !canonical.is_dir() {
        return Err(format!("Path is not a directory: {}", canonical.display()));
    }

    let parent_path = canonical
        .parent()
        .map(|p| p.to_string_lossy().to_string());

    let mut entries = Vec::new();
    let read_res = fs::read_dir(&canonical)
        .map_err(|e| format!("Failed to read directory {}: {}", canonical.display(), e))?;

    for entry in read_res.flatten() {
        let file_name = entry.file_name().to_string_lossy().to_string();
        // Hide dotfiles unless specifically needed
        if file_name.starts_with('.') && file_name != ".docx" {
            continue;
        }

        let entry_path = entry.path();
        let is_dir = entry_path.is_dir();
        let metadata = entry.metadata().ok();
        let size = metadata.as_ref().map(|m| m.len()).unwrap_or(0);
        let modified_ms = metadata
            .as_ref()
            .and_then(|m| m.modified().ok())
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);

        let extension = entry_path
            .extension()
            .and_then(|ext| ext.to_str())
            .unwrap_or("")
            .to_lowercase();

        let is_supported_document = !is_dir && SUPPORTED_EXTENSIONS.contains(&extension.as_str());

        entries.push(FsEntry {
            name: file_name,
            path: entry_path.to_string_lossy().to_string(),
            is_dir,
            size,
            modified_ms,
            extension,
            is_supported_document,
        });
    }

    // Sort: directories first (alphabetical A-Z), then supported documents, then other files
    entries.sort_by(|a, b| {
        match (a.is_dir, b.is_dir) {
            (true, false) => std::cmp::Ordering::Less,
            (false, true) => std::cmp::Ordering::Greater,
            _ => {
                match (a.is_supported_document, b.is_supported_document) {
                    (true, false) => std::cmp::Ordering::Less,
                    (false, true) => std::cmp::Ordering::Greater,
                    _ => a.name.to_lowercase().cmp(&b.name.to_lowercase()),
                }
            }
        }
    });

    Ok(DirectoryListing {
        current_path: canonical.to_string_lossy().to_string(),
        parent_path,
        entries,
    })
}

pub fn read_document_file_native(file_path: &str) -> Result<ReadDocumentResult, String> {
    let path = resolve_path_string(file_path);
    if !path.exists() {
        return Err(format!("File does not exist: {}", path.display()));
    }
    if path.is_dir() {
        return Err(format!("Path is a directory, not a document: {}", path.display()));
    }

    let extension = path
        .extension()
        .and_then(|ext| ext.to_str())
        .unwrap_or("")
        .to_lowercase();

    let file_stem = path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("Document")
        .to_string();

    let path_str = path.to_string_lossy().to_string();

    if extension == "docx" {
        let bytes = fs::read(&path)
            .map_err(|e| format!("Could not read DOCX file: {}", e))?;
        let html = crate::engine::io::docx::docx_to_html(&bytes)?;
        return Ok(ReadDocumentResult {
            content: html,
            title: file_stem,
            path: path_str,
            is_docx: true,
        });
    }

    let text = fs::read_to_string(&path)
        .map_err(|e| format!("Could not read text file: {}", e))?;

    Ok(ReadDocumentResult {
        content: text,
        title: file_stem,
        path: path_str,
        is_docx: false,
    })
}

pub fn save_document_file_native(
    file_path: &str,
    content: &str,
    title: &str,
    paper_size: Option<&str>,
    orientation: Option<&str>,
    margin_top_pt: Option<f32>,
    margin_bottom_pt: Option<f32>,
    margin_left_pt: Option<f32>,
    margin_right_pt: Option<f32>,
) -> Result<String, String> {
    let path = resolve_path_string(file_path);
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() && !parent.exists() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("Could not create directory {}: {}", parent.display(), e))?;
        }
    }

    let extension = path
        .extension()
        .and_then(|ext| ext.to_str())
        .unwrap_or("")
        .to_lowercase();

    if extension == "docx" {
        let docx_bytes = crate::engine::io::docx::html_to_docx_with_setup(
            content,
            title,
            paper_size,
            orientation,
            margin_top_pt,
            margin_bottom_pt,
            margin_left_pt,
            margin_right_pt,
        )?;
        fs::write(&path, docx_bytes)
            .map_err(|e| format!("Failed to write DOCX file {}: {}", path.display(), e))?;
    } else {
        fs::write(&path, content.as_bytes())
            .map_err(|e| format!("Failed to write document file {}: {}", path.display(), e))?;
    }

    Ok(path.to_string_lossy().to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_system_locations() {
        let locs = get_system_locations();
        assert!(!locs.home.is_empty());
        assert!(!locs.current_dir.is_empty());
    }

    #[test]
    fn test_list_directory_current() {
        let locs = get_system_locations();
        let listing = list_directory(&locs.current_dir).unwrap();
        assert!(!listing.current_path.is_empty());
    }

    #[test]
    fn test_save_and_read_native() {
        let temp_dir = std::env::temp_dir();
        let docx_path = temp_dir.join("lxoffice_test_save.docx");
        let html_content = "<p>Hello <strong>Rust</strong> save!</p>";
        let saved_path = save_document_file_native(
            &docx_path.to_string_lossy(),
            html_content,
            "Test Save",
            Some("a4"),
            Some("portrait"),
            Some(72.0),
            Some(72.0),
            Some(72.0),
            Some(72.0),
        ).unwrap();
        assert!(!saved_path.is_empty());

        let read_back = read_document_file_native(&saved_path).unwrap();
        assert!(read_back.is_docx);
        assert!(read_back.content.contains("Rust"));
        let _ = fs::remove_file(&docx_path);
    }
}
