import React, { useRef } from 'react';
import { EditorContent, Editor } from '@tiptap/react';
import { PageSetup, ViewMode } from '../../types';
import { pageDimensions } from '../../pageGeometry';

interface DocumentCanvasProps {
  editor: Editor | null;
  pageSetup: PageSetup;
  viewMode: ViewMode;
  zoom: number;
}

export const DocumentCanvas: React.FC<DocumentCanvasProps> = ({
  editor,
  pageSetup,
  viewMode,
  zoom,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { width: baseWidth, height: baseHeight } = pageDimensions(pageSetup);

  if (viewMode === 'web') {
    return (
      <div className="app-canvas flex-1 bg-white overflow-y-auto p-12 select-text">
        <div className="max-w-4xl mx-auto">
          <EditorContent editor={editor} />
        </div>
      </div>
    );
  }

  if (viewMode === 'read') {
    return <div className="app-canvas flex-1 overflow-y-auto bg-[#e9edf2] py-8 px-6 select-text">
      <div className="mx-auto max-w-[820px] min-h-full bg-white shadow-sm rounded px-12 py-14 text-[17px] leading-relaxed">
        <EditorContent editor={editor} />
      </div>
    </div>;
  }

  return (
    <div
      ref={containerRef}
      className="app-canvas flex-1 bg-[#f3f2f1] overflow-auto flex justify-center py-8 px-4 select-text relative"
      onClick={(e) => {
        // If clicking in the gray area, focus editor at end
        if (e.target === containerRef.current && editor) {
          editor.commands.focus('end');
        }
      }}
    >
      {/* Zoom transform container */}
      <div
        style={{
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top center',
          transition: 'transform 0.15s ease-out',
        }}
        className="pb-16"
      >
        {/* A4 Paper Sheet */}
        <div
          style={{
            width: `${baseWidth}px`,
            minHeight: `${baseHeight}px`,
            paddingTop: `${pageSetup.margins.top}px`,
            paddingBottom: `${pageSetup.margins.bottom}px`,
            paddingLeft: `${pageSetup.margins.left}px`,
            paddingRight: `${pageSetup.margins.right}px`,
          }}
          className="bg-white word-page border border-[#d4d4d4] rounded-[1px] relative text-[#242424] cursor-text transition-all"
        >
          {/* Subtle Word Header Indicator */}
          <div
            style={{
              top: `${Math.max(12, pageSetup.margins.top - 28)}px`,
              left: `${pageSetup.margins.left}px`,
              right: `${pageSetup.margins.right}px`,
            }}
            className="absolute text-[10px] text-slate-300 hover:text-slate-500 transition-colors flex justify-between select-none cursor-pointer border-b border-dashed border-slate-200 pb-0.5"
            title="Double click to edit Header"
          >
            <span>Header</span>
            <span>LxOffice Document</span>
          </div>

          {/* Core TipTap / ProseMirror Content */}
          <div className="min-h-[900px] outline-none">
            <EditorContent editor={editor} />
          </div>

          {/* Subtle Word Footer Indicator */}
          <div
            style={{
              bottom: `${Math.max(12, pageSetup.margins.bottom - 28)}px`,
              left: `${pageSetup.margins.left}px`,
              right: `${pageSetup.margins.right}px`,
            }}
            className="absolute text-[10px] text-slate-300 hover:text-slate-500 transition-colors flex justify-between select-none cursor-pointer border-t border-dashed border-slate-200 pt-0.5"
            title="Double click to edit Footer"
          >
            <span>Footer</span>
            <span>Page 1</span>
          </div>
        </div>
      </div>
    </div>
  );
};
