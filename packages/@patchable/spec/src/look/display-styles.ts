/**
 * How a display looks: lit on dark glass, which it does unless it says; dark ink
 * on a liquid crystal panel; or letters of fourteen segments, which can show text
 * and nothing else.
 */
export const displayStyles = ['glass', 'lcd', 'segment'] as const;

export type DisplayStyle = (typeof displayStyles)[number];
