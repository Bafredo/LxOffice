import React, { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import { Editor } from '@tiptap/react';
import { AnchoredPopover } from '../Overlay/Overlay';
import { CommandInfoDialog } from '../Overlay/CommandInfoDialog';
import { CommandId } from '../../commands/registry';
import { HomeCommandId, homeCommandById, homeUnavailableReason } from '../../commands/homeCatalog';
import { copyEditorSelection, pasteEditor } from '../../commands/clipboard';
import { ClipboardPane } from './ClipboardPane';
import { startFormatPainter } from '../../commands/formatPainter';
import { changeSelectedCase, CaseMode } from '../../commands/changeCase';
import { UnderlineLineStyle } from '../../extensions/StyledUnderline';

const paletteColors = ['#000000', '#404040', '#737373', '#a6a6a6', '#ffffff', '#c00000', '#e46c0a', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0'];

interface HomeTabProps {
  editor: Editor | null;
  onCommand: (id: CommandId) => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({ editor, onCommand }) => {
  const [fontFamily, setFontFamily] = useState('Calibri');
  const [fontSize, setFontSize] = useState('11');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [textColor, setTextColor] = useState('#000000');
  const [colorMenu, setColorMenu] = useState<'text' | 'highlight' | null>(null);
  const [stylesMenuOpen, setStylesMenuOpen] = useState(false);
  const [pasteMenuOpen, setPasteMenuOpen] = useState(false);
  const [caseMenuOpen, setCaseMenuOpen] = useState(false);
  const [underlineMenuOpen, setUnderlineMenuOpen] = useState(false);
  const [underlineColor, setUnderlineColor] = useState('#000000');
  const [clipboardPaneOpen, setClipboardPaneOpen] = useState(false);
  const [painterActive, setPainterActive] = useState(false);
  const stopPainter = useRef<(() => void) | null>(null);
  const [pendingCommand, setPendingCommand] = useState<{ id: HomeCommandId; action?: (repeat?: boolean) => unknown; trigger: HTMLElement | null; error?: string } | null>(null);
  const textColorTrigger = useRef<HTMLButtonElement>(null);
  const highlightTrigger = useRef<HTMLButtonElement>(null);
  const stylesTrigger = useRef<HTMLButtonElement>(null);
  const pasteTrigger = useRef<HTMLButtonElement>(null);
  const caseTrigger = useRef<HTMLButtonElement>(null);
  const underlineTrigger = useRef<HTMLButtonElement>(null);

  const inspect = (id: HomeCommandId, action?: (repeat?: boolean) => unknown, trigger: HTMLElement | null = null) => {
    setPendingCommand({ id, action, trigger });
  };
  const showInfo = (id: HomeCommandId, action?: (repeat?: boolean) => unknown) => (event: React.MouseEvent<HTMLButtonElement>) => inspect(id, action, event.currentTarget);

  useEffect(() => () => { stopPainter.current?.(); }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const syncSelection = () => {
      const attributes = editor.getAttributes('textStyle');
      setFontFamily(attributes.fontFamily || 'Calibri');
      setFontSize(attributes.fontSize ? String(parseFloat(attributes.fontSize)) : '11');
    };
    syncSelection();
    editor.on('selectionUpdate', syncSelection);
    editor.on('transaction', syncSelection);
    return () => {
      editor.off('selectionUpdate', syncSelection);
      editor.off('transaction', syncSelection);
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
  const homeContext = { hasDocument: true, editable: editor.isEditable, hasSelection: !editor.state.selection.empty, inList: editor.isActive('listItem') };
  const unavailableReason = pendingCommand ? homeUnavailableReason(homeCommandById[pendingCommand.id], homeContext) : null;

  const applyHeading = (level: 1 | 2 | 3 | 0) => {
    if (level === 0) {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().toggleHeading({ level }).run();
    }
  };

  const applyFontSize = (value: string) => {
    const parsed = Number.parseFloat(value);
    if (!Number.isFinite(parsed)) return;
    const size = Math.min(144, Math.max(6, parsed));
    setFontSize(String(size));
    editor.chain().focus().setFontSize(`${size}pt`).run();
  };

  return <>
    <div className="ribbon-panel ribbon-home-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. CLIPBOARD GROUP */}
      <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-1 flex-1">
          {/* Big Paste Button */}
          <div className="flex h-[64px] flex-col items-center justify-center rounded hover:bg-[#edebe9]">
            <button onClick={showInfo('paste', () => pasteEditor(editor))} title="Paste (Ctrl+V)" className="flex flex-col items-center justify-center px-1.5 pt-1 group">
              <div className="p-1 bg-amber-50 rounded border border-amber-200 group-hover:border-amber-300"><Clipboard className="w-5 h-5 text-amber-700" /></div>
              <span className="text-[10px] mt-0.5">Paste</span>
            </button>
            <button ref={pasteTrigger} onClick={() => setPasteMenuOpen(!pasteMenuOpen)} title="Paste options" aria-label="Paste options" className="rounded hover:bg-[#e1dfdd]"><ChevronDown className="w-3 h-3" /></button>
            <AnchoredPopover anchor={pasteTrigger.current} open={pasteMenuOpen} onClose={() => setPasteMenuOpen(false)} className="w-48 p-1">
              {([['keep-source', 'Keep Source Formatting'], ['merge-formatting', 'Merge Formatting'], ['text-only', 'Keep Text Only']] as const).map(([policy, label]) => <button key={policy} onClick={() => { setPasteMenuOpen(false); inspect('paste', () => pasteEditor(editor, policy), pasteTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">{label}</button>)}
            </AnchoredPopover>
          </div>

          {/* Small Stacked Buttons */}
          <div className="flex flex-col space-y-0.5">
            <button
              onClick={showInfo('cut', () => copyEditorSelection(editor, true))}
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
              onClick={showInfo('format-painter', (repeat) => {
                stopPainter.current?.();
                stopPainter.current = startFormatPainter(editor, () => { stopPainter.current = null; setPainterActive(false); }, !!repeat);
                setPainterActive(true);
              })}
              title="Format Painter (Ctrl+Shift+C)"
              className={`flex items-center space-x-1.5 px-2 py-0.5 rounded text-[11px] ${painterActive ? 'bg-[#c7e0f4] text-[#185abd]' : 'hover:bg-[#edebe9]'}`}
            >
              <Paintbrush className="w-3.5 h-3.5 text-amber-600" />
              <span>Format Painter</span>
            </button>
          </div>
        </div>
        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Clipboard</span>
          <button onClick={showInfo('clipboard-pane', () => setClipboardPaneOpen(true))} aria-label="Open Clipboard pane"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
        </div>
      </div>

      {/* 2. FONT GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex flex-col space-y-1 flex-1 justify-center">
          {/* Top Row: Font Family, Size, Increase/Decrease, Clear */}
          <div className="flex items-center space-x-1">
            {/* Font Family Dropdown */}
            <select
              value={fontFamily}
              onChange={(e) => {
                const value = e.target.value;
                inspect('font-family', () => { setFontFamily(value); editor.chain().focus().setFontFamily(value).run(); }, e.currentTarget);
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

            {/* Font Size Dropdown */}
            <input
              list="lxoffice-font-sizes"
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value)}
              onBlur={(e) => {
                const appliedSize = Number.parseFloat(editor.getAttributes('textStyle').fontSize || '11');
                if (Number.parseFloat(e.target.value) !== appliedSize) inspect('font-size', () => applyFontSize(e.target.value), e.currentTarget);
              }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); inspect('font-size', () => applyFontSize(e.currentTarget.value), e.currentTarget); } }}
              aria-label="Font size in points"
              className="h-6 text-xs bg-white border border-[#d1d1d1] hover:border-[#a6a6a6] focus:border-[#185abd] rounded px-1 w-12 outline-none cursor-pointer"
            />
            <datalist id="lxoffice-font-sizes">{['8', '9', '10', '11', '12', '14', '16', '18', '20', '24', '28', '36', '48', '72'].map((size) => <option key={size} value={size} />)}</datalist>

            {/* Increase / Decrease Font Size */}
            <button
              onClick={showInfo('grow-font', () => {
                const next = Math.min(72, parseInt(fontSize, 10) + 1);
                applyFontSize(next.toString());
              })}
              title="Increase Font Size (Ctrl+>)"
              className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded font-bold text-xs flex items-center"
            >
              <span>A</span>
              <span className="text-[9px] text-[#185abd] font-bold">^</span>
            </button>
            <button
              onClick={showInfo('shrink-font', () => {
                const prev = Math.max(8, parseInt(fontSize, 10) - 1);
                applyFontSize(prev.toString());
              })}
              title="Decrease Font Size (Ctrl+<)"
              className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded font-bold text-xs flex items-center"
            >
              <span>A</span>
              <span className="text-[9px] text-[#185abd] font-bold">v</span>
            </button>

            <button ref={caseTrigger} onClick={() => setCaseMenuOpen(!caseMenuOpen)} title="Change Case" aria-label="Change Case" className="flex items-center rounded px-1 py-0.5 text-xs hover:bg-[#edebe9]">Aa<ChevronDown className="ml-0.5 h-2.5 w-2.5" /></button>
            <AnchoredPopover anchor={caseTrigger.current} open={caseMenuOpen} onClose={() => setCaseMenuOpen(false)} className="w-44 p-1">
              {([['sentence', 'Sentence case'], ['lower', 'lowercase'], ['upper', 'UPPERCASE'], ['capitalize', 'Capitalize Each Word'], ['toggle', 'tOGGLE cASE']] as const).map(([mode, label]) => <button key={mode} onClick={() => { setCaseMenuOpen(false); inspect('change-case', () => changeSelectedCase(editor, mode as CaseMode, navigator.language), caseTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">{label}</button>)}
            </AnchoredPopover>

            {/* Change Case / Clear Formatting */}
            <button
              onClick={showInfo('clear-formatting', () => onCommand('clear-formatting'))}
              title="Clear All Formatting"
              className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-xs text-slate-600"
            >
              A<span className="text-red-500 font-bold">⌫</span>
            </button>
          </div>

          {/* Bottom Row: B, I, U, Strike, Sub, Super, Highlight, Color */}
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

            <button
              onClick={showInfo('underline', () => onCommand('underline'))}
              title="Underline (Ctrl+U)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isUnderline ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
              }`}
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button ref={underlineTrigger} onClick={() => setUnderlineMenuOpen(!underlineMenuOpen)} title="Underline options" aria-label="Underline options" className="h-6 rounded px-0.5 hover:bg-[#edebe9]"><ChevronDown className="h-2.5 w-2.5" /></button>
            <AnchoredPopover anchor={underlineTrigger.current} open={underlineMenuOpen} onClose={() => setUnderlineMenuOpen(false)} className="w-44 p-1">
              {(['solid', 'double', 'dotted', 'dashed', 'wavy'] as UnderlineLineStyle[]).map((style) => <button key={style} onClick={() => { setUnderlineMenuOpen(false); inspect('underline-style', () => editor.chain().focus().setMark('underline', { lineStyle: style, lineColor: underlineColor }).run(), underlineTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs capitalize hover:bg-[#eaf2fc]">{style === 'solid' ? 'Single' : style}</button>)}
              <label className="flex items-center justify-between gap-2 border-t px-2 py-1.5 text-xs">Underline Color<input type="color" value={underlineColor} onChange={(event) => { const color = event.target.value; setUnderlineMenuOpen(false); inspect('underline-color', () => { setUnderlineColor(color); editor.chain().focus().setMark('underline', { lineStyle: editor.getAttributes('underline').lineStyle || 'solid', lineColor: color }).run(); }, underlineTrigger.current); }} className="h-6 w-8 cursor-pointer" /></label>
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

            <div className="h-4 w-[1px] bg-slate-300 mx-0.5" />

            {/* Highlight color */}
            <button
              onClick={showInfo('highlight', () => editor.chain().focus().toggleHighlight({ color: highlightColor }).run())}
              title="Text Highlight Color"
              className="flex flex-col items-center justify-center px-1 py-0.5 hover:bg-[#edebe9] rounded"
            >
              <Highlighter className="w-3.5 h-3.5 text-slate-700" />
              <div style={{ backgroundColor: highlightColor }} className="w-3.5 h-1 rounded-sm mt-0.5" />
            </button>
            <button ref={highlightTrigger} onClick={() => setColorMenu(colorMenu === 'highlight' ? null : 'highlight')} title="Choose highlight color" className="h-6 px-0.5 hover:bg-[#edebe9] rounded"><ChevronDown className="w-2.5 h-2.5" /></button>

            {/* Font color */}
            <button
              onClick={showInfo('font-color', () => editor.chain().focus().setColor(textColor).run())}
              title="Font Color"
              className="flex flex-col items-center justify-center px-1 py-0.5 hover:bg-[#edebe9] rounded"
            >
              <Baseline className="w-3.5 h-3.5 text-slate-800" />
              <div style={{ backgroundColor: textColor }} className="w-3.5 h-1 rounded-sm mt-0.5" />
            </button>
            <button ref={textColorTrigger} onClick={() => setColorMenu(colorMenu === 'text' ? null : 'text')} title="Choose font color" className="h-6 px-0.5 hover:bg-[#edebe9] rounded"><ChevronDown className="w-2.5 h-2.5" /></button>
          </div>
        </div>
        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Font</span>
          <button onClick={showInfo('font-dialog')} aria-label="Open Font dialog"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
        </div>
        <AnchoredPopover anchor={colorMenu === 'highlight' ? highlightTrigger.current : textColorTrigger.current} open={colorMenu !== null} onClose={() => setColorMenu(null)} className="w-56 p-3">
          <div className="text-xs font-semibold text-slate-700 mb-2">{colorMenu === 'highlight' ? 'Text Highlight Color' : 'Font Color'}</div>
          <div className="grid grid-cols-5 gap-1">
            {paletteColors.map((color) => <button key={color} style={{ backgroundColor: color }} title={color} aria-label={`Use ${color}`} onClick={() => {
              const isHighlight = colorMenu === 'highlight';
              setColorMenu(null);
              inspect(isHighlight ? 'highlight-color' : 'choose-font-color', () => {
                if (isHighlight) { setHighlightColor(color); editor.chain().focus().setHighlight({ color }).run(); }
                else { setTextColor(color); editor.chain().focus().setColor(color).run(); }
              }, isHighlight ? highlightTrigger.current : textColorTrigger.current);
            }} className="w-7 h-7 rounded-sm border border-slate-300 hover:outline hover:outline-2 hover:outline-[#185abd]" />)}
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 mt-3">More colors <input type="color" value={colorMenu === 'highlight' ? highlightColor : textColor} onChange={(event) => {
            const color = event.target.value;
            const isHighlight = colorMenu === 'highlight';
            setColorMenu(null);
            inspect(isHighlight ? 'highlight-color' : 'choose-font-color', () => {
              if (isHighlight) { setHighlightColor(color); editor.chain().focus().setHighlight({ color }).run(); }
              else { setTextColor(color); editor.chain().focus().setColor(color).run(); }
            }, isHighlight ? highlightTrigger.current : textColorTrigger.current);
          }} className="w-8 h-6 cursor-pointer" /></label>
        </AnchoredPopover>
      </div>

      {/* 3. PARAGRAPH GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex flex-col space-y-1 flex-1 justify-center">
          {/* Top Row: Bullets, Numbers, Indents, Marks */}
          <div className="flex items-center space-x-0.5">
            <button
              onClick={showInfo('bullets', () => onCommand('bullet-list'))}
              title="Bullets"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isBulletList ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={showInfo('numbering', () => onCommand('numbered-list'))}
              title="Numbering"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isOrderedList ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>

            <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

            <button
              onClick={showInfo('decrease-indent', () => editor.chain().focus().liftListItem('listItem').run())}
              title="Decrease Indent"
              className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded"
            >
              <Outdent className="w-3.5 h-3.5 text-slate-700" />
            </button>

            <button
              onClick={showInfo('increase-indent', () => editor.chain().focus().sinkListItem('listItem').run())}
              title="Increase Indent"
              className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded"
            >
              <Indent className="w-3.5 h-3.5 text-slate-700" />
            </button>

            <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

            <button
              onClick={showInfo('show-marks')}
              title="Show/Hide ¶ (Paragraph Marks)"
              className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded font-serif font-bold text-slate-700"
            >
              ¶
            </button>
          </div>

          {/* Bottom Row: Align Left, Center, Right, Justify */}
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
          </div>
        </div>
        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Paragraph</span>
          <button onClick={showInfo('paragraph-dialog')} aria-label="Open Paragraph dialog"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
        </div>
      </div>

      {/* 4. STYLES GALLERY */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-1.5 flex-1 py-1">
          {/* Normal Style */}
          <button
            onClick={showInfo('style-normal', () => applyHeading(0))}
            className={`h-[62px] w-[56px] bg-white border rounded flex flex-col items-center justify-center p-1 transition-all ${
              !editor.isActive('heading') ? 'border-[#185abd] bg-blue-50/40 ring-1 ring-[#185abd]' : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <span className="text-xs font-normal">AaBbCc</span>
            <span className="text-[10px] text-slate-500 mt-1">Normal</span>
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
            onClick={showInfo('style-title')}
            className="ribbon-style-extra h-[62px] w-[54px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
          >
            <span className="text-sm font-bold text-slate-900">AaBb</span>
            <span className="text-[10px] text-slate-500 mt-1">Title</span>
          </button>

          {/* Subtitle */}
          <button
            onClick={showInfo('style-subtitle')}
            className="ribbon-style-extra h-[62px] w-[54px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
          >
            <span className="text-xs italic text-slate-600">AaBb</span>
            <span className="text-[10px] text-slate-500 mt-1">Subtitle</span>
          </button>
          <button ref={stylesTrigger} onClick={() => setStylesMenuOpen(!stylesMenuOpen)} title="More styles" aria-label="More styles" className="ribbon-style-more hidden h-[62px] w-6 items-center justify-center rounded border border-slate-300 bg-white hover:bg-[#edebe9]"><ChevronDown className="w-4 h-4" /></button>
          <AnchoredPopover anchor={stylesTrigger.current} open={stylesMenuOpen} onClose={() => setStylesMenuOpen(false)} className="w-40 p-1">
            <button onClick={() => { setStylesMenuOpen(false); inspect('style-heading-2', () => applyHeading(2), stylesTrigger.current); }} className="ribbon-style-narrow-menu hidden w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Heading 2</button>
            <button onClick={() => { setStylesMenuOpen(false); inspect('style-title', undefined, stylesTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Title</button>
            <button onClick={() => { setStylesMenuOpen(false); inspect('style-subtitle', undefined, stylesTrigger.current); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Subtitle</button>
          </AnchoredPopover>
        </div>
        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Styles</span>
          <button onClick={showInfo('styles-pane')} aria-label="Open Styles pane"><CornerDownRight className="w-2.5 h-2.5 hover:text-black" /></button>
        </div>
      </div>

      {/* 5. EDITING GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1">
        <div className="flex flex-col space-y-0.5 flex-1 justify-center">
          <button
            onClick={showInfo('find')}
            title="Find (Ctrl+F)"
            className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
          >
            <Search className="w-3.5 h-3.5 text-[#185abd]" />
            <span>Find</span>
          </button>

          <button
            onClick={showInfo('replace')}
            title="Replace (Ctrl+H)"
            className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
          >
            <Replace className="w-3.5 h-3.5 text-slate-600" />
            <span>Replace</span>
          </button>

          <button
            onClick={showInfo('select-all', () => editor.chain().focus().selectAll().run())}
            title="Select All (Ctrl+A)"
            className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
          >
            <MousePointer className="w-3.5 h-3.5 text-slate-600" />
            <span>Select</span>
          </button>
        </div>
        <div className="w-full flex items-center justify-center text-[10px] text-[#707070] pt-0.5">
          <span>Editing</span>
        </div>
      </div>
    </div>
    {pendingCommand && <CommandInfoDialog
      command={homeCommandById[pendingCommand.id]}
      unavailableReason={pendingCommand.error || unavailableReason}
      canApply={!!pendingCommand.action}
      returnFocusTo={pendingCommand.trigger}
      onClose={() => setPendingCommand(null)}
      onApply={(repeat) => {
        if (unavailableReason || !pendingCommand.action) return;
        try {
          const result = pendingCommand.action(repeat);
          Promise.resolve(result).then(() => setPendingCommand(null)).catch((error: unknown) => setPendingCommand((current) => current ? { ...current, error: String(error) } : null));
        } catch (error) {
          setPendingCommand((current) => current ? { ...current, error: String(error) } : null);
        }
      }}
    />}
    <ClipboardPane open={clipboardPaneOpen} onClose={() => setClipboardPaneOpen(false)} onPaste={(entry) => inspect('paste', () => pasteEditor(editor, 'keep-source', entry))} />
  </>;
};
