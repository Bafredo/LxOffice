import { Node, mergeAttributes } from '@tiptap/core';

export const angleToSvgCoords = (angleDeg: number): [number, number, number, number] => {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);
  const x1 = Math.max(0, Math.min(100, 50 - dx * 50));
  const y1 = Math.max(0, Math.min(100, 50 - dy * 50));
  const x2 = Math.max(0, Math.min(100, 50 + dx * 50));
  const y2 = Math.max(0, Math.min(100, 50 + dy * 50));
  return [Number(x1.toFixed(1)), Number(y1.toFixed(1)), Number(x2.toFixed(1)), Number(y2.toFixed(1))];
};

export type ShapeType =
  | 'rectangle'
  | 'rounded-rectangle'
  | 'oval'
  | 'arrow'
  | 'star'
  | 'triangle'
  | 'diamond'
  | 'line';

export type ShapeFillType = 'solid' | 'gradient' | 'picture' | 'none';
export type ShapeStrokeStyle = 'solid' | 'dashed' | 'dotted';

export interface ShapeAttributes {
  shapeType: ShapeType;
  width: number;
  height: number;
  fillType: ShapeFillType;
  fill: string;
  gradientType: 'linear' | 'radial';
  gradientAngle: number;
  gradientStop1: string;
  gradientStop2: string;
  imageFillUrl: string;
  stroke: string;
  strokeWidth: number;
  strokeStyle: ShapeStrokeStyle;
  shadow: boolean;
  opacity: number;
  wrap: 'square' | 'right' | 'inline';
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    shape: {
      insertShape: (attributes: Partial<ShapeAttributes>) => ReturnType;
      updateShape: (attributes: Partial<ShapeAttributes>) => ReturnType;
    };
  }
}

