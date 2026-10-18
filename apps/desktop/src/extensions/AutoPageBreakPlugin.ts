import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

export interface AutoPageBreakState {
  decorations: DecorationSet;
  breakCount: number;
  breakPositions: number[];
}

export const autoPageBreakPluginKey = new PluginKey<AutoPageBreakState>('autoPageBreak');

export function createAutoPageBreakElement(
  marginTop: number,
  marginBottom: number,
  pageIndex = 1,
  totalPages = 1,
  headerText = '',
  footerText = '',
  pageNumberFormatted = ''
): HTMLElement {
  const dom = document.createElement('div');
  dom.className = 'page-break-node auto-page-break';
  dom.setAttribute('data-type', 'page-break');
  dom.setAttribute('contenteditable', 'false');

  // 1. Bottom margin & spacer of finished sheet with Word footer indicator
  const sheetBottom = document.createElement('div');
  sheetBottom.className = 'page-break-sheet-bottom flex flex-col justify-end';
  sheetBottom.style.minHeight = `${Math.max(24, marginBottom)}px`;
  sheetBottom.innerHTML = `
    <div class="page-break-footer flex justify-between items-center text-[10px] text-slate-400 select-none pb-2 border-t border-dashed border-slate-200">
      <span class="truncate max-w-[60%]">${footerText || 'Footer'}</span>
      <span class="font-medium text-slate-500">${pageNumberFormatted || `Page ${pageIndex}`}</span>
    </div>
  `;

  // 2. Gray desk gap separation between physical paper sheets
  const deskGap = document.createElement('div');
  deskGap.className = 'page-break-gap flex items-center justify-center';
  deskGap.innerHTML = `
    <div class="flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-medium tracking-wide shadow-sm border border-[#d4d4d4] bg-white text-slate-500 select-none">
      <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
      <span>Page Break (Automatic)</span>
    </div>
  `;

  // 3. Top margin & spacer of new sheet with Word header indicator
  const sheetTop = document.createElement('div');
  sheetTop.className = 'page-break-sheet-top flex flex-col justify-start';
  sheetTop.style.height = `${Math.max(24, marginTop)}px`;
  sheetTop.innerHTML = `
    <div class="page-break-header flex justify-between items-center text-[10px] text-slate-400 select-none pt-2 border-b border-dashed border-slate-200">
      <span class="truncate max-w-[60%]">${headerText || 'Header'}</span>
      <span class="text-slate-400">Page ${pageIndex + 1}</span>
    </div>
  `;

  dom.appendChild(sheetBottom);
  dom.appendChild(deskGap);
  dom.appendChild(sheetTop);

  return dom;
}

