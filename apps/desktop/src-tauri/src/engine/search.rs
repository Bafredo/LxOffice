use regex::RegexBuilder;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SearchMatch {
    pub start: usize,
    pub end: usize,
    pub snippet: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SearchResult {
    pub total_matches: usize,
    pub matches: Vec<SearchMatch>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReplaceResult {
    pub replacements_count: usize,
    pub new_content: String,
}

fn build_pattern(query: &str, whole_word: bool, use_regex: bool) -> Result<String, String> {
    if query.is_empty() {
        return Err("Query cannot be empty".to_string());
    }

    let base = if use_regex {
        query.to_string()
    } else {
        regex::escape(query)
    };

    if whole_word {
        Ok(format!(r"\b{}\b", base))
    } else {
        Ok(base)
    }
}

pub fn search(
    content: &str,
    query: &str,
    match_case: bool,
    whole_word: bool,
    use_regex: bool,
) -> Result<SearchResult, String> {
    let pattern = build_pattern(query, whole_word, use_regex)?;
    let re = RegexBuilder::new(&pattern)
        .case_insensitive(!match_case)
        .build()
        .map_err(|e| format!("Invalid search pattern: {}", e))?;

    let mut matches = Vec::new();
    for mat in re.find_iter(content) {
        let start = mat.start();
        let end = mat.end();

        // Extract surrounding context snippet (up to 30 chars before and after)
        let snippet_start = start.saturating_sub(30);
        let snippet_end = (end + 30).min(content.len());

        let mut snippet = String::new();
        if snippet_start > 0 {
            snippet.push_str("…");
        }
        snippet.push_str(&content[snippet_start..snippet_end]);
        if snippet_end < content.len() {
            snippet.push_str("…");
        }

        matches.push(SearchMatch {
            start,
            end,
            snippet,
        });
    }

    let total = matches.len();
    Ok(SearchResult {
        total_matches: total,
        matches,
    })
}

pub fn replace(
    content: &str,
    search_query: &str,
    replacement: &str,
    match_case: bool,
    whole_word: bool,
    use_regex: bool,
    replace_all: bool,
) -> Result<ReplaceResult, String> {
    let pattern = build_pattern(search_query, whole_word, use_regex)?;
    let re = RegexBuilder::new(&pattern)
        .case_insensitive(!match_case)
        .build()
        .map_err(|e| format!("Invalid search pattern: {}", e))?;

    if replace_all {
        let count = re.find_iter(content).count();
        let new_content = re.replace_all(content, replacement).to_string();
        Ok(ReplaceResult {
            replacements_count: count,
            new_content,
        })
    } else if let Some(mat) = re.find(content) {
        let mut new_content = String::with_capacity(content.len() + replacement.len());
        new_content.push_str(&content[..mat.start()]);
        new_content.push_str(replacement);
        new_content.push_str(&content[mat.end()..]);
        Ok(ReplaceResult {
            replacements_count: 1,
            new_content,
        })
    } else {
        Ok(ReplaceResult {
            replacements_count: 0,
            new_content: content.to_string(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_search_case_sensitive() {
        let text = "The quick brown fox jumps over the lazy dog.";
        let res = search(text, "the", true, false, false).unwrap();
        assert_eq!(res.total_matches, 1);

        let res_insensitive = search(text, "the", false, false, false).unwrap();
        assert_eq!(res_insensitive.total_matches, 2);
    }

    #[test]
    fn test_search_whole_word() {
        let text = "cat catalog concatenate cat";
        let res = search(text, "cat", false, true, false).unwrap();
        assert_eq!(res.total_matches, 2);
    }

    #[test]
    fn test_replace_single_and_all() {
        let text = "apples and oranges and apples";
        let res_single = replace(text, "apples", "bananas", false, true, false, false).unwrap();
        assert_eq!(res_single.replacements_count, 1);
        assert_eq!(res_single.new_content, "bananas and oranges and apples");

        let res_all = replace(text, "apples", "bananas", false, true, false, true).unwrap();
        assert_eq!(res_all.replacements_count, 2);
        assert_eq!(res_all.new_content, "bananas and oranges and bananas");
    }
}
