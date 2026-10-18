import { isTauri, invoke } from '@tauri-apps/api/core';
import type { PageSetup } from '../types';

export interface DocumentStats {
  words: number;
  characters: number;
  characters_no_spaces: number;
  paragraphs: number;
  reading_time_minutes: number;
  speaking_time_minutes: number;
}

export interface SearchMatch {
  start: number;
  end: number;
  snippet: string;
}

export interface SearchResult {
  total_matches: number;
  matches: SearchMatch[];
}

export interface ReplaceResult {
  replacements_count: number;
  new_content: string;
}

export const invokeDocumentStats = async (content: string): Promise<DocumentStats> => {
  if (isTauri()) {
    try {
      return await invoke<DocumentStats>('calculate_document_stats', { content });
    } catch (err) {
      console.warn('Native stats calculation failed, falling back to local fallback:', err);
    }
  }

  // Pure TypeScript fallback for unit tests and browser
  const plain = content.replace(/<[^>]*>/g, ' ');
  const words = plain.trim() ? plain.trim().split(/\s+/).filter(Boolean) : [];
  const chars = plain.length;
  const charsNoSpaces = plain.replace(/\s/g, '').length;
  const paragraphs = content.split(/<\/p>|<\/h[1-6]>/gi).length - 1;

  return {
    words: words.length,
    characters: chars,
    characters_no_spaces: charsNoSpaces,
    paragraphs: Math.max(paragraphs, words.length > 0 ? 1 : 0),
    reading_time_minutes: Math.max(1, Math.ceil(words.length / 220)),
    speaking_time_minutes: Math.max(1, Math.ceil(words.length / 130)),
  };
};

export const invokeSearchDocument = async (
  content: string,
  query: string,
  matchCase = false,
  wholeWord = false,
  useRegex = false
): Promise<SearchResult> => {
  if (isTauri()) {
    try {
      return await invoke<SearchResult>('search_document', {
        content,
        query,
        matchCase,
        wholeWord,
        useRegex,
      });
    } catch (err) {
      console.warn('Native search failed, falling back to local fallback:', err);
    }
  }

  // TypeScript fallback
  if (!query) return { total_matches: 0, matches: [] };
  const flags = matchCase ? 'g' : 'gi';
  const pattern = useRegex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(wholeWord ? `\\b${pattern}\\b` : pattern, flags);

  const matches: SearchMatch[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    const start = match.index;
    const end = match.index + match[0].length;
    const snippet = content.slice(Math.max(0, start - 20), Math.min(content.length, end + 20));
    matches.push({ start, end, snippet });
  }

  return {
    total_matches: matches.length,
    matches,
  };
};

export const invokeReplaceDocument = async (
  content: string,
  search: string,
  replace: string,
  matchCase = false,
  wholeWord = false,
  useRegex = false,
  replaceAll = true
): Promise<ReplaceResult> => {
  if (isTauri()) {
    try {
      return await invoke<ReplaceResult>('replace_document_text', {
        content,
        search,
        replace,
        matchCase,
        wholeWord,
        useRegex,
        replaceAll,
      });
    } catch (err) {
      console.warn('Native replace failed, falling back to local fallback:', err);
    }
  }

  // TypeScript fallback
  if (!search) return { replacements_count: 0, new_content: content };
  const flags = matchCase ? (replaceAll ? 'g' : '') : (replaceAll ? 'gi' : 'i');
  const pattern = useRegex ? search : search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(wholeWord ? `\\b${pattern}\\b` : pattern, flags);

  let count = 0;
  const newContent = content.replace(regex, (m) => {
    count++;
    return replace;
  });

  return {
    replacements_count: count,
    new_content: newContent,
  };
};

