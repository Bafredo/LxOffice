import { Node, mergeAttributes } from '@tiptap/core';

export type ShapeType =
  | 'rectangle'
  | 'rounded-rectangle'
  | 'oval'
  | 'arrow'
  | 'star'
  | 'triangle'
  | 'diamond'
  | 'line';

export interface ShapeAttributes {
  shapeType: ShapeType;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    shape: {
      insertShape: (attributes: Partial<ShapeAttributes>) => ReturnType;
    };
  }
}

export const renderShapeSvg = (attrs: ShapeAttributes): string => {
  const { shapeType, fill, stroke, strokeWidth } = attrs;
  const sw = Math.max(1, strokeWidth);

  switch (shapeType) {
    case 'rounded-rectangle':
      return `<rect x="2" y="2" width="96" height="96" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" />`;
    case 'oval':
      return `<ellipse cx="50" cy="50" rx="48" ry="48" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" />`;
    case 'triangle':
      return `<polygon points="50,4 96,96 4,96" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" />`;
    case 'diamond':
      return `<polygon points="50,4 96,50 50,96 4,50" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" />`;
    case 'arrow':
      return `<path d="M 4 35 L 56 35 L 56 16 L 96 50 L 56 84 L 56 65 L 4 65 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" />`;
    case 'star':
      return `<polygon points="50,4 63,35 96,35 69,56 80,90 50,68 20,90 31,56 4,35 37,35" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" />`;
    case 'line':
      return `<line x1="4" y1="50" x2="96" y2="50" stroke="${stroke}" stroke-width="${Math.max(2, sw)}" stroke-linecap="round" vector-effect="non-scaling-stroke" />`;
    case 'rectangle':
    default:
      return `<rect x="2" y="2" width="96" height="96" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" />`;
  }
};

