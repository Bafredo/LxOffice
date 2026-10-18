use std::io::{Cursor, Read, Write};
use zip::write::SimpleFileOptions;
use zip::{ZipArchive, ZipWriter};

pub fn html_to_docx(html: &str, title: &str) -> Result<Vec<u8>, String> {
    html_to_docx_with_setup(html, title, None, None, None, None, None, None)
}

pub fn html_to_docx_with_setup(
    html: &str,
    _title: &str,
    paper_size: Option<&str>,
    orientation: Option<&str>,
    margin_top_pt: Option<f32>,
    margin_bottom_pt: Option<f32>,
    margin_left_pt: Option<f32>,
    margin_right_pt: Option<f32>,
) -> Result<Vec<u8>, String> {
    let mut buf = Vec::new();
    {
        let mut zip = ZipWriter::new(Cursor::new(&mut buf));
        let options = SimpleFileOptions::default()
            .compression_method(zip::CompressionMethod::Deflated);

        // 1. [Content_Types].xml
        zip.start_file("[Content_Types].xml", options)
            .map_err(|e| e.to_string())?;
        zip.write_all(
            br#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>"#,
        )
        .map_err(|e| e.to_string())?;

        // 2. _rels/.rels
        zip.start_file("_rels/.rels", options)
            .map_err(|e| e.to_string())?;
        zip.write_all(
            br#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"#,
        )
        .map_err(|e| e.to_string())?;

        // 3. word/_rels/document.xml.rels
        zip.start_file("word/_rels/document.xml.rels", options)
            .map_err(|e| e.to_string())?;
        zip.write_all(
            br#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"#,
        )
        .map_err(|e| e.to_string())?;

        // 4. word/styles.xml
        zip.start_file("word/styles.xml", options)
            .map_err(|e| e.to_string())?;
        zip.write_all(
            br#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="22"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
</w:styles>"#,
        )
        .map_err(|e| e.to_string())?;

        // 5. word/document.xml
        zip.start_file("word/document.xml", options)
            .map_err(|e| e.to_string())?;

        let mut doc_xml = String::from(
            r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
"#,
        );

        // Simple HTML block parser to OpenXML paragraphs
        let paragraphs = parse_html_to_paragraphs(html);
        for p in paragraphs {
            if p.is_page_break {
                doc_xml.push_str("    <w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>\n");
                continue;
            }
            doc_xml.push_str("    <w:p>\n");
            let has_ppr = p.is_heading > 0 || p.alignment.is_some() || p.indent_twips > 0;
            if has_ppr {
                doc_xml.push_str("      <w:pPr>\n");
                if p.is_heading > 0 {
                    doc_xml.push_str(&format!(
                        "        <w:pStyle w:val=\"Heading{}\"/>\n",
                        p.is_heading
                    ));
                }
                if let Some(ref jc) = p.alignment {
                    doc_xml.push_str(&format!("        <w:jc w:val=\"{}\"/>\n", jc));
                }
                if p.indent_twips > 0 {
                    doc_xml.push_str(&format!("        <w:ind w:left=\"{}\"/>\n", p.indent_twips));
                }
                doc_xml.push_str("      </w:pPr>\n");
            }
            for run in p.runs {
                doc_xml.push_str("      <w:r>\n");
                let mut rpr = String::new();
                if run.bold {
                    rpr.push_str("<w:b/>");
                }
                if run.italic {
                    rpr.push_str("<w:i/>");
                }
                if run.underline {
                    rpr.push_str("<w:u w:val=\"single\"/>");
                }
                if run.strike {
                    rpr.push_str("<w:strike/>");
                }
                if !rpr.is_empty() {
                    doc_xml.push_str(&format!("        <w:rPr>{}</w:rPr>\n", rpr));
                }
                let escaped_text = run
                    .text
                    .replace('&', "&amp;")
                    .replace('<', "&lt;")
                    .replace('>', "&gt;");
                doc_xml.push_str(&format!(
                    "        <w:t xml:space=\"preserve\">{}</w:t>\n",
                    escaped_text
                ));
                doc_xml.push_str("      </w:r>\n");
            }
            doc_xml.push_str("    </w:p>\n");
        }

        // Calculate 1-to-1 page size and margins in Word twips (1 pt = 20 twips; 1 inch = 1440 twips)
        let ps = paper_size.unwrap_or("a4").to_lowercase();
        let (mut page_w, mut page_h) = match ps.as_str() {
            "letter" => (12240u32, 15840u32),
            "legal" => (12240u32, 20160u32),
            _ => (11906u32, 16838u32), // A4 default
        };

        let is_landscape = orientation.map(|o| o.eq_ignore_ascii_case("landscape")).unwrap_or(false);
        if is_landscape {
            std::mem::swap(&mut page_w, &mut page_h);
        }

        let top_twips = (margin_top_pt.unwrap_or(72.0) * 20.0).round() as u32;
        let bottom_twips = (margin_bottom_pt.unwrap_or(72.0) * 20.0).round() as u32;
        let left_twips = (margin_left_pt.unwrap_or(72.0) * 20.0).round() as u32;
        let right_twips = (margin_right_pt.unwrap_or(72.0) * 20.0).round() as u32;

        let orient_attr = if is_landscape { " w:orient=\"landscape\"" } else { "" };

        doc_xml.push_str(&format!(
            r#"    <w:sectPr>
      <w:pgSz w:w="{}" w:h="{}"{}/>
      <w:pgMar w:top="{}" w:right="{}" w:bottom="{}" w:left="{}" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>"#,
            page_w, page_h, orient_attr, top_twips, right_twips, bottom_twips, left_twips
        ));

        zip.write_all(doc_xml.as_bytes())
            .map_err(|e| e.to_string())?;
        zip.finish().map_err(|e| e.to_string())?;
    }

    Ok(buf)
}

