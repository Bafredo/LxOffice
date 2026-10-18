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

export interface HeaderFooterConfig {
  headerLeft?: string;
  headerCenter?: string;
  headerRight?: string;
  footerLeft?: string;
  footerCenter?: string;
  footerRight?: string;
  showPageNumber?: boolean;
  pageNumberFormat?: 'number' | 'page_of_pages' | 'bold_number';
  pageNumberPosition?: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-right';
  differentFirstPage?: boolean;
  headerDistance?: number; // px from paper top edge
  footerDistance?: number; // px from paper bottom edge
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
  headerFooter?: HeaderFooterConfig;
}
