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
    content: '<h1>Product Requirements Specification</h1><p>This document specifies the technical architecture, user experience guidelines, and cross-platform performance milestones for the <strong>LxOffice Suite</strong>.</p><h2>1. Executive Overview</h2><p>LxOffice delivers desktop-class document authoring with 1:1 Word formatting fidelity, high-performance canvas rendering, and instant autosaving.</p><ul><li>Strict page geometry enforcement (A4, Letter, Legal)</li><li>Seamless in-app directory browsing without OS modal disruptions</li><li>Direct export to DOCX, PDF, HTML, Markdown, and JSON</li></ul>',
  },
  {
    id: 'recent-2',
    title: 'Executive Summary & Financial Plan.osdoc',
    filePath: '/home/documents/Finance/Executive Summary & Financial Plan.osdoc',
    lastOpened: 'Yesterday, 5:12 PM',
    previewSnippet: 'Q3 and Q4 budget allocations, ROI projections, and revenue targets across enterprise tiers...',
    isPinned: false,
    content: '<h1>Executive Summary &amp; Financial Plan</h1><p><strong>Prepared for:</strong> Executive Leadership Team</p><h2>Q3 &amp; Q4 Strategic Objectives</h2><p>Resource allocations and projected returns across desktop productivity and cloud synchronization tiers.</p><p>All enterprise capabilities adhere strictly to offline-first local performance guarantees.</p>',
  },
  {
    id: 'recent-3',
    title: 'Modern Resume Template.docx',
    filePath: '/home/documents/Templates/Modern Resume Template.docx',
    lastOpened: 'Oct 16, 2026',
    previewSnippet: 'Curriculum Vitae structure with modern formatting, work experience, education, and skills...',
    isPinned: false,
    content: '<h1>Alex Morgan</h1><p><em>Lead Software Architect &bull; San Francisco, CA &bull; alex.morgan@example.com</em></p><hr><h2>Experience</h2><p><strong>Principal Engineer &bull; TechCorp (2022 &ndash; Present)</strong></p><ul><li>Architected high-throughput cross-platform document rendering pipelines.</li><li>Reduced memory footprints by 65% through decoupled data layers.</li></ul>',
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
