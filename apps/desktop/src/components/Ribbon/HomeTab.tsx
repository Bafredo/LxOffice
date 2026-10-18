import React, { useState, useRef, useEffect } from 'react';
import {
  Clipboard,
  Scissors,
  Copy,
  Paintbrush,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Search,
  Replace,
  MousePointer,
  ChevronDown,
  Highlighter,
  Baseline,
  CornerDownRight,
  Sparkles,
  ArrowUpDown,
  PaintBucket,
  Grid,
} from 'lucide-react';
import { Editor } from '@tiptap/react';
import { AnchoredPopover } from '../Overlay/Overlay';
import { CommandInfoDialog } from '../Overlay/CommandInfoDialog';
import { HomeCommandId, homeCommandById, homeUnavailableReason } from '../../commands/homeCatalog';
import { copyEditorSelection, pasteEditor } from '../../commands/clipboard';
import { ClipboardPane } from './ClipboardPane';
import { startFormatPainter } from '../../commands/formatPainter';
import { changeSelectedCase, CaseMode } from '../../commands/changeCase';
import { UnderlineLineStyle } from '../../extensions/StyledUnderline';
import { FontDialog } from '../Dialogs/FontDialog';
import { ParagraphDialog } from '../Dialogs/ParagraphDialog';
import { FindReplaceDialog } from '../Dialogs/FindReplaceDialog';
import { SortDialog } from '../Dialogs/SortDialog';
import { StylesPane } from './StylesPane';
import { CommandId } from '../../commands/registry';

