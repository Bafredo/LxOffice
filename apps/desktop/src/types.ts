export type RibbonTab = 'home' | 'insert' | 'layout' | 'references' | 'review' | 'view' | 'help';

export type ViewMode = 'print' | 'web' | 'read';

export interface DocumentMetadata {
  title: string;
  saved: boolean;
  pageCount: number;
  wordCount: number;
  characterCount: number;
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