export const invokeExportDocx = async (
  content: string,
  title = 'Document',
  pageSetup?: PageSetup
): Promise<Uint8Array> => {
  if (isTauri()) {
    try {
      const bytes = await invoke<number[]>('export_docx', {
        content,
        title,
        paperSize: pageSetup?.paperSize || 'a4',
        orientation: pageSetup?.orientation || 'portrait',
        marginTopPt: pageSetup?.margins ? pageSetup.margins.top * 0.75 : 72,
        marginBottomPt: pageSetup?.margins ? pageSetup.margins.bottom * 0.75 : 72,
        marginLeftPt: pageSetup?.margins ? pageSetup.margins.left * 0.75 : 72,
        marginRightPt: pageSetup?.margins ? pageSetup.margins.right * 0.75 : 72,
      });
      return new Uint8Array(bytes);
    } catch (err) {
      console.warn('Native DOCX export failed, fallback to html blob:', err);
    }
  }
  return new TextEncoder().encode(content);
};

export const invokeImportDocx = async (bytes: Uint8Array): Promise<string> => {
  if (isTauri()) {
    try {
      return await invoke<string>('import_docx', { bytes: Array.from(bytes) });
    } catch (err) {
      console.warn('Native DOCX import failed, fallback to text decoder:', err);
    }
  }
  return new TextDecoder().decode(bytes);
};

export interface PageBoundary {
  page_number: number;
  start_offset: number;
  end_offset: number;
}

export interface PaginationResult {
  total_pages: number;
  page_height_pt: number;
  page_width_pt: number;
  usable_height_pt: number;
  pages: PageBoundary[];
}

export const invokePaginateDocument = async (
  content: string,
  paperSize = 'a4',
  orientation = 'portrait',
  marginTopPt = 72,
  marginBottomPt = 72,
  marginLeftPt = 72,
  marginRightPt = 72
): Promise<PaginationResult> => {
  if (isTauri()) {
    try {
      return await invoke<PaginationResult>('paginate_document', {
        content,
        paperSize,
        orientation,
        marginTopPt,
        marginBottomPt,
        marginLeftPt,
        marginRightPt,
      });
    } catch (err) {
      console.warn('Native pagination failed, fallback to estimated pages:', err);
    }
  }

  // TypeScript estimation fallback
  const plainText = content.replace(/<[^>]*>/g, ' ');
  const words = plainText.trim() ? plainText.trim().split(/\s+/).filter(Boolean) : [];
  const wordsPerPage = orientation === 'landscape' ? 380 : 500;
  const pageBreaks = (content.match(/data-type=["']page-break["']|<hr[^>]*class=["'][^"']*page-break|<w:br[^>]*w:type=["']page["']/gi) || []).length;
  const estimatedPages = Math.max(1 + pageBreaks, Math.ceil(words.length / wordsPerPage));

  return {
    total_pages: estimatedPages,
    page_height_pt: orientation === 'landscape' ? 595.28 : 841.89,
    page_width_pt: orientation === 'landscape' ? 841.89 : 595.28,
    usable_height_pt: 697.89,
    pages: [{ page_number: 1, start_offset: 0, end_offset: content.length }],
  };
};

export interface SpellcheckIssue {
  word: string;
  start: number;
  end: number;
  suggestions: string[];
}

export const invokeCheckSpelling = async (text: string): Promise<SpellcheckIssue[]> => {
  if (isTauri()) {
    try {
      return await invoke<SpellcheckIssue[]>('check_document_spelling', { text });
    } catch (err) {
      console.warn('Native spellcheck failed, fallback to local lookup:', err);
    }
  }

  // TypeScript basic fallback
  const commonErrors: Record<string, string[]> = {
    teh: ['the'],
    wrld: ['world'],
    adress: ['address'],
    seperate: ['separate'],
    recieved: ['received'],
  };

  const issues: SpellcheckIssue[] = [];
  const words = text.split(/\b/);
  let offset = 0;
  for (const w of words) {
    const lower = w.toLowerCase();
    if (commonErrors[lower]) {
      issues.push({
        word: w,
        start: offset,
        end: offset + w.length,
        suggestions: commonErrors[lower],
      });
    }
    offset += w.length;
  }

  return issues;
};

