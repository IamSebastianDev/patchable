/** Neutral panel colours, followed by colours with more to say. */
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
  'sage',
  'teal',
  'cobalt',
  'plum',
  'rose',
] as const;

export type Color = (typeof colors)[number];
