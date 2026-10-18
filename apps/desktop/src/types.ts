export type RibbonTab = 'file' | 'home' | 'insert' | 'draw' | 'design' | 'layout' | 'references' | 'mailings' | 'review' | 'view' | 'developer' | 'help' | 'table-design' | 'table-layout' | 'picture-format' | 'shape-format' | 'chart-design' | 'header-footer' | 'equation-tools';

export type ViewMode = 'print' | 'web' | 'read';

export interface DocumentMetadata {
  title: string;
  saved: boolean;
  pageCount: number;
  wordCount: number;
  characterCount: number;
  characterCountNoSpaces: number;
  paragraphCount: number;
  lastModified: Date;
  filePath?: string;
}

export interface PageSetup {
  paperSize: 'a4' | 'letter' | 'legal';
  orientation: 'portrait' | 'landscape';
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}
