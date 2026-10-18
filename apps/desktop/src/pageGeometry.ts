import type { PageSetup } from './types';

const paperPixels = {
  a4: { width: 794, height: 1123 },
  letter: { width: 816, height: 1056 },
  legal: { width: 816, height: 1344 },
} as const;

export const pageDimensions = (pageSetup: PageSetup) => {
  const size = paperPixels[pageSetup.paperSize];
  return pageSetup.orientation === 'landscape'
    ? { width: size.height, height: size.width }
    : size;
};
