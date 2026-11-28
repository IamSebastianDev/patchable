/** Closer than this, lines would be more cover than help. */
const CLOSEST = 5;
const USUAL = 20;

/** The space between horizontal lines, whatever has been typed. */
export const gridStep = (typed: number) => Math.max(CLOSEST, typed || USUAL);
