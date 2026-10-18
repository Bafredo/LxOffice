use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct PageBoundary {
    pub page_number: usize,
    pub start_offset: usize,
    pub end_offset: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct PaginationResult {
    pub total_pages: usize,
    pub page_height_pt: f32,
    pub page_width_pt: f32,
    pub usable_height_pt: f32,
    pub pages: Vec<PageBoundary>,
}

#[derive(Debug, Clone)]
pub struct LayoutConfig {
    pub paper_size: String,
    pub orientation: String,
    pub margin_top_pt: f32,
    pub margin_bottom_pt: f32,
    pub margin_left_pt: f32,
    pub margin_right_pt: f32,
    pub default_font_size_pt: f32,
    pub line_height_multiplier: f32,
}

impl Default for LayoutConfig {
    fn default() -> Self {
        Self {
            paper_size: "a4".to_string(),
            orientation: "portrait".to_string(),
            margin_top_pt: 72.0,
            margin_bottom_pt: 72.0,
            margin_left_pt: 72.0,
            margin_right_pt: 72.0,
            default_font_size_pt: 11.0,
            line_height_multiplier: 1.15,
        }
    }
}

pub fn paginate(content: &str, config: &LayoutConfig) -> PaginationResult {
    // 1 pt = 1/72 inch
    // A4: 595.28 x 841.89 pt
    // Letter: 612.0 x 792.0 pt
    // Legal: 612.0 x 1008.0 pt
    let (mut w, mut h) = match config.paper_size.to_lowercase().as_str() {
        "letter" => (612.0, 792.0),
        "legal" => (612.0, 1008.0),
        _ => (595.28, 841.89), // A4 default
    };

    if config.orientation.to_lowercase() == "landscape" {
        std::mem::swap(&mut w, &mut h);
    }

    let usable_w = (w - config.margin_left_pt - config.margin_right_pt).max(100.0);
    let usable_h = (h - config.margin_top_pt - config.margin_bottom_pt).max(100.0);

    let approx_char_width = config.default_font_size_pt * 0.52;
    let chars_per_line = (usable_w / approx_char_width).floor() as usize;
    let line_height_pt = config.default_font_size_pt * config.line_height_multiplier;
    let lines_per_page = (usable_h / line_height_pt).floor() as usize;

    // Split document into blocks by paragraph or explicit page break
    let mut pages = Vec::new();
    let mut current_page = 1;
    let mut current_page_lines = 0;
    let mut page_start_offset = 0;
    let mut current_offset = 0;

    let normalized = content
        .replace("<br>", "\n")
        .replace("<br/>", "\n")
        .replace("</p>", "\n")
        .replace("</h1>", "\n")
        .replace("</h2>", "\n")
        .replace("</h3>", "\n")
        .replace("</h4>", "\n")
        .replace("</h5>", "\n")
        .replace("</h6>", "\n")
        .replace("</tr>", "\n")
        .replace("</div>", "\n");

    let lines: Vec<&str> = normalized.split('\n').collect();

    for line in lines {
        let line_len = line.len();
        // Check for forced page break markup
        if line.contains("page-break") || line.contains("<w:br w:type=\"page\"/>") {
            pages.push(PageBoundary {
                page_number: current_page,
                start_offset: page_start_offset,
                end_offset: current_offset + line_len,
            });
            current_page += 1;
            current_page_lines = 0;
            page_start_offset = current_offset + line_len;
            current_offset += line_len + 1;
            continue;
        }

        // Check if line contains a shape, image, or table element
        let extra_media_lines = if line.contains("data-shape-type") || line.contains("data-type=\"shape\"") || line.contains("<img") {
            6 // Equivalent height for standard floated shape or picture
        } else {
            0
        };

        // Estimate number of wrapped lines for this paragraph
        let raw_chars = line.chars().count();
        let base_wrapped = if raw_chars == 0 {
            1
        } else {
            ((raw_chars as f32) / (chars_per_line as f32)).ceil() as usize
        };
        let wrapped_lines = base_wrapped + extra_media_lines;

        if current_page_lines + wrapped_lines > lines_per_page && current_page_lines > 0 {
            // Push completed page
            pages.push(PageBoundary {
                page_number: current_page,
                start_offset: page_start_offset,
                end_offset: current_offset,
            });
            current_page += 1;
            current_page_lines = wrapped_lines;
            page_start_offset = current_offset;
        } else {
            current_page_lines += wrapped_lines;
        }

        current_offset += line_len + 1;
    }

    // Push the final page
    pages.push(PageBoundary {
        page_number: current_page,
        start_offset: page_start_offset,
        end_offset: current_offset.max(content.len()),
    });

    PaginationResult {
        total_pages: current_page,
        page_height_pt: h,
        page_width_pt: w,
        usable_height_pt: usable_h,
        pages,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_empty_document_single_page() {
        let config = LayoutConfig::default();
        let result = paginate("", &config);
        assert_eq!(result.total_pages, 1);
        assert_eq!(result.pages.len(), 1);
    }

    #[test]
    fn test_explicit_page_break() {
        let config = LayoutConfig::default();
        let content = "First page content\n<hr class=\"page-break\" />\nSecond page content";
        let result = paginate(content, &config);
        assert_eq!(result.total_pages, 2);
    }

    #[test]
    fn test_long_document_multi_page() {
        let config = LayoutConfig::default();
        // 200 paragraphs
        let content = vec!["This is a long paragraph with plenty of sample text filling up document lines."; 200].join("\n");
        let result = paginate(&content, &config);
        assert!(result.total_pages > 2);
    }
}
