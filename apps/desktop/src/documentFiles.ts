import { isTauri } from '@tauri-apps/api/core';
import { fileNameFromPath, NativeDocument, parseDocument, serializeDocument } from './documentFormat';

export interface OpenedDocument {
  document: NativeDocument;
  path?: string;
}

const chooseBrowserFile = () => new Promise<File | null>((resolve) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.osdoc,.json,.txt,.html,.htm';
  input.onchange = () => resolve(input.files?.[0] || null);
  input.oncancel = () => resolve(null);
  input.click();
});

export const openDocumentFile = async (): Promise<OpenedDocument | null> => {
  if (isTauri()) {
    const { open } = await import('@tauri-apps/plugin-dialog');
    const { readTextFile } = await import('@tauri-apps/plugin-fs');
    const path = await open({ multiple: false, directory: false, filters: [{ name: 'LxOffice and text documents', extensions: ['osdoc', 'json', 'txt', 'html', 'htm'] }] });
    if (!path || Array.isArray(path)) return null;
    return { path, document: parseDocument(await readTextFile(path), fileNameFromPath(path)) };
  }
  const file = await chooseBrowserFile();
  if (!file) return null;
  return { document: parseDocument(await file.text(), file.name) };
};

export const saveDocumentFile = async (documentData: NativeDocument, currentPath?: string, saveAs = false): Promise<string | null> => {
  const payload = serializeDocument(documentData);
  if (isTauri()) {
    const { save } = await import('@tauri-apps/plugin-dialog');
    const { writeTextFile } = await import('@tauri-apps/plugin-fs');
    const path = !saveAs && currentPath ? currentPath : await save({
      defaultPath: `${documentData.title || 'Document'}.osdoc`,
      filters: [{ name: 'LxOffice Document', extensions: ['osdoc'] }],
    });
    if (!path) return null;
    await writeTextFile(path, payload);
    return path;
  }

  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = `${documentData.title || 'Document'}.osdoc`;
    link.click();
    return link.download;
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};

