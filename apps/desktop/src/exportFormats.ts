import type { PageSetup } from './types';
import { invokeExportDocx } from './commands/engineBridge';
import { serializeDocument, type NativeDocument } from './documentFormat';
import { isTauri } from './documentFiles';
import {
  ExportFormatType,
  ExportFormatOption,
  exportFormatList,
  htmlToMarkdown,
  htmlToPlainText,
  createStandaloneHtml,
} from './formatConverters';

export type { ExportFormatType, ExportFormatOption };
export { exportFormatList, htmlToMarkdown, htmlToPlainText, createStandaloneHtml };

/**
 * Executes file export for any chosen format
 */
export const executeExportFormat = async (
  format: ExportFormatType,
  title: string,
  content: string,
  pageSetup: PageSetup
): Promise<boolean> => {
  const safeTitle = (title || 'Document').replace(/[\\/:*?"<>|]/g, '_');

  if (format === 'docx') {
    if (isTauri()) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const path = await save({
        defaultPath: `${safeTitle}.docx`,
        filters: [{ name: 'Microsoft Word Document (*.docx)', extensions: ['docx'] }],
      });
      if (!path) return false;
      try {
        const { invokeSaveDocumentFileNative } = await import('./commands/engineBridge');
        await invokeSaveDocumentFileNative(path, content, safeTitle, pageSetup);
        return true;
      } catch (nativeErr) {
        console.warn('Native export failed, fallback to plugin-fs:', nativeErr);
        const { writeFile } = await import('@tauri-apps/plugin-fs');
        const docxBytes = await invokeExportDocx(content, safeTitle, pageSetup);
        await writeFile(path, docxBytes);
        return true;
      }
    }
    // Web download fallback
    const docxBytes = await invokeExportDocx(content, safeTitle, pageSetup);
    const blob = new Blob([docxBytes as BlobPart], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    downloadBlob(blob, `${safeTitle}.docx`);
    return true;
  }

  if (format === 'pdf') {
    // Print dialog formatted for PDF save
    window.print();
    return true;
  }

  if (format === 'markdown') {
    const md = htmlToMarkdown(content);
    if (isTauri()) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const path = await save({
        defaultPath: `${safeTitle}.md`,
        filters: [{ name: 'Markdown Document (*.md)', extensions: ['md'] }],
      });
      if (!path) return false;
      try {
        const { invokeSaveDocumentFileNative } = await import('./commands/engineBridge');
        await invokeSaveDocumentFileNative(path, md, safeTitle, pageSetup);
        return true;
      } catch {
        const { writeTextFile } = await import('@tauri-apps/plugin-fs');
        await writeTextFile(path, md);
        return true;
      }
    }
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    downloadBlob(blob, `${safeTitle}.md`);
    return true;
  }

  if (format === 'json') {
    const docData: NativeDocument = {
      version: 1,
      title: safeTitle,
      pageSetup,
      content,
      savedAt: new Date().toISOString(),
    };
    const json = serializeDocument(docData);
    if (isTauri()) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const path = await save({
        defaultPath: `${safeTitle}.osdoc`,
        filters: [
          { name: 'LxOffice Document (*.osdoc)', extensions: ['osdoc'] },
          { name: 'JSON Document (*.json)', extensions: ['json'] },
        ],
      });
      if (!path) return false;
      try {
        const { invokeSaveDocumentFileNative } = await import('./commands/engineBridge');
        await invokeSaveDocumentFileNative(path, json, safeTitle, pageSetup);
        return true;
      } catch {
        const { writeTextFile } = await import('@tauri-apps/plugin-fs');
        await writeTextFile(path, json);
        return true;
      }
    }
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    downloadBlob(blob, `${safeTitle}.osdoc`);
    return true;
  }

  if (format === 'txt') {
    const plain = htmlToPlainText(content);
    if (isTauri()) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const path = await save({
        defaultPath: `${safeTitle}.txt`,
        filters: [{ name: 'Plain Text Document (*.txt)', extensions: ['txt'] }],
      });
      if (!path) return false;
      try {
        const { invokeSaveDocumentFileNative } = await import('./commands/engineBridge');
        await invokeSaveDocumentFileNative(path, plain, safeTitle, pageSetup);
        return true;
      } catch {
        const { writeTextFile } = await import('@tauri-apps/plugin-fs');
        await writeTextFile(path, plain);
        return true;
      }
    }
    const blob = new Blob([plain], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, `${safeTitle}.txt`);
    return true;
  }

  if (format === 'html') {
    const fullHtml = createStandaloneHtml(safeTitle, content, pageSetup);
    if (isTauri()) {
      const { save } = await import('@tauri-apps/plugin-dialog');
      const path = await save({
        defaultPath: `${safeTitle}.html`,
        filters: [{ name: 'HTML Document (*.html)', extensions: ['html', 'htm'] }],
      });
      if (!path) return false;
      try {
        const { invokeSaveDocumentFileNative } = await import('./commands/engineBridge');
        await invokeSaveDocumentFileNative(path, fullHtml, safeTitle, pageSetup);
        return true;
      } catch {
        const { writeTextFile } = await import('@tauri-apps/plugin-fs');
        await writeTextFile(path, fullHtml);
        return true;
      }
    }
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    downloadBlob(blob, `${safeTitle}.html`);
    return true;
  }

  return false;
};

const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