export const ShapeExtension = Node.create({
  name: 'shape',
  group: 'inline',
  inline: true,
  selectable: true,
  draggable: true,
  atom: true,

  addAttributes() {
    return {
      shapeType: {
        default: 'rectangle',
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-shape-type') || 'rectangle',
        renderHTML: (attributes: { shapeType: ShapeType }) => ({
          'data-shape-type': attributes.shapeType,
        }),
      },
      width: {
        default: 160,
        parseHTML: (element: HTMLElement) =>
          Number(element.getAttribute('data-width')) || 160,
        renderHTML: (attributes: { width: number }) => ({
          'data-width': attributes.width,
        }),
      },
      height: {
        default: 90,
        parseHTML: (element: HTMLElement) =>
          Number(element.getAttribute('data-height')) || 90,
        renderHTML: (attributes: { height: number }) => ({
          'data-height': attributes.height,
        }),
      },
      fill: {
        default: '#eaf2fc',
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-fill') || '#eaf2fc',
        renderHTML: (attributes: { fill: string }) => ({
          'data-fill': attributes.fill,
        }),
      },
      stroke: {
        default: '#185abd',
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-stroke') || '#185abd',
        renderHTML: (attributes: { stroke: string }) => ({
          'data-stroke': attributes.stroke,
        }),
      },
      strokeWidth: {
        default: 2,
        parseHTML: (element: HTMLElement) =>
          Number(element.getAttribute('data-stroke-width')) || 2,
        renderHTML: (attributes: { strokeWidth: number }) => ({
          'data-stroke-width': attributes.strokeWidth,
        }),
      },
      wrap: {
        default: 'square',
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-wrap') || 'square',
        renderHTML: (attributes: { wrap?: string }) => ({
          'data-wrap': attributes.wrap || 'square',
        }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-type="shape"]',
      },
      {
        tag: 'div[data-type="shape"]',
      },
      {
        tag: 'svg[data-shape-type]',
        getAttrs: (element: HTMLElement) => ({
          shapeType: element.getAttribute('data-shape-type') || 'rectangle',
          width: Number(element.getAttribute('width')) || 160,
          height: Number(element.getAttribute('height')) || 90,
          fill: element.getAttribute('data-fill') || '#eaf2fc',
          stroke: element.getAttribute('data-stroke') || '#185abd',
          strokeWidth: Number(element.getAttribute('data-stroke-width')) || 2,
          wrap: element.getAttribute('data-wrap') || 'square',
        }),
      },
    ];
  },

  renderHTML({ HTMLAttributes, node }) {
    const attrs: ShapeAttributes = {
      shapeType: (node.attrs.shapeType as ShapeType) || 'rectangle',
      width: Number(node.attrs.width) || 160,
      height: Number(node.attrs.height) || 90,
      fill: node.attrs.fill || '#eaf2fc',
      stroke: node.attrs.stroke || '#185abd',
      strokeWidth: Number(node.attrs.strokeWidth) || 2,
    };
    const wrap = (node.attrs.wrap as string) || 'square';
    let wrapStyle = 'float: left; margin: 4px 16px 8px 0; display: block;';
    if (wrap === 'right') {
      wrapStyle = 'float: right; margin: 4px 0 8px 16px; display: block;';
    } else if (wrap === 'inline') {
      wrapStyle = 'display: inline-block; vertical-align: middle; margin: 4px;';
    }

    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'shape',
        'data-wrap': wrap,
        class: `word-shape-inline relative align-middle select-none wrap-${wrap}`,
        style: `width: ${attrs.width}px; height: ${attrs.height}px; ${wrapStyle}`,
      }),
      [
        'svg',
        {
          width: '100%',
          height: '100%',
          viewBox: '0 0 100 100',
          preserveAspectRatio: 'none',
          'data-shape-type': attrs.shapeType,
          style: 'overflow: visible; display: block;',
        },
      ],
    ];
  },

  addNodeView() {
    return ({ node, HTMLAttributes, getPos, editor }) => {
      const wrap = (node.attrs.wrap as string) || 'square';
      const dom = document.createElement('span');
      dom.className = `word-shape-inline relative select-none cursor-move group wrap-${wrap}`;
      dom.setAttribute('data-type', 'shape');
      dom.setAttribute('data-wrap', wrap);
      dom.setAttribute('contenteditable', 'false');

      if (wrap === 'right') {
        dom.style.float = 'right';
        dom.style.margin = '4px 0 8px 16px';
        dom.style.display = 'block';
      } else if (wrap === 'inline') {
        dom.style.display = 'inline-block';
        dom.style.verticalAlign = 'middle';
        dom.style.margin = '4px';
      } else {
        dom.style.float = 'left';
        dom.style.margin = '4px 16px 8px 0';
        dom.style.display = 'block';
      }

      const currentAttrs: ShapeAttributes = {
        shapeType: (node.attrs.shapeType as ShapeType) || 'rectangle',
        width: Number(node.attrs.width) || 160,
        height: Number(node.attrs.height) || 90,
        fill: node.attrs.fill || '#eaf2fc',
        stroke: node.attrs.stroke || '#185abd',
        strokeWidth: Number(node.attrs.strokeWidth) || 2,
      };

      dom.style.width = `${currentAttrs.width}px`;
      dom.style.height = `${currentAttrs.height}px`;

      const svgContainer = document.createElement('span');
      svgContainer.className = 'w-full h-full block';
      svgContainer.style.display = 'block';
      svgContainer.style.width = '100%';
      svgContainer.style.height = '100%';
      svgContainer.innerHTML = `
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="overflow: visible; display: block;">
          ${renderShapeSvg(currentAttrs)}
        </svg>
      `;
      dom.appendChild(svgContainer);

      // 8 Resize handles for standard Word shape manipulation
      const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
      const handleElements: HTMLDivElement[] = [];

      for (const h of handles) {
        const handle = document.createElement('div');
        handle.className = `shape-resize-handle handle-${h}`;
        handle.setAttribute('data-handle', h);
        dom.appendChild(handle);
        handleElements.push(handle);

        handle.addEventListener('mousedown', (e) => {
          e.preventDefault();
          e.stopPropagation();

          const startX = e.clientX;
          const startY = e.clientY;
          const startWidth = currentAttrs.width;
          const startHeight = currentAttrs.height;

          const onMouseMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;

            let newWidth = startWidth;
            let newHeight = startHeight;

            if (h.includes('e')) newWidth = Math.max(30, startWidth + dx);
            if (h.includes('w')) newWidth = Math.max(30, startWidth - dx);
            if (h.includes('s')) newHeight = Math.max(20, startHeight + dy);
            if (h.includes('n')) newHeight = Math.max(20, startHeight - dy);

            currentAttrs.width = Math.round(newWidth);
            currentAttrs.height = Math.round(newHeight);
            dom.style.width = `${currentAttrs.width}px`;
            dom.style.height = `${currentAttrs.height}px`;
          };

          const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);

            if (typeof getPos === 'function') {
              const pos = getPos();
              if (typeof pos === 'number') {
                editor
                  .chain()
                  .focus()
                  .setNodeSelection(pos)
                  .updateAttributes('shape', {
                    width: currentAttrs.width,
                    height: currentAttrs.height,
                  })
                  .run();
              }
            }
          };

          window.addEventListener('mousemove', onMouseMove);
          window.addEventListener('mouseup', onMouseUp);
        });
      }

      dom.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof getPos === 'function') {
          const pos = getPos();
          if (typeof pos === 'number') {
            editor.commands.setNodeSelection(pos);
          }
        }
      });

      return {
        dom,
        selectNode: () => {
          dom.classList.add('is-selected');
        },
        deselectNode: () => {
          dom.classList.remove('is-selected');
        },
        update: (updatedNode) => {
          if (updatedNode.type.name !== 'shape') return false;
          currentAttrs.width = Number(updatedNode.attrs.width) || 160;
          currentAttrs.height = Number(updatedNode.attrs.height) || 90;
          currentAttrs.fill = updatedNode.attrs.fill || '#eaf2fc';
          currentAttrs.stroke = updatedNode.attrs.stroke || '#185abd';
          currentAttrs.strokeWidth = Number(updatedNode.attrs.strokeWidth) || 2;
          currentAttrs.shapeType = (updatedNode.attrs.shapeType as ShapeType) || 'rectangle';

          const updatedWrap = (updatedNode.attrs.wrap as string) || 'square';
          dom.setAttribute('data-wrap', updatedWrap);
          dom.className = `word-shape-inline relative select-none cursor-move group wrap-${updatedWrap}`;
          if (updatedWrap === 'right') {
            dom.style.float = 'right';
            dom.style.margin = '4px 0 8px 16px';
            dom.style.display = 'block';
          } else if (updatedWrap === 'inline') {
            dom.style.float = '';
            dom.style.display = 'inline-block';
            dom.style.verticalAlign = 'middle';
            dom.style.margin = '4px';
          } else {
            dom.style.float = 'left';
            dom.style.margin = '4px 16px 8px 0';
            dom.style.display = 'block';
          }

          dom.style.width = `${currentAttrs.width}px`;
          dom.style.height = `${currentAttrs.height}px`;
          svgContainer.innerHTML = `
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="overflow: visible; display: block;">
              ${renderShapeSvg(currentAttrs)}
            </svg>
          `;
          return true;
        },
        destroy: () => {},
      };
    };
  },

  addCommands() {
    return {
      insertShape:
        (attributes) =>
        ({ chain }) => {
          return chain()
            .insertContent({
              type: this.name,
              attrs: attributes,
            })
            .run();
        },
    };
  },
});
