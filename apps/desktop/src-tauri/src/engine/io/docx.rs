use std::io::{Cursor, Read, Write};
use zip::write::SimpleFileOptions;
use zip::{ZipArchive, ZipWriter};

pub fn html_to_docx(html: &str, _title: &str) -> Result<Vec<u8>, String> {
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
            if p.is_heading > 0 {
                doc_xml.push_str(&format!(
                    "      <w:pPr><w:pStyle w:val=\"Heading{}\"/></w:pPr>\n",
                    p.is_heading
                ));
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

        // Add default section properties (A4 with 1 inch margins: 1440 twips)
        doc_xml.push_str(
            r#"    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>"#,
        );

        zip.write_all(doc_xml.as_bytes())
            .map_err(|e| e.to_string())?;
        zip.finish().map_err(|e| e.to_string())?;
    }

    Ok(buf)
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

    // Parse OpenXML document into HTML paragraphs
    let mut html = String::new();

    for p_chunk in xml_content.split("<w:p") {
        if !p_chunk.contains("</w:p>") {
            continue;
        }

        if p_chunk.contains("w:type=\"page\"") || p_chunk.contains("page-break") {
            html.push_str("<div data-type=\"page-break\" class=\"page-break-node\"></div>\n");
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
        }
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
    runs: Vec<DocxRun>,
}

fn parse_html_to_paragraphs(html: &str) -> Vec<DocxParagraph> {
    let mut paragraphs = Vec::new();
    let normalized = html.replace("<br>", "\n").replace("<br/>", "\n");

    for block in normalized.split("</p>") {
        let trimmed = block.trim();
        if trimmed.is_empty() {
            continue;
        }

        if trimmed.contains("page-break") || trimmed.contains("pageBreak") {
            paragraphs.push(DocxParagraph {
                is_heading: 0,
                is_page_break: true,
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

        // Strip outer opening tag
        let content_start = trimmed.find('>').map(|i| i + 1).unwrap_or(0);
        let inner = &trimmed[content_start..];

        let bold = inner.contains("<strong>") || inner.contains("<b>");
        let italic = inner.contains("<em>") || inner.contains("<i>");
        let underline = inner.contains("<u>");
        let strike = inner.contains("<s>") || inner.contains("<strike>");

        let raw_text = crate::engine::stats::strip_html_tags(inner);
        if !raw_text.trim().is_empty() {
            paragraphs.push(DocxParagraph {
                is_heading,
                is_page_break: false,
                runs: vec![DocxRun {
                    text: raw_text.trim().to_string(),
                    bold,
                    italic,
                    underline,
                    strike,
                }],
            });
        }
    }

    if paragraphs.is_empty() {
        paragraphs.push(DocxParagraph {
            is_heading: 0,
            is_page_break: false,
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
}
