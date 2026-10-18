import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search, X, Sparkles, FileText, Table2, Image, BookOpen, Mail, MessageSquare, PenLine, Palette, LayoutTemplate, ShieldCheck, Type, Calculator, Settings2, Accessibility, List } from 'lucide-react';
import { commandsForTab, specCommands, SpecCommand } from '../../specCatalog';
import { AnchoredPopover, OverlayPortal, overlayLayers } from '../Overlay/Overlay';
import { commandIdForSpec, CommandId } from '../../commands/registry';

const shortName = (name: string) => name.replace(/\s*\([^)]*\)/g, '').replace(/^(The |Custom )/, '');
const ribbonOnly = new Set(['Font Family Selection', 'Font Sizing', 'Incremental Sizing', 'Text Color Palette', 'Text Highlight Marker', 'Standard Paper Presets', 'Page Orientation', 'Word Count Statistics Dialog', 'Interactive 10×8 grid picker for rapid insertion']);
const status = (item: SpecCommand) => commandIdForSpec(item) ? 'Available' : ribbonOnly.has(item.title) ? 'Available in ribbon' : 'Planned';
const iconForGroup = (group: string) => {
  const name = group.toLowerCase();
  if (/table|grid/.test(name)) return Table2;
  if (/picture|visual|media|illustration|chart/.test(name)) return Image;
  if (/equation|math|formula/.test(name)) return Calculator;
  if (/mail|merge|bulk/.test(name)) return Mail;
  if (/comment|review|tracking|proof|linguistic/.test(name)) return MessageSquare;
  if (/draw|ink|shape/.test(name)) return PenLine;
  if (/design|color|background|style/.test(name)) return Palette;
  if (/layout|canvas|page|column|margin/.test(name)) return LayoutTemplate;
  if (/security|protect|privacy/.test(name)) return ShieldCheck;
  if (/accessibility|assistive/.test(name)) return Accessibility;
  if (/format|typography|text|font/.test(name)) return Type;
  if (/list|paragraph|outline/.test(name)) return List;
  if (/reference|citation|academic/.test(name)) return BookOpen;
  if (/option|preference|developer|automation/.test(name)) return Settings2;
  return FileText;
};

interface BrowserProps {
  open: boolean;
  onClose: () => void;
  activeTab: string;
  selectedCommand?: SpecCommand | null;
  onExecute: (id: CommandId) => void;
}

export const CommandBrowser: React.FC<BrowserProps> = ({ open, onClose, activeTab, selectedCommand, onExecute }) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<SpecCommand | null>(null);
  const [scope, setScope] = useState<'tab' | 'all'>('all');
  useEffect(() => {
    if (open) setSelected(selectedCommand || null);
  }, [open, selectedCommand]);
  const results = useMemo(() => {
    const pool = scope === 'tab' ? commandsForTab(activeTab) : specCommands;
    const needle = query.trim().toLocaleLowerCase();
    return needle ? pool.filter((item) => `${item.title} ${item.detail} ${item.group}`.toLocaleLowerCase().includes(needle)) : pool;
  }, [activeTab, query, scope]);

  if (!open) return null;
  return (
    <OverlayPortal><div style={{ zIndex: overlayLayers.dialog }} className="fixed inset-0 bg-black/30 flex items-start justify-center pt-20" onMouseDown={onClose}>
      <section className="bg-white rounded-md shadow-2xl border border-[#d4d4d4] w-[min(920px,94vw)] max-h-[min(720px,85vh)] flex flex-col text-[#242424]" onMouseDown={(event) => event.stopPropagation()} aria-label="All Word commands" role="dialog" aria-modal="true">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200">
          <Search className="w-5 h-5 text-[#185abd]" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search commands, tools, and formats" className="flex-1 outline-none text-sm" />
          <button onClick={onClose} aria-label="Close commands" className="p-1 hover:bg-slate-100 rounded"><X className="w-4 h-4" /></button>
        </div>
        <div className="px-5 py-2 flex items-center justify-between border-b border-slate-100 text-xs">
          <div className="flex gap-1">
            <button onClick={() => setScope('tab')} className={`px-3 py-1.5 rounded ${scope === 'tab' ? 'bg-[#eaf2fc] text-[#185abd] font-semibold' : 'hover:bg-slate-100'}`}>This tab</button>
            <button onClick={() => setScope('all')} className={`px-3 py-1.5 rounded ${scope === 'all' ? 'bg-[#eaf2fc] text-[#185abd] font-semibold' : 'hover:bg-slate-100'}`}>All commands</button>
          </div>
          <span className="text-slate-500">{results.length} commands · Specification catalog</span>
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="w-1/2 overflow-y-auto border-r border-slate-200 p-2">
            {results.map((item, index) => <button key={`${item.section}-${item.group}-${index}`} onClick={() => setSelected(item)} className={`w-full text-left px-3 py-2 rounded hover:bg-[#f3f7fc] ${selected === item ? 'bg-[#eaf2fc]' : ''}`}>
              <span className="block text-sm font-medium truncate">{shortName(item.title)}</span>
              <span className="block text-[11px] text-slate-500 truncate">{item.group}</span>
            </button>)}
          </div>
          <div className="w-1/2 p-6 overflow-y-auto">
            {selected ? <>
              <div className="text-xs uppercase tracking-wide text-[#185abd] font-semibold">{selected.group}</div>
              <h2 className="text-lg font-semibold mt-2 mb-3">{shortName(selected.title)}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{selected.detail}</p>
              {commandIdForSpec(selected) ? <button onClick={() => onExecute(commandIdForSpec(selected)!)} className="mt-5 px-4 py-2 bg-[#185abd] hover:bg-[#104a9b] text-white text-sm rounded">Run command</button> : <div className={`mt-5 inline-flex items-center gap-2 border text-xs px-3 py-2 rounded ${status(selected) === 'Planned' ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-blue-50 border-blue-200 text-blue-800'}`}><Sparkles className="w-3.5 h-3.5" /> {status(selected) === 'Planned' ? 'Planned command · interaction not yet implemented' : 'Available from its ribbon control'}</div>}
            </> : <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-sm px-5"><Search className="w-8 h-8 mb-3 text-slate-300" />Select a command to view its scope and implementation status.</div>}
          </div>
        </div>
      </section>
    </div></OverlayPortal>
  );
};