export const AutoPageBreak = Extension.create({
  name: 'autoPageBreak',

  addProseMirrorPlugins() {
    return [
      new Plugin<AutoPageBreakState>({
        key: autoPageBreakPluginKey,
        state: {
          init() {
            return {
              decorations: DecorationSet.empty,
              breakCount: 0,
              breakPositions: [],
            };
          },
          apply(tr, oldVal) {
            const meta = tr.getMeta(autoPageBreakPluginKey);
            if (meta) {
              return meta;
            }
            if (tr.docChanged) {
              return {
                decorations: oldVal.decorations.map(tr.mapping, tr.doc),
                breakCount: oldVal.breakCount,
                breakPositions: oldVal.breakPositions.map((p) => tr.mapping.map(p)),
              };
            }
            return oldVal;
          },
        },
        props: {
          decorations(state) {
            return autoPageBreakPluginKey.getState(state)?.decorations;
          },
        },
        view(editorView) {
          let scheduled = false;
          let resizeObserver: ResizeObserver | null = null;

          const measureAndApply = () => {
            scheduled = false;
            if (!editorView.dom || !editorView.dom.isConnected) return;

            const wordPage = editorView.dom.closest('.word-page') as HTMLElement | null;
            const computedStyle = wordPage ? window.getComputedStyle(wordPage) : null;
            const baseHeight = computedStyle
              ? parseFloat(computedStyle.getPropertyValue('--page-base-height')) || 1123
              : 1123;
            const marginTop = computedStyle
              ? parseFloat(computedStyle.getPropertyValue('--page-margin-top')) || 96
              : 96;
            const marginBottom = computedStyle
              ? parseFloat(computedStyle.getPropertyValue('--page-margin-bottom')) || 96
              : 96;
            const usableHeight = Math.max(100, baseHeight - marginTop - marginBottom);

            const doc = editorView.state.doc;
            const newBreakPositions: number[] = [];
            let currentSheetAccumHeight = 0;
            let pos = 0;

            doc.forEach((node) => {
              const childPos = pos;
              pos += node.nodeSize;

              if (node.type.name === 'pageBreak') {
                currentSheetAccumHeight = 0;
                return;
              }

              const dom = editorView.nodeDOM(childPos) as HTMLElement | null;
              let blockHeight = 28;
              if (dom && dom.nodeType === Node.ELEMENT_NODE) {
                blockHeight = Math.max(20, dom.offsetHeight || dom.getBoundingClientRect?.().height || 28);
                const mediaElements = dom.querySelectorAll?.('[data-shape-type], [data-type="resizable-image"], img, svg, table');
                if (mediaElements && mediaElements.length > 0) {
                  mediaElements.forEach((el) => {
                    const h = (el as HTMLElement).offsetHeight || el.getBoundingClientRect?.().height || 0;
                    if (h > blockHeight) {
                      blockHeight = h;
                    }
                  });
                }
              }

              if (currentSheetAccumHeight + blockHeight > usableHeight && currentSheetAccumHeight > 0) {
                newBreakPositions.push(childPos);
                currentSheetAccumHeight = blockHeight;
              } else {
                currentSheetAccumHeight += blockHeight;
              }
            });

            const currentState = autoPageBreakPluginKey.getState(editorView.state);
            const oldPositions = currentState?.breakPositions || [];
            const same =
              oldPositions.length === newBreakPositions.length &&
              oldPositions.every((p, i) => p === newBreakPositions[i]);

            if (!same) {
              const totalPages = newBreakPositions.length + 1;
              const headerText = computedStyle?.getPropertyValue('--page-header-text')?.replace(/^"|"$/g, '') || '';
              const footerText = computedStyle?.getPropertyValue('--page-footer-text')?.replace(/^"|"$/g, '') || '';
              const decos = DecorationSet.create(
                doc,
                newBreakPositions.map((p, idx) => {
                  const pageNum = idx + 1;
                  return Decoration.widget(
                    p,
                    () =>
                      createAutoPageBreakElement(
                        marginTop,
                        marginBottom,
                        pageNum,
                        totalPages,
                        headerText,
                        footerText,
                        `Page ${pageNum}`
                      ),
                    {
                      side: -1,
                      key: `auto-pb-${p}`,
                    }
                  );
                })
              );

              const tr = editorView.state.tr.setMeta(autoPageBreakPluginKey, {
                decorations: decos,
                breakCount: newBreakPositions.length,
                breakPositions: newBreakPositions,
              });
              editorView.dispatch(tr);
            }
          };

          const scheduleMeasure = () => {
            if (scheduled) return;
            scheduled = true;
            window.requestAnimationFrame(measureAndApply);
          };

          // Initial check
          scheduleMeasure();

          if (typeof ResizeObserver !== 'undefined' && editorView.dom.parentElement) {
            resizeObserver = new ResizeObserver(() => {
              scheduleMeasure();
            });
            resizeObserver.observe(editorView.dom.parentElement);
          }

          return {
            update(view, prevState) {
              if (view.state.doc !== prevState.doc) {
                scheduleMeasure();
              }
            },
            destroy() {
              resizeObserver?.disconnect();
            },
          };
        },
      }),
    ];
  },
});
