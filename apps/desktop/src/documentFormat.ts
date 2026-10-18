import type { PageSetup, HeaderFooterConfig } from './types';
export type { HeaderFooterConfig };

export interface NativeDocument {
  version: 1;
  title: string;
  pageSetup: PageSetup;
  content: string;
  savedAt: string;
}

const fileName = (path: string) => path.split(/[\\/]/).pop() || path;
const withoutExtension = (name: string) => name.replace(/\.[^/.]+$/, '');
const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const defaultHeaderFooter = (): HeaderFooterConfig => ({
  headerLeft: '',
  headerCenter: '',
  headerRight: '',
  footerLeft: '',
  footerCenter: '',
  footerRight: '',
  showPageNumber: true,
  pageNumberFormat: 'number',
  pageNumberPosition: 'bottom-right',
  differentFirstPage: false,
  headerDistance: 36,
  footerDistance: 36,
});

export const defaultPageSetup = (): PageSetup => ({
  paperSize: 'a4',
  orientation: 'portrait',
  margins: { top: 96, bottom: 96, left: 96, right: 96 },
  headerFooter: defaultHeaderFooter(),
});

const pageSetupFromUnknown = (value: unknown): PageSetup => {
  if (value === undefined || value === null) return defaultPageSetup();
  if (!value || typeof value !== 'object') throw new Error('Document page setup is invalid.');
  const setup = value as Record<string, unknown>;
  const margins = setup.margins as Record<string, unknown> | undefined;
  if (!['a4', 'letter', 'legal'].includes(String(setup.paperSize)) ||
      !['portrait', 'landscape'].includes(String(setup.orientation)) ||
      !margins || typeof margins !== 'object' ||
      !['top', 'bottom', 'left', 'right'].every((side) => typeof margins[side] === 'number' && Number.isFinite(margins[side]) && Number(margins[side]) >= 0 && Number(margins[side]) <= 400)) {
    throw new Error('Document page setup is invalid.');
  }
  return {
    paperSize: setup.paperSize as PageSetup['paperSize'],
    orientation: setup.orientation as PageSetup['orientation'],
    margins: {
      top: Number(margins.top),
      bottom: Number(margins.bottom),
      left: Number(margins.left),
      right: Number(margins.right),
    },
    headerFooter: (setup.headerFooter && typeof setup.headerFooter === 'object')
      ? { ...defaultHeaderFooter(), ...(setup.headerFooter as HeaderFooterConfig) }
      : defaultHeaderFooter(),
  };
};

export const parseDocument = (raw: string, name: string): NativeDocument => {
  if (name.toLowerCase().endsWith('.txt')) {
    return { version: 1, title: withoutExtension(name), content: `<p>${escapeHtml(raw).replaceAll('\n', '<br>')}</p>`, pageSetup: defaultPageSetup(), savedAt: new Date().toISOString() };
  }
  if (name.toLowerCase().endsWith('.html') || name.toLowerCase().endsWith('.htm')) {
    return { version: 1, title: withoutExtension(name), content: raw, pageSetup: defaultPageSetup(), savedAt: new Date().toISOString() };
  }
  if (name.toLowerCase().endsWith('.md')) {
    const lines = raw.split('\n');
    const htmlParts: string[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith('# ')) {
        htmlParts.push(`<h1>${escapeHtml(trimmed.slice(2))}</h1>`);
      } else if (trimmed.startsWith('## ')) {
        htmlParts.push(`<h2>${escapeHtml(trimmed.slice(3))}</h2>`);
      } else if (trimmed.startsWith('### ')) {
        htmlParts.push(`<h3>${escapeHtml(trimmed.slice(4))}</h3>`);
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        htmlParts.push(`<ul><li>${escapeHtml(trimmed.slice(2))}</li></ul>`);
      } else {
        htmlParts.push(`<p>${escapeHtml(trimmed)}</p>`);
      }
    }
    const html = htmlParts.join('\n') || '<p></p>';
    return { version: 1, title: withoutExtension(name), content: html, pageSetup: defaultPageSetup(), savedAt: new Date().toISOString() };
  }
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error('This file is not valid JSON.'); }
  if (!parsed || typeof parsed !== 'object' || !('content' in parsed) || typeof parsed.content !== 'string') {
    throw new Error('This file is not a valid LxOffice document.');
  }
  const data = parsed as Partial<NativeDocument>;
  if (data.version !== undefined && data.version !== 1) throw new Error('This document uses an unsupported format version.');
  return {
    version: 1,
    title: typeof data.title === 'string' && data.title.trim() ? data.title : withoutExtension(name),
    content: data.content as string,
    pageSetup: pageSetupFromUnknown(data.pageSetup),
    savedAt: typeof data.savedAt === 'string' && !Number.isNaN(Date.parse(data.savedAt)) ? data.savedAt : new Date().toISOString(),
  };
};

export const serializeDocument = (documentData: NativeDocument) => JSON.stringify(documentData, null, 2);
export const titleFromPath = (path: string) => withoutExtension(fileName(path));
export const fileNameFromPath = fileName;
