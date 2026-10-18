use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Default)]
pub struct TextFormat {
    pub bold: bool,
    pub italic: bool,
    pub underline: bool,
    pub strike: bool,
    pub subscript: bool,
    pub superscript: bool,
    pub font_family: Option<String>,
    pub font_size_pt: Option<f32>,
    pub color: Option<String>,
    pub highlight: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(tag = "type", content = "data")]
pub enum InlineNode {
    Text {
        text: String,
        format: TextFormat,
    },
    Link {
        href: String,
        text: String,
        format: TextFormat,
    },
    Image {
        src: String,
        alt: Option<String>,
        width: Option<u32>,
        height: Option<u32>,
    },
    Symbol {
        char: String,
    },
    PageNumber,
    HardBreak,
}
