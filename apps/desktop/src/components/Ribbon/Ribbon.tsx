import React, { useEffect, useState } from 'react';
import { ChevronUp, ChevronDown, Search } from 'lucide-react';
import { Editor } from '@tiptap/react';
import { HomeTab } from './HomeTab';
import { InsertTab } from './InsertTab';
import { LayoutTab } from './LayoutTab';
import { ViewTab } from './ViewTab';
import { PictureFormatTab } from './PictureFormatTab';
import { ShapeFormatTab } from './ShapeFormatTab';
import { HeaderFooterTab } from './HeaderFooterTab';
import { SpecRibbonTab } from './SpecCommands';
import { SpecCommand } from '../../specCatalog';
import { RibbonTab, PageSetup, ViewMode } from '../../types';
import { AnchoredPopover } from '../Overlay/Overlay';
import { CommandId } from '../../commands/registry';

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
  onBrowseCommands: (tab: RibbonTab, item?: SpecCommand) => void;
  onCommand: (id: CommandId) => void;
  onStartDrawShape?: (shapeType: any) => void;
  isEditingHeaderFooter?: boolean;
  onCloseHeaderFooter?: () => void;
  onEditHeaderFooter?: (section?: 'header' | 'footer') => void;
  documentTitle?: string;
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
  onBrowseCommands,
  onCommand,
  onStartDrawShape,
  isEditingHeaderFooter,
  onCloseHeaderFooter,
  onEditHeaderFooter,
  documentTitle,
}) => {
  const [activeTab, setActiveTab] = useState<RibbonTab>('home');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [inTable, setInTable] = useState(false);
  const [inPicture, setInPicture] = useState(false);
  const [inShape, setInShape] = useState(false);
  const [showContextual, setShowContextual] = useState(false);
  const contextualTrigger = React.useRef<HTMLButtonElement>(null);
  const ribbonRef = React.useRef<HTMLDivElement>(null);
  const [ribbonWidth, setRibbonWidth] = useState(1280);

  useEffect(() => {
    const ribbon = ribbonRef.current;
    if (!ribbon) return;
    const observer = new ResizeObserver(([entry]) => setRibbonWidth(entry.contentRect.width));
    observer.observe(ribbon);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!editor) return;
    const updateContext = () => {
      const tableActive = editor.isActive('table');
      const pictureActive = editor.isActive('image');
      const shapeActive = editor.isActive('shape');

      setInTable(tableActive);
      setInPicture(pictureActive);
      setInShape(shapeActive);

      if (shapeActive) {
        setActiveTab((prev) => (prev !== 'shape-format' ? 'shape-format' : prev));
      } else if (pictureActive) {
        setActiveTab((prev) => (prev !== 'picture-format' ? 'picture-format' : prev));
      }
    };
    updateContext();
    editor.on('selectionUpdate', updateContext);
    editor.on('transaction', updateContext);
    return () => {
      editor.off('selectionUpdate', updateContext);
      editor.off('transaction', updateContext);
    };
  }, [editor]);

  useEffect(() => {
    if (isEditingHeaderFooter) {
      setActiveTab('header-footer');
      if (isCollapsed) setIsCollapsed(false);
    }
  }, [isEditingHeaderFooter, isCollapsed]);

  const tabs: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'insert', label: 'Insert' },
    { id: 'draw', label: 'Draw' },
    { id: 'design', label: 'Design' },
    { id: 'layout', label: 'Layout' },
    { id: 'references', label: 'References' },
    { id: 'mailings', label: 'Mailings' },
    { id: 'review', label: 'Review' },
    { id: 'view', label: 'View' },
    { id: 'help', label: 'Help' },
    { id: 'developer', label: 'Developer' },
  ];
  const contextualTabs: { id: RibbonTab; label: string }[] = [
    { id: 'table-design', label: 'Table Design' },
    { id: 'table-layout', label: 'Table Layout' },
    { id: 'picture-format', label: 'Picture Format' },
    { id: 'shape-format', label: 'Shape Format' },
    { id: 'chart-design', label: 'Chart Design' },
    { id: 'header-footer', label: 'Header & Footer' },
    { id: 'equation-tools', label: 'Equation Tools' },
  ];
  const compact = ribbonWidth < 900;
  const medium = ribbonWidth < 1120;
  const primaryTabIds: RibbonTab[] = compact
    ? ['home', 'insert', 'layout', 'review', 'view']
    : medium
      ? ['home', 'insert', 'design', 'layout', 'references', 'review', 'view']
      : tabs.map((tab) => tab.id);
  const visibleTabs = tabs.filter((tab) => primaryTabIds.includes(tab.id) || tab.id === activeTab);
  const overflowTabs = tabs.filter((tab) => !visibleTabs.some((visible) => visible.id === tab.id));
  const activeContextualTab = contextualTabs.find((tab) => tab.id === activeTab);
  const showTableTabs = inTable && !compact;
  const showPictureTab = (inPicture || activeTab === 'picture-format') && !compact;
  const showShapeTab = (inShape || activeTab === 'shape-format') && !compact;

  return (
    <div ref={ribbonRef} className="app-ribbon flex flex-col bg-[#f3f2f1] border-b border-[#e5e5e5] select-none text-xs">
      {/* Ribbon Tab Bar */}
      <div className="flex items-center justify-between px-2 pt-0.5 border-b border-[#e5e5e5]">
        <div className="flex items-center space-x-0.5 min-w-0 flex-1 overflow-hidden">
          {/* File Tab Button (Special Word Blue) */}
          <button
            onClick={onOpenFileMenu}
            className="px-3.5 py-1.5 bg-[#185abd] hover:bg-[#104a9b] text-white font-medium rounded-t-sm transition-colors text-xs tracking-wide mr-1 shrink-0"
          >
            File
          </button>

          {/* Regular Ribbon Tabs */}
          {visibleTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (isCollapsed) setIsCollapsed(false);
                }}
                className={`px-3 py-1.5 font-normal rounded-t-sm transition-all text-xs relative whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#fbfbfb] text-[#185abd] font-semibold border-t-2 border-t-[#185abd]'
                    : 'text-slate-700 hover:bg-[#edebe9] hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          {showShapeTab && (
            <button
              onClick={() => setActiveTab('shape-format')}
              className={`px-2.5 py-1.5 text-xs border-t-2 border-blue-600 whitespace-nowrap shrink-0 font-medium ${
                activeTab === 'shape-format'
                  ? 'bg-white text-[#185abd] font-semibold shadow-sm'
                  : 'text-blue-700 hover:bg-blue-50'
              }`}
            >
              Shape Format
            </button>
          )}
          {showPictureTab && (
            <button
              onClick={() => setActiveTab('picture-format')}
              className={`px-2.5 py-1.5 text-xs border-t-2 border-violet-600 whitespace-nowrap shrink-0 font-medium ${
                activeTab === 'picture-format'
                  ? 'bg-white text-violet-700 font-semibold shadow-sm'
                  : 'text-violet-700 hover:bg-violet-50'
              }`}
            >
              Picture Format
            </button>
          )}
          {(isEditingHeaderFooter || activeTab === 'header-footer') && (
            <button
              onClick={() => setActiveTab('header-footer')}
              className={`px-2.5 py-1.5 text-xs border-t-2 border-indigo-600 whitespace-nowrap shrink-0 font-medium ${
                activeTab === 'header-footer'
                  ? 'bg-white text-indigo-700 font-semibold shadow-sm'
                  : 'text-indigo-700 hover:bg-indigo-50'
              }`}
            >
              Header & Footer
            </button>
          )}
          {activeContextualTab && !['shape-format', 'picture-format', 'header-footer'].includes(activeContextualTab.id) && (
            <button
              onClick={() => setActiveTab(activeContextualTab.id)}
              className="px-2 py-1.5 text-xs border-t-2 border-purple-500 whitespace-nowrap shrink-0 bg-white text-purple-800 font-semibold"
            >
              {activeContextualTab.label}
            </button>
          )}
          {showTableTabs && contextualTabs.slice(0, 2).filter((tab) => tab.id !== activeTab).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-2 py-1.5 text-xs border-t-2 border-purple-500 whitespace-nowrap shrink-0 text-purple-700 hover:bg-purple-50"
            >
              {tab.label}
            </button>
          ))}
          <div className="relative shrink-0">
            <button ref={contextualTrigger} onClick={() => setShowContextual(!showContextual)} className="px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-100 whitespace-nowrap" aria-label={medium ? 'More ribbon tabs' : 'Contextual tabs'}>{medium ? 'More ▾' : 'Contextual ▾'}</button>
            <AnchoredPopover anchor={contextualTrigger.current} open={showContextual} onClose={() => setShowContextual(false)} className="w-44 max-h-[70vh] overflow-y-auto py-1">
              {overflowTabs.map((tab) => <button key={tab.id} onClick={() => { setActiveTab(tab.id); setShowContextual(false); if (isCollapsed) setIsCollapsed(false); }} className="block w-full text-left px-3 py-1.5 text-xs hover:bg-[#eaf2fc]">{tab.label}</button>)}
              {overflowTabs.length > 0 && <div className="my-1 border-t border-[#e5e5e5]" />}
              {contextualTabs.map((tab) => <button key={tab.id} onClick={() => { setActiveTab(tab.id); setShowContextual(false); }} className="block w-full text-left px-3 py-1.5 text-xs hover:bg-[#eaf2fc]">{tab.label}</button>)}
            </AnchoredPopover>
          </div>
        </div>

        <button onClick={() => onBrowseCommands(activeTab)} title="Find commands" aria-label="Find commands" className="ml-2 mr-2 px-2 py-1 text-[#185abd] hover:bg-[#e5eefb] rounded text-xs whitespace-nowrap shrink-0">{compact ? <Search className="w-4 h-4" /> : 'Find commands'}</button>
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
          {activeTab === 'home' && <HomeTab editor={editor} onCommand={onCommand} />}
          {activeTab === 'insert' && (
            <InsertTab
              editor={editor}
              onStartDrawShape={onStartDrawShape}
              onEditHeaderFooter={onEditHeaderFooter}
            />
          )}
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
          {activeTab === 'picture-format' && <PictureFormatTab editor={editor} />}
          {activeTab === 'shape-format' && <ShapeFormatTab editor={editor} />}
          {activeTab === 'header-footer' && (
            <HeaderFooterTab
              pageSetup={pageSetup}
              documentTitle={documentTitle || 'Document'}
              onUpdatePageSetup={onUpdatePageSetup}
              onCloseHeaderFooter={onCloseHeaderFooter || (() => setActiveTab('home'))}
            />
          )}
          {!['home', 'insert', 'layout', 'view', 'picture-format', 'shape-format', 'header-footer'].includes(activeTab) && (
            <SpecRibbonTab tab={activeTab} onBrowse={(item) => onBrowseCommands(activeTab, item)} />
          )}
        </div>
      )}
    </div>
  );
};
