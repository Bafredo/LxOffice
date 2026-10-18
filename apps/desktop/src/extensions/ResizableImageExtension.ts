import { Node, mergeAttributes } from '@tiptap/core';

export interface ImageAttributes {
  src: string;
  alt?: string;
  title?: string;
  width: number;
  height: number;
  wrap: 'square' | 'right' | 'inline';
  borderWidth: number;
  borderColor: string;
  borderStyle: 'solid' | 'dashed' | 'dotted';
  borderRadius: number;
  shadow: boolean;
  brightness: number;
  contrast: number;
  grayscale: number;
  sepia: number;
  blur: number;
  opacity: number;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    image: {
      setImage: (options: { src: string; alt?: string; title?: string; width?: number; height?: number; wrap?: 'square' | 'right' | 'inline' }) => ReturnType;
      updateImage: (attributes: Partial<ImageAttributes>) => ReturnType;
    };
  }
}

export const computeImageFilterStyle = (attrs: Partial<ImageAttributes>): string => {
  const filters: string[] = [];
  const b = attrs.brightness ?? 100;
  const c = attrs.contrast ?? 100;
  const g = attrs.grayscale ?? 0;
  const s = attrs.sepia ?? 0;
  const bl = attrs.blur ?? 0;
  const op = attrs.opacity ?? 100;

  if (Math.abs(b - 100) > 0.1) filters.push(`brightness(${b}%)`);
  if (Math.abs(c - 100) > 0.1) filters.push(`contrast(${c}%)`);
  if (g > 0.1) filters.push(`grayscale(${g}%)`);
  if (s > 0.1) filters.push(`sepia(${s}%)`);
  if (bl > 0.05) filters.push(`blur(${bl}px)`);
  if (Math.abs(op - 100) > 0.1 && op < 100) filters.push(`opacity(${op}%)`);

  return filters.length === 0 ? 'none' : filters.join(' ');
};