interface SpecRibbonProps {
  tab: string;
  onBrowse: (item?: SpecCommand) => void;
}

export const SpecRibbonTab: React.FC<SpecRibbonProps> = ({ tab, onBrowse }) => {
  const [openGroup, setOpenGroup] = useState<{ name: string; anchor: HTMLElement } | null>(null);
  const items = commandsForTab(tab);
  const groups = [...new Set(items.map((item) => item.group))];
  const toggleGroup = (name: string, event: React.MouseEvent<HTMLElement>) => {
    if (openGroup?.name === name) return setOpenGroup(null);
    setOpenGroup({ name, anchor: event.currentTarget });
  };
  return <div className="ribbon-panel ribbon-spec-panel flex items-stretch h-[96px] bg-[#fbfbfb] border-b border-[#e5e5e5] px-2 overflow-x-auto text-[#242424]">
    {groups.map((group) => {
      const groupItems = items.filter((item) => item.group === group);
      const Icon = iconForGroup(group);
      return <div key={group} className="ribbon-spec-group min-w-[210px] max-w-[250px] border-r border-[#e5e5e5] px-2 py-1 flex flex-col justify-between relative">
        <div className="h-[69px] flex items-stretch gap-1">
          <button onClick={(event) => toggleGroup(group, event)} className="w-[72px] flex flex-col items-center justify-center gap-0.5 rounded hover:bg-[#edebe9] text-center px-1" title={`Browse ${group}`}>
            <Icon className="w-6 h-6 text-[#185abd]" strokeWidth={1.5} />
            <span className="text-[10px] leading-tight max-w-[65px] line-clamp-2">{shortName(groupItems[0]?.title || group)}</span>
          </button>
          <div className="ribbon-spec-secondary flex-1 flex flex-col justify-center min-w-0">
            {groupItems.slice(1, 4).map((item, index) => <button key={`${item.title}-${index}`} onClick={(event) => toggleGroup(group, event)} title={item.detail} className="h-[21px] flex items-center gap-1.5 px-1 rounded hover:bg-[#edebe9] text-left text-[11px] min-w-0"><span className="w-3 h-3 border border-[#185abd] rounded-sm text-[#185abd] text-[8px] leading-[10px] text-center shrink-0">{index + 1}</span><span className="truncate">{shortName(item.title)}</span></button>)}
          </div>
        </div>
        <button onClick={(event) => toggleGroup(group, event)} className="flex items-center justify-center gap-1 text-[10px] text-[#707070] hover:text-[#185abd] truncate">{group}<ChevronDown className="w-3 h-3 shrink-0" /></button>
        <AnchoredPopover anchor={openGroup?.name === group ? openGroup.anchor : null} open={openGroup?.name === group} onClose={() => setOpenGroup(null)} className="w-[min(440px,90vw)] p-2">
          <div className="flex items-center justify-between px-2 py-1 border-b mb-1"><strong className="text-xs">{group}</strong><button onClick={() => setOpenGroup(null)} aria-label="Close menu"><X className="w-4 h-4" /></button></div>
          {groupItems.map((item, index) => <button key={`${item.title}-${index}`} onClick={() => { setOpenGroup(null); onBrowse(item); }} title={item.detail} className="block w-full text-left px-3 py-1.5 hover:bg-[#eaf2fc] rounded text-xs"><span>{shortName(item.title)}</span><span className="ml-2 text-[10px] text-slate-400">{status(item)}</span></button>)}
        </AnchoredPopover>
      </div>;
    })}
    <button onClick={() => onBrowse()} className="self-center ml-3 px-3 py-2 text-xs font-medium text-[#185abd] hover:bg-[#eaf2fc] rounded whitespace-nowrap">All commands</button>
  </div>;
};
