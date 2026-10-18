import { isTauri } from '@tauri-apps/api/core';
export { isTauri };
import { defaultPageSetup, defaultHeaderFooter, fileNameFromPath, parseDocument, serializeDocument, titleFromPath, type NativeDocument } from './documentFormat';
import { invokeExportDocx, invokeImportDocx } from './commands/engineBridge';

export interface OpenedDocument {
  document: NativeDocument;
  path?: string;
}

const chooseBrowserFile = () => new Promise<File | null>((resolve) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.docx,.osdoc,.json,.txt,.html,.htm';
  input.onchange = () => resolve(input.files?.[0] || null);
  input.oncancel = () => resolve(null);
  input.click();
});

const extractPageSetupFromHtml = (htmlContent: string) => {
  const setupMatch = htmlContent.match(/<div data-page-setup='([^']+)'/);
  if (setupMatch) {
    try {
      const parsed = JSON.parse(setupMatch[1]);
      return {
        paperSize: parsed.paperSize || 'a4',
        orientation: parsed.orientation || 'portrait',
        margins: parsed.margins || defaultPageSetup().margins,
        headerFooter: parsed.headerFooter || defaultHeaderFooter(),
      };
    } catch {}
  }
  return defaultPageSetup();
};

export const openDocumentFile = async (): Promise<OpenedDocument | null> => {
  if (isTauri()) {
    const { open } = await import('@tauri-apps/plugin-dialog');
    const { readTextFile, readFile } = await import('@tauri-apps/plugin-fs');
    const path = await open({
      multiple: false,
      directory: false,
      filters: [
        { name: 'Word Documents & All Formats', extensions: ['docx', 'osdoc', 'json', 'txt', 'html', 'htm'] },
        { name: 'Microsoft Word Document (*.docx)', extensions: ['docx'] },
        { name: 'LxOffice Document (*.osdoc)', extensions: ['osdoc'] },
      ],
    });
    if (!path || Array.isArray(path)) return null;

    if (path.toLowerCase().endsWith('.docx')) {
      const bytes = await readFile(path);
      const htmlContent = await invokeImportDocx(bytes);
      const doc: NativeDocument = {
        version: 1,
        title: titleFromPath(path),
        content: htmlContent,
        pageSetup: extractPageSetupFromHtml(htmlContent),
        savedAt: new Date().toISOString(),
      };
      return { path, document: doc };
    }

    return { path, document: parseDocument(await readTextFile(path), fileNameFromPath(path)) };
  }

  const file = await chooseBrowserFile();
  if (!file) return null;

  if (file.name.toLowerCase().endsWith('.docx')) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const htmlContent = await invokeImportDocx(bytes);
    const doc: NativeDocument = {
      version: 1,
      title: titleFromPath(file.name),
      content: htmlContent,
      pageSetup: extractPageSetupFromHtml(htmlContent),
      savedAt: new Date().toISOString(),
    };
    return { document: doc };
  }

  return { document: parseDocument(await file.text(), file.name) };
};

export const openDocumentFromPath = async (path: string): Promise<OpenedDocument | null> => {
  if (isTauri()) {
    try {
      const { invokeReadDocumentFileNative } = await import('./commands/engineBridge');
      const res = await invokeReadDocumentFileNative(path);
      if (res.is_docx) {
        const doc: NativeDocument = {
          version: 1,
          title: res.title || titleFromPath(path),
          content: res.content,
          pageSetup: extractPageSetupFromHtml(res.content),
          savedAt: new Date().toISOString(),
        };
        return { path, document: doc };
      }
      return { path, document: parseDocument(res.content, fileNameFromPath(path)) };
    } catch (nativeErr) {
      console.warn('Native read failed, attempting fs plugin fallback:', nativeErr);
      const { readTextFile, readFile } = await import('@tauri-apps/plugin-fs');
      if (path.toLowerCase().endsWith('.docx')) {
        const bytes = await readFile(path);
        const htmlContent = await invokeImportDocx(bytes);
        const doc: NativeDocument = {
          version: 1,
          title: titleFromPath(path),
          content: htmlContent,
          pageSetup: extractPageSetupFromHtml(htmlContent),
          savedAt: new Date().toISOString(),
        };
        return { path, document: doc };
      }
      return { path, document: parseDocument(await readTextFile(path), fileNameFromPath(path)) };
    }
  }
  return null;
};

export const saveDocumentFile = async (
  documentData: NativeDocument,
  currentPath?: string,
  saveAs = false
): Promise<string | null> => {
  if (isTauri()) {
    const { save } = await import('@tauri-apps/plugin-dialog');
    const path = !saveAs && currentPath ? currentPath : await save({
      defaultPath: `${documentData.title || 'Document'}.docx`,
      filters: [
        { name: 'Microsoft Word Document (*.docx)', extensions: ['docx'] },
        { name: 'LxOffice Document (*.osdoc)', extensions: ['osdoc'] },
        { name: 'JSON Document (*.json)', extensions: ['json'] },
        { name: 'Plain Text Document (*.txt)', extensions: ['txt'] },
      ],
    });
    if (!path) return null;

    try {
      const { invokeSaveDocumentFileNative } = await import('./commands/engineBridge');
      await invokeSaveDocumentFileNative(
        path,
        path.toLowerCase().endsWith('.osdoc') || path.toLowerCase().endsWith('.json')
          ? serializeDocument(documentData)
          : documentData.content,
        documentData.title,
        documentData.pageSetup
      );
      return path;
    } catch (nativeErr) {
      console.warn('Native save failed, attempting plugin-fs fallback:', nativeErr);
      const { writeTextFile, writeFile } = await import('@tauri-apps/plugin-fs');
      if (path.toLowerCase().endsWith('.docx')) {
        const docxBytes = await invokeExportDocx(documentData.content, documentData.title, documentData.pageSetup);
        await writeFile(path, docxBytes);
        return path;
      }
      const payload = serializeDocument(documentData);
      await writeTextFile(path, payload);
      return path;
    }
  }

  // Browser download fallback
  const downloadName = currentPath
    ? fileNameFromPath(currentPath)
    : `${documentData.title || 'Document'}.docx`;
  const lowerName = downloadName.toLowerCase();

  if (lowerName.endsWith('.osdoc') || lowerName.endsWith('.json')) {
    const payload = serializeDocument(documentData);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;
      link.click();
      return link.download;
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  if (lowerName.endsWith('.txt')) {
    const textContent = documentData.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;
      link.click();
      return link.download;
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  // Default format: Microsoft Word (.docx)
  const bytes = await invokeExportDocx(documentData.content, documentData.title, documentData.pageSetup);
  const blob = new Blob([bytes as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = downloadName.endsWith('.docx') ? downloadName : `${downloadName}.docx`;
    link.click();
    return link.download;
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