fn extract_xml_attr(chunk: &str, attr: &str) -> Option<u32> {
    let key = format!("{}=\"", attr);
    let start = chunk.find(&key)? + key.len();
    let end = chunk[start..].find('"')? + start;
    chunk[start..end].parse().ok()
}

pub fn docx_to_html(bytes: &[u8]) -> Result<String, String> {
    let cursor = Cursor::new(bytes);
    let mut archive = ZipArchive::new(cursor).map_err(|e| format!("Invalid DOCX zip: {}", e))?;

    let mut doc_file = archive
        .by_name("word/document.xml")
        .map_err(|_| "DOCX archive missing word/document.xml".to_string())?;

    let mut xml_content = String::new();
    doc_file
        .read_to_string(&mut xml_content)
        .map_err(|e| e.to_string())?;

    // Check for section properties: 1-to-1 paper size and margins from Word
    let mut page_setup_meta = String::new();
    if let Some(sect_start) = xml_content.find("<w:sectPr") {
        let sect_chunk = &xml_content[sect_start..];
        let mut paper_size = "a4";
        let mut orientation = "portrait";
        let mut top_px = 96u32;
        let mut bottom_px = 96u32;
        let mut left_px = 96u32;
        let mut right_px = 96u32;

        if let Some(pg_sz_start) = sect_chunk.find("<w:pgSz") {
            let pg_sz = &sect_chunk[pg_sz_start..pg_sz_start + 140.min(sect_chunk.len() - pg_sz_start)];
            let w = extract_xml_attr(pg_sz, "w:w").unwrap_or(11906);
            let h = extract_xml_attr(pg_sz, "w:h").unwrap_or(16838);
            if pg_sz.contains("w:orient=\"landscape\"") || w > h {
                orientation = "landscape";
            }
            let max_dim = if w > h { w } else { h };
            if (max_dim as i32 - 15840).abs() < 700 {
                paper_size = "letter";
            } else if (max_dim as i32 - 20160).abs() < 700 {
                paper_size = "legal";
            } else {
                paper_size = "a4";
            }
        }

        if let Some(pg_mar_start) = sect_chunk.find("<w:pgMar") {
            let pg_mar = &sect_chunk[pg_mar_start..pg_mar_start + 160.min(sect_chunk.len() - pg_mar_start)];
            if let Some(t) = extract_xml_attr(pg_mar, "w:top") {
                top_px = ((t as f32 / 1440.0) * 96.0).round() as u32;
            }
            if let Some(b) = extract_xml_attr(pg_mar, "w:bottom") {
                bottom_px = ((b as f32 / 1440.0) * 96.0).round() as u32;
            }
            if let Some(l) = extract_xml_attr(pg_mar, "w:left") {
                left_px = ((l as f32 / 1440.0) * 96.0).round() as u32;
            }
            if let Some(r) = extract_xml_attr(pg_mar, "w:right") {
                right_px = ((r as f32 / 1440.0) * 96.0).round() as u32;
            }
        }

        page_setup_meta = format!(
            "<div data-page-setup='{{\"paperSize\":\"{}\",\"orientation\":\"{}\",\"margins\":{{\"top\":{},\"bottom\":{},\"left\":{},\"right\":{}}}}}' style=\"display:none;\"></div>\n",
            paper_size, orientation, top_px, bottom_px, left_px, right_px
        );
    }

    // Parse OpenXML document into HTML paragraphs
    let mut html = String::new();

    for p_chunk in xml_content.split("<w:p") {
        if !p_chunk.contains("</w:p>") {
            continue;
        }

        let is_heading = if p_chunk.contains("w:val=\"Heading1\"") {
            1
        } else if p_chunk.contains("w:val=\"Heading2\"") {
            2
        } else if p_chunk.contains("w:val=\"Heading3\"") {
            3
        } else {
            0
        };

        let tag = if is_heading > 0 {
            format!("h{}", is_heading)
        } else {
            "p".to_string()
        };

        let mut p_text = String::new();
        for r_chunk in p_chunk.split("<w:r") {
            if !r_chunk.contains("</w:r>") {
                continue;
            }

            // If run contains page break, flush current paragraph and insert page break
            if r_chunk.contains("w:type=\"page\"") {
                if !p_text.is_empty() {
                    html.push_str(&format!("<{}>{}</{}>\n", tag, p_text, tag));
                    p_text.clear();
                }
                html.push_str("<div data-type=\"page-break\" class=\"page-break-node\"></div>\n");
                continue;
            }

            let bold = r_chunk.contains("<w:b/>") || r_chunk.contains("<w:b ");
            let italic = r_chunk.contains("<w:i/>") || r_chunk.contains("<w:i ");
            let underline = r_chunk.contains("<w:u ");
            let strike = r_chunk.contains("<w:strike/>");

            // Extract text inside <w:t ...>...</w:t>
            let mut run_text = String::new();
            if let Some(t_start) = r_chunk.find("<w:t") {
                if let Some(tag_close) = r_chunk[t_start..].find('>') {
                    let text_start = t_start + tag_close + 1;
                    if let Some(t_end) = r_chunk[text_start..].find("</w:t>") {
                        run_text.push_str(&r_chunk[text_start..text_start + t_end]);
                    }
                }
            }

            if run_text.is_empty() {
                continue;
            }

            let mut formatted = run_text;
            if bold {
                formatted = format!("<strong>{}</strong>", formatted);
            }
            if italic {
                formatted = format!("<em>{}</em>", formatted);
            }
            if underline {
                formatted = format!("<u>{}</u>", formatted);
            }
            if strike {
                formatted = format!("<s>{}</s>", formatted);
            }
            p_text.push_str(&formatted);
        }

        if !p_text.is_empty() {
            html.push_str(&format!("<{}>{}</{}>\n", tag, p_text, tag));
        } else if p_chunk.contains("w:type=\"page\"") || p_chunk.contains("page-break") {
            html.push_str("<div data-type=\"page-break\" class=\"page-break-node\"></div>\n");
        }
    }

    if !page_setup_meta.is_empty() {
        html.insert_str(0, &page_setup_meta);
    }

    if html.is_empty() {
        html = "<p></p>".to_string();
    }

    Ok(html)
}

