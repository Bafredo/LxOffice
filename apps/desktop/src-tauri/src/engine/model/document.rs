use super::block::BlockNode;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct PageMargins {
    pub top_pt: f32,
    pub bottom_pt: f32,
    pub left_pt: f32,
    pub right_pt: f32,
}

impl Default for PageMargins {
    fn default() -> Self {
        Self {
            top_pt: 72.0, // 1 inch = 72 pt
            bottom_pt: 72.0,
            left_pt: 72.0,
            right_pt: 72.0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Default)]
pub enum Orientation {
    #[default]
    Portrait,
    Landscape,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Default)]
pub enum PaperSize {
    #[default]
    A4,
    Letter,
    Legal,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Default)]
pub struct PageSetup {
    pub paper_size: PaperSize,
    pub orientation: Orientation,
    pub margins: PageMargins,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Default)]
pub struct DocumentMetadata {
    pub title: String,
    pub author: Option<String>,
    pub created_at: String,
    pub modified_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Section {
    pub page_setup: PageSetup,
    pub columns_count: usize,
    pub header_blocks: Vec<BlockNode>,
    pub footer_blocks: Vec<BlockNode>,
    pub body: Vec<BlockNode>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Document {
    pub version: u32,
    pub metadata: DocumentMetadata,
    pub sections: Vec<Section>,
}

impl Default for Document {
    fn default() -> Self {
        Self {
            version: 1,
            metadata: DocumentMetadata {
                title: "Untitled Document".to_string(),
                author: None,
                created_at: String::new(),
                modified_at: String::new(),
            },
            sections: vec![Section {
                page_setup: PageSetup::default(),
                columns_count: 1,
                header_blocks: Vec::new(),
                footer_blocks: Vec::new(),
                body: Vec::new(),
            }],
        }
    }
}
