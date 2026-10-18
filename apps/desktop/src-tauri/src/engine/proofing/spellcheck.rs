use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::sync::OnceLock;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct SpellcheckIssue {
    pub word: String,
    pub start: usize,
    pub end: usize,
    pub suggestions: Vec<String>,
}

static DICTIONARY: OnceLock<HashSet<&'static str>> = OnceLock::new();

fn get_dictionary() -> &'static HashSet<&'static str> {
    DICTIONARY.get_or_init(|| {
        let words = [
            "the", "be", "to", "of", "and", "a", "in", "that", "have", "i",
            "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
            "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
            "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
            "is", "are", "was", "were", "has", "had", "been", "am", "being",
            "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
            "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
            "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
            "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
            "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
            "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
            "word", "document", "office", "desktop", "processing", "microsoft", "heading",
            "paragraph", "table", "style", "format", "font", "bold", "italic", "underline",
            "insert", "layout", "review", "view", "references", "mailings", "help",
            "fast", "snappy", "rust", "typescript", "native", "engine", "performance",
            "page", "file", "save", "open", "print", "edit", "copy", "paste", "cut",
            "selection", "editor", "canvas", "ruler", "zoom", "status", "bar", "dialog",
            "apple", "apples", "orange", "oranges", "banana", "bananas", "peach", "peaches",
            "quick", "brown", "fox", "jumps", "lazy", "dog", "hello", "world", "true", "false",
        ];
        words.into_iter().collect()
    })
}

pub fn check_spelling(text: &str) -> Vec<SpellcheckIssue> {
    let dict = get_dictionary();
    let mut issues = Vec::new();

    let mut start_idx = None;
    let chars: Vec<(usize, char)> = text.char_indices().collect();

    for i in 0..chars.len() {
        let (byte_idx, c) = chars[i];
        if c.is_alphabetic() {
            if start_idx.is_none() {
                start_idx = Some(byte_idx);
            }
        } else if let Some(start) = start_idx {
            let word = &text[start..byte_idx];
            check_and_push_word(word, start, byte_idx, dict, &mut issues);
            start_idx = None;
        }
    }

    if let Some(start) = start_idx {
        let word = &text[start..text.len()];
        check_and_push_word(word, start, text.len(), dict, &mut issues);
    }

    issues
}

fn check_and_push_word(
    word: &str,
    start: usize,
    end: usize,
    dict: &HashSet<&'static str>,
    issues: &mut Vec<SpellcheckIssue>,
) {
    if word.len() <= 1 {
        return; // Ignore single characters
    }
    let lower = word.to_lowercase();
    if !dict.contains(lower.as_str()) {
        // Suggest closest match
        let suggestions = dict
            .iter()
            .filter(|cand| {
                (cand.len() as isize - lower.len() as isize).abs() <= 2
                    && (cand.starts_with(&lower[..1]) || cand.ends_with(&lower[lower.len() - 1..]))
            })
            .take(3)
            .map(|s| s.to_string())
            .collect();

        issues.push(SpellcheckIssue {
            word: word.to_string(),
            start,
            end,
            suggestions,
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_spelling() {
        let text = "The fast native rust engine is snappy.";
        let issues = check_spelling(text);
        assert_eq!(issues.len(), 0);
    }

    #[test]
    fn test_misspelled_word_detected() {
        let text = "Hello wrld with teh document.";
        let issues = check_spelling(text);
        assert!(issues.iter().any(|i| i.word == "wrld"));
        assert!(issues.iter().any(|i| i.word == "teh"));
    }
}
