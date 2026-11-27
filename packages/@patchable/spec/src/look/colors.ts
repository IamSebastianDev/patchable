/** The panel colours: eight from light to dark, then eight with more to say. */
export const colors = [
  'chalk',
  'bone',
  'linen',
  'aluminium',
  'pewter',
  'slate',
  'graphite',
  'coal',
  'signal',
  'rust',
  'mustard',
  'moss',
  'teal',
  'cobalt',
  'plum',
  'rose',
] as const;

export type Color = (typeof colors)[number];