struct DocxRun {
    text: String,
    bold: bool,
    italic: bool,
    underline: bool,
    strike: bool,
}

struct DocxParagraph {
    is_heading: u8,
    is_page_break: bool,
    alignment: Option<String>,
    indent_twips: u32,
    runs: Vec<DocxRun>,
}

fn parse_runs_from_html(inner: &str) -> Vec<DocxRun> {
    let mut runs = Vec::new();
    let mut current_text = String::new();
    let mut bold_depth: u32 = 0;
    let mut italic_depth: u32 = 0;
    let mut underline_depth: u32 = 0;
    let mut strike_depth: u32 = 0;

    let mut chars = inner.chars().peekable();
    while let Some(ch) = chars.next() {
        if ch == '<' {
            let mut tag = String::new();
            while let Some(&c) = chars.peek() {
                chars.next();
                if c == '>' {
                    break;
                }
                tag.push(c);
            }
            let tag_lower = tag.to_lowercase();
            let is_closing = tag_lower.starts_with('/');
            let tag_name = tag_lower.trim_start_matches('/').trim().split_whitespace().next().unwrap_or("");

            let changed_format = matches!(tag_name, "strong" | "b" | "em" | "i" | "u" | "s" | "strike");
            if changed_format && !current_text.is_empty() {
                runs.push(DocxRun {
                    text: current_text.clone(),
                    bold: bold_depth > 0,
                    italic: italic_depth > 0,
                    underline: underline_depth > 0,
                    strike: strike_depth > 0,
                });
                current_text.clear();
            }

            match tag_name {
                "strong" | "b" => {
                    if is_closing {
                        bold_depth = bold_depth.saturating_sub(1);
                    } else {
                        bold_depth += 1;
                    }
                }
                "em" | "i" => {
                    if is_closing {
                        italic_depth = italic_depth.saturating_sub(1);
                    } else {
                        italic_depth += 1;
                    }
                }
                "u" => {
                    if is_closing {
                        underline_depth = underline_depth.saturating_sub(1);
                    } else {
                        underline_depth += 1;
                    }
                }
                "s" | "strike" => {
                    if is_closing {
                        strike_depth = strike_depth.saturating_sub(1);
                    } else {
                        strike_depth += 1;
                    }
                }
                _ => {}
            }
        } else {
            current_text.push(ch);
        }
    }

    if !current_text.is_empty() {
        runs.push(DocxRun {
            text: current_text,
            bold: bold_depth > 0,
            italic: italic_depth > 0,
            underline: underline_depth > 0,
            strike: strike_depth > 0,
        });
    }

    runs
}

