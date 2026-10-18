import React, { useRef, useState } from 'react';
import {
  FileText,
  FilePlus,
  BookOpen,
  Table as TableIcon,
  Image,
  Shapes,
  Smile,
  Box,
  Network,
  BarChart2,
  Camera,
  Link2,
  Bookmark,
  Share2,
  MessageSquare,
  Hash,
  Type,
  FileStack,
  Palette,
  AlignLeft,
  PenTool,
  Calendar,
  Layers,
  Pi,
  Omega,
  Minus,
  ChevronDown,
} from 'lucide-react';
import { Editor } from '@tiptap/react';
import { AnchoredPopover } from '../Overlay/Overlay';
import { CommandInfoDialog } from '../Overlay/CommandInfoDialog';
import {
  InsertCommandId,
  insertCommandById,
  insertUnavailableReason,
  InsertAvailabilityContext,
} from '../../commands/insertCatalog';
import { InsertTableDialog } from '../Dialogs/InsertTableDialog';
import { DateTimeDialog } from '../Dialogs/DateTimeDialog';
import { LinkDialog } from '../Dialogs/LinkDialog';
import { SymbolDialog } from '../Dialogs/SymbolDialog';
import { ShapeType } from '../../extensions/ShapeExtension';

interface InsertTabProps {
  editor: Editor | null;
  onStartDrawShape?: (shapeType: ShapeType) => void;
  onEditHeaderFooter?: (section: 'header' | 'footer') => void;
}

