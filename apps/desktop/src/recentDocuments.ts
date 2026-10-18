export interface RecentDocumentItem {
  id: string;
  title: string;
  filePath?: string;
  lastOpened: string;
  previewSnippet?: string;
  isPinned?: boolean;
  cloud?: boolean;
  cloudProvider?: 'google' | 'github' | 'lxoffice';
  content?: string;
}

const STORAGE_KEY = 'lxoffice_recent_documents';

export const initialSampleRecents: RecentDocumentItem[] = [
  {
    id: 'recent-1',
    title: 'Product Requirements Specification.docx',
    filePath: '/home/documents/Work/Product Requirements Specification.docx',
    lastOpened: 'Today, 2:30 PM',
    previewSnippet: 'Detailed architecture and system requirements for the LxOffice cross-platform productivity suite...',
    isPinned: true,
  },
  {
    id: 'recent-2',
    title: 'Executive Summary & Financial Plan.osdoc',
    filePath: '/home/documents/Finance/Executive Summary & Financial Plan.osdoc',
    lastOpened: 'Yesterday, 5:12 PM',
    previewSnippet: 'Q3 and Q4 budget allocations, ROI projections, and revenue targets across enterprise tiers...',
    isPinned: false,
  },
  {
    id: 'recent-3',
    title: 'Modern Resume Template.docx',
    filePath: '/home/documents/Templates/Modern Resume Template.docx',
    lastOpened: 'Oct 16, 2026',
    previewSnippet: 'Curriculum Vitae structure with modern formatting, work experience, education, and skills...',
    isPinned: false,
  },
];

export const getRecentDocuments = (): RecentDocumentItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  return initialSampleRecents;
};

export const saveRecentDocuments = (items: RecentDocumentItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
};

export const addRecentDocument = (doc: {
  title: string;
  filePath?: string;
  previewSnippet?: string;
  cloud?: boolean;
  cloudProvider?: 'google' | 'github' | 'lxoffice';
  content?: string;
}): RecentDocumentItem[] => {
  const current = getRecentDocuments();
  const id = `rec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const now = new Date();
  const timeString = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  const dateString = `Today, ${timeString}`;

  // Filter out duplicate path/title if already in recent list
  const filtered = current.filter(
    (item) => (doc.filePath && item.filePath === doc.filePath) ? false : item.title !== doc.title
  );

  const newItem: RecentDocumentItem = {
    id,
    title: doc.title,
    filePath: doc.filePath,
    lastOpened: dateString,
    previewSnippet: doc.previewSnippet || 'LxOffice Word document',
    isPinned: false,
    cloud: doc.cloud,
    cloudProvider: doc.cloudProvider,
    content: doc.content,
  };

  const updated = [newItem, ...filtered].slice(0, 30);
  saveRecentDocuments(updated);
  return updated;
};

export const togglePinRecent = (id: string): RecentDocumentItem[] => {
  const current = getRecentDocuments();
  const updated = current.map((item) =>
    item.id === id ? { ...item, isPinned: !item.isPinned } : item
  );
  saveRecentDocuments(updated);
  return updated;
};

export const removeRecentDocument = (id: string): RecentDocumentItem[] => {
  const current = getRecentDocuments();
  const updated = current.filter((item) => item.id !== id);
  saveRecentDocuments(updated);
  return updated;
};

export const clearRecentDocuments = (): RecentDocumentItem[] => {
  saveRecentDocuments([]);
  return [];
};
