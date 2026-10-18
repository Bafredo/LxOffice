import React from 'react';
import { X, Check } from 'lucide-react';
import { Editor } from '@tiptap/react';

interface StylesPaneProps {
  open: boolean;
  onClose: () => void;
  editor: Editor | null;
  onApplyHeading: (level: 0 | 1 | 2 | 3) => void;
}

export const StylesPane: React.FC<StylesPaneProps> = ({
  open,
  onClose,
  editor,
  onApplyHeading,
}) => {
  if (!open || !editor) return null;

  const styles = [
    { id: 'normal', name: 'Normal', apply: () => onApplyHeading(0), preview: 'font-normal text-slate-800' },
    { id: 'no-spacing', name: 'No Spacing', apply: () => onApplyHeading(0), preview: 'font-normal text-slate-800 leading-none' },
    { id: 'h1', name: 'Heading 1', apply: () => onApplyHeading(1), preview: 'font-semibold text-lg text-[#1f4d78]' },
    { id: 'h2', name: 'Heading 2', apply: () => onApplyHeading(2), preview: 'font-semibold text-base text-[#2e74b5]' },
    { id: 'h3', name: 'Heading 3', apply: () => onApplyHeading(3), preview: 'font-semibold text-sm text-[#1f4d78]' },
    { id: 'title', name: 'Title', apply: () => onApplyHeading(1), preview: 'font-bold text-xl text-slate-900 tracking-tight' },
    { id: 'subtitle', name: 'Subtitle', apply: () => onApplyHeading(3), preview: 'italic text-slate-600' },
    { id: 'quote', name: 'Quote', apply: () => editor.chain().focus().toggleBlockquote().run(), preview: 'italic text-slate-700 border-l-2 border-[#185abd] pl-2' },
  ];

  return (
    <aside className="w-64 bg-[#f8f9fa] border-l border-slate-300 flex flex-col h-full shadow-lg z-20 select-none font-fluent text-xs">
      {/* Pane Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 bg-white">
        <span className="font-semibold text-slate-800">Styles</span>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-black">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Style List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {styles.map((style) => (
          <button
            key={style.id}
            onClick={style.apply}
            className="w-full text-left p-2 rounded hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all flex items-center justify-between group"
          >
            <div className={style.preview}>{style.name}</div>
            <span className="text-[10px] text-slate-400 group-hover:text-[#185abd]">Apply</span>
          </button>
        ))}
      </div>

      {/* Pane Footer */}
      <div className="p-2 border-t border-slate-200 bg-white flex justify-between">
        <button
          onClick={() => alert('New Style dialog: Create custom document styles.')}
          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-[11px] text-slate-700"
        >
          New Style
        </button>
        <button
          onClick={() => alert('Style Inspector: Inspect character and paragraph formatting.')}
          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-[11px] text-slate-700"
        >
          Inspect
        </button>
      </div>
    </aside>
  );
};