const paletteColors = ['#000000', '#404040', '#737373', '#a6a6a6', '#ffffff', '#c00000', '#e46c0a', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0'];

interface HomeTabProps {
  editor: Editor | null;
  onCommand: (commandId: CommandId) => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({ editor, onCommand }) => {
  const [fontFamily, setFontFamily] = useState('Calibri');
  const [fontSize, setFontSize] = useState('11');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [textColor, setTextColor] = useState('#000000');
  const [underlineColor, setUnderlineColor] = useState('#000000');
  const [colorMenu, setColorMenu] = useState<'highlight' | 'text' | null>(null);

  // Menus
  const [stylesMenuOpen, setStylesMenuOpen] = useState(false);
  const [pasteMenuOpen, setPasteMenuOpen] = useState(false);
  const [caseMenuOpen, setCaseMenuOpen] = useState(false);
  const [underlineMenuOpen, setUnderlineMenuOpen] = useState(false);
  const [textEffectsMenuOpen, setTextEffectsMenuOpen] = useState(false);
  const [bulletMenuOpen, setBulletMenuOpen] = useState(false);
  const [numberMenuOpen, setNumberMenuOpen] = useState(false);
  const [lineSpacingMenuOpen, setLineSpacingMenuOpen] = useState(false);
  const [shadingMenuOpen, setShadingMenuOpen] = useState(false);
  const [bordersMenuOpen, setBordersMenuOpen] = useState(false);
  const [selectMenuOpen, setSelectMenuOpen] = useState(false);

  // Dialogs & Panes
  const [clipboardPaneOpen, setClipboardPaneOpen] = useState(false);
  const [fontDialogOpen, setFontDialogOpen] = useState(false);
  const [paragraphDialogOpen, setParagraphDialogOpen] = useState(false);
  const [findReplaceDialogOpen, setFindReplaceDialogOpen] = useState(false);
  const [findReplaceInitialTab, setFindReplaceInitialTab] = useState<'find' | 'replace' | 'goto'>('find');
  const [sortDialogOpen, setSortDialogOpen] = useState(false);
  const [stylesPaneOpen, setStylesPaneOpen] = useState(false);

  // Painter
  const [painterActive, setPainterActive] = useState(false);
  const stopPainter = useRef<(() => void) | null>(null);

  // Triggers
  const highlightTrigger = useRef<HTMLButtonElement>(null);
  const textColorTrigger = useRef<HTMLButtonElement>(null);
  const stylesTrigger = useRef<HTMLButtonElement>(null);
  const pasteTrigger = useRef<HTMLButtonElement>(null);
  const caseTrigger = useRef<HTMLButtonElement>(null);
  const underlineTrigger = useRef<HTMLButtonElement>(null);
  const textEffectsTrigger = useRef<HTMLButtonElement>(null);
  const bulletTrigger = useRef<HTMLButtonElement>(null);
  const numberTrigger = useRef<HTMLButtonElement>(null);
  const lineSpacingTrigger = useRef<HTMLButtonElement>(null);
  const shadingTrigger = useRef<HTMLButtonElement>(null);
  const bordersTrigger = useRef<HTMLButtonElement>(null);
  const selectTrigger = useRef<HTMLButtonElement>(null);

  const [pendingCommand, setPendingCommand] = useState<{ id: HomeCommandId; action?: (repeat?: boolean) => unknown; trigger: HTMLElement | null; error?: string } | null>(null);

  const inspect = (id: HomeCommandId, action?: (repeat?: boolean) => unknown, trigger: HTMLElement | null = null) => {
    if (action) {
      void action();
    } else {
      setPendingCommand({ id, action, trigger });
    }
  };

  const showInfo = (id: HomeCommandId, action?: (repeat?: boolean) => unknown) => (event: React.MouseEvent<HTMLElement>) => {
    inspect(id, action, event.currentTarget);
  };

  useEffect(() => {
    return () => {
      if (stopPainter.current) stopPainter.current();
    };
  }, [editor]);

  if (!editor) return null;

  const isBold = editor.isActive('bold');
  const isItalic = editor.isActive('italic');
  const isUnderline = editor.isActive('underline');
  const isStrike = editor.isActive('strike');
  const isSubscript = editor.isActive('subscript');
  const isSuperscript = editor.isActive('superscript');
  const isBulletList = editor.isActive('bulletList');
  const isOrderedList = editor.isActive('orderedList');
  const isAlignLeft = editor.isActive({ textAlign: 'left' });
  const isAlignCenter = editor.isActive({ textAlign: 'center' });
  const isAlignRight = editor.isActive({ textAlign: 'right' });
  const isAlignJustify = editor.isActive({ textAlign: 'justify' });

  const hasSelection = !editor.state.selection.empty;
  const inList = editor.isActive('bulletList') || editor.isActive('orderedList') || editor.isActive('listItem');
  const unavailableReason = pendingCommand
    ? homeUnavailableReason(homeCommandById[pendingCommand.id], {
        hasDocument: true,
        editable: editor.isEditable,
        hasSelection,
        inList,
      })
    : null;

  const applyHeading = (level: 1 | 2 | 3 | 0) => {
    if (level === 0) {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().toggleHeading({ level }).run();
    }
  };

  const applyFontFamily = (family: string) => {
    setFontFamily(family);
    if (editor) {
      editor.chain().focus().setFontFamily(family).run();
    }
  };

  const applyFontSize = (size: string) => {
    const numeric = Number.parseFloat(size);
    if (!Number.isFinite(numeric) || numeric < 1 || numeric > 500) return;
    setFontSize(String(numeric));
    if (editor) {
      (editor.chain().focus() as any).setFontSize?.(`${numeric}pt`)?.run?.();
    }
  };

  const stepFontSize = (delta: number) => {
    const steps = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36, 48, 72];
    const current = Number.parseFloat(fontSize) || 11;
    const next = delta > 0 ? (steps.find((s) => s > current) ?? current + 2) : ([...steps].reverse().find((s) => s < current) ?? Math.max(1, current - 2));
    applyFontSize(String(next));
  };

  return (
    <>
      <div className="ribbon-home-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
        {/* 1. CLIPBOARD GROUP */}
        <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
          <div className="flex items-center space-x-1 flex-1">
            {/* Big Paste Split Button */}
            <div className="flex flex-col items-center">
              <button
                onClick={showInfo('paste', () => pasteEditor(editor, 'keep-source'))}
                title="Paste (Ctrl+V)"
                className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] active:bg-[#e1dfdd] rounded transition-colors group h-[52px] w-[50px]"
              >
                <div className="p-1 bg-amber-50 rounded border border-amber-200 group-hover:border-amber-300">
                  <Clipboard className="w-5 h-5 text-amber-700" />
                </div>
                <span className="text-[10px] mt-0.5">Paste</span>
              </button>
              <button
                ref={pasteTrigger}
                onClick={() => setPasteMenuOpen(!pasteMenuOpen)}
                title="Paste Options"
                className="h-3 w-8 flex items-center justify-center hover:bg-[#edebe9] rounded text-slate-600"
              >
                <ChevronDown className="w-2.5 h-2.5" />
              </button>
            </div>

            <AnchoredPopover anchor={pasteTrigger.current} open={pasteMenuOpen} onClose={() => setPasteMenuOpen(false)} className="w-48 p-1">
              <button onClick={() => { setPasteMenuOpen(false); inspect('paste', () => pasteEditor(editor, 'keep-source'), pasteTrigger.current); }} className="block w-full text-left px-2 py-1.5 text-xs hover:bg-[#eaf2fc] rounded">Keep Source Formatting</button>
              <button onClick={() => { setPasteMenuOpen(false); inspect('paste', () => pasteEditor(editor, 'merge-formatting'), pasteTrigger.current); }} className="block w-full text-left px-2 py-1.5 text-xs hover:bg-[#eaf2fc] rounded">Merge Formatting</button>
              <button onClick={() => { setPasteMenuOpen(false); inspect('paste', () => pasteEditor(editor, 'text-only'), pasteTrigger.current); }} className="block w-full text-left px-2 py-1.5 text-xs hover:bg-[#eaf2fc] rounded">Keep Text Only</button>
            </AnchoredPopover>

            {/* Stacked Cut, Copy, Format Painter */}
            <div className="flex flex-col space-y-0.5">
              <button
                onClick={showInfo('cut', () => {
                  copyEditorSelection(editor);
                  editor.chain().focus().deleteSelection().run();
                })}
                title="Cut (Ctrl+X)"
                className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
              >
                <Scissors className="w-3.5 h-3.5 text-slate-600" />
                <span>Cut</span>
              </button>
              <button
                onClick={showInfo('copy', () => copyEditorSelection(editor))}
                title="Copy (Ctrl+C)"
                className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
              >
                <Copy className="w-3.5 h-3.5 text-slate-600" />
                <span>Copy</span>
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (stopPainter.current) {
                    stopPainter.current();
                    stopPainter.current = null;
                    setPainterActive(false);
                    return;
                  }
                  try {
                    setPainterActive(true);
                    stopPainter.current = startFormatPainter(
                      editor,
                      () => {
                        setPainterActive(false);
                        stopPainter.current = null;
                      },
                      false
                    );
                  } catch (err) {
                    console.warn('Format painter error:', err);
                    setPainterActive(false);
                    stopPainter.current = null;
                  }
                }}
                onDoubleClick={(e) => {
                  e.preventDefault();
                  if (stopPainter.current) {
                    stopPainter.current();
                    stopPainter.current = null;
                  }
                  try {
                    setPainterActive(true);
                    stopPainter.current = startFormatPainter(
                      editor,
                      () => {
                        setPainterActive(false);
                        stopPainter.current = null;
                      },
                      true
                    );
                  } catch (err) {
                    console.warn('Format painter error:', err);
                    setPainterActive(false);
                    stopPainter.current = null;
                  }
                }}
                title={painterActive ? 'Format Painter (Active - press Esc to cancel)' : 'Format Painter (Click once to apply once, double-click for persistent mode)'}
                className={`flex items-center space-x-1.5 px-2 py-0.5 rounded text-[11px] transition-colors ${
                  painterActive ? 'bg-[#c7e0f4] text-[#185abd] ring-1 ring-[#185abd]' : 'hover:bg-[#edebe9]'
                }`}
              >
                <Paintbrush className={`w-3.5 h-3.5 ${painterActive ? 'text-[#185abd]' : 'text-amber-600'}`} />
                <span>Format Painter</span>
              </button>
            </div>
          </div>
          <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
            <span className="mx-auto">Clipboard</span>
            <button onClick={() => setClipboardPaneOpen(true)} title="Open Clipboard pane" aria-label="Open Clipboard pane"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
          </div>
        </div>

        {/* 2. FONT GROUP */}
        <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
          <div className="flex flex-col space-y-1 flex-1 justify-center">
            {/* Top Row: Font Family, Size, Grow/Shrink, Case, Clear */}
            <div className="flex items-center space-x-1">
              <select
                value={fontFamily}
                onChange={(e) => {
                  const val = e.target.value;
                  setFontFamily(val);
                  inspect('font-family', () => applyFontFamily(val), e.currentTarget);
                }}
                className="h-6 text-xs bg-white border border-[#d1d1d1] hover:border-[#a6a6a6] focus:border-[#185abd] rounded px-1.5 w-32 outline-none cursor-pointer"
              >
                <option value="Calibri">Calibri</option>
                <option value="Aptos">Aptos</option>
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Segoe UI">Segoe UI</option>
                <option value="Georgia">Georgia</option>
                <option value="Courier New">Courier New</option>
              </select>

              <select
                value={fontSize}
                onChange={(e) => {
                  const val = e.target.value;
                  setFontSize(val);
                  inspect('font-size', () => applyFontSize(val), e.currentTarget);
                }}
                className="h-6 text-xs bg-white border border-[#d1d1d1] hover:border-[#a6a6a6] focus:border-[#185abd] rounded px-1 w-12 outline-none cursor-pointer"
              >
                {['8', '9', '10', '11', '12', '14', '16', '18', '20', '24', '28', '36', '48', '72'].map((sz) => (
                  <option key={sz} value={sz}>{sz}</option>
                ))}
              </select>

              <button
                onClick={showInfo('grow-font', () => stepFontSize(1))}
                title="Increase Font Size (Ctrl+>)"
                className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded font-bold text-xs flex items-center"
              >
                <span>A</span>
                <span className="text-[9px] text-[#185abd] font-bold">^</span>
              </button>

              <button
                onClick={showInfo('shrink-font', () => stepFontSize(-1))}
                title="Decrease Font Size (Ctrl+<)"
                className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded font-bold text-xs flex items-center"
              >
                <span>A</span>
                <span className="text-[9px] text-[#185abd] font-bold">v</span>
              </button>

              {/* Change Case Dropdown */}
              <div className="relative">
                <button
                  ref={caseTrigger}
                  onClick={() => setCaseMenuOpen(!caseMenuOpen)}
                  title="Change Case"
                  className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-xs flex items-center space-x-0.5"
                >
                  <span className="font-semibold text-slate-700">Aa</span>
                  <ChevronDown className="w-2.5 h-2.5 text-slate-500" />
                </button>
                <AnchoredPopover anchor={caseTrigger.current} open={caseMenuOpen} onClose={() => setCaseMenuOpen(false)} className="w-44 p-1">
                  {(['sentence', 'lower', 'upper', 'capitalize', 'toggle'] as CaseMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => {
                        setCaseMenuOpen(false);
                        inspect('change-case', () => changeSelectedCase(editor, mode), caseTrigger.current);
                      }}
                      className="block w-full text-left px-2 py-1.5 text-xs hover:bg-[#eaf2fc] rounded capitalize"
                    >
                      {mode === 'sentence' ? 'Sentence case.' : mode === 'lower' ? 'lowercase' : mode === 'upper' ? 'UPPERCASE' : mode === 'capitalize' ? 'Capitalize Each Word' : 'tOGGLE cASE'}
                    </button>
                  ))}
                </AnchoredPopover>
              </div>

              {/* Clear Formatting */}
              <button
                onClick={showInfo('clear-formatting', () => editor.chain().focus().unsetAllMarks().run())}
                title="Clear All Formatting"
                className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-xs text-slate-600"
              >
                A<span className="text-red-500 font-bold">⌫</span>
              </button>
            </div>

            {/* Bottom Row: B, I, U, Strike, Sub, Super, Text Effects, Highlight, Color */}
            <div className="flex items-center space-x-0.5">
              <button
                onClick={showInfo('bold', () => onCommand('bold'))}
                title="Bold (Ctrl+B)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isBold ? 'bg-[#c7e0f4] text-[#185abd] font-bold border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
                }`}
              >
                <Bold className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>

              <button
                onClick={showInfo('italic', () => onCommand('italic'))}
                title="Italic (Ctrl+I)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isItalic ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
                }`}
              >
                <Italic className="w-3.5 h-3.5" />
              </button>

              {/* Underline Split */}
              <div className="flex items-center">
                <button
                  onClick={showInfo('underline', () => onCommand('underline'))}
                  title="Underline (Ctrl+U)"
                  className={`p-1 w-6 h-6 flex items-center justify-center rounded-l transition-colors ${
                    isUnderline ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
                  }`}
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  ref={underlineTrigger}
                  onClick={() => setUnderlineMenuOpen(!underlineMenuOpen)}
                  title="Underline options"
                  aria-label="Underline options"
                  className="h-6 rounded-r px-0.5 hover:bg-[#edebe9]"
                >
                  <ChevronDown className="h-2.5 w-2.5" />
                </button>
              </div>

              <AnchoredPopover anchor={underlineTrigger.current} open={underlineMenuOpen} onClose={() => setUnderlineMenuOpen(false)} className="w-44 p-1">
                {(['solid', 'double', 'dotted', 'dashed', 'wavy'] as UnderlineLineStyle[]).map((style) => (
                  <button
                    key={style}
                    onClick={() => {
                      setUnderlineMenuOpen(false);
                      inspect('underline-style', () => editor.chain().focus().setMark('underline', { lineStyle: style, lineColor: underlineColor }).run(), underlineTrigger.current);
                    }}
                    className="block w-full rounded px-2 py-1.5 text-left text-xs capitalize hover:bg-[#eaf2fc]"
                  >
                    {style === 'solid' ? 'Single' : style}
                  </button>
                ))}
                <label className="flex items-center justify-between gap-2 border-t px-2 py-1.5 text-xs">
                  Underline Color
                  <input
                    type="color"
                    value={underlineColor}
                    onChange={(event) => {
                      const color = event.target.value;
                      setUnderlineMenuOpen(false);
                      inspect('underline-color', () => {
                        setUnderlineColor(color);
                        editor.chain().focus().setMark('underline', { lineStyle: editor.getAttributes('underline').lineStyle || 'solid', lineColor: color }).run();
                      }, underlineTrigger.current);
                    }}
                    className="h-6 w-8 cursor-pointer"
                  />
                </label>
              </AnchoredPopover>

              <button
                onClick={showInfo('strike', () => onCommand('strike'))}
                title="Strikethrough"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isStrike ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
                }`}
              >
                <Strikethrough className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={showInfo('subscript', () => onCommand('subscript'))}
                title="Subscript (Ctrl+=)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isSubscript ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
                }`}
              >
                <Subscript className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={showInfo('superscript', () => onCommand('superscript'))}
                title="Superscript (Ctrl+Shift++)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isSuperscript ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
                }`}
              >
                <Superscript className="w-3.5 h-3.5" />
              </button>

              {/* Text Effects & Typography */}
              <div className="relative">
                <button
                  ref={textEffectsTrigger}
                  onClick={() => setTextEffectsMenuOpen(!textEffectsMenuOpen)}
                  title="Text Effects and Typography"
                  className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded text-blue-600"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#185abd]" />
                </button>
                <AnchoredPopover anchor={textEffectsTrigger.current} open={textEffectsMenuOpen} onClose={() => setTextEffectsMenuOpen(false)} className="w-48 p-2">
                  <div className="text-xs font-semibold text-slate-700 mb-1">Text Effects</div>
                  <button onClick={() => { setTextEffectsMenuOpen(false); inspect('text-effects', () => editor.chain().focus().setColor('#1f4d78').run(), textEffectsTrigger.current); }} className="block w-full text-left px-2 py-1 text-xs hover:bg-[#eaf2fc] rounded">Shadow Preset (Blue Glow)</button>
                  <button onClick={() => { setTextEffectsMenuOpen(false); inspect('text-effects', () => editor.chain().focus().setColor('#2e74b5').run(), textEffectsTrigger.current); }} className="block w-full text-left px-2 py-1 text-xs hover:bg-[#eaf2fc] rounded">Reflection Preset</button>
                  <button onClick={() => { setTextEffectsMenuOpen(false); inspect('text-effects', () => editor.chain().focus().setColor('#c00000').run(), textEffectsTrigger.current); }} className="block w-full text-left px-2 py-1 text-xs hover:bg-[#eaf2fc] rounded">Glow Preset (Accent Red)</button>
                </AnchoredPopover>
              </div>

              <div className="h-4 w-[1px] bg-slate-300 mx-0.5" />

              {/* Highlight color */}
              <div className="flex items-center">
                <button
                  onClick={showInfo('highlight', () => editor.chain().focus().toggleHighlight({ color: highlightColor }).run())}
                  title="Text Highlight Color"
                  className="flex flex-col items-center justify-center px-1 py-0.5 hover:bg-[#edebe9] rounded-l"
                >
                  <Highlighter className="w-3.5 h-3.5 text-slate-700" />
                  <div style={{ backgroundColor: highlightColor }} className="w-3.5 h-1 rounded-sm mt-0.5" />
                </button>
                <button ref={highlightTrigger} onClick={() => setColorMenu(colorMenu === 'highlight' ? null : 'highlight')} title="Choose highlight color" className="h-6 px-0.5 hover:bg-[#edebe9] rounded-r"><ChevronDown className="w-2.5 h-2.5" /></button>
              </div>

              {/* Font color */}
              <div className="flex items-center">
                <button
                  onClick={showInfo('font-color', () => editor.chain().focus().setColor(textColor).run())}
                  title="Font Color"
                  className="flex flex-col items-center justify-center px-1 py-0.5 hover:bg-[#edebe9] rounded-l"
                >
                  <Baseline className="w-3.5 h-3.5 text-slate-800" />
                  <div style={{ backgroundColor: textColor }} className="w-3.5 h-1 rounded-sm mt-0.5" />
                </button>
                <button ref={textColorTrigger} onClick={() => setColorMenu(colorMenu === 'text' ? null : 'text')} title="Choose font color" className="h-6 px-0.5 hover:bg-[#edebe9] rounded-r"><ChevronDown className="w-2.5 h-2.5" /></button>
              </div>
            </div>
          </div>
          <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
            <span className="mx-auto">Font</span>
            <button onClick={() => setFontDialogOpen(true)} aria-label="Open Font dialog" title="Font Settings (Ctrl+D)"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
          </div>
          <AnchoredPopover anchor={colorMenu === 'highlight' ? highlightTrigger.current : textColorTrigger.current} open={colorMenu !== null} onClose={() => setColorMenu(null)} className="w-56 p-3">
            <div className="text-xs font-semibold text-slate-700 mb-2">{colorMenu === 'highlight' ? 'Text Highlight Color' : 'Font Color'}</div>
            <div className="grid grid-cols-5 gap-1">
              {paletteColors.map((color) => (
                <button
                  key={color}
                  style={{ backgroundColor: color }}
                  title={color}
                  aria-label={`Use ${color}`}
                  onClick={() => {
                    const isHighlight = colorMenu === 'highlight';
                    setColorMenu(null);
                    inspect(isHighlight ? 'highlight-color' : 'choose-font-color', () => {
                      if (isHighlight) { setHighlightColor(color); editor.chain().focus().setHighlight({ color }).run(); }
                      else { setTextColor(color); editor.chain().focus().setColor(color).run(); }
                    }, isHighlight ? highlightTrigger.current : textColorTrigger.current);
                  }}
                  className="w-7 h-7 rounded-sm border border-slate-300 hover:outline hover:outline-2 hover:outline-[#185abd]"
                />
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 mt-3">
              More colors
              <input
                type="color"
                value={colorMenu === 'highlight' ? highlightColor : textColor}
                onChange={(event) => {
                  const color = event.target.value;
                  const isHighlight = colorMenu === 'highlight';
                  setColorMenu(null);
                  inspect(isHighlight ? 'highlight-color' : 'choose-font-color', () => {
                    if (isHighlight) { setHighlightColor(color); editor.chain().focus().setHighlight({ color }).run(); }
                    else { setTextColor(color); editor.chain().focus().setColor(color).run(); }
                  }, isHighlight ? highlightTrigger.current : textColorTrigger.current);
                }}
                className="w-8 h-6 cursor-pointer"
              />
            </label>
          </AnchoredPopover>
        </div>

        {/* 3. PARAGRAPH GROUP */}
        <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
          <div className="flex flex-col space-y-1 flex-1 justify-center">
            {/* Top Row: Bullets, Numbers, Multilevel, Indents, Sort, Marks */}
            <div className="flex items-center space-x-0.5">
              {/* Bullets Split */}
              <div className="flex items-center">
                <button
                  onClick={showInfo('bullets', () => onCommand('bullet-list'))}
                  title="Bullets"
                  className={`p-1 w-6 h-6 flex items-center justify-center rounded-l transition-colors ${
                    isBulletList ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button ref={bulletTrigger} onClick={() => setBulletMenuOpen(!bulletMenuOpen)} title="Bullet library" className="h-6 px-0.5 hover:bg-[#edebe9] rounded-r"><ChevronDown className="w-2 h-2" /></button>
              </div>

              <AnchoredPopover anchor={bulletTrigger.current} open={bulletMenuOpen} onClose={() => setBulletMenuOpen(false)} className="w-48 p-2">
                <div className="text-xs font-semibold text-slate-700 mb-1">Bullet Library</div>
                <div className="grid grid-cols-4 gap-1">
                  {['●', '○', '■', '✔'].map((sym) => (
                    <button
                      key={sym}
                      onClick={() => {
                        setBulletMenuOpen(false);
                        inspect('bullet-style', () => onCommand('bullet-list'), bulletTrigger.current);
                      }}
                      className="h-8 border border-slate-200 rounded flex items-center justify-center text-sm hover:border-[#185abd] hover:bg-blue-50"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </AnchoredPopover>

              {/* Numbering Split */}
              <div className="flex items-center">
                <button
                  onClick={showInfo('numbering', () => onCommand('numbered-list'))}
                  title="Numbering"
                  className={`p-1 w-6 h-6 flex items-center justify-center rounded-l transition-colors ${
                    isOrderedList ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
                  }`}
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>
                <button ref={numberTrigger} onClick={() => setNumberMenuOpen(!numberMenuOpen)} title="Numbering library" className="h-6 px-0.5 hover:bg-[#edebe9] rounded-r"><ChevronDown className="w-2 h-2" /></button>
              </div>

              <AnchoredPopover anchor={numberTrigger.current} open={numberMenuOpen} onClose={() => setNumberMenuOpen(false)} className="w-48 p-2">
                <div className="text-xs font-semibold text-slate-700 mb-1">Numbering Library</div>
                <div className="space-y-1">
                  {['1. 2. 3.', 'a. b. c.', 'i. ii. iii.', 'A. B. C.'].map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => {
                        setNumberMenuOpen(false);
                        inspect('number-style', () => onCommand('numbered-list'), numberTrigger.current);
                      }}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-[#eaf2fc] rounded"
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </AnchoredPopover>

              {/* Multilevel List */}
              <button
                onClick={showInfo('multilevel-list', () => onCommand('numbered-list'))}
                title="Multilevel List"
                className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded"
              >
                <List className="w-3.5 h-3.5 text-slate-700 stroke-[1.5]" />
              </button>

              <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

              {/* Decrease / Increase Indent */}
              <button
                onClick={showInfo('decrease-indent', () => {
                  if (inList) {
                    editor.chain().focus().liftListItem('listItem').run();
                  } else {
                    editor.chain().focus().outdent().run();
                  }
                })}
                title="Decrease Indent"
                className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded"
              >
                <Outdent className="w-3.5 h-3.5 text-slate-700" />
              </button>

              <button
                onClick={showInfo('increase-indent', () => {
                  if (inList) {
                    editor.chain().focus().sinkListItem('listItem').run();
                  } else {
                    editor.chain().focus().indent().run();
                  }
                })}
                title="Increase Indent"
                className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded"
              >
                <Indent className="w-3.5 h-3.5 text-slate-700" />
              </button>

              {/* Sort */}
              <button
                onClick={() => setSortDialogOpen(true)}
                title="Sort Alphabetically or Numerically"
                className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded text-slate-700"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

              {/* Show/Hide ¶ marks */}
              <button
                onClick={showInfo('show-marks')}
                title="Show/Hide ¶ (Paragraph Marks)"
                className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded font-serif font-bold text-slate-700"
              >
                ¶
              </button>
            </div>

            {/* Bottom Row: Align Left, Center, Right, Justify, Line Spacing, Shading, Borders */}
            <div className="flex items-center space-x-0.5">
              <button
                onClick={showInfo('align-left', () => onCommand('align-left'))}
                title="Align Left (Ctrl+L)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isAlignLeft ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
                }`}
              >
                <AlignLeft className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={showInfo('align-center', () => onCommand('align-center'))}
                title="Align Center (Ctrl+E)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isAlignCenter ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
                }`}
              >
                <AlignCenter className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={showInfo('align-right', () => onCommand('align-right'))}
                title="Align Right (Ctrl+R)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isAlignRight ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
                }`}
              >
                <AlignRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={showInfo('justify', () => onCommand('justify'))}
                title="Justify (Ctrl+J)"
                className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                  isAlignJustify ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
                }`}
              >
                <AlignJustify className="w-3.5 h-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

              {/* Line and Paragraph Spacing */}
              <div className="relative">
                <button
                  ref={lineSpacingTrigger}
                  onClick={() => setLineSpacingMenuOpen(!lineSpacingMenuOpen)}
                  title="Line and Paragraph Spacing"
                  className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded text-slate-700"
                >
                  <span className="text-[10px] font-bold">↕</span>
                </button>
                <AnchoredPopover anchor={lineSpacingTrigger.current} open={lineSpacingMenuOpen} onClose={() => setLineSpacingMenuOpen(false)} className="w-48 p-1">
                  {['1.0', '1.15', '1.5', '2.0', '2.5', '3.0'].map((val) => (
                    <button
                      key={val}
                      onClick={() => {
                        setLineSpacingMenuOpen(false);
                        inspect('line-spacing', undefined, lineSpacingTrigger.current);
                      }}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-[#eaf2fc] rounded"
                    >
                      {val}
                    </button>
                  ))}
                  <div className="border-t my-1" />
                  <button onClick={() => { setLineSpacingMenuOpen(false); setParagraphDialogOpen(true); }} className="block w-full text-left px-2 py-1 text-xs hover:bg-[#eaf2fc] rounded">Line Spacing Options...</button>
                </AnchoredPopover>
              </div>

              {/* Shading */}
              <div className="relative">
                <button
                  ref={shadingTrigger}
                  onClick={() => setShadingMenuOpen(!shadingMenuOpen)}
                  title="Shading"
                  className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded text-slate-700"
                >
                  <PaintBucket className="w-3.5 h-3.5 text-slate-700" />
                </button>
                <AnchoredPopover anchor={shadingTrigger.current} open={shadingMenuOpen} onClose={() => setShadingMenuOpen(false)} className="w-48 p-2">
                  <div className="text-xs font-semibold text-slate-700 mb-1">Theme Colors</div>
                  <div className="grid grid-cols-5 gap-1">
                    {paletteColors.map((c) => (
                      <button
                        key={c}
                        style={{ backgroundColor: c }}
                        onClick={() => {
                          setShadingMenuOpen(false);
                          inspect('shading', undefined, shadingTrigger.current);
                        }}
                        className="w-6 h-6 border rounded-sm"
                      />
                    ))}
                  </div>
                </AnchoredPopover>
              </div>

              {/* Borders */}
              <div className="relative">
                <button
                  ref={bordersTrigger}
                  onClick={() => setBordersMenuOpen(!bordersMenuOpen)}
                  title="Borders"
                  className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded text-slate-700"
                >
                  <Grid className="w-3.5 h-3.5 text-slate-700" />
                </button>
                <AnchoredPopover anchor={bordersTrigger.current} open={bordersMenuOpen} onClose={() => setBordersMenuOpen(false)} className="w-44 p-1">
                  {['Bottom Border', 'Top Border', 'Left Border', 'Right Border', 'No Border', 'All Borders', 'Outside Borders'].map((b) => (
                    <button
                      key={b}
                      onClick={() => {
                        setBordersMenuOpen(false);
                        inspect('borders', undefined, bordersTrigger.current);
                      }}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-[#eaf2fc] rounded"
                    >
                      {b}
                    </button>
                  ))}
                </AnchoredPopover>
              </div>
            </div>
          </div>
          <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
            <span className="mx-auto">Paragraph</span>
            <button onClick={() => setParagraphDialogOpen(true)} aria-label="Open Paragraph dialog" title="Paragraph Settings"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
          </div>
        </div>

        {/* 4. STYLES GALLERY */}
        <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
          <div className="flex items-center space-x-1.5 flex-1 py-1">
            {/* Normal */}
            <button
              onClick={showInfo('style-normal', () => applyHeading(0))}
              className={`h-[62px] w-[56px] bg-white border rounded flex flex-col items-center justify-center p-1 transition-all ${
                !editor.isActive('heading') ? 'border-[#185abd] bg-blue-50/40 ring-1 ring-[#185abd]' : 'border-slate-300 hover:border-slate-400'
              }`}
            >
              <span className="text-xs font-normal">AaBbCc</span>
              <span className="text-[10px] text-slate-500 mt-1">Normal</span>
            </button>

            {/* No Spacing */}
            <button
              onClick={showInfo('style-no-spacing', () => applyHeading(0))}
              className="h-[62px] w-[58px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
            >
              <span className="text-xs font-normal leading-none">AaBbCc</span>
              <span className="text-[10px] text-slate-500 mt-1">No Spacing</span>
            </button>

            {/* Heading 1 */}
            <button
              onClick={showInfo('style-heading-1', () => applyHeading(1))}
              className={`h-[62px] w-[62px] bg-white border rounded flex flex-col items-center justify-center p-1 transition-all ${
                editor.isActive('heading', { level: 1 }) ? 'border-[#185abd] bg-blue-50/40 ring-1 ring-[#185abd]' : 'border-slate-300 hover:border-slate-400'
              }`}
            >
              <span className="text-sm font-semibold text-[#1f4d78]">AaBbCc</span>
              <span className="text-[10px] text-slate-500 mt-1">Heading 1</span>
            </button>

            {/* Heading 2 */}
            <button
              onClick={showInfo('style-heading-2', () => applyHeading(2))}
              className={`ribbon-style-narrow-extra h-[62px] w-[62px] bg-white border rounded flex flex-col items-center justify-center p-1 transition-all ${
                editor.isActive('heading', { level: 2 }) ? 'border-[#185abd] bg-blue-50/40 ring-1 ring-[#185abd]' : 'border-slate-300 hover:border-slate-400'
              }`}
            >
              <span className="text-xs font-semibold text-[#2e74b5]">AaBbCc</span>
              <span className="text-[10px] text-slate-500 mt-1">Heading 2</span>
            </button>

            {/* Title */}
            <button
              onClick={showInfo('style-title', () => applyHeading(1))}
              className="ribbon-style-extra h-[62px] w-[54px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
            >
              <span className="text-sm font-bold text-slate-900">AaBb</span>
              <span className="text-[10px] text-slate-500 mt-1">Title</span>
            </button>

            {/* Subtitle */}
            <button
              onClick={showInfo('style-subtitle', () => applyHeading(3))}
              className="ribbon-style-extra h-[62px] w-[54px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
            >
              <span className="text-xs italic text-slate-600">AaBb</span>
              <span className="text-[10px] text-slate-500 mt-1">Subtitle</span>
            </button>

            {/* Quote */}
            <button
              onClick={showInfo('style-quote', () => editor.chain().focus().toggleBlockquote().run())}
              className="ribbon-style-extra h-[62px] w-[54px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
            >
              <span className="text-xs italic text-slate-700">“Quote”</span>
              <span className="text-[10px] text-slate-500 mt-1">Quote</span>
            </button>

            {/* More Styles dropdown button */}
            <button
              ref={stylesTrigger}
              onClick={() => setStylesMenuOpen(!stylesMenuOpen)}
              title="More styles"
              aria-label="More styles"
              className="ribbon-style-more h-[62px] w-6 flex items-center justify-center rounded border border-slate-300 bg-white hover:bg-[#edebe9]"
            >
              <ChevronDown className="w-4 h-4" />
            </button>

            <AnchoredPopover anchor={stylesTrigger.current} open={stylesMenuOpen} onClose={() => setStylesMenuOpen(false)} className="w-48 p-1">
              <button onClick={() => { setStylesMenuOpen(false); inspect('style-heading-3', () => applyHeading(3), stylesTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Heading 3</button>
              <button onClick={() => { setStylesMenuOpen(false); inspect('style-title', () => applyHeading(1), stylesTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Title</button>
              <button onClick={() => { setStylesMenuOpen(false); inspect('style-subtitle', () => applyHeading(3), stylesTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Subtitle</button>
              <button onClick={() => { setStylesMenuOpen(false); inspect('style-quote', () => editor.chain().focus().toggleBlockquote().run(), stylesTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Quote</button>
              <div className="border-t my-1" />
              <button onClick={() => { setStylesMenuOpen(false); setStylesPaneOpen(true); }} className="block w-full rounded px-2 py-1.5 text-left text-xs font-semibold text-[#185abd] hover:bg-[#eaf2fc]">Open Styles Pane...</button>
            </AnchoredPopover>
          </div>
          <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
            <span className="mx-auto">Styles</span>
            <button onClick={() => setStylesPaneOpen(true)} aria-label="Open Styles pane" title="Styles Task Pane (Alt+Ctrl+Shift+S)"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
          </div>
        </div>

        {/* 5. EDITING GROUP */}
        <div className="flex flex-col justify-between items-center px-2 py-1">
          <div className="flex flex-col space-y-0.5 flex-1 justify-center">
            {/* Find */}
            <button
              onClick={() => {
                setFindReplaceInitialTab('find');
                setFindReplaceDialogOpen(true);
              }}
              title="Find (Ctrl+F)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Search className="w-3.5 h-3.5 text-[#185abd]" />
              <span>Find</span>
            </button>

            {/* Replace */}
            <button
              onClick={() => {
                setFindReplaceInitialTab('replace');
                setFindReplaceDialogOpen(true);
              }}
              title="Replace (Ctrl+H)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Replace className="w-3.5 h-3.5 text-slate-600" />
              <span>Replace</span>
            </button>

            {/* Select Dropdown */}
            <div className="relative">
              <button
                ref={selectTrigger}
                onClick={() => setSelectMenuOpen(!selectMenuOpen)}
                title="Select"
                className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
              >
                <MousePointer className="w-3.5 h-3.5 text-slate-600" />
                <span>Select</span>
                <ChevronDown className="w-2.5 h-2.5 ml-0.5 text-slate-500" />
              </button>

              <AnchoredPopover anchor={selectTrigger.current} open={selectMenuOpen} onClose={() => setSelectMenuOpen(false)} className="w-44 p-1">
                <button
                  onClick={() => {
                    setSelectMenuOpen(false);
                    inspect('select-all', () => editor.chain().focus().selectAll().run(), selectTrigger.current);
                  }}
                  className="block w-full text-left px-2 py-1.5 text-xs hover:bg-[#eaf2fc] rounded"
                >
                  Select All (Ctrl+A)
                </button>
                <button
                  onClick={() => {
                    setSelectMenuOpen(false);
                    inspect('select-objects', undefined, selectTrigger.current);
                  }}
                  className="block w-full text-left px-2 py-1.5 text-xs hover:bg-[#eaf2fc] rounded"
                >
                  Select Objects
                </button>
                <button
                  onClick={() => {
                    setSelectMenuOpen(false);
                    inspect('selection-pane', undefined, selectTrigger.current);
                  }}
                  className="block w-full text-left px-2 py-1.5 text-xs hover:bg-[#eaf2fc] rounded"
                >
                  Selection Pane...
                </button>
              </AnchoredPopover>
            </div>
          </div>
          <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
            <span>Editing</span>
          </div>
        </div>
      </div>

      {/* Explanation Modal (Standard contract) */}
      {pendingCommand && (
        <CommandInfoDialog
          command={homeCommandById[pendingCommand.id]}
          unavailableReason={pendingCommand.error || unavailableReason}
          canApply={!!pendingCommand.action}
          returnFocusTo={pendingCommand.trigger}
          onClose={() => setPendingCommand(null)}
          onApply={(repeat) => {
            if (unavailableReason || !pendingCommand.action) return;
            try {
              const result = pendingCommand.action(repeat);
              Promise.resolve(result)
                .then(() => setPendingCommand(null))
                .catch((error: unknown) => setPendingCommand((curr) => (curr ? { ...curr, error: String(error) } : null)));
            } catch (error) {
              setPendingCommand((curr) => (curr ? { ...curr, error: String(error) } : null));
            }
          }}
        />
      )}

      {/* Panes and Dialogs */}
      <ClipboardPane
        open={clipboardPaneOpen}
        onClose={() => setClipboardPaneOpen(false)}
        onPaste={(entry) => inspect('paste', () => pasteEditor(editor, 'keep-source', entry))}
      />

      <FontDialog
        open={fontDialogOpen}
        onClose={() => setFontDialogOpen(false)}
        editor={editor}
      />

      <ParagraphDialog
        open={paragraphDialogOpen}
        onClose={() => setParagraphDialogOpen(false)}
        editor={editor}
      />

      <FindReplaceDialog
        open={findReplaceDialogOpen}
        initialTab={findReplaceInitialTab}
        onClose={() => setFindReplaceDialogOpen(false)}
        editor={editor}
      />

      <SortDialog
        open={sortDialogOpen}
        onClose={() => setSortDialogOpen(false)}
        editor={editor}
      />

      {stylesPaneOpen && (
        <div className="fixed right-0 top-24 bottom-6 z-30">
          <StylesPane
            open={stylesPaneOpen}
            onClose={() => setStylesPaneOpen(false)}
            editor={editor}
            onApplyHeading={applyHeading}
          />
        </div>
      )}
    </>
  );
};