export interface GradientStop {
  offset: number; // 0.0 - 1.0
  color: string;
}

export interface GradientConfig {
  gradient_type: 'linear' | 'radial';
  angle_deg: number;
  stops: GradientStop[];
}

export interface ImageFilterConfig {
  brightness: number; // 100 default
  contrast: number; // 100 default
  grayscale: number; // 0 default
  sepia: number; // 0 default
  blur_px: number; // 0 default
  opacity: number; // 100 default
}

export interface ShapeGraphicsInput {
  shape_id: string;
  fill_type: 'solid' | 'gradient' | 'picture' | 'none';
  fill_color?: string;
  gradient?: GradientConfig;
  image_url?: string;
  stroke_color: string;
  stroke_width: number;
  stroke_style: 'solid' | 'dashed' | 'dotted';
  shadow: boolean;
  opacity: number;
  fast_wireframe?: boolean;
}

export interface ShapeGraphicsResult {
  svg_defs: string;
  fill_attribute: string;
  stroke_dasharray: string;
  filter_style: string;
  css_fill: string;
}

const blobUrlCache = new Map<string, string>();
export const getBlobUrlForDataUrl = (dataUrl: string): string => {
  if (!dataUrl || !dataUrl.startsWith('data:image/') || typeof window === 'undefined' || !window.URL) {
    return dataUrl;
  }
  if (blobUrlCache.has(dataUrl)) {
    return blobUrlCache.get(dataUrl)!;
  }
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return dataUrl;
    const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    const blob = new Blob([u8arr], { type: mime });
    const blobUrl = URL.createObjectURL(blob);
    blobUrlCache.set(dataUrl, blobUrl);
    return blobUrl;
  } catch {
    return dataUrl;
  }
};

export const angleToSvgCoords = (angleDeg: number): [number, number, number, number] => {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);
  const x1 = Math.max(0, Math.min(100, 50 - dx * 50));
  const y1 = Math.max(0, Math.min(100, 50 - dy * 50));
  const x2 = Math.max(0, Math.min(100, 50 + dx * 50));
  const y2 = Math.max(0, Math.min(100, 50 + dy * 50));
  return [Number(x1.toFixed(1)), Number(y1.toFixed(1)), Number(x2.toFixed(1)), Number(y2.toFixed(1))];
};