fn parse_html_to_paragraphs(html: &str) -> Vec<DocxParagraph> {
    let mut paragraphs = Vec::new();
    let normalized = html
        .replace("<br>", "\n")
        .replace("<br/>", "\n")
        .replace("</div>", "</p>")
        .replace("</h1>", "</p>")
        .replace("</h2>", "</p>")
        .replace("</h3>", "</p>");

    for block in normalized.split("</p>") {
        let trimmed = block.trim();
        if trimmed.is_empty() {
            continue;
        }

        if trimmed.contains("page-break") || trimmed.contains("pageBreak") {
            paragraphs.push(DocxParagraph {
                is_heading: 0,
                is_page_break: true,
                alignment: None,
                indent_twips: 0,
                runs: Vec::new(),
            });
            continue;
        }

        let is_heading = if trimmed.starts_with("<h1") {
            1
        } else if trimmed.starts_with("<h2") {
            2
        } else if trimmed.starts_with("<h3") {
            3
        } else {
            0
        };

        let alignment = if trimmed.contains("text-align: center") || trimmed.contains("text-center") {
            Some("center".to_string())
        } else if trimmed.contains("text-align: right") || trimmed.contains("text-right") {
            Some("right".to_string())
        } else if trimmed.contains("text-align: justify") || trimmed.contains("text-justify") {
            Some("both".to_string())
        } else {
            None
        };

        let mut indent_twips = 0u32;
        if let Some(pos) = trimmed.find("data-indent=\"") {
            let after = &trimmed[pos + 13..];
            if let Some(end) = after.find('"') {
                if let Ok(level) = after[..end].parse::<u32>() {
                    indent_twips = level * 720;
                }
            }
        }

        // Strip outer opening tag
        let content_start = trimmed.find('>').map(|i| i + 1).unwrap_or(0);
        let inner = &trimmed[content_start..];

        let runs = parse_runs_from_html(inner);
        if !runs.is_empty() {
            paragraphs.push(DocxParagraph {
                is_heading,
                is_page_break: false,
                alignment,
                indent_twips,
                runs,
            });
        }
    }

    if paragraphs.is_empty() {
        paragraphs.push(DocxParagraph {
            is_heading: 0,
            is_page_break: false,
            alignment: None,
            indent_twips: 0,
            runs: vec![DocxRun {
                text: crate::engine::stats::strip_html_tags(html),
                bold: false,
                italic: false,
                underline: false,
                strike: false,
            }],
        });
    }

    paragraphs
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_docx_roundtrip() {
        let input_html = "<p><strong>Hello</strong> world from <em>Rust</em> DOCX!</p>";
        let docx_bytes = html_to_docx(input_html, "Test").unwrap();
        assert!(!docx_bytes.is_empty());

        let output_html = docx_to_html(&docx_bytes).unwrap();
        assert!(output_html.contains("Hello"));
        assert!(output_html.contains("world from"));
        assert!(output_html.contains("Rust"));
    }

    #[test]
    fn test_docx_with_page_setup_and_breaks() {
        let input_html = "<p>First page content</p><div data-type=\"page-break\" class=\"page-break-node\"></div><p>Second page content</p>";
        let docx_bytes = html_to_docx_with_setup(
            input_html,
            "MultiPage",
            Some("letter"),
            Some("portrait"),
            Some(72.0),
            Some(72.0),
            Some(72.0),
            Some(72.0),
        ).unwrap();
        assert!(!docx_bytes.is_empty());

        let output_html = docx_to_html(&docx_bytes).unwrap();
        assert!(output_html.contains("First page content"));
        assert!(output_html.contains("page-break"));
        assert!(output_html.contains("Second page content"));
        assert!(output_html.contains("letter"));
        assert!(output_html.contains("96"));
    }
}
