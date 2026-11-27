/** How something printed mixes with what is under it. Left out, it covers it. */
export const blends = ['multiply', 'screen', 'overlay'] as const;

export type Blend = (typeof blends)[number];