export const invokeComputeShapeGraphics = async (
  input: ShapeGraphicsInput
): Promise<ShapeGraphicsResult> => {
  if (input.fast_wireframe) {
    return {
      svg_defs: '',
      fill_attribute: 'rgba(24, 90, 189, 0.08)',
      stroke_dasharray: '4,3',
      filter_style: '',
      css_fill: 'rgba(24, 90, 189, 0.08)',
    };
  }

  if (isTauri()) {
    try {
      return await invoke<ShapeGraphicsResult>('compute_shape_graphics', { input });
    } catch (err) {
      console.warn('Native shape graphics failed, fallback to TS renderer:', err);
    }
  }

  // TypeScript fallback
  const shapeId = input.shape_id.trim() || 'lx-shape-fill';
  let svgDefs = '';
  let fillAttribute = input.fill_color || '#eaf2fc';
  let cssFill = input.fill_color || '#eaf2fc';

  if (input.fill_type === 'gradient') {
    const gradId = `grad-${shapeId}`;
    const grad = input.gradient || {
      gradient_type: 'linear',
      angle_deg: 90,
      stops: [
        { offset: 0, color: '#3b82f6' },
        { offset: 1, color: '#1d4ed8' },
      ],
    };

    if (grad.gradient_type === 'radial') {
      const stopsXml = grad.stops
        .map((s) => `<stop offset="${(s.offset * 100).toFixed(1)}%" stop-color="${s.color}" />`)
        .join('');
      svgDefs = `<radialGradient id="${gradId}" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">${stopsXml}</radialGradient>`;
    } else {
      const [x1, y1, x2, y2] = angleToSvgCoords(grad.angle_deg);
      const stopsXml = grad.stops
        .map((s) => `<stop offset="${(s.offset * 100).toFixed(1)}%" stop-color="${s.color}" />`)
        .join('');
      svgDefs = `<linearGradient id="${gradId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${stopsXml}</linearGradient>`;
    }
    fillAttribute = `url(#${gradId})`;
    const stopStrs = grad.stops.map((s) => `${s.color} ${(s.offset * 100).toFixed(0)}%`).join(', ');
    cssFill = `linear-gradient(${grad.angle_deg}deg, ${stopStrs})`;
  } else if (input.fill_type === 'picture') {
    const patternId = `pat-${shapeId}`;
    const imgUrl = input.image_url || '';
    svgDefs = `<pattern id="${patternId}" patternUnits="userSpaceOnUse" width="100%" height="100%" viewBox="0 0 100 100"><image href="${imgUrl}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" /></pattern>`;
    fillAttribute = `url(#${patternId})`;
    cssFill = `url('${imgUrl}') center/cover no-repeat`;
  } else if (input.fill_type === 'none') {
    fillAttribute = 'transparent';
    cssFill = 'transparent';
  }

  let strokeDasharray = 'none';
  if (input.stroke_style === 'dashed') {
    const dash = Math.max(4, input.stroke_width * 3);
    const gap = Math.max(3, input.stroke_width * 2);
    strokeDasharray = `${dash},${gap}`;
  } else if (input.stroke_style === 'dotted') {
    const dot = Math.max(1.5, input.stroke_width);
    const gap = Math.max(3, input.stroke_width * 2);
    strokeDasharray = `${dot},${gap}`;
  }

  let filterStyle = '';
  if (input.shadow) {
    filterStyle += 'drop-shadow(2px 4px 6px rgba(0, 0, 0, 0.25)) ';
  }
  if (Math.abs(input.opacity - 100) > 0.01 && input.opacity < 100) {
    filterStyle += `opacity(${(input.opacity / 100).toFixed(2)}) `;
  }

  return {
    svg_defs: svgDefs,
    fill_attribute: fillAttribute,
    stroke_dasharray: strokeDasharray,
    filter_style: filterStyle.trim(),
    css_fill: cssFill,
  };
};

export const invokeComputeImageFilters = async (config: ImageFilterConfig): Promise<string> => {
  if (isTauri()) {
    try {
      return await invoke<string>('compute_image_filters', { config });
    } catch (err) {
      console.warn('Native image filter calculation failed, fallback to TS generator:', err);
    }
  }

  const filters: string[] = [];
  if (Math.abs(config.brightness - 100) > 0.1) filters.push(`brightness(${config.brightness.toFixed(0)}%)`);
  if (Math.abs(config.contrast - 100) > 0.1) filters.push(`contrast(${config.contrast.toFixed(0)}%)`);
  if (config.grayscale > 0.1) filters.push(`grayscale(${config.grayscale.toFixed(0)}%)`);
  if (config.sepia > 0.1) filters.push(`sepia(${config.sepia.toFixed(0)}%)`);
  if (config.blur_px > 0.05) filters.push(`blur(${config.blur_px.toFixed(1)}px)`);
  if (Math.abs(config.opacity - 100) > 0.1 && config.opacity < 100) {
    filters.push(`opacity(${config.opacity.toFixed(0)}%)`);
  }

  return filters.length === 0 ? 'none' : filters.join(' ');
};

export interface SystemLocations {
  home: string;
  desktop: string;
  documents: string;
  downloads: string;
  current_dir: string;
  root: string;
}

export interface FsEntry {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
  modified_ms: number;
  extension: string;
  is_supported_document: boolean;
}

export interface DirectoryListing {
  current_path: string;
  parent_path?: string | null;
  entries: FsEntry[];
}

