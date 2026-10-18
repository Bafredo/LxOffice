import type { Editor } from '@tiptap/react';
import { invokeDocumentStats } from './commands/engineBridge';

export interface DocumentStatisticsResult {
  wordCount: number;
  characterCount: number;
  characterCountNoSpaces: number;
  paragraphCount: number;
  readingTimeMinutes?: number;
  speakingTimeMinutes?: number;
}

export const documentStatistics = (editor: Editor): DocumentStatisticsResult => {
  const text = editor.getText();
  let paragraphCount = 0;
  editor.state.doc.descendants((node) => {
    if (node.type.name === 'paragraph' || node.type.name === 'heading') paragraphCount += 1;
  });
  return {
    wordCount: text.trim() ? text.trim().split(/\s+/).length : 0,
    characterCount: text.length,
    characterCountNoSpaces: text.replace(/\s/g, '').length,
    paragraphCount,
  };
};

export const documentStatisticsAsync = async (content: string): Promise<DocumentStatisticsResult> => {
  const stats = await invokeDocumentStats(content);
  return {
    wordCount: stats.words,
    characterCount: stats.characters,
    characterCountNoSpaces: stats.characters_no_spaces,
    paragraphCount: stats.paragraphs,
    readingTimeMinutes: stats.reading_time_minutes,
    speakingTimeMinutes: stats.speaking_time_minutes,
  };
};