export const ResizableImageExtension = Node.create({
  name: 'image',
  group: 'inline',
  inline: true,
  selectable: true,
  draggable: true,
  atom: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      alt: {
        default: null,
      },
      title: {
        default: null,
      },
      width: {
        default: 260,
        parseHTML: (el) => Number(el.getAttribute('data-width') || el.getAttribute('width')) || 260,
        renderHTML: (attrs) => ({ 'data-width': attrs.width }),
      },
      height: {
        default: 180,
        parseHTML: (el) => Number(el.getAttribute('data-height') || el.getAttribute('height')) || 180,
        renderHTML: (attrs) => ({ 'data-height': attrs.height }),
      },
      wrap: {
        default: 'square',
        parseHTML: (el) => (el.getAttribute('data-wrap') as any) || 'square',
        renderHTML: (attrs) => ({ 'data-wrap': attrs.wrap || 'square' }),
      },
      borderWidth: {
        default: 0,
        parseHTML: (el) => Number(el.getAttribute('data-border-width')) || 0,
        renderHTML: (attrs) => ({ 'data-border-width': attrs.borderWidth }),
      },
      borderColor: {
        default: '#185abd',
        parseHTML: (el) => el.getAttribute('data-border-color') || '#185abd',
        renderHTML: (attrs) => ({ 'data-border-color': attrs.borderColor }),
      },
      borderStyle: {
        default: 'solid',
        parseHTML: (el) => (el.getAttribute('data-border-style') as any) || 'solid',
        renderHTML: (attrs) => ({ 'data-border-style': attrs.borderStyle || 'solid' }),
      },
      borderRadius: {
        default: 0,
        parseHTML: (el) => Number(el.getAttribute('data-border-radius')) || 0,
        renderHTML: (attrs) => ({ 'data-border-radius': attrs.borderRadius }),
      },
      shadow: {
        default: false,
        parseHTML: (el) => el.getAttribute('data-shadow') === 'true',
        renderHTML: (attrs) => ({ 'data-shadow': attrs.shadow ? 'true' : 'false' }),
      },
      brightness: {
        default: 100,
        parseHTML: (el) => Number(el.getAttribute('data-brightness')) || 100,
        renderHTML: (attrs) => ({ 'data-brightness': attrs.brightness ?? 100 }),
      },
      contrast: {
        default: 100,
        parseHTML: (el) => Number(el.getAttribute('data-contrast')) || 100,
        renderHTML: (attrs) => ({ 'data-contrast': attrs.contrast ?? 100 }),
      },
      grayscale: {
        default: 0,
        parseHTML: (el) => Number(el.getAttribute('data-grayscale')) || 0,
        renderHTML: (attrs) => ({ 'data-grayscale': attrs.grayscale ?? 0 }),
      },
      sepia: {
        default: 0,
        parseHTML: (el) => Number(el.getAttribute('data-sepia')) || 0,
        renderHTML: (attrs) => ({ 'data-sepia': attrs.sepia ?? 0 }),
      },
      blur: {
        default: 0,
        parseHTML: (el) => Number(el.getAttribute('data-blur')) || 0,
        renderHTML: (attrs) => ({ 'data-blur': attrs.blur ?? 0 }),
      },
      opacity: {
        default: 100,
        parseHTML: (el) => Number(el.getAttribute('data-opacity')) || 100,
        renderHTML: (attrs) => ({ 'data-opacity': attrs.opacity ?? 100 }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'img[src]',
        getAttrs: (dom) => {
          const el = dom as HTMLElement;
          return {
            src: el.getAttribute('src'),
            alt: el.getAttribute('alt'),
            title: el.getAttribute('title'),
            width: Number(el.getAttribute('data-width') || el.getAttribute('width')) || 260,
            height: Number(el.getAttribute('data-height') || el.getAttribute('height')) || 180,
            wrap: el.getAttribute('data-wrap') || 'square',
            borderWidth: Number(el.getAttribute('data-border-width')) || 0,
            borderColor: el.getAttribute('data-border-color') || '#185abd',
            borderStyle: el.getAttribute('data-border-style') || 'solid',
            borderRadius: Number(el.getAttribute('data-border-radius')) || 0,
            shadow: el.getAttribute('data-shadow') === 'true',
            brightness: Number(el.getAttribute('data-brightness')) || 100,
            contrast: Number(el.getAttribute('data-contrast')) || 100,
            grayscale: Number(el.getAttribute('data-grayscale')) || 0,
            sepia: Number(el.getAttribute('data-sepia')) || 0,
            blur: Number(el.getAttribute('data-blur')) || 0,
            opacity: Number(el.getAttribute('data-opacity')) || 100,
          };
        },
      },
      {
        tag: 'span[data-type="image"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes, node }) {
    const wrap = (node.attrs.wrap as string) || 'square';
    let wrapStyle = 'float: left; margin: 0 16px 0 0; display: block;';
    if (wrap === 'right') {
      wrapStyle = 'float: right; margin: 0 0 0 16px; display: block;';
    } else if (wrap === 'inline') {
      wrapStyle = 'display: inline-block; vertical-align: middle; margin: 0 8px;';
    }

    const attrs = node.attrs as ImageAttributes;
    const filter = computeImageFilterStyle(attrs);
    const border = attrs.borderWidth > 0 ? `${attrs.borderWidth}px ${attrs.borderStyle || 'solid'} ${attrs.borderColor || '#185abd'}` : 'none';
    const shadow = attrs.shadow ? '0 6px 14px rgba(0,0,0,0.2)' : 'none';

    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'image',
        'data-wrap': wrap,
        class: `word-image-inline relative align-middle select-none wrap-${wrap}`,
        style: `width: ${attrs.width}px; height: ${attrs.height}px; ${wrapStyle}`,
      }),
      [
        'img',
        {
          src: attrs.src,
          alt: attrs.alt || '',
          title: attrs.title || '',
          style: `width: 100%; height: 100%; object-fit: cover; display: block; filter: ${filter}; border: ${border}; border-radius: ${attrs.borderRadius}px; box-shadow: ${shadow};`,
        },
      ],
    ];
  },

  addNodeView() {
    return ({ node, HTMLAttributes, getPos, editor }) => {
      let currentAttrs = { ...(node.attrs as ImageAttributes) };
      const wrap = currentAttrs.wrap || 'square';

      const dom = document.createElement('span');
      dom.className = `word-image-inline relative select-none cursor-move group wrap-${wrap}`;
      dom.setAttribute('data-type', 'image');
      dom.setAttribute('data-wrap', wrap);
      dom.setAttribute('contenteditable', 'false');

      // Zero vertical margin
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

      const img = document.createElement('img');
      img.src = currentAttrs.src || '';
      img.alt = currentAttrs.alt || '';
      img.title = currentAttrs.title || '';
      img.className = 'w-full h-full block object-cover pointer-events-none select-none';
      img.style.display = 'block';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';

      const updateImgStyles = () => {
        img.style.filter = computeImageFilterStyle(currentAttrs);
        img.style.border = currentAttrs.borderWidth > 0
          ? `${currentAttrs.borderWidth}px ${currentAttrs.borderStyle || 'solid'} ${currentAttrs.borderColor || '#185abd'}`
          : 'none';
        img.style.borderRadius = `${currentAttrs.borderRadius || 0}px`;
        img.style.boxShadow = currentAttrs.shadow ? '0 6px 14px rgba(0, 0, 0, 0.25)' : 'none';
      };
      updateImgStyles();
      dom.appendChild(img);

      // 8 Resize handles for image manipulation
      const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
      for (const h of handles) {
        const handle = document.createElement('div');
        handle.className = `image-resize-handle handle-${h}`;
        handle.setAttribute('data-handle', h);
        dom.appendChild(handle);

        handle.addEventListener('mousedown', (e) => {
          e.preventDefault();
          e.stopPropagation();

          const startX = e.clientX;
          const startY = e.clientY;
          const startWidth = currentAttrs.width;
          const startHeight = currentAttrs.height;
          const aspectRatio = startWidth / startHeight;

          const onMouseMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;

            let newWidth = startWidth;
            let newHeight = startHeight;

            if (h.includes('e')) newWidth = Math.max(40, startWidth + dx);
            if (h.includes('w')) newWidth = Math.max(40, startWidth - dx);
            if (h.includes('s')) newHeight = Math.max(30, startHeight + dy);
            if (h.includes('n')) newHeight = Math.max(30, startHeight - dy);

            // Corner handles preserve aspect ratio if Shift is held
            if (moveEvent.shiftKey && (h === 'se' || h === 'sw' || h === 'ne' || h === 'nw')) {
              newHeight = newWidth / aspectRatio;
            }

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
                  .setNodeSelection(pos)
                  .updateAttributes('image', {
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

      // Drag to move image
      dom.draggable = true;
      dom.addEventListener('dragstart', (e) => {
        if (typeof getPos === 'function') {
          const pos = getPos();
          if (typeof pos === 'number') {
            editor.commands.setNodeSelection(pos);
            e.dataTransfer?.setData(
              'text/html',
              `<img src="${currentAttrs.src}" alt="${currentAttrs.alt || ''}" data-width="${currentAttrs.width}" data-height="${currentAttrs.height}" data-wrap="${currentAttrs.wrap}" />`
            );
          }
        }
      });

      // Clicking on image sets node selection to activate Picture Format tab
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
          if (updatedNode.type.name !== 'image') return false;
          currentAttrs = { ...(updatedNode.attrs as ImageAttributes) };

          const updatedWrap = currentAttrs.wrap || 'square';
          dom.setAttribute('data-wrap', updatedWrap);
          dom.className = `word-image-inline relative select-none cursor-move group wrap-${updatedWrap}`;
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
          if (img.src !== currentAttrs.src) {
            img.src = currentAttrs.src || '';
          }
          img.alt = currentAttrs.alt || '';
          updateImgStyles();
          return true;
        },
        destroy: () => {},
      };
    };
  },

  addCommands() {
    return {
      setImage:
        (options) =>
        ({ chain }) => {
          return chain()
            .insertContent({
              type: this.name,
              attrs: {
                src: options.src,
                alt: options.alt,
                title: options.title,
                width: options.width ?? 260,
                height: options.height ?? 180,
                wrap: options.wrap ?? 'square',
              },
            })
            .run();
        },
      updateImage:
        (attributes) =>
        ({ chain }) => {
          return chain().updateAttributes(this.name, attributes).run();
        },
    };
  },
});