export interface ReadDocumentResult {
  content: string;
  title: string;
  path: string;
  is_docx: boolean;
}

export const invokeGetSystemLocations = async (): Promise<SystemLocations> => {
  if (isTauri()) {
    try {
      return await invoke<SystemLocations>('get_system_locations');
    } catch (err) {
      console.warn('Native get_system_locations failed, using fallback:', err);
    }
  }

  return {
    home: '/home/user',
    desktop: '/home/user/Desktop',
    documents: '/home/user/Documents',
    downloads: '/home/user/Downloads',
    current_dir: '/home/user/Documents',
    root: '/',
  };
};

export const invokeListDirectory = async (path: string): Promise<DirectoryListing> => {
  if (isTauri()) {
    try {
      return await invoke<DirectoryListing>('list_directory', { path });
    } catch (err) {
      console.warn('Native list_directory failed:', err);
      throw err;
    }
  }

  // Browser/unit test simulated filesystem
  const sampleEntries: FsEntry[] = [
    {
      name: 'Work',
      path: `${path}/Work`.replace('//', '/'),
      is_dir: true,
      size: 4096,
      modified_ms: Date.now() - 3600000,
      extension: '',
      is_supported_document: false,
    },
    {
      name: 'Templates',
      path: `${path}/Templates`.replace('//', '/'),
      is_dir: true,
      size: 4096,
      modified_ms: Date.now() - 7200000,
      extension: '',
      is_supported_document: false,
    },
    {
      name: 'Annual Report 2026.docx',
      path: `${path}/Annual Report 2026.docx`.replace('//', '/'),
      is_dir: false,
      size: 42100,
      modified_ms: Date.now() - 1800000,
      extension: 'docx',
      is_supported_document: true,
    },
    {
      name: 'Project Roadmap.osdoc',
      path: `${path}/Project Roadmap.osdoc`.replace('//', '/'),
      is_dir: false,
      size: 15400,
      modified_ms: Date.now() - 900000,
      extension: 'osdoc',
      is_supported_document: true,
    },
    {
      name: 'Meeting Notes.txt',
      path: `${path}/Meeting Notes.txt`.replace('//', '/'),
      is_dir: false,
      size: 3200,
      modified_ms: Date.now() - 450000,
      extension: 'txt',
      is_supported_document: true,
    },
  ];

  const parent = path === '/' ? null : path.substring(0, path.lastIndexOf('/')) || '/';
  return {
    current_path: path,
    parent_path: parent,
    entries: sampleEntries,
  };
};

export const invokeReadDocumentFileNative = async (path: string): Promise<ReadDocumentResult> => {
  if (isTauri()) {
    return await invoke<ReadDocumentResult>('read_document_file_native', { path });
  }

  const name = path.split(/[\\/]/).pop() || 'Document';
  const stem = name.replace(/\.[^/.]+$/, '');
  return {
    content: `<h1>${stem}</h1><p>Simulated document content loaded from ${path}.</p>`,
    title: stem,
    path,
    is_docx: path.toLowerCase().endsWith('.docx'),
  };
};

export const invokeSaveDocumentFileNative = async (
  path: string,
  content: string,
  title: string,
  pageSetup?: PageSetup
): Promise<string> => {
  if (isTauri()) {
    return await invoke<string>('save_document_file_native', {
      path,
      content,
      title,
      paperSize: pageSetup?.paperSize,
      orientation: pageSetup?.orientation,
      marginTopPt: pageSetup?.margins ? pageSetup.margins.top * 0.75 : undefined,
      marginBottomPt: pageSetup?.margins ? pageSetup.margins.bottom * 0.75 : undefined,
      marginLeftPt: pageSetup?.margins ? pageSetup.margins.left * 0.75 : undefined,
      marginRightPt: pageSetup?.margins ? pageSetup.margins.right * 0.75 : undefined,
    });
  }

  return path;
};
