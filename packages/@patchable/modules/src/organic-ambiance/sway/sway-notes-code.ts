import { swayScales } from './sway-scales.js';

/**
 * Gives each button its note in the picked scale, an octave down or up. The octave
 * only moves while a note is held, so that what dies away stays in tune.
 */
export const swayNotesCode = `// @in1 Button
// @in2 Scale
// @in3 Held
// @in4 Octave down
// @in5 Octave up
// @out1 Pitch

const SCALES = ${JSON.stringify(swayScales.map(({ notes }) => notes))};

let octave = 0;

return () => {
  if (inputs[2] > 0.5) octave = Number(inputs[4] > 0.5) - Number(inputs[3] > 0.5);
  // The button arrives as its place among the keys, 1 per twelve of them.
  out[0] = SCALES[Math.round(inputs[1])][Math.round(inputs[0] * 12)] / 12 + octave;
};
`;
