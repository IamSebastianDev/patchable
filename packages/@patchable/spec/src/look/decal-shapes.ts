/** Geometric shapes that can be printed on a panel. */
export const decalShapes = [
  'circle',
  'ring',
  'half',
  'quarter',
  'square',
  'frame',
  'diamond',
  'triangle',
  'hexagon',
  'star',
  'plus',
  'cross',
  'bar',
  'stripes',
  'arcs',
  'steps',
  'dots',
  'wave',
  'zigzag',
  'burst',
] as const;

export type DecalShape = (typeof decalShapes)[number];
