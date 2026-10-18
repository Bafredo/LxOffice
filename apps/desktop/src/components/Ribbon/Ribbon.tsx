import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Editor } from '@tiptap/react';
import { HomeTab } from './HomeTab';
import { InsertTab } from './InsertTab';
import { LayoutTab } from './LayoutTab';
import { ViewTab } from './ViewTab';
import { RibbonTab, PageSetup, ViewMode } from '../../types';

interface RibbonProps {
  editor: Editor | null;
  onOpenFileMenu: () => void;
  pageSetup: PageSetup;
  onUpdatePageSetup: (updates: Partial<PageSetup>) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
}

export const Ribbon: React.FC<RibbonProps> = ({
  editor,
  onOpenFileMenu,
  pageSetup,
  onUpdatePageSetup,
  viewMode,
  onChangeViewMode,
  showRuler,
  onToggleRuler,
  zoom,
  onChangeZoom,
}) => {
  const [activeTab, setActiveTab] = useState<RibbonTab>('home');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const tabs: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'insert', label: 'Insert' },
    { id: 'layout', label: 'Layout' },
    { id: 'references', label: 'References' },
    { id: 'review', label: 'Review' },
    { id: 'view', label: 'View' },
    { id: 'help', label: 'Help' },
  ];

  return (
    <div className="flex flex-col bg-[#f3f2f1] border-b border-[#e5e5e5] select-none text-xs">
      {/* Ribbon Tab Bar */}
      <div className="flex items-center justify-between px-2 pt-0.5 border-b border-[#e5e5e5]">
        <div className="flex items-center space-x-0.5">
          {/* File Tab Button (Special Word Blue) */}
          <button
            onClick={onOpenFileMenu}
            className="px-3.5 py-1.5 bg-[#185abd] hover:bg-[#104a9b] text-white font-medium rounded-t-sm transition-colors text-xs tracking-wide mr-1"
          >
            File
          </button>

          {/* Regular Ribbon Tabs */}
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (isCollapsed) setIsCollapsed(false);
                }}
                className={`px-3 py-1.5 font-normal rounded-t-sm transition-all text-xs relative ${
                  isActive
                    ? 'bg-[#fbfbfb] text-[#185abd] font-semibold border-t-2 border-t-[#185abd]'
                    : 'text-slate-700 hover:bg-[#edebe9] hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Ribbon collapse toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? 'Show Ribbon' : 'Collapse Ribbon'}
          className="p-1 hover:bg-[#edebe9] rounded text-slate-600 transition-colors"
        >
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Ribbon Command Container */}
      {!isCollapsed && (
        <div>
          {activeTab === 'home' && <HomeTab editor={editor} />}
          {activeTab === 'insert' && <InsertTab editor={editor} />}
          {activeTab === 'layout' && (
            <LayoutTab pageSetup={pageSetup} onUpdatePageSetup={onUpdatePageSetup} />
          )}
          {activeTab === 'view' && (
            <ViewTab
              viewMode={viewMode}
              onChangeViewMode={onChangeViewMode}
              showRuler={showRuler}
              onToggleRuler={onToggleRuler}
              zoom={zoom}
              onChangeZoom={onChangeZoom}
            />
          )}
          {(activeTab === 'references' || activeTab === 'review' || activeTab === 'help') && (
            <div className="h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] flex items-center justify-center text-xs text-slate-500">
              <span className="capitalize">{activeTab}</span> tools available in document editing mode.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
