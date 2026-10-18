use super::inline::InlineNode;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Default)]
pub enum Alignment {
    #[default]
    Left,
    Center,
    Right,
    Justify,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Default)]
pub struct ParagraphFormat {
    pub alignment: Alignment,
    pub indent_left_pt: f32,
    pub indent_right_pt: f32,
    pub first_line_indent_pt: f32,
    pub space_before_pt: f32,
    pub space_after_pt: f32,
    pub line_spacing_multiplier: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct TableCell {
    pub content: Vec<BlockNode>,
    pub col_span: usize,
    pub row_span: usize,
    pub background_color: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct TableRow {
    pub cells: Vec<TableCell>,
    pub is_header: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(tag = "type", content = "data")]
pub enum BlockNode {
    Paragraph {
        format: ParagraphFormat,
        children: Vec<InlineNode>,
    },
    Heading {
        level: u8,
        format: ParagraphFormat,
        children: Vec<InlineNode>,
    },
    BulletList {
        items: Vec<Vec<BlockNode>>,
    },
    NumberedList {
        start: usize,
        items: Vec<Vec<BlockNode>>,
    },
    Table {
        rows: Vec<TableRow>,
    },
    Blockquote {
        children: Vec<BlockNode>,
    },
    HorizontalRule,
    PageBreak,
}
