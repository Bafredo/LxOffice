import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Editor } from '@tiptap/react';
import { OverlayPortal, overlayLayers } from '../Overlay/Overlay';

interface FindReplaceDialogProps {
  open: boolean;
  initialTab?: 'find' | 'replace' | 'goto';
  onClose: () => void;
  editor: Editor | null;
}

export const FindReplaceDialog: React.FC<FindReplaceDialogProps> = ({
  open,
  initialTab = 'find',
  onClose,
  editor,
}) => {
  const [activeTab, setActiveTab] = useState<'find' | 'replace' | 'goto'>(initialTab);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  if (!open || !editor) return null;

  const handleFindNext = () => {
    if (!findText) return;
    try {
      const found = (window as any).find?.(findText, matchCase, false, true, wholeWord);
      if (found) {
        setStatusMessage('Found match.');
      } else {
        setStatusMessage('Reached the end of document.');
      }
    } catch (e) {
      // Fallback text search
      setStatusMessage(`Searching for "${findText}"`);
    }
  };

  const handleReplace = () => {
    if (!findText) return;
    const content = editor.getHTML();
    let regexFlags = 'g';
    if (!matchCase) regexFlags += 'i';

    let pattern = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (wholeWord) pattern = `\\b${pattern}\\b`;

    const regex = new RegExp(pattern, regexFlags);
    if (regex.test(content)) {
      const updated = content.replace(regex, replaceText);
      editor.commands.setContent(updated);
      setStatusMessage('Replaced match.');
    } else {
      setStatusMessage('No matches found to replace.');
    }
  };

  const handleReplaceAll = () => {
    if (!findText) return;
    const content = editor.getHTML();
    let regexFlags = 'g';
    if (!matchCase) regexFlags += 'i';

    let pattern = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (wholeWord) pattern = `\\b${pattern}\\b`;

    const regex = new RegExp(pattern, regexFlags);
    const matches = content.match(regex);
    const count = matches ? matches.length : 0;

    if (count > 0) {
      const updated = content.replace(regex, replaceText);
      editor.commands.setContent(updated);
      setStatusMessage(`All done. We made ${count} replacement${count === 1 ? '' : 's'}.`);
    } else {
      setStatusMessage('No matches found.');
    }
  };

  return (
    <OverlayPortal>
      <div
        className="fixed inset-0 flex items-center justify-center bg-black/40 p-4 select-none font-fluent text-xs"
        style={{ zIndex: overlayLayers.dialog }}
        onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="w-full max-w-lg rounded bg-[#f0f0f0] border border-slate-300 shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#185abd] text-white">
            <span className="font-semibold text-xs">Find and Replace</span>
            <button onClick={onClose} className="p-0.5 hover:bg-white/20 rounded">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tab Selector */}
          <div className="flex border-b border-slate-300 bg-slate-200 px-3 pt-1">
            <button
              onClick={() => setActiveTab('find')}
              className={`px-4 py-1 rounded-t border-t border-x transition-colors ${
                activeTab === 'find'
                  ? 'bg-white border-slate-300 font-semibold text-slate-800'
                  : 'border-transparent text-slate-600 hover:text-black'
              }`}
            >
              Find
            </button>
            <button
              onClick={() => setActiveTab('replace')}
              className={`px-4 py-1 rounded-t border-t border-x transition-colors ${
                activeTab === 'replace'
                  ? 'bg-white border-slate-300 font-semibold text-slate-800'
                  : 'border-transparent text-slate-600 hover:text-black'
              }`}
            >
              Replace
            </button>
            <button
              onClick={() => setActiveTab('goto')}
              className={`px-4 py-1 rounded-t border-t border-x transition-colors ${
                activeTab === 'goto'
                  ? 'bg-white border-slate-300 font-semibold text-slate-800'
                  : 'border-transparent text-slate-600 hover:text-black'
              }`}
            >
              Go To
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-white space-y-3">
            {activeTab !== 'goto' ? (
              <>
                <div className="flex items-center space-x-2">
                  <label className="w-24 text-slate-700 font-medium">Find what:</label>
                  <input
                    type="text"
                    value={findText}
                    autoFocus
                    onChange={(e) => setFindText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleFindNext(); }}
                    className="flex-1 h-7 border border-slate-300 rounded px-2 outline-none focus:border-[#185abd]"
                  />
                </div>

                {activeTab === 'replace' && (
                  <div className="flex items-center space-x-2">
                    <label className="w-24 text-slate-700 font-medium">Replace with:</label>
                    <input
                      type="text"
                      value={replaceText}
                      onChange={(e) => setReplaceText(e.target.value)}
                      className="flex-1 h-7 border border-slate-300 rounded px-2 outline-none focus:border-[#185abd]"
                    />
                  </div>
                )}

                {/* Options */}
                <div className="pt-2 flex items-center space-x-6 text-slate-700">
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={matchCase}
                      onChange={(e) => setMatchCase(e.target.checked)}
                    />
                    <span>Match case</span>
                  </label>

                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wholeWord}
                      onChange={(e) => setWholeWord(e.target.checked)}
                    />
                    <span>Find whole words only</span>
                  </label>
                </div>

                {/* Status Message */}
                {statusMessage && (
                  <div className="text-xs text-[#185abd] bg-blue-50 px-2 py-1 rounded border border-blue-100">
                    {statusMessage}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start space-x-4">
                  <div className="w-1/2">
                    <label className="font-semibold text-slate-700 block mb-1">Go to what:</label>
                    <select className="w-full h-24 border border-slate-300 rounded p-1 outline-none" size={4} defaultValue="page">
                      <option value="page">Page</option>
                      <option value="section">Section</option>
                      <option value="line">Line</option>
                      <option value="bookmark">Bookmark</option>
                      <option value="heading">Heading</option>
                    </select>
                  </div>
                  <div className="w-1/2 space-y-2">
                    <label className="font-semibold text-slate-700 block">Enter page number:</label>
                    <input type="text" placeholder="e.g. 1" className="w-full h-7 border border-slate-300 rounded px-2" />
                    <p className="text-[11px] text-slate-500">Enter + or - to move relative to current position.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end space-x-2 px-4 py-2.5 bg-[#f0f0f0] border-t border-slate-300">
            {activeTab === 'find' && (
              <button
                onClick={handleFindNext}
                disabled={!findText}
                className="px-4 py-1.5 bg-[#185abd] hover:bg-[#104a9b] text-white font-medium rounded shadow-sm text-xs disabled:opacity-50"
              >
                Find Next
              </button>
            )}

            {activeTab === 'replace' && (
              <>
                <button
                  onClick={handleFindNext}
                  disabled={!findText}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded text-xs disabled:opacity-50"
                >
                  Find Next
                </button>
                <button
                  onClick={handleReplace}
                  disabled={!findText}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded text-xs disabled:opacity-50"
                >
                  Replace
                </button>
                <button
                  onClick={handleReplaceAll}
                  disabled={!findText}
                  className="px-3 py-1.5 bg-[#185abd] hover:bg-[#104a9b] text-white font-medium rounded shadow-sm text-xs disabled:opacity-50"
                >
                  Replace All
                </button>
              </>
            )}

            {activeTab === 'goto' && (
              <button
                onClick={onClose}
                className="px-4 py-1.5 bg-[#185abd] hover:bg-[#104a9b] text-white font-medium rounded shadow-sm text-xs"
              >
                Go To
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </OverlayPortal>
  );
};
