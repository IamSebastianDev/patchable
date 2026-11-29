/** The panel colours: eight from light to dark, eight with more to say, then anthracite. */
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
  'anthracite',
] as const;

export type Color = (typeof colors)[number];
