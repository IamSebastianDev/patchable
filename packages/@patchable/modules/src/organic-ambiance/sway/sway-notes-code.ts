import { swayScales } from './sway-scales.js';

/** Gives each button its note in the picked scale. */
export const swayNotesCode = `// @in1 Button
// @in2 Scale
// @out1 Pitch

const SCALES = ${JSON.stringify(swayScales.map(({ notes }) => notes))};

// The button arrives as its place among the twelve, 1 per twelve of them.
return () => SCALES[Math.round(inputs[1])][Math.round(inputs[0] * 12)] / 12;
`;