export const renderShapeSvg = (attrs: Partial<ShapeAttributes>, uniqueId = 'shape'): string => {
  const {
    shapeType = 'rectangle',
    fillType = 'solid',
    fill = '#eaf2fc',
    gradientType = 'linear',
    gradientAngle = 90,
    gradientStop1 = '#60a5fa',
    gradientStop2 = '#1e40af',
    imageFillUrl,
    stroke = '#185abd',
    strokeWidth = 2,
    strokeStyle = 'solid',
    shadow = false,
    opacity = 100,
  } = attrs;

  const sw = Math.max(1, strokeWidth);
  let effectiveFill = fill || '#eaf2fc';
  let defsXml = '';

  if (fillType === 'none') {
    effectiveFill = 'transparent';
  } else if (fillType === 'gradient') {
    const gradId = `grad-${uniqueId}`;
    if (gradientType === 'radial') {
      defsXml = `
        <radialGradient id="${gradId}" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
          <stop offset="0%" stop-color="${gradientStop1 || '#60a5fa'}" />
          <stop offset="100%" stop-color="${gradientStop2 || '#1e40af'}" />
        </radialGradient>
      `;
    } else {
      const [x1, y1, x2, y2] = angleToSvgCoords(gradientAngle ?? 90);
      defsXml = `
        <linearGradient id="${gradId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">
          <stop offset="0%" stop-color="${gradientStop1 || '#60a5fa'}" />
          <stop offset="100%" stop-color="${gradientStop2 || '#1e40af'}" />
        </linearGradient>
      `;
    }
    effectiveFill = `url(#${gradId})`;
  } else if (fillType === 'picture' && imageFillUrl) {
    const patId = `pat-${uniqueId}`;
    defsXml = `
      <pattern id="${patId}" patternUnits="userSpaceOnUse" width="100%" height="100%" viewBox="0 0 100 100">
        <image href="${imageFillUrl}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" />
      </pattern>
    `;
    effectiveFill = `url(#${patId})`;
  }

  let dashAttr = '';
  if (strokeStyle === 'dashed') {
    dashAttr = `stroke-dasharray="${Math.max(4, sw * 3)},${Math.max(3, sw * 2)}"`;
  } else if (strokeStyle === 'dotted') {
    dashAttr = `stroke-dasharray="${Math.max(1.5, sw)},${Math.max(3, sw * 2)}" stroke-linecap="round"`;
  }

  let filterAttr = '';
  if (shadow) {
    defsXml += `
      <filter id="shadow-${uniqueId}" x="-20%" y="-20%" width="150%" height="150%">
        <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.3" />
      </filter>
    `;
    filterAttr = `filter="url(#shadow-${uniqueId})"`;
  }

  const opAttr = opacity < 100 ? `opacity="${(opacity / 100).toFixed(2)}"` : '';

  let body = '';
  switch (shapeType) {
    case 'rounded-rectangle':
      body = `<rect x="2" y="2" width="96" height="96" rx="14" fill="${effectiveFill}" stroke="${stroke}" stroke-width="${sw}" ${dashAttr} ${filterAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
    case 'oval':
      body = `<ellipse cx="50" cy="50" rx="48" ry="48" fill="${effectiveFill}" stroke="${stroke}" stroke-width="${sw}" ${dashAttr} ${filterAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
    case 'triangle':
      body = `<polygon points="50,4 96,96 4,96" fill="${effectiveFill}" stroke="${stroke}" stroke-width="${sw}" ${dashAttr} ${filterAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
    case 'diamond':
      body = `<polygon points="50,4 96,50 50,96 4,50" fill="${effectiveFill}" stroke="${stroke}" stroke-width="${sw}" ${dashAttr} ${filterAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
    case 'arrow':
      body = `<path d="M 4 35 L 56 35 L 56 16 L 96 50 L 56 84 L 56 65 L 4 65 Z" fill="${effectiveFill}" stroke="${stroke}" stroke-width="${sw}" ${dashAttr} ${filterAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
    case 'star':
      body = `<polygon points="50,4 63,35 96,35 69,56 80,90 50,68 20,90 31,56 4,35 37,35" fill="${effectiveFill}" stroke="${stroke}" stroke-width="${sw}" ${dashAttr} ${filterAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
    case 'line':
      body = `<line x1="4" y1="50" x2="96" y2="50" stroke="${stroke}" stroke-width="${Math.max(2, sw)}" stroke-linecap="round" ${dashAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
    case 'rectangle':
    default:
      body = `<rect x="2" y="2" width="96" height="96" rx="2" fill="${effectiveFill}" stroke="${stroke}" stroke-width="${sw}" ${dashAttr} ${filterAttr} ${opAttr} vector-effect="non-scaling-stroke" />`;
      break;
  }

  return defsXml ? `<defs>${defsXml}</defs>${body}` : body;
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
        parseHTML: (el) => (el.getAttribute('data-shape-type') as ShapeType) || 'rectangle',
        renderHTML: (attrs) => ({ 'data-shape-type': attrs.shapeType }),
      },
      width: {
        default: 160,
        parseHTML: (el) => Number(el.getAttribute('data-width')) || 160,
        renderHTML: (attrs) => ({ 'data-width': attrs.width }),
      },
      height: {
        default: 90,
        parseHTML: (el) => Number(el.getAttribute('data-height')) || 90,
        renderHTML: (attrs) => ({ 'data-height': attrs.height }),
      },
      fillType: {
        default: 'solid',
        parseHTML: (el) => (el.getAttribute('data-fill-type') as ShapeFillType) || 'solid',
        renderHTML: (attrs) => ({ 'data-fill-type': attrs.fillType || 'solid' }),
      },
      fill: {
        default: '#eaf2fc',
        parseHTML: (el) => el.getAttribute('data-fill') || '#eaf2fc',
        renderHTML: (attrs) => ({ 'data-fill': attrs.fill }),
      },
      gradientType: {
        default: 'linear',
        parseHTML: (el) => (el.getAttribute('data-gradient-type') as any) || 'linear',
        renderHTML: (attrs) => ({ 'data-gradient-type': attrs.gradientType || 'linear' }),
      },
      gradientAngle: {
        default: 90,
        parseHTML: (el) => Number(el.getAttribute('data-gradient-angle')) || 90,
        renderHTML: (attrs) => ({ 'data-gradient-angle': attrs.gradientAngle ?? 90 }),
      },
      gradientStop1: {
        default: '#60a5fa',
        parseHTML: (el) => el.getAttribute('data-gradient-stop1') || '#60a5fa',
        renderHTML: (attrs) => ({ 'data-gradient-stop1': attrs.gradientStop1 || '#60a5fa' }),
      },
      gradientStop2: {
        default: '#1e40af',
        parseHTML: (el) => el.getAttribute('data-gradient-stop2') || '#1e40af',
        renderHTML: (attrs) => ({ 'data-gradient-stop2': attrs.gradientStop2 || '#1e40af' }),
      },
      imageFillUrl: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-image-fill-url') || '',
        renderHTML: (attrs) => ({ 'data-image-fill-url': attrs.imageFillUrl || '' }),
      },
      stroke: {
        default: '#185abd',
        parseHTML: (el) => el.getAttribute('data-stroke') || '#185abd',
        renderHTML: (attrs) => ({ 'data-stroke': attrs.stroke }),
      },
      strokeWidth: {
        default: 2,
        parseHTML: (el) => Number(el.getAttribute('data-stroke-width')) || 2,
        renderHTML: (attrs) => ({ 'data-stroke-width': attrs.strokeWidth }),
      },
      strokeStyle: {
        default: 'solid',
        parseHTML: (el) => (el.getAttribute('data-stroke-style') as ShapeStrokeStyle) || 'solid',
        renderHTML: (attrs) => ({ 'data-stroke-style': attrs.strokeStyle || 'solid' }),
      },
      shadow: {
        default: false,
        parseHTML: (el) => el.getAttribute('data-shadow') === 'true',
        renderHTML: (attrs) => ({ 'data-shadow': attrs.shadow ? 'true' : 'false' }),
      },
      opacity: {
        default: 100,
        parseHTML: (el) => Number(el.getAttribute('data-opacity')) || 100,
        renderHTML: (attrs) => ({ 'data-opacity': attrs.opacity ?? 100 }),
      },
      wrap: {
        default: 'square',
        parseHTML: (el) => (el.getAttribute('data-wrap') as any) || 'square',
        renderHTML: (attrs) => ({ 'data-wrap': attrs.wrap || 'square' }),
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
    const wrap = (node.attrs.wrap as string) || 'square';
    // STRICT zero top and bottom margin so text flows cleanly beside shapes adhering to line height
    let wrapStyle = 'float: left; margin: 0 16px 0 0; display: block;';
    if (wrap === 'right') {
      wrapStyle = 'float: right; margin: 0 0 0 16px; display: block;';
    } else if (wrap === 'inline') {
      wrapStyle = 'display: inline-block; vertical-align: middle; margin: 0 8px;';
    }

    const uniqueId = `sh-${Math.random().toString(36).substr(2, 6)}`;
    const attrs = node.attrs as ShapeAttributes;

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
          innerHTML: renderShapeSvg(attrs, uniqueId),
        },
      ],
    ];
  },

  addNodeView() {
    return ({ node, HTMLAttributes, getPos, editor }) => {
      const uniqueId = `sh-${Math.random().toString(36).substr(2, 6)}`;
      let currentAttrs = { ...(node.attrs as ShapeAttributes) };
      const wrap = currentAttrs.wrap || 'square';

      const dom = document.createElement('span');
      dom.className = `word-shape-inline relative select-none cursor-move group wrap-${wrap}`;
      dom.setAttribute('data-type', 'shape');
      dom.setAttribute('data-wrap', wrap);
      dom.setAttribute('contenteditable', 'false');

      // STRICT zero vertical margin
      if (wrap === 'right') {
        dom.style.float = 'right';
        dom.style.margin = '0 0 0 16px';
        dom.style.display = 'block';
      } else if (wrap === 'inline') {
        dom.style.float = '';
        dom.style.display = 'inline-block';
        dom.style.verticalAlign = 'middle';
        dom.style.margin = '0 8px';
      } else {
        dom.style.float = 'left';
        dom.style.margin = '0 16px 0 0';
        dom.style.display = 'block';
      }

      dom.style.width = `${currentAttrs.width}px`;
      dom.style.height = `${currentAttrs.height}px`;

      const svgContainer = document.createElement('span');
      svgContainer.className = 'w-full h-full block';
      svgContainer.style.display = 'block';
      svgContainer.style.width = '100%';
      svgContainer.style.height = '100%';

      const updateSvgContent = () => {
        svgContainer.innerHTML = `
          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="overflow: visible; display: block;">
            ${renderShapeSvg(currentAttrs, uniqueId)}
          </svg>
        `;
      };
      updateSvgContent();
      dom.appendChild(svgContainer);

      // 8 Resize handles for standard Word shape manipulation
      const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
      for (const h of handles) {
        const handle = document.createElement('div');
        handle.className = `shape-resize-handle handle-${h}`;
        handle.setAttribute('data-handle', h);
        dom.appendChild(handle);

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
            updateSvgContent();
          };

          const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);

            if (typeof getPos === 'function') {
              const pos = getPos();
              if (typeof pos === 'number') {
                editor
                  .chain()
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

      // Drag to move shape to another position in document
      dom.draggable = true;
      dom.addEventListener('dragstart', (e) => {
        if (typeof getPos === 'function') {
          const pos = getPos();
          if (typeof pos === 'number') {
            editor.commands.setNodeSelection(pos);
            e.dataTransfer?.setData(
              'text/html',
              `<span data-type="shape" data-shape-type="${currentAttrs.shapeType}" data-width="${currentAttrs.width}" data-height="${currentAttrs.height}" data-fill="${currentAttrs.fill}" data-stroke="${currentAttrs.stroke}" data-stroke-width="${currentAttrs.strokeWidth}" data-wrap="${currentAttrs.wrap}"></span>`
            );
          }
        }
      });

      // Selecting the shape highlights it and opens Shape Format tab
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
          currentAttrs = { ...(updatedNode.attrs as ShapeAttributes) };

          const updatedWrap = currentAttrs.wrap || 'square';
          dom.setAttribute('data-wrap', updatedWrap);
          dom.className = `word-shape-inline relative select-none cursor-move group wrap-${updatedWrap}`;
          if (updatedWrap === 'right') {
            dom.style.float = 'right';
            dom.style.margin = '0 0 0 16px';
            dom.style.display = 'block';
          } else if (updatedWrap === 'inline') {
            dom.style.float = '';
            dom.style.display = 'inline-block';
            dom.style.verticalAlign = 'middle';
            dom.style.margin = '0 8px';
          } else {
            dom.style.float = 'left';
            dom.style.margin = '0 16px 0 0';
            dom.style.display = 'block';
          }

          dom.style.width = `${currentAttrs.width}px`;
          dom.style.height = `${currentAttrs.height}px`;
          updateSvgContent();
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
      updateShape:
        (attributes) =>
        ({ chain }) => {
          return chain().updateAttributes(this.name, attributes).run();
        },
    };
  },
});
