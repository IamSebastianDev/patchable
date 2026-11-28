/**
 * How tall a module is: a full one, or the short 1U of a utility row, after
 * Intellijel's format. Left out, it is a full one.
 */
export const moduleHeights = ['3u', '1u'] as const;

export type ModuleHeight = (typeof moduleHeights)[number];
