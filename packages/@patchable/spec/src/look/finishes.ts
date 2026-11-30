/** How a panel and its hardware are drawn, whatever their colour. */
export const finishes = ['machined', 'gilt', 'porcelain'] as const;

export type Finish = (typeof finishes)[number];
