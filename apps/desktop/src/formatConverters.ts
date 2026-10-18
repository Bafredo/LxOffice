export type ExportFormatType = 'pdf' | 'docx' | 'markdown' | 'json' | 'txt' | 'html';

export interface ExportFormatOption {
  id: ExportFormatType;
  title: string;
  badge: string;
  extension: string;
  description: string;
  mimeType: string;
}

export const exportFormatList: ExportFormatOption[] = [
  {
    id: 'pdf',
    title: 'PDF / XPS Document',
    badge: 'Standard',
    extension: '.pdf',
    description: 'Preserves fonts, formatting, and layout. Perfect for printing, archival, and distribution.',
    mimeType: 'application/pdf',
  },
  {
    id: 'docx',
    title: 'Microsoft Word Document',
    badge: '1-to-1 Word',
    extension: '.docx',
    description: 'High-fidelity DOCX format with native styles, headers, footers, margins, and tables.',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  {
    id: 'markdown',
    title: 'Markdown Document',
    badge: 'Web & Dev',
    extension: '.md',
    description: 'Lightweight markup format ideal for GitHub, technical documentation, and web wikis.',
    mimeType: 'text/markdown',
  },
  {
    id: 'json',
    title: 'LxOffice Document (JSON)',
    badge: 'Native',
    extension: '.osdoc',
    description: 'Full-fidelity JSON document archive containing content structure, styles, and page setup.',
    mimeType: 'application/json',
  },
  {
    id: 'txt',
    title: 'Plain Text Document',
    badge: 'Universal',
    extension: '.txt',
    description: 'Universal unformatted UTF-8 text readable on any device and command line.',
    mimeType: 'text/plain',
  },
  {
    id: 'html',
    title: 'Web Page (HTML)',
    badge: 'Web',
    extension: '.html',
    description: 'Standalone styled HTML page ready for publishing or viewing in any web browser.',
    mimeType: 'text/html',
  },
];

/**
 * Converts HTML to clean, standard Markdown
 */
export const htmlToMarkdown = (html: string): string => {
  let md = html;

  // Headings
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n');
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n');
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n');
  md = md.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '#### $1\n\n');
  md = md.replace(/<h5[^>]*>([\s\S]*?)<\/h5>/gi, '##### $1\n\n');
  md = md.replace(/<h6[^>]*>([\s\S]*?)<\/h6>/gi, '###### $1\n\n');

  // Bold & Italic & Strikethrough
  md = md.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**');
  md = md.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**');
  md = md.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*');
  md = md.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '*$1*');
  md = md.replace(/<s[^>]*>([\s\S]*?)<\/s>/gi, '~~$1~~');
  md = md.replace(/<del[^>]*>([\s\S]*?)<\/del>/gi, '~~$1~~');

  // Links
  md = md.replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');

  // Unordered list items
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');
  md = md.replace(/<\/?ul[^>]*>/gi, '\n');
  md = md.replace(/<\/?ol[^>]*>/gi, '\n');

  // Blockquotes
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, '> $1\n\n');

  // Horizontal rules
  md = md.replace(/<hr[^>]*\/?>/gi, '\n---\n\n');

  // Paragraphs and line breaks
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n\n');
  md = md.replace(/<br\s*\/?>/gi, '\n');

  // Strip remaining tags
  md = md.replace(/<[^>]+>/g, '');

  // Decode common HTML entities
  md = md
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&bull;/g, '•');

  // Clean extra blank lines
  md = md.replace(/\n{3,}/g, '\n\n').trim();
  return md;
};

/**
 * Converts HTML to clean plain text
 */
export const htmlToPlainText = (html: string): string => {
  let text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<hr\s*\/?>/gi, '\n----------------------------------------\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&bull;/g, '•');

  return text.replace(/\n{3,}/g, '\n\n').trim();
};

/**
 * Creates a standalone styled HTML file
 */
export const createStandaloneHtml = (
  title: string,
  content: string,
  pageSetup?: {
    paperSize?: string;
    orientation?: 'portrait' | 'landscape';
    margins?: { top: number; bottom: number; left: number; right: number };
  }
): string => {
  const paper = (pageSetup?.paperSize || 'a4').toLowerCase();
  const orientation = pageSetup?.orientation || 'portrait';
  let width = 794;
  let height = 1123;
  if (paper === 'letter') {
    width = 816;
    height = 1056;
  } else if (paper === 'legal') {
    width = 816;
    height = 1344;
  }
  if (orientation === 'landscape') {
    const temp = width;
    width = height;
    height = temp;
  }

  const top = pageSetup?.margins?.top ?? 96;
  const bottom = pageSetup?.margins?.bottom ?? 96;
  const left = pageSetup?.margins?.left ?? 96;
  const right = pageSetup?.margins?.right ?? 96;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title || 'LxOffice Document'}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Calibri, Arial, sans-serif;
      margin: 0;
      padding: 32px 16px;
      background: #f3f2f1;
      color: #242424;
      line-height: 1.15;
    }
    .document-page {
      width: ${width}px;
      min-height: ${height}px;
      margin: 0 auto;
      background: #ffffff;
      padding: ${top}px ${right}px ${bottom}px ${left}px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      border-radius: 1px;
      position: relative;
    }
    p { margin-bottom: 0.5rem; line-height: 1.15; min-height: 1.2em; }
    h1 { font-size: 20pt; font-weight: 600; color: #1f4d78; margin-top: 1rem; margin-bottom: 0.4rem; line-height: 1.2; }
    h2 { font-size: 15pt; font-weight: 600; color: #2e74b5; margin-top: 0.8rem; margin-bottom: 0.3rem; line-height: 1.2; }
    h3 { font-size: 13pt; font-weight: 600; color: #1f4d78; margin-top: 0.6rem; margin-bottom: 0.2rem; line-height: 1.2; }
    ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 0.5rem; }
    ol { list-style-type: decimal; padding-left: 1.5rem; margin-bottom: 0.5rem; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; table-layout: fixed; }
    th, td { border: 1px solid #bfbfbf; padding: 6px 8px; vertical-align: top; }
    th { background: #f8f9fa; font-weight: 600; }
    blockquote { border-left: 3px solid #185abd; padding-left: 12px; margin: 12px 0; color: #555; }
    .word-shape-block, .word-shape-inline, .word-image-block, .word-image-inline {
      float: left;
      margin: 0 16px 0 0;
      position: relative;
    }
    .word-shape-inline.wrap-right, .word-image-inline.wrap-right {
      float: right;
      margin: 0 0 0 16px;
    }
    .word-shape-inline.wrap-inline, .word-image-inline.wrap-inline {
      float: none;
      display: inline-block;
      vertical-align: middle;
      margin: 0 8px;
    }
    .page-break-node {
      page-break-before: always;
      break-before: page;
      display: block;
      margin: 24px 0;
      border-top: 1px dashed #d4d4d4;
    }
    .page-break-sheet-bottom, .page-break-gap, .page-break-sheet-top, .shape-resize-handle, .image-resize-handle {
      display: none !important;
    }
    @media print {
      @page {
        size: ${paper} ${orientation};
        margin: ${top / 96}in ${right / 96}in ${bottom / 96}in ${left / 96}in;
      }
      body { background: none; padding: 0; }
      .document-page { box-shadow: none; padding: 0; width: 100%; min-height: 0; border: none; }
      .page-break-node { border-top: none; }
    }
  </style>
</head>
<body>
  <div class="document-page">
    ${content}
  </div>
</body>
</html>`;
};
