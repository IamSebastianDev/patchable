/** How a panel and its hardware are drawn, whatever their colour. */
export const finishes = ['machined', 'print', 'lit', 'gilt'] as const;

export type Finish = (typeof finishes)[number];
