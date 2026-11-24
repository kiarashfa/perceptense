import type { BrandConfig } from './brand.ts';

/**
 * Social card of perceptense: the one image used for link previews and for the GitHub social preview.
 * Edit the values below and run `npm run brand`; the layout itself is in brand.ts.
 * Paths are relative to the folder that holds `public/`.
 */
export default {
  name: 'perceptense',
  // The wordmark as HTML. The families are the ones listed in `fonts`; an accent letter is a coloured span.
  wordmark: `<span style="font-family:Inter;font-weight:600;letter-spacing:-.03em">Perceptense</span>`,
  wordmarkSize: 140,
  // One short creative line, specific to this project.
  line: 'Have a sense about everything.',
  background: '#0f1a1c',
  // Accent: rules, diamonds, first glow and most lights. Secondary: second glow and some lights.
  primary: '#4e99a3',
  secondary: '#e8d8b8',
  // The icon tile shown on the card.
  icon: 'public/assets/favicons/icon-512.png',
  bodyFont: 'Inter',
  fonts: [
    { family: 'Inter', file: 'scripts/brand/fonts/inter-600-normal.woff', weight: 600 },
    { family: 'Inter', file: 'scripts/brand/fonts/inter-400-normal.woff', weight: 400 },
  ],
  output: 'public/og-image.jpg',
} satisfies BrandConfig;