export const InsertTab: React.FC<InsertTabProps> = ({
  editor,
  onStartDrawShape,
  onEditHeaderFooter,
}) => {
  // Popover and dialog states
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [hoverRows, setHoverRows] = useState(0);
  const [hoverCols, setHoverCols] = useState(0);
  const [showShapesMenu, setShowShapesMenu] = useState(false);
  const [showSymbolsMenu, setShowSymbolsMenu] = useState(false);

  // Specialized dialog open states
  const [insertTableOpen, setInsertTableOpen] = useState(false);
  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [symbolOpen, setSymbolOpen] = useState(false);

  // Reusable explanation modal state
  const [pendingCommand, setPendingCommand] = useState<{
    id: InsertCommandId;
    action?: () => unknown;
    trigger: HTMLElement | null;
  } | null>(null);

  // Ref anchors for popovers
  const tableTrigger = useRef<HTMLButtonElement>(null);
  const shapesTrigger = useRef<HTMLButtonElement>(null);
  const symbolsTrigger = useRef<HTMLButtonElement>(null);

  const availabilityContext: InsertAvailabilityContext = {
    hasDocument: !!editor,
    editable: !!editor?.isEditable,
    hasSelection: !!editor && !editor.state.selection.empty,
    inTable: !!editor?.isActive('table'),
  };

  const inspect = (
    id: InsertCommandId,
    action?: () => unknown,
    trigger: HTMLElement | null = null
  ) => {
    if (action) {
      void action();
    } else {
      setPendingCommand({ id, action, trigger });
    }
  };

  const showInfo = (
    id: InsertCommandId,
    action?: () => unknown
  ) => (event: React.MouseEvent<HTMLElement>) => {
    inspect(id, action, event.currentTarget);
  };

  // Immediate Document Actions
  const insertTable = (rows: number, cols: number, withHeader = true) => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: withHeader }).run();
  };

  const insertImage = () => {
    if (!editor) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          editor.chain().focus().setImage({ src: reader.result, alt: file.name }).run();
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const insertPageBreak = () => {
    if (!editor) return;
    editor.commands.setPageBreak();
  };

  const insertBlankPage = () => {
    if (!editor) return;
    editor.chain().focus().insertContent([
      { type: 'pageBreak' },
      { type: 'paragraph' },
      { type: 'pageBreak' },
      { type: 'paragraph' },
    ]).run();
  };

  const insertCoverPage = () => {
    if (!editor) return;
    const coverHtml = `
      <div class="cover-page" style="padding: 40px 0; border-bottom: 2px solid #185abd; margin-bottom: 30px;">
        <h1 style="font-size: 32pt; color: #185abd; margin-bottom: 8px;">Document Title</h1>
        <p style="font-size: 14pt; color: #505050; margin-bottom: 24px;">Subtitle or Description</p>
        <p style="font-size: 11pt; color: #707070;">Author Name</p>
        <p style="font-size: 10pt; color: #909090;">${new Date().toLocaleDateString()}</p>
      </div>
      <p></p>
    `;
    editor.chain().focus().insertContentAt(0, coverHtml).run();
  };

  const insertHorizontalRule = () => {
    if (!editor) return;
    editor.chain().focus().setHorizontalRule().run();
  };

  const insertSymbolChar = (char: string) => {
    if (!editor) return;
    editor.chain().focus().insertContent(char).run();
  };

  const insertTextBox = () => {
    if (!editor) return;
    editor.chain().focus().insertContent(`
      <div style="border: 1px solid #185abd; padding: 12px; margin: 12px 0; background-color: #f8faff; border-radius: 4px;">
        <p><strong>[Text Box]</strong> Enter callout or sidebar content here...</p>
      </div>
    `).run();
  };

  const insertWordArt = () => {
    if (!editor) return;
    editor.chain().focus().insertContent(`
      <div style="font-size: 24pt; font-weight: bold; color: #185abd; text-shadow: 2px 2px 4px rgba(0,0,0,0.2); margin: 12px 0;">
        WordArt Title
      </div>
    `).run();
  };

  const insertSignatureLine = () => {
    if (!editor) return;
    editor.chain().focus().insertContent(`
      <div style="margin-top: 24px; width: 250px; border-top: 1px solid #000; padding-top: 4px;">
        <p style="margin: 0; font-size: 10pt;">Authorized Signature</p>
        <p style="margin: 0; font-size: 9pt; color: #666;">Date: _______________</p>
      </div>
    `).run();
  };

  const insertShape = (shapeName: ShapeType) => {
    if (!editor) return;
    editor.chain().focus().insertShape({ shapeType: shapeName, width: 160, height: 90 }).run();
  };

  const insertLink = (text: string, href: string) => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange('link').setLink({ href }).insertContent(text).run();
  };

  const insertDateTimeString = (formatted: string) => {
    if (!editor) return;
    editor.chain().focus().insertContent(formatted).run();
  };

  const selectedCommandDef = pendingCommand ? insertCommandById[pendingCommand.id] : null;
  const unavailableReason = selectedCommandDef
    ? insertUnavailableReason(selectedCommandDef, availabilityContext)
    : null;

  const quickSymbols = ['©', '®', '™', '€', '£', '¥', '§', '¶', '±', '≠', '≤', '≥', '∞', '✓'];

  return (
    <>
      <div className="ribbon-insert-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
        {/* 1. PAGES GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="flex items-center space-x-1 flex-1">
            <button
              onClick={showInfo('cover-page', insertCoverPage)}
              title="Cover Page"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
            >
              <div className="p-1 bg-blue-50 border border-blue-200 rounded">
                <BookOpen className="w-5 h-5 text-[#185abd]" />
              </div>
              <span className="text-[10px] mt-1 text-center leading-tight">Cover Page</span>
            </button>

            <button
              onClick={showInfo('blank-page', insertBlankPage)}
              title="Blank Page"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
            >
              <div className="p-1 bg-slate-50 border border-slate-200 rounded">
                <FileText className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1 text-center leading-tight">Blank Page</span>
            </button>

            <button
              onClick={showInfo('page-break', insertPageBreak)}
              title="Page Break"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
            >
              <div className="p-1 bg-blue-50 border border-blue-200 rounded">
                <FilePlus className="w-5 h-5 text-[#185abd]" />
              </div>
              <span className="text-[10px] mt-1 text-center leading-tight">Page Break</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Pages</span>
          </div>
        </div>

        {/* 2. TABLES GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="flex items-center space-x-1 flex-1">
            <div className="relative">
              <button
                ref={tableTrigger}
                onClick={() => setShowTablePicker(!showTablePicker)}
                title="Table"
                className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
              >
                <div className="p-1 bg-emerald-50 border border-emerald-200 rounded">
                  <TableIcon className="w-5 h-5 text-emerald-700" />
                </div>
                <span className="text-[10px] mt-1 flex items-center">
                  Table <ChevronDown className="w-2.5 h-2.5 ml-0.5" />
                </span>
              </button>

              <AnchoredPopover
                anchor={tableTrigger.current}
                open={showTablePicker}
                onClose={() => setShowTablePicker(false)}
                className="p-3 w-64 text-xs"
              >
                <div className="font-semibold text-slate-700 mb-2">
                  Insert Table {hoverRows > 0 ? `(${hoverRows}×${hoverCols})` : ''}
                </div>
                <div className="grid grid-cols-10 gap-1 mb-3">
                  {Array.from({ length: 8 }).map((_, r) =>
                    Array.from({ length: 10 }).map((_, c) => (
                      <div
                        key={`${r}-${c}`}
                        onMouseEnter={() => {
                          setHoverRows(r + 1);
                          setHoverCols(c + 1);
                        }}
                        onClick={() => {
                          inspect(
                            'table',
                            () => insertTable(r + 1, c + 1),
                            tableTrigger.current
                          );
                          setShowTablePicker(false);
                        }}
                        className={`w-4 h-4 border cursor-pointer ${
                          r < hoverRows && c < hoverCols
                            ? 'bg-[#c7e0f4] border-[#185abd]'
                            : 'bg-slate-50 border-slate-300'
                        }`}
                      />
                    ))
                  )}
                </div>

                <div className="border-t border-slate-200 pt-2 space-y-1">
                  <button
                    onClick={() => {
                      setShowTablePicker(false);
                      inspect('insert-table-dialog', () => setInsertTableOpen(true), tableTrigger.current);
                    }}
                    className="w-full text-left px-2 py-1 rounded hover:bg-slate-100 flex items-center space-x-1.5"
                  >
                    <TableIcon className="w-3.5 h-3.5 text-[#185abd]" />
                    <span>Insert Table...</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowTablePicker(false);
                      inspect('draw-table', undefined, tableTrigger.current);
                    }}
                    className="w-full text-left px-2 py-1 rounded hover:bg-slate-100 flex items-center space-x-1.5"
                  >
                    <PenTool className="w-3.5 h-3.5 text-slate-600" />
                    <span>Draw Table</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowTablePicker(false);
                      inspect('convert-text-to-table', undefined, tableTrigger.current);
                    }}
                    className="w-full text-left px-2 py-1 rounded hover:bg-slate-100 flex items-center space-x-1.5"
                  >
                    <Type className="w-3.5 h-3.5 text-slate-600" />
                    <span>Convert Text to Table...</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowTablePicker(false);
                      inspect(
                        'quick-tables',
                        () => insertTable(4, 4, true),
                        tableTrigger.current
                      );
                    }}
                    className="w-full text-left px-2 py-1 rounded hover:bg-slate-100 flex items-center space-x-1.5"
                  >
                    <FileStack className="w-3.5 h-3.5 text-slate-600" />
                    <span>Quick Tables</span>
                  </button>
                </div>
              </AnchoredPopover>
            </div>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Tables</span>
          </div>
        </div>

        {/* 3. ILLUSTRATIONS GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="flex items-center space-x-1 flex-1">
            <button
              onClick={showInfo('pictures', insertImage)}
              title="Pictures"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[52px]"
            >
              <div className="p-1 bg-violet-50 border border-violet-200 rounded">
                <Image className="w-5 h-5 text-violet-700" />
              </div>
              <span className="text-[10px] mt-1">Pictures</span>
            </button>

            <div className="relative">
              <button
                ref={shapesTrigger}
                onClick={() => setShowShapesMenu(!showShapesMenu)}
                title="Shapes"
                className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[52px]"
              >
                <div className="p-1 bg-amber-50 border border-amber-200 rounded">
                  <Shapes className="w-5 h-5 text-amber-700" />
                </div>
                <span className="text-[10px] mt-1 flex items-center">
                  Shapes <ChevronDown className="w-2.5 h-2.5 ml-0.5" />
                </span>
              </button>

              <AnchoredPopover
                anchor={shapesTrigger.current}
                open={showShapesMenu}
                onClose={() => setShowShapesMenu(false)}
                className="p-2 w-64 text-xs"
              >
                <div className="font-semibold text-slate-700 mb-1.5 px-1">Basic Shapes</div>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('rectangle');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <div className="w-5 h-3.5 border border-[#185abd] bg-[#eaf2fc]" />
                    <span>Rectangle</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('rounded-rectangle');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <div className="w-5 h-3.5 border border-[#185abd] bg-[#eaf2fc] rounded-sm" />
                    <span>Rounded Rect</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('oval');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <div className="w-5 h-3.5 border border-[#185abd] rounded-full bg-[#eaf2fc]" />
                    <span>Oval</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('triangle');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <span className="text-[#185abd] text-xs">▲</span>
                    <span>Triangle</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('arrow');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <span className="text-[#185abd] font-bold text-xs">➔</span>
                    <span>Arrow</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('star');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <span className="text-amber-500 font-bold text-xs">★</span>
                    <span>Star</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('diamond');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <span className="text-[#185abd] text-xs">◆</span>
                    <span>Diamond</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowShapesMenu(false);
                      insertShape('line');
                    }}
                    className="p-1.5 text-left rounded hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <span className="text-[#185abd] font-bold text-xs">―</span>
                    <span>Line</span>
                  </button>
                </div>
              </AnchoredPopover>
            </div>

            <button
              onClick={showInfo('icons', () => insertSymbolChar(' ⭐ '))}
              title="Icons"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[50px]"
            >
              <div className="p-1 bg-slate-50 border border-slate-200 rounded">
                <Smile className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1">Icons</span>
            </button>

            <button
              onClick={showInfo('3d-models')}
              title="3D Models"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
            >
              <div className="p-1 bg-teal-50 border border-teal-200 rounded">
                <Box className="w-5 h-5 text-teal-700" />
              </div>
              <span className="text-[10px] mt-1 text-center leading-tight">3D Models</span>
            </button>

            <button
              onClick={showInfo('smartart')}
              title="SmartArt"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[52px]"
            >
              <div className="p-1 bg-indigo-50 border border-indigo-200 rounded">
                <Network className="w-5 h-5 text-indigo-700" />
              </div>
              <span className="text-[10px] mt-1">SmartArt</span>
            </button>

            <button
              onClick={showInfo('chart')}
              title="Chart"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[50px]"
            >
              <div className="p-1 bg-cyan-50 border border-cyan-200 rounded">
                <BarChart2 className="w-5 h-5 text-cyan-700" />
              </div>
              <span className="text-[10px] mt-1">Chart</span>
            </button>

            <button
              onClick={showInfo('screenshot')}
              title="Screenshot"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[54px]"
            >
              <div className="p-1 bg-rose-50 border border-rose-200 rounded">
                <Camera className="w-5 h-5 text-rose-700" />
              </div>
              <span className="text-[10px] mt-1">Screenshot</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Illustrations</span>
          </div>
        </div>

        {/* 4. LINKS GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="flex flex-col space-y-0.5 flex-1 justify-center">
            <button
              onClick={showInfo('link', () => setLinkOpen(true))}
              title="Link (Ctrl+K)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Link2 className="w-3.5 h-3.5 text-[#185abd]" />
              <span>Link</span>
            </button>
            <button
              onClick={showInfo('bookmark')}
              title="Bookmark"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Bookmark className="w-3.5 h-3.5 text-slate-600" />
              <span>Bookmark</span>
            </button>
            <button
              onClick={showInfo('cross-reference')}
              title="Cross-reference"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-600" />
              <span>Cross-reference</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Links</span>
          </div>
        </div>

        {/* 5. COMMENTS GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="flex items-center space-x-1 flex-1">
            <button
              onClick={showInfo('comment', () => {
                editor?.chain().focus().setHighlight({ color: '#fef08a' }).run();
              })}
              title="New Comment"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[56px]"
            >
              <div className="p-1 bg-purple-50 border border-purple-200 rounded">
                <MessageSquare className="w-5 h-5 text-purple-700" />
              </div>
              <span className="text-[10px] mt-1 text-center leading-tight">Comment</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Comments</span>
          </div>
        </div>

        {/* 6. HEADER & FOOTER GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="flex flex-col space-y-0.5 flex-1 justify-center">
            <button
              onClick={(e) => {
                if (onEditHeaderFooter) onEditHeaderFooter('header');
                else showInfo('header')(e);
              }}
              title="Header (Double-click page top or edit header)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <FileText className="w-3.5 h-3.5 text-[#185abd]" />
              <span>Header</span>
            </button>
            <button
              onClick={(e) => {
                if (onEditHeaderFooter) onEditHeaderFooter('footer');
                else showInfo('footer')(e);
              }}
              title="Footer (Double-click page bottom or edit footer)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <FileText className="w-3.5 h-3.5 text-slate-600" />
              <span>Footer</span>
            </button>
            <button
              onClick={(e) => {
                if (onEditHeaderFooter) onEditHeaderFooter('footer');
                else showInfo('page-number', () => insertSymbolChar(' [Page 1] '))(e);
              }}
              title="Page Number"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Hash className="w-3.5 h-3.5 text-slate-600" />
              <span>Page Number</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Header & Footer</span>
          </div>
        </div>

        {/* 7. TEXT GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="grid grid-cols-2 gap-x-1 gap-y-0.5 flex-1 items-center">
            <button
              onClick={showInfo('text-box', insertTextBox)}
              title="Text Box"
              className="flex items-center space-x-1.5 px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Type className="w-3.5 h-3.5 text-slate-700" />
              <span>Text Box</span>
            </button>
            <button
              onClick={showInfo('quick-parts')}
              title="Quick Parts"
              className="flex items-center space-x-1.5 px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <FileStack className="w-3.5 h-3.5 text-slate-600" />
              <span>Quick Parts</span>
            </button>
            <button
              onClick={showInfo('wordart', insertWordArt)}
              title="WordArt"
              className="flex items-center space-x-1.5 px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Palette className="w-3.5 h-3.5 text-[#185abd]" />
              <span>WordArt</span>
            </button>
            <button
              onClick={showInfo('drop-cap')}
              title="Drop Cap"
              className="flex items-center space-x-1.5 px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <AlignLeft className="w-3.5 h-3.5 text-slate-600" />
              <span>Drop Cap</span>
            </button>
            <button
              onClick={showInfo('signature-line', insertSignatureLine)}
              title="Signature Line"
              className="flex items-center space-x-1.5 px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <PenTool className="w-3.5 h-3.5 text-slate-600" />
              <span>Signature</span>
            </button>
            <button
              onClick={showInfo('date-time', () => setDateTimeOpen(true))}
              title="Date & Time"
              className="flex items-center space-x-1.5 px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-700" />
              <span>Date & Time</span>
            </button>
            <button
              onClick={showInfo('object')}
              title="Object"
              className="flex items-center space-x-1.5 px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-[11px] col-span-2"
            >
              <Layers className="w-3.5 h-3.5 text-slate-600" />
              <span>Object</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Text</span>
          </div>
        </div>

        {/* 8. SYMBOLS GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1">
          <div className="flex items-center space-x-1 flex-1">
            <button
              onClick={showInfo('equation', () => insertSymbolChar(' x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a} '))}
              title="Equation"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[52px]"
            >
              <div className="p-1 bg-amber-50 border border-amber-200 rounded">
                <Pi className="w-5 h-5 text-amber-700" />
              </div>
              <span className="text-[10px] mt-1">Equation</span>
            </button>

            <div className="relative">
              <button
                ref={symbolsTrigger}
                onClick={() => setShowSymbolsMenu(!showSymbolsMenu)}
                title="Symbol"
                className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[52px]"
              >
                <div className="p-1 bg-blue-50 border border-blue-200 rounded">
                  <Omega className="w-5 h-5 text-[#185abd]" />
                </div>
                <span className="text-[10px] mt-1 flex items-center">
                  Symbol <ChevronDown className="w-2.5 h-2.5 ml-0.5" />
                </span>
              </button>

              <AnchoredPopover
                anchor={symbolsTrigger.current}
                open={showSymbolsMenu}
                onClose={() => setShowSymbolsMenu(false)}
                className="p-2 w-48 text-xs"
              >
                <div className="font-semibold text-slate-700 mb-1.5 px-1">Common Symbols</div>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {quickSymbols.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setShowSymbolsMenu(false);
                        inspect('symbol', () => insertSymbolChar(s), symbolsTrigger.current);
                      }}
                      className="h-6 flex items-center justify-center border border-slate-200 rounded hover:bg-[#c7e0f4] hover:border-[#185abd] text-sm"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="border-t border-slate-200 pt-1.5">
                  <button
                    onClick={() => {
                      setShowSymbolsMenu(false);
                      inspect('symbol', () => setSymbolOpen(true), symbolsTrigger.current);
                    }}
                    className="w-full text-left px-2 py-1 rounded hover:bg-slate-100 flex items-center justify-between"
                  >
                    <span>More Symbols...</span>
                    <span className="text-slate-400">»</span>
                  </button>
                </div>
              </AnchoredPopover>
            </div>

            <button
              onClick={showInfo('horizontal-rule', insertHorizontalRule)}
              title="Horizontal Line"
              className="flex flex-col items-center justify-center p-1 hover:bg-[#edebe9] rounded h-[64px] w-[50px]"
            >
              <div className="p-1 bg-slate-50 border border-slate-200 rounded">
                <Minus className="w-5 h-5 text-slate-700" />
              </div>
              <span className="text-[10px] mt-1">Divider</span>
            </button>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Symbols</span>
          </div>
        </div>
      </div>

      {/* Reusable Explanation Modal for all Insert Commands */}
      {pendingCommand && selectedCommandDef && (
        <CommandInfoDialog
          command={selectedCommandDef}
          tabName="Insert"
          unavailableReason={unavailableReason}
          canApply={!!pendingCommand.action}
          onApply={() => {
            const act = pendingCommand.action;
            setPendingCommand(null);
            act?.();
          }}
          onClose={() => setPendingCommand(null)}
          returnFocusTo={pendingCommand.trigger}
        />
      )}

      {/* Interactive Specialized Dialogs */}
      <InsertTableDialog
        open={insertTableOpen}
        onClose={() => setInsertTableOpen(false)}
        onInsert={(rows, cols, withHeader) => insertTable(rows, cols, withHeader)}
      />

      <DateTimeDialog
        open={dateTimeOpen}
        onClose={() => setDateTimeOpen(false)}
        onInsert={(str) => insertDateTimeString(str)}
      />

      <LinkDialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        selectedText={
          editor && !editor.state.selection.empty
            ? editor.state.doc.textBetween(
                editor.state.selection.from,
                editor.state.selection.to
              )
            : ''
        }
        currentHref={editor?.getAttributes('link').href || ''}
        onInsert={(text, href) => insertLink(text, href)}
        onRemove={() => editor?.chain().focus().unsetLink().run()}
      />

      <SymbolDialog
        open={symbolOpen}
        onClose={() => setSymbolOpen(false)}
        onInsert={(char) => insertSymbolChar(char)}
      />
    </>
  );
};
