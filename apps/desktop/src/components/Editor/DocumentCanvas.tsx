import React, { useRef, useState, useEffect } from 'react';
import { EditorContent, Editor } from '@tiptap/react';
import { PageSetup, ViewMode, HeaderFooterConfig } from '../../types';
import { pageDimensions } from '../../pageGeometry';
import { ShapeType, renderShapeSvg } from '../../extensions/ShapeExtension';
import { autoPageBreakPluginKey } from '../../extensions/AutoPageBreakPlugin';

interface DocumentCanvasProps {
  editor: Editor | null;
  pageSetup: PageSetup;
  viewMode: ViewMode;
  zoom: number;
  drawingShape?: ShapeType | null;
  onFinishDrawShape?: () => void;
  documentTitle?: string;
  isEditingHeaderFooter?: boolean;
  onStartEditHeaderFooter?: (section?: 'header' | 'footer') => void;
  onCloseHeaderFooter?: () => void;
  onUpdatePageSetup?: (updates: Partial<PageSetup>) => void;
}

export const DocumentCanvas: React.FC<DocumentCanvasProps> = ({
  editor,
  pageSetup,
  viewMode,
  zoom,
  drawingShape = null,
  onFinishDrawShape,
  documentTitle = '',
  isEditingHeaderFooter = false,
  onStartEditHeaderFooter,
  onCloseHeaderFooter,
  onUpdatePageSetup,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const [dragBox, setDragBox] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);

  const { width: baseWidth, height: baseHeight } = pageDimensions(pageSetup);

  // Cancel drawing with Escape key
  useEffect(() => {
    if (!drawingShape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDragBox(null);
        startPosRef.current = null;
        onFinishDrawShape?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawingShape, onFinishDrawShape]);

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
    return (
      <div className="app-canvas flex-1 overflow-y-auto bg-[#e9edf2] py-8 px-6 select-text">
        <div className="mx-auto max-w-[820px] min-h-full bg-white shadow-sm rounded px-12 py-14 text-[17px] leading-relaxed">
          <EditorContent editor={editor} />
        </div>
      </div>
    );
  }

  const handleDrawingMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!drawingShape || !pageRef.current) return;
    const rect = pageRef.current.getBoundingClientRect();
    const scale = zoom / 100;
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    startPosRef.current = { x, y };
    setDragBox({ x, y, w: 0, h: 0 });
  };

  const handleDrawingMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!startPosRef.current || !pageRef.current) return;
    const rect = pageRef.current.getBoundingClientRect();
    const scale = zoom / 100;
    const currentX = (e.clientX - rect.left) / scale;
    const currentY = (e.clientY - rect.top) / scale;

    const startX = startPosRef.current.x;
    const startY = startPosRef.current.y;

    const left = Math.min(startX, currentX);
    const top = Math.min(startY, currentY);
    const width = Math.abs(currentX - startX);
    const height = Math.abs(currentY - startY);

    setDragBox({ x: left, y: top, w: width, h: height });
  };

  const handleDrawingMouseUp = () => {
    if (!drawingShape || !editor) return;

    let finalWidth = 160;
    let finalHeight = 90;

    if (dragBox && dragBox.w >= 10 && dragBox.h >= 10) {
      finalWidth = Math.round(dragBox.w);
      finalHeight = Math.round(dragBox.h);
    }

    editor
      .chain()
      .focus()
      .insertShape({
        shapeType: drawingShape,
        width: finalWidth,
        height: finalHeight,
      })
      .run();

    setDragBox(null);
    startPosRef.current = null;
    onFinishDrawShape?.();
  };

  // Count manual and automatic page breaks to enforce full multi-page minHeight (e.g. A4 remaining A4)
  let pageBreakCount = 0;
  if (editor) {
    editor.state.doc.descendants((node) => {
      if (node.type.name === 'pageBreak') {
        pageBreakCount++;
      }
    });
  }
  const autoBreakCount = editor ? (autoPageBreakPluginKey.getState(editor.state)?.breakCount || 0) : 0;
  const totalBreaks = pageBreakCount + autoBreakCount;
  const totalSheetsMinHeight = (totalBreaks + 1) * baseHeight + totalBreaks * 36;

  const totalSheets = totalBreaks + 1;
  const hf = pageSetup.headerFooter || {};

  const updateHf = (updates: Partial<HeaderFooterConfig>) => {
    if (onUpdatePageSetup) {
      onUpdatePageSetup({
        headerFooter: {
          ...hf,
          ...updates,
        },
      });
    }
  };

  const formatPageNum = (pageNum: number) => {
    if (hf.showPageNumber === false) return '';
    const fmt = hf.pageNumberFormat || 'number';
    if (fmt === 'page_of_pages') return `Page ${pageNum} of ${totalSheets}`;
    return `${pageNum}`;
  };

  const headerLeftText = hf.headerLeft || '';
  const headerCenterText = hf.headerCenter || '';
  const headerRightText = hf.pageNumberPosition === 'top-right' ? formatPageNum(1) : (hf.headerRight || '');

  const footerLeftText = hf.footerLeft || '';
  const footerCenterText = hf.pageNumberPosition === 'bottom-center' ? formatPageNum(totalSheets) : (hf.footerCenter || '');
  const footerRightText = (hf.pageNumberPosition === undefined || hf.pageNumberPosition === 'bottom-right')
    ? formatPageNum(totalSheets)
    : (hf.footerRight || '');

  return (
    <div
      ref={containerRef}
      className="app-canvas flex-1 bg-[#f3f2f1] overflow-auto flex justify-center py-8 px-4 select-text relative"
      onClick={(e) => {
        // If clicking in the gray area, focus editor at end
        if (e.target === containerRef.current && editor && !drawingShape) {
          if (isEditingHeaderFooter) {
            onCloseHeaderFooter?.();
          } else {
            editor.commands.focus('end');
          }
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
        {/* Paper Sheet Container */}
        <div
          ref={pageRef}
          style={
            {
              width: `${baseWidth}px`,
              minHeight: `${totalSheetsMinHeight}px`,
              paddingTop: `${pageSetup.margins.top}px`,
              paddingBottom: `${pageSetup.margins.bottom}px`,
              paddingLeft: `${pageSetup.margins.left}px`,
              paddingRight: `${pageSetup.margins.right}px`,
              '--page-margin-left': `${pageSetup.margins.left}px`,
              '--page-margin-right': `${pageSetup.margins.right}px`,
              '--page-margin-top': `${pageSetup.margins.top}px`,
              '--page-margin-bottom': `${pageSetup.margins.bottom}px`,
              '--page-base-height': `${baseHeight}px`,
              '--page-usable-height': `${baseHeight - pageSetup.margins.top - pageSetup.margins.bottom}px`,
              '--page-header-text': `"${headerLeftText || headerCenterText || documentTitle || ''}"`,
              '--page-footer-text': `"${footerLeftText || ''}"`,
            } as React.CSSProperties
          }
          className="bg-white word-page border border-[#d4d4d4] rounded-[1px] relative text-[#242424] cursor-text transition-all"
        >
          {/* Header Area */}
          {isEditingHeaderFooter ? (
            <div
              style={{
                top: `${Math.max(8, hf.headerDistance ?? 36)}px`,
                left: `${pageSetup.margins.left}px`,
                right: `${pageSetup.margins.right}px`,
              }}
              className="absolute z-20 border-2 border-dashed border-[#185abd] bg-blue-50/40 rounded p-1.5 flex flex-col space-y-1 shadow-sm"
            >
              <div className="flex items-center justify-between text-[10px] text-[#185abd] font-bold uppercase tracking-wider border-b border-blue-200 pb-0.5 select-none">
                <span>Header — Section 1</span>
                <span className="text-[9px] text-slate-400 font-normal">Esc or click body to close</span>
              </div>
              <div className="flex items-center justify-between space-x-2">
                <input
                  type="text"
                  value={hf.headerLeft || ''}
                  placeholder="Header (Left)..."
                  onChange={(e) => updateHf({ headerLeft: e.target.value })}
                  className="text-xs bg-white/80 border border-slate-200 rounded px-2 py-0.5 w-1/3 focus:outline-none focus:ring-1 focus:ring-[#185abd] text-left font-normal text-slate-800"
                />
                <input
                  type="text"
                  value={hf.headerCenter || ''}
                  placeholder="Header (Center)..."
                  onChange={(e) => updateHf({ headerCenter: e.target.value })}
                  className="text-xs bg-white/80 border border-slate-200 rounded px-2 py-0.5 w-1/3 focus:outline-none focus:ring-1 focus:ring-[#185abd] text-center font-normal text-slate-800"
                />
                <input
                  type="text"
                  value={hf.headerRight || ''}
                  placeholder="Header (Right)..."
                  onChange={(e) => updateHf({ headerRight: e.target.value })}
                  className="text-xs bg-white/80 border border-slate-200 rounded px-2 py-0.5 w-1/3 focus:outline-none focus:ring-1 focus:ring-[#185abd] text-right font-normal text-slate-800"
                />
              </div>
            </div>
          ) : (
            <div
              style={{
                top: `${Math.max(8, hf.headerDistance ?? 36)}px`,
                left: `${pageSetup.margins.left}px`,
                right: `${pageSetup.margins.right}px`,
              }}
              onDoubleClick={() => onStartEditHeaderFooter?.('header')}
              className="absolute text-[10px] text-slate-400 hover:text-slate-600 transition-colors flex justify-between items-center select-none cursor-pointer border-b border-dashed border-slate-200 pb-0.5 group"
              title="Double-click to edit Header"
            >
              <span className="truncate max-w-[33%]">{headerLeftText || <span className="text-slate-300 group-hover:text-slate-400">Header</span>}</span>
              <span className="truncate max-w-[33%] text-center">{headerCenterText}</span>
              <span className="truncate max-w-[33%] text-right font-medium">{headerRightText || (documentTitle ? <span className="text-slate-300 group-hover:text-slate-400">{documentTitle}</span> : '')}</span>
            </div>
          )}

          {/* Core TipTap / ProseMirror Content */}
          <div
            onClick={() => {
              if (isEditingHeaderFooter) {
                onCloseHeaderFooter?.();
              }
            }}
            style={{
              minHeight: `${Math.max(200, baseHeight - pageSetup.margins.top - pageSetup.margins.bottom)}px`,
            }}
            className={`outline-none transition-opacity ${isEditingHeaderFooter ? 'opacity-60 cursor-default' : 'opacity-100'}`}
          >
            <EditorContent editor={editor} />
          </div>

          {/* Footer Area */}
          {isEditingHeaderFooter ? (
            <div
              style={{
                bottom: `${Math.max(8, hf.footerDistance ?? 36)}px`,
                left: `${pageSetup.margins.left}px`,
                right: `${pageSetup.margins.right}px`,
              }}
              className="absolute z-20 border-2 border-dashed border-[#185abd] bg-blue-50/40 rounded p-1.5 flex flex-col space-y-1 shadow-sm"
            >
              <div className="flex items-center justify-between text-[10px] text-[#185abd] font-bold uppercase tracking-wider border-b border-blue-200 pb-0.5 select-none">
                <span>Footer — Section 1</span>
                <span className="text-[9px] text-slate-400 font-normal">Esc or click body to close</span>
              </div>
              <div className="flex items-center justify-between space-x-2">
                <input
                  type="text"
                  value={hf.footerLeft || ''}
                  placeholder="Footer (Left)..."
                  onChange={(e) => updateHf({ footerLeft: e.target.value })}
                  className="text-xs bg-white/80 border border-slate-200 rounded px-2 py-0.5 w-1/3 focus:outline-none focus:ring-1 focus:ring-[#185abd] text-left font-normal text-slate-800"
                />
                <input
                  type="text"
                  value={hf.footerCenter || ''}
                  placeholder={hf.pageNumberPosition === 'bottom-center' ? formatPageNum(totalSheets) : "Footer (Center)..."}
                  onChange={(e) => updateHf({ footerCenter: e.target.value })}
                  className="text-xs bg-white/80 border border-slate-200 rounded px-2 py-0.5 w-1/3 focus:outline-none focus:ring-1 focus:ring-[#185abd] text-center font-normal text-slate-800"
                />
                <input
                  type="text"
                  value={hf.footerRight || ''}
                  placeholder={(hf.pageNumberPosition === undefined || hf.pageNumberPosition === 'bottom-right') ? formatPageNum(totalSheets) : "Footer (Right)..."}
                  onChange={(e) => updateHf({ footerRight: e.target.value })}
                  className="text-xs bg-white/80 border border-slate-200 rounded px-2 py-0.5 w-1/3 focus:outline-none focus:ring-1 focus:ring-[#185abd] text-right font-normal text-slate-800"
                />
              </div>
            </div>
          ) : (
            <div
              style={{
                bottom: `${Math.max(8, hf.footerDistance ?? 36)}px`,
                left: `${pageSetup.margins.left}px`,
                right: `${pageSetup.margins.right}px`,
              }}
              onDoubleClick={() => onStartEditHeaderFooter?.('footer')}
              className="absolute text-[10px] text-slate-400 hover:text-slate-600 transition-colors flex justify-between items-center select-none cursor-pointer border-t border-dashed border-slate-200 pt-0.5 group"
              title="Double-click to edit Footer"
            >
              <span className="truncate max-w-[33%]">{footerLeftText || <span className="text-slate-300 group-hover:text-slate-400">Footer</span>}</span>
              <span className="truncate max-w-[33%] text-center">{footerCenterText}</span>
              <span className="truncate max-w-[33%] text-right font-medium text-slate-600">{footerRightText}</span>
            </div>
          )}

          {/* Interactive Shape Drawing Overlay */}
          {drawingShape && (
            <div
              className="absolute inset-0 z-30 cursor-crosshair bg-transparent"
              onMouseDown={handleDrawingMouseDown}
              onMouseMove={handleDrawingMouseMove}
              onMouseUp={handleDrawingMouseUp}
            >
              {dragBox && dragBox.w > 2 && dragBox.h > 2 && (
                <div
                  style={{
                    left: `${dragBox.x}px`,
                    top: `${dragBox.y}px`,
                    width: `${dragBox.w}px`,
                    height: `${dragBox.h}px`,
                  }}
                  className="absolute pointer-events-none border border-dashed border-[#185abd] bg-[#eaf2fc]/30"
                >
                  <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    style={{ overflow: 'visible', display: 'block' }}
                    dangerouslySetInnerHTML={{
                      __html: renderShapeSvg({
                        shapeType: drawingShape,
                        width: dragBox.w,
                        height: dragBox.h,
                        fill: '#eaf2fc',
                        stroke: '#185abd',
                        strokeWidth: 2,
                      }),
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
