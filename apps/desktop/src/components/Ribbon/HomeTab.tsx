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
import { CommandId } from '../../commands/registry';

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
  const textColorTrigger = useRef<HTMLButtonElement>(null);
  const highlightTrigger = useRef<HTMLButtonElement>(null);
  const stylesTrigger = useRef<HTMLButtonElement>(null);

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

  const copySelection = async (cut = false) => {
    const { from, to, empty } = editor.state.selection;
    if (empty) return;
    const selectedText = editor.state.doc.textBetween(from, to, '\n');
    try {
      await navigator.clipboard.writeText(selectedText);
      if (cut) editor.chain().focus().deleteSelection().run();
    } catch {
      editor.commands.focus();
      document.execCommand(cut ? 'cut' : 'copy');
    }
  };

  const pasteText = async () => {
    try {
      const text = await navigator.clipboard.readText();
      editor.chain().focus().insertContent(text).run();
    } catch {
      editor.commands.focus();
      document.execCommand('paste');
    }
  };

  return (
    <div className="ribbon-panel ribbon-home-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 select-none overflow-x-auto text-[11px] text-[#242424]">
      {/* 1. CLIPBOARD GROUP */}
      <div className="flex flex-col justify-between items-center px-1.5 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-1 flex-1">
          {/* Big Paste Button */}
          <button
            onClick={() => { void pasteText(); }}
            title="Paste (Ctrl+V)"
            className="flex flex-col items-center justify-center p-1.5 hover:bg-[#edebe9] active:bg-[#e1dfdd] rounded transition-colors group h-[64px] w-[50px]"
          >
            <div className="p-1 bg-amber-50 rounded border border-amber-200 group-hover:border-amber-300">
              <Clipboard className="w-5 h-5 text-amber-700" />
            </div>
            <span className="text-[10px] mt-1 flex items-center">
              Paste <ChevronDown className="w-2.5 h-2.5 ml-0.5" />
            </span>
          </button>

          {/* Small Stacked Buttons */}
          <div className="flex flex-col space-y-0.5">
            <button
              onClick={() => { void copySelection(true); }}
              title="Cut (Ctrl+X)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Scissors className="w-3.5 h-3.5 text-slate-600" />
              <span>Cut</span>
            </button>
            <button
              onClick={() => { void copySelection(); }}
              title="Copy (Ctrl+C)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Copy className="w-3.5 h-3.5 text-slate-600" />
              <span>Copy</span>
            </button>
            <button
              title="Format Painter (Ctrl+Shift+C)"
              className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
            >
              <Paintbrush className="w-3.5 h-3.5 text-amber-600" />
              <span>Format Painter</span>
            </button>
          </div>
        </div>
        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Clipboard</span>
          <CornerDownRight className="w-2.5 h-2.5 cursor-pointer hover:text-black" />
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
                setFontFamily(e.target.value);
                editor.chain().focus().setFontFamily(e.target.value).run();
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
              onBlur={(e) => applyFontSize(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyFontSize(e.currentTarget.value); } }}
              aria-label="Font size in points"
              className="h-6 text-xs bg-white border border-[#d1d1d1] hover:border-[#a6a6a6] focus:border-[#185abd] rounded px-1 w-12 outline-none cursor-pointer"
            />
            <datalist id="lxoffice-font-sizes">{['8', '9', '10', '11', '12', '14', '16', '18', '20', '24', '28', '36', '48', '72'].map((size) => <option key={size} value={size} />)}</datalist>

            {/* Increase / Decrease Font Size */}
            <button
              onClick={() => {
                const next = Math.min(72, parseInt(fontSize, 10) + 1);
                applyFontSize(next.toString());
              }}
              title="Increase Font Size (Ctrl+>)"
              className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded font-bold text-xs flex items-center"
            >
              <span>A</span>
              <span className="text-[9px] text-[#185abd] font-bold">^</span>
            </button>
            <button
              onClick={() => {
                const prev = Math.max(8, parseInt(fontSize, 10) - 1);
                applyFontSize(prev.toString());
              }}
              title="Decrease Font Size (Ctrl+<)"
              className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded font-bold text-xs flex items-center"
            >
              <span>A</span>
              <span className="text-[9px] text-[#185abd] font-bold">v</span>
            </button>

            {/* Change Case / Clear Formatting */}
            <button
              onClick={() => onCommand('clear-formatting')}
              title="Clear All Formatting"
              className="px-1.5 py-0.5 hover:bg-[#edebe9] rounded text-xs text-slate-600"
            >
              A<span className="text-red-500 font-bold">⌫</span>
            </button>
          </div>

          {/* Bottom Row: B, I, U, Strike, Sub, Super, Highlight, Color */}
          <div className="flex items-center space-x-0.5">
            <button
              onClick={() => onCommand('bold')}
              title="Bold (Ctrl+B)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isBold ? 'bg-[#c7e0f4] text-[#185abd] font-bold border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
              }`}
            >
              <Bold className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>

            <button
              onClick={() => onCommand('italic')}
              title="Italic (Ctrl+I)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isItalic ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
              }`}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('underline')}
              title="Underline (Ctrl+U)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isUnderline ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
              }`}
            >
              <Underline className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('strike')}
              title="Strikethrough"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isStrike ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
              }`}
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('subscript')}
              title="Subscript (Ctrl+=)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isSubscript ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9] text-slate-800'
              }`}
            >
              <Subscript className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('superscript')}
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
              onClick={() => editor.chain().focus().toggleHighlight({ color: highlightColor }).run()}
              title="Text Highlight Color"
              className="flex flex-col items-center justify-center px-1 py-0.5 hover:bg-[#edebe9] rounded"
            >
              <Highlighter className="w-3.5 h-3.5 text-slate-700" />
              <div style={{ backgroundColor: highlightColor }} className="w-3.5 h-1 rounded-sm mt-0.5" />
            </button>
            <button ref={highlightTrigger} onClick={() => setColorMenu(colorMenu === 'highlight' ? null : 'highlight')} title="Choose highlight color" className="h-6 px-0.5 hover:bg-[#edebe9] rounded"><ChevronDown className="w-2.5 h-2.5" /></button>

            {/* Font color */}
            <button
              onClick={() => editor.chain().focus().setColor(textColor).run()}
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
          <CornerDownRight className="w-2.5 h-2.5 cursor-pointer hover:text-black" />
        </div>
        <AnchoredPopover anchor={colorMenu === 'highlight' ? highlightTrigger.current : textColorTrigger.current} open={colorMenu !== null} onClose={() => setColorMenu(null)} className="w-56 p-3">
          <div className="text-xs font-semibold text-slate-700 mb-2">{colorMenu === 'highlight' ? 'Text Highlight Color' : 'Font Color'}</div>
          <div className="grid grid-cols-5 gap-1">
            {paletteColors.map((color) => <button key={color} style={{ backgroundColor: color }} title={color} aria-label={`Use ${color}`} onClick={() => {
              if (colorMenu === 'highlight') { setHighlightColor(color); editor.chain().focus().setHighlight({ color }).run(); }
              else { setTextColor(color); editor.chain().focus().setColor(color).run(); }
              setColorMenu(null);
            }} className="w-7 h-7 rounded-sm border border-slate-300 hover:outline hover:outline-2 hover:outline-[#185abd]" />)}
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 mt-3">More colors <input type="color" value={colorMenu === 'highlight' ? highlightColor : textColor} onChange={(event) => {
            const color = event.target.value;
            if (colorMenu === 'highlight') { setHighlightColor(color); editor.chain().focus().setHighlight({ color }).run(); }
            else { setTextColor(color); editor.chain().focus().setColor(color).run(); }
          }} className="w-8 h-6 cursor-pointer" /></label>
        </AnchoredPopover>
      </div>

      {/* 3. PARAGRAPH GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex flex-col space-y-1 flex-1 justify-center">
          {/* Top Row: Bullets, Numbers, Indents, Marks */}
          <div className="flex items-center space-x-0.5">
            <button
              onClick={() => onCommand('bullet-list')}
              title="Bullets"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isBulletList ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('numbered-list')}
              title="Numbering"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isOrderedList ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>

            <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

            <button
              onClick={() => editor.chain().focus().liftListItem('listItem').run()}
              title="Decrease Indent"
              className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded"
            >
              <Outdent className="w-3.5 h-3.5 text-slate-700" />
            </button>

            <button
              onClick={() => editor.chain().focus().sinkListItem('listItem').run()}
              title="Increase Indent"
              className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded"
            >
              <Indent className="w-3.5 h-3.5 text-slate-700" />
            </button>

            <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

            <button
              title="Show/Hide ¶ (Paragraph Marks)"
              className="p-1 w-6 h-6 flex items-center justify-center hover:bg-[#edebe9] rounded font-serif font-bold text-slate-700"
            >
              ¶
            </button>
          </div>

          {/* Bottom Row: Align Left, Center, Right, Justify */}
          <div className="flex items-center space-x-0.5">
            <button
              onClick={() => onCommand('align-left')}
              title="Align Left (Ctrl+L)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isAlignLeft ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
              }`}
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('align-center')}
              title="Align Center (Ctrl+E)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isAlignCenter ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
              }`}
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('align-right')}
              title="Align Right (Ctrl+R)"
              className={`p-1 w-6 h-6 flex items-center justify-center rounded transition-colors ${
                isAlignRight ? 'bg-[#c7e0f4] text-[#185abd] border border-[#a2c8e8]' : 'hover:bg-[#edebe9]'
              }`}
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onCommand('justify')}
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
          <CornerDownRight className="w-2.5 h-2.5 cursor-pointer hover:text-black" />
        </div>
      </div>

      {/* 4. STYLES GALLERY */}
      <div className="flex flex-col justify-between items-center px-2 py-1 border-r border-[#e5e5e5]">
        <div className="flex items-center space-x-1.5 flex-1 py-1">
          {/* Normal Style */}
          <button
            onClick={() => applyHeading(0)}
            className={`h-[62px] w-[56px] bg-white border rounded flex flex-col items-center justify-center p-1 transition-all ${
              !editor.isActive('heading') ? 'border-[#185abd] bg-blue-50/40 ring-1 ring-[#185abd]' : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <span className="text-xs font-normal">AaBbCc</span>
            <span className="text-[10px] text-slate-500 mt-1">Normal</span>
          </button>

          {/* Heading 1 */}
          <button
            onClick={() => applyHeading(1)}
            className={`h-[62px] w-[62px] bg-white border rounded flex flex-col items-center justify-center p-1 transition-all ${
              editor.isActive('heading', { level: 1 }) ? 'border-[#185abd] bg-blue-50/40 ring-1 ring-[#185abd]' : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <span className="text-sm font-semibold text-[#1f4d78]">AaBbCc</span>
            <span className="text-[10px] text-slate-500 mt-1">Heading 1</span>
          </button>

          {/* Heading 2 */}
          <button
            onClick={() => applyHeading(2)}
            className={`h-[62px] w-[62px] bg-white border rounded flex flex-col items-center justify-center p-1 transition-all ${
              editor.isActive('heading', { level: 2 }) ? 'border-[#185abd] bg-blue-50/40 ring-1 ring-[#185abd]' : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <span className="text-xs font-semibold text-[#2e74b5]">AaBbCc</span>
            <span className="text-[10px] text-slate-500 mt-1">Heading 2</span>
          </button>

          {/* Title */}
          <button
            onClick={() => applyHeading(1)}
            className="ribbon-style-extra h-[62px] w-[54px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
          >
            <span className="text-sm font-bold text-slate-900">AaBb</span>
            <span className="text-[10px] text-slate-500 mt-1">Title</span>
          </button>

          {/* Subtitle */}
          <button
            onClick={() => applyHeading(3)}
            className="ribbon-style-extra h-[62px] w-[54px] bg-white border border-slate-300 hover:border-slate-400 rounded flex flex-col items-center justify-center p-1"
          >
            <span className="text-xs italic text-slate-600">AaBb</span>
            <span className="text-[10px] text-slate-500 mt-1">Subtitle</span>
          </button>
          <button ref={stylesTrigger} onClick={() => setStylesMenuOpen(!stylesMenuOpen)} title="More styles" aria-label="More styles" className="ribbon-style-more hidden h-[62px] w-6 items-center justify-center rounded border border-slate-300 bg-white hover:bg-[#edebe9]"><ChevronDown className="w-4 h-4" /></button>
          <AnchoredPopover anchor={stylesTrigger.current} open={stylesMenuOpen} onClose={() => setStylesMenuOpen(false)} className="w-40 p-1">
            <button onClick={() => { applyHeading(1); setStylesMenuOpen(false); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Title</button>
            <button onClick={() => { applyHeading(3); setStylesMenuOpen(false); }} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[#eaf2fc]">Subtitle</button>
          </AnchoredPopover>
        </div>
        <div className="w-full flex items-center justify-between text-[10px] text-[#707070] pt-0.5">
          <span className="mx-auto">Styles</span>
          <CornerDownRight className="w-2.5 h-2.5 cursor-pointer hover:text-black" />
        </div>
      </div>

      {/* 5. EDITING GROUP */}
      <div className="flex flex-col justify-between items-center px-2 py-1">
        <div className="flex flex-col space-y-0.5 flex-1 justify-center">
          <button
            onClick={() => {
              const query = prompt('Find text in document:');
              if (query) (window as any).find?.(query);
            }}
            title="Find (Ctrl+F)"
            className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
          >
            <Search className="w-3.5 h-3.5 text-[#185abd]" />
            <span>Find</span>
          </button>

          <button
            onClick={() => {
              const findText = prompt('Find:');
              if (!findText) return;
              const replaceText = prompt('Replace with:');
              if (replaceText !== null) {
                const content = editor.getHTML();
                editor.commands.setContent(content.replaceAll(findText, replaceText));
              }
            }}
            title="Replace (Ctrl+H)"
            className="flex items-center space-x-1.5 px-2 py-0.5 hover:bg-[#edebe9] rounded text-[11px]"
          >
            <Replace className="w-3.5 h-3.5 text-slate-600" />
            <span>Replace</span>
          </button>

          <button
            onClick={() => editor.chain().focus().selectAll().run()}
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
  );
};
