import Underline from '@tiptap/extension-underline';
import { mergeAttributes } from '@tiptap/core';

export type UnderlineLineStyle = 'solid' | 'double' | 'dotted' | 'dashed' | 'wavy';
const styles: UnderlineLineStyle[] = ['solid', 'double', 'dotted', 'dashed', 'wavy'];
const validStyle = (value: string): UnderlineLineStyle => styles.includes(value as UnderlineLineStyle) ? value as UnderlineLineStyle : 'solid';
export const normalizeUnderlineColor = (value: string): string => {
  if (/^#[\da-f]{6}$/i.test(value)) return value.toLowerCase();
  if (/^#[\da-f]{3}$/i.test(value)) return `#${value.slice(1).split('').map((digit) => digit.repeat(2)).join('')}`.toLowerCase();
  const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(value);
  if (rgb) {
    const channels = rgb.slice(1).map(Number);
    if (channels.every((channel) => channel <= 255)) return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
  }
  return 'currentColor';
};

export const StyledUnderline = Underline.extend({
  addAttributes() {
    return {
      lineStyle: {
        default: 'solid',
        parseHTML: (element: HTMLElement) => validStyle(element.style.textDecorationStyle),
        renderHTML: () => ({}),
      },
      lineColor: {
        default: 'currentColor',
        parseHTML: (element: HTMLElement) => normalizeUnderlineColor(element.style.textDecorationColor),
        renderHTML: () => ({}),
      },
    };
  },
  renderHTML({ HTMLAttributes, mark }) {
    const style = validStyle(mark.attrs.lineStyle);
    const color = normalizeUnderlineColor(mark.attrs.lineColor);
    return ['u', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, { style: `text-decoration-line: underline; text-decoration-style: ${style}; text-decoration-color: ${color}` }), 0];
  },
});
