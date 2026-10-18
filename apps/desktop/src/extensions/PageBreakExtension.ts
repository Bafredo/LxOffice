import { Node, mergeAttributes } from '@tiptap/core';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    pageBreak: {
      setPageBreak: () => ReturnType;
    };
  }
}

export const PageBreakExtension = Node.create({
  name: 'pageBreak',
  group: 'block',
  selectable: true,
  draggable: false,
  atom: true,

  parseHTML() {
    return [
      { tag: 'div[data-type="page-break"]' },
      { tag: 'div.page-break-node' },
      { tag: 'hr.page-break' },
      { tag: 'div.page-break' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'page-break',
        class: 'page-break-node',
      }),
      [
        'div',
        { class: 'page-break-indicator' },
        ['span', { class: 'page-break-pill' }, 'Page Break'],
      ],
    ];
  },

  addNodeView() {
    return ({ HTMLAttributes, getPos, editor }) => {
      const dom = document.createElement('div');
      dom.className = 'page-break-node';
      dom.setAttribute('data-type', 'page-break');
      dom.setAttribute('contenteditable', 'false');

      // 1. Bottom margin of the finished sheet (with footer)
      const sheetBottom = document.createElement('div');
      sheetBottom.className = 'page-break-sheet-bottom';
      sheetBottom.innerHTML = `
        <div class="page-break-footer flex justify-between text-[10px] text-slate-400 select-none px-4 pb-2 border-t border-dashed border-slate-200">
          <span>Footer</span>
          <span>LxOffice Document</span>
        </div>
      `;

      // 2. Gray desk separation void between physical paper sheets
      const deskGap = document.createElement('div');
      deskGap.className = 'page-break-gap flex items-center justify-center';

      const badge = document.createElement('div');
      badge.className =
        'page-break-pill flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-medium tracking-wide shadow-sm border border-[#d4d4d4] bg-white text-slate-600 select-none hover:border-[#185abd] hover:text-[#185abd] transition-all cursor-pointer';
      badge.title = 'Page Break — Click and press Delete or Backspace to remove';
      badge.innerHTML = `
        <span class="w-1.5 h-1.5 rounded-full bg-[#185abd]"></span>
        <span>Page Break</span>
      `;

      badge.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof getPos === 'function') {
          const pos = getPos();
          if (typeof pos === 'number') {
            editor.commands.setNodeSelection(pos);
          }
        }
      });

      deskGap.appendChild(badge);

      // 3. Top margin of the new sheet (with header)
      const sheetTop = document.createElement('div');
      sheetTop.className = 'page-break-sheet-top';
      sheetTop.innerHTML = `
        <div class="page-break-header flex justify-between text-[10px] text-slate-400 select-none px-4 pt-2 border-b border-dashed border-slate-200">
          <span>Header</span>
          <span>LxOffice Document</span>
        </div>
      `;

      dom.appendChild(sheetBottom);
      dom.appendChild(deskGap);
      dom.appendChild(sheetTop);

      return {
        dom,
        selectNode: () => {
          dom.classList.add('is-selected');
          badge.classList.add('ring-2', 'ring-[#185abd]', 'border-[#185abd]', 'text-[#185abd]');
        },
        deselectNode: () => {
          dom.classList.remove('is-selected');
          badge.classList.remove('ring-2', 'ring-[#185abd]', 'border-[#185abd]', 'text-[#185abd]');
        },
        destroy: () => {},
      };
    };
  },

  addCommands() {
    return {
      setPageBreak:
        () =>
        ({ chain }) => {
          return chain()
            .insertContent([
              { type: this.name },
              { type: 'paragraph' },
            ])
            .run();
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      'Mod-Enter': () => this.editor.commands.setPageBreak(),
    };
  },
});
