use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct DocumentStats {
    pub words: usize,
    pub characters: usize,
    pub characters_no_spaces: usize,
    pub paragraphs: usize,
    pub reading_time_minutes: usize,
    pub speaking_time_minutes: usize,
}

/// Strip basic HTML tags to extract raw document text
pub fn strip_html_tags(html: &str) -> String {
    let mut in_tag = false;
    let mut out = String::with_capacity(html.len());
    let mut chars = html.chars().peekable();

    while let Some(c) = chars.next() {
        if c == '<' {
            in_tag = true;
            // Insert space or newline for block elements to separate words
            if let Some(&next_c) = chars.peek() {
                if next_c == 'p' || next_c == 'd' || next_c == 'h' || next_c == 'l' || next_c == 'b' {
                    out.push('\n');
                }
            }
        } else if c == '>' {
            in_tag = false;
        } else if !in_tag {
            out.push(c);
        }
    }
    out
}

pub fn calculate_stats(content: &str) -> DocumentStats {
    let text = if content.contains('<') && content.contains('>') {
        strip_html_tags(content)
    } else {
        content.to_string()
    };

    let words: Vec<&str> = text
        .split(|c: char| c.is_whitespace() || c == '—' || c == '–')
        .filter(|w| !w.is_empty())
        .collect();

    let word_count = words.len();
    let characters = text.chars().count();
    let characters_no_spaces = text.chars().filter(|c| !c.is_whitespace()).count();

    let paragraph_count = text
        .lines()
        .map(|l| l.trim())
        .filter(|l| !l.is_empty())
        .count()
        .max(if word_count > 0 { 1 } else { 0 });

    let reading_time = ((word_count as f64) / 220.0).ceil() as usize;
    let speaking_time = ((word_count as f64) / 130.0).ceil() as usize;

    DocumentStats {
        words: word_count,
        characters,
        characters_no_spaces,
        paragraphs: paragraph_count,
        reading_time_minutes: reading_time.max(if word_count > 0 { 1 } else { 0 }),
        speaking_time_minutes: speaking_time.max(if word_count > 0 { 1 } else { 0 }),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_empty_content() {
        let stats = calculate_stats("");
        assert_eq!(stats.words, 0);
        assert_eq!(stats.characters, 0);
        assert_eq!(stats.paragraphs, 0);
    }

    #[test]
    fn test_html_content_counting() {
        let html = "<p>Hello world!</p><p>This is a <strong>fast</strong> Rust engine.</p>";
        let stats = calculate_stats(html);
        assert_eq!(stats.words, 8);
        assert_eq!(stats.paragraphs, 2);
        assert!(stats.characters > 25);
    }

    #[test]
    fn test_plain_text() {
        let text = "First paragraph with five words.\n\nSecond paragraph here.";
        let stats = calculate_stats(text);
        assert_eq!(stats.words, 8);
        assert_eq!(stats.paragraphs, 2);
    }
}
